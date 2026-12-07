import type { TrioSceneConfig } from './trio.ts';

export type LanguageCode = 'id' | 'su' | 'en' | 'ar' | 'zh' | 'ja' | 'ko' | 'ru';

export type SegmentId = 'opening' | 'main' | 'closing';

export type QcStatus = 'PASS' | 'FAIL' | 'WARNING' | 'NOT_VERIFIED';

export type BackdropPreset = 'sky_studio' | 'navy_academic' | 'frost_classroom' | 'science_lab' | 'history_gallery' | 'knowledge_library' | 'library_knowledge';

export type PresenterExpression =
  | 'welcoming'
  | 'teaching'
  | 'authoritative'
  | 'encouraging'
  | 'humorous'
  | 'surprised'
  | 'thinking';

export type VideoAspectRatio = '9:16' | '16:9';

export type TransitionStyle = 'crossfade' | 'slide' | 'cut';

export type VoiceOption = 'Charon' | 'Fenrir' | 'Puck' | 'Kore' | 'Zephyr';

export interface SubtitleCue {
  id: string;
  startSec: number;
  endSec: number;
  text: string;
}

export interface SegmentAnimationConfig {
  backdrop: BackdropPreset;
  expression: PresenterExpression;
  gestureIntensity: number; // 0.2 to 1.0
  blinkRatePerMin: number; // 10 to 24
  transitionIn: TransitionStyle;
  showSlideCard: boolean;
  presenterPosition: 'left' | 'center';
}

export interface SegmentRenderArtifact {
  mp4Url: string | null;
  threeGpUrl: string | null;
  srtUrl?: string | null;
  mp4FileSizeBytes: number;
  threeGpFileSizeBytes: number;
  actualRenderedDurationSec: number | null;
  audioDurationSec?: number | null;
  videoFrameCount?: number | null;
  mp4Resolution: string | null;
  threeGpResolution: string | null;
  mp4Codec: string | null;
  threeGpCodec: string | null;
  audioCodec: string | null;
  renderedAt: string | null;
  renderMethod: 'browser_canvas_ffmpeg' | 'server_ffmpeg' | null;
  encodingStatus?: 'not_rendered' | 'rendering' | 'verified' | 'stale' | 'failed';
  encodingError?: string | null;
  verified: boolean;
  stale?: boolean;
}

export interface AudioSpeechAnalysis {
  isSpeechLike: boolean;
  peakAmplitude: number;
  meanRms: number;
  activeRatio: number;
  envelopeStdDev: number;
  rejectionReason?: string | null;
}

export interface VideoSegment {
  /** Optional dialogue-aligned mouth cues, relative to this segment's audio clock. */
  visemeCues?: import('../animation/speechVisemes').TimedViseme[];
  id: SegmentId;
  title: string;
  script: string;
  slideTitle: string;
  slideBullets: string[];
  masterBlueprintLocked: boolean;
  targetDurationSec: number;
  paceRate: number; // 0.85 to 1.35
  voiceName: VoiceOption;
  audioUrl: string | null;
  audioSource: 'none' | 'gemini_tts' | 'espeak_local' | 'uploaded' | 'recorded';
  audioScriptHash?: string | null;
  audioAnalysis?: AudioSpeechAnalysis | null;
  actualAudioDurationSec: number | null;
  energyEnvelope: number[]; // 24fps RMS energy values 0..1
  lipSyncMethod: 'audio_energy_rms' | 'none';
  subtitles: SubtitleCue[];
  animation: SegmentAnimationConfig;
  trioScene?: TrioSceneConfig;
  render: SegmentRenderArtifact;
}

export interface QualityCheckItem {
  id: string;
  category:
    | 'av_sync'
    | 'dialogue_completeness'
    | 'subtitle_timing'
    | 'subtitle_safe_area'
    | 'character_consistency'
    | 'trio_consistency'
    | 'segment_duration'
    | 'video_resolution'
    | 'file_integrity'
    | 'audio_presence'
    | 'frame_completeness'
    | 'export_validity'
    | 'playback_verification'
    | 'full_video_validity';
  scope: SegmentId | 'full';
  status: QcStatus;
  measuredValue: string;
  detail: string;
}

export interface QualityReport {
  overallStatus: QcStatus;
  checkedAt: string | null;
  checks: QualityCheckItem[];
}

