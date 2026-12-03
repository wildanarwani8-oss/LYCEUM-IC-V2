import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { NextFunction, Request, Response } from 'express';

export type AuthRole = 'admin' | 'member';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: AuthRole;
  createdAt: string;
}

interface StoredUser extends AuthUser {
  passwordSalt: string;
  passwordHash: string;
}

interface StoredSession {
  tokenHash: string;
  userId: string;
  expiresAt: number;
}

interface AuthStore {
  users: StoredUser[];
  sessions: StoredSession[];
  projectOwners: Record<string, string>;
}

declare global {
  namespace Express {
    interface Request {
      authUser?: AuthUser;
    }
  }
}

export class LocalAuthError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.name = 'LocalAuthError';
    this.statusCode = statusCode;
  }
}

const AUTH_MODE = process.env.AUTH_MODE ?? (process.env.NODE_ENV === 'production' ? 'disabled' : 'local');
if (AUTH_MODE !== 'local' && AUTH_MODE !== 'proxy' && AUTH_MODE !== 'disabled') {
  throw new Error('AUTH_MODE must be "local", "proxy", or "disabled".');
}
if (process.env.NODE_ENV === 'production' && AUTH_MODE !== 'proxy') {
  throw new Error('Production requires AUTH_MODE=proxy; unauthenticated and local JSON modes are forbidden.');
}
const PROXY_AUTH_SECRET = process.env.AUTH_PROXY_SHARED_SECRET ?? '';
const PROXY_TRUSTED_IPS = new Set((process.env.AUTH_PROXY_TRUSTED_IPS ?? '').split(',').map((value) => value.trim()).filter(Boolean));
if (AUTH_MODE === 'proxy' && (PROXY_AUTH_SECRET.length < 32 || PROXY_TRUSTED_IPS.size === 0)) {
  throw new Error('AUTH_MODE=proxy requires AUTH_PROXY_SHARED_SECRET (32+ characters) and AUTH_PROXY_TRUSTED_IPS.');
}
export const localAuthEnabled = AUTH_MODE !== 'disabled';
export const localCredentialAuthEnabled = AUTH_MODE === 'local';
const SESSION_COOKIE = 'lyceum_session';
const configuredSessionTtl = Number(process.env.AUTH_SESSION_TTL_DAYS ?? 7);
const SESSION_TTL_DAYS = Number.isFinite(configuredSessionTtl)
  ? Math.min(30, Math.max(1, configuredSessionTtl))
  : 7;
const STORE_PATH = path.resolve(
  process.env.AUTH_STORE_PATH ?? path.join(process.cwd(), 'storage', 'auth', 'identity.json'),
);
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT = 10;
const authAttempts = new Map<string, { count: number; resetAt: number }>();

function emptyStore(): AuthStore {
  return { users: [], sessions: [], projectOwners: {} };
}

function readStore(): AuthStore {
  fs.mkdirSync(path.dirname(STORE_PATH), { recursive: true });
  try {
    const parsed = JSON.parse(fs.readFileSync(STORE_PATH, 'utf8')) as Partial<AuthStore>;
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      projectOwners: parsed.projectOwners && typeof parsed.projectOwners === 'object'
        ? parsed.projectOwners
        : {},
    };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return emptyStore();
    throw error;
  }
}

