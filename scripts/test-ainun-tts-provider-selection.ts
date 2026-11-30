import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  rankAinunProviders,
  selectAinunProviders,
  type AinunProviderCandidate,
  type AinunTaskKind,
} from '../src/ai/ainunOrchestration.ts';
import { routeAinunTtsTask, type AinunTtsRouteCandidate } from '../src/ai/ainunTtsProviderSelection.ts';

const manifests = JSON.parse(readFileSync(new URL('../config/ainun-tts-license-manifests.json', import.meta.url), 'utf8'));
const registry = JSON.parse(readFileSync(new URL('../config/ainun-tts-provider-registry.json', import.meta.url), 'utf8'));
const capabilityById = new Map(registry.providers.map((item: Record<string, any>) => [item.id, item]));

const base = {
  name: 'synthetic TTS fixture',
  capabilities: ['speech-generation'] as AinunTaskKind[],
  availability: 'ready' as const,
  costClass: 'self-host-compute' as const,
  qualityScore: 0.99,
  latencyMs: 10,
  requiresCredential: false,
  licenseVerified: true,
  privacyReviewed: true,
};

const syntheticManifest = {
  schemaVersion: 1,
  providerId: 'fixture-approved',
  modelId: 'fixture-model@sha256:abc',
  voiceId: 'fixture-voice',
  language: 'id',
  revisions: { model: 'sha256:model', baseModel: 'sha256:base', tokenizer: 'sha256:tokenizer' },
  licenses: { code: 'MIT', weights: 'CC-BY-4.0', tokenizer: 'MIT', referenceVoice: 'CC0' },
  dataset: { name: 'synthetic fixture only', license: 'CC0', sourceUrl: 'https://example.invalid/data', provenanceStatus: 'verified', shareAlikeReview: 'not_applicable' },
  commercialUseStatus: 'approved',
  attribution: { required: false, text: null, fulfilled: true, evidenceUrl: null },
  review: { status: 'approved', reviewer: 'fixture reviewer', reviewedAt: '2026-12-01T00:00:00Z', expiresAt: '2027-12-01T00:00:00Z', notes: 'Synthetic fixture only' },
  evidence: [{ kind: 'license', url: 'https://example.invalid/license', sha256: null }],
};
const syntheticCapability = {
  id: 'fixture-approved',
  status: 'approved',
  runtimeEnabled: true,
  licenseManifestProviderId: 'fixture-approved',
  languages: ['id'],
  voices: { allowedVoiceIds: ['fixture-voice'] },
  audio: { mimeType: 'audio/wav', channels: 1, bitDepth: 16, sampleRateHz: 24000 },
  controls: { paceRate: 'unsupported', expressionStyle: ['neutral'] },
};
const now = '2026-12-01T00:00:00Z';
const request = {
  language: 'id' as const,
  voiceId: 'fixture-voice',
  monetizedJob: true,
  expressionStyle: 'neutral',
  output: { mimeType: 'audio/wav', channels: 1, bitDepth: 16, sampleRateHz: 24000 },
};

function candidate(id: string, manifest: Record<string, any>, capability: Record<string, any>): AinunTtsRouteCandidate {
  return {
    ...base,
    id,
    licenseManifest: manifest,
    providerCapability: capability,
  } as AinunTtsRouteCandidate;
}

const positive = routeAinunTtsTask({
  candidates: [candidate('fixture-approved', syntheticManifest, syntheticCapability)],
  request,
  now,
});
assert.deepEqual(positive.selected.map((item) => item.id), ['fixture-approved'], 'fully evidenced, approved and runtime-ready fixture is selectable');
assert.equal(positive.evaluations[0]?.decision, 'ALLOW');

