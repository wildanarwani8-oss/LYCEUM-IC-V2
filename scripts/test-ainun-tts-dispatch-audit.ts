import assert from 'node:assert/strict';
import fs from 'node:fs';
import { evaluateAinunTtsDispatch } from '../server/ainunTtsDispatch.ts';
import { rankAinunProviders, selectAinunProviders, type AinunProviderCandidate } from '../src/ai/ainunOrchestration.ts';

const manifests = JSON.parse(fs.readFileSync(new URL('../config/ainun-tts-license-manifests.json', import.meta.url), 'utf8'));
const registry = JSON.parse(fs.readFileSync(new URL('../config/ainun-tts-provider-registry.json', import.meta.url), 'utf8'));
const catalog = { manifests: manifests.records, providers: registry.providers };
const now = '2026-12-01T00:00:00.000Z';

for (const [providerId, language, voiceId] of [
  ['laras', 'id', 'requires-approved-reference-voice'],
  ['qwen3-sunda', 'su', 'sunda_speaker'],
  ['gemini', 'id', 'Kore'],
  ['kokoro-tts', 'id', 'id-local-voice'],
  ['piper-tts', 'id', 'id_ID-news_tts-medium'],
] as const) {
  const result = evaluateAinunTtsDispatch({ providerId, language, voiceId, monetizedJob: true, paceRate: 1, expressionStyle: 'neutral' }, catalog, now);
  assert.equal(result.allowed, false, `${providerId} must not bypass missing, pending or blocked license evidence/runtime`);
}
const laras = evaluateAinunTtsDispatch({ providerId: 'laras', language: 'id', voiceId: 'requires-approved-reference-voice', monetizedJob: true, paceRate: 1, expressionStyle: 'neutral' }, catalog, now);
assert.equal(laras.decision, 'DENY', 'explicit monetization-disabled registry flag denies monetized jobs');
const qwen = evaluateAinunTtsDispatch({ providerId: 'qwen3-sunda', language: 'su', voiceId: 'sunda_speaker', monetizedJob: true, paceRate: 1, expressionStyle: 'neutral' }, catalog, now);
assert.equal(qwen.decision, 'DENY', 'explicit monetization-disabled registry flag denies monetized jobs');
const gemini = evaluateAinunTtsDispatch({ providerId: 'gemini', language: 'id', voiceId: 'Kore', monetizedJob: true }, catalog, now);
assert.ok(gemini.reasonCodes.includes('registry:exact_voice_manifest_missing'));
assert.ok(!gemini.allowed, 'Gemini remains blocked without an exact selected voice manifest');

const syntheticManifest = {
  schemaVersion: 1, providerId: 'fixture-approved', modelId: 'fixture-model@sha256:fixture',
  voiceId: 'fixture-voice', language: 'id',
  revisions: { model: 'sha256:model', baseModel: 'sha256:base', tokenizer: 'sha256:tokenizer' },
  licenses: { code: 'MIT', weights: 'CC-BY-4.0', tokenizer: 'MIT', referenceVoice: 'CC0' },
  dataset: { name: 'synthetic-only fixture', license: 'CC0', sourceUrl: 'https://example.invalid/dataset', provenanceStatus: 'verified', shareAlikeReview: 'not_applicable' },
  commercialUseStatus: 'approved',
  attribution: { required: false, text: null, fulfilled: false, evidenceUrl: null },
  review: { status: 'approved', reviewer: 'fixture-reviewer', reviewedAt: now, expiresAt: '2027-12-01T00:00:00.000Z', notes: 'Synthetic fixture only' },
  evidence: [{ kind: 'license', url: 'https://example.invalid/license', sha256: null }],
};
const syntheticProvider = {
  id: 'fixture-approved', displayName: 'Synthetic approved provider', status: 'approved',
  languages: ['id'], voices: { allowedVoiceIds: ['fixture-voice'] },
  audio: { mimeType: 'audio/wav', channels: 1, bitDepth: 16, sampleRateHz: 24000 },
  controls: { paceRate: 'unsupported', expressionStyle: ['neutral'] },
  monetizedEligible: true, licenseManifestProviderId: 'fixture-approved', runtimeEnabled: true,
};
const positive = evaluateAinunTtsDispatch(
  { providerId: 'fixture-approved', language: 'id', voiceId: 'fixture-voice', monetizedJob: true, paceRate: 1, expressionStyle: 'neutral' },
  { manifests: [syntheticManifest], providers: [syntheticProvider] }, now,
);
assert.equal(positive.allowed, true, 'only synthetic fully approved provider should pass');
assert.equal(positive.decision, 'ALLOW');
const forgedCandidate: AinunProviderCandidate = {
  id: 'forged', name: 'forged ALLOW flag', capabilities: ['speech-generation'], availability: 'ready',
  costClass: 'self-host-compute', qualityScore: 1, latencyMs: 1, requiresCredential: false,
  licenseVerified: true, privacyReviewed: true, ttsLicenseDecision: 'ALLOW',
};
assert.equal(rankAinunProviders('speech-generation', [forgedCandidate]).length, 0, 'generic ranker must not trust forged ALLOW');
assert.equal(selectAinunProviders('speech-generation', [forgedCandidate]).length, 0, 'generic selector must not expose TTS selection');