function writeStore(store: AuthStore): void {
  fs.mkdirSync(path.dirname(STORE_PATH), { recursive: true });
  const temporaryPath = STORE_PATH + '.' + process.pid + '.' + crypto.randomBytes(4).toString('hex') + '.tmp';
  fs.writeFileSync(temporaryPath, JSON.stringify(store, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(temporaryPath, STORE_PATH);
}

function publicUser(user: StoredUser): AuthUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    createdAt: user.createdAt,
  };
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function registrationAllowed(): boolean {
  const store = readStore();
  return localCredentialAuthEnabled && (store.users.length === 0 || process.env.AUTH_ALLOW_REGISTRATION === 'true');
}

export function createUser(emailInput: string, password: string, nameInput: string): AuthUser {
  if (!localCredentialAuthEnabled) throw new LocalAuthError('Local credential authentication is disabled.', 404);
  const email = String(emailInput ?? '').trim().toLowerCase();
  const name = String(nameInput ?? '').trim().slice(0, 80);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new LocalAuthError('Enter a valid email address.', 400);
  }
  if (typeof password !== 'string' || password.length < 12 || password.length > 256) {
    throw new LocalAuthError('Password must contain 12 to 256 characters.', 400);
  }
  if (!name) throw new LocalAuthError('Name is required.', 400);

  const store = readStore();
  if (store.users.length > 0 && process.env.AUTH_ALLOW_REGISTRATION !== 'true') {
    throw new LocalAuthError('Registration is closed. Ask an administrator.', 403);
  }
  if (store.users.some((user) => user.email === email)) {
    throw new LocalAuthError('Unable to create this account. Check the details or sign in.', 409);
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const user: StoredUser = {
    id: 'usr-' + crypto.randomBytes(12).toString('hex'),
    email,
    name,
    role: store.users.length === 0 ? 'admin' : 'member',
    createdAt: new Date().toISOString(),
    passwordSalt: salt,
    passwordHash: hashPassword(password, salt),
  };
  store.users.push(user);
  writeStore(store);
  return publicUser(user);
}

export function authenticateCredentials(emailInput: string, password: string): AuthUser | null {
  const email = String(emailInput ?? '').trim().toLowerCase();
  const store = readStore();
  const user = store.users.find((entry) => entry.email === email);
  if (!user) {
    hashPassword(typeof password === 'string' ? password : '', 'lyceum-local-auth-dummy-salt');
    return null;
  }
  if (typeof password !== 'string' || password.length > 256) return null;
  const actual = Buffer.from(hashPassword(password, user.passwordSalt), 'hex');
  const expected = Buffer.from(user.passwordHash, 'hex');
  if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) return null;
  return publicUser(user);
}

export function createSession(userId: string): string {
  const store = readStore();
  if (!store.users.some((user) => user.id === userId)) {
    throw new LocalAuthError('Account not found.', 404);
  }
  const token = crypto.randomBytes(32).toString('hex');
  const now = Date.now();
  store.sessions = store.sessions.filter((session) => session.expiresAt > now);
  store.sessions.push({
    tokenHash: hashToken(token),
    userId,
    expiresAt: now + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000,
  });
  writeStore(store);
  return token;
}

export function getUserForSessionToken(token: string | null | undefined): AuthUser | null {
  if (!token) return null;
  const store = readStore();
  const digest = hashToken(token);
  const session = store.sessions.find((entry) => entry.tokenHash === digest);
  if (!session) return null;
  if (session.expiresAt <= Date.now()) {
    store.sessions = store.sessions.filter((entry) => entry.tokenHash !== digest);
    writeStore(store);
    return null;
  }
  const user = store.users.find((entry) => entry.id === session.userId);
  return user ? publicUser(user) : null;
}

export function revokeSessionToken(token: string | null | undefined): void {
  if (!token) return;
  const digest = hashToken(token);
  const store = readStore();
  store.sessions = store.sessions.filter((entry) => entry.tokenHash !== digest);
  writeStore(store);
}

export function sessionTokenFromRequest(req: Request): string | null {
  const header = req.headers.cookie ?? '';
  const cookie = header.split(';').map((part) => part.trim()).find((part) => part.startsWith(SESSION_COOKIE + '='));
  if (!cookie) return null;
  return cookie.slice(SESSION_COOKIE.length + 1);
}

function firstHeaderToken(value: string | undefined): string {
  return String(value ?? '').split(',')[0].trim().toLowerCase();
}

function isHttpsRequest(req?: Request): boolean {
  if (!req) return process.env.NODE_ENV === 'production';
  if (req.secure) return true;
  return firstHeaderToken(req.get?.('x-forwarded-proto')) === 'https';
}

function sessionCookieOptions(req?: Request) {
  const https = isHttpsRequest(req);
  return {
    httpOnly: true,
    secure: https || process.env.NODE_ENV === 'production',
    sameSite: (https ? 'none' : 'lax') as 'none' | 'lax',
    ...(https ? { partitioned: true } : {}),
    path: '/',
  };
}

export function setSessionCookie(res: Response, token: string, req?: Request): void {
  res.cookie(SESSION_COOKIE, token, {
    ...sessionCookieOptions(req),
    maxAge: SESSION_TTL_DAYS * 24 * 60 * 60 * 1000,
  });
}

export function clearSessionCookie(res: Response, req?: Request): void {
  res.clearCookie(SESSION_COOKIE, sessionCookieOptions(req));
}

export function authenticateRequest(req: Request): AuthUser | null {
  return getUserForSessionToken(sessionTokenFromRequest(req));
}

export function getRequestAuthUser(req: Request): AuthUser | null {
  if (AUTH_MODE === 'proxy') return authenticateProxyRequest(req);
  if (AUTH_MODE === 'local') return authenticateRequest(req);
  return null;
}

