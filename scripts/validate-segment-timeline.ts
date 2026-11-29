import assert from 'node:assert/strict';
import { getTimelineSegmentDuration } from '../src/utils/segmentTimeline';
import { mergeSegmentSubtitleCues } from '../server/videoEngine';
import type { VideoSegment } from '../src/types/studio';

const base = {
  targetDurationSec: 30,
  actualAudioDurationSec: 32,
  render: {
    actualRenderedDurationSec: 32.4,
    verified: true,
    stale: false,
  },
} as unknown as VideoSegment;

assert.equal(getTimelineSegmentDuration(base), 32.4,
  'verified current render uses measured encoded duration');

assert.equal(getTimelineSegmentDuration({
  ...base,
  render: { ...base.render, stale: true },
}), 32, 'stale render falls back to current audio/target estimate');

assert.equal(getTimelineSegmentDuration({
  ...base,
  render: { ...base.render, verified: false },
}), 32, 'unverified render is not treated as final timeline duration');

assert.equal(getTimelineSegmentDuration({
  ...base,
  render: { ...base.render, actualRenderedDurationSec: null },
}), 32, 'missing measured duration falls back to estimate');

assert.equal(getTimelineSegmentDuration({
  ...base,
  render: { ...base.render, actualRenderedDurationSec: 0 },
}), 32, 'zero measured duration is rejected');

assert.equal(getTimelineSegmentDuration({
  ...base,
  targetDurationSec: 25,
  actualAudioDurationSec: null,
  render: { ...base.render, verified: false },
}), 25, 'target duration is used before audio is available');

console.log('Segment timeline duration checks passed.');


const mergedSubtitles = mergeSegmentSubtitleCues([
  { segmentId: 'opening', durationSec: 10.125, subtitles: [
    { id: 'o1', startSec: 0.5, endSec: 2, text: 'Opening' },
  ] },
  { segmentId: 'main', durationSec: 20.25, subtitles: [
    { id: 'm1', startSec: 1, endSec: 3.5, text: 'Materi utama' },
  ] },
  { segmentId: 'closing', durationSec: 5.5, subtitles: [
    { id: 'c1', startSec: 0.25, endSec: 1.5, text: 'Closing' },
  ] },
]);
assert.deepEqual(mergedSubtitles.map(cue => [cue.startSec, cue.endSec]), [
  [0.5, 2],
  [11.13, 13.63],
  [30.63, 31.88],
], 'subtitle cues use cumulative measured render offsets for all three segments');
assert.throws(() => mergeSegmentSubtitleCues([
  { segmentId: 'opening', durationSec: 10, subtitles: [
    { id: 'bad', startSec: -0.1, endSec: 1, text: 'Negative start' },
  ] },
]), /Invalid subtitle timing/, 'negative local subtitle timestamps are rejected');
assert.throws(() => mergeSegmentSubtitleCues([
  { segmentId: 'main', durationSec: 10, subtitles: [
    { id: 'late', startSec: 9.8, endSec: 10.5, text: 'Beyond segment' },
  ] },
]), /Invalid subtitle timing/, 'subtitle cues beyond the segment tolerance are rejected');
assert.throws(() => mergeSegmentSubtitleCues([
  { segmentId: 'closing', durationSec: 10, subtitles: [
    { id: 'first', startSec: 1, endSec: 3, text: 'First' },
    { id: 'overlap', startSec: 2, endSec: 4, text: 'Overlap' },
  ] },
]), /Invalid subtitle timing/, 'overlapping subtitle cues are rejected');
assert.throws(() => mergeSegmentSubtitleCues([
  { segmentId: 'opening', durationSec: 0, subtitles: [] },
]), /Invalid rendered duration/, 'invalid rendered segment duration is rejected');

console.log('Cumulative subtitle offset and bounds checks passed.');
