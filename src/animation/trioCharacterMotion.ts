/** Deterministic secondary-motion helpers shared by the trio renderer and tests. */
export interface TrioSecondaryPose {
  bob: number;
  headTilt: number;
  appendageSwing: number;
}

export function evaluateKristoperPose(timeSeconds: number, vertical = false): TrioSecondaryPose {
  const t = Number.isFinite(timeSeconds) ? timeSeconds : 0;
  return {
    bob: Math.sin(t * 3.1) * (vertical ? 4 : 3),
    headTilt: Math.sin(t * 1.8) * 0.045,
    appendageSwing: Math.sin(t * 2.4) * 0.12,
  };
}

export function evaluateAsepPose(timeSeconds: number, vertical = false, mouthEnergy = 0): TrioSecondaryPose & { jawOpen: number } {
  const t = Number.isFinite(timeSeconds) ? timeSeconds : 0;
  const energy = Number.isFinite(mouthEnergy) ? Math.max(0, Math.min(1, mouthEnergy)) : 0;
  return {
    bob: Math.sin(t * 2.4 + 0.7) * (vertical ? 5 : 3),
    headTilt: Math.sin(t * 1.6) * 0.04,
    appendageSwing: Math.sin(t * 2.2) * 0.07,
    jawOpen: energy * 0.08,
  };
}
