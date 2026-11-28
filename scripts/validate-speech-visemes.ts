import { sampleViseme, TimedViseme } from '../src/animation/speechVisemes';

const cues: TimedViseme[] = [
  { startSec: 0.1, endSec: 0.3, viseme: 'MBP' },
  { startSec: 0.3, endSec: 0.55, viseme: 'A' },
  { startSec: 0.55, endSec: 0.8, viseme: 'O' },
];
const assert = (condition: boolean, message: string) => { if (!condition) throw new Error(message); };
assert(sampleViseme(0.2, cues).viseme === 'MBP', 'bilabial viseme selection');
assert(sampleViseme(0.4, cues).viseme === 'A', 'open vowel selection');
assert(sampleViseme(0.7, cues).roundness === 1, 'rounded vowel shape');
assert(sampleViseme(0.9, cues, 0).openness < 0.03, 'silence fallback');
assert(sampleViseme(0.9, [], 0.8).openness > 0.8, 'audio energy fallback');
const expectedShapes = [
  ['A', 1], ['E', 0.55], ['I', 0.28], ['O', 0.72], ['U', 0.34],
  ['FV', 0.22], ['L', 0.42], ['MBP', 0.015], ['WQ', 0.24],
] as const;
for (const [viseme, openness] of expectedShapes) {
  const pose = sampleViseme(0.5, [{ startSec: 0, endSec: 1, viseme }]);
  assert(pose.viseme === viseme, `preserves ${viseme} mouth shape`);
  assert(Math.abs(pose.openness - openness) < 0.001, `${viseme} openness profile`);
  assert(pose.width > 0 && pose.width <= 1, `${viseme} width is bounded`);
  assert(pose.roundness >= 0 && pose.roundness <= 1, `${viseme} roundness is bounded`);
}
assert(sampleViseme(0.5, [{ startSec: 0, endSec: 1, viseme: 'O' }]).roundness >
  sampleViseme(0.5, [{ startSec: 0, endSec: 1, viseme: 'E' }]).roundness,
  'rounded vowels remain visually distinct');
assert(sampleViseme(Number.NaN, [], Number.NaN).openness < 0.03, 'invalid input safety');
assert(sampleViseme(0.25, [{ startSec: 0.2, endSec: 0.2, viseme: 'A' }]).viseme === 'sil',
  'zero-length cue ignored');
console.log('Speech viseme validation passed: Indonesian phoneme shapes, bounded geometry, rounded vowels, timing edges and energy fallback.');
