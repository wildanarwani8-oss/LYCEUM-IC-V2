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

  const health = await fetch(base + '/api/health');
  assert.equal(health.status, 200, 'health endpoint remains available in disabled-auth development mode');

  const catalogue = await fetch(base + '/api/ainun/voice/providers');
  assert.equal(catalogue.status, 200, 'read-only provider catalogue remains public');
  const catalogueBody = await catalogue.json() as { liveIntegrations: number; providers: unknown[] };
  assert.equal(catalogueBody.liveIntegrations, 0, 'catalogue entries must not be represented as live integrations');

  const protectedPaths = [
    ['GET', '/api/ainun/voice/benchmarks'],
    ['GET', '/api/ainun/voice/nodes'],
    ['POST', '/api/ainun/voice/jobs'],
    ['GET', '/api/projects/proj-disabled-test/3d-assets'],
    ['POST', '/api/projects/proj-disabled-test/3d-assets'],
    ['GET', '/api/projects/proj-disabled-test/3d-assets/00000000-0000-4000-8000-000000000001'],
  ] as const;
  for (const [method, route] of protectedPaths) {
    const response = await fetch(base + route, {
      method,
      headers: method === 'POST' ? { 'content-type': 'application/json' } : undefined,
      body: method === 'POST' ? JSON.stringify({ providerId: 'kokoro-tts', text: 'blocked' }) : undefined,
    });
    assert.equal(response.status, 503, `${method} ${route} must fail closed while local auth is disabled`);
  }

  const unauthenticatedWorker = await fetch(base + '/api/ainun/voice/nodes/heartbeat', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ id: 'unauthenticated-node', name: 'No credential' }),
  });
  assert.equal(unauthenticatedWorker.status, 401, 'worker routes require an individual provisioned credential');

  const status = await fetch(base + '/api/ainun/voice/orchestration/status');
  assert.equal(status.status, 200, 'sanitized operational status is intentionally read-only');

  console.log('HTTP disabled-auth tests passed: public catalogue, protected benchmark/admin routes fail closed and worker credentials are mandatory.');
} finally {
  if (server) await new Promise<void>((resolve, reject) => server!.close((error) => error ? reject(error) : resolve()));
  process.chdir(originalCwd);
  fs.rmSync(temporaryRoot, { recursive: true, force: true });
}
