import assert from 'node:assert/strict';
import {
  audioEnergyToMouthOpen,
  evaluateCharacterPose,
  expressionSmileAmount,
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
const talkingGesturesQuiet = evaluateCharacterPose({
  ...base, motion: 'talk', timeSeconds: 0.5, audioEnergy: 0.1,
});
const talkingGesturesLoud = evaluateCharacterPose({
  ...base, motion: 'talk', timeSeconds: 0.5, audioEnergy: 0.9,
});
const talkingGestureLater = evaluateCharacterPose({
  ...base, motion: 'talk', timeSeconds: 1.5, audioEnergy: 0.9,
});
assert.ok(talkingGesturesLoud.handOpen > talkingGesturesQuiet.handOpen,
  'speech hand articulation responds to audio energy');
assert.ok(talkingGesturesLoud.handOpen > 0 && talkingGesturesLoud.handOpen <= 1,
  'speech uses a bounded open-hand gesture');
assert.notEqual(talkingGesturesLoud.armRightUpper, talkingGestureLater.armRightUpper,
  'speech gestures alternate over the speaking timeline');
assert.ok(talkingGesturesLoud.speechEmphasis > talkingGesturesQuiet.speechEmphasis,
  'facial emphasis responds to speech energy');
assert.ok(talkingGesturesLoud.speechEmphasis >= 0 && talkingGesturesLoud.speechEmphasis <= 0.8,
  'facial emphasis remains within a subtle bounded range');
assert.notEqual(talkingGesturesLoud.speechNod, talkingGestureLater.speechNod,
  'head emphasis varies over the speech timeline');

const blink = evaluateCharacterPose({ ...base, motion: 'blink', timeSeconds: 1 });
assert.equal(blink.blink, 1, 'explicit blink motion must fully close the eyes');
assert.equal(blink.blinkLeft, 1, 'explicit blink closes the left eye');
assert.equal(blink.blinkRight, 1, 'explicit blink closes the right eye');

const calm = evaluateCharacterPose({
  ...base, motion: 'idle', timeSeconds: 3, intensity: -10,
});
assert.ok(Number.isFinite(calm.rotationRadians), 'invalid intensity must be clamped to a finite pose');

assert.equal(audioEnergyToMouthOpen(0), 0, 'silence must map to a closed mouth');
assert.ok(audioEnergyToMouthOpen(1) > 0.99, 'maximum energy must map to a fully open mouth');
assert.ok(audioEnergyToMouthOpen(0.02) < audioEnergyToMouthOpen(0.5), 'mouth control must be monotonic');


const thinkingGaze = evaluateCharacterPose({
  ...base, motion: 'idle', expression: 'thinking', timeSeconds: 2,
});
assert.ok(thinkingGaze.gazeX > 0 && thinkingGaze.gazeY < 0,
  'thinking expression directs gaze subtly upward and to the side');
const surprisedGaze = evaluateCharacterPose({
  ...base, motion: 'idle', expression: 'surprised', timeSeconds: 2,
});
assert.ok(surprisedGaze.gazeY < 0, 'surprised expression lifts the gaze');
const talkGazeA = evaluateCharacterPose({
  ...base, motion: 'talk', expression: 'neutral', timeSeconds: 1,
});
const talkGazeB = evaluateCharacterPose({
  ...base, motion: 'talk', expression: 'neutral', timeSeconds: 3,
});
assert.ok(Number.isFinite(talkGazeA.gazeX) && Number.isFinite(talkGazeB.gazeY),
  'talking gaze remains finite over time');
assert.ok(Math.abs(talkGazeA.gazeX) <= 1.8 && Math.abs(talkGazeB.gazeX) <= 1.8,
  'talking gaze stays within subtle eye movement limits');
const confusedEyes = evaluateCharacterPose({
  ...base, motion: 'idle', expression: 'confused', timeSeconds: 1,
});
assert.ok(confusedEyes.blinkRight > confusedEyes.blinkLeft,
  'confused expression uses a subtle asymmetric eyelid squint');
const seriousEyes = evaluateCharacterPose({
  ...base, motion: 'idle', expression: 'serious', timeSeconds: 1,
});
assert.ok(seriousEyes.blinkLeft >= 0.14 && seriousEyes.blinkRight >= 0.14,
  'serious expression adds a restrained two-eye squint');
assert.ok([confusedEyes.blinkLeft, confusedEyes.blinkRight, seriousEyes.blinkLeft, seriousEyes.blinkRight].every(v => Number.isFinite(v) && v >= 0 && v <= 1),
  'eyelid values remain finite and bounded');

console.log('Pak Guru Aidan motion validation passed (7 assertions).');


const teachingBeatA = evaluateCharacterPose({
  ...base, motion: 'gesture', timeSeconds: 0.5,
});
const teachingBeatB = evaluateCharacterPose({
  ...base, motion: 'gesture', timeSeconds: 1.8,
});
assert.ok(
  teachingBeatA.armRightUpper !== teachingBeatB.armRightUpper,
  'teaching gesture alternates its presenting arm beat over time',
);
const pointingPose = evaluateCharacterPose({
  ...base, motion: 'point', timeSeconds: 1,
});
assert.ok(pointingPose.armRightUpper < 0 && pointingPose.armRightFore > 0,
  'point motion raises and bends the right presenting arm');
assert.equal(pointingPose.handPoint, 1,
  'point motion selects the dedicated pointing-hand artwork');
assert.equal(pointingPose.handOpen, 0,
  'point motion does not blend with the open-palm artwork');
assert.ok(pointingPose.gazeX > 0 && pointingPose.gazeY < 0,
  'point motion directs the presenter gaze toward the raised pointing hand');
assert.ok(pointingPose.rotationRadians < 0,
  'point motion adds a restrained head focus tilt');
const wavePose = evaluateCharacterPose({
  ...base, motion: 'wave', timeSeconds: 1,
});
assert.ok(Math.abs(wavePose.armRightFore) > 0,
  'wave motion adds a distinct forearm oscillation');

const waveHandA = evaluateCharacterPose({
  ...base, motion: 'wave', timeSeconds: 0.2,
});
const waveHandB = evaluateCharacterPose({
  ...base, motion: 'wave', timeSeconds: 0.6,
});
assert.notEqual(waveHandA.handRightRotation, waveHandB.handRightRotation,
  'wave motion adds wrist follow-through, not only shoulder movement');
assert.ok(Math.abs(waveHandA.handRightRotation) <= 0.24,
  'wrist rotation stays within a restrained safe range');
assert.ok(waveHandA.handOpen === 1,
  'wave motion selects the open-palm hand artwork');
const teachingHands = evaluateCharacterPose({
  ...base, motion: 'gesture', timeSeconds: 0.5,
});
assert.ok(teachingHands.handOpen > 0,
  'teaching gesture blends toward open palms');
const neutralHands = evaluateCharacterPose({
  ...base, motion: 'idle', timeSeconds: 0.5,
});
assert.equal(neutralHands.handOpen, 0,
  'idle motion keeps the neutral hand artwork');
const maxIntensityWave = evaluateCharacterPose({
  ...base, motion: 'wave', timeSeconds: 0.6, intensity: 1.5,
});
const maxIntensityGesture = evaluateCharacterPose({
  ...base, motion: 'gesture', timeSeconds: 0.6, intensity: 1.5,
});
assert.ok(Math.abs(maxIntensityWave.handRightRotation) <= 0.24,
  'maximum intensity cannot exceed the wrist rotation safety bound');
assert.ok(Math.abs(maxIntensityGesture.handLeftRotation) <= 0.24 && Math.abs(maxIntensityGesture.handRightRotation) <= 0.24,
  'both teaching wrists remain bounded at maximum intensity');

assert.equal(expressionSmileAmount('happy'), 1,
  'happy expression uses a full, visible smile');
assert.ok(expressionSmileAmount('laughing') > 0 && expressionSmileAmount('laughing') < 1,
  'laughing expression uses a softer smile alongside its open mouth');
assert.equal(expressionSmileAmount('neutral'), 0,
  'neutral expression preserves the approved neutral mouth shape');
