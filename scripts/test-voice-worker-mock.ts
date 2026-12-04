import assert from 'node:assert/strict';
import fs from 'node:fs';

/**
 * Offline worker-dispatch regression test.
 * Deliberately does not start an HTTP server, spawn a worker, or invoke a TTS runtime.
 */
const worker = fs.readFileSync(new URL('./voice-worker.ts', import.meta.url), 'utf8');
const orchestrator = fs.readFileSync(new URL('../server/voiceOrchestrator.ts', import.meta.url), 'utf8');
const productionOrchestrator = fs.readFileSync(new URL('../server/ainunVoice/voiceOrchestrator.ts', import.meta.url), 'utf8');
const coordinator = fs.readFileSync(new URL('../server.ts', import.meta.url), 'utf8');

const workerGate = worker.indexOf("job.licenseGateDecision !== 'ALLOW'");
const workerSynthesis = worker.indexOf('synthesizeJob(job)');
assert.ok(workerGate >= 0 && workerSynthesis > workerGate, 'worker must reject missing/non-ALLOW gate result before synthesis');

const claimStart = orchestrator.indexOf('export function claimDistributedBenchmarkJob');
const claimGate = orchestrator.indexOf('evaluateAinunTtsDispatch', claimStart);
const claimAssign = orchestrator.indexOf("job.status = 'running'", claimStart);
assert.ok(claimGate > claimStart && claimAssign > claimGate, 'coordinator must re-evaluate license before assigning a worker');

const enqueueStart = orchestrator.indexOf('export function createDistributedBenchmarkJob');
const enqueueGate = orchestrator.indexOf('evaluateAinunTtsDispatch', enqueueStart);
const enqueuePersist = orchestrator.indexOf('state.jobs.push(job)', enqueueStart);
assert.ok(enqueueGate > enqueueStart && enqueuePersist > enqueueGate, 'coordinator must gate before queue persistence');

const narrationRouteStart = coordinator.indexOf("app.post('/api/projects/:id/segments/:segId/tts'");
const narrationRouteQueue = coordinator.indexOf('synthesizeSegmentAndWait', narrationRouteStart);
assert.ok(narrationRouteStart >= 0 && narrationRouteQueue > narrationRouteStart,
  'video narration route must delegate to the guarded voice orchestrator');

const dispatchStart = productionOrchestrator.indexOf('export async function dispatchVoiceJob');
const narrationGate = productionOrchestrator.indexOf('assertAinunTtsDispatchAllowed', dispatchStart);
const providerGuard = productionOrchestrator.indexOf('assertProviderCallable', dispatchStart);
const narrationEnqueue = productionOrchestrator.indexOf('enqueueVoiceJob', dispatchStart);
assert.ok(
  dispatchStart >= 0 && narrationGate > dispatchStart
    && providerGuard > narrationGate && narrationEnqueue > providerGuard,
  'production narration dispatch must enforce the license gate and provider guard before queue persistence',
);

console.log('Offline voice worker guard tests passed: distributed and production narration dispatch are license-gated before queueing; no service, worker process, provider call or audio synthesis was started.');
