import { execFile } from 'node:child_process';
import fs from 'node:fs';
import { promisify } from 'node:util';
import type { AudioSpeechAnalysis } from '../../src/types/studio.ts';
import { extractWavAnalysis, probeAudioDuration } from '../audioEngine.ts';

const execFileAsync = promisify(execFile);

export interface FullAudioValidationResult {
  valid: boolean;
  ffprobeValid: boolean;
  fileSizeBytes: number;
  durationSec: number;
  energyEnvelope: number[];
  analysis: AudioSpeechAnalysis;
  error: string | null;
}

/**
 * Validates any generated or uploaded WAV file end-to-end:
 * 1) Non-zero file on disk
 * 2) FFmpeg null-decode pass (no corrupt RIFF/headers)
 * 3) FFprobe duration > 0.3s
 * 4) PCM RMS dynamic envelope check (rejects silence & steady monotone buzz)
 */
export async function validateGeneratedAudioFile(
  wavPath: string,
  fps = 24,
): Promise<FullAudioValidationResult> {
  if (!fs.existsSync(wavPath)) {
    return {
      valid: false,
      ffprobeValid: false,
      fileSizeBytes: 0,
      durationSec: 0,
      energyEnvelope: [],
      analysis: {
        isSpeechLike: false,
        peakAmplitude: 0,
        meanRms: 0,
        activeRatio: 0,
        envelopeStdDev: 0,
        rejectionReason: 'Audio file does not exist on disk.',
      },
      error: 'Audio file does not exist on disk.',
    };
  }

  const stat = fs.statSync(wavPath);
  if (stat.size <= 44) {
    return {
      valid: false,
      ffprobeValid: false,
      fileSizeBytes: stat.size,
      durationSec: 0,
      energyEnvelope: [],
      analysis: {
        isSpeechLike: false,
        peakAmplitude: 0,
        meanRms: 0,
        activeRatio: 0,
        envelopeStdDev: 0,
        rejectionReason: 'WAV container is empty or truncated.',
      },
      error: 'WAV container is empty or truncated.',
    };
  }

  let ffprobeValid = false;
  let probedDuration = 0;
  try {
    await execFileAsync('ffmpeg', ['-v', 'error', '-i', wavPath, '-f', 'null', '-']);
    probedDuration = await probeAudioDuration(wavPath);
    ffprobeValid = probedDuration >= 0.3;
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'FFmpeg decode verification failed.';
    return {
      valid: false,
      ffprobeValid: false,
      fileSizeBytes: stat.size,
      durationSec: 0,
      energyEnvelope: [],
      analysis: {
        isSpeechLike: false,
        peakAmplitude: 0,
        meanRms: 0,
        activeRatio: 0,
        envelopeStdDev: 0,
        rejectionReason: msg,
      },
      error: msg,
    };
  }

  try {
    const parsed = extractWavAnalysis(wavPath, fps);
    const valid = ffprobeValid && parsed.analysis.isSpeechLike;
    return {
      valid,
      ffprobeValid,
      fileSizeBytes: stat.size,
      durationSec: parsed.durationSec || probedDuration,
      energyEnvelope: parsed.energyEnvelope,
      analysis: parsed.analysis,
      error: valid ? null : parsed.analysis.rejectionReason ?? 'Audio failed speech validation.',
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'PCM WAV analysis failed.';
    return {
      valid: false,
      ffprobeValid,
      fileSizeBytes: stat.size,
      durationSec: probedDuration,
      energyEnvelope: [],
      analysis: {
        isSpeechLike: false,
        peakAmplitude: 0,
        meanRms: 0,
        activeRatio: 0,
        envelopeStdDev: 0,
        rejectionReason: msg,
      },
      error: msg,
    };
  }
}
