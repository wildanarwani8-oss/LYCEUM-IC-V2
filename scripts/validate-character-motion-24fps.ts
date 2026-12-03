import assert from 'node:assert/strict';
import { evaluateCharacterPose } from '../src/animation/characterMotion';

const fps = 24;
const durationSeconds = 10;
const frameCount = fps * durationSeconds;
const motions = ['idle', 'breathing', 'blink', 'talk', 'gesture', 'point', 'wave', 'walk', 'laugh', 'react'] as const;
const finiteKeys = ['translateX', 'translateY', 'rotationRadians', 'scaleX', 'scaleY', 'blink', 'blinkLeft', 'blinkRight', 'mouthOpen', 'gesture', 'tailSwing', 'jawOpen', 'gazeX', 'gazeY', 'armLeftUpper', 'armRightUpper', 'armLeftFore', 'armRightFore', 'handLeftRotation', 'handRightRotation', 'handOpen', 'handPoint', 'speechEmphasis', 'speechNod'] as const;

type Pose = ReturnType<typeof evaluateCharacterPose>;
function sample(): Pose[][] {
  return motions.map((motion) => Array.from({ length: frameCount }, (_, frame) => evaluateCharacterPose({
    characterId: 'pak-guru-aidan',
    expression: 'neutral',
    intensity: 1,
    motion,
    timeSeconds: frame / fps,
    audioEnergy: motion === 'talk' ? 0.6 : 0,
  })));
}

const first = sample();
const second = sample();
assert.deepEqual(first, second, 'the same 24 fps timeline must reproduce byte-identical pose sequences');
for (const sequence of first) {
  assert.equal(sequence.length, frameCount, 'each motion must contain the expected frame count');
  for (const pose of sequence) {
    for (const key of finiteKeys) assert.ok(Number.isFinite(pose[key]), `${key} must remain finite`);
    assert.ok(Math.abs(pose.rotationRadians) <= 0.2, 'head rotation must stay within motion safety bound');
    assert.ok(pose.handLeftRotation >= -0.24 && pose.handLeftRotation <= 0.24, 'left wrist must stay bounded');
    assert.ok(pose.handRightRotation >= -0.24 && pose.handRightRotation <= 0.24, 'right wrist must stay bounded');
    assert.ok(pose.blink >= 0 && pose.blink <= 1, 'blink must remain bounded');
  }
}

console.log(JSON.stringify({
  ok: true,
  characterId: 'pak-guru-aidan',
  fps,
  durationSeconds,
  frameCount,
  motions,
  deterministic: true,
  bounds: 'pass',
}, null, 2));
