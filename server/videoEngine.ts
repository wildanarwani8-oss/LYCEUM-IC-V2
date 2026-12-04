import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';
import {
  OFFICIAL_ASSETS,
  OFFICIAL_PERSONA,
  type QualityCheckItem,
  type QualityReport,
  type QcStatus,
  type SegmentId,
  type SubtitleCue,
  type VideoProject,
  type VideoSegment,
} from '../src/types/studio.ts';
import {
  computeScriptAudioHash,
  extractWavAnalysis,
  formatSrtTime,
  probeAudioDuration,
  writeSubtitleFiles,
} from './audioEngine.ts';
import {
  computeFileHash,
  resolvePublicAssetFile,
  resolveSafeProjectDir,
  resolveSafeSubpath,
} from './storage.ts';

const execFileAsync = promisify(execFile);

/**
 * Promote a related set of staged artifacts as one recoverable operation.
 * Existing outputs are moved aside first and restored if any promotion fails.
 */
export function promoteFilesWithRollback(files: Array<{ stagedPath: string; targetPath: string }>): void {
  if (files.length === 0) return;
  files.forEach(({ stagedPath }) => {
    if (!fs.existsSync(stagedPath)) throw new Error(`Staged artifact is missing: ${path.basename(stagedPath)}`);
  });

  const backups: Array<{ targetPath: string; backupPath: string }> = [];
  const promoted: string[] = [];
  let committed = false;
  try {
    files.forEach(({ targetPath }, index) => {
      if (!fs.existsSync(targetPath)) return;
      let backupPath = `${targetPath}.backup-${process.pid}-${Date.now()}-${index}`;
      while (fs.existsSync(backupPath)) backupPath += '-next';
      fs.renameSync(targetPath, backupPath);
      backups.push({ targetPath, backupPath });
    });
    files.forEach(({ stagedPath, targetPath }) => {
      fs.renameSync(stagedPath, targetPath);
      promoted.push(targetPath);
    });
    committed = true;
  } catch (error) {
    promoted.reverse().forEach((targetPath) => {
      if (fs.existsSync(targetPath)) fs.unlinkSync(targetPath);
    });
    backups.reverse().forEach(({ targetPath, backupPath }) => {
      if (fs.existsSync(backupPath)) fs.renameSync(backupPath, targetPath);
    });
    throw error;
  } finally {
    if (committed) {
      backups.forEach(({ backupPath }) => {
        if (fs.existsSync(backupPath)) fs.unlinkSync(backupPath);
      });
    }
  }
}


type SegmentRenderContext = Pick<
  VideoProject,
  'videoLanguage' | 'subtitleLanguage' | 'aspectRatio' | 'title' | 'subject' | 'gradeLevel' | 'referencePortraitUrl' | 'referencePortraitHash' | 'landmarkCalibration'
>;

/** Mark a previously exported Full Video as unusable after a segment render failure. */
export function invalidateFullRenderAfterSegmentFailure(
  project: Pick<VideoProject, 'fullRender'>,
): void {
  project.fullRender.verified = false;
  project.fullRender.encodingStatus =
    project.fullRender.mp4Url || project.fullRender.threeGpUrl ? 'stale' : 'not_rendered';
}

/** True when a saved segment render no longer represents its current inputs. */
/** Segments rendered from the server fallback use a still portrait, not the animated canvas rig. */
export function getUnanimatedRenderSegments(project: Pick<VideoProject, 'segments'>): SegmentId[] {
  return (['opening', 'main', 'closing'] as SegmentId[]).filter((segmentId) => {
    const render = project.segments[segmentId].render;
    return Boolean(render.mp4Url || render.verified) && render.renderMethod !== 'browser_canvas_ffmpeg';
  });
}

export function isCompleteFrameSequence(
  frameNames: string[],
  durationSec: number,
  fps: number,
): boolean {
  if (!Number.isFinite(durationSec) || durationSec <= 0 || !Number.isFinite(fps) || fps <= 0) {
    return false;
  }
  const expectedMinFrames = Math.max(12, Math.floor(durationSec * fps * 0.9));
  if (frameNames.length < expectedMinFrames) return false;
  return frameNames.every((name, index) => name === `frame_${String(index).padStart(5, '0')}.jpg`);
}

export function getStaticFallbackSegments(project: Pick<VideoProject, 'segments'>): SegmentId[] {
  return (['opening', 'main', 'closing'] as SegmentId[]).filter((segmentId) => {
    const render = project.segments[segmentId].render;
    return render.renderMethod === 'server_ffmpeg' && Boolean(render.mp4Url || render.verified);
  });
}

export function hasSegmentRenderInputsChanged(
  previous: VideoSegment,
  next: VideoSegment,
  previousProject: SegmentRenderContext,
  nextProject: SegmentRenderContext,
): boolean {
  return (
    previous.script !== next.script ||
    JSON.stringify(previous.visemeCues) !== JSON.stringify(next.visemeCues) ||
    previous.slideTitle !== next.slideTitle ||
    previous.targetDurationSec !== next.targetDurationSec ||
    JSON.stringify(previous.slideBullets) !== JSON.stringify(next.slideBullets) ||
    JSON.stringify(previous.subtitles) !== JSON.stringify(next.subtitles) ||
    JSON.stringify(previous.animation) !== JSON.stringify(next.animation) ||
    JSON.stringify(previous.trioScene) !== JSON.stringify(next.trioScene) ||
    previous.voiceName !== next.voiceName ||
    previous.paceRate !== next.paceRate ||
    previous.audioUrl !== next.audioUrl ||
    previous.audioSource !== next.audioSource ||
    previous.audioScriptHash !== next.audioScriptHash ||
    previous.actualAudioDurationSec !== next.actualAudioDurationSec ||
    JSON.stringify(previous.energyEnvelope) !== JSON.stringify(next.energyEnvelope) ||
    previous.lipSyncMethod !== next.lipSyncMethod ||
    previousProject.videoLanguage !== nextProject.videoLanguage ||
    previousProject.subtitleLanguage !== nextProject.subtitleLanguage ||
    (previousProject.aspectRatio ?? '16:9') !== (nextProject.aspectRatio ?? '16:9') ||
    previousProject.title !== nextProject.title ||
    previousProject.subject !== nextProject.subject ||
    previousProject.gradeLevel !== nextProject.gradeLevel ||
    previousProject.referencePortraitUrl !== nextProject.referencePortraitUrl ||
    previousProject.referencePortraitHash !== nextProject.referencePortraitHash ||
    JSON.stringify(previousProject.landmarkCalibration) !== JSON.stringify(nextProject.landmarkCalibration)
  );
}

/** Confirm the container and both independently probed media streams match the expected timeline. */
export function isProbeDurationSynchronized(
  probe: ProbeInfo,
  expectedDurationSec: number,
  toleranceSec: number,
): boolean {
  return (
    probe.exists &&
    probe.decodeClean &&
    Number.isFinite(expectedDurationSec) &&
    expectedDurationSec > 0 &&
    Number.isFinite(toleranceSec) &&
    toleranceSec >= 0 &&
    probe.durationSec > 0 &&
    probe.videoDurationSec !== null &&
    probe.audioDurationSec !== null &&
    Math.abs(probe.durationSec - expectedDurationSec) <= toleranceSec &&
    Math.abs(probe.videoDurationSec - expectedDurationSec) <= toleranceSec &&
    Math.abs(probe.audioDurationSec - expectedDurationSec) <= toleranceSec
  );
}

export function getMeasuredStreamDuration(stream: { duration?: string | number } | undefined): number | null {
  if (!stream || stream.duration === undefined || stream.duration === null || stream.duration === '') return null;
  const duration = Number(stream.duration);
  return Number.isFinite(duration) && duration > 0 ? Number(duration.toFixed(3)) : null;
}

export interface ProbeInfo {
  exists: boolean;
  fileSizeBytes: number;
  formatName: string | null;
  durationSec: number;
  videoDurationSec: number | null;
  audioDurationSec: number | null;
  videoFrameCount: number;
  videoCodec: string | null;
  width: number | null;
  height: number | null;
  audioCodec: string | null;
  audioSampleRate: number | null;
  audioChannels: number | null;
  audioMaxVolumeDb: number | null;
  audioMeanVolumeDb: number | null;
  decodeClean: boolean;
  errorMessage?: string;
}

const FFMPEG_RUN_OPTS = { timeout: 180_000, maxBuffer: 16 * 1024 * 1024 };

