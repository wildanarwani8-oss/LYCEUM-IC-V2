import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, type ChildProcess } from 'node:child_process';
import { createServer, type Server } from 'node:http';

assert.ok(process.versions.bun, 'Mock worker integration test must run under Bun.');

const originalCwd = process.cwd();
const temporaryRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'lyceum-worker-mock-'));
process.chdir(temporaryRoot);
process.env.AUTH_MODE = 'local';
process.env.AUTH_ALLOW_REGISTRATION = 'false';
process.env.AUTH_STORE_PATH = path.join(temporaryRoot, 'identity.json');
process.env.AINUN_VOICE_NODE_TOKEN = '';

let coordinatorServer: Server | undefined;
let runtimeServer: Server | undefined;
let worker: ChildProcess | undefined;

function makeWav(): Buffer {
  const wav = Buffer.alloc(46);
  wav.write('RIFF', 0); wav.writeUInt32LE(38, 4); wav.write('WAVE', 8);
  wav.write('fmt ', 12); wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(24000, 24); wav.writeUInt32LE(48000, 28);
  wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34);
  wav.write('data', 36); wav.writeUInt32LE(2, 40); wav.writeInt16LE(1200, 44);
  return wav;
}

async function listen(server: Server): Promise<number> {
  server.listen(0, '127.0.0.1');
  await new Promise<void>((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });
  const address = server.address();
  assert.ok(address && typeof address === 'object');
  return address.port;
}

async function waitFor<T>(fn: () => Promise<T | null>, timeoutMs = 20_000): Promise<T> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const value = await fn();
    if (value !== null) return value;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error('Timed out waiting for mock worker integration condition.');
}