for (const providerId of ['laras', 'qwen3-sunda']) {
  const manifest = manifests.records.find((item: Record<string, any>) => item.providerId === providerId);
  const capability = capabilityById.get(providerId) as Record<string, any> | undefined;
  assert.ok(manifest && capability, `real manifest and capability fixture exist for ${providerId}`);
  const result = routeAinunTtsTask({
    candidates: [candidate(providerId, manifest, capability!)],
    request: {
      ...request,
      language: manifest.language,
      voiceId: manifest.voiceId,
    },
    now,
  });
  assert.equal(result.selected.length, 0, `${providerId} must not be selected for monetized jobs`);
  assert.notEqual(result.evaluations[0]?.decision, 'ALLOW');
  assert.equal(result.evaluations[0]?.runtimeReady, false);
}
const larasManifest = manifests.records.find((item: Record<string, any>) => item.providerId === 'laras');
const larasCapability = capabilityById.get('laras') as Record<string, any>;
const larasResult = routeAinunTtsTask({
  candidates: [candidate('laras', larasManifest, larasCapability)],
  request: { ...request, voiceId: larasManifest.voiceId },
  now,
});
assert.equal(larasResult.evaluations[0]?.decision, 'REVIEW_REQUIRED');

const qwenManifest = manifests.records.find((item: Record<string, any>) => item.providerId === 'qwen3-sunda');
const qwenCapability = capabilityById.get('qwen3-sunda') as Record<string, any>;
const qwenResult = routeAinunTtsTask({
  candidates: [candidate('qwen3-sunda', qwenManifest, qwenCapability)],
  request: { ...request, language: 'su', voiceId: qwenManifest.voiceId },
  now,
});
assert.equal(qwenResult.evaluations[0]?.decision, 'REVIEW_REQUIRED');

const piperNews = manifests.records.find((item: Record<string, any>) => item.modelId === 'id_ID-news_tts-medium');
const piperCapability = {
  id: 'piper',
  status: 'blocked',
  runtimeEnabled: false,
  licenseManifestProviderId: 'piper',
  languages: ['id'],
  voices: { allowedVoiceIds: [piperNews.voiceId] },
  audio: { mimeType: 'audio/wav', channels: 1, bitDepth: 16, sampleRateHz: 22050 },
  controls: { expressionStyle: ['neutral'] },
};
const piperResult = routeAinunTtsTask({
  candidates: [candidate('piper-news', piperNews, piperCapability)],
  request: { ...request, voiceId: piperNews.voiceId, output: { mimeType: 'audio/wav', channels: 1, bitDepth: 16, sampleRateHz: 22050 } },
  now,
});
assert.equal(piperResult.selected.length, 0, 'Piper NC-SA voice cannot route to monetized jobs');
assert.equal(piperResult.evaluations[0]?.decision, 'REVIEW_REQUIRED', 'unknown Piper News voice-license provenance remains blocked pending review');

// Direct task-router calls cannot bypass the gate with a stale licenseVerified=true flag.
const bypassAttempt: AinunProviderCandidate = {
  ...base,
  id: 'bypass-attempt',
  ttsLicenseDecision: undefined,
};
assert.equal(rankAinunProviders('speech-generation', [bypassAttempt]).length, 0, 'speech-generation defaults to fail-closed even if caller omits monetization context');
assert.equal(selectAinunProviders('speech-generation', [bypassAttempt]).length, 0, 'selection API also defaults to fail-closed');
assert.equal(rankAinunProviders('speech-generation', [bypassAttempt], undefined, { monetizedJob: true }).length, 0);
assert.equal(rankAinunProviders('speech-generation', [{ ...bypassAttempt, ttsLicenseDecision: 'REVIEW_REQUIRED' }], undefined, { monetizedJob: true }).length, 0);
assert.equal(rankAinunProviders('speech-generation', [{ ...bypassAttempt, ttsLicenseDecision: 'DENY' }], undefined, { monetizedJob: true }).length, 0);
assert.equal(rankAinunProviders('speech-generation', [{ ...bypassAttempt, ttsLicenseDecision: 'ALLOW' }], undefined, { monetizedJob: true }).length, 0, 'generic router must reject even forged ALLOW labels; only routeAinunTtsTask may rank TTS');
assert.equal(selectAinunProviders('speech-generation', [{ ...bypassAttempt, ttsLicenseDecision: 'ALLOW' }]).length, 0, 'generic selection API cannot bypass the manifest evaluator');

const noFallback = routeAinunTtsTask({
  candidates: [candidate('laras', larasManifest, larasCapability)],
  request: { ...request, voiceId: larasManifest.voiceId },
  now,
});
assert.deepEqual(noFallback.selected, [], 'no silent browser/provider fallback when license gate blocks');

console.log('AINUN TTS provider-selection integration passed: approved fixture selected; Laras/Qwen review-blocked; Piper NC-SA denied; no fallback or boolean bypass.');
