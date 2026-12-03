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

  const unknownApi = await fetch(base + '/api/ainun/voice/benchmarks');
  assert.equal(unknownApi.status, 404, 'unimplemented collaborator-only benchmark endpoints must not appear active');
  assert.match(unknownApi.headers.get('content-type') ?? '', /application\/json/);
  const unknownBody = await unknownApi.json() as { error: string };
  assert.equal(unknownBody.error, 'API endpoint not found.');

  console.log('HTTP disabled-auth tests passed: health, read-only catalogue and JSON 404 for unintegrated voice endpoints.');
} finally {
  if (server) await new Promise<void>((resolve, reject) => server!.close((error) => error ? reject(error) : resolve()));
  process.chdir(originalCwd);
  fs.rmSync(temporaryRoot, { recursive: true, force: true });
}
