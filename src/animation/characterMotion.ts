/**
 * Deterministic, frame-rate-independent motion primitives.
 * Pure functions keep preview and server-render implementations in sync.
 */

import type { CharacterExpression, CharacterMotion, TrioCharacterId } from './characterModel';
import { TRIO_ANIMATION_DEFAULTS } from './characterModel';

export interface CharacterMotionInput {
  characterId: TrioCharacterId;
  motion: CharacterMotion;
  expression: CharacterExpression;
  timeSeconds: number;
  intensity?: number;
  audioEnergy?: number;
}

export interface CharacterPose {
  translateX: number;
  translateY: number;
  rotationRadians: number;
  scaleX: number;
  scaleY: number;
  blink: number;
  blinkLeft: number;
  blinkRight: number;
  mouthOpen: number;
  gesture: number;
  tailSwing: number;
  jawOpen: number;
  gazeX: number;
  gazeY: number;
  armLeftUpper: number;
  armRightUpper: number;
  armLeftFore: number;
  armRightFore: number;
  handLeftRotation: number;
  handRightRotation: number;
  handOpen: number;
  handPoint: number;
  speechEmphasis: number;
  speechNod: number;
}

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

/** Stable smile intensity for expression-driven facial posing. */
export function expressionSmileAmount(expression: CharacterExpression): number {
  if (expression === 'happy') return 1;
  if (expression === 'laughing') return 0.72;
  return 0;
}

const smoothPulse = (phase: number): number => {
  const p = ((phase % 1) + 1) % 1;
  return p < 0.5 ? 1 - Math.pow(1 - p * 2, 3) : 1 - Math.pow((p - 0.5) * 2, 3);
};

