import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { STORAGE_ROOT } from './storage.ts';
import { atomicWriteFile, withFileLock } from './fileLock.ts';
import { VOICE_PROVIDERS } from './voiceProviders.ts';
import { evaluateAinunTtsDispatch } from './ainunTtsDispatch.ts';
import { hasActiveVoiceNodeCredentials, listProvisionedVoiceNodes } from './voiceNodeAuth.ts';

export type VoiceNode = {
  id: string;
  name: string;
  capabilities: string[];
  maxConcurrency: number;
  activeJobs: number;
  lastSeenAt: string;
  status: 'online' | 'stale';
};

export type DistributedVoiceJob = {
  id: string;
  kind: 'benchmark';
  providerId: string;
  text: string;
  language: 'id' | 'su' | 'en' | 'ar' | 'ja' | 'ko' | 'ru';
  voiceId: string | null;
  paceRate: number;
  expressionStyle: string;
  status: 'queued' | 'running' | 'completed' | 'failed';
  assignedNodeId: string | null;
  createdAt: string;
  updatedAt: string;
  leaseExpiresAt: string | null;
  leaseToken?: string | null;
  leaseEpoch?: number;
  result: Record<string, unknown> | null;
  error: string | null;
  licenseGateDecision?: 'ALLOW';
  licenseGateReasonCodes?: string[];
};

type OrchestrationState = { nodes: VoiceNode[]; jobs: DistributedVoiceJob[] };
const STATE_FILE = path.resolve(STORAGE_ROOT, 'voice-orchestration.json');
const AUDIO_DIR = path.resolve(STORAGE_ROOT, 'voice-benchmark-audio');
const MAX_AUDIO_BYTES = 15 * 1024 * 1024;
const HEARTBEAT_STALE_MS = 90_000;
const JOB_LEASE_MS = 5 * 60_000;
const MAX_JOBS = 500;
const MAX_TEXT_LENGTH = 12_000;

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function isValidTimestamp(value: unknown): value is string {
  return typeof value === 'string' && Number.isFinite(Date.parse(value));
}

function validateState(value: unknown): OrchestrationState {
  if (!isRecord(value) || !Array.isArray(value.nodes) || !Array.isArray(value.jobs)) {
    throw new Error('Voice orchestration state is malformed; refusing to replace it.');
  }
  const validNodes = value.nodes.every((node) => isRecord(node)
    && typeof node.id === 'string' && node.id.length > 0
    && typeof node.name === 'string'
    && Array.isArray(node.capabilities) && node.capabilities.every((item) => typeof item === 'string')
    && typeof node.maxConcurrency === 'number' && Number.isInteger(node.maxConcurrency) && node.maxConcurrency >= 1
    && typeof node.activeJobs === 'number' && Number.isInteger(node.activeJobs) && node.activeJobs >= 0
    && isValidTimestamp(node.lastSeenAt)
    && (node.status === 'online' || node.status === 'stale'));
  const validJobs = value.jobs.every((job) => {
    if (!isRecord(job)
      || typeof job.id !== 'string' || !job.id
      || job.kind !== 'benchmark'
      || typeof job.providerId !== 'string'
      || typeof job.text !== 'string'
      || !['id', 'su', 'en', 'ar', 'ja', 'ko', 'ru'].includes(String(job.language))
      || !(typeof job.voiceId === 'string' || job.voiceId === null)
      || typeof job.paceRate !== 'number' || !Number.isFinite(job.paceRate)
      || typeof job.expressionStyle !== 'string'
      || !['queued', 'running', 'completed', 'failed'].includes(String(job.status))
      || !(typeof job.assignedNodeId === 'string' || job.assignedNodeId === null)
      || !isValidTimestamp(job.createdAt) || !isValidTimestamp(job.updatedAt)
      || !(job.leaseExpiresAt === null || isValidTimestamp(job.leaseExpiresAt))
      || !(job.leaseToken === undefined || job.leaseToken === null
        || (typeof job.leaseToken === 'string' && /^[a-f0-9]{64}$/i.test(job.leaseToken)))
      || !(job.leaseEpoch === undefined || (typeof job.leaseEpoch === 'number' && Number.isInteger(job.leaseEpoch) && job.leaseEpoch >= 0))
      || !(job.result === null || isRecord(job.result))
      || !(job.error === null || typeof job.error === 'string')) return false;
    if (job.status === 'running') {
      return typeof job.leaseExpiresAt === 'string'
        && isValidTimestamp(job.leaseExpiresAt)
        && typeof job.leaseToken === 'string'
        && typeof job.leaseEpoch === 'number' && Number.isInteger(job.leaseEpoch)
        && typeof job.assignedNodeId === 'string';
    }
    return true;
  });
  if (!validNodes || !validJobs) {
    throw new Error('Voice orchestration state contains an invalid node/job record; refusing to process it.');
  }
  return { nodes: value.nodes as VoiceNode[], jobs: value.jobs as DistributedVoiceJob[] };
}

