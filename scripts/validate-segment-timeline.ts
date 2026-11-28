import assert from 'node:assert/strict';
import { getTimelineSegmentDuration } from '../src/utils/segmentTimeline';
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
