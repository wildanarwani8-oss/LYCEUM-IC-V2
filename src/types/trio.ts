import type {
  BackdropPreset,
  LanguageCode,
  PresenterExpression,
  SegmentId,
  VoiceOption,
} from './studio.ts';

export type TrioCharacterId = 'aidan' | 'kristoper' | 'asep';

export type TrioPose =
  | 'idle'
  | 'teaching'
  | 'pointing'
  | 'reading'
  | 'crossed_arms'
  | 'walking'
  | 'jumping'
  | 'laughing'
  | 'surprised'
  | 'thinking'
  | 'comedy';

export type TrioReaction =
  | 'listening'
  | 'nodding'
  | 'amused'
  | 'surprised'
  | 'thinking'
  | 'cheering';

export type TrioLayoutPreset = 'trio_classroom' | 'aidan_shoulder_duo' | 'solo_aidan';

export type KristoperAnchorMode = 'aidan_shoulder' | 'stage';

export type PresentationPropType =
  | 'whiteboard'
  | 'book'
  | 'idea_lamp'
  | 'atom'
  | 'magnifying_glass'
  | 'timeline'
  | 'speech_bubble'
  | 'map';

export type PresentationPropZone =
  | 'stage_upper_left'
  | 'stage_upper_right'
  | 'near_presenter'
  | 'slide_corner'
  | 'center_callout';

export type PresentationPropAnim = 'float' | 'pulse' | 'pop' | 'orbit';

export interface PresentationPropItem {
  id: string;
  type: PresentationPropType;
  label: string;
  caption?: string;
  startSec: number;
  endSec: number;
  zone: PresentationPropZone;
  scale: number;
  animationStyle: PresentationPropAnim;
  enabled: boolean;
}

export type MouthShape =
  | 'closed'
  | 'small'
  | 'medium'
  | 'wide'
  | 'round'
  | 'smile'
  | 'surprised';

export type TrioFeatureStatus =
  | 'Belum dikerjakan'
  | 'Sedang dikerjakan'
  | 'Selesai'
  | 'Lulus QC'
  | 'Perlu perbaikan';

export interface TrioCharacterConfig {
  id: TrioCharacterId;
  enabled: boolean;
  anchorMode: KristoperAnchorMode;
  offsetX: number; // normalized -0.45..0.45
  offsetY: number; // normalized -0.35..0.35
  scale: number; // 0.65..1.35
  pose: TrioPose;
  expression: PresenterExpression;
  gestureIntensity: number; // 0.2..1.0
  blinkRatePerMin: number; // 10..24
  voiceName: VoiceOption;
  useSunglasses?: boolean; // Optional comedy prop for Asep Sekelekton
}

export interface TrioDialogueTurn {
  id: string;
  speaker: TrioCharacterId;
  line: string;
  expression: PresenterExpression;
  action: TrioPose;
  durationSec: number;
  listenerReactions?: Partial<Record<TrioCharacterId, TrioReaction>>;
  audioUrl?: string | null;
  audioSource?: 'none' | 'gemini_tts' | 'uploaded' | 'recorded';
  actualAudioDurationSec?: number | null;
  energyEnvelope?: number[];
}

export interface TrioSceneConfig {
  enabled: boolean;
  layoutPreset: TrioLayoutPreset;
  characters: Record<TrioCharacterId, TrioCharacterConfig>;
  dialogueTurns: TrioDialogueTurn[];
  presentationProps?: PresentationPropItem[];
}

export interface TrioCharacterSpec {
  id: TrioCharacterId;
  name: string;
  nickname: string;
  role: string;
  defaultVoice: VoiceOption;
  visualTraits: string[];
  costumeRules: string[];
}

