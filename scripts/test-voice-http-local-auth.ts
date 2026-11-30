import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { Server } from 'node:http';

const originalCwd = process.cwd();
const temporaryRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'lyceum-http-local-auth-'));
process.chdir(temporaryRoot);
process.env.AUTH_MODE = 'local';
process.env.AUTH_ALLOW_REGISTRATION = 'false';
process.env.AUTH_STORE_PATH = path.join(temporaryRoot, 'identity.json');
process.env.AINUN_VOICE_NODE_TOKEN = '';

let server: Server | undefined;
try {
  const { createApp } = await import('../server.ts');
  const auth = await import('../server/localAuth.ts');
  const admin = auth.createUser('http-admin@example.test', 'test-password-123456', 'HTTP Admin');
  assert.equal(admin.role, 'admin');

  const app = await createApp();
  server = app.listen(0, '127.0.0.1');
  await new Promise<void>((resolve, reject) => {
    server!.once('listening', resolve);
    server!.once('error', reject);
  });
  const address = server.address();
  assert.ok(address && typeof address === 'object');
  const base = `http://127.0.0.1:${address.port}`;

  for (const route of [
    '/api/ainun/voice/benchmarks',
    '/api/ainun/voice/orchestration/status',
  ]) {
    const response = await fetch(base + route);
    assert.equal(response.status, 401, `${route} must require a browser session in local-auth mode`);
  }

  const tokenRequired = await fetch(base + '/api/ainun/voice/nodes/heartbeat', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ id: 'local-node', name: 'Local node' }),
  });
  assert.equal(tokenRequired.status, 401, 'worker route requires an individual provisioned credential');

  const origin = base;
  const login = await fetch(base + '/api/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin },
    body: JSON.stringify({ email: admin.email, password: 'test-password-123456' }),
  });
  assert.equal(login.status, 200);
  const setCookie = login.headers.get('set-cookie');
  assert.ok(setCookie, 'successful login must set a session cookie');
  const cookie = setCookie.split(';', 1)[0];

  const benchmarks = await fetch(base + '/api/ainun/voice/benchmarks', {
    headers: { cookie },
  });
  assert.equal(benchmarks.status, 200, 'authenticated admin can read benchmark results');

  const operationalStatus = await fetch(base + '/api/ainun/voice/orchestration/status', {
    headers: { cookie },
  });
  assert.equal(operationalStatus.status, 200, 'authenticated session can read operational status');

  const exportCsv = await fetch(base + '/api/ainun/voice/benchmarks/export.csv', {
    headers: { cookie },
  });
  assert.equal(exportCsv.status, 200, 'authenticated admin can export benchmark CSV');

  const provision = await fetch(base + '/api/ainun/voice/nodes', {
    method: 'POST',
    headers: { cookie, origin, 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'Provisioned Kokoro Node', capabilities: ['kokoro-tts'], maxConcurrency: 2 }),
  });
  assert.equal(provision.status, 201);
  const provisioned = await provision.json() as {
    node: { id: string; name: string; capabilities: string[]; maxConcurrency: number };
    token: string;
  };
  assert.ok(provisioned.token.startsWith('lvn_'));
  assert.equal(provisioned.node.capabilities[0], 'kokoro-tts');
  const credentialStore = fs.readFileSync(path.join(temporaryRoot, 'storage', 'voice-node-credentials.json'), 'utf8');
  assert.equal(credentialStore.includes(provisioned.token), false, 'raw credential must never be persisted');
  assert.match(credentialStore, /"tokenHash": "[a-f0-9]{64}"/, 'only a SHA-256 digest is persisted');

  const listNodes = await fetch(base + '/api/ainun/voice/nodes', { headers: { cookie } });
  assert.equal(listNodes.status, 200);
  const listed = await listNodes.json() as { nodes: Array<Record<string, unknown>> };
  assert.equal(listed.nodes.length, 1);
  assert.equal('tokenHash' in listed.nodes[0]!, false);
  assert.equal('token' in listed.nodes[0]!, false);

  const workerHeaders = { 'content-type': 'application/json', 'x-ainun-node-token': provisioned.token };
  const heartbeat = await fetch(base + '/api/ainun/voice/nodes/heartbeat', {
    method: 'POST', headers: workerHeaders,
    body: JSON.stringify({ id: 'spoofed-node-id', name: 'Attacker Node', capabilities: ['piper-tts'], maxConcurrency: 8 }),
  });
  assert.equal(heartbeat.status, 200);
  const heartbeatBody = await heartbeat.json() as { node: { id: string; name: string; capabilities: string[]; maxConcurrency: number } };
  assert.equal(heartbeatBody.node.id, provisioned.node.id, 'worker identity must come from its credential');
  assert.equal(heartbeatBody.node.name, provisioned.node.name, 'worker cannot overwrite provisioned node name');
  assert.deepEqual(heartbeatBody.node.capabilities, ['kokoro-tts'], 'worker cannot self-assign capabilities');
  assert.equal(heartbeatBody.node.maxConcurrency, 2, 'worker cannot self-assign concurrency');

  const workerCannotEnqueue = await fetch(base + '/api/ainun/voice/jobs', {
    method: 'POST', headers: workerHeaders,
    body: JSON.stringify({ providerId: 'kokoro-tts', text: 'Unauthorized worker enqueue.' }),
  });
  assert.equal(workerCannotEnqueue.status, 401, 'worker credentials cannot create benchmark jobs');

  const queueJob = await fetch(base + '/api/ainun/voice/jobs', {
    method: 'POST',
    headers: { cookie, origin, 'content-type': 'application/json' },
    body: JSON.stringify({ providerId: 'kokoro-tts', text: 'Per-node identity HTTP regression.' }),
  });
  assert.equal(queueJob.status, 201, 'only an authenticated administrator can enqueue benchmark jobs');
  const queued = await queueJob.json() as { job: { id: string; status: string } };
  assert.equal(queued.job.status, 'queued');

  const claim = await fetch(base + '/api/ainun/voice/jobs/claim', {
    method: 'POST', headers: workerHeaders,
    body: JSON.stringify({ nodeId: 'spoofed-node-id' }),
  });
  assert.equal(claim.status, 200);
  const claimed = await claim.json() as { job: { id: string; assignedNodeId: string } };
  assert.equal(claimed.job.id, queued.job.id);
  assert.equal(claimed.job.assignedNodeId, provisioned.node.id, 'claim must use authenticated node identity');

  const secondProvision = await fetch(base + '/api/ainun/voice/nodes', {
    method: 'POST', headers: { cookie, origin, 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'Second Piper Node', capabilities: ['piper-tts'], maxConcurrency: 1 }),
  });
  assert.equal(secondProvision.status, 201);
  const secondNode = await secondProvision.json() as { node: { id: string }; token: string };
  const secondHeaders = { 'content-type': 'application/json', 'x-ainun-node-token': secondNode.token };
  const wrongOwnerRenewal = await fetch(base + `/api/ainun/voice/jobs/${queued.job.id}/renew`, {
    method: 'POST', headers: secondHeaders, body: JSON.stringify({ nodeId: provisioned.node.id }),
  });
  assert.equal(wrongOwnerRenewal.status, 409, 'another provisioned node cannot renew this node lease');

  const revoke = await fetch(base + `/api/ainun/voice/nodes/${provisioned.node.id}`, {
    method: 'DELETE', headers: { cookie, origin },
  });
  assert.equal(revoke.status, 200);
  const revokedHeartbeat = await fetch(base + '/api/ainun/voice/nodes/heartbeat', {
    method: 'POST', headers: workerHeaders, body: JSON.stringify({}),
  });
  assert.equal(revokedHeartbeat.status, 401, 'revoked credentials must stop authenticating immediately');

  const statusAfterRevocation = await fetch(base + '/api/ainun/voice/orchestration/status', { headers: { cookie } });
  assert.equal(statusAfterRevocation.status, 200);
  const revokedStatus = await statusAfterRevocation.json() as { nodes: Array<{ id: string }> };
  assert.equal(revokedStatus.nodes.some((node) => node.id === provisioned.node.id), false,
    'revoked nodes must disappear from operational status immediately');

  process.env.AUTH_ALLOW_REGISTRATION = 'true';
  const member = auth.createUser('http-member@example.test', 'test-password-654321', 'HTTP Member');
  const memberLogin = await fetch(base + '/api/auth/login', {
    method: 'POST', headers: { 'content-type': 'application/json', origin },
    body: JSON.stringify({ email: member.email, password: 'test-password-654321' }),
  });
  assert.equal(memberLogin.status, 200);
  const memberCookie = memberLogin.headers.get('set-cookie')!.split(';', 1)[0];
  const forbiddenProvision = await fetch(base + '/api/ainun/voice/nodes', {
    method: 'POST',
    headers: { cookie: memberCookie, origin, 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'Unauthorized Node', capabilities: ['kokoro-tts'] }),
  });
  assert.equal(forbiddenProvision.status, 403, 'members cannot provision worker credentials');

  console.log('HTTP local-auth tests passed: session and admin gates, one-time credentials, digest-only listing, identity binding, lease ownership and revocation.');
} finally {
  if (server) await new Promise<void>((resolve, reject) => server!.close((error) => error ? reject(error) : resolve()));
  process.chdir(originalCwd);
  fs.rmSync(temporaryRoot, { recursive: true, force: true });
}
