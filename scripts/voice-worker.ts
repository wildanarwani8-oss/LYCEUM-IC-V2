import { synthesizeKokoro, synthesizePiper } from './native-local-tts-adapters.ts';

const coordinatorUrl = (process.env.AINUN_VOICE_NODE_URL ?? '').replace(/\/$/, '');
const token = process.env.AINUN_VOICE_NODE_TOKEN ?? '';
const runtimeUrl = (process.env.AINUN_LOCAL_TTS_URL ?? '').replace(/\/$/, '');
const kokoroUrl = (process.env.AINUN_KOKORO_URL ?? '').replace(/\/$/, '');
const piperUrl = (process.env.AINUN_PIPER_URL ?? '').replace(/\/$/, '');
const localTtsProtocol = process.env.AINUN_LOCAL_TTS_PROTOCOL ?? '';
const pollMs = Math.max(2_000, Number(process.env.AINUN_VOICE_POLL_MS) || 5_000);
const heartbeatMs = Math.max(10_000, Number(process.env.AINUN_VOICE_HEARTBEAT_MS) || 30_000);

if (!coordinatorUrl) throw new Error('AINUN_VOICE_NODE_URL wajib diisi.');
const coordinator = new URL(coordinatorUrl);
if (coordinator.protocol !== 'https:' && !['localhost', '127.0.0.1', '[::1]'].includes(coordinator.hostname)) {
  throw new Error('AINUN_VOICE_NODE_URL wajib HTTPS di luar loopback lokal.');
}
if (token.length < 32) throw new Error('AINUN_VOICE_NODE_TOKEN wajib minimal 32 karakter.');
if (!runtimeUrl && !kokoroUrl && !piperUrl) {
  throw new Error('Set AINUN_KOKORO_URL, AINUN_PIPER_URL, atau AINUN_LOCAL_TTS_URL untuk bridge fixture yang eksplisit.');
}
if (runtimeUrl) {
  const runtime = new URL(runtimeUrl);
  if (runtime.protocol !== 'https:' && !['localhost', '127.0.0.1', '[::1]'].includes(runtime.hostname)) {
    throw new Error('AINUN_LOCAL_TTS_URL wajib HTTPS kecuali inference service loopback lokal.');
  }
  if (localTtsProtocol !== 'project-json-v1') {
    throw new Error('AINUN_LOCAL_TTS_URL hanya boleh digunakan dengan AINUN_LOCAL_TTS_PROTOCOL=project-json-v1.');
  }
}

const headers = { 'content-type': 'application/json', 'x-ainun-node-token': token };
let stopping = false;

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

async function heartbeat(): Promise<{ id: string; name: string; maxConcurrency: number; capabilities: string[] }> {
  const result = await request<{ node: { id: string; name: string; maxConcurrency: number; capabilities: string[] } }>(
    `${coordinatorUrl}/api/ainun/voice/nodes/heartbeat`, {},
  );
  return result.node;
}

type SynthesizedSample = {
  audioBase64: string;
  format: 'wav';
  sampleRate?: number;
  channels?: number;
  durationSec?: number;
  voiceId?: string;
  modelVersion?: string;
};

