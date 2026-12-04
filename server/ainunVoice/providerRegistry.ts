import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import type { LanguageCode } from '../../src/types/studio.ts';
import type { TtsProviderDescriptor, TtsProviderId } from './types.ts';

const execFileAsync = promisify(execFile);
const ALL_LANGUAGES: LanguageCode[] = ['id', 'su', 'en', 'ar', 'ja', 'ko', 'ru'];

/**
 * Gemini TTS may consume quota or incur charges depending on the account/project.
 * It is therefore OFF unless the owner explicitly opts in via server configuration.
 */
export function isMeteredGeminiTtsExplicitlyApproved(): boolean {
  return process.env.AINUN_ALLOW_METERED_GEMINI_TTS === 'true';
}

async function commandExists(bin: string): Promise<boolean> {
  try {
    await execFileAsync('which', [bin]);
    return true;
  } catch {
    return false;
  }
}

export function isGeminiKeyConfigured(): boolean {
  const apiKey = process.env.GEMINI_API_KEY;
  return Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY');
}

export async function getRegisteredProviders(): Promise<TtsProviderDescriptor[]> {
  const geminiReady = isGeminiKeyConfigured();
  const geminiApproved = isMeteredGeminiTtsExplicitlyApproved();
  const hasEspeakNg = await commandExists('espeak-ng');
  const hasEspeak = hasEspeakNg || (await commandExists('espeak'));

  return [
    {
      id: 'gemini_tts',
      name: 'Gemini TTS (metered cloud adapter)',
      modelOrEngine: 'gemini-3.8-flash-lite-tts',
      tier: 'metered',
      productionApproved: geminiReady && geminiApproved,
      requiresPaidApproval: !geminiApproved,
      enabled: geminiReady && geminiApproved,
      status: geminiReady && geminiApproved ? 'active_production' : 'unavailable',
      supportedLanguages: ALL_LANGUAGES,
      notes: !geminiReady
        ? 'GEMINI_API_KEY is not configured.'
        : !geminiApproved
          ? 'Blocked by Rp0 policy: cloud TTS can consume quota or incur charges. Explicit server opt-in is required.'
          : 'Explicit metered-provider opt-in detected. Verify account billing/quota before use.',
    },
    {
      id: 'espeak_local',
      name: 'eSpeak-NG Offline Local Adapter',
      modelOrEngine: hasEspeakNg ? 'espeak-ng' : 'espeak',
      tier: 'local_free',
      productionApproved: false,
      requiresPaidApproval: false,
      enabled: hasEspeak,
      status: hasEspeak ? 'experimental_available' : 'unavailable',
      supportedLanguages: ALL_LANGUAGES,
      notes: hasEspeak
        ? 'Local offline synthesizer detected; remains experimental pending language-quality and production benchmark.'
        : 'Neither espeak-ng nor espeak is installed.',
    },
    {
      id: 'paid_cloud_tts',
      name: 'External Paid Cloud TTS Gate',
      modelOrEngine: 'Locked by CEO FREE-FIRST Policy',
      tier: 'paid',
      productionApproved: false,
      requiresPaidApproval: true,
      enabled: false,
      status: 'blocked_paid_policy',
      supportedLanguages: ALL_LANGUAGES,
      notes: 'Disabled by FREE-FIRST directive. Requires explicit CEO authorization.',
    },
  ];
}

export async function assertProviderCallable(
  providerId: TtsProviderId,
  options?: { allowExperimentalBenchmark?: boolean },
): Promise<TtsProviderDescriptor> {
  const providers = await getRegisteredProviders();
  const found = providers.find((p) => p.id === providerId);
  if (!found) throw new Error(`TTS provider "${providerId}" is not registered.`);
  if (found.tier === 'paid' || found.requiresPaidApproval) {
    throw new Error(
      providerId === 'gemini_tts'
        ? 'Gemini TTS is blocked by Rp0 policy because cloud usage may consume quota or incur charges. Use supplied narration audio or obtain explicit CEO approval before enabling metered TTS.'
        : `Provider "${found.name}" is locked under CEO FREE-FIRST policy.`,
    );
  }
  if (!found.enabled) throw new Error(`Provider "${found.name}" is unavailable: ${found.notes}`);
  if (!found.productionApproved && !options?.allowExperimentalBenchmark) {
    throw new Error(
      `Provider "${found.name}" is experimental only; it has not passed production voice-quality approval.`,
    );
  }
  return found;
}
