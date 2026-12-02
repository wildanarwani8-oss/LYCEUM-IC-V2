import type { AinunTaskKind } from '../../src/ai/ainunOrchestration.ts';
import {
  getAinunBrainStatus,
  runAinunGemini,
  type AinunBrainInput,
} from './geminiAdapter.ts';

export { getAinunBrainStatus };

export async function runAinunBrain(input: AinunBrainInput & { task: AinunTaskKind }) {
  // Hybrid routing contract: provider adapters are ranked by capability, availability,
  // FREE-FIRST cost, and governance. Gemini is the first live text adapter.
  const result = await runAinunGemini(input);
  return { ...result, providerId: 'google-gemini', routingMode: 'HYBRID' as const };
}
