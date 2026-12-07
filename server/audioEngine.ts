import { GoogleGenAI } from '@google/genai';
import { execFile } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { promisify } from 'node:util';
import type {
  AudioSpeechAnalysis,
  LanguageCode,
  SubtitleCue,
  VideoAspectRatio,
  VoiceOption,
} from '../src/types/studio.ts';

const execFileAsync = promisify(execFile);

export function computeScriptAudioHash(
  script: string,
  language: LanguageCode,
  voiceName: VoiceOption,
): string {
  const normalized = `${language}|${voiceName}|${script.replace(/\s+/g, ' ').trim()}`;
  return crypto.createHash('sha256').update(normalized).digest('hex').slice(0, 16);
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error(
      'GEMINI_API_KEY is not configured in environment secrets. Please configure a valid key or upload/record narration audio manually.',
    );
  }
  return new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export async function probeAudioDuration(filePath: string): Promise<number> {
  const { stdout } = await execFileAsync('ffprobe', [
    '-v',
    'quiet',
    '-print_format',
    'json',
    '-show_format',
    '-show_streams',
    filePath,
  ]);
  const parsed = JSON.parse(stdout);
  const fmtDuration = Number(parsed?.format?.duration ?? 0);
  if (Number.isFinite(fmtDuration) && fmtDuration > 0) {
    return Number(fmtDuration.toFixed(3));
  }
  const streamDuration = Number(parsed?.streams?.[0]?.duration ?? 0);
  return Number.isFinite(streamDuration) ? Number(streamDuration.toFixed(3)) : 0;
}

/**
 * Parses a 16-bit PCM WAV file and computes a 24fps normalized RMS energy envelope (0..1)
 * plus real speech-vs-silence/buzz signal metrics.
 */
