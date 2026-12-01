import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Layers,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  Users,
  Volume2,
} from 'lucide-react';
import { TranslationBundle } from '../i18n/translations';
import {
  PresenterExpression,
  SegmentId,
  VideoProject,
  VideoSegment,
  VoiceOption,
} from '../types/studio';
import {
  buildDefaultTrioScene,
  buildRecommendedPropsForBackdrop,
  buildSampleTrioDialogueTurns,
  KristoperAnchorMode,
  PRESENTATION_PROP_CATALOG,
  PresentationPropAnim,
  PresentationPropItem,
  PresentationPropType,
  PresentationPropZone,
  TRIO_CHARACTER_SPECS,
  TrioCharacterConfig,
  TrioCharacterId,
  TrioDialogueTurn,
  TrioFeatureStatus,
  TrioLayoutPreset,
  TrioPose,
  TrioReaction,
  TrioSceneConfig,
} from '../types/trio';

interface TrioStudioControlsProps {
  project: VideoProject;
  segment: VideoSegment;
  t: TranslationBundle;
  busyAction: string | null;
  onUpdateSegment: (segmentId: SegmentId, updater: (prev: VideoSegment) => VideoSegment) => void;
  onGenerateTurnTts: (segmentId: SegmentId, turnId: string) => Promise<void>;
  onUploadTurnAudio: (segmentId: SegmentId, turnId: string, dataUrl: string) => Promise<void>;
  onAssembleTrioAudio: (segmentId: SegmentId) => Promise<void>;
}

const POSE_OPTIONS: { value: TrioPose; label: string }[] = [
  { value: 'idle', label: 'Berdiri Siap (Idle)' },
  { value: 'teaching', label: 'Mengajar / Buku' },
  { value: 'pointing', label: 'Menunjuk Papan / Kartu' },
  { value: 'crossed_arms', label: 'Tangan Terlipat (Berwibawa)' },
  { value: 'walking', label: 'Berjalan di Kelas' },
  { value: 'jumping', label: 'Melompat Antusias' },
  { value: 'laughing', label: 'Tertawa Lepas' },
  { value: 'comedy', label: 'Pose Komedi / Punchline' },
  { value: 'surprised', label: 'Reaksi Kaget' },
  { value: 'thinking', label: 'Berpikir Kritis' },
  { value: 'reading', label: 'Membaca Referensi' },
];

const REACTION_OPTIONS: { value: TrioReaction; label: string }[] = [
  { value: 'listening', label: 'Menyimak' },
  { value: 'nodding', label: 'Mengangguk' },
  { value: 'amused', label: 'Tersenyum / Terhibur' },
  { value: 'surprised', label: 'Terkejut' },
  { value: 'thinking', label: 'Merenung' },
  { value: 'cheering', label: 'Bersorak' },
];

const TRIO_IMPLEMENTATION_MATRIX: {
  module: string;
  status: TrioFeatureStatus;
  detail: string;
}[] = [
  {
    module: 'Audit 11 Referensi Visual Resmi',
    status: 'Lulus QC',
    detail: 'Seluruh 11 gambar diaudit (gambar raster rgb24/yuvj420p non-alpha; bukan sprite bertumpuk).',
  },
  {
    module: 'Rig Hybrid 2D Pak Guru Aidan',
    status: 'Selesai',
    detail: 'Wajah foto asli dikunci ke jas hitam, rompi, kemeja putih, dan jam tangan pergelangan kiri.',
  },
  {
    module: 'Rig 2D Kristoper Asnawi (Si Oren)',
    status: 'Selesai',
    detail: 'Harimau kecil oranye belang hitam, iket kepala & busana Baduy biru-emas, ekor & telinga aktif.',
  },
  {
    module: 'Rig 2D Asep Sekelekton',
    status: 'Selesai',
    detail: 'Tengkorak hidup rahang artikulatif, tuksedo hitam & dasi kupu-kupu (tanpa pakaian Baduy).',
  },
  {
    module: 'Sekuen Dialog Multi-Karakter & Penggabungan WAV',
    status: 'Selesai',
    detail: 'Mendukung urutan bicara bergantian, reaksi pendengar, serta gabungan audio ke WAV segmen.',
  },
  {
    module: '8 Benda Pendukung Presentasi & 3 Latar 2D',
    status: 'Selesai',
    detail: 'Whiteboard, Buku, Lampu Ide, Atom, Kaca Pembesar, Timeline, Speech Bubble, Peta + Science Lab, History Gallery, Knowledge Library.',
  },
];

