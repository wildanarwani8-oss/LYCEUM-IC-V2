import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import type { AuthUser } from './localAuth.ts';

const SCOPE = 'https://www.googleapis.com/auth/drive.file';
const TOKEN_DIR = path.resolve(process.cwd(), 'storage/google-drive/users');
const STATE_DIR = path.resolve(process.cwd(), 'storage/google-drive/oauth-states');
const cfg = () => ({
  id: process.env.GOOGLE_CLIENT_ID ?? '',
  secret: process.env.GOOGLE_CLIENT_SECRET ?? '',
  redirect: process.env.GOOGLE_REDIRECT_URI ?? '',
  key: process.env.GOOGLE_TOKEN_ENCRYPTION_KEY ?? '',
  pickerKey: process.env.GOOGLE_PICKER_API_KEY ?? '',
  appId: process.env.GOOGLE_CLOUD_PROJECT_NUMBER ?? '',
});
const ready = () => Boolean(cfg().id && cfg().secret && cfg().redirect && cfg().key && cfg().key.length >= 32);
const userTokenFile = (userId: string) => path.join(TOKEN_DIR, crypto.createHash('sha256').update(userId).digest('hex') + '.enc');
const oauthStateFile = (state: string) => path.join(STATE_DIR, crypto.createHash('sha256').update(state).digest('hex') + '.json');
const userKey = (userId: string) => crypto.createHmac('sha256', cfg().key).update('LYCEUM|IX|GOOGLE-DRIVE|USER|' + userId).digest();

function saveTokens(userId: string, value: Record<string, unknown>) {
  const target = userTokenFile(userId);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', userKey(userId), iv);
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(value)), cipher.final()]);
  const temp = target + '.' + process.pid + '.' + crypto.randomUUID() + '.tmp';
  const descriptor = fs.openSync(temp, 'wx', 0o600);
  try {
    fs.writeFileSync(descriptor, Buffer.concat([iv, cipher.getAuthTag(), encrypted]));
    fs.fsyncSync(descriptor);
  } finally {
    fs.closeSync(descriptor);
  }
  fs.renameSync(temp, target);
}
function readTokens(userId: string): Record<string, any> | null {
  const target = userTokenFile(userId);
  if (!fs.existsSync(target)) return null;
  const raw = fs.readFileSync(target);
  if (raw.length < 29) throw new Error('Invalid encrypted Google token.');
  const decipher = crypto.createDecipheriv('aes-256-gcm', userKey(userId), raw.subarray(0, 12));
  decipher.setAuthTag(raw.subarray(12, 28));
  return JSON.parse(Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString());
}
async function token(userId: string): Promise<string> {
  const current = readTokens(userId);
  if (!current) throw new Error('Google Drive is not connected for this LYCEUM user.');
  if (current.access_token && Number(current.expires_at) > Date.now() + 60000) return current.access_token;
  if (!current.refresh_token) throw new Error('Reconnect Google Drive to renew access.');
  const c = cfg();
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: c.id, client_secret: c.secret, refresh_token: current.refresh_token, grant_type: 'refresh_token' }),
  });
  const next = await response.json() as Record<string, any>;
  if (!response.ok) throw new Error('Google access-token refresh failed.');
  saveTokens(userId, { ...current, ...next, refresh_token: current.refresh_token, expires_at: Date.now() + Number(next.expires_in ?? 3600) * 1000 });
  return String(next.access_token);
}
async function drive(userId: string, url: string, init: RequestInit = {}) {
  const access = await token(userId);
  const response = await fetch(url, { ...init, headers: { authorization: 'Bearer ' + access, ...(init.headers ?? {}) } });
  if (!response.ok) throw new Error('Google Drive API returned HTTP ' + response.status + '.');
  return response;
}
function requireUser(req: import('express').Request, res: import('express').Response): AuthUser | null {
  const user = req.authUser;
  if (!user?.id) {
    res.status(401).json({ error: 'LYCEUM authentication is required for Google Drive.' });
    return null;
  }
  return user;
}
async function findOrCreateFolder(userId: string, name: string, parentId?: string) {
  const escapedName = name.replaceAll('\\', '\\\\').replaceAll("'", "\\'");
  const query = "name='" + escapedName + "'" +
    " and mimeType='application/vnd.google-apps.folder' and trashed=false" +
    (parentId ? " and '" + parentId + "' in parents" : '');
  const params = new URLSearchParams({ q: query, fields: 'files(id,name)' });
  const found = await drive(userId, 'https://www.googleapis.com/drive/v3/files?' + params);
  const listing = await found.json() as { files?: Array<{ id: string; name: string }> };
  if (listing.files?.[0]) return listing.files[0];
  const created = await drive(userId, 'https://www.googleapis.com/drive/v3/files', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name, mimeType: 'application/vnd.google-apps.folder', ...(parentId ? { parents: [parentId] } : {}) }),
  });
  return await created.json() as { id: string; name: string };
}