export function isSameOriginRequest(req: Request): boolean {
  const origin = req.get('origin');
  const host = firstHeaderToken(req.get('host'));
  if (!origin || !host) return false;
  try {
    const parsed = new URL(origin);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return false;
    }
    const originHost = parsed.host.toLowerCase();
    const originHostname = parsed.hostname.toLowerCase();

    if (originHost === host) {
      return true;
    }

    const remoteAddr = req.socket?.remoteAddress;
    const fromLoopbackOrUnitMock = !remoteAddr || /^(::ffff:)?(127\.0\.0\.1|::1)$/.test(remoteAddr);
    const forwardedHost = firstHeaderToken(req.get('x-forwarded-host'));
    if (!fromLoopbackOrUnitMock || !forwardedHost) {
      return false;
    }

    const forwardedProto = firstHeaderToken(req.get('x-forwarded-proto'));
    if (forwardedProto === 'http' || forwardedProto === 'https') {
      if (parsed.protocol !== `${forwardedProto}:`) {
        return false;
      }
    }

    if (originHost === forwardedHost) {
      return true;
    }

    const proxyPort = String(process.env.NGINX_PORT ?? process.env.PORT ?? '8080').trim();
    if (
      (forwardedHost === 'localhost' || forwardedHost === '127.0.0.1') &&
      originHostname === forwardedHost &&
      (!parsed.port || parsed.port === proxyPort)
    ) {
      return true;
    }

    return false;
  } catch {
    return false;
  }
}


function trustedProxyRequest(req: Request): boolean {
  const remote = String(req.socket?.remoteAddress ?? '').replace(/^::ffff:/, '');
  return PROXY_TRUSTED_IPS.has(remote);
}

function requestBodySha256(req: Request): string {
  const body = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
  return crypto.createHash('sha256').update(body).digest('hex');
}

function proxyIdentitySignature(req: Request, fields: {
  userId: string; email: string; name: string; role: string; timestamp: string;
  nonce: string; bodySha256: string;
}): string {
  const canonical = [
    fields.timestamp, fields.nonce, fields.bodySha256,
    req.method.toUpperCase(), req.originalUrl,
    fields.userId, fields.email, fields.name, fields.role,
  ].join('\n');
  return crypto.createHmac('sha256', PROXY_AUTH_SECRET).update(canonical).digest('hex');
}

export function createProxyAuthSignature(req: Request, fields: {
  userId: string; email: string; name: string; role: string; timestamp: string;
  nonce: string; bodySha256: string;
}): string {
  return proxyIdentitySignature(req, fields);
}

function consumeProxyNonce(nonce: string): boolean {
  const directory = path.resolve(path.dirname(STORE_PATH), 'proxy-nonces');
  fs.mkdirSync(directory, { recursive: true, mode: 0o700 });
  const now = Date.now();
  try {
    for (const entry of fs.readdirSync(directory)) {
      const target = path.join(directory, entry);
      try {
        if (now - fs.statSync(target).mtimeMs > 120_000) fs.unlinkSync(target);
      } catch { /* concurrent cleanup is harmless */ }
    }
  } catch { return false; }
  const target = path.join(directory, crypto.createHash('sha256').update(nonce).digest('hex') + '.nonce');
  try {
    fs.writeFileSync(target, String(now), { encoding: 'utf8', flag: 'wx', mode: 0o600 });
    return true;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'EEXIST') return false;
    return false;
  }
}

function proxyFieldsFromRequest(req: Request) {
  return {
    userId: String(req.get('x-lyceum-user-id') ?? ''),
    email: String(req.get('x-lyceum-user-email') ?? ''),
    name: String(req.get('x-lyceum-user-name') ?? ''),
    role: String(req.get('x-lyceum-user-role') ?? ''),
    timestamp: String(req.get('x-lyceum-auth-timestamp') ?? ''),
    nonce: String(req.get('x-lyceum-auth-nonce') ?? ''),
    bodySha256: String(req.get('x-lyceum-body-sha256') ?? ''),
  };
}

