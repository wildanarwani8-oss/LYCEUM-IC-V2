/**
 * Deterministic speech-viseme sampling for frame-accurate preview/export.
 * Timings are relative to the segment's audio clock (seconds).
 */
export type VisemeId = 'sil' | 'A' | 'E' | 'I' | 'O' | 'U' | 'FV' | 'L' | 'MBP' | 'WQ';
export interface TimedViseme { startSec: number; endSec: number; viseme: VisemeId; }
export interface VisemePose { viseme: VisemeId; openness: number; width: number; roundness: number; }

const SHAPES: Record<VisemeId, Omit<VisemePose, 'viseme'>> = {
  sil: { openness: 0.02, width: 0.38, roundness: 0.15 },
  A: { openness: 1, width: 0.78, roundness: 0.2 },
  E: { openness: 0.55, width: 1, roundness: 0.08 },
  I: { openness: 0.28, width: 1, roundness: 0.04 },
  O: { openness: 0.72, width: 0.48, roundness: 1 },
  U: { openness: 0.34, width: 0.36, roundness: 1 },
  FV: { openness: 0.22, width: 0.82, roundness: 0.1 },
  L: { openness: 0.42, width: 0.72, roundness: 0.12 },
  MBP: { openness: 0.015, width: 0.42, roundness: 0.1 },
  WQ: { openness: 0.24, width: 0.32, roundness: 0.9 },
};

export function sampleViseme(
  timeSec: number,
  cues: readonly TimedViseme[] = [],
  fallbackEnergy = 0,
): VisemePose {
  const time = Number.isFinite(timeSec) ? Math.max(0, timeSec) : 0;
  const cue = cues.find((item) =>
    Number.isFinite(item.startSec) && Number.isFinite(item.endSec) &&
    item.endSec > item.startSec && time >= item.startSec && time < item.endSec
  );
  if (cue) {
    const shape = SHAPES[cue.viseme] ?? SHAPES.sil;
    const edge = Math.min(1, (time - cue.startSec) / 0.025, (cue.endSec - time) / 0.025);
    const smooth = Math.max(0, edge);
    return { viseme: cue.viseme, ...shape, openness: shape.openness * smooth };
  }
  const energy = Number.isFinite(fallbackEnergy) ? Math.max(0, Math.min(1, fallbackEnergy)) : 0;
  const openness = energy < 0.055 ? 0.02 : Math.min(1, Math.pow(energy, 0.72));
  return { viseme: openness > 0.58 ? 'A' : openness > 0.24 ? 'E' : 'sil',
    openness, width: 0.42 + openness * 0.48, roundness: 0.12 + openness * 0.12 };
}
