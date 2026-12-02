import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { getMeasuredStreamDuration, isProbeDurationSynchronized, isProbeValidForNarration, promoteFilesWithRollback, type ProbeInfo } from '../server/videoEngine';

assert.equal(getMeasuredStreamDuration({ duration: '30.000' }), 30,
  'measured stream duration is normalized to milliseconds');
assert.equal(getMeasuredStreamDuration(undefined), null,
  'missing stream metadata remains unknown rather than inheriting container duration');
assert.equal(getMeasuredStreamDuration({}), null,
  'stream without a duration is not treated as measurable');
assert.equal(getMeasuredStreamDuration({ duration: 'N/A' }), null,
  'non-numeric stream duration is rejected');
assert.equal(getMeasuredStreamDuration({ duration: '0' }), null,
  'zero-length stream duration is rejected');

const validProbe: ProbeInfo = {
  exists: true,
  fileSizeBytes: 120_000,
  formatName: 'mp4',
  durationSec: 30,
  videoDurationSec: 30,
  audioDurationSec: 30,
  videoFrameCount: 720,
  videoCodec: 'h264',
  width: 1280,
  height: 720,
  audioCodec: 'aac',
  audioSampleRate: 24000,
  audioChannels: 1,
  audioMaxVolumeDb: -18,
  audioMeanVolumeDb: -32,
  decodeClean: true,
};

assert.equal(isProbeDurationSynchronized(validProbe, 30, 0.75), true,
  'full output passes when container, video, and audio timelines all match');
assert.equal(isProbeDurationSynchronized({ ...validProbe, videoDurationSec: 28.9 }, 30, 0.75), false,
  'full output fails when video stream is shorter despite a matching container');
assert.equal(isProbeDurationSynchronized({ ...validProbe, audioDurationSec: 28.9 }, 30, 0.75), false,
  'full output fails when audio stream is shorter despite a matching container');
assert.equal(isProbeDurationSynchronized({ ...validProbe, durationSec: 28.9 }, 30, 0.75), false,
  'full output fails when container duration is shorter');
assert.equal(isProbeDurationSynchronized({ ...validProbe, audioDurationSec: null }, 30, 0.75), false,
  'full output fails when audio stream duration cannot be measured');
assert.equal(isProbeDurationSynchronized({ ...validProbe, decodeClean: false }, 30, 0.75), false,
  'full output fails when stream decoding is not clean');

assert.equal(isProbeValidForNarration(validProbe, 30, 'mp4'), true,
  'valid MP4 narration stream is accepted');
assert.equal(isProbeValidForNarration(validProbe, 30, '3gp'), true,
  'valid 3GP narration stream is accepted');

assert.equal(isProbeValidForNarration({ ...validProbe, durationSec: 29.7 }, 30, 'mp4'), false,
  'MP4 video shorter than its narration tolerance is rejected');
assert.equal(isProbeValidForNarration({ ...validProbe, durationSec: 30, videoDurationSec: 29.7 }, 30, 'mp4'), false,
  'a truncated video stream is rejected even when the container duration is extended by full-length audio');
assert.equal(isProbeValidForNarration({ ...validProbe, videoDurationSec: null }, 30, 'mp4'), false,
  'an export without a measurable video stream is rejected');
assert.equal(isProbeValidForNarration({ ...validProbe, videoCodec: null }, 30, 'mp4'), false,
  'an export without a video codec is rejected');
assert.equal(isProbeValidForNarration({ ...validProbe, width: null }, 30, 'mp4'), false,
  'an export without measurable video dimensions is rejected');
assert.equal(isProbeValidForNarration({ ...validProbe, audioDurationSec: 29.7 }, 30, 'mp4'), false,
  'truncated MP4 audio is rejected');
assert.equal(isProbeValidForNarration({ ...validProbe, audioDurationSec: 29.5 }, 30, '3gp'), false,
  'truncated 3GP audio is rejected');
assert.equal(isProbeValidForNarration({ ...validProbe, durationSec: 29.6 }, 30, '3gp'), false,
  'short 3GP video is rejected');