async function synthesizeJob(job: {
  providerId: string; text: string; language: string;
  voiceId: string | null; paceRate: number; expressionStyle: string;
}): Promise<SynthesizedSample> {
  const nativeJob = {
    text: job.text, language: job.language, voiceId: job.voiceId,
    paceRate: job.paceRate, expressionStyle: job.expressionStyle,
  };
  if (job.providerId === 'kokoro-tts' && kokoroUrl) {
    const sample = await synthesizeKokoro(kokoroUrl, nativeJob, fetch, process.env.AINUN_KOKORO_API_KEY);
    return {
      audioBase64: sample.audio.toString('base64'), format: 'wav',
      sampleRate: sample.sampleRate, channels: sample.channels,
      durationSec: sample.durationSec, voiceId: sample.voiceId, modelVersion: 'kokoro-native-http',
    };
  }
  if (job.providerId === 'piper-tts' && piperUrl) {
    const sample = await synthesizePiper(piperUrl, nativeJob);
    return {
      audioBase64: sample.audio.toString('base64'), format: 'wav',
      sampleRate: sample.sampleRate, channels: sample.channels,
      durationSec: sample.durationSec, voiceId: sample.voiceId, modelVersion: 'piper-native-http',
    };
  }
  if (runtimeUrl && localTtsProtocol === 'project-json-v1') {
    const synthResponse = await fetch(`${runtimeUrl}/synthesize`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        providerId: job.providerId, ...nativeJob, format: 'wav',
      }),
      signal: AbortSignal.timeout(10 * 60_000),
    });
    if (!synthResponse.ok) throw new Error(`Project local TTS bridge returned HTTP ${synthResponse.status}`);
    const sample = await synthResponse.json() as SynthesizedSample;
    if (sample.format !== 'wav' || !sample.audioBase64) {
      throw new Error('Project local TTS bridge must return audioBase64 and format="wav".');
    }
    return sample;
  }
  throw new Error(`No explicitly configured local runtime for provider "${job.providerId}".`);
}

async function executeOneJob(): Promise<boolean> {
  const claimed = await request<{ job: null | {
    id: string; providerId: string; text: string; language: string;
    voiceId: string | null; paceRate: number; expressionStyle: string;
    licenseGateDecision?: 'ALLOW' | 'DENY' | 'REVIEW_REQUIRED'; leaseToken: string; leaseEpoch: number;
  }  }>(`${coordinatorUrl}/api/ainun/voice/jobs/claim`, {});
  if (!claimed.job) return false;

  const job = claimed.job;
  if (job.licenseGateDecision !== 'ALLOW') {
    // Defense in depth: never invoke a TTS adapter for legacy, unverified,
    // or tampered queue payloads even if a coordinator endpoint regresses.
    try {
      await request(`${coordinatorUrl}/api/ainun/voice/jobs/${encodeURIComponent(job.id)}/complete`, {
        status: 'failed', leaseToken: job.leaseToken, error: 'AINUN TTS License Gate decision missing or not ALLOW.',
      });
    } catch (error) {
      console.error('[voice-worker] could not report License Gate rejection:', error);
    }
    return true;
  }
  const leaseTimer = setInterval(() => {
    void request(`${coordinatorUrl}/api/ainun/voice/jobs/${encodeURIComponent(job.id)}/renew`, { leaseToken: job.leaseToken })
      .catch((error) => console.error('[voice-worker] lease renewal failed:', error instanceof Error ? error.message : error));
  }, 60_000);
  try {
    // Native provider adapters only call explicitly configured HTTP endpoints. No model is downloaded
    // and no local runtime is launched by this worker.
    const sample = await synthesizeJob(job);
    const completed = await request<{ job: unknown }>(
      `${coordinatorUrl}/api/ainun/voice/jobs/${encodeURIComponent(job.id)}/complete`,
      {
        status: 'completed',
        leaseToken: job.leaseToken,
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
        status: 'failed', leaseToken: job.leaseToken, error: message.slice(0, 900),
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
  const deadline = Date.now() + ms;
  while (!stopping && Date.now() < deadline) {
    await new Promise((resolve) => setTimeout(resolve, Math.min(250, deadline - Date.now())));
  }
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
  const node = await heartbeat();
  console.info('[voice-worker] starting', {
    nodeId: node.id, nodeName: node.name, capabilities: node.capabilities,
    maxConcurrency: node.maxConcurrency, coordinatorUrl, runtimeUrl,
  });
  await Promise.all([
    heartbeatLoop(),
    ...Array.from({ length: node.maxConcurrency }, (_, index) => jobLoop(index + 1)),
  ]);
}

process.on('SIGINT', () => { stopping = true; });
process.on('SIGTERM', () => { stopping = true; });
main().catch((error) => {
  console.error('[voice-worker] fatal:', error);
  process.exitCode = 1;
});
