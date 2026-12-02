import { GoogleGenAI } from '@google/genai';
import {
  AINUN_DEFAULT_ROUTING_POLICY,
  rankAinunProviders,
  type AinunProviderCandidate,
  type AinunTaskKind,
} from '../../src/ai/ainunOrchestration.ts';

export const AINUN_GEMINI_TEXT_MODEL = process.env.AINUN_GEMINI_TEXT_MODEL || 'gemini-3.8-flash';
export const AINUN_BRAIN_TASKS: AinunTaskKind[] = [
  'reasoning', 'writing', 'coding', 'translation',
];

export interface AinunBrainInput {
  task: AinunTaskKind;
  prompt: string;
  systemInstruction?: string;
}

export interface AinunBrainEnvironment {
  apiKey?: string;
  governanceReviewed?: boolean;
}

export function getAinunBrainCandidates(env: AinunBrainEnvironment = {
  apiKey: process.env.GEMINI_API_KEY,
  governanceReviewed: process.env.AINUN_GEMINI_GOVERNANCE_REVIEWED === 'true',
}): AinunProviderCandidate[] {
  const credentialReady = Boolean(env.apiKey && env.apiKey !== 'MY_GEMINI_API_KEY');
  const reviewed = env.governanceReviewed === true;
  return [{
    id: 'google-gemini',
    name: 'Google Gemini via AI Studio',
    capabilities: AINUN_BRAIN_TASKS,
    availability: credentialReady && reviewed ? 'ready' : 'offline',
    costClass: 'free-tier',
    qualityScore: 0.9,
    latencyMs: 1800,
    requiresCredential: true,
    licenseVerified: reviewed,
    privacyReviewed: reviewed,
  }];
}

export function getAinunBrainStatus(env?: AinunBrainEnvironment) {
  const candidates = getAinunBrainCandidates(env);
  const provider = candidates[0];
  const selected = rankAinunProviders('reasoning', candidates, AINUN_DEFAULT_ROUTING_POLICY);
  return {
    mode: 'HYBRID',
    routingPolicy: 'FREE_FIRST',
    configured: provider.availability === 'ready',
    selectedProvider: selected[0]?.provider.id ?? null,
    providers: candidates.map(({ id, name, availability, costClass, capabilities }) => ({
      id, name, availability, costClass, capabilities,
    })),
    pendingAdapters: ['additional-reviewed-text-provider', 'local-reasoning-model'],
    requirements: {
      geminiApiKey: Boolean(env?.apiKey ?? process.env.GEMINI_API_KEY),
      governanceReview: env?.governanceReviewed ?? process.env.AINUN_GEMINI_GOVERNANCE_REVIEWED === 'true',
    },
  };
}

export function validateAinunBrainInput(input: AinunBrainInput): string | null {
  if (!AINUN_BRAIN_TASKS.includes(input.task)) return 'Unsupported AINUN brain task.';
  if (typeof input.prompt !== 'string' || !input.prompt.trim()) return 'Prompt is required.';
  if (input.prompt.length > 20000) return 'Prompt exceeds the 20,000-character limit.';
  if (input.systemInstruction && input.systemInstruction.length > 4000) {
    return 'System instruction exceeds the 4,000-character limit.';
  }
  return null;
}

export async function runAinunGemini(input: AinunBrainInput): Promise<{ text: string; model: string; latencyMs: number }> {
  const invalid = validateAinunBrainInput(input);
  if (invalid) throw new Error(invalid);

  const candidates = getAinunBrainCandidates();
  const selected = rankAinunProviders(input.task, candidates, AINUN_DEFAULT_ROUTING_POLICY)[0]?.provider;
  if (!selected) {
    throw new Error('AINUN Gemini is not enabled. Configure GEMINI_API_KEY and set AINUN_GEMINI_GOVERNANCE_REVIEWED=true after reviewing Google terms and data handling.');
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY is missing.');
  const ai = new GoogleGenAI({ apiKey });
  const startedAt = Date.now();
  const response = await ai.models.generateContent({
    model: AINUN_GEMINI_TEXT_MODEL,
    contents: input.prompt,
    config: {
      systemInstruction: input.systemInstruction,
      temperature: 0.4,
      maxOutputTokens: 2048,
    },
  });
  const text = (response.text || '').trim();
  if (!text) throw new Error('Gemini returned an empty response.');
  return { text, model: AINUN_GEMINI_TEXT_MODEL, latencyMs: Date.now() - startedAt };
}