function readState(): OrchestrationState {
  try {
    return validateState(JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return { nodes: [], jobs: [] };
    throw error;
  }
}

function writeState(state: OrchestrationState): void {
  atomicWriteFile(STATE_FILE, JSON.stringify(state, null, 2));
}

function matchesLeaseToken(expected: string | null | undefined, supplied: string): boolean {
  if (!expected || typeof supplied !== 'string' || !/^[a-f0-9]{64}$/i.test(supplied)) return false;
  const left = Buffer.from(expected, 'hex');
  const right = Buffer.from(supplied, 'hex');
  return left.length === 32 && right.length === 32 && crypto.timingSafeEqual(left, right);
}

function isValidWavContainer(audio: Buffer): boolean {
  if (audio.length < 44 || audio.length > MAX_AUDIO_BYTES
    || audio.toString('ascii', 0, 4) !== 'RIFF'
    || audio.toString('ascii', 8, 12) !== 'WAVE') return false;

  const declaredRiffSize = audio.readUInt32LE(4);
  // RIFF size describes the complete file after the 8-byte RIFF header.
  // Reject both truncated containers and unexplained trailing bytes.
  if (declaredRiffSize < 36 || declaredRiffSize + 8 !== audio.length) return false;

  const riffEnd = declaredRiffSize + 8;
  let offset = 12;
  let hasFormat = false;
  let hasData = false;
  while (offset + 8 <= riffEnd) {
    const chunkId = audio.toString('ascii', offset, offset + 4);
    const chunkSize = audio.readUInt32LE(offset + 4);
    const chunkStart = offset + 8;
    const chunkEnd = chunkStart + chunkSize;
    if (chunkEnd > riffEnd) return false;
    if (chunkId === 'fmt ') {
      if (chunkSize < 16) return false;
      hasFormat = true;
    }
    if (chunkId === 'data') hasData = true;
    offset = chunkEnd + (chunkSize % 2);
  }
  // Every byte inside RIFF must belong to a complete chunk (including odd-byte padding).
  return hasFormat && hasData && offset === riffEnd;
}

function refreshState(state: OrchestrationState): OrchestrationState {
  const now = Date.now();
  for (const node of state.nodes) {
    node.status = now - Date.parse(node.lastSeenAt) <= HEARTBEAT_STALE_MS ? 'online' : 'stale';
  }
  for (const job of state.jobs) {
    if (job.status === 'running') {
      const expiry = job.leaseExpiresAt ? Date.parse(job.leaseExpiresAt) : Number.NaN;
      if (!Number.isFinite(expiry)) {
        throw new Error(`Running voice job ${job.id} has an invalid lease expiry; refusing to process it.`);
      }
      if (expiry > now) continue;
      job.status = 'queued';
      job.assignedNodeId = null;
      job.leaseExpiresAt = null;
      job.leaseToken = null;
      job.error = 'Lease expired; returned to queue.';
      job.updatedAt = new Date(now).toISOString();
    }
  }
  for (const node of state.nodes) {
    node.activeJobs = state.jobs.filter((job) => job.status === 'running' && job.assignedNodeId === node.id).length;
  }
  return state;
}

export function getVoiceOrchestrationStatus() {
  return withFileLock(STATE_FILE, () => {
  const state = refreshState(readState());
  writeState(state);
  const activeNodeIds = new Set(listProvisionedVoiceNodes()
    .filter((credential) => !credential.revokedAt)
    .map((credential) => credential.id));
  return {
    strategy: 'hybrid_auto_and_distributed_parallel',
    productionProvider: 'gemini',
    productionFallbacks: [],
    cloudProvidersEnabled: false,
    freeFirst: true,
    distributedWorkersEnabled: hasActiveVoiceNodeCredentials(),
    nodes: state.nodes
      .filter((node) => activeNodeIds.has(node.id))
      .map(({ id, name, capabilities, maxConcurrency, activeJobs, lastSeenAt, status }) => ({
        id, name, capabilities, maxConcurrency, activeJobs, lastSeenAt, status,
      })),
    // Never expose benchmark text or inline audio metadata on the unauthenticated status endpoint.
    jobs: state.jobs.slice(-50).reverse().map((job) => ({
      id: job.id, kind: job.kind, providerId: job.providerId, status: job.status,
      assignedNodeId: job.assignedNodeId, createdAt: job.createdAt, updatedAt: job.updatedAt,
      leaseExpiresAt: job.leaseExpiresAt,
      // Worker error strings can contain arbitrary runtime details; expose only a generic state.
      error: job.error ? 'Worker reported failure.' : null,
    })),
    notes: [
      'Gemini remains the only validated production TTS adapter.',
      'Distributed nodes currently execute explicitly queued benchmark jobs only.',
      'No cloud provider is called or enabled by this coordinator.',
    ],
  };
  });
}

export function heartbeatVoiceNode(input: unknown): VoiceNode {
  return withFileLock(STATE_FILE, () => {
  if (!input || typeof input !== 'object') throw new Error('Payload node tidak valid.');
  const value = input as Record<string, unknown>;
  const id = String(value.id ?? '').trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
  const name = String(value.name ?? '').trim().slice(0, 100);
  if (!id || !name) throw new Error('ID dan nama node wajib diisi.');
  const capabilities = Array.isArray(value.capabilities)
    ? [...new Set(value.capabilities.map((item) => String(item).trim()).filter(Boolean))].slice(0, 30)
    : [];
  const maxConcurrency = Math.min(8, Math.max(1, Math.floor(Number(value.maxConcurrency) || 1)));
  const state = refreshState(readState());
  const now = new Date().toISOString();
  const existing = state.nodes.find((node) => node.id === id);
  const node: VoiceNode = {
    id, name, capabilities, maxConcurrency,
    activeJobs: state.jobs.filter((job) => job.status === 'running' && job.assignedNodeId === id).length,
    lastSeenAt: now, status: 'online',
  };
  if (existing) Object.assign(existing, node);
  else state.nodes.push(node);
  writeState(state);
  return node;
  });
}

export function createDistributedBenchmarkJob(input: unknown): DistributedVoiceJob {
  return withFileLock(STATE_FILE, () => {
  if (!input || typeof input !== 'object') throw new Error('Payload job tidak valid.');
  const value = input as Record<string, unknown>;
  const providerId = String(value.providerId ?? '');
  if (!['kokoro-tts', 'piper-tts'].includes(providerId) || !VOICE_PROVIDERS.some((provider) => provider.id === providerId)) throw new Error('Hanya kandidat lokal FREE-FIRST yang diizinkan untuk antrean benchmark.');
  const text = String(value.text ?? '').trim();
  if (!text || text.length > MAX_TEXT_LENGTH) throw new Error(`Teks benchmark wajib diisi (maks. ${MAX_TEXT_LENGTH} karakter).`);
  const supportedLanguages = ['id', 'su', 'en', 'ar', 'ja', 'ko', 'ru'] as const;
  const requestedLanguage = String(value.language ?? 'id');
  if (!supportedLanguages.includes(requestedLanguage as typeof supportedLanguages[number])) {
    throw new Error('Bahasa benchmark tidak didukung.');
  }
  const voiceIdValue = value.voiceId == null ? '' : String(value.voiceId).trim();
  if (!voiceIdValue) throw new Error('Voice ID eksplisit wajib diisi; implicit voice fallback dilarang.');
  if (voiceIdValue.length > 100) throw new Error('Voice ID maksimal 100 karakter.');
  const paceRate = value.paceRate == null ? 1 : Number(value.paceRate);
  if (!Number.isFinite(paceRate) || paceRate < 0.75 || paceRate > 1.5) {
    throw new Error('Pace rate harus berada pada rentang 0.75 sampai 1.5.');
  }
  const expressionStyle = String(value.expressionStyle ?? 'neutral').trim();
  if (!expressionStyle || expressionStyle.length > 160) {
    throw new Error('Expression style wajib diisi (maks. 160 karakter).');
  }
  const gate = evaluateAinunTtsDispatch({
    providerId,
    language: requestedLanguage,
    voiceId: voiceIdValue,
    monetizedJob: false,
    paceRate,
    expressionStyle,
  });
  if (!gate.allowed) {
    throw new Error(`AINUN TTS License Gate blocked queue creation: ${gate.decision} [${gate.reasonCodes.join(', ')}]`);
  }
  const state = refreshState(readState());
  if (state.jobs.filter((job) => job.status === 'queued' || job.status === 'running').length >= 100) {
    throw new Error('Antrean benchmark mencapai batas 100 job aktif.');
  }
  const now = new Date().toISOString();
  const job: DistributedVoiceJob = {
    id: `vjob-${crypto.randomUUID()}`, kind: 'benchmark', providerId, text,
    language: requestedLanguage as DistributedVoiceJob['language'],
    voiceId: voiceIdValue || null, paceRate, expressionStyle,
    status: 'queued', assignedNodeId: null,
    createdAt: now, updatedAt: now, leaseExpiresAt: null, result: null, error: null,
    licenseGateDecision: 'ALLOW', licenseGateReasonCodes: gate.reasonCodes,
  };
  state.jobs.push(job);
  writeState({ ...state, jobs: state.jobs.slice(-MAX_JOBS) });
  return job;
  });
}

// The production claim path always evaluates the canonical License Gate; callers cannot replace it.
export function claimDistributedBenchmarkJob(nodeIdInput: string): DistributedVoiceJob | null {
  return withFileLock(STATE_FILE, () => {
  const nodeId = nodeIdInput.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80);
  const state = refreshState(readState());
  const node = state.nodes.find((item) => item.id === nodeId && item.status === 'online');
  if (!node) throw new Error('Node belum terdaftar atau heartbeat kedaluwarsa.');
  const active = state.jobs.filter((job) => job.status === 'running' && job.assignedNodeId === nodeId).length;
  if (active >= node.maxConcurrency) return null;
  let job: DistributedVoiceJob | undefined;
  for (const candidate of state.jobs.filter((item) => item.status === 'queued'
    && node.capabilities.includes(item.providerId))) {
    const gate = evaluateAinunTtsDispatch({
      providerId: candidate.providerId,
      language: candidate.language,
      voiceId: candidate.voiceId,
      monetizedJob: false,
      paceRate: candidate.paceRate,
      expressionStyle: candidate.expressionStyle,
    });
    if (!gate.allowed) {
      candidate.status = 'failed';
      candidate.error = `AINUN TTS License Gate blocked worker dispatch: ${gate.decision} [${gate.reasonCodes.join(', ')}]`;
      candidate.updatedAt = new Date().toISOString();
      continue;
    }
    candidate.licenseGateDecision = 'ALLOW';
    candidate.licenseGateReasonCodes = gate.reasonCodes;
    job = candidate;
    break;
  }
  if (!job) {
    writeState(state);
    return null;
  }
  const now = Date.now();
  job.status = 'running';
  job.assignedNodeId = nodeId;
  job.leaseExpiresAt = new Date(now + JOB_LEASE_MS).toISOString();
  job.leaseEpoch = (job.leaseEpoch ?? 0) + 1;
  job.leaseToken = crypto.randomBytes(32).toString('hex');
  job.updatedAt = new Date(now).toISOString();
  node.activeJobs = active + 1;
  writeState(state);
  return job;
  });
}