export interface FullRenderArtifact {
  mp4Url: string | null;
  threeGpUrl: string | null;
  srtUrl?: string | null;
  mp4FileSizeBytes: number;
  threeGpFileSizeBytes: number;
  actualRenderedDurationSec: number | null;
  audioDurationSec?: number | null;
  videoFrameCount?: number | null;
  mp4Resolution: string | null;
  threeGpResolution: string | null;
  mp4Codec?: string | null;
  threeGpCodec?: string | null;
  audioCodec?: string | null;
  encodingStatus?: 'not_rendered' | 'rendering' | 'verified' | 'stale' | 'failed';
  encodingError?: string | null;
  renderedAt: string | null;
  verified: boolean;
}

export interface LandmarkCalibration {
  eyeYRatio: number;
  eyeSpreadRatio: number;
  mouthYRatio: number;
}

export interface VideoProject {
  id: string;
  title: string;
  subject: string;
  gradeLevel: string;
  aspectRatio?: VideoAspectRatio;
  videoLanguage: LanguageCode;
  subtitleLanguage: LanguageCode;
  referencePortraitUrl: string;
  referencePortraitHash: string;
  landmarkCalibration?: LandmarkCalibration;
  createdAt: string;
  updatedAt: string;
  segments: {
    opening: VideoSegment;
    main: VideoSegment;
    closing: VideoSegment;
  };
  fullRender: FullRenderArtifact;
  qualityReport: QualityReport;
}

export interface SystemHealth {
  ffmpegAvailable: boolean;
  ffprobeAvailable: boolean;
  geminiConfigured: boolean;
  storageWritable: boolean;
  ainunVoiceReady?: boolean;
  activeProductionProvider?: string;
  freeFirstEnforced?: boolean;
}

export type TtsProviderId = 'gemini_tts' | 'espeak_local' | 'paid_cloud_tts';

export interface TtsProviderDescriptor {
  id: TtsProviderId;
  name: string;
  modelOrEngine: string;
  tier: 'free' | 'local_free' | 'paid';
  productionApproved: boolean;
  requiresPaidApproval: boolean;
  enabled: boolean;
  status: 'active_production' | 'experimental_available' | 'unavailable' | 'blocked_paid_policy';
  supportedLanguages: LanguageCode[];
  notes: string;
}

export interface VoiceJobInfo {
  id: string;
  projectId: string;
  segmentId: SegmentId;
  providerId: TtsProviderId;
  voiceName: VoiceOption;
  language: LanguageCode;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  attempts: number;
  createdAt: string;
  completedAt: string | null;
  latencyMs: number | null;
  audioDurationSec: number | null;
  audioValidation: AudioSpeechAnalysis | null;
  ffprobeValid: boolean;
  error: string | null;
}

