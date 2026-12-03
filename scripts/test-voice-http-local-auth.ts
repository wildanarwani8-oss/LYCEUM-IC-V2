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

let server: Server | undefined;
try {
  const auth = await import('../server/localAuth.ts');
  const admin = auth.createUser('http-admin@example.test', 'test-password-123456', 'HTTP Admin');
  assert.equal(admin.role, 'admin');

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
  const origin = base;

  const anonymousStatus = await fetch(base + '/api/ainun/status');
  assert.equal(anonymousStatus.status, 401, 'AINUN admin status requires an authenticated session');
  const anonymousProjects = await fetch(base + '/api/projects');
  assert.equal(anonymousProjects.status, 401, 'project listing requires an authenticated session');

  const login = await fetch(base + '/api/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin },
    body: JSON.stringify({ email: admin.email, password: 'test-password-123456' }),
  });
  assert.equal(login.status, 200);
  const setCookie = login.headers.get('set-cookie');
  assert.ok(setCookie, 'successful login must set a session cookie');
  const cookie = setCookie.split(';', 1)[0];

  const adminStatus = await fetch(base + '/api/ainun/status', { headers: { cookie } });
  assert.equal(adminStatus.status, 200, 'authenticated administrator can access AINUN admin status');

  const createProject = await fetch(base + '/api/projects', {
    method: 'POST',
    headers: { cookie, origin, 'content-type': 'application/json' },
    body: JSON.stringify({ title: 'Project ownership isolation test' }),
  });
  assert.equal(createProject.status, 201);
  const projectBody = await createProject.json() as { project: { id: string } };
  const projectUrl = `${base}/api/projects/${projectBody.project.id}`;
  const ownerRead = await fetch(projectUrl, { headers: { cookie } });
  assert.equal(ownerRead.status, 200, 'project owner can read their own project');

  const crossOriginWrite = await fetch(base + '/api/projects', {
    method: 'POST',
    headers: { cookie, origin: 'https://attacker.example', 'content-type': 'application/json' },
    body: JSON.stringify({ title: 'Cross-origin attempt' }),
  });
  assert.equal(crossOriginWrite.status, 403, 'unsafe cross-origin requests are rejected');

  process.env.AUTH_ALLOW_REGISTRATION = 'true';
  const member = auth.createUser('http-member@example.test', 'test-password-654321', 'HTTP Member');
  assert.equal(member.role, 'member');
  const memberLogin = await fetch(base + '/api/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin },
    body: JSON.stringify({ email: member.email, password: 'test-password-654321' }),
  });
  assert.equal(memberLogin.status, 200);
  const memberCookie = memberLogin.headers.get('set-cookie')!.split(';', 1)[0];

  const memberAdminStatus = await fetch(base + '/api/ainun/status', { headers: { cookie: memberCookie } });
  assert.equal(memberAdminStatus.status, 403, 'members cannot access administrator-only AINUN status');
  const otherOwnerRead = await fetch(projectUrl, { headers: { cookie: memberCookie } });
  assert.equal(otherOwnerRead.status, 404, 'another project owner cannot read a private project');

  const logout = await fetch(base + '/api/auth/logout', {
    method: 'POST',
    headers: { cookie, origin },
  });
  assert.equal(logout.status, 200);
  const revokedSessionRead = await fetch(base + '/api/projects', { headers: { cookie } });
  assert.equal(revokedSessionRead.status, 401, 'logged-out session cannot access protected routes');

  console.log('HTTP local-auth tests passed: session enforcement, admin/member role boundary, CSRF rejection, project isolation and logout revocation.');
} finally {
  if (server) await new Promise<void>((resolve, reject) => server!.close((error) => error ? reject(error) : resolve()));
  process.chdir(originalCwd);
  fs.rmSync(temporaryRoot, { recursive: true, force: true });
}