try {
  const auth = await import('../server/localAuth.ts');
  const { createApp } = await import('../server.ts');
  const admin = auth.createUser('worker-mock-admin@example.test', 'mock-password-123456', 'Worker Mock Admin');
  assert.equal(admin.role, 'admin');

  const app = await createApp();
  coordinatorServer = app.listen(0, '127.0.0.1');
  await new Promise<void>((resolve, reject) => {
    coordinatorServer!.once('listening', resolve);
    coordinatorServer!.once('error', reject);
  });
  const coordinatorAddress = coordinatorServer.address();
  assert.ok(coordinatorAddress && typeof coordinatorAddress === 'object');
  const coordinatorUrl = `http://127.0.0.1:${coordinatorAddress.port}`;

  const runtimeWav = makeWav();
  const receivedSynthesisRequests: Array<{
    providerId: string; text: string; format: string; language: string;
    voiceId: string | null; paceRate: number; expressionStyle: string;
  }> = [];
  runtimeServer = createServer(async (req, res) => {
    if (req.method !== 'POST' || req.url !== '/synthesize') {
      res.writeHead(404).end();
      return;
    }
    let body = '';
    for await (const chunk of req) body += chunk;
    const input = JSON.parse(body) as {
      providerId: string; text: string; format: string; language: string;
      voiceId: string | null; paceRate: number; expressionStyle: string;
    };
    receivedSynthesisRequests.push(input);
    if (input.text.includes('simulate runtime failure')) {
      res.writeHead(503, { 'content-type': 'application/json' }).end(JSON.stringify({ error: 'mock inference unavailable' }));
      return;
    }
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({
      format: 'wav', audioBase64: runtimeWav.toString('base64'),
      sampleRate: 24000, channels: 1, durationSec: 1 / 24000,
      voiceId: 'mock-voice', modelVersion: 'mock-runtime-v1',
    }));
  });
  const runtimePort = await listen(runtimeServer);
  const runtimeUrl = `http://127.0.0.1:${runtimePort}`;

  const login = await fetch(`${coordinatorUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: coordinatorUrl },
    body: JSON.stringify({ email: admin.email, password: 'mock-password-123456' }),
  });
  assert.equal(login.status, 200);
  const cookie = login.headers.get('set-cookie')!.split(';', 1)[0];
  const adminHeaders = { cookie, origin: coordinatorUrl, 'content-type': 'application/json' };

  const provision = await fetch(`${coordinatorUrl}/api/ainun/voice/nodes`, {
    method: 'POST', headers: adminHeaders,
    body: JSON.stringify({ name: 'Mock Kokoro Worker', capabilities: ['kokoro-tts'], maxConcurrency: 1 }),
  });
  assert.equal(provision.status, 201);
  const provisioned = await provision.json() as { node: { id: string }; token: string };

  const enqueue = async (text: string, options: Record<string, unknown> = {}) => {
    const response = await fetch(`${coordinatorUrl}/api/ainun/voice/jobs`, {
      method: 'POST', headers: adminHeaders,
      body: JSON.stringify({ providerId: 'kokoro-tts', text, ...options }),
    });
    assert.equal(response.status, 201);
    return (await response.json() as { job: {
      id: string; status: string; language: string; voiceId: string | null;
      paceRate: number; expressionStyle: string;
    } }).job;
  };

  const contractProbe = await enqueue('Direct claim contract probe.', {
    language: 'su', voiceId: 'id-local-voice-01', paceRate: 1.1, expressionStyle: 'warm educational',
  });
  assert.equal(contractProbe.language, 'su', 'Coordinator must persist requested language on queued job.');
  assert.equal(contractProbe.voiceId, 'id-local-voice-01');
  assert.equal(contractProbe.paceRate, 1.1);
  assert.equal(contractProbe.expressionStyle, 'warm educational');
  const workerHeaders = { 'content-type': 'application/json', 'x-ainun-node-token': provisioned.token };
  const initialHeartbeat = await fetch(`${coordinatorUrl}/api/ainun/voice/nodes/heartbeat`, {
    method: 'POST', headers: workerHeaders, body: '{}',
  });
  assert.equal(initialHeartbeat.status, 200);
  const directClaimResponse = await fetch(`${coordinatorUrl}/api/ainun/voice/jobs/claim`, {
    method: 'POST',
    headers: workerHeaders,
    body: '{}',
  });
  const directClaimPayload = await directClaimResponse.json() as {
    job?: typeof contractProbe | null; error?: string;
  };
  assert.equal(directClaimResponse.status, 200, directClaimPayload.error ?? 'Direct worker claim failed.');
  const directClaim = directClaimPayload.job;
  assert.ok(directClaim, 'Coordinator should return the queued job to the registered worker.');
  assert.equal(directClaim.language, 'su', 'Coordinator claim endpoint must preserve requested language.');
  assert.equal(directClaim.voiceId, 'id-local-voice-01');
  assert.equal(directClaim.paceRate, 1.1);
  assert.equal(directClaim.expressionStyle, 'warm educational');
  const releaseProbe = await fetch(`${coordinatorUrl}/api/ainun/voice/jobs/${encodeURIComponent(contractProbe.id)}/complete`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-ainun-node-token': provisioned.token },
    body: JSON.stringify({ status: 'failed', error: 'Contract probe complete.' }),
  });
  assert.equal(releaseProbe.status, 200);
  const firstJob = await enqueue('End-to-end mock TTS WAV success.', {
    language: 'su', voiceId: 'id-local-voice-01', paceRate: 1.1, expressionStyle: 'warm educational',
  });
  worker = spawn(process.execPath, ['scripts/voice-worker.ts'], {
    cwd: originalCwd,
    env: {
      ...process.env,
      AINUN_VOICE_NODE_URL: coordinatorUrl,
      AINUN_VOICE_NODE_TOKEN: provisioned.token,
      AINUN_LOCAL_TTS_URL: runtimeUrl,
      AINUN_LOCAL_TTS_PROTOCOL: 'project-json-v1',
      AINUN_VOICE_POLL_MS: '2000',
      AINUN_VOICE_HEARTBEAT_MS: '10000',
    },
    stdio: 'ignore',
  });

  const completed = await waitFor(async () => {
    const response = await fetch(`${coordinatorUrl}/api/ainun/voice/orchestration/status`, { headers: { cookie } });
    assert.equal(response.status, 200);
    const status = await response.json() as { jobs: Array<{ id: string; status: string; result?: { audioBytes?: number } }> };
    const job = status.jobs.find((item) => item.id === firstJob.id);
    return job?.status === 'completed' ? job : null;
  });
  assert.equal(completed.result?.audioBytes, runtimeWav.length);
  const receivedSynthesisRequest = receivedSynthesisRequests[0];
  assert.ok(receivedSynthesisRequest, 'Worker must call the configured local runtime.');
  assert.equal(receivedSynthesisRequest.providerId, 'kokoro-tts');
  assert.equal(receivedSynthesisRequest.format, 'wav');
  assert.equal(receivedSynthesisRequest.language, 'su');
  assert.equal(receivedSynthesisRequest.voiceId, 'id-local-voice-01');
  assert.equal(receivedSynthesisRequest.paceRate, 1.1);
  assert.equal(receivedSynthesisRequest.expressionStyle, 'warm educational');
  const storedAudio = path.join(temporaryRoot, 'storage', 'voice-benchmark-audio', `${firstJob.id}.wav`);
  assert.deepEqual(fs.readFileSync(storedAudio), runtimeWav);

  const failureJob = await enqueue('simulate runtime failure');
  const failed = await waitFor(async () => {
    const response = await fetch(`${coordinatorUrl}/api/ainun/voice/orchestration/status`, { headers: { cookie } });
    const status = await response.json() as { jobs: Array<{ id: string; status: string; error?: string }> };
    const job = status.jobs.find((item) => item.id === failureJob.id);
    return job?.status === 'failed' ? job : null;
  });
  assert.equal(failed.status, 'failed');
  assert.equal(failed.error, 'Worker reported failure.');

  const secondJob = await enqueue('Revocation should prevent another claim.');
  const revoke = await fetch(`${coordinatorUrl}/api/ainun/voice/nodes/${provisioned.node.id}`, {
    method: 'DELETE', headers: { cookie, origin: coordinatorUrl },
  });
  assert.equal(revoke.status, 200);
  const stillQueued = await waitFor(async () => {
    const response = await fetch(`${coordinatorUrl}/api/ainun/voice/orchestration/status`, { headers: { cookie } });
    const status = await response.json() as { jobs: Array<{ id: string; status: string }> };
    const job = status.jobs.find((item) => item.id === secondJob.id);
    return job?.status === 'queued' ? job : null;
  });
  assert.equal(stillQueued.status, 'queued');

  const runningWorker = worker;
  assert.ok(runningWorker);
  runningWorker.kill('SIGTERM');
  await waitFor(async () => runningWorker.exitCode !== null ? runningWorker.exitCode : null, 5_000);
  worker = undefined;
  console.log('Mock voice worker integration passed: authenticated heartbeat, claim, local WAV synthesis, success/failure reporting, WAV persistence, credential revocation and graceful shutdown.');
} finally {
  if (worker && worker.exitCode === null) worker.kill('SIGKILL');
  if (runtimeServer) await new Promise<void>((resolve) => runtimeServer!.close(() => resolve()));
  if (coordinatorServer) await new Promise<void>((resolve) => coordinatorServer!.close(() => resolve()));
  process.chdir(originalCwd);
  fs.rmSync(temporaryRoot, { recursive: true, force: true });
}
