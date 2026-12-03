import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  BackdropPreset,
  LanguageCode,
  MASTER_BLUEPRINTS,
  OFFICIAL_ASSETS,
  OFFICIAL_PERSONA,
  QualityReport,
  SegmentId,
  SubtitleCue,
  VideoAspectRatio,
  VideoProject,
  VideoSegment,
} from '../src/types/studio.ts';
import { buildDefaultTrioScene } from '../src/types/trio.ts';
import { writeSubtitleFiles } from './audioEngine.ts';

export const APP_ROOT = process.cwd();
export const STORAGE_ROOT = path.resolve(APP_ROOT, 'storage');
export const PROJECTS_DIR = path.resolve(STORAGE_ROOT, 'projects');
export const ASSETS_DIR = path.resolve(STORAGE_ROOT, 'assets');

export function ensureStorageDirs(): void {
  fs.mkdirSync(PROJECTS_DIR, { recursive: true });
  fs.mkdirSync(ASSETS_DIR, { recursive: true });
}

export function resolveSafeProjectDir(projectId: string): string {
  const sanitized = projectId.replace(/[^a-zA-Z0-9_-]/g, '');
  if (!sanitized || sanitized !== projectId) {
    throw new Error('Invalid project identifier.');
  }
  const resolved = path.resolve(PROJECTS_DIR, sanitized);
  if (!resolved.startsWith(PROJECTS_DIR + path.sep)) {
    throw new Error('Invalid project path boundary.');
  }
  return resolved;
}

export function resolveSafeSubpath(baseDir: string, ...segments: string[]): string {
  const resolved = path.resolve(baseDir, ...segments);
  const normalizedBase = path.resolve(baseDir);
  if (resolved !== normalizedBase && !resolved.startsWith(normalizedBase + path.sep)) {
    throw new Error('Path escapes allowed directory.');
  }
  return resolved;
}

export function resolvePublicAssetFile(assetUrl: string): string {
  const cleanUrl = assetUrl.split('?')[0];
  if (cleanUrl.startsWith('/src/assets/')) {
    const rel = cleanUrl.replace(/^\/+/, '');
    const candidate = path.resolve(APP_ROOT, rel);
    if (candidate.startsWith(path.resolve(APP_ROOT, 'src', 'assets') + path.sep) && fs.existsSync(candidate)) {
      return candidate;
    }
  }
  if (cleanUrl.startsWith('/assets/')) {
    const rel = cleanUrl.replace(/^\/+/, '');
    const candidate = path.resolve(APP_ROOT, 'public', rel);
    if (candidate.startsWith(path.resolve(APP_ROOT, 'public', 'assets') + path.sep) && fs.existsSync(candidate)) {
      return candidate;
    }
  }
  if (cleanUrl.startsWith('/api/assets/')) {
    const filename = path.basename(cleanUrl);
    const candidate = path.resolve(ASSETS_DIR, filename);
    if (candidate.startsWith(ASSETS_DIR + path.sep) && fs.existsSync(candidate)) {
      return candidate;
    }
  }
  const fallbackRel = OFFICIAL_ASSETS.portraitFallback.replace(/^\/+/, '');
  return path.resolve(APP_ROOT, fallbackRel);
}

export function computeFileHash(filePath: string): string {
  if (!fs.existsSync(filePath)) return 'missing';
  const buf = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(buf).digest('hex').slice(0, 16);
}

