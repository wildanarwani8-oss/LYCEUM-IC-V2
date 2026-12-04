import { execFile } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';
import type { LanguageCode, VoiceOption } from '../../src/types/studio.ts';
import { generateGeminiTtsNarration, normalizeAudioToWav } from '../audioEngine.ts';
import { assertAinunTtsDispatchAllowed } from '../ainunTtsDispatch.ts';
import { validateGeneratedAudioFile } from './audioValidation.ts';
import { getAinunDir } from './jobQueue.ts';
import { getRegisteredProviders } from './providerRegistry.ts';
import type {
  AudioRegressionCaseResult,
  AudioRegressionSuiteReport,
  VoiceBenchmarkRun,
} from './types.ts';

const execFileAsync = promisify(execFile);
const MAX_BENCHMARKS = 25;

function getBenchmarksFile(): string {
  return path.resolve(getAinunDir(), 'benchmarks.json');
}

function getRegressionFile(): string {
  return path.resolve(getAinunDir(), 'regression.json');
}

export function listBenchmarkRuns(limit = 15): VoiceBenchmarkRun[] {
  const file = getBenchmarksFile();
  if (!fs.existsSync(file)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(file, 'utf-8'));
    return Array.isArray(parsed) ? (parsed as VoiceBenchmarkRun[]).slice(0, limit) : [];
  } catch {
    return [];
  }
}

function saveBenchmarkRuns(runs: VoiceBenchmarkRun[]): void {
  const file = getBenchmarksFile();
  const tmp = `${file}.tmp.json`;
  fs.writeFileSync(tmp, JSON.stringify(runs.slice(0, MAX_BENCHMARKS), null, 2), 'utf-8');
  fs.renameSync(tmp, file);
}

export function getLatestRegressionReport(): AudioRegressionSuiteReport | null {
  const file = getRegressionFile();
  if (!fs.existsSync(file)) return null;
  try {
    return JSON.parse(fs.readFileSync(file, 'utf-8')) as AudioRegressionSuiteReport;
  } catch {
    return null;
  }
}

function saveRegressionReport(report: AudioRegressionSuiteReport): void {
  const file = getRegressionFile();
  const tmp = `${file}.tmp.json`;
  fs.writeFileSync(tmp, JSON.stringify(report, null, 2), 'utf-8');
  fs.renameSync(tmp, file);
}

function computeBenchmarkScore(params: {
  ffprobeValid: boolean;
  isSpeechLike: boolean;
  latencyMs: number;
  envelopeStdDev: number;
}): number {
  if (!params.ffprobeValid || !params.isSpeechLike) return 0;
  const base = 70;
  const dynamicsBonus = Math.min(20, Math.round(params.envelopeStdDev * 100));
  const latencyBonus = params.latencyMs <= 3000 ? 10 : params.latencyMs <= 6000 ? 6 : 2;
  return Math.min(100, base + dynamicsBonus + latencyBonus);
}