export function extractWavAnalysis(wavPath: string, fps = 24): {
  durationSec: number;
  energyEnvelope: number[];
  analysis: AudioSpeechAnalysis;
} {
  const buffer = fs.readFileSync(wavPath);
  if (
    buffer.length < 44 ||
    buffer.toString('ascii', 0, 4) !== 'RIFF' ||
    buffer.toString('ascii', 8, 12) !== 'WAVE'
  ) {
    throw new Error('Audio file is not a valid RIFF/WAVE container.');
  }
  if (!Number.isFinite(fps) || fps <= 0 || fps > 120) {
    throw new Error('Audio analysis FPS must be between 0 and 120.');
  }

  let offset = 12;
  let sampleRate = 0;
  let numChannels = 0;
  let bitsPerSample = 0;
  let audioFormat = 0;
  let blockAlign = 0;
  let dataOffset = -1;
  let dataSize = 0;

  while (offset + 8 <= buffer.length) {
    const chunkId = buffer.toString('ascii', offset, offset + 4);
    const chunkSize = buffer.readUInt32LE(offset + 4);
    const chunkDataOffset = offset + 8;
    if (chunkDataOffset + chunkSize > buffer.length) {
      throw new Error(`WAV chunk "${chunkId}" extends beyond the file boundary.`);
    }

    if (chunkId === 'fmt ') {
      if (chunkSize < 16) throw new Error('WAV fmt chunk is incomplete.');
      audioFormat = buffer.readUInt16LE(chunkDataOffset);
      numChannels = buffer.readUInt16LE(chunkDataOffset + 2);
      sampleRate = buffer.readUInt32LE(chunkDataOffset + 4);
      blockAlign = buffer.readUInt16LE(chunkDataOffset + 12);
      bitsPerSample = buffer.readUInt16LE(chunkDataOffset + 14);
    } else if (chunkId === 'data') {
      dataOffset = chunkDataOffset;
      dataSize = chunkSize;
    }

    offset = chunkDataOffset + chunkSize + (chunkSize % 2);
  }

  if (audioFormat !== 1) {
    throw new Error('WAV audio must use uncompressed integer PCM encoding.');
  }
  if (!Number.isInteger(numChannels) || numChannels < 1 || numChannels > 8) {
    throw new Error('WAV channel count is invalid or unsupported.');
  }
  if (!Number.isInteger(sampleRate) || sampleRate < 8000 || sampleRate > 192000) {
    throw new Error('WAV sample rate is invalid or unsupported.');
  }
  if (bitsPerSample !== 16 || blockAlign !== numChannels * 2) {
    throw new Error('WAV audio must use correctly aligned 16-bit PCM samples.');
  }
  if (dataOffset < 0 || dataSize < blockAlign || dataSize % blockAlign !== 0) {
    throw new Error('WAV data chunk is missing, empty, or misaligned.');
  }

  const totalSamples = dataSize / blockAlign;
  const durationSec = Number((totalSamples / sampleRate).toFixed(3));
  const samplesPerFrame = Math.max(1, Math.floor(sampleRate / fps));
  const totalFrames = Math.max(1, Math.ceil(durationSec * fps));
  const envelope: number[] = [];
  let peakRms = 0.001;
  let peakAmplitude = 0;
  const rawRms: number[] = [];

  for (let f = 0; f < totalFrames; f++) {
    const startSample = f * samplesPerFrame;
    const endSample = Math.min(totalSamples, startSample + samplesPerFrame);
    let sumSq = 0;
    let count = 0;
    for (let s = startSample; s < endSample; s++) {
      let frameSumSq = 0;
      for (let channel = 0; channel < numChannels; channel++) {
        const bytePos = dataOffset + s * blockAlign + channel * 2;
        const sampleVal = buffer.readInt16LE(bytePos) / 32768;
        const absVal = Math.abs(sampleVal);
        if (absVal > peakAmplitude) peakAmplitude = absVal;
        frameSumSq += sampleVal * sampleVal;
      }
      sumSq += frameSumSq / numChannels;
      count++;
    }
    const rms = count > 0 ? Math.sqrt(sumSq / count) : 0;
    rawRms.push(rms);
    if (rms > peakRms) peakRms = rms;
  }

  // Normalize smoothly to 0..1 with slight noise floor gate.
  const scale = Math.max(peakRms, 0.05);
  let activeFrames = 0;
  let rmsSum = 0;
  for (let i = 0; i < rawRms.length; i++) {
    rmsSum += rawRms[i];
    if (rawRms[i] > 0.015) activeFrames++;
    const norm = Math.min(1, Math.max(0, (rawRms[i] - 0.01) / scale));
    envelope.push(Number(norm.toFixed(3)));
  }

  const meanRms = rawRms.length > 0 ? rmsSum / rawRms.length : 0;
  const activeRatio = rawRms.length > 0 ? activeFrames / rawRms.length : 0;
  const meanNorm =
    envelope.length > 0 ? envelope.reduce((acc, v) => acc + v, 0) / envelope.length : 0;
  const varianceNorm =
    envelope.length > 0
      ? envelope.reduce((acc, v) => acc + (v - meanNorm) * (v - meanNorm), 0) / envelope.length
      : 0;
  const envelopeStdDev = Math.sqrt(varianceNorm);

  let isSpeechLike = true;
  let rejectionReason: string | null = null;
  if (durationSec < 0.5) {
    isSpeechLike = false;
    rejectionReason = 'Audio narration is too short or empty (<0.5s).';
  } else if (peakAmplitude < 0.015 || meanRms < 0.002 || activeRatio < 0.03) {
    isSpeechLike = false;
    rejectionReason = 'Audio track contains silence with no audible narration.';
  } else if (durationSec >= 1.2 && activeRatio > 0.92 && envelopeStdDev < 0.04) {
    isSpeechLike = false;
    rejectionReason =
      'Audio signal is a steady continuous tone/buzz rather than dynamic spoken dialogue.';
  }

  return {
    durationSec,
    energyEnvelope: envelope,
    analysis: {
      isSpeechLike,
      peakAmplitude: Number(peakAmplitude.toFixed(4)),
      meanRms: Number(meanRms.toFixed(4)),
      activeRatio: Number(activeRatio.toFixed(3)),
      envelopeStdDev: Number(envelopeStdDev.toFixed(4)),
      rejectionReason,
    },
  };
}

