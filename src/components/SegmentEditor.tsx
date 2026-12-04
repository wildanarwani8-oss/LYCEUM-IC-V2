import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Film,
  Lock,
  Mic,
  Plus,
  RefreshCw,
  Sparkles,
  Square,
  Trash2,
  Unlock,
  Upload,
  Volume2,
} from 'lucide-react';
import { TranslationBundle } from '../i18n/translations';
import { downloadMedia } from '../utils/downloadMedia';
import {
  BackdropPreset,
  LanguageCode,
  MASTER_BLUEPRINTS,
  PresenterExpression,
  SegmentId,
  SubtitleCue,
  TransitionStyle,
  VideoProject,
  VideoSegment,
  VoiceOption,
} from '../types/studio';
import { TrioStudioControls } from './TrioStudioControls';

interface SegmentEditorProps {
  project: VideoProject;
  segment: VideoSegment;
  t: TranslationBundle;
  busyAction: string | null;
  renderProgress: number;
  onUpdateSegment: (segmentId: SegmentId, updater: (prev: VideoSegment) => VideoSegment) => void;
  onGenerateTts: (segmentId: SegmentId) => Promise<void>;
  onUploadAudio: (segmentId: SegmentId, dataUrl: string, source: 'uploaded' | 'recorded') => Promise<void>;
  onAdjustPace: (segmentId: SegmentId, newPace: number) => Promise<void>;
  onAssistScript: (segmentId: SegmentId) => Promise<void>;
  onRenderSegment: (segmentId: SegmentId) => Promise<void>;
  onAutoSyncSubtitles: (segmentId: SegmentId) => void;
  onGenerateTurnTts: (segmentId: SegmentId, turnId: string) => Promise<void>;
  onUploadTurnAudio: (segmentId: SegmentId, turnId: string, dataUrl: string) => Promise<void>;
  onAssembleTrioAudio: (segmentId: SegmentId) => Promise<void>;
}