export interface VoiceBenchmarkRunInfo {
  id: string;
  providerId: TtsProviderId;
  providerName: string;
  voiceName: VoiceOption;
  language: LanguageCode;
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

export interface AudioRegressionReportInfo {
  runAt: string;
  overallStatus: 'PASS' | 'FAIL';
  passedCount: number;
  totalCount: number;
  cases: Array<{
    id: string;
    name: string;
    expectedOutcome: 'accept' | 'reject';
    actualOutcome: 'accept' | 'reject';
    passed: boolean;
    detail: string;
  }>;
}

export interface AinunVoiceStatusInfo {
  freeFirstEnforced: boolean;
  activeProductionProvider: TtsProviderId;
  providers: TtsProviderDescriptor[];
  queueSummary: {
    queued: number;
    processing: number;
    completed: number;
    failed: number;
    total: number;
  };
  recentJobs: VoiceJobInfo[];
  benchmarkRuns: VoiceBenchmarkRunInfo[];
  regressionReport: AudioRegressionReportInfo | null;
}

export const OFFICIAL_PERSONA = {
  stageName: 'Pak Guru Aidan',
  fullName: 'Dr. Anak Kiri Demograzy',
  academicTitle: 'S.PD.. M, Phil.',
  lowerThird: 'Pak Guru Aidan · Dr. Anak Kiri Demograzy, S.PD.. M, Phil.',
  slogan: 'Channel edukasi biasa aja, bisa teu?',
  visualStandard: 'LILE — LYCEUM Interactive Learning Experience',
  blueprintVersion: '1.2',
} as const;

export const OFFICIAL_ASSETS = {
  aquilaLogo: '/assets/aistudio/Lambang_Aquila_Emas_Legio_IX_Hispana_48502a6d.png',
  portrait: '/assets/aistudio/Gemini_Generated_Image_xgo2xvxgo2xvxgo2_97d4fcfd.jpeg',
  portraitFallback: '/src/assets/images/pak_guru_aidan_portrait_1795771325045.jpg',
  backdrops: {
    science_lab: '/assets/presentation/backgrounds/science-lab.svg',
    history_gallery: '/assets/presentation/backgrounds/history-gallery.svg',
    knowledge_library: '/assets/presentation/backgrounds/library-knowledge.svg',
    sky_studio: '/src/assets/images/studio_backdrop_sky_1795771325556.jpg',
    navy_academic: '/src/assets/images/studio_backdrop_navy_1795771326947.jpg',
    frost_classroom: '/src/assets/images/studio_backdrop_light_1795771327553.jpg',
    library_knowledge: '/assets/presentation/backgrounds/library-knowledge.svg',
  } as Record<BackdropPreset, string>,
} as const;

export const LANGUAGE_META: Record<
  LanguageCode,
  { code: LanguageCode; nativeName: string; englishName: string; dir: 'ltr' | 'rtl' }
> = {
  id: { code: 'id', nativeName: 'Bahasa Indonesia', englishName: 'Indonesian', dir: 'ltr' },
  su: { code: 'su', nativeName: 'Basa Sunda', englishName: 'Sundanese', dir: 'ltr' },
  en: { code: 'en', nativeName: 'English', englishName: 'English', dir: 'ltr' },
  zh: { code: 'zh', nativeName: '中文', englishName: 'Chinese', dir: 'ltr' },
  ar: { code: 'ar', nativeName: 'العربية', englishName: 'Arabic', dir: 'rtl' },
  ja: { code: 'ja', nativeName: '日本語', englishName: 'Japanese', dir: 'ltr' },
  ko: { code: 'ko', nativeName: '한국어', englishName: 'Korean', dir: 'ltr' },
  ru: { code: 'ru', nativeName: 'Русский', englishName: 'Russian', dir: 'ltr' },
};

export interface BlueprintTemplates {
  opening: (subject: string) => string;
  closing: () => string;
  openingTitle: string;
  closingTitle: string;
}

export const MASTER_BLUEPRINTS: Record<LanguageCode, BlueprintTemplates> = {
  id: {
    openingTitle: 'LYCEUM | IX — Signature Opening Resmi',
    closingTitle: 'LYCEUM | IX — Signature Closing Resmi',
    opening: () =>
      `Assalamualaikum warohmatullahi wabarukatuh, Sampurasun wargi Pasundan! Nice to meet you habibi! Holla gaes! Wilujeng wayah ginih! Bertemu lagi dengan Pak Guru Aidan, channel edukasi biasa aja, bisa teu? Bissalah! Tong hilap berbuat baik gaes, sampe orang orang mengira kamu baik tp ternyara kamu caleg! Hahaa! Haha! Haha! Ting takelok! Tingtong! Nyuaaak!`,
    closing: () =>
      `Sekian dan terima gaji! Senin sampe minggu sibuk syuting dan pemotretan. Tidak lupa sholat selepas azan. Saya Pak Guru Aidan. Pami undur diri kawan kawan. Sekelekton akan kembali dengan konten edukasi berikutnya.`,
  },
  su: {
    openingTitle: 'LYCEUM | IX — Bubuka Resmi',
    closingTitle: 'LYCEUM | IX — Panutup Resmi',
    opening: (subject) =>
      `Assalamualaikum warohmatullahi wabarukatuh, Sampurasun wargi Pasundan! Nice to meet you habibi! Holla gaes! Wilujeng wayah ginih! Patepang deui sareng Pak Guru Aidan, channel edukasi biasa aja, bisa teu? Bissalah! Dinten ieu urang diajar ${subject}. Tong hilap berbuat baik gaes! Ting takelok! Tingtong! Nyuaaak!`,
    closing: () =>
      `Sakitu sareng hatur nuhun! Senén dugi ka Minggu sibuk syuting sareng motrét. Teu hilap solat saatos adan. Sim kuring Pak Guru Aidan, amit mundur kawan-kawan. Sekelekton baris mulang deui dina kontén edukasi salajengna.`,
  },
  en: {
    openingTitle: 'LYCEUM | IX — Official Signature Opening',
    closingTitle: 'LYCEUM | IX — Official Signature Closing',
    opening: (subject) =>
      `Assalamualaikum warohmatullahi wabarukatuh, Sampurasun Pasundan! Nice to meet you habibi! Holla folks! Welcome back with Pak Guru Aidan on LYCEUM | IX — just an ordinary educational channel, can we do it? Of course! Today we unpack ${subject} with clear science and sharp humor!`,
    closing: () =>
      `That's all for today and thank you! Busy filming from Monday through Sunday, yet never forgetting prayer after the call to prayer. I am Pak Guru Aidan signing off. Sekelekton will return with our next educational episode.`,
  },
  zh: {
    openingTitle: 'LYCEUM | IX — 官方开场',
    closingTitle: 'LYCEUM | IX — 官方结尾',
    opening: (subject) =>
      `Assalamualaikum！欢迎来到 LYCEUM | IX，我是 Pak Guru Aidan。今天我们将以清晰、准确又有趣的方式，一起学习“${subject}”！`,
    closing: () =>
      '今天的课程到这里，感谢大家参与！我是 Pak Guru Aidan。Sekelekton 将在下一期教育内容中与大家再见。',
  },
  ar: {
    openingTitle: 'LYCEUM | IX — الافتتاح الرسمي',
    closingTitle: 'LYCEUM | IX — الختام الرسمي',
    opening: (subject) =>
      `السلام عليكم ورحمة الله وبركاته، أهلاً بكم جميعاً! معكم الأستاذ أيدان في قناة LYCEUM | IX التعليمية: المعرفة الدقيقة بروح مرحة وناقدة. اليوم نستكشف معاً موضوع ${subject} بأسلوب مبسط وممتع.`,
    closing: () =>
      `ختاماً شكراً لمتابعتكم! من الاثنين إلى الأحد نواصل التصوير والتعليم، ولا ننسى الصلاة بعد الأذان. كان معكم الأستاذ أيدان، أستودعكم الله، وسيعود سيكيليكتون بمحتوى تعليمي جديد قريباً.`,
  },
  ja: {
    openingTitle: 'LYCEUM | IX — 公式オープニング',
    closingTitle: 'LYCEUM | IX — 公式クロージング',
    opening: (subject) =>
      `アッサラーム・アライクム！LYCEUM | IX のパク・グル・アイダンです。今日は「${subject}」を、正確な知識とユーモアたっぷりのトークでわかりやすく解説します！`,
    closing: () =>
      `本日はここまで！月曜から日曜まで撮影続きでもお祈りは忘れません。パク・グル・アイダンでした。次回もセケレクトンと一緒に学びましょう！`,
  },
  ko: {
    openingTitle: 'LYCEUM | IX — 공식 오프닝',
    closingTitle: 'LYCEUM | IX — 공식 클로징',
    opening: (subject) =>
      `아살라무 알라이쿰! LYCEUM | IX의 팍 구루 아이단입니다. 오늘은 '${subject}' 주제를 정확한 과학 지식과 유쾌한 풍자로 함께 파헤쳐 보겠습니다!`,
    closing: () =>
      `오늘 수업은 여기까지! 월요일부터 일요일까지 바쁘게 촬영해도 기도는 잊지 않습니다. 팍 구루 아이단이었습니다. 다음 교육 콘텐츠로 세켈렉톤이 돌아옵니다!`,
  },
  ru: {
    openingTitle: 'LYCEUM | IX — Официальное вступление',
    closingTitle: 'LYCEUM | IX — Официальное завершение',
    opening: (subject) =>
      `Ассаляму алейкум! С вами Пак Гуру Айдан и образовательный канал LYCEUM | IX! Сегодня мы разберём тему «${subject}» точно, понятно и с долей умного юмора!`,
    closing: () =>
      `На этом всё! С понедельника по воскресенье съёмки, но о молитве после азана не забываем. С вами был Пак Гуру Айдан. Секелектон вернётся с новым выпуском!`,
  },
};
