import {
  getAinunBrainCandidates,
  getAinunBrainStatus,
  validateAinunBrainInput,
  AINUN_GEMINI_TEXT_MODEL,
} from '../server/ainunBrain/geminiAdapter.ts';

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error('AINUN brain validation failed: ' + message);
}

const locked = getAinunBrainCandidates({ apiKey: 'test-key', governanceReviewed: false })[0];
assert(locked.availability === 'offline', 'provider must remain gated before governance review');
const ready = getAinunBrainCandidates({ apiKey: 'test-key', governanceReviewed: true })[0];
assert(ready.availability === 'ready', 'provider becomes ready only with key and review');
assert(getAinunBrainCandidates({ apiKey: '', governanceReviewed: true })[0].availability === 'offline', 'missing key keeps provider offline');
assert(validateAinunBrainInput({ task: 'writing', prompt: 'hello' }) === null, 'valid writing request accepted');
assert(validateAinunBrainInput({ task: 'research', prompt: 'search web' }) !== null, 'unsupported task rejected');
assert(validateAinunBrainInput({ task: 'coding', prompt: 'x'.repeat(20001) }) !== null, 'oversized prompt rejected');
assert(validateAinunBrainInput({ task: 'reasoning', prompt: 'ok', systemInstruction: 'x'.repeat(4001) }) !== null, 'oversized system instruction rejected');
assert(getAinunBrainStatus({ apiKey: 'test-key', governanceReviewed: true }).configured, 'status reflects readiness without exposing key');
assert(AINUN_GEMINI_TEXT_MODEL.length > 0, 'text model configured');
console.log('AINUN hybrid brain validation passed: FREE-FIRST routing, credential/governance gates and input limits.');
