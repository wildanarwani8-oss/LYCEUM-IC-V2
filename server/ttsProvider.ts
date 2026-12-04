import {
  generateGeminiTtsNarration,
} from './audioEngine.ts';
import type {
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

/** Production control adapter. Keeps the existing Gemini audio normalization and validation path intact. */
export const geminiTtsAdapter: TtsProviderAdapter = {
  id: 'gemini',
  synthesize: (request) => generateGeminiTtsNarration(request),
};

export function getTtsProviderAdapter(providerId = 'gemini'): TtsProviderAdapter {
  if (providerId === 'gemini') return geminiTtsAdapter;
  throw new Error(`TTS provider "${providerId}" has no validated adapter. Gemini remains the production provider.`);
}
