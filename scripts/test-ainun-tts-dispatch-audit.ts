import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { evaluateAinunTtsDispatch } from '../server/ainunTtsDispatch.ts';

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
assert.equal(laras.decision, 'REVIEW_REQUIRED');
const qwen = evaluateAinunTtsDispatch({ providerId: 'qwen3-sunda', language: 'su', voiceId: 'sunda_speaker', monetizedJob: true, paceRate: 1, expressionStyle: 'neutral' }, catalog, now);
assert.equal(qwen.decision, 'REVIEW_REQUIRED');
const gemini = evaluateAinunTtsDispatch({ providerId: 'gemini', language: 'id', voiceId: 'Kore', monetizedJob: true }, catalog, now);
assert.ok(gemini.reasonCodes.includes('registry:exact_voice_manifest_missing'));
assert.ok(gemini.reasonCodes.includes('registry:provider_capability_missing'));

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

const originalCwd = process.cwd();
const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'ainun-tts-dispatch-audit-'));
try {
  process.chdir(tempRoot);
  fs.mkdirSync(path.join(tempRoot, 'storage'), { recursive: true });
  fs.writeFileSync(path.join(tempRoot, 'storage', 'voice-orchestration.json'), JSON.stringify({
    nodes: [{ id: 'fixture-node', name: 'fixture', capabilities: ['kokoro-tts'], maxConcurrency: 1, activeJobs: 0, lastSeenAt: now, status: 'online' }],
    jobs: [{
      id: 'legacy-queued-tts-job', kind: 'benchmark', providerId: 'kokoro-tts',
      text: 'legacy queue payload', language: 'id', voiceId: 'id-local-voice',
      paceRate: 1, expressionStyle: 'neutral', status: 'queued', assignedNodeId: null,
      createdAt: now, updatedAt: now, leaseExpiresAt: null, result: null, error: null,
    }],
  }));
  const orchestrator = await import('../server/voiceOrchestrator.ts');
  assert.throws(() => orchestrator.createDistributedBenchmarkJob({
    providerId: 'kokoro-tts', text: 'must not queue', language: 'id', voiceId: 'id-local-voice',
    paceRate: 1, expressionStyle: 'neutral',
  }), /AINUN TTS License Gate blocked queue creation/);
  assert.equal(orchestrator.claimDistributedBenchmarkJob('fixture-node'), null);
  const persisted = JSON.parse(fs.readFileSync(path.join(tempRoot, 'storage', 'voice-orchestration.json'), 'utf8'));
  assert.equal(persisted.jobs[0].status, 'failed', 'legacy unapproved job is rejected at claim');
  assert.match(persisted.jobs[0].error, /License Gate blocked worker dispatch/);
} finally {
  process.chdir(originalCwd);
  fs.rmSync(tempRoot, { recursive: true, force: true });
}

const serverSource = fs.readFileSync(new URL('../server.ts', import.meta.url), 'utf8');
const narrationGateAt = serverSource.indexOf('const ttsGate = evaluateAinunTtsDispatch');
const narrationAdapterAt = serverSource.indexOf("getTtsProviderAdapter('gemini').synthesize");
assert.ok(narrationGateAt >= 0 && narrationAdapterAt > narrationGateAt, 'video narration route gates before Gemini adapter');

const queueSource = fs.readFileSync(new URL('../server/voiceOrchestrator.ts', import.meta.url), 'utf8');
const queueGateAt = queueSource.indexOf('const gate = evaluateAinunTtsDispatch');
const queuePersistAt = queueSource.indexOf('state.jobs.push(job)');
assert.ok(queueGateAt >= 0 && queuePersistAt > queueGateAt, 'queue creation gates before persistence');
const claimGateAt = queueSource.indexOf('const gate = evaluateAinunTtsDispatch', queueSource.indexOf('export function claimDistributedBenchmarkJob'));
const claimDispatchAt = queueSource.indexOf("job.status = 'running'", claimGateAt);
assert.ok(claimGateAt >= 0 && claimDispatchAt > claimGateAt, 'claim re-evaluates gate before assigning worker');

const workerSource = fs.readFileSync(new URL('../scripts/voice-worker.ts', import.meta.url), 'utf8');
const workerGateAt = workerSource.indexOf("job.licenseGateDecision !== 'ALLOW'");
const workerSynthesisAt = workerSource.indexOf('synthesizeJob(job)');
assert.ok(workerGateAt >= 0 && workerSynthesisAt > workerGateAt, 'worker requires ALLOW before provider adapter invocation');

const queueClientSource = fs.readFileSync(new URL('../scripts/queue-voice-benchmark.ts', import.meta.url), 'utf8');
assert.ok(queueClientSource.includes('/api/ainun/voice/jobs'));
assert.ok(!queueClientSource.includes('synthesizeKokoro') && !queueClientSource.includes('synthesizePiper'));
console.log('AINUN TTS dispatch audit passed: direct narration, enqueue, legacy claim and worker dispatch fail closed; synthetic ALLOW control passes.');
