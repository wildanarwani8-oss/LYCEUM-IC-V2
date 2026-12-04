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
assert.ok(worker.includes('leaseToken: job.leaseToken'), 'worker must return its claim fencing token on completion');
assert.ok(worker.includes('{ leaseToken: job.leaseToken }'), 'worker must renew with the exact fencing token');
const queueCli = fs.readFileSync(new URL('./queue-voice-benchmark.ts', import.meta.url), 'utf8');
assert.ok(queueCli.includes('AINUN_ADMIN_SESSION_TOKEN'), 'CLI enqueue must use an explicit admin session credential');
assert.ok(queueCli.includes('cookie: `lyceum_session=${adminSession}`'), 'CLI enqueue must authenticate as an admin session');
assert.ok(!queueCli.includes('x-ainun-node-token'), 'worker credentials must never be used for admin enqueue');
assert.ok(workerGate >= 0 && workerSynthesis > workerGate, 'worker must reject missing/non-ALLOW gate result before synthesis');

const claimStart = orchestrator.indexOf('export function claimDistributedBenchmarkJob');
const claimGate = orchestrator.indexOf('evaluateAinunTtsDispatch', claimStart);
const claimAssign = orchestrator.indexOf("job.status = 'running'", claimStart);
assert.ok(claimGate > claimStart && claimAssign > claimGate, 'coordinator must re-evaluate license before assigning a worker');

const enqueueStart = orchestrator.indexOf('export function createDistributedBenchmarkJob');
const enqueueGate = orchestrator.indexOf('evaluateAinunTtsDispatch', enqueueStart);
const enqueuePersist = orchestrator.indexOf('state.jobs.push(job)', enqueueStart);
assert.ok(enqueueGate > enqueueStart && enqueuePersist > enqueueGate, 'coordinator must gate before queue persistence');

const narrationQueue = coordinator.indexOf('synthesizeSegmentAndWait');
assert.ok(narrationQueue >= 0, 'video narration route must delegate to the worker-backed synthesis orchestrator');
const legacyOrchestrator = fs.readFileSync(new URL('../server/ainunVoice/voiceOrchestrator.ts', import.meta.url), 'utf8');
const legacyGate = legacyOrchestrator.indexOf('assertAinunTtsDispatchAllowed({');
const legacyEnqueue = legacyOrchestrator.indexOf('enqueueVoiceJob(', legacyGate);
assert.ok(legacyGate >= 0 && legacyEnqueue > legacyGate, 'delegated narration orchestrator must gate before queueing');

console.log('Offline voice worker guard tests passed: no service, worker process, provider call or audio synthesis was started.');
