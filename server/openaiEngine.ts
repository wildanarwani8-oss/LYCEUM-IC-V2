import { execFile } from 'node:child_process';
import fs from 'node:fs';
import { promisify } from 'node:util';
import {
  AudioSpeechAnalysis,
  LanguageCode,
  VoiceOption,
} from '../src/types/studio.ts';
import { extractWavAnalysis, normalizeAudioToWav } from './audioEngine.ts';

const execFileAsync = promisify(execFile);

function requireOpenAiKey(): string {
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key || key === 'YOUR_OPENAI_API_KEY') {
    throw new Error('OPENAI_API_KEY belum dikonfigurasi pada environment backend.');
  }
  return key;
}

async function openAiRequest(path: string, body: Record<string, unknown>): Promise<Response> {
  const response = await fetch(`https://api.openai.com/v1/${path}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${requireOpenAiKey()}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`OpenAI API ${response.status}: ${detail.slice(0, 700) || response.statusText}`);
  }
  return response;
}

const LANGUAGE_GUIDANCE: Record<LanguageCode, string> = {
  id: 'Speak in clear, dignified, warm Indonesian educational tone as Pak Guru Aidan.',
  su: 'Speak in warm, respectful, articulate Sundanese educational cadence as Pak Guru Aidan.',
  en: 'Speak in clear, composed, authoritative English educational style as Pak Guru Aidan.',
  ar: 'Speak in clear Modern Standard Arabic with respectful academic cadence as Ustadh Aidan.',
  ja: 'Speak in polite, articulate Japanese lecture cadence as Pak Guru Aidan.',
  ko: 'Speak in clear, encouraging Korean academic cadence as Pak Guru Aidan.',
  ru: 'Speak in clear, measured Russian academic lecture style as Pak Guru Aidan.',
};

const VOICE_MAP: Record<VoiceOption, string> = {
  Charon: 'onyx',
  Fenrir: 'ash',
  Puck: 'echo',
  Kore: 'coral',
  Zephyr: 'marin',
};

export async function generateOpenAiTtsNarration(params: {
  text: string;
  language: LanguageCode;
  voiceName: VoiceOption;
  expressionStyle: string;
  paceRate: number;
  outputWavPath: string;
  masterWavPath?: string;
}): Promise<{ durationSec: number; energyEnvelope: number[]; analysis: AudioSpeechAnalysis }> {
  const response = await openAiRequest('audio/speech', {
    model: process.env.OPENAI_TTS_MODEL || 'gpt-4o-mini-tts',
    voice: VOICE_MAP[params.voiceName] || 'marin',
    input: params.text,
    instructions: `${LANGUAGE_GUIDANCE[params.language]} Tone and delivery: ${params.expressionStyle}. Use natural phrasing and clear articulation.`,
    response_format: 'mp3',
    speed: 1,
  });
  const rawPath = params.outputWavPath.replace(/\.wav$/i, '.openai.mp3');
  const stagedPath = params.outputWavPath.replace(/\.wav$/i, '.staged.wav');
  try {
    fs.writeFileSync(rawPath, Buffer.from(await response.arrayBuffer()));
    await normalizeAudioToWav(rawPath, stagedPath, params.paceRate);
    const checked = extractWavAnalysis(stagedPath, 24);
    if (!checked.analysis.isSpeechLike) {
      throw new Error(checked.analysis.rejectionReason || 'OpenAI TTS audio failed speech validation.');
    }
    if (params.masterWavPath) {
      await normalizeAudioToWav(rawPath, params.masterWavPath, 1);
    }
    fs.renameSync(stagedPath, params.outputWavPath);
    return checked;
  } finally {
    if (fs.existsSync(rawPath)) fs.unlinkSync(rawPath);
    if (fs.existsSync(stagedPath)) fs.unlinkSync(stagedPath);
  }
}

export async function assistScriptWithOpenAi(params: {
  subject: string;
  gradeLevel: string;
  language: LanguageCode;
  currentScript: string;
  instruction: string;
}): Promise<string> {
  const languageNames: Record<LanguageCode, string> = {
    id: 'Bahasa Indonesia', su: 'Basa Sunda', en: 'English', ar: 'Arabic',
    ja: 'Japanese', ko: 'Korean', ru: 'Russian',
  };
  const response = await openAiRequest('responses', {
    model: process.env.OPENAI_TEXT_MODEL || 'gpt-5.5',
    instructions: 'You are the senior educational scriptwriter for LIYCEUM | IX and Pak Guru Aidan. Preserve factual accuracy, clarity, educational value, and natural spoken delivery. Combine education, entertainment, measured humor, and critical thinking. Return only clean spoken narration prose; no headings, markdown, bullets, or stage directions.',
    input: `Topic: ${params.subject}\nAudience level: ${params.gradeLevel}\nOutput language: ${languageNames[params.language]}\nInstruction: ${params.instruction}\nExisting script: ${params.currentScript}\nTarget: a concise 20–35 second core lesson for a short educational video.`,
  });
  const data = await response.json() as {
    output?: Array<{ type?: string; content?: Array<{ type?: string; text?: string }> }>;
  };
  const text = (data.output ?? [])
    .filter((item) => item.type === 'message')
    .flatMap((item) => item.content ?? [])
    .filter((part) => part.type === 'output_text')
    .map((part) => part.text ?? '')
    .join('\n')
    .trim();
  if (!text) throw new Error('OpenAI returned an empty script response.');
  return text;
}
