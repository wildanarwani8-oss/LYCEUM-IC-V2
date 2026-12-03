import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const temporaryDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'lyceum-local-auth-'));
process.env.AUTH_MODE = 'local';
process.env.AUTH_ALLOW_REGISTRATION = 'true';
process.env.AUTH_STORE_PATH = path.join(temporaryDirectory, 'identity.json');

try {
  const auth = await import('../server/localAuth.ts');
  const admin = auth.createUser('admin@example.test', 'a-strong-password-123', 'Local Admin');
  assert.equal(admin.role, 'admin', 'first account must become administrator');

  const member = auth.createUser('member@example.test', 'another-strong-pass-456', 'Local Member');
  assert.equal(member.role, 'member', 'subsequent accounts must be members');
  assert.equal(auth.authenticateCredentials('member@example.test', 'another-strong-pass-456')?.id, member.id);
  assert.equal(auth.authenticateCredentials('member@example.test', 'incorrect-password'), null);

  const session = auth.createSession(member.id);
  assert.equal(auth.getUserForSessionToken(session)?.id, member.id);
  auth.revokeSessionToken(session);
  assert.equal(auth.getUserForSessionToken(session), null);

  auth.assignUnownedProjectsToUser(['legacy-project'], admin.id);
  assert.equal(auth.getProjectOwnerId('legacy-project'), admin.id);
  auth.setProjectOwner('member-project', member.id);
  assert.equal(auth.getProjectOwnerId('member-project'), member.id);
  assert.equal(auth.canAccessProject(member, 'member-project'), true, 'members must access their own project');
  assert.equal(auth.canAccessProject(member, 'legacy-project'), false, 'members must not access another owner project');
  assert.equal(auth.canAccessProject(admin, 'legacy-project'), true, 'administrators must access all projects');
  assert.equal(auth.canAccessProject(undefined, 'member-project'), false, 'unauthenticated users must not access projects');

  let roleStatus = 0;
  let roleNextCalled = false;
  const roleResponse = {
    status(code: number) { roleStatus = code; return this; },
    json() { return this; },
  };
  auth.requireLocalRole('admin')(
    { authUser: member } as never,
    roleResponse as never,
    () => { roleNextCalled = true; },
  );
  assert.equal(roleStatus, 403, 'members must not access admin-only AINUN controls');
  assert.equal(roleNextCalled, false);

  roleNextCalled = false;
  auth.requireLocalRole('admin')(
    { authUser: admin } as never,
    roleResponse as never,
    () => { roleNextCalled = true; },
  );
  assert.equal(roleNextCalled, true, 'administrators must access admin-only AINUN controls');

  let deniedStatus = 0;
  let deniedBody: unknown;
  let nextCalled = false;
  const deniedResponse = {
    status(code: number) { deniedStatus = code; return this; },
    json(body: unknown) { deniedBody = body; return this; },
  };
  auth.requireProjectAccess(
    { params: { id: 'legacy-project' }, authUser: member } as never,
    deniedResponse as never,
    () => { nextCalled = true; },
  );
  assert.equal(deniedStatus, 404, 'members must not discover another user project');
  assert.ok(deniedBody);
  assert.equal(nextCalled, false);

  nextCalled = false;
  auth.requireProjectAccess(
    { params: { id: 'member-project' }, authUser: member } as never,
    deniedResponse as never,
    () => { nextCalled = true; },
  );
  assert.equal(nextCalled, true, 'project owner must be allowed');

  auth.removeProjectOwner('member-project');
  assert.equal(auth.getProjectOwnerId('member-project'), null);

  const makeReq = (headers: Record<string, string>, remoteAddress = '127.0.0.1') =>
    ({
      get(name: string) {
        return headers[name.toLowerCase()];
      },
      socket: { remoteAddress },
    }) as never;

  assert.equal(
    auth.isSameOriginRequest(makeReq({ host: 'localhost:3000', origin: 'http://localhost:3000' })),
    true,
    'direct same-origin request must be allowed',
  );
  assert.equal(
    auth.isSameOriginRequest(
      makeReq({
        host: 'localhost:3000',
        origin: 'https://ais-dev-demo.asia-east1.run.app',
        'x-forwarded-host': 'ais-dev-demo.asia-east1.run.app',
        'x-forwarded-proto': 'https',
      }),
    ),
    true,
    'reverse-proxied HTTPS same-origin request must be allowed',
  );
  assert.equal(
    auth.isSameOriginRequest(
      makeReq({
        host: 'localhost:3000',
        origin: 'http://localhost:8080',
        'x-forwarded-host': 'localhost',
        'x-forwarded-proto': 'http',
      }),
    ),
    true,
    'local nginx port 8080 same-origin request must be allowed',
  );
  assert.equal(
    auth.isSameOriginRequest(
      makeReq({
        host: 'localhost:3000',
        origin: 'https://evil.example',
        'x-forwarded-host': 'ais-dev-demo.asia-east1.run.app',
        'x-forwarded-proto': 'https',
      }),
    ),
    false,
    'cross-origin request behind proxy must be rejected',
  );
  assert.equal(
    auth.isSameOriginRequest(
      makeReq(
        {
          host: 'localhost:3000',
          origin: 'https://evil.example',
          'x-forwarded-host': 'evil.example',
          'x-forwarded-proto': 'https',
        },
        '203.0.113.10',
      ),
    ),
    false,
    'spoofed forwarded host from non-loopback address must be rejected',
  );

  console.log('Local authentication checks passed.');
} finally {
  fs.rmSync(temporaryDirectory, { recursive: true, force: true });
}