export const TRIO_CHARACTER_SPECS: Record<TrioCharacterId, TrioCharacterSpec> = {
  aidan: {
    id: 'aidan',
    name: 'Pak Guru Aidan',
    nickname: 'Dr. Anak Kiri Demograzy, S.PD.. M, Phil.',
    role: 'Pengajar & Presenter Utama',
    defaultVoice: 'Charon',
    visualTraits: [
      'Pria dewasa berkacamata persegi panjang berbingkai gelap',
      'Rambut hitam pendek tersisir rapi ke samping',
      'Kumis dan janggut tipis, ekspresi ramah senyum ringan',
      'Identitas wajah dikunci ke foto referensi asli',
    ],
    costumeRules: [
      'Jas hitam & rompi hitam berkancing',
      'Kemeja putih kerah terbuka tanpa dasi',
      'Celana panjang & sepatu hitam + jam tangan di pergelangan kiri',
    ],
  },
  kristoper: {
    id: 'kristoper',
    name: 'Kristoper Asnawi',
    nickname: 'Si Oren',
    role: 'Pendamping Usil, Cerdas & Spontan',
    defaultVoice: 'Puck',
    visualTraits: [
      'Anak harimau Siberia oranye cerah dengan belang hitam tegas',
      'Pipi, telinga dalam, dan perut berwarna krem',
      'Ekor berbelang, kumis, telinga bergerak, cakar lucu',
      'Posisi khas duduk di bahu Pak Guru Aidan atau melompat di kelas',
    ],
    costumeRules: [
      'Iket kepala motif biru-emas terinspirasi gaya Baduy',
      'Busana biru-hitam & kalung manik berliontin emas sederhana',
    ],
  },
  asep: {
    id: 'asep',
    name: 'Asep Sekelekton',
    nickname: 'Si Tengkorak Humoris',
    role: 'Penanya Komedi & Reaksi Absurd',
    defaultVoice: 'Fenrir',
    visualTraits: [
      'Anatomi tengkorak hidup ekspresif dengan rahang bawah artikulatif',
      'Rongga mata ekspresif (mendukung kacamata hitam komedi opsional)',
      'Dapat berdiri, berjalan, menunjuk, tertawa, dan bereaksi kaget',
    ],
    costumeRules: [
      'Mengenakan tuksedo hitam resmi, kemeja putih & dasi kupu-kupu hitam',
      'TIDAK menggunakan pakaian atau atribut bergaya Baduy',
    ],
  },
};

export interface VisualReferenceItem {
  id: string;
  label: string;
  category: 'aidan_photo' | 'character_sheet' | 'classroom_poster';
  url: string;
  resolution: string;
  hasAlpha: boolean;
  auditStatus: 'valid_reference' | 'minor_inconsistency' | 'alternate_costume';
  note: string;
}