export async function normalizeAudioToWav(
  inputPath: string,
  outputWavPath: string,
  paceRate = 1.0,
): Promise<void> {
  const clampedRate = Math.min(1.5, Math.max(0.75, paceRate));
  const tmpPath = `${outputWavPath}.tmp.wav`;
  const args = ['-y', '-i', inputPath, '-ar', '24000', '-ac', '1', '-c:a', 'pcm_s16le'];
  if (Math.abs(clampedRate - 1.0) > 0.01) {
    args.push('-af', `atempo=${clampedRate.toFixed(2)}`);
  }
  args.push(tmpPath);
  try {
    await execFileAsync('ffmpeg', args);
    await execFileAsync('ffmpeg', ['-v', 'error', '-i', tmpPath, '-f', 'null', '-']);
    const dur = await probeAudioDuration(tmpPath);
    if (dur < 0.3) {
      throw new Error('Normalized WAV duration is near zero.');
    }
    fs.renameSync(tmpPath, outputWavPath);
  } finally {
    if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
  }
}

const LANGUAGE_SPEECH_GUIDANCE: Record<LanguageCode, string> = {
  id: 'Speak in clear, dignified, warm Indonesian educational tone as Pak Guru Aidan.',
  su: 'Speak in warm, respectful, articulate Sundanese educational cadence as Pak Guru Aidan.',
  en: 'Speak in clear, composed, authoritative English educational style as Pak Guru Aidan.',
  zh: '请使用清晰、沉稳、权威的普通话教学风格，以 Pak Guru Aidan 的身份讲解。',
  ar: 'Speak in clear Modern Standard Arabic with respectful academic cadence as Ustadh Aidan.',
  ja: 'Speak in polite, articulate Japanese lecture cadence as Pak Guru Aidan.',
  ko: 'Speak in clear, encouraging Korean academic cadence as Pak Guru Aidan.',
  ru: 'Speak in clear, measured Russian academic lecture style as Pak Guru Aidan.',
};

export async function generateGeminiTtsNarration(params: {
  text: string;
  language: LanguageCode;
  voiceName: VoiceOption;
  expressionStyle: string;
  paceRate: number;
  outputWavPath: string;
  masterWavPath?: string;
}): Promise<{ durationSec: number; energyEnvelope: number[]; analysis: AudioSpeechAnalysis }> {
  const ai = getAiClient();
  const styleInstruction = `${LANGUAGE_SPEECH_GUIDANCE[params.language]} Tone: ${params.expressionStyle}.`;

  const response = await ai.models.generateContent({
    model: 'gemini-3.8-flash-lite-tts',
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: params.text,
            speechMetadata: {
              style: styleInstruction,
            },
          },
        ],
      },
    ],
    config: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: params.voiceName },
        },
      },
    },
  });

  const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!base64Audio) {
    throw new Error('Gemini TTS returned an empty audio payload.');
  }

  const rawWavPath = params.outputWavPath.replace(/\.wav$/i, '.raw.wav');
  const tmpOutWav = params.outputWavPath.replace(/\.wav$/i, '.staged.wav');
  fs.writeFileSync(rawWavPath, Buffer.from(base64Audio, 'base64'));

  try {
    await normalizeAudioToWav(rawWavPath, tmpOutWav, params.paceRate);
    const checked = extractWavAnalysis(tmpOutWav, 24);
    if (!checked.analysis.isSpeechLike) {
      throw new Error(checked.analysis.rejectionReason || 'Generated TTS audio failed speech validation.');
    }
    if (params.masterWavPath) {
      await normalizeAudioToWav(rawWavPath, params.masterWavPath, 1.0);
    }
    fs.renameSync(tmpOutWav, params.outputWavPath);
    return checked;
  } finally {
    if (fs.existsSync(rawWavPath)) fs.unlinkSync(rawWavPath);
    if (fs.existsSync(tmpOutWav)) fs.unlinkSync(tmpOutWav);
  }
}