const PROP_ZONE_OPTIONS: { value: PresentationPropZone; label: string }[] = [
  { value: 'stage_upper_left', label: 'Atas Kiri Panggung' },
  { value: 'stage_upper_right', label: 'Atas Kanan Panggung' },
  { value: 'near_presenter', label: 'Dekat Presenter' },
  { value: 'slide_corner', label: 'Sudut Kartu Materi' },
  { value: 'center_callout', label: 'Sorotan Tengah Atas' },
];

const PROP_ANIM_OPTIONS: { value: PresentationPropAnim; label: string }[] = [
  { value: 'float', label: 'Melayang Halus' },
  { value: 'pulse', label: 'Denyut Cahaya' },
  { value: 'pop', label: 'Pop-In Masuk' },
  { value: 'orbit', label: 'Orbit / Berputar' },
];

export const TrioStudioControls: React.FC<TrioStudioControlsProps> = ({
  project,
  segment,
  t,
  busyAction,
  onUpdateSegment,
  onGenerateTurnTts,
  onUploadTurnAudio,
  onAssembleTrioAudio,
}) => {
  const [showRigChecklist, setShowRigChecklist] = useState(false);
  const turnFileInputRef = useRef<HTMLInputElement | null>(null);
  const pendingUploadTurnRef = useRef<string | null>(null);

  const scene: TrioSceneConfig =
    segment.trioScene ??
    buildDefaultTrioScene(segment.id, project.subject, project.videoLanguage, segment.targetDurationSec);

  const patchScene = (updater: (curr: TrioSceneConfig) => TrioSceneConfig) => {
    onUpdateSegment(segment.id, (prev) => {
      const currentScene =
        prev.trioScene ??
        buildDefaultTrioScene(prev.id, project.subject, project.videoLanguage, prev.targetDurationSec);
      return {
        ...prev,
        trioScene: updater(currentScene),
      };
    });
  };

  const patchCharacter = (
    charId: TrioCharacterId,
    patch: Partial<TrioCharacterConfig>,
  ) => {
    patchScene((curr) => ({
      ...curr,
      characters: {
        ...curr.characters,
        [charId]: { ...curr.characters[charId], ...patch },
      },
    }));
  };

  const updateTurn = (turnId: string, patch: Partial<TrioDialogueTurn>) => {
    patchScene((curr) => ({
      ...curr,
      dialogueTurns: curr.dialogueTurns.map((turn) =>
        turn.id === turnId ? { ...turn, ...patch } : turn,
      ),
    }));
  };

  const addTurn = () => {
    patchScene((curr) => {
      const order: TrioCharacterId[] = ['aidan', 'kristoper', 'asep'];
      const lastSpeaker = curr.dialogueTurns[curr.dialogueTurns.length - 1]?.speaker ?? 'asep';
      const nextSpeaker = order[(order.indexOf(lastSpeaker) + 1) % order.length];
      const newTurn: TrioDialogueTurn = {
        id: `turn-${Date.now()}`,
        speaker: nextSpeaker,
        line:
          nextSpeaker === 'kristoper'
            ? 'Wah keren banget! Berarti kita bisa lihat contohnya langsung ya?'
            : nextSpeaker === 'asep'
              ? 'Jangan lupa tulang rusukku juga ikut mikir nih, Pak Guru!'
              : `Bagus sekali! Mari kita perhatikan inti materi ${project.subject} berikut ini.`,
        expression: nextSpeaker === 'aidan' ? 'teaching' : 'humorous',
        action: nextSpeaker === 'kristoper' ? 'jumping' : nextSpeaker === 'asep' ? 'comedy' : 'pointing',
        durationSec: 5,
        listenerReactions: {
          ...(nextSpeaker !== 'aidan' ? { aidan: 'amused' } : {}),
          ...(nextSpeaker !== 'kristoper' ? { kristoper: 'nodding' } : {}),
          ...(nextSpeaker !== 'asep' ? { asep: 'listening' } : {}),
        },
      };
      return {
        ...curr,
        dialogueTurns: [...curr.dialogueTurns, newTurn],
      };
    });
  };

  const moveTurn = (idx: number, dir: -1 | 1) => {
    patchScene((curr) => {
      const target = idx + dir;
      if (target < 0 || target >= curr.dialogueTurns.length) return curr;
      const copy = [...curr.dialogueTurns];
      const [item] = copy.splice(idx, 1);
      copy.splice(target, 0, item);
      return { ...curr, dialogueTurns: copy };
    });
  };

  const removeTurn = (turnId: string) => {
    patchScene((curr) => ({
      ...curr,
      dialogueTurns: curr.dialogueTurns.filter((turn) => turn.id !== turnId),
    }));
  };

  const handleLoadSampleTurns = () => {
    const sampleTurns = buildSampleTrioDialogueTurns(
      project.subject,
      project.videoLanguage,
      segment.targetDurationSec,
    );
    patchScene((curr) => ({
      ...curr,
      enabled: true,
      layoutPreset: 'trio_classroom',
      characters: {
        ...curr.characters,
        kristoper: { ...curr.characters.kristoper, enabled: true },
        asep: { ...curr.characters.asep, enabled: true },
      },
      dialogueTurns: sampleTurns,
    }));
  };

  const handleSyncTurnsToSegmentScript = () => {
    if (segment.id !== 'main' && segment.masterBlueprintLocked) return;
    if (scene.dialogueTurns.length === 0) return;
    const combined = scene.dialogueTurns
      .map((turn) => turn.line.trim())
      .filter(Boolean)
      .join(' ');
    if (!combined) return;
    onUpdateSegment(segment.id, (prev) => ({
      ...prev,
      script: combined,
    }));
  };

  const handleTurnFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    const turnId = pendingUploadTurnRef.current;
    e.target.value = '';
    if (!file || !turnId) return;
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        await onUploadTurnAudio(segment.id, turnId, reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const turnsWithAudioCount = scene.dialogueTurns.filter((turn) => Boolean(turn.audioUrl)).length;
  const totalTurnDuration = scene.dialogueTurns.reduce(
    (sum, turn) => sum + (turn.actualAudioDurationSec ?? turn.durationSec ?? 0),
    0,
  );

  return (
    <section className="rounded-xl border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] p-5 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.trioHeading}
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t.trioSubtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#c2daf0] dark:border-[#264168] bg-[#f5f9fe] dark:bg-[#142642] text-xs font-medium text-slate-800 dark:text-slate-100 cursor-pointer">
            <input
              type="checkbox"
              checked={scene.enabled}
              onChange={(e) =>
                patchScene((curr) => ({ ...curr, enabled: e.target.checked }))
              }
              className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
            />
            Aktifkan Panggung Hybrid 2D
          </label>

          <select
            value={scene.layoutPreset}
            disabled={!scene.enabled}
            onChange={(e) => {
              const preset = e.target.value as TrioLayoutPreset;
              patchScene((curr) => ({
                ...curr,
                layoutPreset: preset,
                characters: {
                  ...curr.characters,
                  kristoper: {
                    ...curr.characters.kristoper,
                    enabled: preset !== 'solo_aidan',
                  },
                  asep: {
                    ...curr.characters.asep,
                    enabled: preset === 'trio_classroom',
                  },
                },
              }));
            }}
            aria-label="Layout panggung Trio"
            className="rounded-lg border border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#081121] px-2.5 py-1.5 text-xs font-medium text-slate-900 dark:text-slate-100 disabled:opacity-50"
          >
            <option value="trio_classroom">Formasi Trio (Aidan + Kristoper + Asep)</option>
            <option value="aidan_shoulder_duo">Duo Bahu (Aidan + Kristoper)</option>
            <option value="solo_aidan">Solo Pak Guru Aidan</option>
          </select>

          <button
            type="button"
            onClick={() => setShowRigChecklist((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#081121] text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-[#142642] transition-colors"
          >
            <Layers className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
            Status Rig Trio
          </button>
        </div>
      </div>

      {showRigChecklist && (
        <div className="rounded-lg border border-[#d6e6f5] dark:border-[#1f3659] bg-[#f5f9fe] dark:bg-[#081121] p-3.5 space-y-2">
          <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">
            Status Implementasi & Audit Referensi Trio LYCEUM | IX
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {TRIO_IMPLEMENTATION_MATRIX.map((row) => (
              <div
                key={row.module}
                className="rounded-lg border border-[#e3eef9] dark:border-[#1c3254] bg-white dark:bg-[#0d1b31] px-3 py-2 flex items-start gap-2.5"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 flex items-center justify-between gap-2">
                    <span className="truncate">{row.module}</span>
                    <span className="text-[11px] font-mono-num text-emerald-700 dark:text-emerald-300 shrink-0">
                      {row.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {row.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {scene.enabled && (
        <>
          {/* 3 Per-Character Config Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {(['aidan', 'kristoper', 'asep'] as TrioCharacterId[]).map((charId) => {
              const spec = TRIO_CHARACTER_SPECS[charId];
              const cfg = scene.characters[charId];
              const accentClass =
                charId === 'kristoper'
                  ? 'border-orange-200 dark:border-orange-900/60'
                  : charId === 'asep'
                    ? 'border-slate-300 dark:border-slate-700'
                    : 'border-sky-300 dark:border-sky-800';

              return (
                <div
                  key={charId}
                  className={`rounded-xl border ${accentClass} bg-[#f8fbff] dark:bg-[#081121] p-3.5 space-y-3`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {spec.name}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {spec.role}
                      </div>
                    </div>
                    {charId !== 'aidan' && (
                      <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-700 dark:text-slate-300 cursor-pointer shrink-0">
                        <input
                          type="checkbox"
                          checked={cfg.enabled}
                          onChange={(e) =>
                            patchCharacter(charId, { enabled: e.target.checked })
                          }
                          className="rounded border-slate-300 text-sky-600"
                        />
                        Tampil
                      </label>
                    )}
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                          Pose
                        </label>
                        <select
                          value={cfg.pose}
                          disabled={!cfg.enabled}
                          onChange={(e) =>
                            patchCharacter(charId, { pose: e.target.value as TrioPose })
                          }
                          className="w-full rounded-md border border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#0d1b31] px-2 py-1.5 text-[11px] text-slate-900 dark:text-slate-100"
                        >
                          {POSE_OPTIONS.map((p) => (
                            <option key={p.value} value={p.value}>
                              {p.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                          Ekspresi
                        </label>
                        <select
                          value={cfg.expression}
                          disabled={!cfg.enabled}
                          onChange={(e) =>
                            patchCharacter(charId, {
                              expression: e.target.value as PresenterExpression,
                            })
                          }
                          className="w-full rounded-md border border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#0d1b31] px-2 py-1.5 text-[11px] text-slate-900 dark:text-slate-100"
                        >
                          {Object.entries(t.expressionOptions).map(([val, lbl]) => (
                            <option key={val} value={val}>
                              {lbl}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                          Suara Karakter
                        </label>
                        <select
                          value={cfg.voiceName}
                          disabled={!cfg.enabled}
                          onChange={(e) =>
                            patchCharacter(charId, {
                              voiceName: e.target.value as VoiceOption,
                            })
                          }
                          className="w-full rounded-md border border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#0d1b31] px-2 py-1.5 text-[11px] text-slate-900 dark:text-slate-100"
                        >
                          <option value="Charon">Charon</option>
                          <option value="Puck">Puck</option>
                          <option value="Fenrir">Fenrir</option>
                          <option value="Kore">Kore</option>
                          <option value="Zephyr">Zephyr</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                          Skala ({cfg.scale.toFixed(2)}×)
                        </label>
                        <input
                          type="range"
                          min={0.7}
                          max={1.3}
                          step={0.05}
                          disabled={!cfg.enabled}
                          value={cfg.scale}
                          onChange={(e) =>
                            patchCharacter(charId, { scale: Number(e.target.value) })
                          }
                          className="w-full accent-sky-600 mt-1"
                        />
                      </div>
                    </div>

                    {charId === 'kristoper' && (
                      <div>
                        <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                          Jangkar Posisi Kristoper
                        </label>
                        <select
                          value={cfg.anchorMode}
                          disabled={!cfg.enabled}
                          onChange={(e) =>
                            patchCharacter('kristoper', {
                              anchorMode: e.target.value as KristoperAnchorMode,
                            })
                          }
                          className="w-full rounded-md border border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#0d1b31] px-2 py-1.5 text-[11px] text-slate-900 dark:text-slate-100"
                        >
                          <option value="aidan_shoulder">Bertumpu di Bahu Pak Guru Aidan</option>
                          <option value="stage">Berdiri / Melompat di Panggung Kelas</option>
                        </select>
                      </div>
                    )}

                    {charId === 'asep' && (
                      <div className="space-y-2">
                        <div>
                          <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                            Jangkar Posisi Asep
                          </label>
                          <select
                            value={cfg.anchorMode}
                            disabled={!cfg.enabled}
                            onChange={(e) =>
                              patchCharacter('asep', {
                                anchorMode: e.target.value as KristoperAnchorMode,
                              })
                            }
                            className="w-full rounded-md border border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#0d1b31] px-2 py-1.5 text-[11px] text-slate-900 dark:text-slate-100"
                          >
                            <option value="stage">Berdiri di Panggung Kelas</option>
                            <option value="aidan_shoulder">Bertumpu di Bahu Kiri Pak Guru Aidan</option>
                          </select>
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-0.5">
                          <label className="inline-flex items-center gap-1.5 text-[11px] text-slate-700 dark:text-slate-300 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={Boolean(cfg.useSunglasses)}
                              disabled={!cfg.enabled}
                              onChange={(e) =>
                                patchCharacter('asep', { useSunglasses: e.target.checked })
                              }
                              className="rounded border-slate-300 text-sky-600"
                            />
                            Kacamata Hitam Komedi
                          </label>
                          <span className="text-[10px] text-slate-400">
                            Tuksedo Resmi
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Trio Multi-Turn Dialogue Sequencer */}
          <div className="rounded-xl border border-[#d6e6f5] dark:border-[#1f3659] bg-[#f8fbff] dark:bg-[#081121] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Urutan Interaksi & Dialog Trio ({scene.dialogueTurns.length} giliran ·{' '}
                  <span className="font-mono-num">{totalTurnDuration.toFixed(1)}s</span>)
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Setiap giliran memicu karakter pembicara, pose aksi, reaksi pendengar, dan suara terpisah.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleLoadSampleTurns}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-sky-300 dark:border-sky-700 bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300 hover:bg-sky-100 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Muat Contoh Interaksi Trio (4 Giliran)
                </button>
                <button
                  type="button"
                  onClick={addTurn}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#0d1b31] text-slate-800 dark:text-slate-100 hover:bg-sky-50 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Tambah Giliran
                </button>
                {segment.id === 'main' && scene.dialogueTurns.length > 0 && (
                  <button
                    type="button"
                    onClick={handleSyncTurnsToSegmentScript}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#0d1b31] text-slate-700 dark:text-slate-200 hover:bg-sky-50 transition-colors"
                  >
                    Salin ke Naskah Segmen
                  </button>
                )}
                {scene.dialogueTurns.length > 0 && (
                  <button
                    type="button"
                    disabled={busyAction !== null || turnsWithAudioCount === 0}
                    onClick={() => onAssembleTrioAudio(segment.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-sky-600 text-white hover:bg-sky-700 transition-colors disabled:opacity-50"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    {busyAction === `trio-assemble:${segment.id}`
                      ? 'Menggabungkan WAV...'
                      : `Gabung Audio Trio (${turnsWithAudioCount}/${scene.dialogueTurns.length})`}
                  </button>
                )}
              </div>
            </div>

            <input
              ref={turnFileInputRef}
              type="file"
              accept="audio/*"
              onChange={handleTurnFileSelected}
              className="hidden"
            />

            {scene.dialogueTurns.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[#c2daf0] dark:border-[#264168] p-4 text-center text-xs text-slate-500 dark:text-slate-400">
                Belum ada giliran dialog Trio pada segmen ini (hanya menggunakan suara narasi segmen tunggal). Klik &ldquo;Muat Contoh Interaksi Trio&rdquo; atau &ldquo;Tambah Giliran&rdquo; untuk mengaktifkan dialog bergantian.
              </div>
            ) : (
              <div className="space-y-3">
                {scene.dialogueTurns.map((turn, idx) => {
                  const others = (['aidan', 'kristoper', 'asep'] as TrioCharacterId[]).filter(
                    (c) => c !== turn.speaker,
                  );
                  return (
                    <div
                      key={turn.id}
                      className="rounded-lg border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] p-3 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono-num text-[11px] font-semibold px-2 py-0.5 rounded bg-[#eaf3fc] dark:bg-[#142642] text-sky-700 dark:text-sky-300">
                            #{idx + 1}
                          </span>
                          <select
                            value={turn.speaker}
                            onChange={(e) =>
                              updateTurn(turn.id, {
                                speaker: e.target.value as TrioCharacterId,
                              })
                            }
                            aria-label="Pembicara giliran"
                            className="rounded-md border border-[#c2daf0] dark:border-[#264168] bg-[#f5f9fe] dark:bg-[#081121] px-2 py-1 text-xs font-semibold text-slate-900 dark:text-slate-100"
                          >
                            <option value="aidan">Pak Guru Aidan</option>
                            <option value="kristoper">Kristoper Asnawi (Si Oren)</option>
                            <option value="asep">Asep Sekelekton</option>
                          </select>

                          <select
                            value={turn.action}
                            onChange={(e) =>
                              updateTurn(turn.id, { action: e.target.value as TrioPose })
                            }
                            aria-label="Aksi pose giliran"
                            className="rounded-md border border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#081121] px-2 py-1 text-xs text-slate-700 dark:text-slate-200"
                          >
                            {POSE_OPTIONS.map((p) => (
                              <option key={p.value} value={p.value}>
                                {p.label}
                              </option>
                            ))}
                          </select>

                          <select
                            value={turn.expression}
                            onChange={(e) =>
                              updateTurn(turn.id, {
                                expression: e.target.value as PresenterExpression,
                              })
                            }
                            aria-label="Ekspresi giliran"
                            className="rounded-md border border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#081121] px-2 py-1 text-xs text-slate-700 dark:text-slate-200"
                          >
                            {Object.entries(t.expressionOptions).map(([val, lbl]) => (
                              <option key={val} value={val}>
                                {lbl}
                              </option>
                            ))}
                          </select>

                          <label className="inline-flex items-center gap-1 text-[11px] text-slate-600 dark:text-slate-300">
                            Durasi:
                            <input
                              type="number"
                              min={1.5}
                              max={60}
                              step={0.5}
                              value={turn.durationSec}
                              onChange={(e) =>
                                updateTurn(turn.id, {
                                  durationSec: Math.max(1.5, Number(e.target.value) || 2),
                                })
                              }
                              className="w-16 font-mono-num rounded border border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#081121] px-1.5 py-0.5 text-xs text-slate-900 dark:text-slate-100"
                            />
                            s
                          </label>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveTurn(idx, -1)}
                            aria-label="Pindah naik"
                            className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white disabled:opacity-30"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === scene.dialogueTurns.length - 1}
                            onClick={() => moveTurn(idx, 1)}
                            aria-label="Pindah turun"
                            className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white disabled:opacity-30"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeTurn(turn.id)}
                            aria-label="Hapus giliran"
                            className="p-1 text-slate-400 hover:text-red-600"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <textarea
                        rows={2}
                        value={turn.line}
                        onChange={(e) => updateTurn(turn.id, { line: e.target.value })}
                        placeholder="Dialog karakter pada giliran ini..."
                        className="w-full rounded-md border border-[#d6e6f5] dark:border-[#1f3659] bg-[#f9fcff] dark:bg-[#081121] px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-sky-500"
                      />

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                          {others.map((otherId) => (
                            <label key={otherId} className="inline-flex items-center gap-1">
                              <span>Reaksi {TRIO_CHARACTER_SPECS[otherId].name.split(' ')[0]}:</span>
                              <select
                                value={turn.listenerReactions?.[otherId] ?? 'listening'}
                                onChange={(e) =>
                                  updateTurn(turn.id, {
                                    listenerReactions: {
                                      ...(turn.listenerReactions ?? {}),
                                      [otherId]: e.target.value as TrioReaction,
                                    },
                                  })
                                }
                                className="rounded border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#081121] px-1.5 py-0.5 text-[11px] text-slate-700 dark:text-slate-200"
                              >
                                {REACTION_OPTIONS.map((r) => (
                                  <option key={r.value} value={r.value}>
                                    {r.label}
                                  </option>
                                ))}
                              </select>
                            </label>
                          ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            disabled={busyAction !== null || !turn.line.trim()}
                            onClick={() => onGenerateTurnTts(segment.id, turn.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-sky-600 text-white hover:bg-sky-700 disabled:opacity-50"
                          >
                            <Volume2 className="w-3 h-3" />
                            {busyAction === `trio-tts:${segment.id}:${turn.id}`
                              ? 'TTS...'
                              : `TTS (${scene.characters[turn.speaker].voiceName})`}
                          </button>

                          <button
                            type="button"
                            disabled={busyAction !== null}
                            onClick={() => {
                              pendingUploadTurnRef.current = turn.id;
                              turnFileInputRef.current?.click();
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium border border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#081121] text-slate-700 dark:text-slate-200 hover:bg-sky-50 disabled:opacity-50"
                          >
                            <Upload className="w-3 h-3" />
                            Unggah WAV
                          </button>

                          {turn.actualAudioDurationSec ? (
                            <span className="font-mono-num text-[11px] text-emerald-700 dark:text-emerald-300 font-medium">
                              {turn.actualAudioDurationSec.toFixed(2)}s
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] text-amber-600 dark:text-amber-400">
                              <AlertTriangle className="w-3 h-3" />
                              Belum ada audio
                            </span>
                          )}
                        </div>
                      </div>

                      {turn.audioUrl && (
                        <audio
                          key={`${turn.id}-${turn.audioUrl}`}
                          preload="metadata"
                          controls
                          src={turn.audioUrl}
                          className="w-full h-8"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* 8 Presentation Props Timeline Manager */}
          <div className="rounded-xl border border-[#d6e6f5] dark:border-[#1f3659] bg-[#f8fbff] dark:bg-[#081121] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Benda Pendukung Presentasi (8 Aset Vektor 2D · {(scene.presentationProps ?? []).length} aktif)
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Whiteboard, Buku, Lampu Ide, Atom, Kaca Pembesar, Timeline, Balon Percakapan, dan Peta yang muncul mengikuti linimasa materi.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const recommended = buildRecommendedPropsForBackdrop(
                      segment.animation.backdrop,
                      project.subject,
                      segment.targetDurationSec,
                    );
                    patchScene((curr) => ({ ...curr, presentationProps: recommended }));
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-sky-300 dark:border-sky-700 bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300 hover:bg-sky-100 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Rekomendasi Sesuai Latar
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const allTypes = Object.keys(PRESENTATION_PROP_CATALOG) as PresentationPropType[];
                    const existing = scene.presentationProps ?? [];
                    const nextType = allTypes[existing.length % allTypes.length];
                    const meta = PRESENTATION_PROP_CATALOG[nextType];
                    const maxDur = Math.max(6, segment.actualAudioDurationSec ?? segment.targetDurationSec);
                    const start = Number(Math.min(maxDur - 3, existing.length * 2.5).toFixed(1));
                    const end = Number(Math.min(maxDur, start + 6).toFixed(1));
                    const newProp: PresentationPropItem = {
                      id: `prop-${Date.now()}`,
                      type: nextType,
                      label: meta.name,
                      caption: meta.defaultCaption,
                      startSec: Math.max(0, start),
                      endSec: Math.max(start + 1.5, end),
                      zone: existing.length % 2 === 0 ? 'stage_upper_left' : 'near_presenter',
                      scale: 0.95,
                      animationStyle: meta.defaultAnim,
                      enabled: true,
                    };
                    patchScene((curr) => ({
                      ...curr,
                      presentationProps: [...(curr.presentationProps ?? []), newProp],
                    }));
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#0d1b31] text-slate-800 dark:text-slate-100 hover:bg-sky-50 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Tambah Aset
                </button>
              </div>
            </div>

            {(scene.presentationProps ?? []).length === 0 ? (
              <div className="rounded-lg border border-dashed border-[#c2daf0] dark:border-[#264168] p-3 text-center text-xs text-slate-500 dark:text-slate-400">
                Belum ada benda pendukung presentasi pada segmen ini. Klik &ldquo;Rekomendasi Sesuai Latar&rdquo; atau &ldquo;Tambah Aset&rdquo;.
              </div>
            ) : (
              <div className="space-y-2.5">
                {(scene.presentationProps ?? []).map((prop) => {
                  const updateProp = (patch: Partial<PresentationPropItem>) => {
                    patchScene((curr) => ({
                      ...curr,
                      presentationProps: (curr.presentationProps ?? []).map((item) =>
                        item.id === prop.id ? { ...item, ...patch } : item,
                      ),
                    }));
                  };
                  return (
                    <div
                      key={prop.id}
                      className="rounded-lg border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] p-3 grid grid-cols-1 md:grid-cols-12 gap-2 items-center"
                    >
                      <div className="md:col-span-3 flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={prop.enabled}
                          onChange={(e) => updateProp({ enabled: e.target.checked })}
                          aria-label="Aktifkan aset presentasi"
                          className="rounded border-slate-300 text-sky-600"
                        />
                        <select
                          value={prop.type}
                          onChange={(e) => {
                            const nextType = e.target.value as PresentationPropType;
                            const meta = PRESENTATION_PROP_CATALOG[nextType];
                            updateProp({
                              type: nextType,
                              label: meta.name,
                              animationStyle: meta.defaultAnim,
                            });
                          }}
                          className="w-full rounded border border-[#c2daf0] dark:border-[#264168] bg-[#f5f9fe] dark:bg-[#081121] px-2 py-1 text-xs font-medium text-slate-900 dark:text-slate-100"
                        >
                          {Object.values(PRESENTATION_PROP_CATALOG).map((item) => (
                            <option key={item.type} value={item.type}>
                              {item.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="md:col-span-3">
                        <input
                          type="text"
                          value={prop.caption ?? ''}
                          onChange={(e) => updateProp({ caption: e.target.value })}
                          placeholder="Teks / label di aset..."
                          className="w-full rounded border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#081121] px-2 py-1 text-xs text-slate-900 dark:text-slate-100"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <select
                          value={prop.zone}
                          onChange={(e) => updateProp({ zone: e.target.value as PresentationPropZone })}
                          className="w-full rounded border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#081121] px-2 py-1 text-xs text-slate-800 dark:text-slate-200"
                        >
                          {PROP_ZONE_OPTIONS.map((z) => (
                            <option key={z.value} value={z.value}>
                              {z.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="md:col-span-2">
                        <select
                          value={prop.animationStyle}
                          onChange={(e) => updateProp({ animationStyle: e.target.value as PresentationPropAnim })}
                          className="w-full rounded border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#081121] px-2 py-1 text-xs text-slate-800 dark:text-slate-200"
                        >
                          {PROP_ANIM_OPTIONS.map((a) => (
                            <option key={a.value} value={a.value}>
                              {a.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="md:col-span-2 flex items-center justify-end gap-1.5">
                        <input
                          type="number"
                          min={0}
                          step={0.5}
                          value={prop.startSec}
                          onChange={(e) => updateProp({ startSec: Math.max(0, Number(e.target.value) || 0) })}
                          aria-label="Mulai detik aset"
                          className="w-12 font-mono-num rounded border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#081121] px-1 py-1 text-[11px] text-slate-900 dark:text-slate-100"
                        />
                        <span className="text-[11px] text-slate-400">–</span>
                        <input
                          type="number"
                          min={0.5}
                          step={0.5}
                          value={prop.endSec}
                          onChange={(e) =>
                            updateProp({
                              endSec: Math.max(prop.startSec + 0.5, Number(e.target.value) || prop.startSec + 1),
                            })
                          }
                          aria-label="Selesai detik aset"
                          className="w-12 font-mono-num rounded border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#081121] px-1 py-1 text-[11px] text-slate-900 dark:text-slate-100"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            patchScene((curr) => ({
                              ...curr,
                              presentationProps: (curr.presentationProps ?? []).filter((p) => p.id !== prop.id),
                            }))
                          }
                          aria-label="Hapus aset"
                          className="p-1 text-slate-400 hover:text-red-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
};
