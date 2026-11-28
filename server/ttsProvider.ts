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

export const openAiTtsAdapter: TtsProviderAdapter = {
  id: 'openai',
  synthesize: (request) => generateOpenAiTtsNarration(request),
};

export function getTtsProviderAdapter(providerId = 'openai'): TtsProviderAdapter {
  if (providerId === 'openai') return openAiTtsAdapter;
  throw new Error(`TTS provider "${providerId}" is not configured. OpenAI is the production provider.`);
}