export async function assistScriptWithGemini(params: {
  subject: string;
  gradeLevel: string;
  language: LanguageCode;
  currentScript: string;
  instruction: string;
}): Promise<string> {
  const ai = getAiClient();
  const langNames: Record<LanguageCode, string> = {
    id: 'Bahasa Indonesia',
    su: 'Basa Sunda',
    en: 'English',
    ar: 'Arabic',
    zh: 'Chinese (Mandarin)',
    ja: 'Japanese',
    ko: 'Korean',
    ru: 'Russian',
  };

  const response = await ai.models.generateContent({
    model: 'gemini-4-hydrogen',
    contents: `Write or refine a spoken educational narration script for Pak Guru Aidan (Dr. Anak Kiri Demograzy, S.PD.. M, Phil.) at LIYCEUM | IX ("Channel edukasi biasa aja, bisa teu?").
Topic: ${params.subject}
Level: ${params.gradeLevel}
Output Language: ${langNames[params.language]}
Instruction: ${params.instruction}
Existing script reference: ${params.currentScript}

Persona & Content Formula (Master Blueprint v1.2):
- Combine Education + Entertainment + Measured Humor/Satire + Critical Thinking.
- Smart, authoritative yet relaxed, witty and relatable with light observational humor, while keeping scientific/educational facts 100% accurate.
- Return ONLY clean spoken narration prose (no stage directions, no markdown headings, no bullet symbols).
- Keep pacing punchy and structured for a 20-35 second core lesson segment inside a 60-second short educational video.`,
  });

  const text = (response.text ?? '').trim();
  if (!text) {
    throw new Error('Gemini returned empty script text.');
  }
  return text;
}

export function formatSrtTime(sec: number): string {
  const ms = Math.max(0, Math.round(sec * 1000));
  const hours = Math.floor(ms / 3600000);
  const mins = Math.floor((ms % 3600000) / 60000);
  const secs = Math.floor((ms % 60000) / 1000);
  const remMs = ms % 1000;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')},${String(remMs).padStart(3, '0')}`;
}

export function formatAssTime(sec: number): string {
  const cs = Math.max(0, Math.round(sec * 100));
  const hours = Math.floor(cs / 360000);
  const mins = Math.floor((cs % 360000) / 6000);
  const secs = Math.floor((cs % 6000) / 100);
  const remCs = cs % 100;
  return `${hours}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(remCs).padStart(2, '0')}`;
}

export function writeSubtitleFiles(
  cues: SubtitleCue[],
  srtPath: string,
  assPath: string,
  subtitleLanguage: LanguageCode,
  aspectRatio: VideoAspectRatio = '16:9',
): void {
  const srtBody = cues
    .map((cue, i) => `${i + 1}\n${formatSrtTime(cue.startSec)} --> ${formatSrtTime(cue.endSec)}\n${cue.text}\n`)
    .join('\n');
  fs.writeFileSync(srtPath, srtBody, 'utf-8');

  const isVertical = aspectRatio === '9:16';
  const playResX = isVertical ? 1080 : 1280;
  const playResY = isVertical ? 1920 : 720;
  const fontSize = isVertical ? 40 : 30;
  const marginH = isVertical ? 72 : 80;
  const marginV = isVertical ? 120 : 48;

  const fontName = subtitleLanguage === 'ar' ? 'Noto Sans Arabic' : 'Noto Sans';
  // Broadcast safe area margins tailored for 9:16 (1080x1920) or 16:9 (1280x720)
  const assHeader = `[Script Info]
Title: LIYCEUM | IX Pak Guru Aidan Subtitles
ScriptType: v4.00+
PlayResX: ${playResX}
PlayResY: ${playResY}
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,${fontName},${fontSize},&H00FFFFFF,&H000000FF,&H001E293B,&H96081120,0,0,0,0,100,100,0,0,4,1.5,0,2,${marginH},${marginH},${marginV},1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
`;

  const events = cues
    .map((cue) => {
      const safeText = cue.text.replace(/\r?\n/g, '\\N');
      return `Dialogue: 0,${formatAssTime(cue.startSec)},${formatAssTime(cue.endSec)},Default,,0,0,0,,${safeText}`;
    })
    .join('\n');

  fs.writeFileSync(assPath, assHeader + events + '\n', 'utf-8');
}