export function buildAutoSubtitles(
  script: string,
  durationSec: number,
  lang: LanguageCode,
  energyEnvelope?: number[],
): SubtitleCue[] {
  const cleaned = script.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];

  const maxCharsPerCue = lang === 'ja' || lang === 'ko' ? 28 : 68;
  const maxCharsPerLine = lang === 'ja' || lang === 'ko' ? 14 : 36;

  // Split by sentence punctuation first
  const rawSentences = cleaned
    .split(/(?<=[.!?。！？؟])\s*/u)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  for (const sentence of rawSentences) {
    if (sentence.length <= maxCharsPerCue) {
      chunks.push(sentence);
      continue;
    }
    if (lang === 'ja') {
      for (let i = 0; i < sentence.length; i += maxCharsPerCue) {
        chunks.push(sentence.slice(i, i + maxCharsPerCue));
      }
    } else {
      const words = sentence.split(' ');
      let current = '';
      for (const w of words) {
        if ((current + ' ' + w).trim().length > maxCharsPerCue && current) {
          chunks.push(current.trim());
          current = w;
        } else {
          current = (current + ' ' + w).trim();
        }
      }
      if (current) chunks.push(current.trim());
    }
  }

  const wrapTwoLines = (text: string): string => {
    if (text.length <= maxCharsPerLine) return text;
    if (lang === 'ja') {
      const mid = Math.ceil(text.length / 2);
      return `${text.slice(0, mid)}\n${text.slice(mid)}`;
    }
    const words = text.split(' ');
    let line1 = '';
    let line2 = '';
    for (const w of words) {
      if ((line1 + ' ' + w).trim().length <= maxCharsPerLine || !line1) {
        line1 = (line1 + ' ' + w).trim();
      } else {
        line2 = (line2 + ' ' + w).trim();
      }
    }
    return line2 ? `${line1}\n${line2}` : line1;
  };

  const totalWeight = chunks.reduce((acc, c) => acc + Math.max(c.length, 4), 0);
  const safeDuration = Math.max(durationSec, 1);
  const fps = 24;
  const minCueSpan = Math.min(0.45, safeDuration / Math.max(chunks.length * 1.25, 1));

  // Normalize spans cleanly so cumulative duration equals safeDuration and no cue gets starved
  const rawSpans = chunks.map((chunk) =>
    Math.max(minCueSpan, safeDuration * (Math.max(chunk.length, 4) / totalWeight)),
  );
  const rawTotal = rawSpans.reduce((a, b) => a + b, 0);
  const normSpans = rawSpans.map((s) => (s / rawTotal) * safeDuration);

  const boundaries: number[] = [0];
  let acc = 0;
  for (let i = 0; i < normSpans.length - 1; i++) {
    acc += normSpans[i];
    boundaries.push(acc);
  }
  boundaries.push(safeDuration);

  // Snap interior boundaries toward low-energy pauses while preserving >= minCueSpan
  if (energyEnvelope && energyEnvelope.length >= 10) {
    for (let i = 1; i < boundaries.length - 1; i++) {
      const ideal = boundaries[i];
      const minAllowed = boundaries[i - 1] + minCueSpan;
      const maxAllowed = boundaries[i + 1] - minCueSpan;
      if (maxAllowed <= minAllowed) continue;
      const windowRadius = 0.4;
      const startIdx = Math.max(0, Math.floor(Math.max(minAllowed, ideal - windowRadius) * fps));
      const endIdx = Math.min(
        energyEnvelope.length - 1,
        Math.ceil(Math.min(maxAllowed, ideal + windowRadius) * fps),
      );
      let bestIdx = -1;
      let lowestEnergy = 0.14;
      for (let idx = startIdx; idx <= endIdx; idx++) {
        if (energyEnvelope[idx] < lowestEnergy) {
          lowestEnergy = energyEnvelope[idx];
          bestIdx = idx;
        }
      }
      if (bestIdx >= 0) {
        const candidate = bestIdx / fps;
        if (candidate >= minAllowed && candidate <= maxAllowed) {
          boundaries[i] = candidate;
        }
      }
    }
  }

  return chunks.map((chunk, idx) => {
    const startSec = Number(boundaries[idx].toFixed(2));
    const endSec = Number(
      (idx === chunks.length - 1
        ? safeDuration
        : Math.max(startSec + 0.05, boundaries[idx + 1])
      ).toFixed(2),
    );
    return {
      id: `cue-${idx + 1}`,
      startSec,
      endSec,
      text: wrapTwoLines(chunk),
    };
  });
}

