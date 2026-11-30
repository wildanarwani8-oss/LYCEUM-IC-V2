import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { evaluateAinunTtsDispatch } from '../server/ainunTtsDispatch.ts';

const manifests = JSON.parse(fs.readFileSync(new URL('../config/ainun-tts-license-manifests.json', import.meta.url), 'utf8'));
const registry = JSON.parse(fs.readFileSync(new URL('../config/ainun-tts-provider-registry.json', import.meta.url), 'utf8'));
const catalog = { manifests: manifests.records, providers: registry.providers };
const now = '2026-12-01T00:00:00.000Z';

const laras = evaluateAinunTtsDispatch({
  providerId: 'laras', language: 'id', voiceId: 'requires-approved-reference-voice',
  monetizedJob: true, paceRate: 1, expressionStyle: 'neutral',
}, catalog, now);
assert.equal(laras.allowed, false, 'Laras must remain blocked while legal review and runtime are pending');
assert.equal(laras.decision, 'REVIEW_REQUIRED');

const qwen = evaluateAinunTtsDispatch({
  providerId: 'qwen3-sunda', language: 'su', voiceId: 'sunda_speaker',
  monetizedJob: true, paceRate: 1, expressionStyle: 'neutral',
}, catalog, now);
assert.equal(qwen.allowed, false, 'Qwen Sunda must remain blocked while share-alike review and runtime are pending');
assert.equal(qwen.decision, 'REVIEW_REQUIRED');

const gemini = evaluateAinunTtsDispatch({
  providerId: 'gemini', language: 'id', voiceId: 'Kore',
  monetizedJob: true, paceRate: 1, expressionStyle: 'neutral',
}, catalog, now);
assert.equal(gemini.allowed, false, 'direct Gemini adapter has no exact approved manifest/provider registration');
assert.ok(gemini.reasonCodes.includes('registry:exact_voice_manifest_missing'));
assert.ok(gemini.reasonCodes.includes('registry:provider_capability_missing'));

const kokoro = evaluateAinunTtsDispatch({
  providerId: 'kokoro-tts', language: 'id', voiceId: 'id-local-voice',
  monetizedJob: false, paceRate: 1, expressionStyle: 'neutral',
}, catalog, now);
assert.equal(kokoro.allowed, false, 'Kokoro worker queue must not dispatch without an exact approved manifest and registry record');

const piperNews = evaluateAinunTtsDispatch({
  providerId: 'piper-tts', language: 'id', voiceId: 'id_ID-news_tts-medium',
  monetizedJob: true, paceRate: 1, expressionStyle: 'neutral',
}, catalog, now);
assert.equal(piperNews.allowed, false, 'Piper News TTS must remain blocked for monetized output');
assert.equal(piperNews.decision, 'REVIEW_REQUIRED', 'provider capability registration is absent; no implicit registry promotion');

const syntheticManifest = {
  schemaVersion: 1,
  providerId: 'fixture-approved',
  modelId: 'fixture-model@sha256:fixture',
  voiceId: 'fixture-voice',
  language: 'id',
  revisions: { model: 'sha256:model', baseModel: 'sha256:base', tokenizer: 'sha256:tokenizer' },
  licenses: { code: 'MIT', weights: 'CC-BY-4.0', tokenizer: 'MIT', referenceVoice: 'CC0' },
  dataset: { name: 'synthetic-only fixture', license: 'CC0', sourceUrl: 'https://example.invalid/dataset', provenanceStatus: 'verified', shareAlikeReview: 'not_applicable' },
  commercialUseStatus: 'approved',
  attribution: { required: false, text: null, fulfilled: false, evidenceUrl: null },
  review: { status: 'approved', reviewer: 'fixture-reviewer', reviewedAt: '2026-12-01T00:00:00.000Z', expiresAt: '2027-12-01T00:00:00.000Z', notes: 'Synthetic fixture only' },
  evidence: [{ kind: 'license', url: 'https://example.invalid/license', sha256: null }],
};
const syntheticProvider = {
  id: 'fixture-approved',
  displayName: 'Synthetic approved provider',
  status: 'approved',
  languages: ['id'],
  voices: { allowedVoiceIds: ['fixture-voice'] },
  audio: { mimeType: 'audio/wav', channels: 1, bitDepth: 16, sampleRateHz: 24000 },
  controls: { paceRate: 'unsupported', expressionStyle: ['neutral'] },
  monetizedEligible: true,
  licenseManifestProviderId: 'fixture-approved',
  runtimeEnabled: true,
};
const positive = evaluateAinunTtsDispatch({
  providerId: 'fixture-approved', language: 'id', voiceId: 'fixture-voice',
  monetizedJob: true, paceRate: 1, expressionStyle: 'neutral',
}, { manifests: [syntheticManifest], providers: [syntheticProvider] }, now);
assert.equal(positive.allowed, true, 'only fully approved synthetic provider should pass the positive control');
assert.equal(positive.decision, 'ALLOW');
assert.equal(positive.runtimeReady, true);

