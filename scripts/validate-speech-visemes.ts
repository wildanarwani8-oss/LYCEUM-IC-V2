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
assert(sampleViseme(Number.NaN, [], Number.NaN).openness < 0.03, 'invalid input safety');
assert(sampleViseme(0.25, [{ startSec: 0.2, endSec: 0.2, viseme: 'A' }]).viseme === 'sil',
  'zero-length cue ignored');
console.log('Speech viseme validation passed: Indonesian phoneme shapes, timing edges and energy fallback.');
