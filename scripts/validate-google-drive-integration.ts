import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (file: string) => fs.readFileSync(path.join(root, file), 'utf8');
const server = read('server/googleDrive.ts');
const appServer = read('server.ts');
const picker = read('src/services/googleDrivePicker.ts');
const client = read('src/services/googleDrive.ts');
const env = read('.env.example');
const settings = read('src/components/SettingsModal.tsx');
const checks: Array<[string, boolean]> = [
  ['least-privilege drive.file scope', server.includes('https://www.googleapis.com/auth/drive.file') && !server.includes('auth/drive"')],
  ['OAuth state is random, expires, persists and binds to LYCEUM user', server.includes('randomBytes(32)') && server.includes('600000') && server.includes('oauthStateFile(state)') && server.includes('pending.userId !== user.id')],
  ['tokens use AES-256-GCM at rest', server.includes('aes-256-gcm') && server.includes('getAuthTag')],
  ['per-user AES-256-GCM token storage', server.includes('aes-256-gcm') && server.includes('getAuthTag') && server.includes('userTokenFile(userId)') && server.includes('userKey(userId)')],
  ['every Drive route requires authenticated LYCEUM user', server.includes('googleDriveRouter.use((req, res, next)') && server.includes('req.authUser') && appServer.indexOf("app.use('/api', localAuthMiddleware)") < appServer.indexOf("app.use('/api/google-drive', googleDriveRouter)")],
  ['legacy shared token is not migrated or removed', !server.includes('storage/google-drive/token.enc') && !server.includes('lyceum_drive_session')],
  ['manual upload retains explicit confirmation', server.includes("req.body?.confirmed !== true") && client.includes('if (!confirmed)')],
  ['generated images auto-archive without per-file confirmation', server.includes("googleDriveRouter.post('/archive-generated'") && server.includes('auto-no-confirm') && server.includes('image/png') && client.includes('archiveGeneratedImage:') && client.includes('/api/google-drive/archive-generated')],
  ['generated image retrieval endpoint and helper exist', server.includes("googleDriveRouter.get('/generated-images'") && client.includes('listGeneratedImages:')],
  ['Settings exposes automatic archive policy and retrieval', settings.includes('kebijakan auto-arsip tanpa konfirmasi') && settings.includes('Ambil arsip gambar')],
  ['file-size upload limit', server.includes('20000000') && client.includes('15 * 1024 * 1024')],
  ['Drive Picker uses server-issued access token behind session middleware', picker.includes('/api/google-drive/picker-config') && picker.includes('setOAuthToken') && server.indexOf('googleDriveRouter.use((req, res, next)') >= 0 && server.indexOf('googleDriveRouter.use((req, res, next)') < server.indexOf("googleDriveRouter.get('/picker-config'")],
  ['search and download client helpers exist', client.includes('search:') && client.includes('downloadUrl:')],
  ['Settings UI has explicit connect, Picker, search and archive controls', settings.includes('Hubungkan Google Drive') && settings.includes('openGoogleDrivePicker') && settings.includes('window.confirm') && settings.includes('searchDrive')],
  ['secrets are placeholders only', env.includes('GOOGLE_CLIENT_SECRET=""') && !/GOOGLE_CLIENT_SECRET=.{8,}/.test(env)],
];
let failed = false;
for (const [label, ok] of checks) {
  process.stdout.write((ok ? 'PASS ' : 'FAIL ') + label + '\n');
  if (!ok) failed = true;
}
if (failed) process.exitCode = 1;
else process.stdout.write('Google Drive integration contract checks passed.\n');
