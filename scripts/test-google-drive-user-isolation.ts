import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type { Server } from 'node:http';

const originalCwd = process.cwd();
const originalFetch = globalThis.fetch;
const temporaryRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'lyceum-drive-user-isolation-'));
process.chdir(temporaryRoot);
process.env.NODE_ENV = 'test';
process.env.AUTH_MODE = 'local';
process.env.AUTH_ALLOW_REGISTRATION = 'false';
process.env.AUTH_STORE_PATH = path.join(temporaryRoot, 'identity.json');
process.env.GOOGLE_CLIENT_ID = 'test-google-client';
process.env.GOOGLE_CLIENT_SECRET = 'test-google-secret';
process.env.GOOGLE_REDIRECT_URI = 'http://127.0.0.1/oauth-callback';
process.env.GOOGLE_TOKEN_ENCRYPTION_KEY = 'test-google-drive-key-with-more-than-thirty-two-characters';
process.env.GOOGLE_PICKER_API_KEY = 'test-picker-key';
process.env.GOOGLE_CLOUD_PROJECT_NUMBER = '123456789';
process.env.AINUN_VOICE_NODE_TOKEN = '';

const legacyTokenPath = path.join(temporaryRoot, 'storage', 'google-drive', 'token.enc');
fs.mkdirSync(path.dirname(legacyTokenPath), { recursive: true });
fs.writeFileSync(legacyTokenPath, 'legacy-shared-token-must-not-be-read-or-modified');

