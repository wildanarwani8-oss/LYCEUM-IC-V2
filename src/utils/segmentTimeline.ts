import type { VideoSegment } from '../types/studio';

/**
 * Use measured output duration only when the segment render is verified and current.
 * Before a valid render exists, show the best available estimate without pretending
 * it is the final encoded duration.
 */
export function getTimelineSegmentDuration(segment: VideoSegment): number {
  const rendered = segment.render.actualRenderedDurationSec;
  if (
    segment.render.verified &&
    !segment.render.stale &&
    typeof rendered === 'number' &&
    Number.isFinite(rendered) &&
    rendered > 0
  ) {
    return rendered;
  }

  const target = Number.isFinite(segment.targetDurationSec) ? segment.targetDurationSec : 0;
  const audio = typeof segment.actualAudioDurationSec === 'number' && Number.isFinite(segment.actualAudioDurationSec)
    ? segment.actualAudioDurationSec
    : 0;
  return Math.max(0, target, audio);
}
