import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { request as httpRequest, type Server } from 'node:http';

const originalCwd = process.cwd();
const failedStartup = spawnSync(process.execPath, [
  '--import', 'tsx', '--input-type=module', '-e', "await import('./server/localAuth.ts')",
], {
  cwd: originalCwd,
  encoding: 'utf8',
  env: { ...process.env, NODE_ENV: 'production', AUTH_MODE: 'disabled', AUTH_PROXY_SHARED_SECRET: '', AUTH_PROXY_TRUSTED_IPS: '' },
});
assert.notEqual(failedStartup.status, 0, 'production must refuse to start when authentication is disabled');
assert.match(failedStartup.stderr, /Production requires AUTH_MODE=proxy/);

const temporaryRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'lyceum-production-proxy-auth-'));
process.chdir(temporaryRoot);
process.env.NODE_ENV = 'production';
process.env.AUTH_MODE = 'proxy';
process.env.AUTH_PROXY_SHARED_SECRET = 'test-only-proxy-secret-with-at-least-32-characters';
process.env.AUTH_PROXY_TRUSTED_IPS = '127.0.0.1';
process.env.AUTH_STORE_PATH = path.join(temporaryRoot, 'identity.json');
process.env.AINUN_VOICE_NODE_TOKEN = '';

let server: Server | undefined;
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
  const base = 'http://127.0.0.1:' + address.port;

  const identityHeaders = (method: string, route: string, identity: {
    userId: string; email: string; name: string; role: 'admin' | 'member';
  }, options: { body?: string; mutateSignature?: boolean; timestamp?: string; nonce?: string } = {}) => {
    const timestamp = options.timestamp ?? String(Date.now());
    const nonce = options.nonce ?? crypto.randomBytes(16).toString('hex');
    const bodySha256 = crypto.createHash('sha256').update(options.body ?? '').digest('hex');
    const canonical = [
      timestamp, nonce, bodySha256, method.toUpperCase(), route,
      identity.userId, identity.email, identity.name, identity.role,
    ].join('\n');
    const signature = crypto.createHmac('sha256', process.env.AUTH_PROXY_SHARED_SECRET!)
      .update(canonical).digest('hex');
    return {
      'x-lyceum-user-id': identity.userId,
      'x-lyceum-user-email': identity.email,
      'x-lyceum-user-name': identity.name,
      'x-lyceum-user-role': identity.role,
      'x-lyceum-auth-timestamp': timestamp,
      'x-lyceum-auth-nonce': nonce,
      'x-lyceum-body-sha256': bodySha256,
      'x-lyceum-auth-signature': options.mutateSignature ? '0'.repeat(64) : signature,
    };
  };
  const admin = { userId: 'proxy-admin-001', email: 'proxy-admin@example.test', name: 'Proxy Admin', role: 'admin' as const };
  const member = { userId: 'proxy-member-001', email: 'proxy-member@example.test', name: 'Proxy Member', role: 'member' as const };

  const malformedUnauthenticated = await fetch(base + '/api/projects', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: '{not-json',
  });
  assert.equal(malformedUnauthenticated.status, 401,
    'unauthenticated API requests must be rejected before JSON decoding');

  // Hold an unauthenticated chunked request open after its first chunk. The server
  // must reject from headers immediately instead of waiting to buffer the body.
  const unauthenticatedStreamingStatus = await new Promise<number>((resolve, reject) => {
    let settled = false;
    const request = httpRequest(new URL('/api/projects', base), {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'transfer-encoding': 'chunked' },
    }, (response) => {
      response.resume();
      response.once('end', () => {
        settled = true;
        clearTimeout(timeout);
        request.destroy();
        resolve(response.statusCode ?? 0);
      });
    });
    request.once('error', (error) => {
      if (!settled) {
        settled = true;
        clearTimeout(timeout);
        reject(error);
      }
    });
    const timeout = setTimeout(() => {
      if (!settled) {
        settled = true;
        request.destroy();
        reject(new Error('Unauthenticated streaming request was not rejected before body completion.'));
      }
    }, 1500);
    request.write('{"padding":"' + 'x'.repeat(32 * 1024));
  });
  assert.equal(unauthenticatedStreamingStatus, 401,
    'unauthenticated chunked requests must be rejected before the server consumes the full body');

  const anonymous = await fetch(base + '/api/projects');
  assert.equal(anonymous.status, 401, 'production API must reject requests without a signed proxy identity');
  const forged = await fetch(base + '/api/projects', { headers: identityHeaders('GET', '/api/projects', admin, { mutateSignature: true }) });
  assert.equal(forged.status, 401, 'unsigned or forged identity headers must be rejected');
  const stale = await fetch(base + '/api/projects', {
    headers: identityHeaders('GET', '/api/projects', admin, { timestamp: String(Date.now() - 120_000) }),
  });
  assert.equal(stale.status, 401, 'stale signed identity assertions must be rejected');

  const adminHeaders = identityHeaders('GET', '/api/projects', admin);
  const adminProjects = await fetch(base + '/api/projects', { headers: adminHeaders });
  assert.equal(adminProjects.status, 200, 'a trusted proxy identity with a valid HMAC may access the API');

  const replayNonce = crypto.randomBytes(16).toString('hex');
  const replayHeaders = identityHeaders('GET', '/api/projects', admin, { nonce: replayNonce });
  const firstNonceUse = await fetch(base + '/api/projects', { headers: replayHeaders });
  assert.equal(firstNonceUse.status, 200, 'a fresh signed nonce must be accepted once');
  const repeatedNonceUse = await fetch(base + '/api/projects', { headers: replayHeaders });
  assert.equal(repeatedNonceUse.status, 401, 'a previously consumed signed nonce must be rejected');

  const body = JSON.stringify({ title: 'Body-bound fixture' });
  const signedBodyHeaders = identityHeaders('POST', '/api/projects', admin, { body });
  const changedBody = await fetch(base + '/api/projects', {
    method: 'POST', headers: { ...signedBodyHeaders, origin: base, 'content-type': 'application/json' },
    body: JSON.stringify({ title: 'Tampered body' }),
  });
  assert.equal(changedBody.status, 401, 'a body changed after signing must be rejected');

  const authMe = await fetch(base + '/api/auth/me', {
    headers: identityHeaders('GET', '/api/auth/me', admin),
  });
  assert.equal(authMe.status, 200, 'auth status endpoint must recognize the verified proxy identity');
  const authMeBody = await authMe.json() as { enabled: boolean; user: { id: string } };
  assert.equal(authMeBody.enabled, true);
  assert.equal(authMeBody.user.id, admin.userId);

  const createRoute = '/api/projects';
  const createProject = await fetch(base + createRoute, {
    method: 'POST',
    headers: {
      ...identityHeaders('POST', createRoute, admin, { body: JSON.stringify({ title: 'Proxy-auth ownership fixture' }) }),
      origin: base,
      'content-type': 'application/json',
    },
    body: JSON.stringify({ title: 'Proxy-auth ownership fixture' }),
  });
  assert.equal(createProject.status, 201, 'signed admin identity may create a project');
  const project = await createProject.json() as { project: { id: string } };
  const memberProjectRoute = '/api/projects/' + project.project.id;
  const memberProject = await fetch(base + memberProjectRoute, {
    headers: identityHeaders('GET', memberProjectRoute, member),
  });
  assert.equal(memberProject.status, 404, 'project ownership checks must apply to signed proxy identities');

  const memberAdminRoute = '/api/ainun/voice/benchmarks';
  const memberAdminOnly = await fetch(base + memberAdminRoute, {
    headers: identityHeaders('GET', memberAdminRoute, member),
  });
  assert.equal(memberAdminOnly.status, 403, 'signed member identity must not pass admin-only role gates');

  const publicHealth = await fetch(base + '/api/health');
  assert.equal(publicHealth.status, 200, 'the explicit health endpoint remains public');
  const localLogin = await fetch(base + '/api/auth/login', {
    method: 'POST', headers: { origin: base, 'content-type': 'application/json' },
    body: JSON.stringify({ email: admin.email, password: 'not-used' }),
  });
  assert.equal(localLogin.status, 404, 'production proxy mode must not expose local JSON credential login');

  console.log('Production proxy-auth tests passed: startup fail-closed, signed identity, trusted proxy, replay window, role and project ownership.');
} finally {
  if (server) await new Promise<void>((resolve, reject) => server!.close((error) => error ? reject(error) : resolve()));
  process.chdir(originalCwd);
  fs.rmSync(temporaryRoot, { recursive: true, force: true });
}