assert.equal(isProbeValidForNarration({ ...validProbe, audioCodec: null }, 30, '3gp'), false,
  'missing 3GP audio stream is rejected');
assert.equal(isProbeValidForNarration({ ...validProbe, audioMaxVolumeDb: -70 }, 30, 'mp4'), false,
  'silent MP4 output is rejected');
assert.equal(isProbeValidForNarration({ ...validProbe, decodeClean: false }, 30, '3gp'), false,
  'corrupt 3GP output is rejected');
assert.equal(isProbeValidForNarration({ ...validProbe, videoFrameCount: 7 }, 30, '3gp'), false,
  '3GP output with too few frames is rejected');
assert.equal(isProbeValidForNarration(validProbe, Number.NaN, 'mp4'), false,
  'invalid source narration duration is rejected');


const transactionDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lyceum-render-promote-'));
try {
  const stagedMp4 = path.join(transactionDir, 'new.mp4');
  const stagedSrt = path.join(transactionDir, 'new.srt');
  const targetMp4 = path.join(transactionDir, 'current.mp4');
  const targetSrt = path.join(transactionDir, 'current.srt');
  fs.writeFileSync(stagedMp4, 'new-video');
  fs.writeFileSync(stagedSrt, 'new-subtitles');
  fs.writeFileSync(targetMp4, 'old-video');
  fs.writeFileSync(targetSrt, 'old-subtitles');

  promoteFilesWithRollback([
    { stagedPath: stagedMp4, targetPath: targetMp4 },
    { stagedPath: stagedSrt, targetPath: targetSrt },
  ]);
  assert.equal(fs.readFileSync(targetMp4, 'utf8'), 'new-video',
    'all staged media outputs are promoted together');
  assert.equal(fs.readFileSync(targetSrt, 'utf8'), 'new-subtitles',
    'subtitle output is promoted with its matching media');
  assert.equal(fs.readdirSync(transactionDir).some((name) => name.includes('.backup-')), false,
    'successful promotion removes temporary backups');

  const nextMp4 = path.join(transactionDir, 'next.mp4');
  fs.writeFileSync(nextMp4, 'next-video');
  assert.throws(() => promoteFilesWithRollback([
    { stagedPath: nextMp4, targetPath: targetMp4 },
    { stagedPath: path.join(transactionDir, 'missing.srt'), targetPath: targetSrt },
  ]), /Staged artifact is missing/,
  'promotion rejects an incomplete staged artifact set before replacing existing files');
  assert.equal(fs.readFileSync(targetMp4, 'utf8'), 'new-video',
    'preflight failure preserves the current video');
  assert.equal(fs.readFileSync(targetSrt, 'utf8'), 'new-subtitles',
    'preflight failure preserves the current subtitles');

  const rollbackStageA = path.join(transactionDir, 'rollback-a.staged');
  const rollbackStageB = path.join(transactionDir, 'rollback-b.staged');
  const rollbackTargetA = path.join(transactionDir, 'rollback-a.current');
  const rollbackTargetB = path.join(transactionDir, 'missing-parent', 'rollback-b.current');
  fs.writeFileSync(rollbackStageA, 'replacement-a');
  fs.writeFileSync(rollbackStageB, 'replacement-b');
  fs.writeFileSync(rollbackTargetA, 'preserve-a');
  assert.throws(() => promoteFilesWithRollback([
    { stagedPath: rollbackStageA, targetPath: rollbackTargetA },
    { stagedPath: rollbackStageB, targetPath: rollbackTargetB },
  ]), /ENOENT/,
  'a mid-promotion filesystem failure is surfaced');
  assert.equal(fs.readFileSync(rollbackTargetA, 'utf8'), 'preserve-a',
    'a mid-promotion failure restores the previously committed artifact');
  assert.equal(fs.existsSync(rollbackTargetB), false,
    'a failed promotion does not leave a partial second artifact');
  assert.equal(fs.readdirSync(transactionDir).some((name) => name.includes('.backup-')), false,
    'rollback restores the original artifact without leaving a backup behind');
} finally {
  fs.rmSync(transactionDir, { recursive: true, force: true });
}

console.log('Full-video segment media integrity checks passed.');
