import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { readProjectsFromDirectory } from '../server/storage.ts';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'lyceum-project-integrity-'));
try {
  const empty = path.join(root, 'empty');
  fs.mkdirSync(empty);
  assert.deepEqual(readProjectsFromDirectory(empty), [], 'an actually empty project directory remains empty');

  const corrupt = path.join(root, 'corrupt');
  fs.mkdirSync(path.join(corrupt, 'project-broken'), { recursive: true });
  const brokenFile = path.join(corrupt, 'project-broken', 'project.json');
  fs.writeFileSync(brokenFile, '{not-json', 'utf8');
  assert.throws(
    () => readProjectsFromDirectory(corrupt),
    /Unable to load project "project-broken".*no demo fallback was created/,
    'corrupt JSON must surface an actionable error',
  );
  assert.equal(fs.readFileSync(brokenFile, 'utf8'), '{not-json', 'corrupt source data must remain untouched');

  const missing = path.join(root, 'missing');
  fs.mkdirSync(path.join(missing, 'project-without-json'), { recursive: true });
  assert.throws(
    () => readProjectsFromDirectory(missing),
    /Project data is missing: project-without-json\/project.json/,
    'a project directory without its JSON must not be silently ignored',
  );
  assert.equal(fs.existsSync(path.join(missing, 'project-without-json')), true, 'incomplete project folder must be preserved');

  console.log('Project integrity runtime tests passed: empty directory, corrupt JSON, missing project JSON, and source preservation.');
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}
