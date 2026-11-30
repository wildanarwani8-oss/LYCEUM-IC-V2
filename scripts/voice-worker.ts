import os from 'node:os';

const coordinatorUrl = (process.env.AINUN_VOICE_NODE_URL ?? '').replace(/\/$/, '');
const token = process.env.AINUN_VOICE_NODE_TOKEN ?? '';
const nodeId = (process.env.AINUN_VOICE_NODE_ID ?? os.hostname()).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
const nodeName = process.env.AINUN_VOICE_NODE_NAME ?? os.hostname();
const runtimeUrl = (process.env.AINUN_LOCAL_TTS_URL ?? '').replace(/\/$/, '');
const capabilities = (process.env.AINUN_VOICE_CAPABILITIES ?? '')
  .split(',')
  .map((item) => item.trim())
  .filter(Boolean);
const maxConcurrency = Math.min(4, Math.max(1, Math.floor(Number(process.env.AINUN_VOICE_MAX_CONCURRENCY) || 1)));
const pollMs = Math.max(2_000, Number(process.env.AINUN_VOICE_POLL_MS) || 5_000);
const heartbeatMs = Math.max(10_000, Number(process.env.AINUN_VOICE_HEARTBEAT_MS) || 30_000);

if (!coordinatorUrl) throw new Error('AINUN_VOICE_NODE_URL wajib diisi.');
const coordinator = new URL(coordinatorUrl);
if (coordinator.protocol !== 'https:' && !['localhost', '127.0.0.1', '[::1]'].includes(coordinator.hostname)) {
  throw new Error('AINUN_VOICE_NODE_URL wajib HTTPS di luar loopback lokal.');
}
if (token.length < 32) throw new Error('AINUN_VOICE_NODE_TOKEN wajib minimal 32 karakter.');
if (!runtimeUrl) throw new Error('AINUN_LOCAL_TTS_URL wajib menunjuk local inference service.');
const runtime = new URL(runtimeUrl);
if (runtime.protocol !== 'https:' && !['localhost', '127.0.0.1', '[::1]'].includes(runtime.hostname)) {
  throw new Error('AINUN_LOCAL_TTS_URL wajib HTTPS kecuali inference service loopback lokal.');
}
if (capabilities.length === 0) throw new Error('AINUN_VOICE_CAPABILITIES wajib memuat provider ID yang benar-benar tersedia pada node ini.');

const headers = { 'content-type': 'application/json', 'x-ainun-node-token': token };
let stopping = false;
let lastHeartbeat = 0;

async function request<T>(url: string, body?: unknown): Promise<T> {
  const response = await fetch(url, {
    method: body === undefined ? 'GET' : 'POST',
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(60_000),
  });
  const payload = await response.json().catch(() => ({})) as T & { error?: string };
  if (!response.ok) throw new Error(payload.error ?? `HTTP ${response.status}`);
  return payload;
}

async function heartbeat(): Promise<void> {
  await request(`${coordinatorUrl}/api/ainun/voice/nodes/heartbeat`, {
    id: nodeId, name: nodeName, capabilities, maxConcurrency,
  });
  lastHeartbeat = Date.now();
}

async function executeOneJob(): Promise<boolean> {
  const claimed = await request<{ job: null | {
    id: string; providerId: string; text: string; language: string;
  } }>(`${coordinatorUrl}/api/ainun/voice/jobs/claim`, { nodeId });
  if (!claimed.job) return false;

  const job = claimed.job;
  const leaseTimer = setInterval(() => {
    void request(`${coordinatorUrl}/api/ainun/voice/jobs/${encodeURIComponent(job.id)}/renew`, { nodeId })
      .catch((error) => console.error('[voice-worker] lease renewal failed:', error instanceof Error ? error.message : error));
  }, 60_000);
  try {
    // The local inference service is an explicit boundary: this agent never downloads model weights
    // or runs arbitrary shell commands. It only calls the configured local service.
    const synthResponse = await fetch(`${runtimeUrl}/synthesize`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        providerId: job.providerId,
        text: job.text,
        language: job.language,
        format: 'wav',
      }),
      signal: AbortSignal.timeout(10 * 60_000),
    });
    if (!synthResponse.ok) throw new Error(`Local TTS runtime returned HTTP ${synthResponse.status}`);
    const sample = await synthResponse.json() as {
      audioBase64?: string; format?: string; sampleRate?: number; channels?: number;
      durationSec?: number; voiceId?: string; modelVersion?: string;
    };
    if (sample.format !== 'wav' || !sample.audioBase64) {
      throw new Error('Local runtime must return audioBase64 and format="wav".');
    }
    const completed = await request<{ job: unknown }>(
      `${coordinatorUrl}/api/ainun/voice/jobs/${encodeURIComponent(job.id)}/complete`,
      {
        nodeId,
        status: 'completed',
        result: {
          audioBase64: sample.audioBase64,
          format: sample.format,
          sampleRate: sample.sampleRate,
          channels: sample.channels,
          durationSec: sample.durationSec,
          voiceId: sample.voiceId,
          modelVersion: sample.modelVersion,
        },
      },
    );
    console.info(`[voice-worker] completed ${job.id} via ${job.providerId}`, completed.job);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown worker error';
    try {
      await request(`${coordinatorUrl}/api/ainun/voice/jobs/${encodeURIComponent(job.id)}/complete`, {
        nodeId, status: 'failed', error: message.slice(0, 900),
      });
    } catch (reportError) {
      console.error('[voice-worker] could not report job failure:', reportError);
    }
    console.error(`[voice-worker] job ${job.id} failed:`, message);
  } finally {
    clearInterval(leaseTimer);
  }
  return true;
}

async function wait(ms: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function heartbeatLoop(): Promise<void> {
  while (!stopping) {
    try { await heartbeat(); }
    catch (error) {
      console.error('[voice-worker] heartbeat failed:', error instanceof Error ? error.message : error);
    }
    await wait(heartbeatMs);
  }
}

async function jobLoop(workerIndex: number): Promise<void> {
  while (!stopping) {
    try { await executeOneJob(); }
    catch (error) {
      console.error(`[voice-worker:${workerIndex}] loop error:`, error instanceof Error ? error.message : error);
    }
    await wait(pollMs);
  }
}

async function main(): Promise<void> {
  console.info('[voice-worker] starting', {
    nodeId, nodeName, capabilities, maxConcurrency, coordinatorUrl, runtimeUrl,
  });
  await heartbeat();
  await Promise.all([
    heartbeatLoop(),
    ...Array.from({ length: maxConcurrency }, (_, index) => jobLoop(index + 1)),
  ]);
}

process.on('SIGINT', () => { stopping = true; });
process.on('SIGTERM', () => { stopping = true; });
main().catch((error) => {
  console.error('[voice-worker] fatal:', error);
  process.exitCode = 1;
});
