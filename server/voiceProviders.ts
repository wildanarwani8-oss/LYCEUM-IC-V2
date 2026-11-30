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

export const VOICE_PROVIDERS: VoiceProvider[] = [
  { id: 'google-cloud-tts', name: 'Google Cloud Text-to-Speech', kind: 'cloud_api', status: 'candidate_for_benchmark', benchmarkPriority: 1, indonesiaSupport: 'documented', deployment: 'hosted', credentialsRequired: true, notes: 'Indonesian voices are documented; verify current quota, billing and commercial terms.' },
  { id: 'elevenlabs', name: 'ElevenLabs', kind: 'cloud_api', status: 'candidate_for_benchmark', benchmarkPriority: 2, indonesiaSupport: 'documented', deployment: 'hosted', credentialsRequired: true, notes: 'Indonesian is documented for supported multilingual models; verify plan and commercial rights.' },
  { id: 'azure-speech', name: 'Microsoft Azure AI Speech', kind: 'cloud_api', status: 'candidate_for_benchmark', benchmarkPriority: 3, indonesiaSupport: 'verify', deployment: 'hosted', credentialsRequired: true, notes: 'Check current id-ID voices, free quota, region and terms before enabling.' },
  { id: 'prosa-ai', name: 'PROSA.ai', kind: 'cloud_api', status: 'candidate_for_benchmark', benchmarkPriority: 4, indonesiaSupport: 'documented', deployment: 'hosted', credentialsRequired: true, notes: 'Indonesian-focused candidate; confirm current API access, pricing and usage rights.' },
  { id: 'kokoro-tts', name: 'Kokoro TTS', kind: 'open_source', status: 'candidate_for_benchmark', benchmarkPriority: 5, indonesiaSupport: 'verify', deployment: 'self_hosted', credentialsRequired: false, notes: 'Check available Indonesian voices, model license and Android/server resource requirements.' },
  { id: 'piper-tts', name: 'Piper TTS', kind: 'open_source', status: 'candidate_for_benchmark', benchmarkPriority: 6, indonesiaSupport: 'verify', deployment: 'self_hosted', credentialsRequired: false, notes: 'Voice availability and license can differ by voice/model; verify each asset.' },
  { id: 'amazon-polly', name: 'Amazon Polly', kind: 'cloud_api', status: 'catalog_only', benchmarkPriority: null, indonesiaSupport: 'verify', deployment: 'hosted', credentialsRequired: true, notes: 'Verify current Indonesian voice availability and pricing.' },
  { id: 'openai-tts', name: 'OpenAI Text-to-Speech', kind: 'cloud_api', status: 'catalog_only', benchmarkPriority: null, indonesiaSupport: 'verify', deployment: 'hosted', credentialsRequired: true, notes: 'Verify supported languages, pricing and commercial terms.' },
  { id: 'cartesia-sonic', name: 'Cartesia Sonic', kind: 'cloud_api', status: 'catalog_only', benchmarkPriority: null, indonesiaSupport: 'verify', deployment: 'hosted', credentialsRequired: true, notes: 'Verify Indonesian quality and current plan limits.' },
  { id: 'deepgram-aura', name: 'Deepgram Aura', kind: 'cloud_api', status: 'catalog_only', benchmarkPriority: null, indonesiaSupport: 'verify', deployment: 'hosted', credentialsRequired: true, notes: 'Verify language/model coverage before use.' },
  { id: 'speechify', name: 'Speechify', kind: 'cloud_api', status: 'catalog_only', benchmarkPriority: null, indonesiaSupport: 'verify', deployment: 'hosted', credentialsRequired: true, notes: 'Confirm developer API availability and commercial terms.' },
  { id: 'hume-octave', name: 'Hume AI Octave', kind: 'cloud_api', status: 'catalog_only', benchmarkPriority: null, indonesiaSupport: 'verify', deployment: 'hosted', credentialsRequired: true, notes: 'Verify language coverage and API access.' },
  { id: 'sarvam-bulbul', name: 'Sarvam AI Bulbul', kind: 'cloud_api', status: 'catalog_only', benchmarkPriority: null, indonesiaSupport: 'unknown', deployment: 'hosted', credentialsRequired: true, notes: 'Primarily regional language coverage; Indonesian must be tested, not assumed.' },
  { id: 'minimax-speech', name: 'MiniMax Speech', kind: 'cloud_api', status: 'catalog_only', benchmarkPriority: null, indonesiaSupport: 'verify', deployment: 'hosted', credentialsRequired: true, notes: 'Verify supported Indonesian model and current terms.' },
  { id: 'alibaba-cosyvoice-cloud', name: 'Alibaba Cloud CosyVoice', kind: 'cloud_api', status: 'catalog_only', benchmarkPriority: null, indonesiaSupport: 'verify', deployment: 'hosted', credentialsRequired: true, notes: 'Cloud product and open model are tracked separately; verify Indonesian coverage.' },
  { id: 'byteplus-tts', name: 'BytePlus TTS', kind: 'cloud_api', status: 'catalog_only', benchmarkPriority: null, indonesiaSupport: 'verify', deployment: 'hosted', credentialsRequired: true, notes: 'Verify current voice catalog and region availability.' },
  { id: 'camb-ai', name: 'CAMB.ai', kind: 'cloud_api', status: 'catalog_only', benchmarkPriority: null, indonesiaSupport: 'verify', deployment: 'hosted', credentialsRequired: true, notes: 'Verify API access, language coverage and usage rights.' },
  { id: 'murf-ai', name: 'Murf AI', kind: 'cloud_api', status: 'catalog_only', benchmarkPriority: null, indonesiaSupport: 'verify', deployment: 'hosted', credentialsRequired: true, notes: 'Confirm API access and commercial plan requirements.' },
  { id: 'typecast', name: 'Typecast', kind: 'cloud_api', status: 'catalog_only', benchmarkPriority: null, indonesiaSupport: 'verify', deployment: 'hosted', credentialsRequired: true, notes: 'Verify Indonesian availability and API conditions.' },
  { id: 'soniox-tts', name: 'Soniox TTS', kind: 'cloud_api', status: 'catalog_only', benchmarkPriority: null, indonesiaSupport: 'unknown', deployment: 'hosted', credentialsRequired: true, notes: 'Verify product availability and Indonesian TTS support.' },
  { id: 'qwen3-tts', name: 'Qwen3-TTS', kind: 'open_source', status: 'needs_license_review', benchmarkPriority: null, indonesiaSupport: 'verify', deployment: 'self_hosted', credentialsRequired: false, notes: 'Review exact model/card license and Indonesian voice quality.' },
  { id: 'moss-tts', name: 'MOSS-TTS', kind: 'open_source', status: 'needs_license_review', benchmarkPriority: null, indonesiaSupport: 'verify', deployment: 'self_hosted', credentialsRequired: false, notes: 'Review repository, checkpoint and voice asset licenses separately.' },
  { id: 'fish-speech', name: 'Fish Speech', kind: 'open_source', status: 'needs_license_review', benchmarkPriority: null, indonesiaSupport: 'verify', deployment: 'self_hosted', credentialsRequired: false, notes: 'Check model and voice cloning consent requirements before testing.' },
  { id: 'chatterbox', name: 'Chatterbox', kind: 'open_source', status: 'needs_license_review', benchmarkPriority: null, indonesiaSupport: 'verify', deployment: 'self_hosted', credentialsRequired: false, notes: 'Check current maintained release, model license and language support.' },
  { id: 'melotts', name: 'MeloTTS', kind: 'open_source', status: 'needs_license_review', benchmarkPriority: null, indonesiaSupport: 'verify', deployment: 'self_hosted', credentialsRequired: false, notes: 'Verify language package, model license and runtime compatibility.' },
  { id: 'xtts-v2', name: 'XTTS-v2', kind: 'open_source', status: 'needs_license_review', benchmarkPriority: null, indonesiaSupport: 'verify', deployment: 'self_hosted', credentialsRequired: false, notes: 'Do not use commercially until exact checkpoint and license terms are cleared.' },
  { id: 'cosyvoice-open', name: 'CosyVoice (open model)', kind: 'open_source', status: 'needs_license_review', benchmarkPriority: null, indonesiaSupport: 'verify', deployment: 'self_hosted', credentialsRequired: false, notes: 'Separate from hosted CosyVoice; verify model, data and voice licenses.' },
  { id: 'f5-tts', name: 'F5-TTS', kind: 'open_source', status: 'needs_license_review', benchmarkPriority: null, indonesiaSupport: 'verify', deployment: 'self_hosted', credentialsRequired: false, notes: 'Review code and pretrained weight licenses independently; commercial use may be restricted.' },
  { id: 'orpheus-tts', name: 'Orpheus TTS', kind: 'open_source', status: 'needs_license_review', benchmarkPriority: null, indonesiaSupport: 'verify', deployment: 'self_hosted', credentialsRequired: false, notes: 'Verify checkpoint license, supported language and inference requirements.' },
  { id: 'vibevoice', name: 'VibeVoice', kind: 'research', status: 'needs_license_review', benchmarkPriority: null, indonesiaSupport: 'unknown', deployment: 'research', credentialsRequired: false, notes: 'Research-stage candidate; verify release terms and production suitability.' },
];

export const BENCHMARK_PRIORITY_IDS = VOICE_PROVIDERS
  .filter((provider) => provider.benchmarkPriority !== null)
  .sort((a, b) => (a.benchmarkPriority ?? 99) - (b.benchmarkPriority ?? 99))
  .map((provider) => provider.id);
