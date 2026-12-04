import type { AudioSpeechAnalysis, LanguageCode, SegmentId, VoiceOption } from '../../src/types/studio.ts';

export type TtsProviderId = 'gemini_tts' | 'espeak_local' | 'paid_cloud_tts';

export type ProviderTier = 'free' | 'local_free' | 'metered' | 'paid';

export type ProviderAdapterStatus =
  | 'active_production'
  | 'experimental_available'
  | 'unavailable'
  | 'blocked_paid_policy';

export interface TtsProviderDescriptor {
  id: TtsProviderId;
  name: string;
  modelOrEngine: string;
  tier: ProviderTier;
  productionApproved: boolean;
  requiresPaidApproval: boolean;
  enabled: boolean;
  status: ProviderAdapterStatus;
  supportedLanguages: LanguageCode[];
  notes: string;
}

export type VoiceJobStatus = 'queued' | 'processing' | 'completed' | 'failed';

export interface VoiceJob {
  id: string;
  projectId: string;
  segmentId: SegmentId;
  providerId: TtsProviderId;
  voiceName: VoiceOption;
  language: LanguageCode;
  expressionStyle: string;
  paceRate: number;
  text: string;
  scriptHash: string;
  status: VoiceJobStatus;
  attempts: number;
  createdAt: string;
  startedAt: string | null;
  completedAt: string | null;
  latencyMs: number | null;
  audioDurationSec: number | null;
  audioValidation: AudioSpeechAnalysis | null;
  ffprobeValid: boolean;
  error: string | null;
}

export interface VoiceBenchmarkRun {
  id: string;
  providerId: TtsProviderId;
  providerName: string;
  voiceName: VoiceOption;
  language: LanguageCode;
  sampleText: string;
  timestamp: string;
  latencyMs: number;
  fileSizeBytes: number;
  durationSec: number;
  ffprobeValid: boolean;
  audioValidation: AudioSpeechAnalysis | null;
  score: number;
  status: 'PASS' | 'FAIL' | 'SKIPPED';
  notes: string;
}

export interface AudioRegressionCaseResult {
  id: string;
  name: string;
  expectedOutcome: 'accept' | 'reject';
  actualOutcome: 'accept' | 'reject';
  passed: boolean;
  detail: string;
}

export interface AudioRegressionSuiteReport {
  runAt: string;
  overallStatus: 'PASS' | 'FAIL';
  passedCount: number;
  totalCount: number;
  cases: AudioRegressionCaseResult[];
}

export interface AinunVoiceStatusPayload {
  freeFirstEnforced: boolean;
  activeProductionProvider: TtsProviderId | null;
  providers: TtsProviderDescriptor[];
  queueSummary: {
    queued: number;
    processing: number;
    completed: number;
    failed: number;
    total: number;
  };
  recentJobs: VoiceJob[];
  benchmarkRuns: VoiceBenchmarkRun[];
  regressionReport: AudioRegressionSuiteReport | null;
}
