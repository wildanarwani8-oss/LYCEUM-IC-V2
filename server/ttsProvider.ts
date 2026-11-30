import { generateGeminiTtsNarration } from './audioEngine.ts';
import { generateOpenAiTtsNarration } from './openaiEngine.ts';
import {
  AudioSpeechAnalysis,
  LanguageCode,
  VoiceOption,
} from '../src/types/studio.ts';

export type TtsSynthesisRequest = {
  text: string;
  language: LanguageCode;
  voiceName: VoiceOption;
  expressionStyle: string;
  paceRate: number;
  outputWavPath: string;
  masterWavPath?: string;
};

export type TtsSynthesisResult = {
  durationSec: number;
  energyEnvelope: number[];
  analysis: AudioSpeechAnalysis;
};

export interface TtsProviderAdapter {
  readonly id: string;
  synthesize(request: TtsSynthesisRequest): Promise<TtsSynthesisResult>;
}

export const geminiTtsAdapter: TtsProviderAdapter = {
  id: 'gemini',
  synthesize: (request) => generateGeminiTtsNarration(request),
};

export const openAiTtsAdapter: TtsProviderAdapter = {
  id: 'openai',
  synthesize: (request) => generateOpenAiTtsNarration(request),
};

export function getTtsProviderAdapter(providerId = 'gemini'): TtsProviderAdapter {
  if (providerId === 'gemini') return geminiTtsAdapter;
  if (providerId === 'openai') return openAiTtsAdapter;
  throw new Error(`TTS provider "${providerId}" is not configured. Gemini remains the validated production provider.`);
}
