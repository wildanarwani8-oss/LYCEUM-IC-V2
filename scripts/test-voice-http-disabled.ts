import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { Server } from 'node:http';

const originalCwd = process.cwd();
const temporaryRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'lyceum-http-disabled-'));
process.chdir(temporaryRoot);
process.env.AUTH_MODE = 'disabled';
delete process.env.AUTH_STORE_PATH;
delete process.env.AUTH_ALLOW_REGISTRATION;

let server: Server | undefined;
try {
  const { createApp } = await import('../server.ts');
  const app = await createApp({ withFrontend: false });
  const httpServer = app.listen(0, '127.0.0.1');
  server = httpServer;
  await new Promise<void>((resolve, reject) => {
    httpServer.once('listening', resolve);
    httpServer.once('error', reject);
  });
  const address = httpServer.address();
  assert.ok(address && typeof address === 'object');
  const base = `http://127.0.0.1:${address.port}`;

  const meResponse = await fetch(base + '/api/auth/me');
  assert.equal(meResponse.status, 200);
  const me = await meResponse.json() as { enabled: boolean; user: unknown; registrationAllowed: boolean };
  assert.equal(me.enabled, false, 'auth status must accurately report disabled mode');
  assert.equal(me.user, null);
  assert.equal(me.registrationAllowed, false);

  const providers = await fetch(base + '/api/ainun/voice/providers');
  assert.equal(providers.status, 200, 'the free-first voice provider catalogue remains publicly readable');

  const status = await fetch(base + '/api/ainun/status');
  assert.equal(status.status, 200, 'admin-only operational status is intentionally available when local auth is disabled');

  const projects = await fetch(base + '/api/projects');
  assert.equal(projects.status, 200, 'project listing remains available in explicitly disabled-auth mode');

  for (const route of ['/api/auth/login', '/api/auth/register']) {
    const response = await fetch(base + route, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'disabled@example.test', password: 'not-a-real-password', name: 'Disabled Test' }),
    });
    assert.equal(response.status, 404, `${route} must remain unavailable when local auth is disabled`);
  }

  const malformedJob = await fetch(base + '/api/ainun/jobs', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({}),
  });
  assert.equal(malformedJob.status, 400, 'malformed job requests must be rejected before any dispatch is attempted');

  const missingJob = await fetch(base + '/api/ainun/jobs/http-test-missing-job');
  assert.equal(missingJob.status, 404, 'unknown voice jobs must not be disclosed as existing');

  console.log('HTTP disabled-auth tests passed: auth state, disabled login/registration, public catalogue/status, project route availability and safe malformed-job rejection.');
} finally {
  if (server) await new Promise<void>((resolve, reject) => server!.close((error) => error ? reject(error) : resolve()));
  process.chdir(originalCwd);
  fs.rmSync(temporaryRoot, { recursive: true, force: true });
}
