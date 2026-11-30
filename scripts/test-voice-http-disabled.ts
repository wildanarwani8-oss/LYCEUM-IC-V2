import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const originalCwd = process.cwd();
const temporaryRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'lyceum-http-disabled-'));
const token = 'http-test-worker-token-0123456789abcdef';
process.chdir(temporaryRoot);
process.env.AUTH_MODE = 'disabled';
process.env.AINUN_VOICE_NODE_TOKEN = '';
delete process.env.AUTH_STORE_PATH;

let server: ReturnType<(await import('node:http')).Server.prototype['listen']> | undefined;
try {
  const { createApp } = await import('../server.ts');
  const app = await createApp();
  server = app.listen(0, '127.0.0.1');
  await new Promise<void>((resolve, reject) => {
    server!.once('listening', resolve);
    server!.once('error', reject);
  });
  const address = server.address();
  assert.ok(address && typeof address === 'object');
  const base = `http://127.0.0.1:${address.port}`;

  const protectedPaths = [
    ['GET', '/api/ainun/voice/benchmarks'],
    ['GET', '/api/ainun/voice/benchmarks/export.csv'],
    ['POST', '/api/ainun/voice/benchmarks'],
    ['GET', '/api/ainun/voice/benchmarks/audio/vjob-00000000-0000-0000-0000-000000000000.wav'],
  ] as const;
  for (const [method, route] of protectedPaths) {
    const response = await fetch(base + route, {
      method,
      headers: method === 'POST' ? { 'content-type': 'application/json' } : undefined,
      body: method === 'POST' ? JSON.stringify({}) : undefined,
    });
    assert.equal(response.status, 503, `${method} ${route} must fail closed when auth is disabled`);
  }

  const disabledWorker = await fetch(base + '/api/ainun/voice/nodes/heartbeat', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ id: 'http-node', name: 'HTTP test node' }),
  });
  assert.equal(disabledWorker.status, 503, 'worker endpoints must be disabled without a configured token');

  process.env.AINUN_VOICE_NODE_TOKEN = token;
  const rejectedWorker = await fetch(base + '/api/ainun/voice/nodes/heartbeat', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-ainun-node-token': 'wrong-token' },
    body: JSON.stringify({ id: 'http-node', name: 'HTTP test node' }),
  });
  assert.equal(rejectedWorker.status, 401, 'worker endpoint must reject an invalid token');

  const acceptedWorker = await fetch(base + '/api/ainun/voice/nodes/heartbeat', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-ainun-node-token': token },
    body: JSON.stringify({
      id: 'http-node',
      name: 'HTTP test node',
      capabilities: ['kokoro-tts'],
      maxConcurrency: 1,
    }),
  });
  assert.equal(acceptedWorker.status, 200, 'worker endpoint must accept the configured token');
  const heartbeat = await acceptedWorker.json() as { node?: { id?: string } };
  assert.equal(heartbeat.node?.id, 'http-node');

  const queueJob = await fetch(base + '/api/ainun/voice/jobs', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-ainun-node-token': token },
    body: JSON.stringify({ providerId: 'kokoro-tts', text: 'HTTP route regression.' }),
  });
  assert.equal(queueJob.status, 201);
  const queued = await queueJob.json() as { job?: { id?: string; status?: string } };
  assert.ok(queued.job?.id);
  assert.equal(queued.job?.status, 'queued');

  const status = await fetch(base + '/api/ainun/voice/orchestration/status');
  assert.equal(status.status, 200, 'sanitized operational status is intentionally public in disabled-auth mode');

  console.log('HTTP disabled-auth route tests passed: benchmark fail-closed guards, worker token checks, queue creation and public status.');
} finally {
  if (server) await new Promise<void>((resolve, reject) => server!.close((error) => error ? reject(error) : resolve()));
  process.chdir(originalCwd);
  fs.rmSync(temporaryRoot, { recursive: true, force: true });
}