let server: Server | undefined;
const observedDriveTokens: string[] = [];
const observedFolderQueries: string[] = [];
try {
  const { createApp } = await import('../server.ts');
  const auth = await import('../server/localAuth.ts');
  const admin = auth.createUser('drive-admin@example.test', 'drive-admin-password-123', 'Drive Admin');
  process.env.AUTH_ALLOW_REGISTRATION = 'true';
  const member = auth.createUser('drive-member@example.test', 'drive-member-password-123', 'Drive Member');
  process.env.AUTH_ALLOW_REGISTRATION = 'false';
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

  const login = async (email: string, password: string) => {
    const response = await fetch(base + '/api/auth/login', {
      method: 'POST', headers: { origin: base, 'content-type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    assert.equal(response.status, 200);
    return response.headers.get('set-cookie')!.split(';', 1)[0];
  };
  const adminCookie = await login(admin.email, 'drive-admin-password-123');
  const memberCookie = await login(member.email, 'drive-member-password-123');

  const anonymous = await fetch(base + '/api/google-drive/status');
  assert.equal(anonymous.status, 401, 'all Drive endpoints must require an authenticated LYCEUM identity');
  assert.equal(anonymous.headers.get('cache-control'), 'private, no-store',
    'even rejected Drive responses must never be cached');

  const start = async (cookie: string) => {
    const response = await fetch(base + '/api/google-drive/auth/start', {
      headers: { cookie }, redirect: 'manual',
    });
    assert.equal(response.status, 302);
    const location = response.headers.get('location')!;
    return new URL(location).searchParams.get('state')!;
  };
  const adminState = await start(adminCookie);
  const memberState = await start(memberCookie);

  const wrongOwnerCallback = await fetch(base + '/api/google-drive/auth/callback?state=' + adminState + '&code=admin-code', {
    headers: { cookie: memberCookie }, redirect: 'manual',
  });
  assert.equal(wrongOwnerCallback.status, 400, 'OAuth state started by one LYCEUM user cannot be completed by another');

  globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url = String(input);
    if (url === 'https://oauth2.googleapis.com/token') {
      const body = String(init?.body ?? '');
      const code = new URLSearchParams(body).get('code') ?? 'unknown';
      return new Response(JSON.stringify({
        access_token: 'access-' + code,
        refresh_token: 'refresh-' + code,
        expires_in: 3600,
        token_type: 'Bearer',
      }), { status: 200, headers: { 'content-type': 'application/json' } });
    }
    if (url.startsWith('https://www.googleapis.com/drive/v3/files')) {
      const headers = new Headers(init?.headers);
      observedDriveTokens.push(headers.get('authorization') ?? '');
      const parsed = new URL(url);
      if ((init?.method ?? 'GET') === 'GET') {
        const query = parsed.searchParams.get('q') ?? '';
        if (query) observedFolderQueries.push(query);
        return new Response(JSON.stringify({ files: [] }), {
          status: 200, headers: { 'content-type': 'application/json' },
        });
      }
      const metadata = JSON.parse(String(init?.body ?? '{}')) as { name?: string; mimeType?: string };
      return new Response(JSON.stringify({ id: 'folder-' + (metadata.name ?? 'unknown').replace(/[^a-z0-9]/gi, '-'), name: metadata.name }),
        { status: 200, headers: { 'content-type': 'application/json' } });
    }
    if (url.startsWith('https://www.googleapis.com/upload/drive/v3/files')) {
      const headers = new Headers(init?.headers);
      observedDriveTokens.push(headers.get('authorization') ?? '');
      return new Response(JSON.stringify({ id: 'generated-image-file', name: 'fixture.png', mimeType: 'image/png' }),
        { status: 200, headers: { 'content-type': 'application/json' } });
    }
    return originalFetch(input, init);
  };

  const callback = async (cookie: string, state: string, code: string) => fetch(
    base + '/api/google-drive/auth/callback?state=' + state + '&code=' + code,
    { headers: { cookie }, redirect: 'manual' },
  );
  const adminCallback = await callback(adminCookie, adminState, 'admin-code');
  assert.equal(adminCallback.status, 302);
  assert.match(adminCallback.headers.get('location') ?? '', /drive=connected/);
  const memberCallback = await callback(memberCookie, memberState, 'member-code');
  assert.equal(memberCallback.status, 302);
  assert.match(memberCallback.headers.get('location') ?? '', /drive=connected/);

  const status = async (cookie: string) => {
    const response = await fetch(base + '/api/google-drive/status', { headers: { cookie } });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('cache-control'), 'private, no-store',
      'Drive status responses must be private and non-cacheable');
    return await response.json() as { connected: boolean };
  };
  assert.equal((await status(adminCookie)).connected, true);
  assert.equal((await status(memberCookie)).connected, true);

  await fetch(base + '/api/google-drive/files?q=admin', { headers: { cookie: adminCookie } });
  await fetch(base + '/api/google-drive/files?q=member', { headers: { cookie: memberCookie } });
  assert.ok(observedDriveTokens.includes('Bearer access-admin-code'));
  assert.ok(observedDriveTokens.includes('Bearer access-member-code'));
  assert.equal(observedDriveTokens.length, 2, 'each LYCEUM user must use only their own Drive OAuth token');

  const fileListing = await fetch(base + '/api/google-drive/files?q=admin', { headers: { cookie: adminCookie } });
  assert.equal(fileListing.status, 200);
  assert.equal(fileListing.headers.get('cache-control'), 'private, no-store',
    'Drive file listing responses must be private and non-cacheable');

  const archive = await fetch(base + '/api/google-drive/archive-generated', {
    method: 'POST',
    headers: { cookie: adminCookie, origin: base, 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'fixture.png', mimeType: 'image/png', base64: Buffer.from('png-fixture').toString('base64') }),
  });
  assert.equal(archive.status, 201, 'generated-image archive must create/find folders and upload the file');
  assert.equal(archive.headers.get('cache-control'), 'private, no-store',
    'Drive archive responses must be private and non-cacheable');
  assert.ok(observedFolderQueries.some((query) => query === "name='LYCEUM | IX' and mimeType='application/vnd.google-apps.folder' and trashed=false"),
    'root folder lookup must use a syntactically valid Drive query');
  assert.ok(observedFolderQueries.some((query) => query === "name='Generated Images' and mimeType='application/vnd.google-apps.folder' and trashed=false and 'folder-LYCEUM---IX' in parents"),
    'nested folder lookup must use a syntactically valid Drive query and parent filter');

  const userTokenDir = path.join(temporaryRoot, 'storage', 'google-drive', 'users');
  const tokenFiles = fs.readdirSync(userTokenDir).filter((name) => name.endsWith('.enc'));
  assert.equal(tokenFiles.length, 2, 'each LYCEUM user must receive a separate encrypted token file');
  const encryptedContents = tokenFiles.map((name) => fs.readFileSync(path.join(userTokenDir, name), 'utf8'));
  assert.ok(encryptedContents.every((value) => !value.includes('access-admin-code') && !value.includes('access-member-code')),
    'access and refresh tokens must not be persisted as plaintext');

  const disconnectAdmin = await fetch(base + '/api/google-drive/disconnect', {
    method: 'POST', headers: { cookie: adminCookie, origin: base },
  });
  assert.equal(disconnectAdmin.status, 200);
  assert.equal(disconnectAdmin.headers.get('cache-control'), 'private, no-store',
    'Drive disconnect responses must be private and non-cacheable');
  assert.equal((await status(adminCookie)).connected, false, 'disconnect removes only the current user token');
  assert.equal((await status(memberCookie)).connected, true, 'disconnect must not affect another user connection');
  assert.equal(fs.readFileSync(legacyTokenPath, 'utf8'), 'legacy-shared-token-must-not-be-read-or-modified',
    'legacy shared token is preserved and never auto-migrated or deleted');

  console.log('Google Drive user-isolation tests passed: authenticated routes, user-bound OAuth state, separate encrypted tokens and owner-only disconnect.');
} finally {
  globalThis.fetch = originalFetch;
  if (server) await new Promise<void>((resolve, reject) => server!.close((error) => error ? reject(error) : resolve()));
  process.chdir(originalCwd);
  fs.rmSync(temporaryRoot, { recursive: true, force: true });
}
