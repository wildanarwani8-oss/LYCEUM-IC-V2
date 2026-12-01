import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { LanguageCode } from '../../src/types/studio.ts';
import { TtsProviderDescriptor, TtsProviderId } from './types.ts';

const execFileAsync = promisify(execFile);

const ALL_LANGUAGES: LanguageCode[] = ['id', 'su', 'en', 'ar', 'ja', 'ko', 'ru'];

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
  const hasEspeakNg = await commandExists('espeak-ng');
  const hasEspeak = hasEspeakNg || (await commandExists('espeak'));

  return [
    {
      id: 'gemini_tts',
      name: 'Gemini TTS (Production Adapter)',
      modelOrEngine: 'gemini-3.8-flash-lite-tts',
      tier: 'free',
      productionApproved: true,
      requiresPaidApproval: false,
      enabled: geminiReady,
      status: geminiReady ? 'active_production' : 'unavailable',
      supportedLanguages: ALL_LANGUAGES,
      notes: geminiReady
        ? 'Active FREE-FIRST production TTS adapter verified for all 7 LYCEUM | IX languages.'
        : 'GEMINI_API_KEY is not configured in environment secrets.',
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
      supportedLanguages: ['id', 'en', 'su', 'ar', 'ja', 'ko', 'ru'],
      notes: hasEspeak
        ? 'Experimental free local synthesizer detected; not approved to replace Gemini in production.'
        : 'Not installed in container environment; Gemini TTS remains primary FREE-FIRST adapter.',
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
      notes: 'Disabled by FREE-FIRST CEO directive. Requires explicit CEO authorization before activation.',
    },
  ];
}

export async function assertProviderCallable(
  providerId: TtsProviderId,
  options?: { allowExperimentalBenchmark?: boolean },
): Promise<TtsProviderDescriptor> {
  const providers = await getRegisteredProviders();
  const found = providers.find((p) => p.id === providerId);
  if (!found) {
    throw new Error(`TTS provider "${providerId}" is not registered.`);
  }
  if (found.tier === 'paid' || found.requiresPaidApproval) {
    throw new Error(
      `Provider "${found.name}" is locked under CEO FREE-FIRST policy and cannot be activated without approval.`,
    );
  }
  if (!found.enabled) {
    throw new Error(`Provider "${found.name}" is unavailable: ${found.notes}`);
  }
  if (!found.productionApproved && !options?.allowExperimentalBenchmark) {
    throw new Error(
      `Provider "${found.name}" is experimental only. Gemini TTS remains the active production adapter until alternatives pass benchmark approval.`,
    );
  }
  return found;
}
