import React from 'react';
import { AlertTriangle, CheckCircle2, Clock, Download, Film } from 'lucide-react';
import { TranslationBundle } from '../i18n/translations';
import { SegmentId, VideoProject } from '../types/studio';
import { downloadMedia } from '../utils/downloadMedia';
import { getTimelineSegmentDuration } from '../utils/segmentTimeline';

interface TimelineOverviewProps {
  project: VideoProject;
  t: TranslationBundle;
  busyAction: string | null;
  renderProgress: number;
  onSelectSegment: (segId: SegmentId) => void;
  onRenderFullVideo: () => Promise<void>;
  onApplyTotalProductionDuration?: (totalSec: number) => void;
  onRenderAllSegments: () => Promise<void>;
}

function formatTs(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = (sec % 60).toFixed(1).padStart(4, '0');
  return `${String(m).padStart(2, '0')}:${s}`;
}

export const TimelineOverview: React.FC<TimelineOverviewProps> = ({
  project,
  t,
  busyAction,
  renderProgress,
  onSelectSegment,
  onRenderFullVideo,
  onApplyTotalProductionDuration,
  onRenderAllSegments,
}) => {
  const order: SegmentId[] = ['opening', 'main', 'closing'];

  let cursor = 0;
  const rows = order.map((segId) => {
    const seg = project.segments[segId];
    const effective = getTimelineSegmentDuration(seg);
    const startSec = cursor;
    const endSec = cursor + effective;
    cursor = endSec;
    const conflict =
      seg.actualAudioDurationSec !== null &&
      seg.actualAudioDurationSec > seg.targetDurationSec + 0.25;
    return { segId, seg, effective, startSec, endSec, conflict };
  });

  const totalDuration = cursor;
  const allSegmentsRendered = order.every(
    (id) => project.segments[id].render.verified && !project.segments[id].render.stale,
  );
  const allSegmentsHaveAudio = order.every((id) => Boolean(project.segments[id].audioUrl));
  const fullStatus =
    busyAction === 'render:full'
      ? t.encodingStatuses.rendering
      : project.fullRender.encodingStatus === 'failed'
        ? t.encodingStatuses.failed
        : project.fullRender.encodingStatus === 'stale'
          ? t.encodingStatuses.stale
          : project.fullRender.verified
            ? t.encodingStatuses.verified
            : t.encodingStatuses.not_rendered;


  return (
    <div className="space-y-6">
      {/* Master Proportional Timeline Bar */}
      <section className="rounded-xl border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.navTimeline}
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {onApplyTotalProductionDuration && (
              <div className="flex items-center gap-1.5 text-xs">
                <span className="text-slate-500 dark:text-slate-400">
                  {t.totalProductionTargetLabel}:
                </span>
                {[60, 90, 120, 180].map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => onApplyTotalProductionDuration(sec)}
                    className="px-2 py-1 rounded-md border border-[#c2daf0] dark:border-[#264168] bg-[#f5f9fe] dark:bg-[#081121] text-slate-700 dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-[#142642] font-mono-num transition-colors"
                  >
                    {sec}s
                  </button>
                ))}
              </div>
            )}
            <div className="text-xs text-slate-600 dark:text-slate-300 font-mono-num">
              {t.totalProjectDurationLabel}:{' '}
              <span className="font-semibold text-slate-900 dark:text-white">
                {formatTs(totalDuration)} ({totalDuration.toFixed(2)}s)
              </span>
            </div>
          </div>
        </div>

        <div className="w-full h-11 rounded-lg bg-[#eaf3fc] dark:bg-[#081121] border border-[#d6e6f5] dark:border-[#1f3659] flex overflow-hidden p-1 gap-1">
          {rows.map(({ segId, effective, startSec, endSec }) => {
            const bgClass =
              segId === 'opening'
                ? 'bg-sky-600 text-white'
                : segId === 'main'
                  ? 'bg-sky-500/85 text-white'
                  : 'bg-slate-700 dark:bg-sky-800 text-white';
            return (
              <button
                key={segId}
                type="button"
                onClick={() => onSelectSegment(segId)}
                style={{ flex: `${effective} 1 0%`, minWidth: 0 }}
                className={`${bgClass} rounded-md px-2.5 flex items-center justify-between text-xs font-medium hover:opacity-95 transition-opacity overflow-hidden`}
              >
                <span className="truncate">{t.segmentNames[segId]}</span>
                <span className="font-mono-num text-[11px] opacity-90 ml-2 whitespace-nowrap">
                  {formatTs(startSec)}–{formatTs(endSec)}
                </span>
              </button>
            );
          })}
        </div>

        {/* Segment Metrics Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#d6e6f5] dark:border-[#1f3659] text-slate-500 dark:text-slate-400">
                <th className="py-2.5 pr-4 font-medium">{t.qcColScope}</th>
                <th className="py-2.5 px-3 font-medium">Karakter / Trio</th>
                <th className="py-2.5 px-3 font-medium">{t.startEndLabel}</th>
                <th className="py-2.5 px-3 font-medium text-right">{t.targetDurationLabel}</th>
                <th className="py-2.5 px-3 font-medium text-right">{t.actualNarrationLabel}</th>
                <th className="py-2.5 px-3 font-medium text-right">{t.actualRenderedLabel}</th>
                <th className="py-2.5 pl-3 font-medium text-right">{t.encodingStatusLabel}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#eaf3fc] dark:divide-[#152847]">
              {rows.map(({ segId, seg, startSec, endSec, conflict }) => (
                <tr
                  key={segId}
                  onClick={() => onSelectSegment(segId)}
                  className="hover:bg-[#f5f9fe] dark:hover:bg-[#142642] cursor-pointer transition-colors"
                >
                  <td className="py-3 pr-4 font-medium text-slate-900 dark:text-slate-100">
                    {t.segmentNames[segId]}
                  </td>
                  <td className="py-3 px-3 text-[11px] text-slate-600 dark:text-slate-300">
                    {seg.trioScene?.enabled === false ? (
                      <span>Solo Potret</span>
                    ) : (
                      <span>
                        {seg.trioScene?.layoutPreset === 'solo_aidan'
                          ? 'Aidan Solo'
                          : seg.trioScene?.characters.asep.enabled && seg.trioScene?.layoutPreset === 'trio_classroom'
                            ? 'Trio (Aidan + Oren + Asep)'
                            : 'Duo (Aidan + Oren)'}
                        {(seg.trioScene?.dialogueTurns?.length ?? 0) > 0
                          ? ` · ${seg.trioScene?.dialogueTurns.length} giliran`
                          : ''}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-3 font-mono-num text-slate-600 dark:text-slate-300">
                    {formatTs(startSec)} — {formatTs(endSec)}
                  </td>
                  <td className="py-3 px-3 font-mono-num text-right text-slate-700 dark:text-slate-200">
                    {seg.targetDurationSec.toFixed(1)}s
                  </td>
                  <td className="py-3 px-3 font-mono-num text-right text-slate-700 dark:text-slate-200">
                    {seg.actualAudioDurationSec !== null ? `${seg.actualAudioDurationSec.toFixed(2)}s` : '—'}
                  </td>
                  <td className="py-3 px-3 font-mono-num text-right text-slate-700 dark:text-slate-200">
                    {seg.render.actualRenderedDurationSec !== null
                      ? `${seg.render.actualRenderedDurationSec.toFixed(2)}s`
                      : '—'}
                  </td>
                  <td className="py-3 pl-3 text-right">
                    {seg.render.encodingStatus === 'failed' ? (
                      <span className="inline-flex items-center gap-1 text-red-600 dark:text-red-400 font-medium">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        {t.encodingStatuses.failed}
                      </span>
                    ) : seg.render.stale ? (
                      <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300 font-medium">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        {t.encodingStatuses.stale}
                      </span>
                    ) : conflict ? (
                      <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300 font-medium">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        WARNING
                      </span>
                    ) : seg.render.verified ? (
                      <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {t.encodingStatuses.verified}
                      </span>
                    ) : (
                      <span className="text-slate-500 dark:text-slate-400">
                        {t.encodingStatuses.not_rendered}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Complete Merged Video Export */}
      <section className="rounded-xl border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.fullExportHeading}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono-num">
              {t.encodingStatusLabel}:{' '}
              <span
                className={
                  project.fullRender.verified && project.fullRender.encodingStatus !== 'stale'
                    ? 'text-emerald-700 dark:text-emerald-300 font-semibold'
                    : project.fullRender.encodingStatus === 'failed'
                      ? 'text-red-600 dark:text-red-400 font-semibold'
                      : 'text-amber-700 dark:text-amber-300 font-semibold'
                }
              >
                {fullStatus}
              </span>
              {project.fullRender.actualRenderedDurationSec !== null
                ? ` · ${t.actualRenderedLabel}: ${project.fullRender.actualRenderedDurationSec.toFixed(2)}s`
                : ''}
              {project.fullRender.mp4Resolution ? ` · ${project.fullRender.mp4Resolution}` : ''}
              {!allSegmentsRendered ? ` · ${t.renderAllPrerequisites}` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busyAction !== null || !allSegmentsHaveAudio}
              title={!allSegmentsHaveAudio ? 'Lengkapi audio narasi Opening, Materi Utama, dan Closing terlebih dahulu.' : undefined}
              onClick={onRenderAllSegments}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold border border-sky-600 text-sky-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/30 transition-colors disabled:opacity-50 whitespace-nowrap"
            >
              <Film className="w-4 h-4" />
              {busyAction === 'render:all' ? 'Merender antrean segmen…' : 'Render Semua Segmen'}
            </button>
            <button
              type="button"
              disabled={!allSegmentsRendered || busyAction !== null}
              onClick={onRenderFullVideo}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold bg-sky-600 text-white hover:bg-sky-700 transition-colors disabled:opacity-50 whitespace-nowrap"
            >
              <Film className="w-4 h-4" />
              {busyAction === 'render:full' ? t.renderingProgressLabel : t.renderFullVideoBtn}
            </button>
          </div>
          {!allSegmentsHaveAudio && (
            <p className="text-xs text-amber-700 dark:text-amber-300">
              Render antrean tersedia setelah audio narasi Opening, Materi Utama, dan Closing lengkap.
            </p>
          )}
        </div>

        {busyAction === 'render:all' && (
          <div className="space-y-1.5" aria-live="polite">
            <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
              <span>Progres antrean render</span>
              <span className="font-mono-num">{renderProgress}%</span>
            </div>
            <div className="h-2 rounded-full overflow-hidden bg-sky-100 dark:bg-[#142642]">
              <div
                className="h-full rounded-full bg-sky-600 transition-all duration-300"
                style={{ width: `${renderProgress}%` }}
              />
            </div>
          </div>
        )}

        {project.fullRender.encodingError && (
          <p className="text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-lg px-3 py-2 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{project.fullRender.encodingError}</span>
          </p>
        )}

        {project.fullRender.verified && project.fullRender.mp4Url && project.fullRender.threeGpUrl && (
          <div className="space-y-3 pt-3 border-t border-[#e3eef9] dark:border-[#1c3254]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-300 font-mono-num">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  MP4 ({(project.fullRender.mp4FileSizeBytes / 1024).toFixed(1)} KB · {project.fullRender.mp4Resolution} · {project.fullRender.mp4Codec ?? 'h264'}/{project.fullRender.audioCodec ?? 'aac'}) · 3GP ({(project.fullRender.threeGpFileSizeBytes / 1024).toFixed(1)} KB · {project.fullRender.threeGpResolution} · {project.fullRender.threeGpCodec ?? 'mpeg4'}/aac)
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void downloadMedia(project.fullRender.mp4Url!, `${project.id}_full.mp4`).catch((error) => window.alert(error instanceof Error ? error.message : 'MP4 download failed.'))}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-900 dark:bg-sky-600 text-white hover:bg-slate-800 dark:hover:bg-sky-500 transition-colors whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  {t.downloadMp4Btn}
                </button>
                <button
                  type="button"
                  onClick={() => void downloadMedia(project.fullRender.threeGpUrl!, `${project.id}_full.3gp`).catch((error) => window.alert(error instanceof Error ? error.message : '3GP download failed.'))}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#142642] text-slate-800 dark:text-slate-100 hover:bg-sky-50 transition-colors whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  {t.download3gpBtn}
                </button>
                {project.fullRender.srtUrl && (
                  <button
                    type="button"
                    onClick={() => void downloadMedia(project.fullRender.srtUrl!, `${project.id}_full.srt`).catch((error) => window.alert(error instanceof Error ? error.message : 'Subtitle download failed.'))}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#142642] text-slate-800 dark:text-slate-100 hover:bg-sky-50 transition-colors whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {t.downloadFullSrtBtn}
                  </button>
                )}
              </div>
            </div>

            <video
              key={`${project.id}-full-${project.fullRender.mp4Url}`}
              preload="metadata"
              controls
              src={project.fullRender.mp4Url}
              className="w-full max-h-80 rounded-lg border border-[#d6e6f5] dark:border-[#1f3659] bg-black"
            />
          </div>
        )}
      </section>
    </div>
  );
};
