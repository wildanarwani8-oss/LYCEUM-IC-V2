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
  assert.equal(tokenRequired.status, 503, 'worker route remains separately token-gated');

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

  console.log('HTTP local-auth route tests passed: session-required reads, login cookie, admin CSV and worker-token separation.');
} finally {
  if (server) await new Promise<void>((resolve, reject) => server!.close((error) => error ? reject(error) : resolve()));
  process.chdir(originalCwd);
  fs.rmSync(temporaryRoot, { recursive: true, force: true });
}