const orchestrationSource = fs.readFileSync(new URL('../src/ai/ainunOrchestration.ts', import.meta.url), 'utf8');
assert.ok(orchestrationSource.includes("if (task === 'speech-generation') return [];"), 'generic router must hard-reject TTS');
assert.ok(orchestrationSource.includes("rankEligibleProviders(\n    'speech-generation'"), 'only the gated route may call the private TTS ranking function');
const serverSource = fs.readFileSync(new URL('../server.ts', import.meta.url), 'utf8');
const narrationRouteAt = serverSource.indexOf("app.post('/api/projects/:id/segments/:segId/tts'");
const narrationDispatchAt = serverSource.indexOf('synthesizeSegmentAndWait', narrationRouteAt);
assert.ok(narrationRouteAt >= 0 && narrationDispatchAt > narrationRouteAt,
  'video narration route must delegate to the worker-backed synthesis orchestrator');
const projectVoiceOrchestrator = fs.readFileSync(new URL('../server/ainunVoice/voiceOrchestrator.ts', import.meta.url), 'utf8');
const projectDispatchGateAt = projectVoiceOrchestrator.indexOf('assertAinunTtsDispatchAllowed({');
const projectDispatchQueueAt = projectVoiceOrchestrator.indexOf('enqueueVoiceJob(', projectDispatchGateAt);
assert.ok(projectDispatchGateAt >= 0 && projectDispatchQueueAt > projectDispatchGateAt,
  'narration dispatch implementation must execute the canonical License Gate before queue persistence');
const directDispatchAt = projectVoiceOrchestrator.indexOf('export async function dispatchVoiceJob');
const directDispatchGateAt = projectVoiceOrchestrator.indexOf('assertAinunTtsDispatchAllowed({', directDispatchAt);
const directDispatchEnqueueAt = projectVoiceOrchestrator.indexOf('enqueueVoiceJob(', directDispatchAt);
assert.ok(directDispatchAt >= 0 && directDispatchGateAt > directDispatchAt && directDispatchEnqueueAt > directDispatchGateAt,
  'direct narration dispatch must keep License Gate before enqueue');

const queueSource = fs.readFileSync(new URL('../server/voiceOrchestrator.ts', import.meta.url), 'utf8');
const queueGateAt = queueSource.indexOf('const gate = evaluateAinunTtsDispatch');
const queuePersistAt = queueSource.indexOf('state.jobs.push(job)');
assert.ok(queueGateAt >= 0 && queuePersistAt > queueGateAt, 'queue creation gates before persistence');
const claimFunctionAt = queueSource.indexOf('export function claimDistributedBenchmarkJob(nodeIdInput: string)');
const claimGateAt = queueSource.indexOf('const gate = evaluateAinunTtsDispatch({', claimFunctionAt);
const claimDispatchAt = queueSource.indexOf("job.status = 'running'", claimGateAt);
const injectableGateParameterAt = queueSource.indexOf('gateEvaluator', claimFunctionAt);
assert.ok(claimFunctionAt >= 0 && claimGateAt > claimFunctionAt && claimDispatchAt > claimGateAt,
  'worker claim must execute the canonical License Gate before assigning a job');
