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
  const { createApp } = await import('../server.ts');
  const auth = await import('../server/localAuth.ts');
  const admin = auth.createUser('http-admin@example.test', 'test-password-123456', 'HTTP Admin');
  assert.equal(admin.role, 'admin');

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

  const anonymousStatus = await fetch(base + '/api/ainun/status');
  assert.equal(anonymousStatus.status, 401, 'AINUN operational status must require a browser session');

  const publicProviders = await fetch(base + '/api/ainun/voice/providers');
  assert.equal(publicProviders.status, 200, 'the non-secret voice provider catalogue is intentionally public');

  const anonymousProjects = await fetch(base + '/api/projects');
  assert.equal(anonymousProjects.status, 401, 'anonymous users cannot list projects');

  const anonymousJob = await fetch(base + '/api/ainun/jobs', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({}),
  });
  assert.equal(anonymousJob.status, 401, 'anonymous users cannot enqueue AINUN jobs');

  const origin = base;
  const login = await fetch(base + '/api/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin },
    body: JSON.stringify({ email: admin.email, password: 'test-password-123456' }),
  });
  assert.equal(login.status, 200);
  const setCookie = login.headers.get('set-cookie');
  assert.ok(setCookie, 'successful login must set a session cookie');
  const adminCookie = setCookie.split(';', 1)[0];

  const adminStatus = await fetch(base + '/api/ainun/status', { headers: { cookie: adminCookie } });
  assert.equal(adminStatus.status, 200, 'authenticated admin can read AINUN operational status');

  const createProject = await fetch(base + '/api/projects', {
    method: 'POST',
    headers: { cookie: adminCookie, origin, 'content-type': 'application/json' },
    body: JSON.stringify({ title: 'Isolated HTTP ownership test' }),
  });
  assert.equal(createProject.status, 201);
  const projectBody = await createProject.json() as { project: { id: string } };
  const projectUrl = `${base}/api/projects/${projectBody.project.id}`;

  const anonymousProject = await fetch(projectUrl);
  assert.equal(anonymousProject.status, 401, 'anonymous users cannot read a project');

  const adminProject = await fetch(projectUrl, { headers: { cookie: adminCookie } });
  assert.equal(adminProject.status, 200, 'the project owner can read their project');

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
  assert.equal(memberAdminStatus.status, 403, 'non-admin members cannot read admin-only AINUN status');

  const memberOtherProject = await fetch(projectUrl, { headers: { cookie: memberCookie } });
  assert.equal(memberOtherProject.status, 404, 'another project owner cannot read this project');

  const memberProjects = await fetch(base + '/api/projects', { headers: { cookie: memberCookie } });
  assert.equal(memberProjects.status, 200);
  const memberProjectList = await memberProjects.json() as { projects: Array<{ id: string }> };
  assert.equal(memberProjectList.projects.some((project) => project.id === projectBody.project.id), false,
    'project listing must not disclose another owner\'s project');

  const memberCreate = await fetch(base + '/api/projects', {
    method: 'POST',
    headers: { cookie: memberCookie, origin, 'content-type': 'application/json' },
    body: JSON.stringify({ title: 'Member-owned project' }),
  });
  assert.equal(memberCreate.status, 201);
  const memberProjectBody = await memberCreate.json() as { project: { id: string } };
  const memberOwnProject = await fetch(`${base}/api/projects/${memberProjectBody.project.id}`, {
    headers: { cookie: memberCookie },
  });
  assert.equal(memberOwnProject.status, 200, 'members can read their own projects');

  const anonymousMissingJob = await fetch(base + '/api/ainun/jobs/http-test-missing-job');
  assert.equal(anonymousMissingJob.status, 401, 'voice job lookup requires a browser session');
  const authenticatedMissingJob = await fetch(base + '/api/ainun/jobs/http-test-missing-job', {
    headers: { cookie: adminCookie },
  });
  assert.equal(authenticatedMissingJob.status, 404, 'unknown voice jobs return not found after authentication');

  console.log('HTTP local-auth tests passed: session gates, public provider catalogue, admin role, project ownership isolation and authenticated voice-job lookup.');
} finally {
  if (server) await new Promise<void>((resolve, reject) => server!.close((error) => error ? reject(error) : resolve()));
  process.chdir(originalCwd);
  fs.rmSync(temporaryRoot, { recursive: true, force: true });
}
