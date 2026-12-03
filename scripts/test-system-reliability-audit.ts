import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const read = (file: string) => fs.readFileSync(path.resolve(process.cwd(), file), 'utf8');
const storage = read('server/storage.ts');
const auth = read('server/localAuth.ts');
const queue = read('server/ainunVoice/jobQueue.ts');
const app = read('server.ts');
const ui = read('src/App.tsx');
const tree = fs.readdirSync('.', { withFileTypes: true });

const checks: Array<{ name: string; status: 'PASS' | 'GAP'; detail: string }> = [];

function check(name: string, condition: boolean, pass: string, gap: string) {
  assert.equal(typeof condition, 'boolean');
  checks.push({ name, status: condition ? 'PASS' : 'GAP', detail: condition ? pass : gap });
}

// Positive safety/control checks that should remain true.
check(
  'Auth store writes atomically',
  /writeFileSync\(temporaryPath[\s\S]*?renameSync\(temporaryPath, STORE_PATH\)/.test(auth),
  'Auth JSON is written to a temporary file then renamed.',
  'Auth writes are not atomic.',
);
check(
  'Voice queue writes atomically',
  /writeFileSync\(tmpFile[\s\S]*?renameSync\(tmpFile, JOBS_FILE\)/.test(queue),
  'Voice queue JSON is written to a temporary file then renamed.',
  'Voice queue writes are not atomic.',
);
check(
  '3D intake uses bounded decoder',
  /decodeAinun3DDataUrl\(filename/.test(app),
  '3D upload passes through its dedicated decoder/validator.',
  '3D upload bypasses its dedicated decoder/validator.',
);

// Explicitly characterize unresolved risks; these are expected GAP results,
// not passing claims that the production capabilities already exist.
check(
  'Account profile/avatar API exists',
  /app\.(get|post|put|patch)\(['"][^'"]*(profile|avatar)/i.test(app),
  'Account profile/avatar endpoint found.',
  'No account-scoped profile/avatar endpoint found in server.ts.',
);
check(
  'Dashboard preferences are account-backed',
  !/localStorage\.setItem\(['"]liyceum_(theme|ui_lang)/.test(ui),
  'Theme/language are not stored only in browser localStorage.',
  'Theme/language are browser-local localStorage values; cross-device sync is not implemented.',
);
check(
  'Backup/restore automation exists',
  tree.some((entry) => entry.isDirectory() && /backup|restore/i.test(entry.name)) ||
    fs.existsSync(path.resolve('scripts/backup.ts')) ||
    fs.existsSync(path.resolve('scripts/restore.ts')),
  'Backup/restore implementation found.',
  'No backup/restore scripts or root directories found by this focused repository probe.',
);
check(
  'Queue restart recovery requeues interrupted work',
  /status:\s*'queued'/.test(queue.slice(queue.indexOf('export function recoverStaleProcessingJobs'))),
  'Restart recovery requeues interrupted jobs.',
  'Restart recovery marks queued/processing jobs failed instead of requeueing.',
);
check(
  'Corrupt project data is surfaced',
  !/catch\s*\{\s*\/\/ Ignore corrupted project folder/.test(storage),
  'Corrupt project data is surfaced to caller.',
  'listProjects silently ignores corrupt project JSON; if no projects parse, it creates a demo project.',
);
check(
  'Reference image upload validates decoded size and signature',
  /byteLength.{0,100}(MAX|LIMIT)|MAX.{0,100}byteLength/i.test(app) &&
    /signature|magic bytes|sniff/i.test(app),
  'Reference image upload has explicit decoded-size and signature validation.',
  'Reference image upload validates data-URL prefix but no explicit decoded-size/signature check was found.',
);

for (const item of checks) {
  console.log(`[${item.status}] ${item.name}: ${item.detail}`);
}
console.log(`Reliability audit probes completed: ${checks.filter((x) => x.status === 'PASS').length} safeguards present; ${checks.filter((x) => x.status === 'GAP').length} known gaps remain.`);