export function createEmptyQualityReport(): QualityReport {
  return {
    overallStatus: 'NOT_VERIFIED',
    checkedAt: null,
    checks: [
      { id: 'qc-av', category: 'av_sync', scope: 'full', status: 'NOT_VERIFIED', measuredValue: '-', detail: 'Awaiting render verification' },
      { id: 'qc-dlg', category: 'dialogue_completeness', scope: 'full', status: 'NOT_VERIFIED', measuredValue: '-', detail: 'Awaiting audio analysis' },
      { id: 'qc-sub-t', category: 'subtitle_timing', scope: 'full', status: 'NOT_VERIFIED', measuredValue: '-', detail: 'Awaiting subtitle timing check' },
      { id: 'qc-sub-s', category: 'subtitle_safe_area', scope: 'full', status: 'NOT_VERIFIED', measuredValue: '-', detail: 'Awaiting safe area check' },
      { id: 'qc-char', category: 'character_consistency', scope: 'full', status: 'NOT_VERIFIED', measuredValue: '-', detail: 'Awaiting reference check' },
      { id: 'qc-trio', category: 'trio_consistency', scope: 'full', status: 'NOT_VERIFIED', measuredValue: '-', detail: 'Awaiting Trio character & dialogue check' },
      { id: 'qc-dur', category: 'segment_duration', scope: 'full', status: 'NOT_VERIFIED', measuredValue: '-', detail: 'Awaiting segment duration check' },
      { id: 'qc-frm', category: 'frame_completeness', scope: 'full', status: 'NOT_VERIFIED', measuredValue: '-', detail: 'Awaiting frame count decode check' },
      { id: 'qc-res', category: 'video_resolution', scope: 'full', status: 'NOT_VERIFIED', measuredValue: '-', detail: 'Awaiting ffprobe check' },
      { id: 'qc-int', category: 'file_integrity', scope: 'full', status: 'NOT_VERIFIED', measuredValue: '-', detail: 'Awaiting file integrity check' },
      { id: 'qc-aud', category: 'audio_presence', scope: 'full', status: 'NOT_VERIFIED', measuredValue: '-', detail: 'Awaiting audio stream check' },
      { id: 'qc-exp', category: 'export_validity', scope: 'full', status: 'NOT_VERIFIED', measuredValue: '-', detail: 'Awaiting MP4/3GP export verification' },
      { id: 'qc-play', category: 'playback_verification', scope: 'full', status: 'NOT_VERIFIED', measuredValue: '-', detail: 'Awaiting decode playback verification' },
      { id: 'qc-full', category: 'full_video_validity', scope: 'full', status: 'NOT_VERIFIED', measuredValue: '-', detail: 'Awaiting Full Video export verification' },
    ],
  };
}

function emptyRenderArtifact() {
  return {
    mp4Url: null,
    threeGpUrl: null,
    srtUrl: null,
    mp4FileSizeBytes: 0,
    threeGpFileSizeBytes: 0,
    actualRenderedDurationSec: null,
    audioDurationSec: null,
    videoFrameCount: null,
    mp4Resolution: null,
    threeGpResolution: null,
    mp4Codec: null,
    threeGpCodec: null,
    audioCodec: null,
    renderedAt: null,
    renderMethod: null,
    encodingStatus: 'not_rendered' as const,
    encodingError: null,
    verified: false,
  };
}