export const TRIO_VISUAL_REFERENCES: VisualReferenceItem[] = [
  {
    id: 'ref-aidan-photo',
    label: 'Foto Referensi Asli Pak Guru Aidan',
    category: 'aidan_photo',
    url: '/assets/aistudio/Gemini_Generated_Image_xgo2xvxgo2xvxgo2_97d4fcfd.jpeg',
    resolution: '1024×1024 (JPEG)',
    hasAlpha: false,
    auditStatus: 'valid_reference',
    note: 'Acuan wajah utama Pak Guru Aidan (bust-up tanpa alpha; digunakan sebagai jangkar wajah Hybrid 2D).',
  },
  {
    id: 'ref-sheet-aidan',
    label: 'Lembar Karakter Pak Guru Aidan',
    category: 'character_sheet',
    url: '/assets/aistudio/Lembar_Karakter_Pak_Guru_Aidan_ea2382c9.png',
    resolution: '1536×1024 (PNG rgb24)',
    hasAlpha: false,
    auditStatus: 'valid_reference',
    note: 'Acuan 6 ekspresi, 7 pose penuh, jam tangan kiri, dan panduan pemecahan komponen mata/mulut/lengan.',
  },
  {
    id: 'ref-sheet-trio',
    label: 'Master Character Sheet Trio Kelas Santai',
    category: 'character_sheet',
    url: '/assets/aistudio/Lembar_Karakter_Trio_Kelas_Santai_8d52b6fd.png',
    resolution: '1536×1024 (PNG rgb24)',
    hasAlpha: false,
    auditStatus: 'valid_reference',
    note: 'Standar turnaround 4 arah, ekspresi, dan pose aksi resmi untuk Aidan, Kristoper (Baduy), dan Asep (Tuksedo).',
  },
  {
    id: 'ref-sheet-kelas',
    label: 'Lembar Karakter Kelas Santai + Properti',
    category: 'character_sheet',
    url: '/assets/aistudio/Lembar_Karakter_Kelas_Santai_9f4c7fc3.png',
    resolution: '1536×1024 (PNG rgb24)',
    hasAlpha: false,
    auditStatus: 'valid_reference',
    note: 'Acuan turnaround Trio dan thumbnail latar ruang kelas, buku, globe, serta laptop berlogo Aquila.',
  },
  {
    id: 'ref-sheet-master',
    label: 'Master Character Sheet & Palet Warna Trio',
    category: 'character_sheet',
    url: '/assets/aistudio/Lembar_Karakter_Master_Kelas_Santai_c7a1f68c.png',
    resolution: '1672×941 (PNG rgb24)',
    hasAlpha: false,
    auditStatus: 'minor_inconsistency',
    note: 'Acuan palet warna resmi Trio (catatan audit: terdapat typo "Kristoper Assawi" pada satu sudut label).',
  },
  {
    id: 'ref-poster-main',
    label: 'Poster Karakter Kelas Santai Trio',
    category: 'classroom_poster',
    url: '/assets/aistudio/Poster_Karakter_Kelas_Santai_Pak_Guru_Aidan_00ecfac2.png',
    resolution: '1672×941 (PNG rgb24)',
    hasAlpha: false,
    auditStatus: 'valid_reference',
    note: 'Acuan poster ruang kelas sinematik dengan Trio berinteraksi di tengah & panel ekspresi samping.',
  },
  {
    id: 'ref-poster-alt',
    label: 'Poster Karakter Kelas Santai (Varian Ekspresi)',
    category: 'classroom_poster',
    url: '/assets/aistudio/Poster_Karakter_Kelas_Santai_Pak_Guru_Aidan_1__ba2e47b2.png',
    resolution: '1672×941 (PNG rgb24)',
    hasAlpha: false,
    auditStatus: 'minor_inconsistency',
    note: 'Acuan ekspresi samping (catatan audit: banner kiri atas tertulis "LIYCEUM | IX", merek resmi tetap "LYCEUM | IX").',
  },
  {
    id: 'ref-class-2',
    label: 'Cinematic Classroom Trio — Papan Kapur',
    category: 'classroom_poster',
    url: '/assets/aistudio/Kelas_Santai_Pak_Guru_Aidan_2__74010632.png',
    resolution: '1672×941 (PNG rgb24)',
    hasAlpha: false,
    auditStatus: 'valid_reference',
    note: 'Menunjukkan Kristoper bertumpu di bahu kanan Aidan dan Asep bertuksedo di sisi kiri belakang.',
  },
  {
    id: 'ref-class-6',
    label: 'Cinematic Classroom Trio — Original Series',
    category: 'classroom_poster',
    url: '/assets/aistudio/Kelas_Santai_Pak_Guru_Aidan_6b124fc7.png',
    resolution: '1672×941 (PNG rgb24)',
    hasAlpha: false,
    auditStatus: 'valid_reference',
    note: 'Referensi pencahayaan ruang kelas siang hari, globe, rak buku, dan gestur menunjuk Aidan.',
  },
  {
    id: 'ref-class-1',
    label: 'Cinematic Classroom Trio — Meja Belajar (5:4)',
    category: 'classroom_poster',
    url: '/assets/aistudio/Kelas_Santai_Pak_Guru_Aidan_1__47c1580a.png',
    resolution: '1402×1122 (PNG rgb24)',
    hasAlpha: false,
    auditStatus: 'valid_reference',
    note: 'Komposisi 5:4 dengan mug & laptop berlogo Aquila; digunakan sebagai acuan properti meja.',
  },
  {
    id: 'ref-class-alt',
    label: 'Kelas Santai Bersama (Varian Alternatif)',
    category: 'classroom_poster',
    url: '/assets/aistudio/Kelas_Santai_Bersama_Pak_Guru_Aidan_a5e89479.png',
    resolution: '1672×941 (PNG rgb24)',
    hasAlpha: false,
    auditStatus: 'alternate_costume',
    note: 'Catatan audit: Asep tampak tanpa tuksedo & berlabel "Asnawi". Produksi tetap memakai Asep bertuksedo resmi.',
  },
];

