import assert from 'node:assert/strict';
import fs from 'node:fs';

/**
 * Offline worker-dispatch regression test.
 * Deliberately does not start an HTTP server, spawn a worker, or invoke a TTS runtime.
 */
const worker = fs.readFileSync(new URL('./voice-worker.ts', import.meta.url), 'utf8');
const orchestrator = fs.readFileSync(new URL('../server/voiceOrchestrator.ts', import.meta.url), 'utf8');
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

const narrationGate = coordinator.indexOf('const ttsGate = evaluateAinunTtsDispatch');
const narrationQueue = coordinator.indexOf('synthesizeSegmentAndWait', narrationGate);
assert.ok(narrationGate >= 0 && narrationQueue > narrationGate, 'video narration route must gate before entering the worker-backed synthesis queue');

console.log('Offline voice worker guard tests passed: no service, worker process, provider call or audio synthesis was started.');
