import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const originalCwd = process.cwd();
const temporaryRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'lyceum-voice-orchestrator-'));
process.chdir(temporaryRoot);

try {
  const orchestrator = await import('../server/voiceOrchestrator.ts');

  assert.throws(
    () => orchestrator.createDistributedBenchmarkJob({ providerId: 'gemini-tts', text: 'Uji suara.' }),
    /FREE-FIRST/i,
  );
  assert.throws(
    () => orchestrator.createDistributedBenchmarkJob({ providerId: 'kokoro-tts', text: '   ' }),
    /Teks benchmark wajib diisi/i,
  );
  assert.throws(
    () => orchestrator.createDistributedBenchmarkJob({ providerId: 'kokoro-tts', text: 'Uji bahasa.', language: 'xx' }),
    /Bahasa benchmark tidak didukung/i,
  );
  assert.throws(
    () => orchestrator.createDistributedBenchmarkJob({ providerId: 'kokoro-tts', text: 'Uji tempo.', paceRate: 2 }),
    /Pace rate harus berada/i,
  );
  assert.throws(
    () => orchestrator.createDistributedBenchmarkJob({ providerId: 'kokoro-tts', text: 'Uji suara.', voiceId: 'x'.repeat(101) }),
    /Voice ID maksimal/i,
  );

  orchestrator.heartbeatVoiceNode({
    id: 'node-local-01',
    name: 'Local test node',
    capabilities: ['kokoro-tts', 'piper-tts'],
    maxConcurrency: 1,
  });

  const job = orchestrator.createDistributedBenchmarkJob({
    providerId: 'kokoro-tts',
    text: 'Halo, ini pengujian worker lokal.',
  });
  assert.equal(job.status, 'queued');
  assert.equal(job.language, 'id');
  assert.equal(job.voiceId, null);
  assert.equal(job.paceRate, 1);
  assert.equal(job.expressionStyle, 'neutral');
  assert.throws(
    () => orchestrator.claimDistributedBenchmarkJob('unknown-node'),
    /Node belum terdaftar/i,
  );

  const claimed = orchestrator.claimDistributedBenchmarkJob('node-local-01');
  assert.equal(claimed?.id, job.id);
  assert.equal(claimed?.status, 'running');
  assert.equal(claimed?.assignedNodeId, 'node-local-01');
  assert.throws(
    () => orchestrator.renewDistributedBenchmarkJobLease(job.id, 'other-node'),
    /bukan milik node ini/i,
  );
  const renewed = orchestrator.renewDistributedBenchmarkJobLease(job.id, 'node-local-01');
  assert.equal(renewed.id, job.id);
  assert.ok(renewed.leaseExpiresAt);

  const wav = Buffer.alloc(46);
  wav.write('RIFF', 0);
  wav.writeUInt32LE(38, 4);
  wav.write('WAVE', 8);
  wav.write('fmt ', 12);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(24000, 24);
  wav.writeUInt32LE(48000, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(16, 34);
  wav.write('data', 36);
  wav.writeUInt32LE(2, 40);
  wav.writeInt16LE(1200, 44);

  assert.throws(
    () => orchestrator.completeDistributedBenchmarkJob(job.id, 'node-local-01', {
      status: 'completed',
      result: { format: 'mp3', audioBase64: wav.toString('base64') },
    }),
    /harus WAV/i,
  );

  const malformedWav = Buffer.from(wav);
  malformedWav.writeUInt32LE(100, 16);
  assert.throws(
    () => orchestrator.completeDistributedBenchmarkJob(job.id, 'node-local-01', {
      status: 'completed',
      result: { format: 'wav', audioBase64: malformedWav.toString('base64') },
    }),
    /WAV tidak valid/i,
  );

  const missingFormatWav = Buffer.from(wav);
  missingFormatWav.write('JUNK', 12);
  assert.throws(
    () => orchestrator.completeDistributedBenchmarkJob(job.id, 'node-local-01', {
      status: 'completed',
      result: { format: 'wav', audioBase64: missingFormatWav.toString('base64') },
    }),
    /WAV tidak valid/i,
  );

  const missingDataWav = Buffer.from(wav);
  missingDataWav.write('JUNK', 36);
  assert.throws(
    () => orchestrator.completeDistributedBenchmarkJob(job.id, 'node-local-01', {
      status: 'completed',
      result: { format: 'wav', audioBase64: missingDataWav.toString('base64') },
    }),
    /WAV tidak valid/i,
  );

  const incompleteChunkHeaderWav = Buffer.concat([wav, Buffer.from([0x41])]);
  incompleteChunkHeaderWav.writeUInt32LE(39, 4);
  assert.throws(
    () => orchestrator.completeDistributedBenchmarkJob(job.id, 'node-local-01', {
      status: 'completed',
      result: { format: 'wav', audioBase64: incompleteChunkHeaderWav.toString('base64') },
    }),
    /WAV tidak valid/i,
  );

  const trailingBytesWav = Buffer.concat([wav, Buffer.from([0x00, 0x00])]);
  assert.throws(
    () => orchestrator.completeDistributedBenchmarkJob(job.id, 'node-local-01', {
      status: 'completed',
      result: { format: 'wav', audioBase64: trailingBytesWav.toString('base64') },
    }),
    /WAV tidak valid/i,
  );

  const completed = orchestrator.completeDistributedBenchmarkJob(job.id, 'node-local-01', {
    status: 'completed',
    result: {
      format: 'wav',
      audioBase64: wav.toString('base64'),
      sampleRate: 24000,
      channels: 1,
      durationSec: 1 / 24000,
      voiceId: 'local-test',
      modelVersion: 'fixture-1',
    },
  });
  assert.equal(completed.status, 'completed');
  assert.equal(completed.result?.audioBytes, wav.length);
  assert.equal(
    completed.result?.audioUrl,
    `/api/ainun/voice/benchmarks/audio/${job.id}.wav`,
  );
  const audioPath = path.join(temporaryRoot, 'storage', 'voice-benchmark-audio', `${job.id}.wav`);
  assert.deepEqual(fs.readFileSync(audioPath), wav);
  assert.throws(
    () => orchestrator.completeDistributedBenchmarkJob(job.id, 'node-local-01', { status: 'completed' }),
    /bukan milik node ini/i,
  );

  const failedJob = orchestrator.createDistributedBenchmarkJob({
    providerId: 'piper-tts',
    text: 'Pengujian pelaporan kegagalan worker.',
  });
  const failedClaim = orchestrator.claimDistributedBenchmarkJob('node-local-01');
  assert.equal(failedClaim?.id, failedJob.id);
  const failed = orchestrator.completeDistributedBenchmarkJob(failedJob.id, 'node-local-01', {
    status: 'failed',
    error: 'Local inference runtime unavailable.',
  });
  assert.equal(failed.status, 'failed');
  assert.equal(failed.error, 'Local inference runtime unavailable.');
  assert.equal(failed.result, null);

  const status = orchestrator.getVoiceOrchestrationStatus();
  assert.equal(status.freeFirst, true);
  assert.equal(status.cloudProvidersEnabled, false);
  assert.equal(status.jobs[0]?.id, failedJob.id);
  assert.equal('text' in status.jobs[0]!, false);
  assert.equal(status.jobs[0]?.error, 'Worker reported failure.');
  assert.notEqual(status.jobs[0]?.error, 'Local inference runtime unavailable.');
  assert.equal('audioBase64' in (status.jobs[1]?.result ?? {}), false);
  console.log('Voice orchestrator tests passed: FREE-FIRST queue, node claim/ownership, lease renewal, WAV persistence, worker failure reporting and status privacy.');
} finally {
  process.chdir(originalCwd);
  fs.rmSync(temporaryRoot, { recursive: true, force: true });
}
