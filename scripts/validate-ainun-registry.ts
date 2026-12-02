import {
  AINUN_BROWSER_FALLBACK,
  AINUN_VOICE_POLICY,
  AINUN_VOICE_PROVIDERS,
  getAinunVoiceCandidates,
  getAinunVoiceProvider,
} from '../src/ai/ainunVoiceRegistry.ts';

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(`AINUN registry validation failed: ${message}`);
}

assert(AINUN_VOICE_PROVIDERS.length === 30, 'exactly 30 provider candidates');
assert(new Set(AINUN_VOICE_PROVIDERS.map((item) => item.id)).size === 30, 'provider IDs are unique');
assert(AINUN_VOICE_PROVIDERS.filter((item) => item.providerClass === 'cloud').length === 18, '18 cloud candidates');
assert(AINUN_VOICE_PROVIDERS.filter((item) => item.providerClass !== 'cloud').length === 12, '12 open/open-weight candidates');
assert(AINUN_VOICE_POLICY.mode === 'FREE_FIRST', 'FREE-FIRST policy');
assert(AINUN_VOICE_POLICY.premiumProvidersEnabledByDefault === false, 'premium disabled by default');
assert(AINUN_BROWSER_FALLBACK.id === 'browser-speech', 'browser fallback exists');
assert(getAinunVoiceProvider('elevenlabs')?.costPolicy === 'approval-required', 'paid cloud requires approval');
assert(!getAinunVoiceCandidates().some((item) => item.id === 'elevenlabs'), 'paid cloud excluded by default');
assert(getAinunVoiceCandidates({ allowPaid: true, includeCatalogOnly: true }).length === 30, 'explicitly expanded catalogue returns all candidates');

console.log('AINUN registry validation passed: 30 unique providers, 18 cloud, 12 open/open-weight, FREE-FIRST and paid opt-in.');