assert.equal(injectableGateParameterAt, -1, 'production worker claim must not expose a caller-replaceable License Gate evaluator');

const workerSource = fs.readFileSync(new URL('../scripts/voice-worker.ts', import.meta.url), 'utf8');
const workerGateAt = workerSource.indexOf("job.licenseGateDecision !== 'ALLOW'");
const workerSynthesisAt = workerSource.indexOf('synthesizeJob(job)');
assert.ok(workerGateAt >= 0 && workerSynthesisAt > workerGateAt, 'worker requires ALLOW before provider adapter invocation');

const legacyWorkerSource = fs.readFileSync(new URL('../server/ainunVoice/voiceWorker.ts', import.meta.url), 'utf8');
const legacyWorkerGateAt = legacyWorkerSource.indexOf('assertAinunTtsDispatchAllowed({');
const legacyWorkerSynthesisAt = legacyWorkerSource.indexOf('generateGeminiTtsNarration', legacyWorkerGateAt);
assert.ok(legacyWorkerGateAt >= 0 && legacyWorkerSynthesisAt > legacyWorkerGateAt, 'legacy worker re-evaluates License Gate before Gemini synthesis');

const benchmarkSource = fs.readFileSync(new URL('../server/ainunVoice/voiceBenchmark.ts', import.meta.url), 'utf8');
const benchmarkGateAt = benchmarkSource.indexOf('assertAinunTtsDispatchAllowed({');
const benchmarkSynthesisAt = benchmarkSource.indexOf('generateGeminiTtsNarration', benchmarkGateAt);
assert.ok(benchmarkGateAt >= 0 && benchmarkSynthesisAt > benchmarkGateAt, 'live benchmark gates before Gemini synthesis');

const queueClientSource = fs.readFileSync(new URL('../scripts/queue-voice-benchmark.ts', import.meta.url), 'utf8');
assert.ok(queueClientSource.includes('/api/ainun/voice/jobs'));
assert.ok(queueClientSource.includes('const voiceId = process.argv[3]'), 'queue CLI requires an explicit voice ID');
assert.ok(queueClientSource.includes('const language = process.argv[4]'), 'queue CLI requires an explicit language');
assert.ok(!queueClientSource.includes('synthesizeKokoro') && !queueClientSource.includes('synthesizePiper'));

const legacyOrchestrator = fs.readFileSync(new URL('../server/ainunVoice/voiceOrchestrator.ts', import.meta.url), 'utf8');
const legacyGateAt = legacyOrchestrator.indexOf('assertAinunTtsDispatchAllowed({');
const legacyEnqueueAt = legacyOrchestrator.indexOf('enqueueVoiceJob(');
assert.ok(legacyGateAt >= 0 && legacyEnqueueAt > legacyGateAt, 'legacy project voice jobs gate before enqueue');

const trioRouteAt = serverSource.indexOf("app.post('/api/projects/:id/segments/:segId/trio/turns/:turnId/tts'");
const trioGateAt = serverSource.indexOf('assertAinunTtsDispatchAllowed({', trioRouteAt);
const trioProviderAt = serverSource.indexOf('generateGeminiTtsNarration', trioRouteAt);
assert.ok(trioRouteAt >= 0 && trioGateAt > trioRouteAt && trioProviderAt > trioGateAt, 'Trio TTS gates before Gemini adapter invocation');

const projectAccessAt = serverSource.indexOf("app.use('/api/projects/:id', requireProjectAccess)");
const assetRouteAt = serverSource.indexOf("app.post('/api/projects/:id/3d-assets'");
assert.ok(projectAccessAt >= 0 && assetRouteAt > projectAccessAt, '3D asset intake is mounted after project access middleware');
assert.ok(serverSource.includes('decodeAinun3DDataUrl('), '3D upload route must use bounded signature-validated intake decoding');
console.log('AINUN TTS dispatch audit passed: all narration and Trio paths gate before synthesis; project 3D asset routes follow project access middleware.');
