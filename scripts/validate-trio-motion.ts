import { evaluateAsepPose, evaluateKristoperPose } from '../src/animation/trioCharacterMotion.ts';

function assert(value: unknown, message: string): asserts value {
  if (!value) throw new Error(`Trio motion validation failed: ${message}`);
}
const k1 = evaluateKristoperPose(1.25);
const k2 = evaluateKristoperPose(1.25);
assert(JSON.stringify(k1) === JSON.stringify(k2), 'Kristoper motion is deterministic');
assert(k1.appendageSwing !== evaluateKristoperPose(2.25).appendageSwing, 'Kristoper tail has a motion cycle');
assert(Number.isFinite(evaluateKristoperPose(Number.NaN).bob), 'invalid timestamp is safe');
assert(evaluateKristoperPose(1, true).bob > evaluateKristoperPose(1, false).bob, 'vertical bob amplitude scales');
const a1 = evaluateAsepPose(1.25, false, 0.2);
assert(JSON.stringify(a1) === JSON.stringify(evaluateAsepPose(1.25, false, 0.2)), 'Asep motion is deterministic');
assert(evaluateAsepPose(1, false, 1).jawOpen > evaluateAsepPose(1, false, 0.1).jawOpen, 'Asep jaw responds to mouth energy');
assert(evaluateAsepPose(1, false, 99).jawOpen <= 0.08, 'jaw motion is clamped');
assert(Number.isFinite(evaluateAsepPose(Number.NaN, false, Number.NaN).bob), 'invalid values are safe');
console.log('Trio motion validation passed: deterministic timing, tail, head, bob, jaw response and input guards.');
