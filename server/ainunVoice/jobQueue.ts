import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { AudioSpeechAnalysis, LanguageCode, SegmentId, VoiceOption } from '../../src/types/studio.ts';
import { STORAGE_ROOT, ensureStorageDirs } from '../storage.ts';
import type { TtsProviderId, VoiceJob, VoiceJobStatus } from './types.ts';

const AINUN_DIR = path.resolve(STORAGE_ROOT, 'ainun');
const JOBS_FILE = path.resolve(AINUN_DIR, 'jobs.json');
const MAX_STORED_JOBS = 60;

function ensureAinunDir(): void {
  ensureStorageDirs();
  fs.mkdirSync(AINUN_DIR, { recursive: true });
}

function readJobs(): VoiceJob[] {
  ensureAinunDir();
  if (!fs.existsSync(JOBS_FILE)) return [];
  try {
    const raw = fs.readFileSync(JOBS_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as VoiceJob[]) : [];
  } catch {
    return [];
  }
}

function writeJobs(jobs: VoiceJob[]): void {
  ensureAinunDir();
  const trimmed = jobs.slice(0, MAX_STORED_JOBS);
  const tmpFile = `${JOBS_FILE}.tmp.json`;
  fs.writeFileSync(tmpFile, JSON.stringify(trimmed, null, 2), 'utf-8');
  fs.renameSync(tmpFile, JOBS_FILE);
}

export function getAinunDir(): string {
  ensureAinunDir();
  return AINUN_DIR;
}

export function enqueueVoiceJob(params: {
  projectId: string;
  segmentId: SegmentId;
  providerId: TtsProviderId;
  voiceName: VoiceOption;
  language: LanguageCode;
  expressionStyle: string;
  paceRate: number;
  text: string;
  scriptHash: string;
}): VoiceJob {
  const job: VoiceJob = {
    id: `vjob-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    projectId: params.projectId,
    segmentId: params.segmentId,
    providerId: params.providerId,
    voiceName: params.voiceName,
    language: params.language,
    expressionStyle: params.expressionStyle,
    paceRate: params.paceRate,
    text: params.text,
    scriptHash: params.scriptHash,
    status: 'queued',
    attempts: 0,
    createdAt: new Date().toISOString(),
    startedAt: null,
    completedAt: null,
    latencyMs: null,
    audioDurationSec: null,
    audioValidation: null,
    ffprobeValid: false,
    error: null,
  };
  const jobs = readJobs();
  jobs.unshift(job);
  writeJobs(jobs);
  return job;
}

export function updateVoiceJob(
  jobId: string,
  patch: Partial<
    Pick<
      VoiceJob,
      | 'status'
      | 'attempts'
      | 'startedAt'
      | 'completedAt'
      | 'latencyMs'
      | 'audioDurationSec'
      | 'audioValidation'
      | 'ffprobeValid'
      | 'error'
    >
  >,
): VoiceJob | null {
  const jobs = readJobs();
  const idx = jobs.findIndex((j) => j.id === jobId);
  if (idx === -1) return null;
  jobs[idx] = { ...jobs[idx], ...patch };
  writeJobs(jobs);
  return jobs[idx];
}

export function getVoiceJob(jobId: string): VoiceJob | null {
  const jobs = readJobs();
  return jobs.find((j) => j.id === jobId) ?? null;
}

export function listVoiceJobs(limit = 25): VoiceJob[] {
  return readJobs().slice(0, limit);
}

export function getQueueSummary(): {
  queued: number;
  processing: number;
  completed: number;
  failed: number;
  total: number;
} {
  const jobs = readJobs();
  const count = (status: VoiceJobStatus) => jobs.filter((j) => j.status === status).length;
  return {
    queued: count('queued'),
    processing: count('processing'),
    completed: count('completed'),
    failed: count('failed'),
    total: jobs.length,
  };
}

export function recoverStaleProcessingJobs(): void {
  const jobs = readJobs();
  let dirty = false;
  for (let i = 0; i < jobs.length; i++) {
    if (jobs[i].status === 'processing' || jobs[i].status === 'queued') {
      jobs[i] = {
        ...jobs[i],
        status: 'failed',
        completedAt: new Date().toISOString(),
        error: 'Interrupted by server restart before job completion.',
      };
      dirty = true;
    }
  }
  if (dirty) writeJobs(jobs);
}

export type { AudioSpeechAnalysis };
