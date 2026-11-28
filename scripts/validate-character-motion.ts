import assert from 'node:assert/strict';
import {
  audioEnergyToMouthOpen,
  evaluateCharacterPose,
} from '../src/animation/characterMotion';

const base = {
  characterId: 'pak-guru-aidan' as const,
  expression: 'neutral' as const,
  intensity: 1,
};

const idleA = evaluateCharacterPose({ ...base, motion: 'idle', timeSeconds: 1.25 });
const idleB = evaluateCharacterPose({ ...base, motion: 'idle', timeSeconds: 1.25 });
assert.deepEqual(idleA, idleB, 'the same timestamp must always produce the same pose');

const talkingQuiet = evaluateCharacterPose({
  ...base, motion: 'talk', timeSeconds: 2, audioEnergy: 0,
});
const talkingLoud = evaluateCharacterPose({
  ...base, motion: 'talk', timeSeconds: 2, audioEnergy: 0.9,
});
assert.ok(talkingLoud.mouthOpen > talkingQuiet.mouthOpen, 'mouth opening must respond to audio energy');

const blink = evaluateCharacterPose({ ...base, motion: 'blink', timeSeconds: 1 });
assert.equal(blink.blink, 1, 'explicit blink motion must fully close the eyes');

const calm = evaluateCharacterPose({
  ...base, motion: 'idle', timeSeconds: 3, intensity: -10,
});
assert.ok(Number.isFinite(calm.rotationRadians), 'invalid intensity must be clamped to a finite pose');

assert.equal(audioEnergyToMouthOpen(0), 0, 'silence must map to a closed mouth');
assert.ok(audioEnergyToMouthOpen(1) > 0.99, 'maximum energy must map to a fully open mouth');
assert.ok(audioEnergyToMouthOpen(0.02) < audioEnergyToMouthOpen(0.5), 'mouth control must be monotonic');

console.log('Pak Guru Aidan motion validation passed (7 assertions).');