export const SegmentEditor: React.FC<SegmentEditorProps> = ({
  project,
  segment,
  t,
  busyAction,
  renderProgress,
  onUpdateSegment,
  onGenerateTts,
  onUploadAudio,
  onAdjustPace,
  onAssistScript,
  onRenderSegment,
  onAutoSyncSubtitles,
  onGenerateTurnTts,
  onUploadTurnAudio,
  onAssembleTrioAudio,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const scriptTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [localPace, setLocalPace] = useState(segment.paceRate);

  useEffect(() => {
    setLocalPace(segment.paceRate);
  }, [segment.id, segment.paceRate]);

  const hasDurationConflict =
    segment.actualAudioDurationSec !== null &&
    segment.actualAudioDurationSec > segment.targetDurationSec + 0.25;

  const isLockedBlueprint =
    (segment.id === 'opening' || segment.id === 'closing') && segment.masterBlueprintLocked;

  const handleToggleLock = () => {
    onUpdateSegment(segment.id, (prev) => ({
      ...prev,
      masterBlueprintLocked: !prev.masterBlueprintLocked,
    }));
  };

  const handleRestoreBlueprint = () => {
    const bp = MASTER_BLUEPRINTS[project.videoLanguage as LanguageCode];
    const restoredScript =
      segment.id === 'opening' ? bp.opening(project.subject) : bp.closing();
    onUpdateSegment(segment.id, (prev) => ({
      ...prev,
      script: restoredScript,
      masterBlueprintLocked: true,
    }));
  };

  const handleAudioFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        await onUploadAudio(segment.id, reader.result, 'uploaded');
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleToggleRecording = async () => {
    setMicError(null);
    if (isRecording && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      recordedChunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) recordedChunksRef.current.push(ev.data);
      };
      recorder.onstop = () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const blob = new Blob(recordedChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        const reader = new FileReader();
        reader.onload = async () => {
          if (typeof reader.result === 'string') {
            await onUploadAudio(segment.id, reader.result, 'recorded');
          }
        };
        reader.readAsDataURL(blob);
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch (err) {
      setMicError(err instanceof Error ? err.message : 'Microphone access denied.');
    }
  };

  const updateCue = (index: number, patch: Partial<SubtitleCue>) => {
    onUpdateSegment(segment.id, (prev) => {
      const next = [...prev.subtitles];
      next[index] = { ...next[index], ...patch };
      return { ...prev, subtitles: next };
    });
  };

  const removeCue = (index: number) => {
    onUpdateSegment(segment.id, (prev) => ({
      ...prev,
      subtitles: prev.subtitles.filter((_, idx) => idx !== index),
    }));
  };

  const addCue = () => {
    onUpdateSegment(segment.id, (prev) => {
      const lastEnd = prev.subtitles.length
        ? prev.subtitles[prev.subtitles.length - 1].endSec
        : 0;
      const maxEnd = Math.max(prev.targetDurationSec, prev.actualAudioDurationSec ?? 0);
      return {
        ...prev,
        subtitles: [
          ...prev.subtitles,
          {
            id: `cue-${Date.now()}`,
            startSec: Number(lastEnd.toFixed(2)),
            endSec: Number(Math.max(lastEnd + 2.5, maxEnd).toFixed(2)),
            text: '',
          },
        ],
      };
    });
  };

  return (
    <div className="space-y-6">
      {/* Duration Conflict Notification (Never truncates dialogue) */}
      {hasDurationConflict && (
        <div className="rounded-xl border border-amber-300 dark:border-amber-700/80 bg-amber-50/90 dark:bg-amber-950/40 p-4 flex flex-col gap-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-sm font-semibold text-amber-950 dark:text-amber-200">
                {t.durationConflictTitle}
              </h4>
              <p className="text-xs text-amber-900 dark:text-amber-300/90 leading-relaxed">
                {t.durationConflictBody}{' '}
                <span className="font-mono-num font-semibold">
                  ({segment.actualAudioDurationSec?.toFixed(2)}s vs {segment.targetDurationSec.toFixed(1)}s)
                </span>
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onUpdateSegment(segment.id, (prev) => ({
                  ...prev,
                  targetDurationSec: Math.ceil(prev.actualAudioDurationSec ?? prev.targetDurationSec),
                }))
              }
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-600 text-white hover:bg-amber-700 transition-colors whitespace-nowrap"
            >
              {t.expandTargetBtn} ({Math.ceil(segment.actualAudioDurationSec ?? segment.targetDurationSec)}s)
            </button>
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={() => onAdjustPace(segment.id, Math.min(1.35, Number((segment.paceRate + 0.1).toFixed(2))))}
              className="px-3 py-1.5 rounded-lg text-xs font-medium border border-amber-400 dark:border-amber-700 bg-white dark:bg-[#0d1b31] text-amber-900 dark:text-amber-200 hover:bg-amber-100/60 transition-colors whitespace-nowrap disabled:opacity-50"
            >
              {t.increasePaceBtn}
            </button>
            <button
              type="button"
              onClick={() => {
                if (isLockedBlueprint) handleToggleLock();
                setTimeout(() => scriptTextareaRef.current?.focus(), 50);
              }}
              className="px-3 py-1.5 rounded-lg text-xs font-medium border border-amber-400 dark:border-amber-700 bg-white dark:bg-[#0d1b31] text-amber-900 dark:text-amber-200 hover:bg-amber-100/60 transition-colors whitespace-nowrap"
            >
              {t.editScriptCueBtn}
            </button>
          </div>
        </div>
      )}

      {/* 1. Script & Official Blueprint Protection */}
      <section className="rounded-xl border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.segmentNames[segment.id]}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t.segmentDescriptions[segment.id]}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {(segment.id === 'opening' || segment.id === 'closing') && (
              <>
                <button
                  type="button"
                  onClick={handleToggleLock}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#c2daf0] dark:border-[#264168] bg-[#f5f9fe] dark:bg-[#142642] text-slate-700 dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-[#1b3254] transition-colors whitespace-nowrap"
                >
                  {isLockedBlueprint ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                  {isLockedBlueprint ? t.unlockBlueprintBtn : t.lockBlueprintBtn}
                </button>
                <button
                  type="button"
                  onClick={handleRestoreBlueprint}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#0d1b31] text-slate-700 dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-[#142642] transition-colors whitespace-nowrap"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  {t.resetBlueprintBtn}
                </button>
              </>
            )}
            {segment.id === 'main' && (
              <button
                type="button"
                disabled={busyAction !== null}
                onClick={() => onAssistScript(segment.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-sky-300 dark:border-sky-700 bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300 hover:bg-sky-100 dark:hover:bg-sky-900/50 transition-colors whitespace-nowrap disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5" />
                {t.assistScriptBtn}
              </button>
            )}
          </div>
        </div>

        {(segment.id === 'opening' || segment.id === 'closing') && (
          <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 bg-[#eaf3fc] dark:bg-[#142642] px-3 py-2 rounded-lg">
            {isLockedBlueprint ? (
              <Lock className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
            ) : (
              <Unlock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            )}
            <span>{isLockedBlueprint ? t.masterBlueprintLockedLabel : t.masterBlueprintUnlockedLabel}</span>
          </div>
        )}

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            {t.scriptLabel}
          </label>
          <textarea
            ref={scriptTextareaRef}
            rows={4}
            readOnly={isLockedBlueprint}
            value={segment.script}
            dir={project.videoLanguage === 'ar' ? 'rtl' : 'ltr'}
            onChange={(e) =>
              onUpdateSegment(segment.id, (prev) => ({
                ...prev,
                script: e.target.value,
              }))
            }
            className={`w-full rounded-lg border px-3 py-2.5 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-sky-500 ${
              isLockedBlueprint
                ? 'border-[#d6e6f5] dark:border-[#1f3659] bg-[#f5f9fe] dark:bg-[#091528] text-slate-600 dark:text-slate-300 cursor-not-allowed'
                : 'border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#081121] text-slate-900 dark:text-slate-100'
            }`}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.targetDurationLabel} (sec)
            </label>
            <input
              type="number"
              min={4}
              max={600}
              value={segment.targetDurationSec}
              onChange={(e) =>
                onUpdateSegment(segment.id, (prev) => ({
                  ...prev,
                  targetDurationSec: Math.min(600, Math.max(4, Number(e.target.value) || 4)),
                }))
              }
              className="w-full font-mono-num rounded-lg border border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#081121] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div className="md:col-span-2 space-y-1.5">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.slideTitleLabel}
            </label>
            <input
              type="text"
              value={segment.slideTitle}
              dir={project.videoLanguage === 'ar' ? 'rtl' : 'ltr'}
              onChange={(e) =>
                onUpdateSegment(segment.id, (prev) => ({
                  ...prev,
                  slideTitle: e.target.value,
                }))
              }
              className="w-full rounded-lg border border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#081121] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
            {t.slideBulletsLabel}
          </label>
          <textarea
            rows={3}
            value={segment.slideBullets.join('\n')}
            dir={project.videoLanguage === 'ar' ? 'rtl' : 'ltr'}
            onChange={(e) =>
              onUpdateSegment(segment.id, (prev) => ({
                ...prev,
                slideBullets: e.target.value.split('\n'),
              }))
            }
            className="w-full rounded-lg border border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#081121] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
        </div>
      </section>

      {/* 2. Narration & Audio Production */}
      <section className="rounded-xl border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {t.narrationHeading}
          </h3>
          <span className="font-mono-num text-xs text-slate-600 dark:text-slate-300">
            {segment.actualAudioDurationSec !== null
              ? `${t.audioReadyLabel} · ${segment.actualAudioDurationSec.toFixed(2)}s (${segment.audioSource})`
              : t.noAudioYet}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.voiceLabel}
            </label>
            <select
              value={segment.voiceName}
              onChange={(e) =>
                onUpdateSegment(segment.id, (prev) => ({
                  ...prev,
                  voiceName: e.target.value as VoiceOption,
                }))
              }
              className="w-full rounded-lg border border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#081121] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            >
              <option value="Charon">{t.voiceOptions.Charon}</option>
              <option value="Fenrir">{t.voiceOptions.Fenrir}</option>
              <option value="Puck">{t.voiceOptions.Puck}</option>
              <option value="Kore">{t.voiceOptions.Kore}</option>
              <option value="Zephyr">{t.voiceOptions.Zephyr}</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.paceRateLabel}:{' '}
              <span className="font-mono-num font-semibold">{localPace.toFixed(2)}x</span>
            </label>
            <input
              type="range"
              min={0.85}
              max={1.35}
              step={0.05}
              disabled={busyAction !== null}
              value={localPace}
              onChange={(e) => setLocalPace(Number(e.target.value))}
              onPointerUp={() => {
                if (Math.abs(localPace - segment.paceRate) >= 0.01) {
                  onAdjustPace(segment.id, localPace);
                }
              }}
              onKeyUp={() => {
                if (Math.abs(localPace - segment.paceRate) >= 0.01) {
                  onAdjustPace(segment.id, localPace);
                }
              }}
              className="w-full accent-sky-600 cursor-pointer mt-2 disabled:opacity-50"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={busyAction !== null}
            onClick={() => onGenerateTts(segment.id)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-sky-600 text-white hover:bg-sky-700 transition-colors disabled:opacity-50 whitespace-nowrap"
          >
            <Volume2 className="w-4 h-4" />
            {busyAction === `tts:${segment.id}` ? t.generatingTtsLabel : t.generateTtsBtn}
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            onChange={handleAudioFileChange}
            className="hidden"
          />
          <button
            type="button"
            disabled={busyAction !== null}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium border border-[#c2daf0] dark:border-[#264168] bg-[#f5f9fe] dark:bg-[#142642] text-slate-800 dark:text-slate-100 hover:bg-sky-50 dark:hover:bg-[#1b3254] transition-colors disabled:opacity-50 whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" />
            {t.uploadAudioBtn}
          </button>

          <button
            type="button"
            disabled={busyAction !== null}
            onClick={handleToggleRecording}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
              isRecording
                ? 'border-red-500 bg-red-600 text-white hover:bg-red-700'
                : 'border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#0d1b31] text-slate-800 dark:text-slate-100 hover:bg-sky-50 dark:hover:bg-[#142642]'
            }`}
          >
            {isRecording ? <Square className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            {isRecording ? t.stopRecordingBtn : t.recordMicBtn}
          </button>
        </div>

        {micError && (
          <p className="text-xs text-red-600 dark:text-red-400">{micError}</p>
        )}

        {segment.audioAnalysis && !segment.audioAnalysis.isSpeechLike && (
          <p className="text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-lg px-3 py-2 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{segment.audioAnalysis.rejectionReason}</span>
          </p>
        )}

        {segment.audioUrl && (
          <div className="pt-2 space-y-2">
            <audio
              key={`${project.id}-${segment.id}-${segment.audioUrl}`}
              preload="metadata"
              controls
              src={segment.audioUrl}
              className="w-full h-10"
            />
            {/* RMS Energy Envelope Visualizer */}
            {segment.energyEnvelope.length > 0 && (
              <div className="h-8 flex items-end gap-[2px] rounded-md bg-[#f5f9fe] dark:bg-[#081121] px-2 py-1 border border-[#d6e6f5] dark:border-[#1f3659] overflow-hidden">
                {segment.energyEnvelope
                  .filter((_, idx) => idx % Math.max(1, Math.floor(segment.energyEnvelope.length / 80)) === 0)
                  .slice(0, 80)
                  .map((val, idx) => (
                    <div
                      key={idx}
                      className="flex-1 bg-sky-500/75 dark:bg-sky-400/75 rounded-t-xs"
                      style={{ height: `${Math.max(12, Math.round(val * 100))}%` }}
                    />
                  ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* 3. Character Animation & Visuals */}
      <section className="rounded-xl border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] p-5 space-y-4">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          {t.visualAnimationHeading}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.backdropLabel}
            </label>
            <select
              value={segment.animation.backdrop}
              onChange={(e) =>
                onUpdateSegment(segment.id, (prev) => ({
                  ...prev,
                  animation: { ...prev.animation, backdrop: e.target.value as BackdropPreset },
                }))
              }
              className="w-full rounded-lg border border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#081121] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            >
              <option value="science_lab">{t.backdropOptions.science_lab}</option>
              <option value="history_gallery">{t.backdropOptions.history_gallery}</option>
              <option value="knowledge_library">{t.backdropOptions.knowledge_library}</option>
              <option value="sky_studio">{t.backdropOptions.sky_studio}</option>
              <option value="navy_academic">{t.backdropOptions.navy_academic}</option>
              <option value="frost_classroom">{t.backdropOptions.frost_classroom}</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.expressionLabel}
            </label>
            <select
              value={segment.animation.expression}
              onChange={(e) =>
                onUpdateSegment(segment.id, (prev) => ({
                  ...prev,
                  animation: {
                    ...prev.animation,
                    expression: e.target.value as PresenterExpression,
                  },
                }))
              }
              className="w-full rounded-lg border border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#081121] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            >
              <option value="welcoming">{t.expressionOptions.welcoming}</option>
              <option value="teaching">{t.expressionOptions.teaching}</option>
              <option value="authoritative">{t.expressionOptions.authoritative}</option>
              <option value="encouraging">{t.expressionOptions.encouraging}</option>
              <option value="humorous">{t.expressionOptions.humorous}</option>
              <option value="surprised">{t.expressionOptions.surprised}</option>
              <option value="thinking">{t.expressionOptions.thinking}</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.transitionLabel}
            </label>
            <select
              value={segment.animation.transitionIn}
              onChange={(e) =>
                onUpdateSegment(segment.id, (prev) => ({
                  ...prev,
                  animation: {
                    ...prev.animation,
                    transitionIn: e.target.value as TransitionStyle,
                  },
                }))
              }
              className="w-full rounded-lg border border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#081121] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            >
              <option value="crossfade">{t.transitionOptions.crossfade}</option>
              <option value="slide">{t.transitionOptions.slide}</option>
              <option value="cut">{t.transitionOptions.cut}</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.presenterPosLabel}
            </label>
            <select
              value={segment.animation.presenterPosition}
              onChange={(e) =>
                onUpdateSegment(segment.id, (prev) => ({
                  ...prev,
                  animation: {
                    ...prev.animation,
                    presenterPosition: e.target.value as 'left' | 'center',
                  },
                }))
              }
              className="w-full rounded-lg border border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#081121] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            >
              <option value="left">{t.presenterPosOptions.left}</option>
              <option value="center">{t.presenterPosOptions.center}</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.gestureIntensityLabel}:{' '}
              <span className="font-mono-num">{Math.round(segment.animation.gestureIntensity * 100)}%</span>
            </label>
            <input
              type="range"
              min={0.2}
              max={1.0}
              step={0.05}
              value={segment.animation.gestureIntensity}
              onChange={(e) =>
                onUpdateSegment(segment.id, (prev) => ({
                  ...prev,
                  animation: { ...prev.animation, gestureIntensity: Number(e.target.value) },
                }))
              }
              className="w-full accent-sky-600 cursor-pointer mt-2"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.blinkRateLabel}:{' '}
              <span className="font-mono-num">{segment.animation.blinkRatePerMin}/m</span>
            </label>
            <input
              type="range"
              min={10}
              max={24}
              step={1}
              value={segment.animation.blinkRatePerMin}
              onChange={(e) =>
                onUpdateSegment(segment.id, (prev) => ({
                  ...prev,
                  animation: { ...prev.animation, blinkRatePerMin: Number(e.target.value) },
                }))
              }
              className="w-full accent-sky-600 cursor-pointer mt-2"
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={segment.animation.showSlideCard}
            onChange={(e) =>
              onUpdateSegment(segment.id, (prev) => ({
                ...prev,
                animation: { ...prev.animation, showSlideCard: e.target.checked },
              }))
            }
            className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
          />
          {t.showSlideCardLabel}
        </label>
      </section>

      {/* 3B. Trio Character Animation & Dialogue Sequencer */}
      <TrioStudioControls
        project={project}
        segment={segment}
        t={t}
        busyAction={busyAction}
        onUpdateSegment={onUpdateSegment}
        onGenerateTurnTts={onGenerateTurnTts}
        onUploadTurnAudio={onUploadTurnAudio}
        onAssembleTrioAudio={onAssembleTrioAudio}
      />

      {/* 4. Subtitle Timeline Editor */}
      <section className="rounded-xl border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {t.subtitleTimelineHeading}
          </h3>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onAutoSyncSubtitles(segment.id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#c2daf0] dark:border-[#264168] bg-[#f5f9fe] dark:bg-[#142642] text-slate-800 dark:text-slate-100 hover:bg-sky-50 transition-colors whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {t.autoSyncSubtitlesBtn}
            </button>
            <button
              type="button"
              onClick={addCue}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#0d1b31] text-slate-800 dark:text-slate-100 hover:bg-sky-50 transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              {t.addCueBtn}
            </button>
          </div>
        </div>

        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {segment.subtitles.map((cue, idx) => (
            <div
              key={cue.id}
              className="grid grid-cols-12 gap-2 items-center rounded-lg border border-[#e3eef9] dark:border-[#1c3254] bg-[#f9fcff] dark:bg-[#081121] p-2"
            >
              <input
                type="number"
                step="0.1"
                min="0"
                value={cue.startSec}
                onChange={(e) => updateCue(idx, { startSec: Number(e.target.value) })}
                aria-label="Start seconds"
                className="col-span-3 sm:col-span-2 font-mono-num text-xs rounded border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] px-2 py-1.5 text-slate-800 dark:text-slate-100"
              />
              <input
                type="number"
                step="0.1"
                min="0"
                value={cue.endSec}
                onChange={(e) => updateCue(idx, { endSec: Number(e.target.value) })}
                aria-label="End seconds"
                className="col-span-3 sm:col-span-2 font-mono-num text-xs rounded border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] px-2 py-1.5 text-slate-800 dark:text-slate-100"
              />
              <input
                type="text"
                value={cue.text.replace(/\n/g, ' / ')}
                dir={project.subtitleLanguage === 'ar' ? 'rtl' : 'ltr'}
                onChange={(e) => updateCue(idx, { text: e.target.value.replace(/ \/ /g, '\n') })}
                className="col-span-5 sm:col-span-7 text-xs rounded border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] px-2.5 py-1.5 text-slate-900 dark:text-slate-100"
              />
              <button
                type="button"
                onClick={() => removeCue(idx)}
                aria-label="Delete cue"
                className="col-span-1 flex items-center justify-center p-1.5 text-slate-400 hover:text-red-600 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Independent Segment Rendering & Verified Downloads */}
      <section className="rounded-xl border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.renderOutputHeading}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono-num">
              {t.encodingStatusLabel}:{' '}
              <span
                className={
                  segment.render.verified && !segment.render.stale
                    ? 'text-emerald-700 dark:text-emerald-300 font-semibold'
                    : segment.render.encodingStatus === 'failed'
                      ? 'text-red-600 dark:text-red-400 font-semibold'
                      : 'text-amber-700 dark:text-amber-300 font-semibold'
                }
              >
                {busyAction === `render:${segment.id}`
                  ? t.encodingStatuses.rendering
                  : segment.render.stale
                    ? t.encodingStatuses.stale
                    : segment.render.verified
                      ? t.encodingStatuses.verified
                      : segment.render.encodingStatus === 'failed'
                        ? t.encodingStatuses.failed
                        : t.encodingStatuses.not_rendered}
              </span>
              {' · '}
              {t.actualRenderedLabel}:{' '}
              {segment.render.actualRenderedDurationSec !== null
                ? `${segment.render.actualRenderedDurationSec.toFixed(2)}s`
                : '—'}
              {segment.render.mp4Resolution ? ` · ${segment.render.mp4Resolution}` : ''}
            </p>
          </div>

          <button
            type="button"
            disabled={busyAction !== null || !segment.audioUrl}
            onClick={() => onRenderSegment(segment.id)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold bg-sky-600 text-white hover:bg-sky-700 transition-colors disabled:opacity-50 whitespace-nowrap"
          >
            <Film className="w-4 h-4" />
            {busyAction === 'render:all'
              ? `Antrean render ${renderProgress}%`
              : busyAction === `render:${segment.id}`
                ? `${t.renderingProgressLabel} ${renderProgress}%`
                : t.renderSegmentBtn}
          </button>
        </div>

        {!segment.audioUrl && (
          <p className="text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-lg px-3 py-2">
            {t.renderRequiredFirst}
          </p>
        )}

        {segment.render.encodingError && (
          <p className="text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-lg px-3 py-2 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{segment.render.encodingError}</span>
          </p>
        )}

        {segment.render.stale && (
          <p className="text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-lg px-3 py-2 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{t.staleRenderWarning}</span>
          </p>
        )}

        {(busyAction === 'render:all' || busyAction === `render:${segment.id}`) && (
          <div className="w-full h-2 rounded-full bg-[#eaf3fc] dark:bg-[#142642] overflow-hidden">
            <div
              className="h-full bg-sky-600 dark:bg-sky-400 transition-all duration-200"
              style={{ width: `${Math.max(8, renderProgress)}%` }}
            />
          </div>
        )}

        <div className="space-y-3 pt-2 border-t border-[#e3eef9] dark:border-[#1c3254]">
          {downloadError && (
            <p
              role="alert"
              className="text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-lg px-3 py-2"
            >
              {downloadError}
            </p>
          )}
          {(() => {
            const isSegmentVerifiedOutput =
              Boolean(segment.render.verified) &&
              !segment.render.stale &&
              segment.render.encodingStatus !== 'failed' &&
              Boolean(segment.render.mp4Url);
            return (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                    {isSegmentVerifiedOutput ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    )}
                    <span className="font-mono-num">
                      {isSegmentVerifiedOutput
                        ? `MP4 (${(segment.render.mp4FileSizeBytes / 1024).toFixed(1)} KB · ${segment.render.mp4Codec ?? 'h264'}/${segment.render.audioCodec ?? 'aac'}) · 3GP (${(segment.render.threeGpFileSizeBytes / 1024).toFixed(1)} KB · ${segment.render.threeGpCodec ?? 'mpeg4'}/aac)`
                        : `${t.actualNarrationLabel}: ${segment.actualAudioDurationSec !== null ? `${segment.actualAudioDurationSec.toFixed(2)}s` : '—'} · ${t.unverifiedExportLabel}`}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {isSegmentVerifiedOutput && segment.render.mp4Url && (
                      <button
                        type="button"
                        onClick={() => {
                          setDownloadError(null);
                          void downloadMedia(segment.render.mp4Url!, `${project.id}_${segment.id}.mp4`).catch((error) =>
                            setDownloadError(error instanceof Error ? error.message : 'MP4 download failed.'),
                          );
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 dark:bg-sky-600 text-white hover:bg-slate-800 dark:hover:bg-sky-500 transition-colors whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" />
                        {t.downloadMp4Btn}
                      </button>
                    )}
                    {isSegmentVerifiedOutput && segment.render.threeGpUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setDownloadError(null);
                          void downloadMedia(segment.render.threeGpUrl!, `${project.id}_${segment.id}.3gp`).catch((error) =>
                            setDownloadError(error instanceof Error ? error.message : '3GP download failed.'),
                          );
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#142642] text-slate-800 dark:text-slate-100 hover:bg-sky-50 transition-colors whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" />
                        {t.download3gpBtn}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setDownloadError(null);
                        void downloadMedia(
                          `/api/projects/${project.id}/media/subtitles/${segment.id}.srt`,
                          `${project.id}_${segment.id}.srt`,
                        ).catch((error) =>
                          setDownloadError(error instanceof Error ? error.message : 'Subtitle download failed.'),
                        );
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#142642] text-slate-800 dark:text-slate-100 hover:bg-sky-50 transition-colors whitespace-nowrap"
                    >
                      <Download className="w-3.5 h-3.5" />
                      {t.downloadSrtBtn}
                    </button>
                  </div>
                </div>

                {isSegmentVerifiedOutput && segment.render.mp4Url ? (
                  <video
                    key={`${project.id}-${segment.id}-${segment.render.mp4Url}`}
                    preload="metadata"
                    controls
                    src={segment.render.mp4Url}
                    className="w-full max-h-64 rounded-lg border border-[#d6e6f5] dark:border-[#1f3659] bg-black"
                  />
                ) : (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Output video final (MP4 &amp; 3GP) hanya ditampilkan setelah segmen selesai dirender dan lolos verifikasi ffprobe tanpa status stale atau failed.
                  </p>
                )}
              </>
            );
          })()}
        </div>
      </section>
    </div>
  );
};
