import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer as createNetServer } from 'node:net';

async function reservePort() {
  const server = createNetServer();
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Could not reserve a local test port.');
  const { port } = address;
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  return port;
}

function waitForPairingCode(child) {
  return new Promise((resolve, reject) => {
    let output = '';
    const timeout = setTimeout(() => reject(new Error('Companion did not print its pairing code.')), 10_000);
    const onData = (chunk) => {
      output += chunk.toString();
      const match = output.match(/One-time pairing code \(valid 5 minutes\): ([a-f0-9]{64})/);
      if (match) {
        clearTimeout(timeout);
        child.stdout.off('data', onData);
        resolve(match[1]);
      }
    };
    child.stdout.on('data', onData);
    child.once('error', (error) => {
      clearTimeout(timeout);
      reject(error);
    });
    child.once('exit', (code) => {
      if (code !== null && code !== 0) {
        clearTimeout(timeout);
        reject(new Error(`Companion exited before startup (code ${code}). ${output}`));
      }
    });
  });
}

async function requestJson(url, { origin, token, method = 'GET', body } = {}) {
  const headers = {};
  if (origin) headers.Origin = origin;
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const response = await fetch(url, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: response.status, body: await response.json() };
}

test('local companion enforces origin, pairing, authentication, and revocation', async (t) => {
  const port = await reservePort();
  const origin = 'http://localhost:5173';
  const child = spawn(process.execPath, ['companion/server.mjs'], {
    env: {
      ...process.env,
      AINUN_BRIDGE_PORT: String(port),
      AINUN_ALLOWED_ORIGIN: origin,
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let stderr = '';
  child.stderr.on('data', (chunk) => { stderr += chunk.toString(); });
  t.after(async () => {
    if (child.exitCode === null && !child.killed) {
      child.kill('SIGTERM');
      await new Promise((resolve) => child.once('exit', resolve));
    }
  });

  const pairingCode = await waitForPairingCode(child).catch((error) => {
    throw new Error(`${error.message}\n${stderr}`);
  });
  const base = `http://127.0.0.1:${port}`;

  const preflight = await fetch(`${base}/v1/status`, {
    method: 'OPTIONS',
    headers: {
      Origin: origin,
      'Access-Control-Request-Method': 'GET',
      'Access-Control-Request-Headers': 'authorization',
      'Access-Control-Request-Private-Network': 'true',
    },
  });
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('access-control-allow-origin'), origin);
  assert.equal(preflight.headers.get('access-control-allow-private-network'), 'true');

  const blockedPreflight = await fetch(`${base}/v1/status`, {
    method: 'OPTIONS',
    headers: {
      Origin: 'https://attacker.invalid',
      'Access-Control-Request-Method': 'GET',
    },
  });
  assert.equal(blockedPreflight.status, 403);

  const health = await requestJson(`${base}/health`, { origin });
  assert.equal(health.status, 200);
  assert.equal(health.body.state, 'unpaired');
  assert.equal(health.body.executionEnabled, false);
  assert.equal(health.body.fileAccessEnabled, false);

  const rejectedOrigin = await requestJson(`${base}/v1/pair`, {
    origin: 'https://attacker.invalid',
    method: 'POST',
    body: { code: pairingCode },
  });
  assert.equal(rejectedOrigin.status, 403);

  const oversizedResponse = await fetch(`${base}/v1/pair`, {
    method: 'POST',
    headers: { Origin: origin, 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: 'a'.repeat(5000) }),
  });
  assert.equal(oversizedResponse.status, 400);
  assert.match((await oversizedResponse.json()).error, /too large/i);

  const paired = await requestJson(`${base}/v1/pair`, {
    origin,
    method: 'POST',
    body: { code: pairingCode },
  });
  assert.equal(paired.status, 200);
  assert.equal(paired.body.paired, true);
  assert.equal(paired.body.executionEnabled, false);
  assert.match(paired.body.accessToken, /^[a-f0-9]{64}$/);

  const pairedHealth = await requestJson(`${base}/health`, { origin });
  assert.equal(pairedHealth.status, 200);
  assert.equal(pairedHealth.body.state, 'paired');
  assert.equal(Object.hasOwn(pairedHealth.body, 'accessToken'), false);
  assert.equal(Object.hasOwn(pairedHealth.body, 'pairingCode'), false);

  const reusedPairingCode = await requestJson(`${base}/v1/pair`, {
    origin,
    method: 'POST',
    body: { code: pairingCode },
  });
  assert.equal(reusedPairingCode.status, 410);

  const unauthorized = await requestJson(`${base}/v1/status`, { origin });
  assert.equal(unauthorized.status, 401);

  const status = await requestJson(`${base}/v1/status`, {
    origin,
    token: paired.body.accessToken,
  });
  assert.equal(status.status, 200);
  assert.equal(status.body.paired, true);
  assert.equal(status.body.executionEnabled, false);
  assert.equal(status.body.fileAccessEnabled, false);
  assert.deepEqual(status.body.capabilities, []);

  const wrongOriginStatus = await requestJson(`${base}/v1/status`, {
    origin: 'https://attacker.invalid',
    token: paired.body.accessToken,
  });
  assert.equal(wrongOriginStatus.status, 403);

  const unpaired = await requestJson(`${base}/v1/unpair`, {
    origin,
    token: paired.body.accessToken,
    method: 'POST',
  });
  assert.equal(unpaired.status, 200);
  assert.equal(unpaired.body.paired, false);

  const revokedStatus = await requestJson(`${base}/v1/status`, {
    origin,
    token: paired.body.accessToken,
  });
  assert.equal(revokedStatus.status, 401);
});
