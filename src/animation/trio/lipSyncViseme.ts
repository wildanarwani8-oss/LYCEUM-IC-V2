import { PresenterExpression } from '../../types/studio';
import { MouthShape } from '../../types/trio';

export interface EstimatedMouthState {
  isSpeaking: boolean;
  openness: number; // 0..1
  widthFactor: number; // 0.75..1.35
  jawDrop: number; // 0..1 (for skeleton mandible & wide expressions)
  shape: MouthShape;
}

/**
 * Estimates multi-state mouth/jaw articulation from audio RMS energy envelope
 * combined with smooth syllable-rate modulation (pseudo-viseme shaping).
 * Honestly stays audio-energy driven rather than claiming true ASR phoneme alignment.
 */
export function estimateMouthState(params: {
  timeSec: number;
  energyEnvelope: number[];
  expression: PresenterExpression;
  liveEnergy?: number;
  isActiveSpeaker: boolean;
}): EstimatedMouthState {
  const { timeSec, energyEnvelope, expression, liveEnergy, isActiveSpeaker } = params;

  if (!isActiveSpeaker) {
    if (expression === 'humorous' || expression === 'encouraging' || expression === 'welcoming') {
      return {
        isSpeaking: false,
        openness: 0.08,
        widthFactor: 1.15,
        jawDrop: 0.05,
        shape: 'smile',
      };
    }
    if (expression === 'surprised') {
      return {
        isSpeaking: false,
        openness: 0.35,
        widthFactor: 0.85,
        jawDrop: 0.32,
        shape: 'surprised',
      };
    }
    return {
      isSpeaking: false,
      openness: 0,
      widthFactor: 1.0,
      jawDrop: 0,
      shape: 'closed',
    };
  }

  const fps = 24;
  const idx = Math.min(
    Math.max(0, Math.floor(timeSec * fps)),
    Math.max(0, energyEnvelope.length - 1),
  );
  const prev = energyEnvelope[Math.max(0, idx - 1)] ?? 0;
  const curr = energyEnvelope[idx] ?? 0;
  const next = energyEnvelope[Math.min(Math.max(0, energyEnvelope.length - 1), idx + 1)] ?? curr;
  const smoothedEnv = prev * 0.25 + curr * 0.5 + next * 0.25;

  const rawEnergy =
    liveEnergy !== undefined
      ? liveEnergy
      : energyEnvelope.length > 0
        ? smoothedEnv
        : // Gentle fallback cadence only when previewing un-voiced turn text
          Math.max(0, Math.sin(timeSec * 9.5) * 0.32 + 0.22);

  const isSpeaking = rawEnergy > 0.065;
  if (!isSpeaking) {
    return {
      isSpeaking: false,
      openness: expression === 'humorous' ? 0.14 : 0,
      widthFactor: expression === 'welcoming' || expression === 'encouraging' ? 1.12 : 1.0,
      jawDrop: expression === 'humorous' ? 0.12 : 0,
      shape: expression === 'humorous' || expression === 'welcoming' ? 'smile' : 'closed',
    };
  }

  const exprBoost = expression === 'humorous' ? 1.18 : expression === 'surprised' ? 1.24 : 1.0;
  const openness = Math.min(1, Math.max(0.12, rawEnergy * 1.15 * exprBoost));
  // Subtle pseudo-viseme contour cycle between wide ("A/E") and rounded ("O/U") shapes
  const vowelCycle = Math.sin(timeSec * 11.3 + rawEnergy * 4.2);

  let shape: MouthShape = 'medium';
  let widthFactor = 1.0;

  if (expression === 'surprised' && openness > 0.45) {
    shape = 'surprised';
    widthFactor = 0.85;
  } else if (openness < 0.26) {
    shape = 'small';
    widthFactor = 0.96;
  } else if (vowelCycle > 0.42 && openness > 0.48) {
    shape = 'wide';
    widthFactor = 1.24;
  } else if (vowelCycle < -0.45 && openness > 0.34) {
    shape = 'round';
    widthFactor = 0.82;
  } else if (expression === 'humorous' || expression === 'encouraging') {
    shape = 'smile';
    widthFactor = 1.18;
  } else {
    shape = 'medium';
    widthFactor = 1.04;
  }

  return {
    isSpeaking: true,
    openness,
    widthFactor,
    jawDrop: Math.min(1, openness * 0.95),
    shape,
  };
}