export function buildInitialProject(params: {
  id: string;
  title: string;
  subject: string;
  gradeLevel: string;
  aspectRatio?: VideoAspectRatio;
  videoLanguage: LanguageCode;
  subtitleLanguage?: LanguageCode;
  pilotPreset?: boolean;
}): VideoProject {
  const aspectRatio: VideoAspectRatio = params.aspectRatio ?? '9:16';
  const blueprint = MASTER_BLUEPRINTS[params.videoLanguage];
  const openingScript = blueprint.opening(params.subject);
  const closingScript = blueprint.closing();
  const mainScript = params.pilotPreset
    ? `Pernah mikir nggak gaes, jantung kita itu sekecil kepalan tangan tapi kerjanya non-stop 24 jam tanpa minta lembur? Organ jantung memompa darah kaya oksigen lewat pembuluh nadi ke seluruh tubuh, lalu pembuluh balik membawanya kembali ke paru-paru untuk diisi oksigen lagi. Nah kuis cepat: pembuluh darah yang membawa darah keluar dari jantung namanya apa? Arteri! Jangan sampai ketukar sama vena ya gaes!`
    : params.videoLanguage === 'id'
      ? `Pada sesi ini, Pak Guru Aidan membedah konsep inti dari ${params.subject}. Pertama, pahami prinsip dasar dan hubungan sebab-akibat di balik fenomena ini secara akurat. Kedua, lihat bagaimana konsep ini terjadi di kehidupan sehari-hari—belajar boleh serius, tapi nggak perlu bikin kening berkerut! Ketiga, yuk uji logika kita lewat satu studi kasus cepat supaya pemahaman makin mantap.`
      : params.videoLanguage === 'su'
        ? `Dina sési ieu, Pak Guru Aidan ngabahas konsép utama ngeunaan ${params.subject}. Kahiji, pahami prinsip dasar jeung hubungan sabab-akibatna kalayan akurat. Kadua, perhatikeun kumaha éta konsép diterapkeun dina kahirupan sapopoé. Katilu, hayu urang uji pamahaman urang ku conto praktis supaya langkung mantep.`
        : `In this core lesson on ${params.subject}, we break down three essential pillars with clarity and humor. First, we establish the foundational scientific principle accurately. Second, we connect it to everyday observation so learning feels vivid, never dull. Third, we test our reasoning with a quick conceptual check.`;

  const portraitPath = resolvePublicAssetFile(OFFICIAL_ASSETS.portrait);
  const portraitHash = computeFileHash(portraitPath);
  const now = new Date().toISOString();

  const makeSegment = (
    id: SegmentId,
    title: string,
    script: string,
    slideTitle: string,
    slideBullets: string[],
    targetDurationSec: number,
    locked: boolean,
    backdrop: BackdropPreset,
  ): VideoSegment => ({
    id,
    title,
    script,
    slideTitle,
    slideBullets,
    masterBlueprintLocked: locked,
    targetDurationSec,
    paceRate: 1.0,
    voiceName: 'Charon',
    audioUrl: null,
    audioSource: 'none',
    audioScriptHash: null,
    audioAnalysis: null,
    actualAudioDurationSec: null,
    energyEnvelope: [],
    lipSyncMethod: 'none',
    subtitles: buildAutoSubtitles(script, targetDurationSec, params.subtitleLanguage ?? params.videoLanguage),
    animation: {
      backdrop,
      expression: id === 'opening' ? 'welcoming' : id === 'main' ? 'teaching' : 'encouraging',
      gestureIntensity: id === 'main' ? 0.75 : 0.6,
      blinkRatePerMin: 16,
      transitionIn: id === 'opening' ? 'crossfade' : 'slide',
      showSlideCard: true,
      presenterPosition: aspectRatio === '9:16' ? 'center' : 'left',
    },
    trioScene: buildDefaultTrioScene(id, params.subject, params.videoLanguage, targetDurationSec, backdrop),
    render: emptyRenderArtifact(),
  });

  const openingBullets = params.pilotPreset
    ? [
        'Hook: Jantung Kerja 24 Jam Non-Stop!',
        OFFICIAL_PERSONA.lowerThird,
        `${params.gradeLevel} · ${OFFICIAL_PERSONA.slogan}`,
      ]
    : [
        OFFICIAL_PERSONA.lowerThird,
        OFFICIAL_PERSONA.slogan,
        `${params.gradeLevel} · LILE 2D`,
      ];

  const mainBullets = params.pilotPreset
    ? [
        '01. Organ Jantung & Pompa Darah',
        '02. Arteri (Keluar) vs Vena (Kembali)',
        '03. Kuis Cepat: Aliran Oksigen Tubuh',
      ]
    : [
        '01. Prinsip Dasar & Fakta Ilmiah',
        '02. Observasi & Contoh Nyata (LILE)',
        '03. Kuis Singkat & Berpikir Kritis',
      ];

  return {
    id: params.id,
    title: params.title,
    subject: params.subject,
    gradeLevel: params.gradeLevel,
    aspectRatio,
    videoLanguage: params.videoLanguage,
    subtitleLanguage: params.subtitleLanguage ?? params.videoLanguage,
    referencePortraitUrl: OFFICIAL_ASSETS.portrait,
    referencePortraitHash: portraitHash,
    landmarkCalibration: {
      eyeYRatio: 0.248,
      eyeSpreadRatio: 0.068,
      mouthYRatio: 0.356,
    },
    createdAt: now,
    updatedAt: now,
    segments: {
      opening: makeSegment(
        'opening',
        blueprint.openingTitle,
        openingScript,
        params.title,
        openingBullets,
        15,
        true,
        'knowledge_library',
      ),
      main: makeSegment(
        'main',
        'Materi Utama',
        mainScript,
        params.subject,
        mainBullets,
        30,
        false,
        'science_lab',
      ),
      closing: makeSegment(
        'closing',
        blueprint.closingTitle,
        closingScript,
        'LIYCEUM | IX',
        [
          'Kesimpulan & Penutup Resmi',
          OFFICIAL_PERSONA.lowerThird,
          'Sekelekton — Episode Berikutnya',
        ],
        15,
        true,
        'history_gallery',
      ),
    },
    fullRender: {
      mp4Url: null,
      threeGpUrl: null,
      srtUrl: null,
      mp4FileSizeBytes: 0,
      threeGpFileSizeBytes: 0,
      actualRenderedDurationSec: null,
      audioDurationSec: null,
      videoFrameCount: null,
      mp4Resolution: null,
      threeGpResolution: null,
      mp4Codec: null,
      threeGpCodec: null,
      audioCodec: null,
      encodingStatus: 'not_rendered',
      encodingError: null,
      renderedAt: null,
      verified: false,
    },
    qualityReport: createEmptyQualityReport(),
  };
}