export function authenticateProxyHeaders(req: Request): AuthUser | null {
  if (!trustedProxyRequest(req)) return null;
  const fields = proxyFieldsFromRequest(req);
  const signature = String(req.get('x-lyceum-auth-signature') ?? '');
  if (!/^[A-Za-z0-9._:@-]{1,128}$/.test(fields.userId) ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email) ||
      !fields.name.trim() || fields.name.length > 80 ||
      !['admin', 'member'].includes(fields.role) ||
      !/^\d{13}$/.test(fields.timestamp) ||
      !/^[a-f0-9]{32,128}$/i.test(fields.nonce) ||
      !/^[a-f0-9]{64}$/i.test(fields.bodySha256) ||
      !/^[a-f0-9]{64}$/i.test(signature)) return null;
  const age = Math.abs(Date.now() - Number(fields.timestamp));
  if (!Number.isFinite(age) || age > 60_000) return null;
  const expected = Buffer.from(proxyIdentitySignature(req, fields), 'hex');
  const actual = Buffer.from(signature, 'hex');
  if (actual.length !== expected.length || !crypto.timingSafeEqual(actual, expected)) return null;
  // Consume the nonce before accepting body bytes so a replay cannot reserve body-stream capacity.
  if (!consumeProxyNonce(fields.nonce)) return null;
  return {
    id: fields.userId, email: fields.email.toLowerCase(), name: fields.name.trim(),
    role: fields.role as AuthRole, createdAt: new Date(Number(fields.timestamp)).toISOString(),
  };
}

export function verifyProxyBodyDigest(req: Request, actualBodyHash: string): boolean {
  const fields = proxyFieldsFromRequest(req);
  if (!/^[a-f0-9]{64}$/i.test(actualBodyHash) ||
      !/^[a-f0-9]{64}$/i.test(fields.bodySha256)) return false;
  const supplied = Buffer.from(fields.bodySha256, 'hex');
  const actual = Buffer.from(actualBodyHash, 'hex');
  if (supplied.length !== actual.length || !crypto.timingSafeEqual(supplied, actual)) return false;
  return true;
}

function authenticateProxyRequest(req: Request): AuthUser | null {
  const user = authenticateProxyHeaders(req);
  if (!user || !verifyProxyBodyDigest(req, requestBodySha256(req))) return null;
  return user;
}

export function allowAuthAttempt(req: Request, action: string): boolean {
  const key = action + ':' + (req.ip || req.socket.remoteAddress || 'unknown');
  const now = Date.now();
  const entry = authAttempts.get(key);
  if (!entry || entry.resetAt <= now) {
    authAttempts.set(key, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_LIMIT) return false;
  entry.count += 1;
  return true;
}

export function clearAuthAttempts(req: Request, action: string): void {
  const key = action + ':' + (req.ip || req.socket.remoteAddress || 'unknown');
  authAttempts.delete(key);
}

export function setProjectOwner(projectId: string, userId: string): void {
  const store = readStore();
  store.projectOwners[projectId] = userId;
  writeStore(store);
}

export function getProjectOwnerId(projectId: string): string | null {
  return readStore().projectOwners[projectId] ?? null;
}

export function removeProjectOwner(projectId: string): void {
  const store = readStore();
  delete store.projectOwners[projectId];
  writeStore(store);
}

export function assignUnownedProjectsToUser(projectIds: string[], userId: string): void {
  const store = readStore();
  let changed = false;
  for (const projectId of projectIds) {
    if (!store.projectOwners[projectId]) {
      store.projectOwners[projectId] = userId;
      changed = true;
    }
  }
  if (changed) writeStore(store);
}

export function localAuthMiddleware(req: Request, res: Response, next: NextFunction): void {
  const isVoiceWorkerRoute = req.path === '/ainun/voice/nodes/heartbeat'
    || req.path === '/ainun/voice/jobs/claim'
    || /^\/ainun\/voice\/jobs\/[^/]+\/(?:renew|complete)$/.test(req.path);
  if (req.path === '/health' || req.path === '/ainun/voice/providers' || isVoiceWorkerRoute) {
    next();
    return;
  }
  if (!localAuthEnabled) {
    next();
    return;
  }
  const user = req.authUser ?? (AUTH_MODE === 'proxy' ? authenticateProxyRequest(req) : authenticateRequest(req));
  if (!user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && !isSameOriginRequest(req)) {
    res.status(403).json({ error: 'Cross-origin request rejected.' });
    return;
  }
  req.authUser = user;
  next();
}

export function canAccessProject(user: AuthUser | undefined, projectId: string): boolean {
  if (!localAuthEnabled) return true;
  return Boolean(user && (user.role === 'admin' || getProjectOwnerId(projectId) === user.id));
}

export function requireProjectAccess(req: Request, res: Response, next: NextFunction): void {
  if (!localAuthEnabled) {
    next();
    return;
  }
  const user = req.authUser;
  if (!user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  if (canAccessProject(user, req.params.id)) {
    next();
    return;
  }
  res.status(404).json({ error: 'Project not found.' });
}

export function requireLocalRole(role: AuthRole) {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!localAuthEnabled) {
      next();
      return;
    }
    if (req.authUser?.role !== role) {
      res.status(403).json({ error: 'Administrator permission required.' });
      return;
    }
    next();
  };
}