export function buildSampleTrioDialogueTurns(
  subject: string,
  lang: LanguageCode = 'id',
  totalDur = 30,
): TrioDialogueTurn[] {
  const safeDur = Math.max(8, totalDur);
  const d1 = Number((safeDur * 0.34).toFixed(1));
  const d2 = Number((safeDur * 0.18).toFixed(1));
  const d3 = Number((safeDur * 0.2).toFixed(1));
  const d4 = Number((safeDur - d1 - d2 - d3).toFixed(1));

  if (lang === 'en') {
    return [
      {
        id: 'turn-1',
        speaker: 'aidan',
        line: `Today on LYCEUM IX, let us unpack the core science behind ${subject} step by step.`,
        expression: 'teaching',
        action: 'teaching',
        durationSec: d1,
        listenerReactions: { kristoper: 'nodding', asep: 'listening' },
      },
      {
        id: 'turn-2',
        speaker: 'kristoper',
        line: `Hold on Pak Guru! Does that mean our brain runs faster than campus Wi-Fi too?!`,
        expression: 'humorous',
        action: 'jumping',
        durationSec: d2,
        listenerReactions: { aidan: 'amused', asep: 'surprised' },
      },
      {
        id: 'turn-3',
        speaker: 'asep',
        line: `Wait, I thought you just plug a power bank into your ribs when you get tired!`,
        expression: 'humorous',
        action: 'comedy',
        durationSec: d3,
        listenerReactions: { aidan: 'thinking', kristoper: 'amused' },
      },
      {
        id: 'turn-4',
        speaker: 'aidan',
        line: `Nice try Asep! Remember, real observation and accurate facts beat guesswork every single time.`,
        expression: 'encouraging',
        action: 'pointing',
        durationSec: Math.max(2, d4),
        listenerReactions: { kristoper: 'cheering', asep: 'nodding' },
      },
    ];
  }

  return [
    {
      id: 'turn-1',
      speaker: 'aidan',
      line: `Hari ini bersama Pak Guru Aidan di LYCEUM IX, kita bedah konsep inti ${subject} dengan jernih dan akurat.`,
      expression: 'teaching',
      action: 'teaching',
      durationSec: d1,
      listenerReactions: { kristoper: 'nodding', asep: 'listening' },
    },
    {
      id: 'turn-2',
      speaker: 'kristoper',
      line: `Waduh Pak Guru! Jadi proses di alam itu lebih ngebut daripada sinyal Wi-Fi tetangga ya?!`,
      expression: 'humorous',
      action: 'jumping',
      durationSec: d2,
      listenerReactions: { aidan: 'amused', asep: 'surprised' },
    },
    {
      id: 'turn-3',
      speaker: 'asep',
      line: `Ah masa sih? Kirain tinggal colok power bank ke tulang rusuk langsung beres, hehee!`,
      expression: 'humorous',
      action: 'comedy',
      durationSec: d3,
      listenerReactions: { aidan: 'thinking', kristoper: 'amused' },
    },
    {
      id: 'turn-4',
      speaker: 'aidan',
      line: `Haha, jangan ngawur Asep! Yang benar, setiap sistem bekerja teratur mengikuti prinsip ilmiah yang bisa kita buktikan.`,
      expression: 'encouraging',
      action: 'pointing',
      durationSec: Math.max(2, d4),
      listenerReactions: { kristoper: 'cheering', asep: 'nodding' },
    },
  ];
}

export const PRESENTATION_PROP_CATALOG: Record<
  PresentationPropType,
  {
    type: PresentationPropType;
    name: string;
    recommendedBackdrop: BackdropPreset;
    defaultAnim: PresentationPropAnim;
    defaultCaption: string;
  }