export function renewDistributedBenchmarkJobLease(jobId: string, nodeId: string, leaseToken: string): DistributedVoiceJob {
  return withFileLock(STATE_FILE, () => {
  const state = refreshState(readState());
  const job = state.jobs.find((item) => item.id === jobId);
  const now = Date.now();
  if (!job || job.status !== 'running' || job.assignedNodeId !== nodeId
    || !job.leaseExpiresAt || !Number.isFinite(Date.parse(job.leaseExpiresAt)) || Date.parse(job.leaseExpiresAt) <= now
    || !matchesLeaseToken(job.leaseToken, leaseToken)) {
    throw new Error('Job bukan milik lease aktif node ini atau fencing token tidak valid.');
  }
  job.leaseExpiresAt = new Date(now + JOB_LEASE_MS).toISOString();
  job.updatedAt = new Date(now).toISOString();
  writeState(state);
  return job;
  });
}

export function completeDistributedBenchmarkJob(jobId: string, nodeId: string, input: unknown, leaseToken: string): DistributedVoiceJob {
  return withFileLock(STATE_FILE, () => {
  const state = refreshState(readState());
  const job = state.jobs.find((item) => item.id === jobId);
  const now = Date.now();
  if (!job || job.status !== 'running' || job.assignedNodeId !== nodeId
    || !job.leaseExpiresAt || !Number.isFinite(Date.parse(job.leaseExpiresAt)) || Date.parse(job.leaseExpiresAt) <= now
    || !matchesLeaseToken(job.leaseToken, leaseToken)) {
    throw new Error('Job tidak ditemukan, lease sudah berakhir, atau fencing token tidak valid.');
  }
  if (!input || typeof input !== 'object') throw new Error('Hasil job tidak valid.');
  const value = input as Record<string, unknown>;
  const status = value.status === 'completed' ? 'completed' : value.status === 'failed' ? 'failed' : null;
  if (!status) throw new Error('Status hasil harus completed atau failed.');
  job.status = status;
  job.result = null;
  if (status === 'completed' && value.result && typeof value.result === 'object') {
    const result = value.result as Record<string, unknown>;
    const audioBase64 = typeof result.audioBase64 === 'string' ? result.audioBase64 : '';
    if (audioBase64) {
      if (result.format !== 'wav' || audioBase64.length > Math.ceil(MAX_AUDIO_BYTES * 4 / 3) + 16) {
        throw new Error('Audio benchmark harus WAV dan maksimal 15 MB.');
      }
      const audio = Buffer.from(audioBase64, 'base64');
      if (!isValidWavContainer(audio)) {
        throw new Error('File audio WAV tidak valid atau melewati batas ukuran.');
      }
      fs.mkdirSync(AUDIO_DIR, { recursive: true });
      const audioPath = path.resolve(AUDIO_DIR, `${job.id}.wav`);
      const tempPath = `${audioPath}.tmp`;
      fs.writeFileSync(tempPath, audio, { mode: 0o600 });
      fs.renameSync(tempPath, audioPath);
      const metadata: Record<string, unknown> = {};
      if (Number.isFinite(Number(result.sampleRate))) metadata.sampleRate = Number(result.sampleRate);
      if (Number.isFinite(Number(result.channels))) metadata.channels = Number(result.channels);
      if (Number.isFinite(Number(result.durationSec))) metadata.durationSec = Number(result.durationSec);
      if (typeof result.voiceId === 'string') metadata.voiceId = result.voiceId.slice(0, 100);
      if (typeof result.modelVersion === 'string') metadata.modelVersion = result.modelVersion.slice(0, 100);
      job.result = {
        ...metadata,
        audioUrl: `/api/ainun/voice/benchmarks/audio/${job.id}.wav`,
        audioBytes: audio.length,
      };
    } else {
      const metadata: Record<string, unknown> = {};
      if (Number.isFinite(Number(result.sampleRate))) metadata.sampleRate = Number(result.sampleRate);
      if (Number.isFinite(Number(result.channels))) metadata.channels = Number(result.channels);
      if (Number.isFinite(Number(result.durationSec))) metadata.durationSec = Number(result.durationSec);
      if (typeof result.voiceId === 'string') metadata.voiceId = result.voiceId.slice(0, 100);
      if (typeof result.modelVersion === 'string') metadata.modelVersion = result.modelVersion.slice(0, 100);
      job.result = metadata;
    }
  }
  job.error = status === 'failed' ? String(value.error ?? 'Worker reported failure.').slice(0, 1000) : null;
  job.updatedAt = new Date().toISOString();
  job.leaseExpiresAt = null;
  job.leaseToken = null;
  const node = state.nodes.find((item) => item.id === nodeId);
  if (node) node.activeJobs = Math.max(0, node.activeJobs - 1);
  writeState(state);
  return job;
  });
}
