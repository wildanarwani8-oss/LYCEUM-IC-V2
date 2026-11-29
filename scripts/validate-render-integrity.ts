import assert from 'node:assert/strict';
import { getMeasuredStreamDuration, isProbeDurationSynchronized, isProbeValidForNarration, type ProbeInfo } from '../server/videoEngine';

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

console.log('Full-video segment media integrity checks passed.');