> = {
  whiteboard: {
    type: 'whiteboard',
    name: 'Whiteboard / Papan Tulis',
    recommendedBackdrop: 'knowledge_library',
    defaultAnim: 'pop',
    defaultCaption: 'Konsep Inti',
  },
  book: {
    type: 'book',
    name: 'Buku Referensi',
    recommendedBackdrop: 'knowledge_library',
    defaultAnim: 'float',
    defaultCaption: 'Sumber Ilmiah',
  },
  idea_lamp: {
    type: 'idea_lamp',
    name: 'Lampu Ide',
    recommendedBackdrop: 'science_lab',
    defaultAnim: 'pulse',
    defaultCaption: 'Aha! Kunci Logika',
  },
  atom: {
    type: 'atom',
    name: 'Model Atom',
    recommendedBackdrop: 'science_lab',
    defaultAnim: 'orbit',
    defaultCaption: 'Struktur Materi',
  },
  magnifying_glass: {
    type: 'magnifying_glass',
    name: 'Kaca Pembesar',
    recommendedBackdrop: 'science_lab',
    defaultAnim: 'float',
    defaultCaption: 'Cek Fakta',
  },
  timeline: {
    type: 'timeline',
    name: 'Garis Waktu (Timeline)',
    recommendedBackdrop: 'history_gallery',
    defaultAnim: 'pop',
    defaultCaption: 'Urutan Peristiwa',
  },
  speech_bubble: {
    type: 'speech_bubble',
    name: 'Balon Percakapan (Speech Bubble)',
    recommendedBackdrop: 'knowledge_library',
    defaultAnim: 'pop',
    defaultCaption: 'Bisa teu? Bissalah!',
  },
  map: {
    type: 'map',
    name: 'Peta Eksplorasi',
    recommendedBackdrop: 'history_gallery',
    defaultAnim: 'float',
    defaultCaption: 'Lokasi & Konteks',
  },
};

export function buildRecommendedPropsForBackdrop(
  backdrop: BackdropPreset,
  subject = 'Materi Edukasi',
  totalDur = 30,
): PresentationPropItem[] {
  const safeDur = Math.max(8, totalDur);
  const t1End = Number((safeDur * 0.45).toFixed(1));
  const t2Start = Number((safeDur * 0.25).toFixed(1));
  const t2End = Number((safeDur * 0.78).toFixed(1));
  const t3Start = Number((safeDur * 0.6).toFixed(1));

  if (backdrop === 'history_gallery') {
    return [
      {
        id: 'prop-timeline',
        type: 'timeline',
        label: 'Timeline Sejarah',
        caption: `Kronologi ${subject.slice(0, 24)}`,
        startSec: 1.0,
        endSec: t1End,
        zone: 'stage_upper_left',
        scale: 0.95,
        animationStyle: 'pop',
        enabled: true,
      },
      {
        id: 'prop-map',
        type: 'map',
        label: 'Peta Konteks',
        caption: 'Jejak Lokasi',
        startSec: t2Start,
        endSec: t2End,
        zone: 'near_presenter',
        scale: 0.92,
        animationStyle: 'float',
        enabled: true,
      },
      {
        id: 'prop-whiteboard',
        type: 'whiteboard',
        label: 'Whiteboard Ringkasan',
        caption: 'Fakta Utama',
        startSec: t3Start,
        endSec: safeDur,
        zone: 'slide_corner',
        scale: 0.9,
        animationStyle: 'pop',
        enabled: true,
      },
    ];
  }

  if (backdrop === 'knowledge_library' || backdrop === 'navy_academic') {
    return [
      {
        id: 'prop-book',
        type: 'book',
        label: 'Buku Referensi',
        caption: subject.slice(0, 22),
        startSec: 0.8,
        endSec: t1End,
        zone: 'stage_upper_left',
        scale: 0.94,
        animationStyle: 'float',
        enabled: true,
      },
      {
        id: 'prop-speech',
        type: 'speech_bubble',
        label: 'Balon Dialog',
        caption: 'Perhatikan logikanya ya!',
        startSec: t2Start,
        endSec: t2End,
        zone: 'near_presenter',
        scale: 0.95,
        animationStyle: 'pop',
        enabled: true,
      },
      {
        id: 'prop-lamp',
        type: 'idea_lamp',
        label: 'Lampu Ide',
        caption: 'Poin Emas',
        startSec: t3Start,
        endSec: safeDur,
        zone: 'slide_corner',
        scale: 0.95,
        animationStyle: 'pulse',
        enabled: true,
      },
    ];
  }

  // Science Lab / default
  return [
    {
      id: 'prop-atom',
      type: 'atom',
      label: 'Model Atom',
      caption: subject.slice(0, 22),
      startSec: 0.8,
      endSec: t1End,
      zone: 'stage_upper_left',
      scale: 0.95,
      animationStyle: 'orbit',
      enabled: true,
    },
    {
      id: 'prop-magnifier',
      type: 'magnifying_glass',
      label: 'Kaca Pembesar',
      caption: 'Observasi Nyata',
      startSec: t2Start,
      endSec: t2End,
      zone: 'near_presenter',
      scale: 0.95,
      animationStyle: 'float',
      enabled: true,
    },
    {
      id: 'prop-lamp',
      type: 'idea_lamp',
      label: 'Lampu Ide',
      caption: 'Kesimpulan Ilmiah',
      startSec: t3Start,
      endSec: safeDur,
      zone: 'slide_corner',
      scale: 0.95,
      animationStyle: 'pulse',
      enabled: true,
    },
  ];
}

