import { AINUN_VOICE_PROVIDERS } from '../src/ai/ainunVoiceRegistry.ts';

export type VoiceProviderKind = 'cloud_api' | 'open_source' | 'local_runtime' | 'browser' | 'research';
export type VoiceProviderStatus = 'catalog_only' | 'needs_license_review' | 'candidate_for_benchmark';

export interface VoiceProvider {
  id: string;
  name: string;
  kind: VoiceProviderKind;
  status: VoiceProviderStatus;
  benchmarkPriority: number | null;
  indonesiaSupport: 'documented' | 'verify' | 'unknown';
  deployment: 'hosted' | 'self_hosted' | 'browser' | 'research';
  credentialsRequired: boolean;
  notes: string;
}

// Derive from AINUN's canonical catalogue; only these two local candidates
// are currently exposed for benchmark recording/worker queueing.
const benchmarkPriority = new Map([
  ['kokoro-tts', 1],
  ['piper-tts', 2],
]);

export const VOICE_PROVIDERS: VoiceProvider[] = AINUN_VOICE_PROVIDERS.map((provider) => {
  const priority = benchmarkPriority.get(provider.id) ?? null;
  return {
    id: provider.id,
    name: provider.name,
    kind: provider.providerClass === 'cloud'
      ? 'cloud_api'
      : provider.providerClass === 'open-weight' || provider.providerClass === 'open-source'
        ? 'open_source'
        : 'research',
    status: priority !== null
      ? 'candidate_for_benchmark'
      : provider.requiresLicenseReview
        ? 'needs_license_review'
        : 'catalog_only',
    benchmarkPriority: priority,
    indonesiaSupport: provider.indonesiaSupport === 'candidate' ? 'verify' : provider.indonesiaSupport,
    deployment: provider.providerClass === 'cloud' ? 'hosted' : 'self_hosted',
    credentialsRequired: provider.requiresApiKey,
    notes: provider.notes,
  };
});