export function evaluateCharacterPose(input: CharacterMotionInput): CharacterPose {
  const t = Math.max(0, Number.isFinite(input.timeSeconds) ? input.timeSeconds : 0);
  const intensity = clamp(input.intensity ?? 1, 0, 1.5);
  const energy = clamp(input.audioEnergy ?? 0, 0, 1);
  const idle = TRIO_ANIMATION_DEFAULTS.idle;

  const pose: CharacterPose = {
    translateX: 0,
    translateY: Math.sin(t * 2.1) * 2.2 * intensity,
    rotationRadians: Math.sin(t * 1.45) * idle.headSwayRadians * intensity,
    scaleX: 1,
    scaleY: 1,
    blink: 0,
    blinkLeft: 0,
    blinkRight: 0,
    mouthOpen: input.motion === 'talk' ? energy : 0,
    gesture: 0,
    tailSwing: 0,
    jawOpen: input.characterId === 'asep-sekelekton' && input.motion === 'talk' ? energy : 0,
    gazeX: 0,
    gazeY: 0,
    armLeftUpper: 0,
    armRightUpper: 0,
    armLeftFore: 0,
    armRightFore: 0,
    handLeftRotation: 0,
    handRightRotation: 0,
    handOpen: 0,
    handPoint: 0,
    speechEmphasis: 0,
    speechNod: 0,
  };

  // Small, deterministic eye-direction beats; subtle enough to remain inside the glasses.
  if (input.characterId === 'pak-guru-aidan') {
    if (input.expression === 'thinking') {
      pose.gazeX = 3.2;
      pose.gazeY = -2.6;
    } else if (input.expression === 'surprised') {
      pose.gazeY = -2.2;
    } else if (input.motion === 'talk' || input.motion === 'gesture') {
      pose.gazeX = Math.sin(t * 0.72) * 1.8;
      pose.gazeY = Math.sin(t * 1.1) * 0.8;
    } else {
      pose.gazeX = Math.sin(t * 0.38) * 0.65;
    }
  }

  // A short deterministic blink pulse; no random state, so exports are reproducible.
  const blinkPhase = (t % idle.blinkIntervalSeconds) / idle.blinkIntervalSeconds;
  if (blinkPhase > 0.94) pose.blink = smoothPulse((blinkPhase - 0.94) / 0.06);
  // Keep blinks synchronized but allow a tiny deterministic lead/lag for natural acting.
  pose.blinkLeft = pose.blink;
  pose.blinkRight = pose.blink;

  if (input.characterId === 'pak-guru-aidan') {
    if (input.expression === 'serious') {
      pose.blinkLeft = Math.max(pose.blinkLeft, 0.14);
      pose.blinkRight = Math.max(pose.blinkRight, 0.14);
    } else if (input.expression === 'confused') {
      pose.blinkLeft = Math.max(pose.blinkLeft, 0.1);
      pose.blinkRight = Math.max(pose.blinkRight, 0.18);
    } else if (input.expression === 'thinking') {
      pose.blinkRight = Math.max(pose.blinkRight, 0.12);
    }
  }

  switch (input.motion) {
    case 'breathing':
      pose.scaleY += Math.sin(t * 1.8) * idle.breathingAmplitude * intensity;
      break;
    case 'blink':
      pose.blink = 1;
      pose.blinkLeft = 1;
      pose.blinkRight = 1;
      break;
    case 'talk': {
      pose.mouthOpen = Math.max(pose.mouthOpen, 0.12 + energy * 0.72);
      pose.jawOpen = input.characterId === 'asep-sekelekton' ? pose.mouthOpen : 0;
      if (input.characterId === 'pak-guru-aidan') {
        // Facial emphasis follows the same speech clock as the presenter's gestures.
        const emphasisPulse = Math.max(0, Math.sin(t * 2.35 + 0.4));
        pose.speechEmphasis = clamp((0.18 + energy * 0.62) * emphasisPulse, 0, 0.8);
        pose.speechNod = Math.sin(t * 4.7) * (0.006 + energy * 0.009) * intensity;
        pose.rotationRadians += pose.speechNod;
        // Speech-led presenter acting: alternate a restrained open-hand beat,
        // with stronger articulation when the audio envelope is more energetic.
        const speechBeat = 0.5 + 0.5 * Math.sin(t * 3.15);
        const speechLift = speechBeat * intensity * (0.22 + energy * 0.48);
        const counterLift = (1 - speechBeat) * intensity * (0.12 + energy * 0.22);
        pose.armRightUpper = -0.12 * speechLift;
        pose.armRightFore = 0.09 * speechLift;
        pose.armLeftUpper = 0.07 * counterLift;
        pose.armLeftFore = -0.045 * counterLift;
        pose.handOpen = clamp(0.22 + speechLift * 0.72, 0, 0.78);
        pose.handRightRotation = -0.055 * speechLift;
        pose.handLeftRotation = 0.035 * counterLift;
        pose.rotationRadians += Math.sin(t * 3.15) * 0.012 * intensity;
      }
      break;
    }
    case 'gesture': {
      // Alternating open teaching beats: one arm presents while the other stays relaxed.
      const beat = Math.sin(t * 1.35);
      const lift = (0.5 + 0.5 * beat) * intensity;
      pose.gesture = beat * intensity;
      pose.armRightUpper = -0.16 * lift;
      pose.armRightFore = 0.12 * lift;
      pose.armLeftUpper = 0.07 * (1 - lift);
      pose.armLeftFore = -0.05 * (1 - lift);
      pose.handRightRotation = -0.08 * lift;
      pose.handOpen = 0.9 * lift;
      pose.handLeftRotation = 0.04 * (1 - lift);
      pose.rotationRadians += Math.sin(t * 2.8) * 0.035 * intensity;
      break;
    }
    case 'point':
      pose.gesture = 0.7 * intensity;
      pose.armRightUpper = -0.34 * intensity;
      pose.armRightFore = 0.22 * intensity;
      pose.handRightRotation = -0.12 * intensity;
      pose.handPoint = 1;
      // The eyes and head acknowledge the same target as the pointing hand.
      pose.gazeX = 2.2;
      pose.gazeY = -0.6;
      pose.rotationRadians -= 0.035 * intensity;
      break;
    case 'wave':
      pose.gesture = Math.sin(t * 7) * intensity;
      pose.armRightUpper = -0.28 * intensity;
      pose.armRightFore = Math.sin(t * 7) * 0.32 * intensity;
      pose.handRightRotation = Math.sin(t * 7 + 0.6) * 0.24 * intensity;
      pose.handOpen = 1;
      break;
    case 'walk':
      pose.translateX = Math.sin(t * 5.2) * 5 * intensity;
      pose.translateY += Math.abs(Math.sin(t * 5.2)) * -3.5 * intensity;
      pose.rotationRadians += Math.sin(t * 5.2) * 0.035 * intensity;
      break;
    case 'hop':
      pose.translateY -= Math.max(0, Math.sin(t * 5.5)) * 13 * intensity;
      pose.scaleX += Math.max(0, -Math.sin(t * 5.5)) * 0.025 * intensity;
      break;
    case 'laugh':
      pose.translateY -= Math.abs(Math.sin(t * 8)) * 5 * intensity;
      pose.rotationRadians += Math.sin(t * 8) * 0.055 * intensity;
      pose.mouthOpen = Math.max(pose.mouthOpen, 0.7);
      pose.jawOpen = input.characterId === 'asep-sekelekton' ? pose.mouthOpen : 0;
      break;
    case 'react':
      pose.scaleX += Math.sin(t * 8) * 0.025 * intensity;
      pose.scaleY -= Math.sin(t * 8) * 0.02 * intensity;
      break;
    case 'idle':
    default:
      break;
  }

  if (input.expression === 'surprised') {
    pose.scaleX *= 1.025;
    pose.scaleY *= 1.025;
  } else if (input.expression === 'thinking') {
    pose.rotationRadians -= 0.035;
  } else if (input.expression === 'laughing') {
    pose.mouthOpen = Math.max(pose.mouthOpen, 0.65);
  }

  if (input.characterId === 'kristoper-asnawi') {
    pose.tailSwing = Math.sin(t * 3.4) * 0.22 * intensity;
  }

  // Wrist follow-through remains within a fixed safe range, even at max gesture intensity.
  pose.handOpen = clamp(pose.handOpen, 0, 1);
  pose.handPoint = clamp(pose.handPoint, 0, 1);
  pose.handLeftRotation = clamp(pose.handLeftRotation, -0.24, 0.24);
  pose.handRightRotation = clamp(pose.handRightRotation, -0.24, 0.24);
  pose.rotationRadians = clamp(pose.rotationRadians, -TRIO_ANIMATION_DEFAULTS.motionSafety.maxRotationRadians, TRIO_ANIMATION_DEFAULTS.motionSafety.maxRotationRadians);
  pose.scaleX = clamp(pose.scaleX, 1 - TRIO_ANIMATION_DEFAULTS.motionSafety.maxScaleDelta, 1 + TRIO_ANIMATION_DEFAULTS.motionSafety.maxScaleDelta);
  pose.scaleY = clamp(pose.scaleY, 1 - TRIO_ANIMATION_DEFAULTS.motionSafety.maxScaleDelta, 1 + TRIO_ANIMATION_DEFAULTS.motionSafety.maxScaleDelta);
  return pose;
}

/** Convert an audio RMS sample into a stable mouth-open control value. */
export function audioEnergyToMouthOpen(energy: number, threshold = 0.035): number {
  const normalized = clamp((Math.max(0, energy) - threshold) / (1 - threshold), 0, 1);
  return Math.pow(normalized, 0.72);
}
