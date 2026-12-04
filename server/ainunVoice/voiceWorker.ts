import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';
import type { VideoProject } from '../../src/types/studio.ts';
import {
  computeScriptAudioHash,
  generateGeminiTtsNarration,
  normalizeAudioToWav,
} from '../audioEngine.ts';
import { assertAinunTtsDispatchAllowed } from '../ainunTtsDispatch.ts';
import {
  buildAutoSubtitles,
  getProject,
  resolveSafeProjectDir,
  resolveSafeSubpath,
  saveProject,
} from '../storage.ts';
import { validateGeneratedAudioFile } from './audioValidation.ts';
import { getVoiceJob, updateVoiceJob } from './jobQueue.ts';
import { assertProviderCallable } from './providerRegistry.ts';
import type { VoiceJob } from './types.ts';

const execFileAsync = promisify(execFile);

const activePromises = new Map<string, Promise<{ job: VoiceJob; project: VideoProject }>>();
let workerTail: Promise<void> = Promise.resolve();

async function executeJobInternal(jobId: string): Promise<{ job: VoiceJob; project: VideoProject }> {
  const initialJob = getVoiceJob(jobId);
  if (!initialJob) {
    throw new Error(`Voice job "${jobId}" not found.`);
  }

  const startedMs = Date.now();
  updateVoiceJob(jobId, {
    status: 'processing',
    attempts: initialJob.attempts + 1,
    startedAt: new Date().toISOString(),
    error: null,
  });

  try {
    const project = getProject(initialJob.projectId);
    if (!project) {
      throw new Error(`Project "${initialJob.projectId}" not found for voice job.`);
    }
    const segment = project.segments[initialJob.segmentId];
    if (!segment) {
      throw new Error(`Segment "${initialJob.segmentId}" not found.`);
    }
    if (!initialJob.text.trim()) {
      throw new Error('Segment script is empty. Enter dialogue before generating narration.');
    }

    assertAinunTtsDispatchAllowed({
      providerId: initialJob.providerId === 'gemini_tts' ? 'gemini' : initialJob.providerId,
      language: initialJob.language,
      voiceId: initialJob.voiceName,
      monetizedJob: true,
      paceRate: initialJob.paceRate,
      expressionStyle: initialJob.expressionStyle,
    });
    await assertProviderCallable(initialJob.providerId, { allowExperimentalBenchmark: false });
    if (initialJob.providerId !== 'gemini_tts' && initialJob.providerId !== 'espeak_local') {
      throw new Error(`Provider "${initialJob.providerId}" is not supported by the AINUN voice worker.`);
    }

    const projectDir = resolveSafeProjectDir(project.id);
    const audioDir = resolveSafeSubpath(projectDir, 'audio');
    fs.mkdirSync(audioDir, { recursive: true });
    const wavPath = resolveSafeSubpath(audioDir, `${initialJob.segmentId}.wav`);
    const masterWavPath = resolveSafeSubpath(audioDir, `${initialJob.segmentId}_master.wav`);

    if (initialJob.providerId === 'gemini_tts') {
      await generateGeminiTtsNarration({
        text: initialJob.text,
        language: initialJob.language,
        voiceName: initialJob.voiceName,
        expressionStyle: initialJob.expressionStyle,
        paceRate: initialJob.paceRate,
        outputWavPath: wavPath,
        masterWavPath,
      });
    } else if (initialJob.providerId === 'espeak_local') {
      const rawLocal = path.resolve(audioDir, `${initialJob.segmentId}_espeak_raw.wav`);
      try {
        await execFileAsync('espeak-ng', ['-w', rawLocal, initialJob.text]).catch(() =>
          execFileAsync('espeak', ['-w', rawLocal, initialJob.text]),
        );
        await normalizeAudioToWav(rawLocal, masterWavPath, 1.0);
        await normalizeAudioToWav(masterWavPath, wavPath, initialJob.paceRate);
      } finally {
        if (fs.existsSync(rawLocal)) fs.unlinkSync(rawLocal);
      }
    }

    const validation = await validateGeneratedAudioFile(wavPath, 24);
    if (!validation.valid) {
      throw new Error(validation.error || 'Generated audio failed AINUN Audio Validation.');
    }

    // Re-read fresh project copy right before applying mutation
    const latestProject = getProject(project.id) ?? project;
    const latestSeg = latestProject.segments[initialJob.segmentId];
    latestSeg.audioUrl = `/api/projects/${latestProject.id}/media/audio/${initialJob.segmentId}.wav?v=${Date.now()}`;
    latestSeg.audioSource = initialJob.providerId;
    latestSeg.audioScriptHash = computeScriptAudioHash(
      latestSeg.script,
      latestProject.videoLanguage,
      latestSeg.voiceName,
    );
    latestSeg.audioAnalysis = validation.analysis;
    latestSeg.actualAudioDurationSec = validation.durationSec;
    latestSeg.energyEnvelope = validation.energyEnvelope;
    latestSeg.lipSyncMethod = 'audio_energy_rms';
    latestSeg.subtitles = buildAutoSubtitles(
      latestSeg.script,
      validation.durationSec,
      latestProject.subtitleLanguage,
      validation.energyEnvelope,
    );
    latestSeg.render.verified = false;
    latestSeg.render.stale = Boolean(latestSeg.render.mp4Url);
    latestSeg.render.encodingStatus = latestSeg.render.mp4Url ? 'stale' : 'not_rendered';
    latestProject.fullRender.verified = false;
    if (latestProject.fullRender.mp4Url) latestProject.fullRender.encodingStatus = 'stale';

    saveProject(latestProject);

    const finishedJob = updateVoiceJob(jobId, {
      status: 'completed',
      completedAt: new Date().toISOString(),
      latencyMs: Date.now() - startedMs,
      audioDurationSec: validation.durationSec,
      audioValidation: validation.analysis,
      ffprobeValid: validation.ffprobeValid,
      error: null,
    });

    return {
      job: finishedJob ?? initialJob,
      project: latestProject,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Voice worker failed.';
    updateVoiceJob(jobId, {
      status: 'failed',
      completedAt: new Date().toISOString(),
      latencyMs: Date.now() - startedMs,
      error: msg,
    });
    throw new Error(msg);
  }
}

export function scheduleWorkerJob(jobId: string): Promise<{ job: VoiceJob; project: VideoProject }> {
  const existing = activePromises.get(jobId);
  if (existing) return existing;

  const taskPromise = workerTail
    .catch(() => undefined)
    .then(() => executeJobInternal(jobId))
    .finally(() => {
      activePromises.delete(jobId);
    });

  workerTail = taskPromise.then(
    () => undefined,
    () => undefined,
  );

  activePromises.set(jobId, taskPromise);
  return taskPromise;
}