export async function runLiveVoiceBenchmark(options?: {
  language?: LanguageCode;
  voiceName?: VoiceOption;
  sampleText?: string;
}): Promise<VoiceBenchmarkRun[]> {
  const providers = await getRegisteredProviders();
  const language: LanguageCode = options?.language ?? 'id';
  const voiceName: VoiceOption = options?.voiceName ?? 'Charon';
  const sampleText =
    options?.sampleText?.trim() ||
    'Assalamualaikum wargi Pasundan! Bersama Pak Guru Aidan di LYCEUM IX, mari kita pelajari ilmu dengan jernih dan ceria!';

  const tmpDir = path.resolve(getAinunDir(), 'benchmark_tmp');
  fs.mkdirSync(tmpDir, { recursive: true });

  const newRuns: VoiceBenchmarkRun[] = [];

  for (const provider of providers) {
    if (provider.tier === 'paid' || provider.requiresPaidApproval) {
      newRuns.push({
        id: `bench-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
        providerId: provider.id,
        providerName: provider.name,
        voiceName,
        language,
        sampleText,
        timestamp: new Date().toISOString(),
        latencyMs: 0,
        fileSizeBytes: 0,
        durationSec: 0,
        ffprobeValid: false,
        audioValidation: null,
        score: 0,
        status: 'SKIPPED',
        notes: 'Skipped by FREE-FIRST CEO policy (paid provider locked).',
      });
      continue;
    }

    if (!provider.enabled) {
      newRuns.push({
        id: `bench-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
        providerId: provider.id,
        providerName: provider.name,
        voiceName,
        language,
        sampleText,
        timestamp: new Date().toISOString(),
        latencyMs: 0,
        fileSizeBytes: 0,
        durationSec: 0,
        ffprobeValid: false,
        audioValidation: null,
        score: 0,
        status: 'SKIPPED',
        notes: provider.notes,
      });
      continue;
    }

    const outWav = path.resolve(tmpDir, `${provider.id}_${Date.now()}.wav`);
    const startedMs = Date.now();
    try {
      if (provider.id === 'gemini_tts') {
        assertAinunTtsDispatchAllowed({
          providerId: 'gemini',
          language,
          voiceId: voiceName,
          monetizedJob: true,
          paceRate: 1.0,
          expressionStyle: 'welcoming',
        });
        await generateGeminiTtsNarration({
          text: sampleText,
          language,
          voiceName,
          expressionStyle: 'welcoming',
          paceRate: 1.0,
          outputWavPath: outWav,
        });
      } else if (provider.id === 'espeak_local') {
        const rawWav = path.resolve(tmpDir, `raw_espeak_${Date.now()}.wav`);
        try {
          await execFileAsync('espeak-ng', ['-w', rawWav, sampleText]).catch(() =>
            execFileAsync('espeak', ['-w', rawWav, sampleText]),
          );
          await normalizeAudioToWav(rawWav, outWav, 1.0);
        } finally {
          if (fs.existsSync(rawWav)) fs.unlinkSync(rawWav);
        }
      }

      const latencyMs = Date.now() - startedMs;
      const validation = await validateGeneratedAudioFile(outWav, 24);
      const score = computeBenchmarkScore({
        ffprobeValid: validation.ffprobeValid,
        isSpeechLike: validation.analysis.isSpeechLike,
        latencyMs,
        envelopeStdDev: validation.analysis.envelopeStdDev,
      });

      newRuns.push({
        id: `bench-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
        providerId: provider.id,
        providerName: provider.name,
        voiceName,
        language,
        sampleText,
        timestamp: new Date().toISOString(),
        latencyMs,
        fileSizeBytes: validation.fileSizeBytes,
        durationSec: validation.durationSec,
        ffprobeValid: validation.ffprobeValid,
        audioValidation: validation.analysis,
        score,
        status: validation.valid ? 'PASS' : 'FAIL',
        notes: validation.valid
          ? `Real WAV speech verified (${validation.durationSec.toFixed(2)}s, RMS stdDev ${validation.analysis.envelopeStdDev.toFixed(3)}).`
          : validation.error || 'Benchmark validation failed.',
      });
    } catch (err) {
      newRuns.push({
        id: `bench-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
        providerId: provider.id,
        providerName: provider.name,
        voiceName,
        language,
        sampleText,
        timestamp: new Date().toISOString(),
        latencyMs: Date.now() - startedMs,
        fileSizeBytes: 0,
        durationSec: 0,
        ffprobeValid: false,
        audioValidation: null,
        score: 0,
        status: 'FAIL',
        notes: err instanceof Error ? err.message : 'Provider synthesis threw an error.',
      });
    } finally {
      if (fs.existsSync(outWav)) fs.unlinkSync(outWav);
    }
  }

  fs.rmSync(tmpDir, { recursive: true, force: true });
  const existing = listBenchmarkRuns(MAX_BENCHMARKS);
  saveBenchmarkRuns([...newRuns, ...existing]);
  return newRuns;
}

function buildPcm16MonoWav(samples: Int16Array, sampleRate = 24000): Buffer {
  const dataBytes = samples.length * 2;
  const buf = Buffer.alloc(44 + dataBytes);
  buf.write('RIFF', 0, 'ascii');
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write('WAVE', 8, 'ascii');
  buf.write('fmt ', 12, 'ascii');
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36, 'ascii');
  buf.writeUInt32LE(dataBytes, 40);
  for (let i = 0; i < samples.length; i++) {
    buf.writeInt16LE(samples[i], 44 + i * 2);
  }
  return buf;
}

/**
 * Executes real automated Audio Validation regression assertions against:
 * 1) Silent WAV (must reject)
 * 2) Steady 330Hz monotone hum/buzz WAV (must reject)
 * 3) Corrupt truncated WAV header (must reject)
 * 4) Speech-like syllable-modulated PCM WAV (must accept)
 */
