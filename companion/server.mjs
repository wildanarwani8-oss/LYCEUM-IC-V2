/**
 * AINUN Local Companion — safe pairing-only MVP.
 * Node.js 20+, no third-party dependencies, loopback only.
 * This MVP does not inspect applications, access files, or execute tasks.
 */
import { createServer } from 'node:http';
import { randomBytes, timingSafeEqual } from 'node:crypto';

const HOST = '127.0.0.1';
const PORT = Number(process.env.AINUN_BRIDGE_PORT || 43179);
const ALLOWED_ORIGIN = process.env.AINUN_ALLOWED_ORIGIN || '';
const PAIRING_TTL_MS = 5 * 60 * 1000;

if (!Number.isInteger(PORT) || PORT < 1024 || PORT > 65535) {
  throw new Error('AINUN_BRIDGE_PORT must be an integer between 1024 and 65535.');
}
if (!ALLOWED_ORIGIN || !/^https?:\/\//.test(ALLOWED_ORIGIN)) {
  throw new Error('Set AINUN_ALLOWED_ORIGIN to the exact LYCEUM app origin before starting the bridge.');
}

let pairingCode = randomBytes(32).toString('hex');
let pairingExpiresAt = Date.now() + PAIRING_TTL_MS;
let pairedSecret = null;

const safeEqual = (a, b) => {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
};

function send(res, status, payload, origin) {
  if (origin === ALLOWED_ORIGIN) {
    res.setHeader('Access-Control-Allow-Origin', ALLOWED_ORIGIN);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
  }
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(payload));
}

function isLocalHostHeader(value = '') {
  return value === `127.0.0.1:${PORT}` || value === `localhost:${PORT}`;
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    let bodyBytes = 0;
    let rejected = false;

    req.on('data', (chunk) => {
      if (rejected) return;
      bodyBytes += chunk.length;
      if (bodyBytes > 4096) {
        rejected = true;
        reject(new Error('Request body too large.'));
        return;
      }
      body += chunk.toString('utf8');
    });
    req.on('end', () => {
      if (rejected) return;
      try { resolve(body ? JSON.parse(body) : {}); }
      catch { reject(new Error('Invalid JSON body.')); }
    });
    req.on('error', (error) => {
      if (!rejected) reject(error);
    });
    req.on('aborted', () => {
      if (!rejected) reject(new Error('Request aborted.'));
    });
  });
}

const server = createServer(async (req, res) => {
  const origin = req.headers.origin || '';
  if (!isLocalHostHeader(req.headers.host)) return send(res, 403, { error: 'Invalid Host header.' }, origin);
  if (origin && origin !== ALLOWED_ORIGIN) return send(res, 403, { error: 'Origin is not allowlisted.' }, origin);

  if (req.method === 'OPTIONS') {
    if (origin !== ALLOWED_ORIGIN) return send(res, 403, { error: 'Origin is not allowlisted.' }, origin);
    res.writeHead(204, {
      'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Authorization, Content-Type',
      'Access-Control-Max-Age': '300',
      ...(req.headers['access-control-request-private-network'] === 'true'
        ? { 'Access-Control-Allow-Private-Network': 'true' }
        : {}),
      Vary: 'Origin',
    });
    return res.end();
  }

  const path = new URL(req.url || '/', `http://${HOST}:${PORT}`).pathname;

  if (req.method === 'GET' && path === '/health') {
    return send(res, 200, {
      service: 'AINUN Local Companion',
      version: '0.1.0',
      state: pairedSecret ? 'paired' : 'unpaired',
      executionEnabled: false,
      fileAccessEnabled: false,
      applicationDiscoveryEnabled: false,
    }, origin);
  }

  if (req.method === 'POST' && path === '/v1/pair') {
    if (origin !== ALLOWED_ORIGIN) return send(res, 403, { error: 'Pairing must originate from the exact allowlisted LYCEUM origin.' }, origin);
    if (!pairingCode || Date.now() > pairingExpiresAt) {
      return send(res, 410, { error: 'Pairing code expired. Restart the companion to generate a new code.' }, origin);
    }
    let body;
    try { body = await readJson(req); } catch (error) {
      return send(res, 400, { error: error.message }, origin);
    }
    if (!safeEqual(body.code, pairingCode)) return send(res, 401, { error: 'Invalid pairing code.' }, origin);
    pairedSecret = randomBytes(32).toString('hex');
    pairingCode = null;
    return send(res, 200, {
      paired: true,
      accessToken: pairedSecret,
      executionEnabled: false,
      message: 'Pairing berhasil. Companion masih hanya menyediakan health/status; belum ada akses file atau eksekusi aplikasi.',
    }, origin);
  }

  if (req.method === 'POST' && path === '/v1/unpair') {
    const bearer = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    if (!pairedSecret || !safeEqual(bearer, pairedSecret)) return send(res, 401, { error: 'Unauthorized.' }, origin);
    pairedSecret = null;
    return send(res, 200, { paired: false, message: 'Pairing dicabut.' }, origin);
  }

  if (req.method === 'GET' && path === '/v1/status') {
    const bearer = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    if (!pairedSecret || !safeEqual(bearer, pairedSecret)) return send(res, 401, { error: 'Unauthorized.' }, origin);
    return send(res, 200, {
      paired: true,
      executionEnabled: false,
      fileAccessEnabled: false,
      applicationDiscoveryEnabled: false,
      capabilities: [],
    }, origin);
  }

  return send(res, 404, { error: 'Not found.' }, origin);
});

server.listen(PORT, HOST, () => {
  console.log('AINUN Local Companion 0.1.0');
  console.log(`Listening only on http://${HOST}:${PORT}`);
  console.log(`Allowed web origin: ${ALLOWED_ORIGIN}`);
  console.log(`One-time pairing code (valid 5 minutes): ${pairingCode}`);
  console.log('MVP safety: no file access, app discovery, or task execution.');
});

function shutdown() {
  pairedSecret = null;
  server.close(() => process.exit(0));
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
