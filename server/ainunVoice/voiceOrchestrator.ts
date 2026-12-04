import type { SegmentId, VideoProject } from '../../src/types/studio.ts';
import { computeScriptAudioHash } from '../audioEngine.ts';
import { assertAinunTtsDispatchAllowed } from '../ainunTtsDispatch.ts';
import { getProject } from '../storage.ts';
import { enqueueVoiceJob, getQueueSummary, getVoiceJob, listVoiceJobs } from './jobQueue.ts';
import { assertProviderCallable, getRegisteredProviders } from './providerRegistry.ts';
import type { AinunVoiceStatusPayload, TtsProviderId, VoiceJob } from './types.ts';
import { getLatestRegressionReport, listBenchmarkRuns } from './voiceBenchmark.ts';
import { scheduleWorkerJob } from './voiceWorker.ts';

export async function dispatchVoiceJob(params: {
  projectId: string;
  segmentId: SegmentId;
  providerId?: TtsProviderId;
}): Promise<{ job: VoiceJob; completion: Promise<{ job: VoiceJob; project: VideoProject }> }> {
  const project = getProject(params.projectId);
  if (!project) throw new Error(`Project "${params.projectId}" not found.`);
  const segment = project.segments[params.segmentId];
  if (!segment) throw new Error(`Segment "${params.segmentId}" not found.`);
  if (!segment.script.trim()) throw new Error('Segment script is empty. Enter dialogue before generating narration.');

  const providerId: TtsProviderId = params.providerId ?? 'gemini_tts';
  assertAinunTtsDispatchAllowed({
    providerId: providerId === 'gemini_tts' ? 'gemini' : providerId,
    language: project.videoLanguage,
    voiceId: segment.voiceName,
    monetizedJob: true,
    paceRate: segment.paceRate,
    expressionStyle: segment.animation.expression,
  });
  await assertProviderCallable(providerId, { allowExperimentalBenchmark: false });

  const job = enqueueVoiceJob({
    projectId: project.id,
    segmentId: params.segmentId,
    providerId,
    voiceName: segment.voiceName,
    language: project.videoLanguage,
    expressionStyle: segment.animation.expression,
    paceRate: segment.paceRate,
    text: segment.script,
    scriptHash: computeScriptAudioHash(segment.script, project.videoLanguage, segment.voiceName),
  });

  const completion = scheduleWorkerJob(job.id);
  return { job, completion };
}

export async function synthesizeSegmentAndWait(params: {
  projectId: string;
  segmentId: SegmentId;
  providerId?: TtsProviderId;
}): Promise<{ job: VoiceJob; project: VideoProject }> {
  const { completion } = await dispatchVoiceJob(params);
  return completion;
}

export async function getAinunVoiceStatus(): Promise<AinunVoiceStatusPayload> {
  const providers = await getRegisteredProviders();
  const active = providers.find((provider) => provider.id === 'gemini_tts' && provider.enabled);
  return {
    freeFirstEnforced: true,
    activeProductionProvider: active?.id ?? null,
    providers,
    queueSummary: getQueueSummary(),
    recentJobs: listVoiceJobs(20),
    benchmarkRuns: listBenchmarkRuns(15),
    regressionReport: getLatestRegressionReport(),
  };
}

export { getVoiceJob };