export async function runAudioRegressionTests(): Promise<AudioRegressionSuiteReport> {
  const regDir = path.resolve(getAinunDir(), 'regression_tmp');
  fs.mkdirSync(regDir, { recursive: true });
  const sampleRate = 24000;
  const totalSamples = sampleRate * 2; // 2.0 seconds

  const cases: AudioRegressionCaseResult[] = [];

  try {
    // Case 1: Silence WAV
    const silentPath = path.resolve(regDir, 'silence.wav');
    fs.writeFileSync(silentPath, buildPcm16MonoWav(new Int16Array(totalSamples), sampleRate));
    const silentRes = await validateGeneratedAudioFile(silentPath, 24);
    cases.push({
      id: 'reg-silence',
      name: 'Reject Silent Audio Track',
      expectedOutcome: 'reject',
      actualOutcome: silentRes.valid ? 'accept' : 'reject',
      passed: !silentRes.valid,
      detail: silentRes.analysis.rejectionReason || 'Unexpectedly accepted silent WAV.',
    });

    // Case 2: Monotone 330Hz buzz WAV ("audio dengung")
    const buzzPath = path.resolve(regDir, 'buzz_330hz.wav');
    const buzzSamples = new Int16Array(totalSamples);
    for (let i = 0; i < totalSamples; i++) {
      buzzSamples[i] = Math.round(Math.sin((2 * Math.PI * 330 * i) / sampleRate) * 14000);
    }
    fs.writeFileSync(buzzPath, buildPcm16MonoWav(buzzSamples, sampleRate));
    const buzzRes = await validateGeneratedAudioFile(buzzPath, 24);
    cases.push({
      id: 'reg-buzz',
      name: 'Reject Monotone 330Hz Buzz / Hum',
      expectedOutcome: 'reject',
      actualOutcome: buzzRes.valid ? 'accept' : 'reject',
      passed: !buzzRes.valid,
      detail: `${buzzRes.analysis.rejectionReason || 'No rejection'} (activeRatio=${buzzRes.analysis.activeRatio}, stdDev=${buzzRes.analysis.envelopeStdDev})`,
    });

    // Case 3: Corrupt non-RIFF / truncated bytes
    const corruptPath = path.resolve(regDir, 'corrupt.wav');
    fs.writeFileSync(corruptPath, Buffer.from('NOT_A_VALID_WAV_CONTAINER_DATA'));
    const corruptRes = await validateGeneratedAudioFile(corruptPath, 24);
    cases.push({
      id: 'reg-corrupt',
      name: 'Reject Corrupt Audio Container',
      expectedOutcome: 'reject',
      actualOutcome: corruptRes.valid ? 'accept' : 'reject',
      passed: !corruptRes.valid,
      detail: corruptRes.error || 'Rejected invalid header cleanly.',
    });

    // Case 4: Dynamic modulated syllable-like speech envelope WAV
    const speechPath = path.resolve(regDir, 'modulated_speech.wav');
    const speechSamples = new Int16Array(totalSamples);
    for (let i = 0; i < totalSamples; i++) {
      const t = i / sampleRate;
      // Alternating cadence + syllable amplitude modulation mimicking spoken phrasing pauses
      const cadence = Math.sin(2 * Math.PI * 2.2 * t) > -0.15 ? 1 : 0.04;
      const formant =
        0.65 * Math.sin(2 * Math.PI * 190 * t) + 0.35 * Math.sin(2 * Math.PI * 410 * t);
      speechSamples[i] = Math.round(cadence * formant * 15000);
    }
    fs.writeFileSync(speechPath, buildPcm16MonoWav(speechSamples, sampleRate));
    const speechRes = await validateGeneratedAudioFile(speechPath, 24);
    cases.push({
      id: 'reg-speech',
      name: 'Accept Dynamic Modulated Speech Signal',
      expectedOutcome: 'accept',
      actualOutcome: speechRes.valid ? 'accept' : 'reject',
      passed: speechRes.valid,
      detail: `ffprobe=${speechRes.ffprobeValid}, dur=${speechRes.durationSec}s, peak=${speechRes.analysis.peakAmplitude}, stdDev=${speechRes.analysis.envelopeStdDev}`,
    });
  } finally {
    fs.rmSync(regDir, { recursive: true, force: true });
  }

  const passedCount = cases.filter((c) => c.passed).length;
  const report: AudioRegressionSuiteReport = {
    runAt: new Date().toISOString(),
    overallStatus: passedCount === cases.length ? 'PASS' : 'FAIL',
    passedCount,
    totalCount: cases.length,
    cases,
  };
  saveRegressionReport(report);
  return report;
}