export function buildDefaultTrioScene(
  segId: SegmentId,
  subject = 'Materi Edukasi',
  lang: LanguageCode = 'id',
  targetDur = segId === 'main' ? 30 : 15,
  backdrop?: BackdropPreset,
): TrioSceneConfig {
  const effectiveBackdrop: BackdropPreset =
    backdrop ??
    (segId === 'opening'
      ? 'knowledge_library'
      : segId === 'main'
        ? 'science_lab'
        : 'history_gallery');

  const propsForSeg: PresentationPropItem[] =
    segId === 'main'
      ? buildRecommendedPropsForBackdrop(effectiveBackdrop, subject, targetDur)
      : segId === 'opening'
        ? [
            {
              id: 'prop-open-bubble',
              type: 'speech_bubble',
              label: 'Balon Sapaan Resmi',
              caption: 'Bisa teu? Bissalah!',
              startSec: 2.0,
              endSec: Math.min(targetDur, 10.5),
              zone: 'near_presenter',
              scale: 0.92,
              animationStyle: 'pop',
              enabled: true,
            },
          ]
        : [
            {
              id: 'prop-close-book',
              type: 'book',
              label: 'Rangkuman Materi',
              caption: 'Sampai jumpa lagi!',
              startSec: 1.5,
              endSec: Math.max(4, targetDur - 1.5),
              zone: 'stage_upper_left',
              scale: 0.9,
              animationStyle: 'float',
              enabled: true,
            },
          ];

  return {
    enabled: true,
    layoutPreset: segId === 'main' ? 'trio_classroom' : 'aidan_shoulder_duo',
    characters: {
      aidan: {
        id: 'aidan',
        enabled: true,
        anchorMode: 'stage',
        offsetX: 0,
        offsetY: 0,
        scale: 1,
        pose: segId === 'opening' ? 'crossed_arms' : segId === 'main' ? 'teaching' : 'pointing',
        expression: segId === 'opening' ? 'welcoming' : segId === 'main' ? 'teaching' : 'encouraging',
        gestureIntensity: segId === 'main' ? 0.8 : 0.65,
        blinkRatePerMin: 16,
        voiceName: 'Charon',
      },
      kristoper: {
        id: 'kristoper',
        enabled: true,
        anchorMode: 'aidan_shoulder',
        offsetX: 0,
        offsetY: 0,
        scale: 1,
        pose: segId === 'opening' ? 'idle' : segId === 'main' ? 'jumping' : 'idle',
        expression: 'welcoming',
        gestureIntensity: 0.78,
        blinkRatePerMin: 18,
        voiceName: 'Puck',
      },
      asep: {
        id: 'asep',
        enabled: true,
        anchorMode: segId === 'main' ? 'stage' : 'aidan_shoulder',
        offsetX: 0,
        offsetY: 0,
        scale: 1,
        pose: segId === 'opening' ? 'idle' : segId === 'main' ? 'comedy' : 'pointing',
        expression: segId === 'main' ? 'humorous' : 'welcoming',
        gestureIntensity: 0.75,
        blinkRatePerMin: 14,
        voiceName: 'Fenrir',
        useSunglasses: segId === 'closing',
      },
    },
    dialogueTurns: segId === 'main' ? buildSampleTrioDialogueTurns(subject, lang, targetDur) : [],
    presentationProps: propsForSeg,
  };
}