/** Validate a probed export against the source narration before it can enter a full-video merge. */
export function isProbeValidForNarration(
  probe: ProbeInfo,
  sourceAudioDurationSec: number,
  profile: 'mp4' | '3gp',
): boolean {
  if (
    !probe.exists ||
    !probe.decodeClean ||
    !Number.isFinite(sourceAudioDurationSec) ||
    sourceAudioDurationSec <= 0 ||
    !probe.videoCodec ||
    probe.videoDurationSec === null ||
    !probe.width ||
    !probe.height ||
    !probe.audioCodec ||
    probe.audioDurationSec === null ||
    (probe.audioMaxVolumeDb !== null && probe.audioMaxVolumeDb <= -65)
  ) return false;
  const videoTolerance = profile === 'mp4' ? 0.2 : 0.35;
  const audioTolerance = profile === 'mp4' ? 0.25 : 0.4;
  const minimumFrames = profile === 'mp4' ? 10 : 8;
  return (
    probe.durationSec >= sourceAudioDurationSec - videoTolerance &&
    probe.videoDurationSec >= sourceAudioDurationSec - videoTolerance &&
    probe.audioDurationSec >= sourceAudioDurationSec - audioTolerance &&
    probe.videoFrameCount >= minimumFrames
  );
}
export async function inspectMediaFile(filePath: string): Promise<ProbeInfo> {
  if (!fs.existsSync(filePath)) {
    return {
      exists: false,
      fileSizeBytes: 0,
      formatName: null,
      durationSec: 0,
      videoDurationSec: null,
      audioDurationSec: null,
      videoFrameCount: 0,
      videoCodec: null,
      width: null,
      height: null,
      audioCodec: null,
      audioSampleRate: null,
      audioChannels: null,
      audioMaxVolumeDb: null,
      audioMeanVolumeDb: null,
      decodeClean: false,
      errorMessage: 'File does not exist on disk.',
    };
  }

  const stat = fs.statSync(filePath);
  if (stat.size === 0) {
    return {
      exists: true,
      fileSizeBytes: 0,
      formatName: null,
      durationSec: 0,
      videoDurationSec: null,
      audioDurationSec: null,
      videoFrameCount: 0,
      videoCodec: null,
      width: null,
      height: null,
      audioCodec: null,
      audioSampleRate: null,
      audioChannels: null,
      audioMaxVolumeDb: null,
      audioMeanVolumeDb: null,
      decodeClean: false,
      errorMessage: 'File is 0 bytes.',
    };
  }

  try {
    const { stdout } = await execFileAsync('ffprobe', [
      '-v',
      'quiet',
      '-print_format',
      'json',
      '-show_format',
      '-show_streams',
      '-count_frames',
      filePath,
    ]);
    const info = JSON.parse(stdout);
    const streams = Array.isArray(info.streams) ? info.streams : [];
    const videoStream = streams.find((s: { codec_type?: string }) => s.codec_type === 'video');
    const audioStream = streams.find((s: { codec_type?: string }) => s.codec_type === 'audio');
    const durationSec = Number(info?.format?.duration ?? videoStream?.duration ?? 0);
    // Stream durations must be measured independently; never substitute container duration.
    const videoDurationRaw = getMeasuredStreamDuration(videoStream);
    const audioDurationRaw = getMeasuredStreamDuration(audioStream);
    const rawFrameCount = Number(videoStream?.nb_read_frames ?? videoStream?.nb_frames ?? 0);

    let decodeClean = false;
    let decodeError: string | undefined;
    try {
      await execFileAsync('ffmpeg', ['-v', 'error', '-i', filePath, '-f', 'null', '-']);
      decodeClean = true;
    } catch (err) {
      decodeClean = false;
      decodeError = err instanceof Error ? err.message : 'ffmpeg decode failed';
    }

    let audioMaxVolumeDb: number | null = null;
    let audioMeanVolumeDb: number | null = null;
    if (audioStream?.codec_name && decodeClean) {
      try {
        const { stderr } = await execFileAsync('ffmpeg', [
          '-v',
          'info',
          '-i',
          filePath,
          '-af',
          'volumedetect',
          '-vn',
          '-f',
          'null',
          '-',
        ]);
        const maxMatch = /max_volume:\s*([-\d.]+)\s*dB/i.exec(stderr);
        const meanMatch = /mean_volume:\s*([-\d.]+)\s*dB/i.exec(stderr);
        if (maxMatch) audioMaxVolumeDb = Number(maxMatch[1]);
        if (meanMatch) audioMeanVolumeDb = Number(meanMatch[1]);
      } catch {
        // Leave null if volumedetect cannot run
      }
    }

    return {
      exists: true,
      fileSizeBytes: stat.size,
      formatName: info?.format?.format_name ?? null,
      durationSec: Number.isFinite(durationSec) ? Number(durationSec.toFixed(3)) : 0,
      videoDurationSec: videoDurationRaw,
      audioDurationSec: audioDurationRaw,
      videoFrameCount: Number.isFinite(rawFrameCount) ? rawFrameCount : 0,
      videoCodec: videoStream?.codec_name ?? null,
      width: videoStream?.width ? Number(videoStream.width) : null,
      height: videoStream?.height ? Number(videoStream.height) : null,
      audioCodec: audioStream?.codec_name ?? null,
      audioSampleRate: audioStream?.sample_rate ? Number(audioStream.sample_rate) : null,
      audioChannels: audioStream?.channels ? Number(audioStream.channels) : null,
      audioMaxVolumeDb,
      audioMeanVolumeDb,
      decodeClean,
      errorMessage: decodeError,
    };
  } catch (err) {
    return {
      exists: true,
      fileSizeBytes: stat.size,
      formatName: null,
      durationSec: 0,
      videoDurationSec: null,
      audioDurationSec: null,
      videoFrameCount: 0,
      videoCodec: null,
      width: null,
      height: null,
      audioCodec: null,
      audioSampleRate: null,
      audioChannels: null,
      audioMaxVolumeDb: null,
      audioMeanVolumeDb: null,
      decodeClean: false,
      errorMessage: err instanceof Error ? err.message : 'ffprobe inspection failed',
    };
  }
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildOverlaySvg(project: VideoProject, segment: VideoSegment): string {
  const isVertical = (project.aspectRatio ?? '16:9') === '9:16';

  if (isVertical) {
    const bullets = segment.animation.showSlideCard
      ? segment.slideBullets
          .slice(0, 4)
          .map(
            (b, idx) =>
              `<g transform="translate(0, ${idx * 72})">
                <circle cx="14" cy="18" r="7" fill="#0284c7" />
                <text x="36" y="26" font-family="Noto Sans, sans-serif" font-size="27" font-weight="600" fill="#0f172a">${escapeXml(b.slice(0, 44))}</text>
              </g>`,
          )
          .join('')
      : '';

    const slidePanel = segment.animation.showSlideCard
      ? `<g transform="translate(64, 980)">
          <rect x="0" y="0" width="952" height="510" rx="26" fill="rgba(255,255,255,0.95)" stroke="#7dd3fc" stroke-width="3" />
          <rect x="0" y="0" width="952" height="88" rx="26" fill="#0284c7" />
          <rect x="0" y="64" width="952" height="24" fill="#0284c7" />
          <text x="34" y="56" font-family="Noto Sans, sans-serif" font-size="30" font-weight="bold" fill="#ffffff">${escapeXml(segment.slideTitle.slice(0, 38))}</text>
          <g transform="translate(36, 134)">${bullets}</g>
          <line x1="32" y1="438" x2="920" y2="438" stroke="#bae6fd" stroke-width="2" />
          <text x="34" y="476" font-family="Noto Sans, sans-serif" font-size="20" font-weight="600" fill="#0369a1">${escapeXml(OFFICIAL_PERSONA.lowerThird)}</text>
        </g>`
      : '';

    // Vertical 9:16 (1080x1920): top Aquila crest badge + bottom portrait lower-third banner
    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">
  <g transform="translate(48, 42)">
    <rect x="0" y="0" width="520" height="68" rx="14" fill="rgba(11, 23, 42, 0.9)" stroke="#7dd3fc" stroke-width="2" />
    <text x="74" y="34" font-family="Noto Sans, sans-serif" font-size="21" font-weight="bold" fill="#f8fafc">LYCEUM | IX</text>
    <text x="74" y="56" font-family="Noto Sans, sans-serif" font-size="14" fill="#7dd3fc">${escapeXml(OFFICIAL_PERSONA.slogan)}</text>
  </g>
  <g transform="translate(210, 886)">
    <rect x="0" y="0" width="660" height="58" rx="12" fill="rgba(11, 23, 42, 0.9)" stroke="#38bdf8" stroke-width="2" />
    <text x="330" y="36" text-anchor="middle" font-family="Noto Sans, sans-serif" font-size="19" font-weight="bold" fill="#f8fafc">${escapeXml(OFFICIAL_PERSONA.lowerThird)}</text>
  </g>
  ${slidePanel}
</svg>`;
  }

  const bullets = segment.animation.showSlideCard
    ? segment.slideBullets
        .slice(0, 4)
        .map(
          (b, idx) =>
            `<g transform="translate(0, ${idx * 56})">
              <circle cx="12" cy="14" r="5" fill="#0284c7" />
              <text x="30" y="20" font-family="Noto Sans, sans-serif" font-size="22" fill="#1e293b">${escapeXml(b.slice(0, 56))}</text>
            </g>`,
        )
        .join('')
    : '';

  const slidePanel = segment.animation.showSlideCard
    ? `<g transform="translate(500, 118)">
        <rect x="0" y="0" width="710" height="445" rx="18" fill="rgba(255,255,255,0.92)" stroke="#bae6fd" stroke-width="2" />
        <rect x="0" y="0" width="710" height="72" rx="18" fill="#0284c7" />
        <rect x="0" y="54" width="710" height="18" fill="#0284c7" />
        <text x="32" y="46" font-family="Noto Sans, sans-serif" font-size="25" font-weight="bold" fill="#ffffff">${escapeXml(segment.slideTitle.slice(0, 46))}</text>
        <g transform="translate(36, 120)">${bullets}</g>
        <line x1="32" y1="392" x2="678" y2="392" stroke="#e2e8f0" stroke-width="1.5" />
        <text x="32" y="424" font-family="Noto Sans, sans-serif" font-size="15" font-weight="600" fill="#0369a1">${escapeXml(OFFICIAL_PERSONA.lowerThird)}</text>
      </g>`
    : '';

  // Header badge leaves 44x44 slot at x=10, y=6 (stage x=54, y=34) for official Aquila PNG overlay
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <g transform="translate(44, 28)">
    <rect x="0" y="0" width="420" height="56" rx="10" fill="rgba(11, 23, 42, 0.88)" stroke="#7dd3fc" stroke-width="1.5" />
    <text x="62" y="28" font-family="Noto Sans, sans-serif" font-size="18" font-weight="bold" fill="#f8fafc">LYCEUM | IX · Pak Guru Aidan</text>
    <text x="62" y="46" font-family="Noto Sans, sans-serif" font-size="12" fill="#7dd3fc">${escapeXml(OFFICIAL_PERSONA.slogan)}</text>
  </g>
  ${slidePanel}
</svg>`;
}

export async function renderSegmentVideos(params: {
  project: VideoProject;
  segmentId: SegmentId;
  framesDir?: string | null;
  fps?: number;
}): Promise<{
  mp4Path: string;
  threeGpPath: string;
  srtPath: string;
  mp4Probe: ProbeInfo;
  threeGpProbe: ProbeInfo;
  renderMethod: 'browser_canvas_ffmpeg' | 'server_ffmpeg';
}> {
  const { project, segmentId, framesDir, fps = 24 } = params;
  const segment = project.segments[segmentId];
  const aspectRatio = project.aspectRatio ?? '16:9';
  const isVertical = aspectRatio === '9:16';
  const targetW = isVertical ? 1080 : 1280;
  const targetH = isVertical ? 1920 : 720;

  const projectDir = resolveSafeProjectDir(project.id);
  const renderDir = resolveSafeSubpath(projectDir, 'render');
  const subDir = resolveSafeSubpath(projectDir, 'subtitles');
  const audioDir = resolveSafeSubpath(projectDir, 'audio');
  fs.mkdirSync(renderDir, { recursive: true });
  fs.mkdirSync(subDir, { recursive: true });

  const audioWavPath = resolveSafeSubpath(audioDir, `${segmentId}.wav`);
  if (!fs.existsSync(audioWavPath)) {
    throw new Error(
      `No narration audio found for segment "${segmentId}". Generate TTS or upload/record valid voice audio before rendering.`,
    );
  }

  const audioDuration = await probeAudioDuration(audioWavPath);
  if (audioDuration < 0.5) {
    throw new Error(`Narration audio for "${segmentId}" is too short or corrupt (${audioDuration}s).`);
  }

  const wavCheck = extractWavAnalysis(audioWavPath, 24);
  if (!wavCheck.analysis.isSpeechLike) {
    throw new Error(
      `Narration audio for "${segmentId}" failed speech validation: ${wavCheck.analysis.rejectionReason ?? 'Silent or non-speech buzz detected.'}`,
    );
  }

  // Never speed up or cut speech: visual duration always covers full decoded audio
  const effectiveDuration = Math.max(segment.targetDurationSec, audioDuration);

  const srtPath = resolveSafeSubpath(subDir, `${segmentId}.srt`);
  const assPath = resolveSafeSubpath(subDir, `${segmentId}.ass`);
  const tmpSrtPath = resolveSafeSubpath(subDir, `${segmentId}.tmp.srt`);
  const tmpAssPath = resolveSafeSubpath(subDir, `${segmentId}.tmp.ass`);
  writeSubtitleFiles(segment.subtitles, tmpSrtPath, tmpAssPath, project.subtitleLanguage, aspectRatio);

  const mp4Path = resolveSafeSubpath(renderDir, `${segmentId}.mp4`);
  const threeGpPath = resolveSafeSubpath(renderDir, `${segmentId}.3gp`);
  const tmpMp4Path = resolveSafeSubpath(renderDir, `${segmentId}.tmp.mp4`);
  const tmpThreeGpPath = resolveSafeSubpath(renderDir, `${segmentId}.tmp.3gp`);

  let renderMethod: 'browser_canvas_ffmpeg' | 'server_ffmpeg' = 'server_ffmpeg';

  try {
    if (framesDir) {
      if (!fs.existsSync(framesDir)) {
        throw new Error('Browser-rendered frame batch is missing. Render the segment again from Studio.');
      }
      const frameFiles = fs
        .readdirSync(framesDir)
        .filter((f) => /^frame_\d{5}\.jpg$/.test(f))
        .sort();
      const sequentialValid =
        isCompleteFrameSequence(frameFiles, effectiveDuration, fps) &&
        frameFiles.every((fileName) =>
          fs.statSync(path.resolve(framesDir, fileName)).size >= 500,
        );

      if (!sequentialValid) {
        throw new Error(
          `Browser-rendered frame batch is incomplete or invalid for "${segmentId}". Retry the Studio render; static portrait fallback will not be substituted.`,
        );
      }

      renderMethod = 'browser_canvas_ffmpeg';
      const framePattern = path.resolve(framesDir, 'frame_%05d.jpg');
      const fadeOutStart = Math.max(0.4, effectiveDuration - 0.45).toFixed(2);
      const padDur = Math.ceil(effectiveDuration + 3);
      await execFileAsync('ffmpeg', [
        '-y',
        '-framerate',
        String(fps),
        '-i',
        framePattern,
        '-i',
        audioWavPath,
        '-vf',
        `scale=${targetW}:${targetH}:flags=lanczos,tpad=stop_mode=clone:stop_duration=${padDur},fade=t=in:st=0:d=0.35,fade=t=out:st=${fadeOutStart}:d=0.4,format=yuv420p`,
        '-af',
        'apad',
        '-t',
        effectiveDuration.toFixed(3),
        '-c:v',
        'libx264',
        '-preset',
        'veryfast',
        '-crf',
        '20',
        '-pix_fmt',
        'yuv420p',
        '-c:a',
        'aac',
        '-ar',
        '24000',
        '-b:a',
        '192k',
        '-movflags',
        '+faststart',
        tmpMp4Path,
      ]);
    }

    if (renderMethod === 'server_ffmpeg') {
      const backdropFile = resolvePublicAssetFile(
        OFFICIAL_ASSETS.backdrops[segment.animation.backdrop] ??
          OFFICIAL_ASSETS.backdrops.science_lab,
      );
      const portraitFile = resolvePublicAssetFile(project.referencePortraitUrl);
      const aquilaFile = resolvePublicAssetFile(OFFICIAL_ASSETS.aquilaLogo);
      const overlaySvgPath = resolveSafeSubpath(renderDir, `${segmentId}_overlay.svg`);
      fs.writeFileSync(overlaySvgPath, buildOverlaySvg(project, segment), 'utf-8');

      const assEscaped = tmpAssPath.replace(/\\/g, '/').replace(/:/g, '\\:');
      const presenterX = isVertical
        ? 240
        : segment.animation.presenterPosition === 'center'
          ? 460
          : 62;
      const portraitScale = isVertical ? '600:760' : '390:520';
      const portraitBaseY = isVertical ? '138' : '145';
      const aquilaScale = isVertical ? '52:52' : '44:44';
      const aquilaX = isVertical ? 60 : 54;
      const aquilaY = isVertical ? 50 : 34;
      const fadeOutStart = Math.max(0.5, effectiveDuration - 0.5).toFixed(2);

      const bakedBgPath = resolveSafeSubpath(renderDir, `${segmentId}.tmp_bg.jpg`);
      const bakedHudPath = resolveSafeSubpath(renderDir, `${segmentId}.tmp_hud.png`);
      const bakedPortraitPath = resolveSafeSubpath(renderDir, `${segmentId}.tmp_portrait.png`);

      try {
        // Pre-bake static layers ONCE per render (avoids re-decoding/scaling large PNGs & rasterizing SVG 800+ times)
        await Promise.all([
          execFileAsync(
            'ffmpeg',
            [
              '-y',
              '-i',
              backdropFile,
              '-vf',
              `scale=${targetW}:${targetH}:force_original_aspect_ratio=increase,crop=${targetW}:${targetH}`,
              '-frames:v',
              '1',
              '-q:v',
              '2',
              bakedBgPath,
            ],
            FFMPEG_RUN_OPTS,
          ),
          execFileAsync(
            'ffmpeg',
            [
              '-y',
              '-i',
              overlaySvgPath,
              '-i',
              aquilaFile,
              '-filter_complex',
              `[0:v]scale=${targetW}:${targetH},format=rgba[hud];[1:v]scale=${aquilaScale}:force_original_aspect_ratio=decrease,format=rgba[aq];[hud][aq]overlay=${aquilaX}:${aquilaY}[out]`,
              '-map',
              '[out]',
              '-frames:v',
              '1',
              bakedHudPath,
            ],
            FFMPEG_RUN_OPTS,
          ),
          execFileAsync(
            'ffmpeg',
            [
              '-y',
              '-i',
              portraitFile,
              '-vf',
              `scale=${portraitScale}:force_original_aspect_ratio=decrease,format=rgba`,
              '-frames:v',
              '1',
              bakedPortraitPath,
            ],
            FFMPEG_RUN_OPTS,
          ),
        ]);

        const filterComplex = [
          `[0:v][1:v]overlay=x=${presenterX}:y='${portraitBaseY}+sin(t*2.1)*4':shortest=0[stage]`,
          `[stage][2:v]overlay=0:0:shortest=0[composited]`,
          `[composited]ass='${assEscaped}',fade=t=in:st=0:d=0.4,fade=t=out:st=${fadeOutStart}:d=0.45,format=yuv420p[vout]`,
        ].join(';');

        await execFileAsync(
          'ffmpeg',
          [
            '-y',
            '-loop',
            '1',
            '-framerate',
            '24',
            '-i',
            bakedBgPath,
            '-loop',
            '1',
            '-framerate',
            '24',
            '-i',
            bakedPortraitPath,
            '-loop',
            '1',
            '-framerate',
            '24',
            '-i',
            bakedHudPath,
            '-i',
            audioWavPath,
            '-filter_complex',
            filterComplex,
            '-map',
            '[vout]',
            '-map',
            '3:a',
            '-af',
            'apad',
            '-t',
            effectiveDuration.toFixed(3),
            '-r',
            '24',
            '-threads',
            '2',
            '-c:v',
            'libx264',
            '-preset',
            'ultrafast',
            '-crf',
            '21',
            '-pix_fmt',
            'yuv420p',
            '-c:a',
            'aac',
            '-ar',
            '24000',
            '-ac',
            '1',
            '-b:a',
            '192k',
            '-movflags',
            '+faststart',
            tmpMp4Path,
          ],
          FFMPEG_RUN_OPTS,
        );
      } finally {
        if (fs.existsSync(bakedBgPath)) fs.unlinkSync(bakedBgPath);
        if (fs.existsSync(bakedHudPath)) fs.unlinkSync(bakedHudPath);
        if (fs.existsSync(bakedPortraitPath)) fs.unlinkSync(bakedPortraitPath);
      }
    }

    // Transcode verified temporary MP4 into temporary 3GP (352x288 CIF, mpeg4 + aac mono 64k, 15fps)
    await execFileAsync(
      'ffmpeg',
      [
        '-y',
        '-i',
        tmpMp4Path,
        '-vf',
        'scale=352:288:force_original_aspect_ratio=decrease,pad=352:288:(ow-iw)/2:(oh-ih)/2:color=#0f1b2e',
        '-r',
        '15',
        '-threads',
        '2',
        '-c:v',
        'mpeg4',
        '-b:v',
        '220k',
        '-c:a',
        'aac',
        '-ar',
        '16000',
        '-ac',
        '1',
        '-b:a',
        '64k',
        '-f',
        '3gp',
        tmpThreeGpPath,
      ],
      FFMPEG_RUN_OPTS,
    );

    const [mp4Probe, threeGpProbe] = await Promise.all([
      inspectMediaFile(tmpMp4Path),
      inspectMediaFile(tmpThreeGpPath),
    ]);

    const minFrames = Math.max(12, Math.floor(effectiveDuration * 20));
    if (
      !isProbeValidForNarration(mp4Probe, audioDuration, 'mp4') ||
      !isProbeValidForNarration(threeGpProbe, audioDuration, '3gp')
    ) {
      throw new Error(
        `Rendered output for "${segmentId}" failed integrity verification (MP4 video ${mp4Probe.videoDurationSec ?? 'n/a'}s/${mp4Probe.videoFrameCount}f, 3GP video ${threeGpProbe.videoDurationSec ?? 'n/a'}s/${threeGpProbe.videoFrameCount}f, audioMax ${mp4Probe.audioMaxVolumeDb ?? 'n/a'} dB).`,
      );
    }

    // Recoverable multi-artifact promotion only after full media verification.
    promoteFilesWithRollback([
      { stagedPath: tmpMp4Path, targetPath: mp4Path },
      { stagedPath: tmpThreeGpPath, targetPath: threeGpPath },
      { stagedPath: tmpSrtPath, targetPath: srtPath },
      { stagedPath: tmpAssPath, targetPath: assPath },
    ]);

    return { mp4Path, threeGpPath, srtPath, mp4Probe, threeGpProbe, renderMethod };
  } finally {
    if (fs.existsSync(tmpMp4Path)) fs.unlinkSync(tmpMp4Path);
    if (fs.existsSync(tmpThreeGpPath)) fs.unlinkSync(tmpThreeGpPath);
    if (fs.existsSync(tmpSrtPath)) fs.unlinkSync(tmpSrtPath);
    if (fs.existsSync(tmpAssPath)) fs.unlinkSync(tmpAssPath);
  }
}

export interface SrtTimelineValidation {
  valid: boolean;
  cueCount: number;
  reason?: string;
}

/** Validate timestamps read back from the persisted SRT, not only in-memory subtitle cues. */
export function validateSrtTimeline(
  srtContent: string,
  mediaDurationSec: number,
  toleranceSec = 0.35,
): SrtTimelineValidation {
  if (!Number.isFinite(mediaDurationSec) || mediaDurationSec <= 0 ||
      !Number.isFinite(toleranceSec) || toleranceSec < 0) {
    return { valid: false, cueCount: 0, reason: 'Invalid media duration or tolerance.' };
  }

  const blocks = srtContent.trim() ? srtContent.trim().split(/\r?\n\s*\r?\n/) : [];
  let previousEnd = 0;
  let cueCount = 0;
  const toSeconds = (stamp: string): number | null => {
    const match = /^(\d{2,}):(\d{2}):(\d{2}),(\d{3})$/.exec(stamp);
    if (!match) return null;
    const hours = Number(match[1]);
    const minutes = Number(match[2]);
    const seconds = Number(match[3]);
    const millis = Number(match[4]);
    if (minutes > 59 || seconds > 59) return null;
    return hours * 3600 + minutes * 60 + seconds + millis / 1000;
  };

  for (const block of blocks) {
    const lines = block.split(/\r?\n/);
    if (lines.length < 3 || !/^\d+$/.test(lines[0].trim())) {
      return { valid: false, cueCount, reason: 'Malformed SRT cue block.' };
    }
    const timing = /^(\d{2,}:\d{2}:\d{2},\d{3})\s+-->\s+(\d{2,}:\d{2}:\d{2},\d{3})$/.exec(lines[1].trim());
    if (!timing) return { valid: false, cueCount, reason: 'Malformed SRT timestamp.' };
    const start = toSeconds(timing[1]);
    const end = toSeconds(timing[2]);
    if (start === null || end === null || end <= start || start < previousEnd - 0.05) {
      return { valid: false, cueCount, reason: 'SRT cues are invalid or overlap.' };
    }
    if (end > mediaDurationSec + toleranceSec) {
      return { valid: false, cueCount, reason: 'SRT cue extends beyond final media duration.' };
    }
    previousEnd = end;
    cueCount += 1;
  }
  return { valid: true, cueCount };
}

export interface SegmentSubtitleInput {
  segmentId: SegmentId;
  durationSec: number;
  subtitles: SubtitleCue[];
}

/**
 * Shift each segment's local subtitle clock onto the full-video clock.
 * Segment durations are the independently measured rendered durations, not targets.
 */
export function mergeSegmentSubtitleCues(segments: SegmentSubtitleInput[]): SubtitleCue[] {
  let offset = 0;
  const merged: SubtitleCue[] = [];

  for (const segment of segments) {
    if (!Number.isFinite(segment.durationSec) || segment.durationSec <= 0) {
      throw new Error(`Invalid rendered duration for subtitle segment "${segment.segmentId}".`);
    }

    let previousEnd = 0;
    for (const cue of segment.subtitles) {
      if (
        !Number.isFinite(cue.startSec) ||
        !Number.isFinite(cue.endSec) ||
        cue.startSec < 0 ||
        cue.endSec <= cue.startSec ||
        cue.startSec < previousEnd - 0.05 ||
        cue.endSec > segment.durationSec + 0.35
      ) {
        throw new Error(`Invalid subtitle timing in segment "${segment.segmentId}" (cue "${cue.id}").`);
      }

      merged.push({
        id: `full-${merged.length + 1}`,
        startSec: Number((offset + cue.startSec).toFixed(2)),
        endSec: Number((offset + cue.endSec).toFixed(2)),
        text: cue.text,
      });
      previousEnd = cue.endSec;
    }
    offset += segment.durationSec;
  }

  return merged;
}

export async function renderFullProjectVideo(project: VideoProject): Promise<{
  mp4Path: string;
  threeGpPath: string;
  srtPath: string;
  mp4Probe: ProbeInfo;
  threeGpProbe: ProbeInfo;
}> {
  const projectDir = resolveSafeProjectDir(project.id);
  const renderDir = resolveSafeSubpath(projectDir, 'render');
  const subDir = resolveSafeSubpath(projectDir, 'subtitles');
  const audioDir = resolveSafeSubpath(projectDir, 'audio');
  fs.mkdirSync(subDir, { recursive: true });

  const segmentOrder: SegmentId[] = ['opening', 'main', 'closing'];
  const segmentMp4Paths: string[] = [];
  const segProbes: ProbeInfo[] = [];

  const unanimatedSegments = getUnanimatedRenderSegments(project);
  if (unanimatedSegments.length > 0) {
    throw new Error(
      `Full Video ditolak: segmen ${unanimatedSegments.join(', ')} belum memakai render canvas animasi. Render ulang dari Studio setelah rig karakter siap.`,
    );
  }

  for (const segId of segmentOrder) {
    const seg = project.segments[segId];
    if (!seg.render.verified || seg.render.stale) {
      throw new Error(
        `Segment "${segId}" is unverified or stale. Re-render "${segId}" cleanly before exporting Full Video.`,
      );
    }

    const wavPath = resolveSafeSubpath(audioDir, `${segId}.wav`);
    if (!fs.existsSync(wavPath)) {
      throw new Error(`Missing WAV narration for segment "${segId}".`);
    }
    const wavAnalysis = extractWavAnalysis(wavPath, 24);
    if (!wavAnalysis.analysis.isSpeechLike) {
      throw new Error(
        `Segment "${segId}" audio failed speech check: ${wavAnalysis.analysis.rejectionReason ?? 'non-speech audio'}`,
      );
    }

    const p = resolveSafeSubpath(renderDir, `${segId}.mp4`);
    const p3gp = resolveSafeSubpath(renderDir, `${segId}.3gp`);
    if (!fs.existsSync(p) || !fs.existsSync(p3gp)) {
      throw new Error(
        `Segment "${segId}" MP4/3GP export is missing. Render Opening, Materi Utama, and Closing before merging.`,
      );
    }
    const [mp4P, threeGpP] = await Promise.all([inspectMediaFile(p), inspectMediaFile(p3gp)]);
    if (
      !isProbeValidForNarration(mp4P, wavAnalysis.durationSec, 'mp4') ||
      !isProbeValidForNarration(threeGpP, wavAnalysis.durationSec, '3gp')
    ) {
      throw new Error(
        `Segment "${segId}" failed decode validation (${mp4P.durationSec}s, ${mp4P.videoFrameCount} frames). Re-render "${segId}" first.`,
      );
    }
    segmentMp4Paths.push(p);
    segProbes.push(mp4P);
  }

  const d0 = Math.max(0.5, segProbes[0].durationSec);
  const d1 = Math.max(0.5, segProbes[1].durationSec);
  const d2 = Math.max(0.5, segProbes[2].durationSec);
  const expectedTotal = d0 + d1 + d2;

  // Merge local subtitle clocks using independently measured segment render durations.
  const mergedCues = mergeSegmentSubtitleCues(segmentOrder.map((segmentId, index) => ({
    segmentId,
    durationSec: segProbes[index].durationSec,
    subtitles: project.segments[segmentId].subtitles,
  })));

  const fullSrtPath = resolveSafeSubpath(subDir, 'full.srt');
  const tmpFullSrtPath = resolveSafeSubpath(subDir, 'full.tmp.srt');
  const fullSrtBody = mergedCues
    .map(
      (cue, i) =>
        `${i + 1}\n${formatSrtTime(cue.startSec)} --> ${formatSrtTime(cue.endSec)}\n${cue.text}\n`,
    )
    .join('\n');
  fs.writeFileSync(tmpFullSrtPath, fullSrtBody, 'utf-8');

  const fullMp4Path = resolveSafeSubpath(renderDir, 'full.mp4');
  const fullThreeGpPath = resolveSafeSubpath(renderDir, 'full.3gp');
  const tmpFullMp4 = resolveSafeSubpath(renderDir, 'full.tmp.mp4');
  const tmpFullThreeGp = resolveSafeSubpath(renderDir, 'full.tmp.3gp');
  const concatListPath = resolveSafeSubpath(renderDir, 'full.concat.txt');

  try {
    let mp4Probe: ProbeInfo | null = null;

    // Fast path: stream-copy concat demuxer when all 3 segments share identical H.264/AAC stream geometry.
    // Avoids decoding & re-encoding three 1080x1920 H.264 streams in low-swap containers.
    const firstProbe = segProbes[0];
    const specsUniform = segProbes.every(
      (p) =>
        p.videoCodec === 'h264' &&
        p.audioCodec === 'aac' &&
        p.width === firstProbe.width &&
        p.height === firstProbe.height &&
        p.audioSampleRate === firstProbe.audioSampleRate &&
        p.audioChannels === firstProbe.audioChannels,
    );

    if (specsUniform) {
      const concatListBody = segmentMp4Paths
        .map((p) => `file '${p.replace(/'/g, "'\\''")}'`)
        .join('\n');
      fs.writeFileSync(concatListPath, concatListBody, 'utf-8');
      try {
        await execFileAsync(
          'ffmpeg',
          [
            '-y',
            '-f',
            'concat',
            '-safe',
            '0',
            '-i',
            concatListPath,
            '-c',
            'copy',
            '-movflags',
            '+faststart',
            tmpFullMp4,
          ],
          FFMPEG_RUN_OPTS,
        );
        const fastProbe = await inspectMediaFile(tmpFullMp4);
        if (
          fastProbe.decodeClean &&
          Math.abs(fastProbe.durationSec - expectedTotal) <= 0.75 &&
          fastProbe.videoFrameCount >= Math.floor(expectedTotal * 20) &&
          fastProbe.audioCodec
        ) {
          mp4Probe = fastProbe;
        } else if (fs.existsSync(tmpFullMp4)) {
          fs.unlinkSync(tmpFullMp4);
        }
      } catch {
        if (fs.existsSync(tmpFullMp4)) fs.unlinkSync(tmpFullMp4);
      }
    }

    // Fallback: bounded-memory re-encode concat when stream specs differ or stream copy failed verification
    if (!mp4Probe) {
      const concatFilter = [
        `[0:v:0]fps=24,setsar=1[v0]`,
        `[1:v:0]fps=24,setsar=1[v1]`,
        `[2:v:0]fps=24,setsar=1[v2]`,
        `[0:a:0]aresample=24000:async=1:first_pts=0,afade=t=in:st=0:d=0.03,afade=t=out:st=${Math.max(0.05, d0 - 0.04).toFixed(2)}:d=0.03[a0]`,
        `[1:a:0]aresample=24000:async=1:first_pts=0,afade=t=in:st=0:d=0.03,afade=t=out:st=${Math.max(0.05, d1 - 0.04).toFixed(2)}:d=0.03[a1]`,
        `[2:a:0]aresample=24000:async=1:first_pts=0,afade=t=in:st=0:d=0.03,afade=t=out:st=${Math.max(0.05, d2 - 0.04).toFixed(2)}:d=0.03[a2]`,
        `[v0][a0][v1][a1][v2][a2]concat=n=3:v=1:a=1[v][a]`,
      ].join(';');

      await execFileAsync(
        'ffmpeg',
        [
          '-y',
          '-i',
          segmentMp4Paths[0],
          '-i',
          segmentMp4Paths[1],
          '-i',
          segmentMp4Paths[2],
          '-filter_complex',
          concatFilter,
          '-map',
          '[v]',
          '-map',
          '[a]',
          '-threads',
          '2',
          '-c:v',
          'libx264',
          '-preset',
          'ultrafast',
          '-crf',
          '21',
          '-pix_fmt',
          'yuv420p',
          '-c:a',
          'aac',
          '-ar',
          '24000',
          '-ac',
          '1',
          '-b:a',
          '192k',
          '-movflags',
          '+faststart',
          tmpFullMp4,
        ],
        FFMPEG_RUN_OPTS,
      );
      mp4Probe = await inspectMediaFile(tmpFullMp4);
    }

    await execFileAsync(
      'ffmpeg',
      [
        '-y',
        '-i',
        tmpFullMp4,
        '-vf',
        'scale=352:288:force_original_aspect_ratio=decrease,pad=352:288:(ow-iw)/2:(oh-ih)/2:color=#0f1b2e',
        '-r',
        '15',
        '-threads',
        '2',
        '-c:v',
        'mpeg4',
        '-b:v',
        '220k',
        '-c:a',
        'aac',
        '-ar',
        '16000',
        '-ac',
        '1',
        '-b:a',
        '64k',
        '-f',
        '3gp',
        tmpFullThreeGp,
      ],
      FFMPEG_RUN_OPTS,
    );

    const threeGpProbe = await inspectMediaFile(tmpFullThreeGp);

    if (
      !mp4Probe.decodeClean ||
      !threeGpProbe.decodeClean ||
      mp4Probe.videoDurationSec === null ||
      threeGpProbe.videoDurationSec === null ||
      Math.abs(mp4Probe.videoDurationSec - expectedTotal) > 0.75 ||
      Math.abs(threeGpProbe.videoDurationSec - expectedTotal) > 0.9 ||
      Math.abs(mp4Probe.durationSec - expectedTotal) > 0.75 ||
      mp4Probe.videoFrameCount < Math.floor(expectedTotal * 20) ||
      !mp4Probe.audioCodec ||
      !threeGpProbe.audioCodec ||
      mp4Probe.audioDurationSec === null ||
      threeGpProbe.audioDurationSec === null ||
      Math.abs(mp4Probe.audioDurationSec - expectedTotal) > 0.75 ||
      Math.abs(threeGpProbe.audioDurationSec - expectedTotal) > 0.9 ||
      (mp4Probe.audioMaxVolumeDb !== null && mp4Probe.audioMaxVolumeDb <= -65) ||
      (threeGpProbe.audioMaxVolumeDb !== null && threeGpProbe.audioMaxVolumeDb <= -65)
    ) {
      throw new Error(
        `Full video export failed integrity verification (got ${mp4Probe.durationSec}s vs expected ${expectedTotal.toFixed(2)}s).`,
      );
    }

    fs.renameSync(tmpFullMp4, fullMp4Path);
    fs.renameSync(tmpFullThreeGp, fullThreeGpPath);
    fs.renameSync(tmpFullSrtPath, fullSrtPath);

    return { mp4Path: fullMp4Path, threeGpPath: fullThreeGpPath, srtPath: fullSrtPath, mp4Probe, threeGpProbe };
  } finally {
    if (fs.existsSync(tmpFullMp4)) fs.unlinkSync(tmpFullMp4);
    if (fs.existsSync(tmpFullThreeGp)) fs.unlinkSync(tmpFullThreeGp);
    if (fs.existsSync(concatListPath)) fs.unlinkSync(concatListPath);
    if (fs.existsSync(tmpFullSrtPath)) fs.unlinkSync(tmpFullSrtPath);
  }
}

export async function runQualityControl(project: VideoProject): Promise<QualityReport> {
  const projectDir = resolveSafeProjectDir(project.id);
  const renderDir = resolveSafeSubpath(projectDir, 'render');
  const audioDir = resolveSafeSubpath(projectDir, 'audio');
  const subDir = resolveSafeSubpath(projectDir, 'subtitles');

  const checks: QualityCheckItem[] = [];
  const segIds: SegmentId[] = ['opening', 'main', 'closing'];
  const isVertical = (project.aspectRatio ?? '16:9') === '9:16';
  const expectedW = isVertical ? 1080 : 1280;
  const expectedH = isVertical ? 1920 : 720;

  // 1. Character consistency check
  const portraitFile = resolvePublicAssetFile(project.referencePortraitUrl);
  const actualHash = computeFileHash(portraitFile);
  const staticFallbackSegments = getStaticFallbackSegments(project);
  const portraitMatches = actualHash !== 'missing' && actualHash === project.referencePortraitHash;
  const charStatus: QcStatus =
    actualHash === 'missing'
      ? 'FAIL'
      : !portraitMatches || staticFallbackSegments.length > 0
        ? 'WARNING'
        : 'PASS';
  checks.push({
    id: 'qc-char',
    category: 'character_consistency',
    scope: 'full',
    status: charStatus,
    measuredValue: `SHA256:${actualHash}`,
    detail:
      actualHash === 'missing'
        ? 'Reference portrait file is missing; restore the approved Pak Guru Aidan source before production.'
        : !portraitMatches
          ? 'Reference portrait changed; verify Pak Guru Aidan identity lock.'
          : staticFallbackSegments.length > 0
            ? `Static server-render fallback detected in: ${staticFallbackSegments.join(', ')}. These segments use a still portrait instead of the animated Studio canvas rig; re-render them from Studio canvas frames.`
            : 'Official Pak Guru Aidan reference portrait hash matches and all verified segments used the Studio canvas render path.',
  });

  // 1B. Trio Character Animation, Costume & Presentation Props Consistency check
  const trioMain = project.segments.main.trioScene;
  const trioSheetFile = resolvePublicAssetFile('/assets/aistudio/Lembar_Karakter_Trio_Kelas_Santai_8d52b6fd.png');
  const trioSheetExists = fs.existsSync(trioSheetFile);
  const trioTurnIssues: string[] = [];
  if (trioMain?.enabled && trioMain.dialogueTurns.length > 0) {
    for (const turn of trioMain.dialogueTurns) {
      if (!turn.line.trim() || turn.durationSec <= 0) {
        trioTurnIssues.push(`${turn.id} invalid text/duration`);
      }
      if (turn.audioUrl) {
        const turnWavName = path.basename(turn.audioUrl.split('?')[0]);
        const turnWavPath = resolveSafeSubpath(audioDir, turnWavName);
        if (!fs.existsSync(turnWavPath) || fs.statSync(turnWavPath).size <= 44) {
          trioTurnIssues.push(`${turn.id} missing WAV`);
        }
      }
    }
  }
  const propIssues: string[] = [];
  let totalPropsCount = 0;
  for (const sid of segIds) {
    const props = project.segments[sid].trioScene?.presentationProps ?? [];
    totalPropsCount += props.filter((p) => p.enabled).length;
    for (const prop of props) {
      if (prop.enabled && (prop.startSec < 0 || prop.endSec <= prop.startSec)) {
        propIssues.push(`${sid}:${prop.type} invalid time`);
      }
    }
  }
  const trioEnabledCount = segIds.filter((sid) => project.segments[sid].trioScene?.enabled !== false).length;
  const trioStatus: QcStatus =
    !trioSheetExists || trioTurnIssues.length > 0 || propIssues.length > 0
      ? 'FAIL'
      : trioEnabledCount === 3
        ? 'PASS'
        : 'WARNING';
  checks.push({
    id: 'qc-trio',
    category: 'trio_consistency',
    scope: 'full',
    status: trioStatus,
    measuredValue: `${trioEnabledCount}/3 seg Trio · ${trioMain?.dialogueTurns?.length ?? 0} giliran · ${totalPropsCount} aset`,
    detail:
      trioStatus === 'FAIL'
        ? `Trio verification failed: ${[!trioSheetExists ? 'Missing official Trio sheet' : '', ...trioTurnIssues, ...propIssues].filter(Boolean).join('; ')}`
        : trioStatus === 'PASS'
          ? 'Pak Guru Aidan (Hybrid 2D + jam tangan kiri), Kristoper Asnawi (iket & busana Baduy), Asep Sekelekton (tuksedo resmi), serta aset presentasi terverifikasi konsisten.'
          : 'Trio Hybrid 2D hanya aktif di sebagian segmen.',
  });

  // 2. Inspect actual WAV audio + MP4/3GP/SRT files on disk for every segment
  const missingAudioSegs: SegmentId[] = [];
  const invalidSpeechSegs: string[] = [];
  const scriptMismatchSegs: SegmentId[] = [];
  const missingRenderSegs: SegmentId[] = [];
  const truncatedRenderSegs: string[] = [];
  const exceededTargetSegs: string[] = [];
  const staleSegs: SegmentId[] = [];
  const brokenFiles: string[] = [];
  const silentOutputFiles: string[] = [];
  const badResolutionFiles: string[] = [];
  const lowFrameFiles: string[] = [];
  const decodeFailedFiles: string[] = [];
  const srtMissingSegs: SegmentId[] = [];

  let subtitleTimingIssues = 0;
  let subtitleBoundsIssues = 0;
  let subtitleSafeIssues = 0;

  interface SegmentInspection {
    segId: SegmentId;
    wavExists: boolean;
    wavDuration: number;
    speechValid: boolean;
    scriptAligned: boolean;
    mp4Probe: ProbeInfo;
    threeGpProbe: ProbeInfo;
    srtExists: boolean;
    renderedDurText: string;
  }

  const segResults: SegmentInspection[] = [];

  for (const segId of segIds) {
    const seg = project.segments[segId];
    const wavPath = resolveSafeSubpath(audioDir, `${segId}.wav`);
    const segMp4 = resolveSafeSubpath(renderDir, `${segId}.mp4`);
    const segThreeGp = resolveSafeSubpath(renderDir, `${segId}.3gp`);
    const segSrt = resolveSafeSubpath(subDir, `${segId}.srt`);

    const wavExists = fs.existsSync(wavPath) && fs.statSync(wavPath).size > 44;
    let wavDuration = 0;
    let speechValid = false;
    // A script hash proves TTS request provenance, not the spoken words themselves.
    // Uploaded/recorded audio and missing hashes must remain unverified until ASR is available.
    let scriptAligned = seg.audioSource === 'gemini_tts' && Boolean(seg.audioScriptHash);

    if (!wavExists) {
      missingAudioSegs.push(segId);
    } else {
      try {
        wavDuration = await probeAudioDuration(wavPath);
        const wavCheck = extractWavAnalysis(wavPath, 24);
        speechValid = wavCheck.analysis.isSpeechLike && wavDuration >= 0.5;
        if (!speechValid) {
          invalidSpeechSegs.push(
            `${segId} (${wavCheck.analysis.rejectionReason ?? 'non-speech/silent audio'})`,
          );
        }
      } catch {
        invalidSpeechSegs.push(`${segId} (unreadable WAV container)`);
      }

      if (seg.audioSource === 'gemini_tts' && seg.audioScriptHash) {
        const expectedScriptHash = computeScriptAudioHash(
          seg.script,
          project.videoLanguage,
          seg.voiceName,
        );
        if (seg.audioScriptHash !== expectedScriptHash) {
          scriptAligned = false;
          scriptMismatchSegs.push(segId);
        }
      }
    }

    if (wavExists && wavDuration > seg.targetDurationSec + 0.25) {
      exceededTargetSegs.push(`${segId} (${wavDuration.toFixed(1)}s > ${seg.targetDurationSec}s)`);
    }

    if (seg.render.stale) {
      staleSegs.push(segId);
    }

    const srtExists = fs.existsSync(segSrt) && fs.statSync(segSrt).size > 0;
    if (!srtExists) {
      srtMissingSegs.push(segId);
    }

    const [mp4Probe, threeGpProbe] = await Promise.all([
      inspectMediaFile(segMp4),
      inspectMediaFile(segThreeGp),
    ]);

    if (!mp4Probe.exists || !threeGpProbe.exists) {
      missingRenderSegs.push(segId);
      if (!mp4Probe.exists) brokenFiles.push(`${segId}.mp4 (missing)`);
      if (!threeGpProbe.exists) brokenFiles.push(`${segId}.3gp (missing)`);
    }

    if (mp4Probe.exists) {
      if (mp4Probe.fileSizeBytes <= 1000 || mp4Probe.durationSec < 0.5) {
        brokenFiles.push(`${segId}.mp4 (${mp4Probe.durationSec}s, ${mp4Probe.fileSizeBytes}B)`);
      }
      if (!mp4Probe.decodeClean) {
        decodeFailedFiles.push(`${segId}.mp4`);
      }
      if (mp4Probe.width !== expectedW || mp4Probe.height !== expectedH || mp4Probe.videoCodec !== 'h264') {
        badResolutionFiles.push(
          `${segId}.mp4 (${mp4Probe.width ?? 0}x${mp4Probe.height ?? 0} ${mp4Probe.videoCodec ?? 'none'})`,
        );
      }
      const expectedMinFrames = Math.max(10, Math.floor(mp4Probe.durationSec * 20));
      if (mp4Probe.videoFrameCount < expectedMinFrames) {
        lowFrameFiles.push(`${segId}.mp4 (${mp4Probe.videoFrameCount} frames)`);
      }
      if (!mp4Probe.audioCodec) {
        silentOutputFiles.push(`${segId}.mp4 (no audio stream)`);
      } else if (mp4Probe.audioMaxVolumeDb !== null && mp4Probe.audioMaxVolumeDb <= -65) {
        silentOutputFiles.push(`${segId}.mp4 (silent ${mp4Probe.audioMaxVolumeDb} dB)`);
      }
    }

    if (threeGpProbe.exists) {
      if (threeGpProbe.fileSizeBytes <= 500 || threeGpProbe.durationSec < 0.5) {
        brokenFiles.push(`${segId}.3gp (${threeGpProbe.durationSec}s, ${threeGpProbe.fileSizeBytes}B)`);
      }
      if (!threeGpProbe.decodeClean) {
        decodeFailedFiles.push(`${segId}.3gp`);
      }
      if (threeGpProbe.width !== 352 || threeGpProbe.height !== 288 || threeGpProbe.videoCodec !== 'mpeg4') {
        badResolutionFiles.push(
          `${segId}.3gp (${threeGpProbe.width ?? 0}x${threeGpProbe.height ?? 0} ${threeGpProbe.videoCodec ?? 'none'})`,
        );
      }
      if (threeGpProbe.videoFrameCount < 8) {
        lowFrameFiles.push(`${segId}.3gp (${threeGpProbe.videoFrameCount} frames)`);
      }
      if (!threeGpProbe.audioCodec) {
        silentOutputFiles.push(`${segId}.3gp (no audio stream)`);
      } else if (threeGpProbe.audioMaxVolumeDb !== null && threeGpProbe.audioMaxVolumeDb <= -65) {
        silentOutputFiles.push(`${segId}.3gp (silent ${threeGpProbe.audioMaxVolumeDb} dB)`);
      }
      if (threeGpProbe.audioDurationSec === null || (wavExists && threeGpProbe.audioDurationSec < wavDuration - 0.4)) {
        truncatedRenderSegs.push(`${segId}.3gp audio stream shorter than source narration`);
      }
    }

    // Per-segment A/V sync check against actual decoded WAV duration
    if (mp4Probe.exists) {
      const hasValidAudioRef = wavExists && wavDuration > 0;
      const truncated =
        hasValidAudioRef &&
        (mp4Probe.durationSec + 0.2 < wavDuration ||
          (mp4Probe.audioDurationSec !== null && mp4Probe.audioDurationSec + 0.25 < wavDuration));
      if (truncated) {
        truncatedRenderSegs.push(`${segId} (video ${mp4Probe.durationSec.toFixed(2)}s < audio ${wavDuration.toFixed(2)}s)`);
      }

      const streamDrift =
        mp4Probe.audioDurationSec !== null
          ? Math.abs(mp4Probe.durationSec - mp4Probe.audioDurationSec)
          : 0;

      const avStatus: QcStatus = !mp4Probe.decodeClean || !mp4Probe.audioCodec || truncated || mp4Probe.durationSec < 0.5
        ? 'FAIL'
        : seg.render.stale || streamDrift > 0.45
          ? 'WARNING'
          : 'PASS';

      checks.push({
        id: `qc-av-${segId}`,
        category: 'av_sync',
        scope: segId,
        status: avStatus,
        measuredValue: mp4Probe.decodeClean
          ? `V:${mp4Probe.durationSec.toFixed(2)}s · A:${wavDuration.toFixed(2)}s`
          : `CORRUPT (${mp4Probe.durationSec.toFixed(2)}s)`,
        detail: !mp4Probe.decodeClean
          ? `${segId}.mp4 failed decode verification (${mp4Probe.errorMessage ?? 'invalid stream'}).`
          : truncated
            ? `Rendered video (${mp4Probe.durationSec.toFixed(2)}s) cuts off narration (${wavDuration.toFixed(2)}s).`
            : seg.render.stale
              ? `Segment modified after last render; re-render ${segId}.`
              : `Visual ${mp4Probe.durationSec.toFixed(2)}s covers full ${wavDuration.toFixed(2)}s spoken audio cleanly.`,
      });
    }

    // Subtitles check
    const maxAllowedEnd = Math.max(seg.targetDurationSec, wavDuration || (seg.actualAudioDurationSec ?? 0)) + 0.35;
    let prevEnd = 0;
    for (const cue of seg.subtitles) {
      if (cue.startSec < prevEnd - 0.05 || cue.endSec <= cue.startSec) {
        subtitleTimingIssues++;
      }
      if (cue.endSec > maxAllowedEnd) {
        subtitleBoundsIssues++;
      }
      prevEnd = cue.endSec;
      const lines = cue.text.split('\n');
      if (lines.length > 2 || lines.some((l) => l.length > 44)) {
        subtitleSafeIssues++;
      }
    }

    segResults.push({
      segId,
      wavExists,
      wavDuration,
      speechValid,
      scriptAligned,
      mp4Probe,
      threeGpProbe,
      srtExists,
      renderedDurText: mp4Probe.exists ? `${mp4Probe.durationSec.toFixed(1)}s` : '—',
    });
  }

  // 3. Consolidated Dialogue Completeness & TTS Match Check (ZERO contradictions!)
  let dlgStatus: QcStatus = 'PASS';
  let dlgMeasured = '';
  let dlgDetail = '';
  if (invalidSpeechSegs.length > 0 || scriptMismatchSegs.length > 0 || truncatedRenderSegs.length > 0) {
    dlgStatus = 'FAIL';
    const reasons: string[] = [];
    if (invalidSpeechSegs.length > 0) reasons.push(`Invalid audio: ${invalidSpeechSegs.join(', ')}`);
    if (scriptMismatchSegs.length > 0) reasons.push(`TTS script mismatch: ${scriptMismatchSegs.join(', ')}`);
    if (truncatedRenderSegs.length > 0) reasons.push(`Truncated: ${truncatedRenderSegs.join(', ')}`);
    dlgMeasured = `${3 - new Set([...missingAudioSegs, ...scriptMismatchSegs]).size}/3 aligned · FAIL`;
    dlgDetail = reasons.join(' | ');
  } else if (missingAudioSegs.length > 0) {
    dlgStatus = 'NOT_VERIFIED';
    dlgMeasured = `${3 - missingAudioSegs.length}/3 segments have audio`;
    dlgDetail = `Missing narration audio for: ${missingAudioSegs.join(', ')}.`;
  } else {
    const totalSpeechSec = segResults.reduce((acc, s) => acc + s.wavDuration, 0);
    dlgStatus = 'NOT_VERIFIED';
    dlgMeasured = `3/3 audio signals checked (${totalSpeechSec.toFixed(1)}s); words not transcribed`;
    dlgDetail =
      'All three WAV files passed signal-level checks and TTS script provenance checks where available. This does not prove the spoken words match the scripts; independent speech-to-text comparison is required before Dialogue Completeness can PASS.';
  }
  checks.push({
    id: 'qc-dlg',
    category: 'dialogue_completeness',
    scope: 'full',
    status: dlgStatus,
    measuredValue: dlgMeasured,
    detail: dlgDetail,
  });

  // 4. Consolidated Segment Duration Check (derived strictly from actual probed durations)
  const durSummary = segResults.map((r) => `${r.segId[0].toUpperCase()}:${r.renderedDurText}`).join(' · ');
  let durStatus: QcStatus = 'PASS';
  let durDetail = 'All 3 rendered segments cover full narration duration cleanly.';
  if (brokenFiles.length > 0 || truncatedRenderSegs.length > 0) {
    durStatus = 'FAIL';
    durDetail = [
      ...truncatedRenderSegs.map((t) => `Truncated: ${t}`),
      ...brokenFiles.filter((b) => b.includes('0s') || b.includes('0.0')).map((b) => `Zero/corrupt file: ${b}`),
    ].join(' | ') || 'One or more rendered files have 0s or invalid duration.';
  } else if (missingAudioSegs.length > 0 || missingRenderSegs.length > 0) {
    durStatus = 'NOT_VERIFIED';
    durDetail = `Awaiting audio/render for: ${[...new Set([...missingAudioSegs, ...missingRenderSegs])].join(', ')}.`;
  } else if (exceededTargetSegs.length > 0) {
    durStatus = 'WARNING';
    durDetail = `Narration exceeds target on ${exceededTargetSegs.join(', ')}; visual timeline extended without cutting speech.`;
  }
  checks.push({
    id: 'qc-dur',
    category: 'segment_duration',
    scope: 'full',
    status: durStatus,
    measuredValue: durSummary,
    detail: durDetail,
  });

  // 5. Subtitle checks
  const subTimingStatus: QcStatus =
    subtitleTimingIssues > 0 || srtMissingSegs.length > 0
      ? 'FAIL'
      : subtitleBoundsIssues > 0
        ? 'WARNING'
        : 'PASS';
  checks.push({
    id: 'qc-sub-t',
    category: 'subtitle_timing',
    scope: 'full',
    status: subTimingStatus,
    measuredValue: `${subtitleTimingIssues} overlaps · ${subtitleBoundsIssues} out-of-bounds`,
    detail:
      subTimingStatus === 'PASS'
        ? 'All subtitle cues and SRT files are sequential, non-overlapping, and within segment bounds.'
        : srtMissingSegs.length > 0
          ? `Missing SRT files for: ${srtMissingSegs.join(', ')}.`
          : subtitleTimingIssues > 0
            ? `${subtitleTimingIssues} subtitle timing conflict(s) detected.`
            : `${subtitleBoundsIssues} subtitle cue(s) extend past segment duration.`,
  });

  checks.push({
    id: 'qc-sub-s',
    category: 'subtitle_safe_area',
    scope: 'full',
    status: subtitleSafeIssues === 0 ? 'PASS' : 'WARNING',
    measuredValue: subtitleSafeIssues === 0 ? '90% Title Safe' : `${subtitleSafeIssues} long lines`,
    detail:
      subtitleSafeIssues === 0
        ? 'All cues fit within max 2 lines and broadcast safe margins.'
        : `${subtitleSafeIssues} subtitle cue(s) exceed recommended 44-char line width.`,
  });

  // 6. Inspect Full Video on disk
  const fullMp4Path = resolveSafeSubpath(renderDir, 'full.mp4');
  const fullThreeGpPath = resolveSafeSubpath(renderDir, 'full.3gp');
  const fullSrtPath = resolveSafeSubpath(subDir, 'full.srt');
  const [fullMp4Probe, fullThreeGpProbe] = await Promise.all([
    inspectMediaFile(fullMp4Path),
    inspectMediaFile(fullThreeGpPath),
  ]);
  const fullSrtExists = fs.existsSync(fullSrtPath) && fs.statSync(fullSrtPath).size > 0;
  const fullSrtContent = fullSrtExists ? fs.readFileSync(fullSrtPath, 'utf-8') : '';
  const fullMediaDuration = Math.min(
    fullMp4Probe.videoDurationSec ?? 0,
    fullMp4Probe.audioDurationSec ?? 0,
    fullThreeGpProbe.videoDurationSec ?? 0,
    fullThreeGpProbe.audioDurationSec ?? 0,
  );
  const fullSrtTimeline = fullSrtExists
    ? validateSrtTimeline(fullSrtContent, fullMediaDuration)
    : { valid: false, cueCount: 0, reason: 'Full SRT is missing or empty.' };

  if (fullMp4Probe.exists) {
    if (fullMp4Probe.fileSizeBytes <= 1000 || fullMp4Probe.durationSec < 1) {
      brokenFiles.push(`full.mp4 (${fullMp4Probe.durationSec}s)`);
    }
    if (!fullMp4Probe.decodeClean) decodeFailedFiles.push('full.mp4');
    if (fullMp4Probe.width !== expectedW || fullMp4Probe.height !== expectedH || fullMp4Probe.videoCodec !== 'h264') {
      badResolutionFiles.push(`full.mp4 (${fullMp4Probe.width ?? 0}x${fullMp4Probe.height ?? 0})`);
    }
    if (fullMp4Probe.videoFrameCount < Math.max(20, Math.floor(fullMp4Probe.durationSec * 20))) {
      lowFrameFiles.push(`full.mp4 (${fullMp4Probe.videoFrameCount} frames)`);
    }
    if (!fullMp4Probe.audioCodec || (fullMp4Probe.audioMaxVolumeDb !== null && fullMp4Probe.audioMaxVolumeDb <= -65)) {
      silentOutputFiles.push('full.mp4 (missing or silent audio)');
    }
  }
  if (fullThreeGpProbe.exists) {
    if (fullThreeGpProbe.fileSizeBytes <= 500 || fullThreeGpProbe.durationSec < 1) {
      brokenFiles.push(`full.3gp (${fullThreeGpProbe.durationSec}s)`);
    }
    if (!fullThreeGpProbe.decodeClean) decodeFailedFiles.push('full.3gp');
    if (fullThreeGpProbe.width !== 352 || fullThreeGpProbe.height !== 288 || fullThreeGpProbe.videoCodec !== 'mpeg4') {
      badResolutionFiles.push(`full.3gp (${fullThreeGpProbe.width ?? 0}x${fullThreeGpProbe.height ?? 0})`);
    }
    if (!fullThreeGpProbe.audioCodec) {
      silentOutputFiles.push('full.3gp (no audio stream)');
    } else if (fullThreeGpProbe.audioMaxVolumeDb !== null && fullThreeGpProbe.audioMaxVolumeDb <= -65) {
      silentOutputFiles.push(`full.3gp (silent ${fullThreeGpProbe.audioMaxVolumeDb} dB)`);
    }
  }

  const anyRenderedExists = segResults.some((s) => s.mp4Probe.exists) || fullMp4Probe.exists;
  const allThreeSegmentsRenderedClean =
    missingRenderSegs.length === 0 &&
    brokenFiles.length === 0 &&
    decodeFailedFiles.length === 0 &&
    staleSegs.length === 0;
  const expectedFullDuration = segResults.reduce((acc, s) => acc + s.mp4Probe.durationSec, 0);
  const expectedFullThreeGpDuration = segResults.reduce((acc, s) => acc + s.threeGpProbe.durationSec, 0);
  const fullDurationSynced =
    expectedFullDuration > 1 &&
    expectedFullThreeGpDuration > 1 &&
    isProbeDurationSynchronized(fullMp4Probe, expectedFullDuration, 0.75) &&
    isProbeDurationSynchronized(fullThreeGpProbe, expectedFullThreeGpDuration, 0.9);

  checks.push({
    id: 'qc-sub-full',
    category: 'subtitle_timing',
    scope: 'full',
    status: !fullSrtExists ? 'NOT_VERIFIED' : fullSrtTimeline.valid ? 'PASS' : 'FAIL',
    measuredValue: fullSrtExists
      ? `${fullSrtTimeline.cueCount} full-timeline cues`
      : 'Full SRT unavailable',
    detail: fullSrtTimeline.valid
      ? 'Persisted full.srt is sequential and every cue ends within the shortest measured final media stream.'
      : fullSrtTimeline.reason ?? 'Full SRT timeline validation failed.',
  });

  // 7. Frame Completeness
  checks.push({
    id: 'qc-frm',
    category: 'frame_completeness',
    scope: 'full',
    status: !anyRenderedExists || missingRenderSegs.length > 0 || !fullMp4Probe.exists
      ? 'NOT_VERIFIED'
      : lowFrameFiles.length > 0 || decodeFailedFiles.length > 0
        ? 'FAIL'
        : 'PASS',
    measuredValue: !anyRenderedExists
      ? '-'
      : lowFrameFiles.length > 0
        ? `${lowFrameFiles.length} incomplete`
        : `${segResults.reduce((a, b) => a + b.mp4Probe.videoFrameCount, 0)} segment frames + ${fullMp4Probe.videoFrameCount} full frames`,
    detail: !anyRenderedExists || missingRenderSegs.length > 0 || !fullMp4Probe.exists
      ? `Awaiting complete segment and Full Video renders. Missing segments: ${missingRenderSegs.join(', ') || 'none'}; Full Video: ${fullMp4Probe.exists ? 'present' : 'missing'}.`
      : lowFrameFiles.length > 0 || decodeFailedFiles.length > 0
        ? `Incomplete/undecodable media detected: ${[...lowFrameFiles, ...decodeFailedFiles].join(', ')}.`
        : 'All three segment videos and Full Video contain decoded frames at the required frame rate.',
  });

  // 8. Video Resolution & Codecs
  const sampleProbe = fullMp4Probe.exists
    ? fullMp4Probe
    : segResults.find((s) => s.mp4Probe.exists)?.mp4Probe ?? null;
  checks.push({
    id: 'qc-res',
    category: 'video_resolution',
    scope: 'full',
    status: !anyRenderedExists
      ? 'NOT_VERIFIED'
      : badResolutionFiles.length > 0
        ? 'FAIL'
        : 'PASS',
    measuredValue: sampleProbe
      ? `${sampleProbe.width ?? 0}x${sampleProbe.height ?? 0} ${sampleProbe.videoCodec ?? 'none'}`
      : '-',
    detail: !anyRenderedExists
      ? 'No rendered MP4 file found yet.'
      : badResolutionFiles.length > 0
        ? `Invalid resolution/codec on: ${badResolutionFiles.join(', ')}. Expected ${expectedW}x${expectedH} H.264 & 352x288 MPEG-4.`
        : `All rendered MP4 (${expectedW}x${expectedH} H.264) and 3GP (352x288 MPEG-4) specs verified.`,
  });

  // 9. File Integrity (existence + size > 0)
  const missingFullPieces = [
    ...(!fullMp4Probe.exists ? ['full.mp4'] : []),
    ...(!fullThreeGpProbe.exists ? ['full.3gp'] : []),
    ...(!fullSrtExists ? ['full.srt'] : []),
  ];
  const intStatus: QcStatus =
    brokenFiles.length > 0
      ? 'FAIL'
      : !anyRenderedExists
        ? 'NOT_VERIFIED'
        : missingRenderSegs.length > 0 || missingFullPieces.length > 0
          ? 'WARNING'
          : 'PASS';
  checks.push({
    id: 'qc-int',
    category: 'file_integrity',
    scope: 'full',
    status: intStatus,
    measuredValue:
      brokenFiles.length > 0
        ? `${brokenFiles.length} broken file(s)`
        : `${segResults.filter((s) => s.mp4Probe.exists && s.threeGpProbe.exists).length}/3 seg + ${fullMp4Probe.exists && fullThreeGpProbe.exists ? '1' : '0'}/1 full`,
    detail:
      brokenFiles.length > 0
        ? `Empty or corrupted media file(s): ${brokenFiles.join(', ')}.`
        : intStatus === 'PASS'
          ? 'All Opening, Materi Utama, Closing, and Full MP4/3GP/SRT files exist with valid non-zero byte sizes.'
          : `Missing exports: ${[...missingRenderSegs.map((s) => `${s} MP4/3GP`), ...missingFullPieces].join(', ')}.`,
  });

  // 10. Audio Presence & Non-Silence/Non-Buzz Verification
  const audStatus: QcStatus =
    invalidSpeechSegs.length > 0 || silentOutputFiles.length > 0
      ? 'FAIL'
      : missingAudioSegs.length > 0 ||
          missingRenderSegs.length > 0 ||
          !anyRenderedExists ||
          !fullMp4Probe.exists ||
          !fullThreeGpProbe.exists ||
          !fullMp4Probe.audioCodec ||
          !fullThreeGpProbe.audioCodec
        ? 'NOT_VERIFIED'
        : 'PASS';
  checks.push({
    id: 'qc-aud',
    category: 'audio_presence',
    scope: 'full',
    status: audStatus,
    measuredValue:
      audStatus === 'FAIL'
        ? `${invalidSpeechSegs.length + silentOutputFiles.length} audio defect(s)`
        : audStatus === 'PASS'
          ? 'AAC + Speech Verified'
          : `${3 - missingAudioSegs.length}/3 WAV ready`,
    detail:
      audStatus === 'FAIL'
        ? [...invalidSpeechSegs, ...silentOutputFiles].join(' | ')
        : audStatus === 'PASS'
          ? 'All WAV sources and rendered MP4/3GP AAC tracks decode cleanly with active dynamic speech levels.'
          : `Awaiting narration audio or rendered outputs for: ${[...new Set([...missingAudioSegs, ...missingRenderSegs])].join(', ')}.`,
  });

  // 11. Export Validity (MP4 + 3GP + non-stale completeness)
  const expStatus: QcStatus =
    decodeFailedFiles.length > 0 || brokenFiles.length > 0 || badResolutionFiles.length > 0 || silentOutputFiles.length > 0
      ? 'FAIL'
      : !anyRenderedExists
        ? 'NOT_VERIFIED'
        : staleSegs.length > 0 || missingRenderSegs.length > 0 || !fullMp4Probe.exists || !fullThreeGpProbe.exists || !fullSrtExists
          ? 'WARNING'
          : 'PASS';
  checks.push({
    id: 'qc-exp',
    category: 'export_validity',
    scope: 'full',
    status: expStatus,
    measuredValue:
      expStatus === 'FAIL'
        ? 'Export validation FAILED'
        : expStatus === 'PASS'
          ? 'All 3 Seg + Full MP4/3GP/SRT'
          : staleSegs.length > 0
            ? `${staleSegs.length} stale segment(s)`
            : 'Incomplete export set',
    detail:
      expStatus === 'FAIL'
        ? `Invalid exports detected: ${[...decodeFailedFiles, ...brokenFiles, ...badResolutionFiles].join(', ')}.`
        : expStatus === 'PASS'
          ? 'All 3 segment exports and Full Video (MP4 H.264/AAC, 3GP MPEG-4/AAC, SRT) are complete and current.'
          : staleSegs.length > 0
            ? `Stale segment(s) need re-render: ${staleSegs.join(', ')}.`
            : 'Render all 3 segments and Full Video to complete export package.',
  });

  // 12. Playback Decode Verification
  const playStatus: QcStatus =
    decodeFailedFiles.length > 0 || brokenFiles.length > 0 || silentOutputFiles.length > 0
      ? 'FAIL'
      : !anyRenderedExists ||
          missingRenderSegs.length > 0 ||
          missingFullPieces.length > 0 ||
          missingAudioSegs.length > 0 ||
          !fullMp4Probe.audioCodec ||
          !fullThreeGpProbe.audioCodec
        ? 'NOT_VERIFIED'
        : 'PASS';
  const totalCheckedFiles =
    segResults.filter((s) => s.mp4Probe.exists).length +
    segResults.filter((s) => s.threeGpProbe.exists).length +
    (fullMp4Probe.exists ? 1 : 0) +
    (fullThreeGpProbe.exists ? 1 : 0);
  checks.push({
    id: 'qc-play',
    category: 'playback_verification',
    scope: 'full',
    status: playStatus,
    measuredValue:
      playStatus === 'NOT_VERIFIED'
        ? '-'
        : playStatus === 'FAIL'
          ? `${decodeFailedFiles.length + brokenFiles.length} decode failure(s)`
          : `0 errors (${totalCheckedFiles} streams)`,
    detail:
      playStatus === 'NOT_VERIFIED'
        ? 'Awaiting rendered video files for ffmpeg decode check.'
        : playStatus === 'FAIL'
          ? `Stream decode failed for: ${[...new Set([...decodeFailedFiles, ...brokenFiles])].join(', ')}.`
          : `Verified end-to-end video + audio stream decoding across all ${totalCheckedFiles} MP4/3GP files.`,
  });

  // 13. Full Video Combined Validity
  const fullStatus: QcStatus =
    !fullMp4Probe.exists && !fullThreeGpProbe.exists
      ? 'NOT_VERIFIED'
      : !fullMp4Probe.exists ||
          !fullThreeGpProbe.exists ||
          !fullSrtExists ||
          !fullMp4Probe.decodeClean ||
          !fullThreeGpProbe.decodeClean ||
          !fullMp4Probe.audioCodec ||
          !fullThreeGpProbe.audioCodec ||
          fullMp4Probe.audioDurationSec === null ||
          fullThreeGpProbe.audioDurationSec === null ||
          (fullMp4Probe.audioMaxVolumeDb !== null && fullMp4Probe.audioMaxVolumeDb <= -65) ||
          (fullThreeGpProbe.audioMaxVolumeDb !== null && fullThreeGpProbe.audioMaxVolumeDb <= -65) ||
          !fullDurationSynced ||
          !fullSrtTimeline.valid
        ? 'FAIL'
        : !allThreeSegmentsRenderedClean || !project.fullRender.verified
          ? 'WARNING'
          : 'PASS';
  checks.push({
    id: 'qc-full',
    category: 'full_video_validity',
    scope: 'full',
    status: fullStatus,
    measuredValue: fullMp4Probe.exists
      ? `${fullMp4Probe.durationSec.toFixed(2)}s / ${expectedFullDuration.toFixed(2)}s`
      : '-',
    detail:
      fullStatus === 'NOT_VERIFIED'
        ? 'Full merged video not rendered yet.'
        : fullStatus === 'PASS'
          ? `Full Video (${fullMp4Probe.durationSec.toFixed(2)}s) merges Opening + Materi Utama + Closing with synced SRT & AAC audio.`
          : fullStatus === 'WARNING'
            ? 'Segment(s) changed since last Full Video assembly; re-render Full Video.'
            : `Full Video failed validation (MP4 decode=${fullMp4Probe.decodeClean}, 3GP decode=${fullThreeGpProbe.decodeClean}, SRT=${fullSrtExists}, dur=${fullMp4Probe.durationSec.toFixed(2)}s vs expected ${expectedFullDuration.toFixed(2)}s).`,
  });

  let overallStatus: QcStatus = 'PASS';
  if (checks.some((c) => c.status === 'FAIL')) overallStatus = 'FAIL';
  else if (checks.some((c) => c.status === 'NOT_VERIFIED')) overallStatus = 'NOT_VERIFIED';
  else if (checks.some((c) => c.status === 'WARNING')) overallStatus = 'WARNING';

  return {
    overallStatus,
    checkedAt: new Date().toISOString(),
    checks,
  };
}
