import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const originalCwd = process.cwd();
const temporaryRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'lyceum-voice-orchestrator-'));
process.chdir(temporaryRoot);

function makeWav(): Buffer {
  const wav = Buffer.alloc(46);
  wav.write('RIFF', 0); wav.writeUInt32LE(38, 4); wav.write('WAVE', 8);
  wav.write('fmt ', 12); wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(24000, 24); wav.writeUInt32LE(48000, 28);
  wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34);
  wav.write('data', 36); wav.writeUInt32LE(2, 40); wav.writeInt16LE(1200, 44);
  return wav;
}

try {
  const orchestrator = await import('../server/voiceOrchestrator.ts');
  const statePath = path.join(temporaryRoot, 'storage', 'voice-orchestration.json');
  // Cross-process lock regression: two writers must serialize read/modify/write.
  const { AtomicWriteError, atomicWriteFile, withFileLock } = await import('../server/fileLock.ts');
  const atomicCommitPath = path.join(temporaryRoot, 'storage', 'atomic-commit.json');
  atomicWriteFile(atomicCommitPath, 'before');
  const originalFsync = fs.fsyncSync;
  let preCommitFsyncCalls = 0;
  Object.defineProperty(fs, 'fsyncSync', {
    configurable: true,
    value: (descriptor: number) => {
      preCommitFsyncCalls += 1;
      if (preCommitFsyncCalls === 1) {
        const failure = new Error('injected staged-file fsync failure') as NodeJS.ErrnoException;
        failure.code = 'EIO';
        throw failure;
      }
      return originalFsync(descriptor);
    },
  });
  try {
    assert.throws(
      () => atomicWriteFile(atomicCommitPath, 'must-not-commit'),
      (error: unknown) => error instanceof AtomicWriteError && error.committed === false,
      'staged-file fsync errors must be reported as pre-commit failures',
    );
    assert.equal(fs.readFileSync(atomicCommitPath, 'utf8'), 'before',
      'pre-commit failure must leave the previous target untouched');
  } finally {
    Object.defineProperty(fs, 'fsyncSync', { configurable: true, value: originalFsync });
  }
  let fsyncCalls = 0;
  Object.defineProperty(fs, 'fsyncSync', {
    configurable: true,
    value: (descriptor: number) => {
      fsyncCalls += 1;
      if (fsyncCalls === 2) {
        const failure = new Error('injected directory fsync failure') as NodeJS.ErrnoException;
        failure.code = 'EIO';
        throw failure;
      }
      return originalFsync(descriptor);
    },
  });
  try {
    assert.throws(
      () => atomicWriteFile(atomicCommitPath, 'after'),
      (error: unknown) => error instanceof AtomicWriteError && error.committed === true,
      'directory fsync errors after rename must explicitly report that the replacement committed',
    );
    assert.equal(fs.readFileSync(atomicCommitPath, 'utf8'), 'after',
      'post-rename durability failure must not roll back or misreport the committed target');
  } finally {
    Object.defineProperty(fs, 'fsyncSync', { configurable: true, value: originalFsync });
  }

  const counterPath = path.join(temporaryRoot, 'storage', 'lock-counter.json');
  atomicWriteFile(counterPath, JSON.stringify({ count: 0 }));
  const lockModuleUrl = new URL('../server/fileLock.ts', import.meta.url).href;
  const childSource = `import fs from 'node:fs';
    import { withFileLock, atomicWriteFile } from '${lockModuleUrl}';
    const file = ${JSON.stringify(counterPath)};
    withFileLock(file, () => {
      const current = JSON.parse(fs.readFileSync(file, 'utf8'));
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 120);
      atomicWriteFile(file, JSON.stringify({ count: current.count + 1 }));
    });`;
  const runLockWriter = () => new Promise<void>((resolve, reject) => {
    const child = spawn('node', ['--import', 'tsx', '--input-type=module', '-e', childSource], {
      cwd: originalCwd, stdio: 'ignore',
    });
    child.once('error', reject);
    child.once('exit', (code) => code === 0 ? resolve() : reject(new Error(`Lock writer exited ${code}`)));
  });
  await Promise.all([runLockWriter(), runLockWriter()]);
  assert.equal(JSON.parse(fs.readFileSync(counterPath, 'utf8')).count, 2,
    'cross-process lock must prevent lost updates');
  const heldLock = `${counterPath}.lock`;
  fs.writeFileSync(heldLock, 'test-owner');
  assert.throws(() => withFileLock(counterPath, () => undefined, 30), /Timed out waiting for storage lock/,
    'lock contention must fail closed rather than write without a lock');
  fs.unlinkSync(heldLock);
  assert.throws(() => withFileLock(counterPath, () => { throw new Error('fixture operation failure'); }),
    /fixture operation failure/, 'operation failures must propagate');
  assert.equal(fs.existsSync(`${counterPath}.lock`), false,
    'lock must be released when the protected operation throws');
  assert.equal(fs.readdirSync(path.dirname(counterPath)).filter((name) =>
    name.startsWith('lock-counter.json.') && name.endsWith('.tmp')).length, 0,
  'atomic replacement must not leave staging files behind');


  assert.throws(
    () => orchestrator.createDistributedBenchmarkJob({ providerId: 'gemini-tts', text: 'Uji suara.' }),
    /FREE-FIRST/i,
  );
  assert.throws(
    () => orchestrator.createDistributedBenchmarkJob({ providerId: 'kokoro-tts', text: '   ', voiceId: 'voice-1' }),
    /Teks benchmark wajib diisi/i,
  );
  assert.throws(
    () => orchestrator.createDistributedBenchmarkJob({ providerId: 'kokoro-tts', text: 'Uji bahasa.', language: 'xx', voiceId: 'voice-1' }),
    /Bahasa benchmark tidak didukung/i,
  );
  assert.throws(
    () => orchestrator.createDistributedBenchmarkJob({ providerId: 'kokoro-tts', text: 'Uji tempo.', paceRate: 2, voiceId: 'voice-1' }),
    /Pace rate harus berada/i,
  );
  assert.throws(
    () => orchestrator.createDistributedBenchmarkJob({ providerId: 'kokoro-tts', text: 'Voice wajib.', voiceId: '' }),
    /Voice ID eksplisit wajib diisi/i,
  );
  assert.throws(
    () => orchestrator.createDistributedBenchmarkJob({
      providerId: 'kokoro-tts', text: 'Job harus melewati gate.', language: 'id',
      voiceId: 'id-local-voice-01', paceRate: 1, expressionStyle: 'neutral',
    }),
    /AINUN TTS License Gate blocked queue creation/i,
  );

  orchestrator.heartbeatVoiceNode({
    id: 'node-local-01', name: 'Local test node',
    capabilities: ['kokoro-tts', 'piper-tts'], maxConcurrency: 1,
  });
  const now = new Date().toISOString();
  const legacyQueued = {
    id: 'legacy-queued-job', kind: 'benchmark', providerId: 'kokoro-tts',
    text: 'Legacy job must be rejected.', language: 'id', voiceId: 'id-local-voice-01',
    paceRate: 1, expressionStyle: 'neutral', status: 'queued', assignedNodeId: null,
    createdAt: now, updatedAt: now, leaseExpiresAt: null, result: null, error: null,
  };
  fs.writeFileSync(statePath, JSON.stringify({
    nodes: [{
      id: 'node-local-01', name: 'Local test node', capabilities: ['kokoro-tts', 'piper-tts'],
      maxConcurrency: 1, activeJobs: 0, lastSeenAt: now, status: 'online',
    }],
    jobs: [legacyQueued],
  }));
  assert.throws(() => orchestrator.claimDistributedBenchmarkJob('unknown-node'), /Node belum terdaftar/i);
  const claimed = orchestrator.claimDistributedBenchmarkJob('node-local-01');
  assert.equal(claimed, null, 'unapproved legacy queue item must never be assigned');
  let state = JSON.parse(fs.readFileSync(statePath, 'utf8'));
  assert.equal(state.jobs[0].status, 'failed');
  assert.match(state.jobs[0].error, /License Gate blocked worker dispatch/);

  // Exercise the coordinator's WAV validation/persistence without synthesizing audio.
  const wav = makeWav();
  const runningJob = {
    ...legacyQueued, id: 'vjob-11111111-1111-4111-8111-111111111111',
    status: 'running', assignedNodeId: 'node-local-01',
    leaseExpiresAt: new Date(Date.now() + 60_000).toISOString(), leaseToken: 'a'.repeat(64), leaseEpoch: 1,
  };
  state.jobs.push(runningJob);
  fs.writeFileSync(statePath, JSON.stringify(state));
  const malformedState = JSON.parse(fs.readFileSync(statePath, 'utf8')) as { jobs: Array<Record<string, unknown>> };
  malformedState.jobs.find((job) => job.id === runningJob.id)!.leaseExpiresAt = 'not-a-date';
  fs.writeFileSync(statePath, JSON.stringify(malformedState));
  assert.throws(
    () => orchestrator.renewDistributedBenchmarkJobLease(runningJob.id, 'node-local-01', 'a'.repeat(64)),
    /invalid node\/job record/i,
    'malformed lease expiry must fail closed instead of passing a NaN comparison',
  );
  assert.throws(
    () => orchestrator.completeDistributedBenchmarkJob(runningJob.id, 'node-local-01', {
      status: 'completed', result: { modelVersion: 'must-not-commit' },
    }, 'a'.repeat(64)),
    /invalid node\/job record/i,
    'malformed lease expiry must prevent job completion',
  );
  const restoredState = JSON.parse(fs.readFileSync(statePath, 'utf8')) as { jobs: Array<Record<string, unknown>> };
  restoredState.jobs.find((job) => job.id === runningJob.id)!.leaseExpiresAt = new Date(Date.now() + 60_000).toISOString();
  fs.writeFileSync(statePath, JSON.stringify(restoredState));
  const renewed = orchestrator.renewDistributedBenchmarkJobLease(runningJob.id, 'node-local-01', 'a'.repeat(64));
  assert.equal(renewed.id, runningJob.id);
  assert.ok(renewed.leaseExpiresAt);
  assert.throws(
    () => orchestrator.completeDistributedBenchmarkJob(runningJob.id, 'node-local-01', {
      status: 'completed', result: { format: 'mp3', audioBase64: wav.toString('base64') },
    }, 'a'.repeat(64)),
    /harus WAV/i,
  );
  const malformedWav = Buffer.from(wav);
  malformedWav.writeUInt32LE(100, 16);
  assert.throws(
    () => orchestrator.completeDistributedBenchmarkJob(runningJob.id, 'node-local-01', {
      status: 'completed', result: { format: 'wav', audioBase64: malformedWav.toString('base64') },
    }, 'a'.repeat(64)),
    /WAV tidak valid/i,
  );
  const completed = orchestrator.completeDistributedBenchmarkJob(runningJob.id, 'node-local-01', {
    status: 'completed',
    result: {
      format: 'wav', audioBase64: wav.toString('base64'), sampleRate: 24000,
      channels: 1, durationSec: 1 / 24000, voiceId: 'local-test', modelVersion: 'fixture-1',
    },
  }, 'a'.repeat(64));
  assert.equal(completed.status, 'completed');
  assert.equal(completed.result?.audioBytes, wav.length);
  const audioPath = path.join(temporaryRoot, 'storage', 'voice-benchmark-audio', `${runningJob.id}.wav`);
  assert.deepEqual(fs.readFileSync(audioPath), wav);

  const failedJob = {
    ...legacyQueued, id: 'vjob-22222222-2222-4222-8222-222222222222',
    status: 'running', assignedNodeId: 'node-local-01',
    leaseExpiresAt: new Date(Date.now() + 60_000).toISOString(), leaseToken: 'b'.repeat(64), leaseEpoch: 1,
  };
  state = JSON.parse(fs.readFileSync(statePath, 'utf8'));
  state.jobs.push(failedJob);
  fs.writeFileSync(statePath, JSON.stringify(state));
  const failed = orchestrator.completeDistributedBenchmarkJob(failedJob.id, 'node-local-01', {
    status: 'failed', error: 'Local inference runtime unavailable.',
  }, 'b'.repeat(64));
  assert.equal(failed.status, 'failed');
  assert.equal(failed.result, null);

  assert.throws(() => orchestrator.renewDistributedBenchmarkJobLease(runningJob.id, 'node-local-01', 'c'.repeat(64)), /fencing token/i, 'stale lease token must be rejected');
  // Exercise a real same-node lease expiry -> re-claim cycle (not a hand-edited token swap).
  state = JSON.parse(fs.readFileSync(statePath, 'utf8'));
  const reclaimFixture = {
    ...legacyQueued,
    id: 'vjob-33333333-3333-4333-8333-333333333333',
    status: 'queued',
    assignedNodeId: null,
    leaseExpiresAt: null,
    leaseToken: null,
    leaseEpoch: 0,
    licenseGateDecision: 'ALLOW',
    licenseGateReasonCodes: ['fixture-approved-local-test'],
  };
  state.jobs.push(reclaimFixture);
  fs.writeFileSync(statePath, JSON.stringify(state));
  const offlineApprovedGate = () => ({
    allowed: true, decision: 'ALLOW' as const, canonicalProviderId: 'kokoro-tts',
    reasonCodes: ['offline-lease-fixture'], runtimeReady: false,
  });
  const firstClaim = orchestrator.claimDistributedBenchmarkJob('node-local-01', offlineApprovedGate);
  assert.equal(firstClaim?.id, reclaimFixture.id, 'approved fixture should be claimed by the registered node');
  assert.equal(firstClaim?.leaseEpoch, 1);
  const firstToken = firstClaim!.leaseToken!;
  const expiredState = JSON.parse(fs.readFileSync(statePath, 'utf8'));
  const expiredJob = expiredState.jobs.find((job: Record<string, unknown>) => job.id === reclaimFixture.id)!;
  expiredJob.leaseExpiresAt = new Date(Date.now() - 1_000).toISOString();
  fs.writeFileSync(statePath, JSON.stringify(expiredState));
  const secondClaim = orchestrator.claimDistributedBenchmarkJob('node-local-01', offlineApprovedGate);
  assert.equal(secondClaim?.id, reclaimFixture.id, 'expired job should be re-queued and reclaimed by the same node');
  assert.equal(secondClaim?.leaseEpoch, 2, 'lease epoch must increase on every re-claim');
  assert.notEqual(secondClaim?.leaseToken, firstToken, 're-claim must issue a fresh fencing token');
  assert.throws(
    () => orchestrator.renewDistributedBenchmarkJobLease(reclaimFixture.id, 'node-local-01', firstToken),
    /fencing token/i,
    'the prior same-node lease token must not renew after actual re-claim',
  );
  const currentLease = orchestrator.renewDistributedBenchmarkJobLease(
    reclaimFixture.id, 'node-local-01', secondClaim!.leaseToken!,
  );
  assert.equal(currentLease.leaseEpoch, 2);
  orchestrator.completeDistributedBenchmarkJob(reclaimFixture.id, 'node-local-01', {
    status: 'failed', error: 'fixture complete',
  }, secondClaim!.leaseToken!);

  const status = orchestrator.getVoiceOrchestrationStatus();
  assert.equal(status.freeFirst, true);
  assert.equal(status.cloudProvidersEnabled, false);
  assert.ok(status.jobs.some((job) => job.id === failedJob.id), 'completed test run remains represented in sanitized status');
  assert.equal('text' in status.jobs[0]!, false);
  assert.equal(status.jobs[0]?.error, 'Worker reported failure.');
  assert.ok(status.jobs.every((job) => !('result' in job)), 'public operational status must omit all benchmark result metadata');

  console.log('Voice orchestrator tests passed: FREE-FIRST queue rejection, legacy claim gate, lease ownership, WAV validation/persistence and status privacy (offline only).');
} finally {
  process.chdir(originalCwd);
  fs.rmSync(temporaryRoot, { recursive: true, force: true });
}
