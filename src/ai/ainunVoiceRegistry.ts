/**
 * AINUN SUPERBRAIN — Voice provider capability registry.
 *
 * This is a capability catalogue, not 30 live API integrations.
 * Providers stay disabled until credentials, regional availability, pricing,
 * Indonesian voice quality, data handling and license terms are verified.
 */
export type VoiceProviderClass = 'cloud' | 'open-source' | 'open-weight';
export type VoiceProviderStatus = 'catalog-only' | 'browser-fallback' | 'self-host-candidate';
export type CostPolicy = 'free-first' | 'free-tier-check' | 'approval-required' | 'compute-cost';
export type VoiceCapability = 'tts' | 'voice-cloning' | 'multilingual' | 'streaming' | 'local';

export interface AinunVoiceProvider {
  id: string;
  name: string;
  providerClass: VoiceProviderClass;
  status: VoiceProviderStatus;
  costPolicy: CostPolicy;
  capabilities: VoiceCapability[];
  freeFirstEligible: boolean;
  requiresApiKey: boolean;
  requiresLicenseReview: boolean;
  indonesiaSupport: 'verify' | 'candidate';
  notes: string;
}

const cloudProviders: AinunVoiceProvider[] = [
  ['google-cloud-tts','Google Cloud Text-to-Speech'],
  ['azure-ai-speech','Microsoft Azure AI Speech'],
  ['amazon-polly','Amazon Polly'],
  ['elevenlabs','ElevenLabs'],
  ['openai-tts','OpenAI TTS'],
  ['cartesia-sonic','Cartesia Sonic'],
  ['deepgram-aura','Deepgram Aura'],
  ['speechify','Speechify'],
  ['hume-octave','Hume AI Octave'],
  ['sarvam-bulbul','Sarvam AI Bulbul'],
  ['minimax-speech','MiniMax Speech'],
  ['alibaba-cosyvoice-cloud','Alibaba Cloud CosyVoice'],
  ['byteplus-tts','BytePlus TTS'],
  ['camb-ai','CAMB.ai'],
  ['murf-ai','Murf AI'],
  ['typecast','Typecast'],
  ['prosa-ai','PROSA.ai'],
  ['soniox-tts','Soniox TTS'],
].map(([id, name]) => ({
  id, name,
  providerClass: 'cloud' as const,
  status: 'catalog-only' as const,
  costPolicy: 'approval-required' as const,
  capabilities: ['tts','multilingual'] as VoiceCapability[],
  freeFirstEligible: false,
  requiresApiKey: true,
  requiresLicenseReview: true,
  indonesiaSupport: 'verify' as const,
  notes: 'Candidate only. Verify current product availability, Indonesian quality, price, terms and data handling before enabling.',
}));

const localProviders: AinunVoiceProvider[] = [
  ['kokoro-tts','Kokoro TTS','open-source'],
  ['piper-tts','Piper TTS','open-source'],
  ['qwen3-tts','Qwen3-TTS','open-weight'],
  ['moss-tts','MOSS-TTS','open-weight'],
  ['fish-speech','Fish Speech','open-source'],
  ['chatterbox','Chatterbox','open-source'],
  ['melotts','MeloTTS','open-source'],
  ['xtts-v2','XTTS-v2','open-weight'],
  ['cosyvoice-local','CosyVoice (self-hosted)','open-source'],
  ['f5-tts','F5-TTS','open-source'],
  ['orpheus-tts','Orpheus TTS','open-source'],
  ['vibevoice','VibeVoice','open-weight'],
].map(([id, name, providerClass]) => ({
  id, name,
  providerClass: providerClass as VoiceProviderClass,
  status: 'self-host-candidate' as const,
  costPolicy: 'compute-cost' as const,
  capabilities: ['tts','local','multilingual'] as VoiceCapability[],
  freeFirstEligible: true,
  requiresApiKey: false,
  requiresLicenseReview: true,
  indonesiaSupport: 'verify' as const,
  notes: 'Self-host candidate; review code, model-weight and dataset licenses separately. Verify hardware needs and Indonesian output before use.',
}));

export const AINUN_VOICE_PROVIDERS: AinunVoiceProvider[] = [
  ...cloudProviders,
  ...localProviders,
];

export const AINUN_VOICE_POLICY = {
  mode: 'FREE_FIRST',
  premiumProvidersEnabledByDefault: false,
  requireExplicitCeoApprovalForPaidUsage: true,
  requireCredentialConsent: true,
  neverStoreApiKeysInSource: true,
  preferredOrder: ['browser-speech', 'verified-local-model', 'verified-free-tier', 'approved-cloud'],
  fallbackProviderId: 'browser-speech',
  providerCount: 30,
  disclaimer: 'A registry entry does not mean an integration is installed, available, licensed or enabled.',
} as const;

export const AINUN_BROWSER_FALLBACK: AinunVoiceProvider = {
  id: 'browser-speech',
  name: 'Browser Web Speech API',
  providerClass: 'open-source',
  status: 'browser-fallback',
  costPolicy: 'free-first',
  capabilities: ['tts'],
  freeFirstEligible: true,
  requiresApiKey: false,
  requiresLicenseReview: false,
  indonesiaSupport: 'verify',
  notes: 'Runtime-dependent browser fallback; voice quality and Indonesian voice availability vary by device/browser.',
};

export function getAinunVoiceCandidates(options: {
  allowPaid?: boolean;
  includeCatalogOnly?: boolean;
} = {}): AinunVoiceProvider[] {
  const { allowPaid = false, includeCatalogOnly = false } = options;
  return AINUN_VOICE_PROVIDERS.filter((provider) => {
    if (!allowPaid && provider.costPolicy === 'approval-required') return false;
    if (!includeCatalogOnly && provider.status === 'catalog-only') return false;
    return true;
  });
}

export function getAinunVoiceProvider(id: string): AinunVoiceProvider | undefined {
  if (id === AINUN_BROWSER_FALLBACK.id) return AINUN_BROWSER_FALLBACK;
  return AINUN_VOICE_PROVIDERS.find((provider) => provider.id === id);
}

if (AINUN_VOICE_PROVIDERS.length !== AINUN_VOICE_POLICY.providerCount) {
  throw new Error('AINUN voice registry count mismatch: expected exactly 30 providers.');
}
