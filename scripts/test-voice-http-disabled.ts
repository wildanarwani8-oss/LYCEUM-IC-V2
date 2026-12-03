import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const originalCwd = process.cwd();
const temporaryRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'lyceum-http-disabled-'));
process.chdir(temporaryRoot);
process.env.AUTH_MODE = 'disabled';
delete process.env.AUTH_STORE_PATH;

let server: import('node:http').Server | undefined;
try {
  const { createApp } = await import('../server.ts');
  const app = await createApp({ includeFrontend: false });
  const activeServer = app.listen(0, '127.0.0.1');
  server = activeServer;
  await new Promise<void>((resolve, reject) => {
    activeServer.once('listening', resolve);
    activeServer.once('error', reject);
  });
  const address = activeServer.address();
  assert.ok(address && typeof address === 'object');
  const base = `http://127.0.0.1:${address.port}`;

  const protectedPaths = [
    ['GET', '/api/ainun/voice/benchmarks'],
    ['POST', '/api/ainun/voice/jobs'],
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
  assert.equal(disabledWorker.status, 401, 'worker routes must reject requests without an individual provisioned credential');

  const rejectedWorker = await fetch(base + '/api/ainun/voice/nodes/heartbeat', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-ainun-node-token': 'wrong-token' },
    body: JSON.stringify({ id: 'http-node', name: 'HTTP test node' }),
  });
  assert.equal(rejectedWorker.status, 401, 'worker endpoint must reject invalid individual credentials');

  const status = await fetch(base + '/api/ainun/voice/orchestration/status');
  assert.equal(status.status, 200, 'sanitized operational status is intentionally public in disabled-auth mode');

  console.log('HTTP disabled-auth route tests passed: benchmark fail-closed guards, unauthenticated worker rejection and public status.');
} finally {
  if (server) await new Promise<void>((resolve, reject) => server!.close((error) => error ? reject(error) : resolve()));
  process.chdir(originalCwd);
  fs.rmSync(temporaryRoot, { recursive: true, force: true });
}