function hydrateProjectDefaults(parsed: VideoProject): VideoProject {
  if (!parsed.aspectRatio) parsed.aspectRatio = '16:9';
  (['opening', 'main', 'closing'] as SegmentId[]).forEach((segId) => {
    const seg = parsed.segments[segId];
    if (!seg) return;
    if (!seg.trioScene) {
      seg.trioScene = buildDefaultTrioScene(
        segId,
        parsed.subject,
        parsed.videoLanguage,
        seg.targetDurationSec,
        seg.animation?.backdrop,
      );
    } else if (!seg.trioScene.presentationProps) {
      const def = buildDefaultTrioScene(
        segId,
        parsed.subject,
        parsed.videoLanguage,
        seg.targetDurationSec,
        seg.animation?.backdrop,
      );
      seg.trioScene.presentationProps = def.presentationProps;
    }
  });
  return parsed;
}

export function readProjectsFromDirectory(projectsDir: string): VideoProject[] {
  const entries = fs.readdirSync(projectsDir, { withFileTypes: true });
  const projectEntries = entries.filter((entry) => entry.isDirectory());
  const projects: VideoProject[] = [];

  for (const entry of projectEntries) {
    const jsonPath = path.resolve(projectsDir, entry.name, 'project.json');
    if (!fs.existsSync(jsonPath)) {
      throw new Error(`Project data is missing: ${entry.name}/project.json. The project folder was preserved; no fallback data was created.`);
    }

    try {
      const raw = fs.readFileSync(jsonPath, 'utf-8');
      const parsed = hydrateProjectDefaults(JSON.parse(raw) as VideoProject);
      if (!parsed || typeof parsed.id !== 'string' || !parsed.id || !parsed.segments) {
        throw new Error('Project JSON does not contain the required project structure.');
      }
      projects.push(parsed);
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      throw new Error(`Unable to load project "${entry.name}": ${detail}. Original data was left untouched; no demo fallback was created.`);
    }
  }
  return projects.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function listProjects(): VideoProject[] {
  ensureStorageDirs();
  const entries = fs.readdirSync(PROJECTS_DIR, { withFileTypes: true });
  const projectDirectories = entries.filter((entry) => entry.isDirectory());
  if (projectDirectories.length > 0) {
    return readProjectsFromDirectory(PROJECTS_DIR);
  }
  const projects: VideoProject[] = [];
    const starter = buildInitialProject({
      id: 'proj-liyceum-demo-01',
      title: 'Mengenal Sistem Peredaran Darah Manusia',
      subject: 'Sistem Peredaran Darah & Organ Jantung Manusia',
      gradeLevel: 'SD Kelas V',
      aspectRatio: '9:16',
      videoLanguage: 'id',
      subtitleLanguage: 'id',
      pilotPreset: true,
    });
    saveProject(starter);
    return [starter];
  }
  return projects.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function getProject(projectId: string): VideoProject | null {
  ensureStorageDirs();
  const dir = resolveSafeProjectDir(projectId);
  const jsonPath = resolveSafeSubpath(dir, 'project.json');
  if (!fs.existsSync(jsonPath)) return null;
  const parsed = hydrateProjectDefaults(JSON.parse(fs.readFileSync(jsonPath, 'utf-8')) as VideoProject);
  return parsed;
}

export function saveProject(project: VideoProject): VideoProject {
  ensureStorageDirs();
  const dir = resolveSafeProjectDir(project.id);
  const subDir = resolveSafeSubpath(dir, 'subtitles');
  fs.mkdirSync(resolveSafeSubpath(dir, 'audio'), { recursive: true });
  fs.mkdirSync(resolveSafeSubpath(dir, 'render'), { recursive: true });
  fs.mkdirSync(subDir, { recursive: true });

  const aspectRatio: VideoAspectRatio = project.aspectRatio ?? '9:16';
  (['opening', 'main', 'closing'] as SegmentId[]).forEach((segId) => {
    const seg = project.segments[segId];
    if (seg) {
      writeSubtitleFiles(
        seg.subtitles ?? [],
        resolveSafeSubpath(subDir, `${segId}.srt`),
        resolveSafeSubpath(subDir, `${segId}.ass`),
        project.subtitleLanguage,
        aspectRatio,
      );
    }
  });

  project.updatedAt = new Date().toISOString();
  const jsonPath = resolveSafeSubpath(dir, 'project.json');
  fs.writeFileSync(jsonPath, JSON.stringify(project, null, 2), 'utf-8');
  return project;
}

export function deleteProject(projectId: string): boolean {
  const dir = resolveSafeProjectDir(projectId);
  if (!fs.existsSync(dir)) return false;
  fs.rmSync(dir, { recursive: true, force: true });
  return true;
}