// Exercise the actual queue entry point with no provider runtime/service.
// Queue creation must reject unregistered Kokoro/Piper candidates before persisting.
const originalCwd = process.cwd();
const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'ainun-tts-dispatch-audit-'));
try {
  process.chdir(tempRoot);
  fs.mkdirSync(path.join(tempRoot, 'storage'), { recursive: true });
  const legacyJob = {
    id: 'legacy-queued-tts-job', kind: 'benchmark', providerId: 'kokoro-tts',
    text: 'legacy queue payload', language: 'id', voiceId: 'id-local-voice',
    paceRate: 1, expressionStyle: 'neutral', status: 'queued', assignedNodeId: null,
    createdAt: now, updatedAt: now, leaseExpiresAt: null, result: null, error: null,
  };
  fs.writeFileSync(path.join(tempRoot, 'storage', 'voice-orchestration.json'), JSON.stringify({
    nodes: [{
      id: 'fixture-node', name: 'fixture', capabilities: ['kokoro-tts'], maxConcurrency: 1,
      activeJobs: 0, lastSeenAt: now, status: 'online',
    }],
    jobs: [legacyJob],
  }));
  const orchestrator = await import('../server/voiceOrchestrator.ts');
  assert.throws(() => orchestrator.createDistributedBenchmarkJob({
    providerId: 'kokoro-tts', text: 'must not queue', language: 'id',
    voiceId: 'id-local-voice', paceRate: 1, expressionStyle: 'neutral',
  }), /AINUN TTS License Gate blocked queue creation/);

  const claimed = orchestrator.claimDistributedBenchmarkJob('fixture-node');
  assert.equal(claimed, null, 'legacy queued job must not be dispatched');
  const persisted = JSON.parse(fs.readFileSync(path.join(tempRoot, 'storage', 'voice-orchestration.json'), 'utf8'));
  assert.equal(persisted.jobs[0].status, 'failed', 'legacy unapproved queued job is terminally rejected at claim');
  assert.match(persisted.jobs[0].error, /License Gate blocked worker dispatch/);
} finally {
  process.chdir(originalCwd);
  fs.rmSync(tempRoot, { recursive: true, force: true });
}

// Static call-graph regression guards: the direct API, queue, claim and worker dispatch
// must all carry the gate before a synthesis adapter can be invoked.
const serverSource = fs.readFileSync(new URL('../server.ts', import.meta.url), 'utf8');
const narrationGateAt = serverSource.indexOf("const ttsGate = evaluateAinunTtsDispatch");
const narrationAdapterAt = serverSource.indexOf("getTtsProviderAdapter('gemini').synthesize");
assert.ok(narrationGateAt >= 0 && narrationAdapterAt > narrationGateAt, 'video narration endpoint must gate before Gemini adapter invocation');

const queueSource = fs.readFileSync(new URL('../server/voiceOrchestrator.ts', import.meta.url), 'utf8');
const queueGateAt = queueSource.indexOf('const gate = evaluateAinunTtsDispatch');
const queuePersistAt = queueSource.indexOf('state.jobs.push(job)');
assert.ok(queueGateAt >= 0 && queuePersistAt > queueGateAt, 'queue creation must gate before persistence');
const claimGateAt = queueSource.indexOf('const gate = evaluateAinunTtsDispatch', queueSource.indexOf('export function claimDistributedBenchmarkJob'));
const claimDispatchAt = queueSource.indexOf("job.status = 'running'", claimGateAt);
assert.ok(claimGateAt >= 0 && claimDispatchAt > claimGateAt, 'worker claim must re-evaluate gate before assignment');

const workerSource = fs.readFileSync(new URL('../scripts/voice-worker.ts', import.meta.url), 'utf8');
const workerGateAt = workerSource.indexOf("job.licenseGateDecision !== 'ALLOW'");
const workerSynthesisAt = workerSource.indexOf('synthesizeJob(job)');
assert.ok(workerGateAt >= 0 && workerSynthesisAt > workerGateAt, 'worker must require ALLOW before calling provider adapter');

const queueClientSource = fs.readFileSync(new URL('../scripts/queue-voice-benchmark.ts', import.meta.url), 'utf8');
assert.ok(queueClientSource.includes('/api/ainun/voice/jobs'), 'queue CLI must use the guarded server queue endpoint');
assert.ok(!queueClientSource.includes('synthesizeKokoro') && !queueClientSource.includes('synthesizePiper'), 'queue CLI must not call provider adapters directly');

console.log('AINUN TTS dispatch audit passed: direct narration, enqueue, legacy claim and worker dispatch fail closed; only a fully synthetic approved provider passes.');
