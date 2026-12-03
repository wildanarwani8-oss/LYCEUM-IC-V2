import fs from 'node:fs';
import path from 'node:path';
import { STORAGE_ROOT } from './storage.ts';
import { VOICE_PROVIDERS } from './voiceProviders.ts';

export const BENCHMARK_RUBRIC = {
  pronunciation: 30,
  naturalness: 25,
  characterFit: 20,
  expression: 15,
  audioCleanliness: 10,
} as const;

export type BenchmarkScores = {
  pronunciation: number;
  naturalness: number;
  characterFit: number;
  expression: number;
  audioCleanliness: number;
};

export type BenchmarkResult = {
  id: string;
  providerId: string;
  sampleLabel: string;
  language: 'id';
  scores: BenchmarkScores;
  weightedScore: number;
  latencyMs: number | null;
  notes: string;
  createdAt: string;
};

const RESULTS_FILE = path.resolve(STORAGE_ROOT, 'voice-benchmark-results.json');
const SCORE_KEYS = Object.keys(BENCHMARK_RUBRIC) as (keyof BenchmarkScores)[];

function readResults(): BenchmarkResult[] {
  if (!fs.existsSync(RESULTS_FILE)) return [];
  const raw = JSON.parse(fs.readFileSync(RESULTS_FILE, 'utf8'));
  return Array.isArray(raw) ? raw as BenchmarkResult[] : [];
}

function writeResults(results: BenchmarkResult[]): void {
  fs.mkdirSync(path.dirname(RESULTS_FILE), { recursive: true });
  const temp = `${RESULTS_FILE}.tmp`;
  fs.writeFileSync(temp, JSON.stringify(results, null, 2), 'utf8');
  fs.renameSync(temp, RESULTS_FILE);
}

export function listBenchmarkResults(): BenchmarkResult[] {
  return readResults().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function createBenchmarkResult(input: unknown): BenchmarkResult {
  if (!input || typeof input !== 'object') throw new Error('Payload benchmark tidak valid.');
  const value = input as Record<string, unknown>;
  const providerId = String(value.providerId ?? '');
  if (!['kokoro-tts', 'piper-tts'].includes(providerId) || !VOICE_PROVIDERS.some((provider) => provider.id === providerId)) {
    throw new Error('Provider tidak ditemukan di registry.');
  }

  const sampleLabel = String(value.sampleLabel ?? '').trim().slice(0, 100);
  if (!sampleLabel) throw new Error('Label sampel wajib diisi.');

  const rawScores = value.scores;
  if (!rawScores || typeof rawScores !== 'object') throw new Error('Lima nilai penilaian wajib diisi.');
  const scores = {} as BenchmarkScores;
  for (const key of SCORE_KEYS) {
    const score = Number((rawScores as Record<string, unknown>)[key]);
    if (!Number.isFinite(score) || score < 1 || score > 10) {
      throw new Error(`Nilai ${key} harus antara 1 sampai 10.`);
    }
    scores[key] = Math.round(score * 10) / 10;
  }

  const latencyRaw = value.latencyMs;
  const latencyMs = latencyRaw === '' || latencyRaw === null || latencyRaw === undefined
    ? null
    : Number(latencyRaw);
  if (latencyMs !== null && (!Number.isFinite(latencyMs) || latencyMs < 0 || latencyMs > 3600000)) {
    throw new Error('Latensi harus antara 0 sampai 3.600.000 ms.');
  }

  const weightedScore = Number(SCORE_KEYS.reduce(
    (total, key) => total + scores[key] * BENCHMARK_RUBRIC[key] / 100,
    0,
  ).toFixed(2));

  const result: BenchmarkResult = {
    id: `vb-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    providerId,
    sampleLabel,
    language: 'id',
    scores,
    weightedScore,
    latencyMs,
    notes: String(value.notes ?? '').trim().slice(0, 2000),
    createdAt: new Date().toISOString(),
  };
  writeResults([...readResults(), result]);
  return result;
}


function csvCell(value: unknown): string {
  let text = value === null || value === undefined ? '' : String(value);
  // Prevent spreadsheet formula injection when users open exported benchmark data.
  if (/^\s*[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export function benchmarkResultsToCsv(results = listBenchmarkResults()): string {
  const headers = [
    'id', 'provider_id', 'sample_label', 'language',
    'pronunciation', 'naturalness', 'character_fit', 'expression',
    'audio_cleanliness', 'weighted_score', 'latency_ms', 'notes', 'created_at',
  ];
  const rows = results.map((result) => [
    result.id, result.providerId, result.sampleLabel, result.language,
    result.scores.pronunciation, result.scores.naturalness, result.scores.characterFit,
    result.scores.expression, result.scores.audioCleanliness, result.weightedScore,
    result.latencyMs, result.notes, result.createdAt,
  ]);
  return [headers, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n') + '\r\n';
}