export const googleDriveRouter = Router();
googleDriveRouter.use((_req, res, next) => {
  res.set('Cache-Control', 'private, no-store');
  next();
});
googleDriveRouter.use((req, res, next) => {
  if (!requireUser(req, res)) return;
  next();
});
googleDriveRouter.get('/status', (req, res) => {
  const user = requireUser(req, res); if (!user) return;
  res.set('Cache-Control', 'private, no-store');
  res.json({
    configured: ready(), connected: ready() && fs.existsSync(userTokenFile(user.id)),
    pickerReady: Boolean(cfg().pickerKey && cfg().appId), scope: SCOPE,
  });
});
googleDriveRouter.get('/auth/start', (req, res) => {
  const user = requireUser(req, res); if (!user) return;
  if (!ready()) { res.status(503).json({ error: 'Google OAuth environment is incomplete.' }); return; }
  const state = crypto.randomBytes(32).toString('hex');
  fs.mkdirSync(STATE_DIR, { recursive: true });
  fs.writeFileSync(oauthStateFile(state), JSON.stringify({ userId: user.id, expiresAt: Date.now() + 600000 }), { mode: 0o600, flag: 'wx' });
  const c = cfg();
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.search = new URLSearchParams({
    client_id: c.id, redirect_uri: c.redirect, response_type: 'code', scope: SCOPE,
    access_type: 'offline', prompt: 'consent', include_granted_scopes: 'true', state,
  }).toString();
  res.redirect(url.toString());
});
googleDriveRouter.get('/auth/callback', async (req, res) => {
  const user = requireUser(req, res); if (!user) return;
  try {
    const state = String(req.query.state ?? '');
    let pending: { userId: string; expiresAt: number } | null = null;
    try {
      pending = JSON.parse(fs.readFileSync(oauthStateFile(state), 'utf8')) as { userId: string; expiresAt: number };
    } catch { pending = null; }
    if (!pending || pending.expiresAt < Date.now() || pending.userId !== user.id) {
      if (pending && pending.expiresAt < Date.now()) {
        try { fs.unlinkSync(oauthStateFile(state)); } catch { /* expired state cleanup is best effort */ }
      }
      res.status(400).send('Authorization state expired or belongs to another LYCEUM user. Reconnect from LYCEUM.');
      return;
    }
    fs.unlinkSync(oauthStateFile(state));
    if (req.query.error || !req.query.code) { res.redirect('/?drive=cancelled'); return; }
    const c = cfg();
    const response = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ code: String(req.query.code), client_id: c.id, client_secret: c.secret, redirect_uri: c.redirect, grant_type: 'authorization_code' }),
    });
    const result = await response.json() as Record<string, any>;
    if (!response.ok || !result.access_token) throw new Error('OAuth token exchange failed.');
    const previous = readTokens(user.id);
    if (!result.refresh_token && previous?.refresh_token) result.refresh_token = previous.refresh_token;
    result.expires_at = Date.now() + Number(result.expires_in ?? 3600) * 1000;
    saveTokens(user.id, result);
    res.redirect('/?drive=connected');
  } catch { res.redirect('/?drive=error'); }
});
googleDriveRouter.get('/picker-config', async (req, res) => {
  const user = requireUser(req, res); if (!user) return;
  try {
    if (!ready() || !cfg().pickerKey || !cfg().appId) { res.status(409).json({ error: 'Google Drive Picker is not configured.' }); return; }
    res.set('Cache-Control', 'private, no-store');
    res.json({ apiKey: cfg().pickerKey, appId: cfg().appId, accessToken: await token(user.id) });
  } catch (error) { res.status(409).json({ error: error instanceof Error ? error.message : 'Picker unavailable.' }); }
});
googleDriveRouter.post('/disconnect', (req, res) => {
  const user = requireUser(req, res); if (!user) return;
  const target = userTokenFile(user.id);
  if (fs.existsSync(target)) fs.unlinkSync(target);
  res.json({ disconnected: true });
});
googleDriveRouter.get('/files', async (req, res) => {
  const user = requireUser(req, res); if (!user) return;
  try {
    const name = String(req.query.q ?? '').slice(0, 100).replaceAll("'", '').replaceAll(String.fromCharCode(92), '');
    const q = "trashed=false" + (name ? " and name contains '" + name + "'" : '');
    const params = new URLSearchParams({ q, pageSize: '50', orderBy: 'modifiedTime desc', fields: 'files(id,name,mimeType,modifiedTime,webViewLink,size),nextPageToken' });
    const response = await drive(user.id, 'https://www.googleapis.com/drive/v3/files?' + params);
    res.json(await response.json());
  } catch (error) { res.status(502).json({ error: error instanceof Error ? error.message : 'Drive search failed.' }); }
});
googleDriveRouter.post('/archive-folder', async (req, res) => {
  const user = requireUser(req, res); if (!user) return;
  try {
    const q = encodeURIComponent("name='LYCEUM | IX' and mimeType='application/vnd.google-apps.folder' and trashed=false");
    const found = await drive(user.id, 'https://www.googleapis.com/drive/v3/files?q=' + q + '&fields=files(id,name)');
    const listing = await found.json() as any;
    if (listing.files?.[0]) { res.json({ folder: listing.files[0], created: false }); return; }
    const created = await drive(user.id, 'https://www.googleapis.com/drive/v3/files', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: 'LYCEUM | IX', mimeType: 'application/vnd.google-apps.folder' }),
    });
    res.status(201).json({ folder: await created.json(), created: true });
  } catch (error) { res.status(502).json({ error: error instanceof Error ? error.message : 'Folder creation failed.' }); }
});
googleDriveRouter.post('/upload', async (req, res) => {
  const user = requireUser(req, res); if (!user) return;
  try {
    if (req.body?.confirmed !== true) { res.status(403).json({ error: 'CEO confirmation is required.' }); return; }
    const name = String(req.body?.name ?? '').trim().slice(0, 180);
    const mime = String(req.body?.mimeType ?? 'application/octet-stream').slice(0, 120);
    const encoded = String(req.body?.base64 ?? '');
    const parent = String(req.body?.folderId ?? '');
    if (!name || !encoded || encoded.length > 20000000 || !/^[A-Za-z0-9+/=]+$/.test(encoded)) { res.status(400).json({ error: 'Invalid file or file exceeds 15 MB.' }); return; }
    const boundary = 'lyceum_' + crypto.randomBytes(12).toString('hex');
    const metadata = JSON.stringify({ name, ...(parent ? { parents: [parent] } : {}) });
    const body = Buffer.concat([
      Buffer.from('--' + boundary + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' + metadata + '\r\n--' + boundary + '\r\nContent-Type: ' + mime + '\r\n\r\n'),
      Buffer.from(encoded, 'base64'), Buffer.from('\r\n--' + boundary + '--'),
    ]);
    const response = await drive(user.id, 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,webViewLink,size', {
      method: 'POST', headers: { 'content-type': 'multipart/related; boundary=' + boundary }, body,
    });
    res.status(201).json({ file: await response.json() });
  } catch (error) { res.status(502).json({ error: error instanceof Error ? error.message : 'Drive upload failed.' }); }
});
/** Auto-archive generated project images under the authenticated user's Drive account. */
googleDriveRouter.post('/archive-generated', async (req, res) => {
  const user = requireUser(req, res); if (!user) return;
  try {
    const name = String(req.body?.name ?? '').trim().replace(/[/:*?"<>|]/g, '-').replaceAll(String.fromCharCode(92), '-').slice(0, 160);
    const mime = String(req.body?.mimeType ?? '');
    const encoded = String(req.body?.base64 ?? '');
    const allowedMime = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);
    if (!name || !allowedMime.has(mime) || !encoded || encoded.length > 20000000 ||
        !/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)) {
      res.status(400).json({ error: 'Invalid generated image. Supported: PNG, JPEG, WebP, GIF up to 15 MB.' });
      return;
    }
    const bytes = Buffer.from(encoded, 'base64');
    if (!bytes.length || bytes.length > 15 * 1024 * 1024) {
      res.status(413).json({ error: 'Generated image exceeds the 15 MB archive limit.' });
      return;
    }
    const root = await findOrCreateFolder(user.id, 'LYCEUM | IX');
    const images = await findOrCreateFolder(user.id, 'Generated Images', root.id);
    const boundary = 'lyceum_auto_' + crypto.randomBytes(12).toString('hex');
    const metadata = JSON.stringify({
      name, parents: [images.id],
      appProperties: { lyceumArchive: 'generated-image', archivePolicy: 'auto-no-confirm' },
    });
    const body = Buffer.concat([
      Buffer.from('--' + boundary + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' + metadata + '\r\n--' + boundary + '\r\nContent-Type: ' + mime + '\r\n\r\n'),
      bytes, Buffer.from('\r\n--' + boundary + '--'),
    ]);
    const response = await drive(user.id, 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,webViewLink,size', {
      method: 'POST', headers: { 'content-type': 'multipart/related; boundary=' + boundary }, body,
    });
    res.status(201).json({ archived: true, policy: 'auto-no-confirm', folder: images.name, file: await response.json() });
  } catch (error) {
    res.status(502).json({ archived: false, error: error instanceof Error ? error.message : 'Generated image archive failed.' });
  }
});
googleDriveRouter.get('/generated-images', async (req, res) => {
  const user = requireUser(req, res); if (!user) return;
  try {
    const root = await findOrCreateFolder(user.id, 'LYCEUM | IX');
    const images = await findOrCreateFolder(user.id, 'Generated Images', root.id);
    const params = new URLSearchParams({
      q: "'" + images.id + "' in parents and trashed=false",
      pageSize: '100', orderBy: 'modifiedTime desc',
      fields: 'files(id,name,mimeType,modifiedTime,webViewLink,size),nextPageToken',
    });
    const response = await drive(user.id, 'https://www.googleapis.com/drive/v3/files?' + params);
    res.json({ folder: images, ...(await response.json() as object) });
  } catch (error) {
    res.status(502).json({ error: error instanceof Error ? error.message : 'Generated image retrieval failed.' });
  }
});
googleDriveRouter.get('/download/:fileId', async (req, res) => {
  const user = requireUser(req, res); if (!user) return;
  try {
    const id = String(req.params.fileId);
    if (!/^[A-Za-z0-9_-]{5,200}$/.test(id)) { res.status(400).json({ error: 'Invalid file ID.' }); return; }
    const response = await drive(user.id, 'https://www.googleapis.com/drive/v3/files/' + encodeURIComponent(id) + '?alt=media');
    res.setHeader('content-type', response.headers.get('content-type') ?? 'application/octet-stream');
    const bytes = Buffer.from(await response.arrayBuffer());
    res.setHeader('content-length', String(bytes.length)); res.end(bytes);
  } catch (error) { res.status(502).json({ error: error instanceof Error ? error.message : 'Drive download failed.' }); }
});
