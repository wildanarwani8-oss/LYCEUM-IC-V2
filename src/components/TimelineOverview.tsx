import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Download,
  Film,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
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
  const [downloadError, setDownloadError] = useState<string | null>(null);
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
    const isFailed = seg.render.encodingStatus === 'failed';
    const isStale = Boolean(seg.render.stale) || seg.render.encodingStatus === 'stale';
    const isVerified = Boolean(seg.render.verified) && !isStale && !isFailed;
    const isUnverified = !isVerified && !isStale && !isFailed;
    return {
      segId,
      seg,
      effective,
      startSec,
      endSec,
      conflict,
      isFailed,
      isStale,
      isVerified,
      isUnverified,
    };
  });

  const totalDuration = cursor;
  const totalTargetDuration = order.reduce(
    (sum, id) => sum + (project.segments[id].targetDurationSec || 0),
    0,
  );
  const verifiedPreviewCount = rows.filter((r) => r.isVerified).length;
  const failedSegments = rows.filter((r) => r.isFailed);
  const staleSegments = rows.filter((r) => r.isStale);
  const unverifiedSegments = rows.filter((r) => r.isUnverified);

  const allSegmentsRendered = rows.every((r) => r.isVerified);
  const allSegmentsHaveAudio = order.every((id) => Boolean(project.segments[id].audioUrl));

  const isFullFailed = project.fullRender.encodingStatus === 'failed';
  const isFullStale = project.fullRender.encodingStatus === 'stale';
  const isFullVerified =
    Boolean(project.fullRender.verified) &&
    !isFullFailed &&
    !isFullStale &&
    Boolean(project.fullRender.mp4Url) &&
    Boolean(project.fullRender.threeGpUrl);

  const fullStatus =
    busyAction === 'render:full'
      ? t.encodingStatuses.rendering
      : isFullFailed
        ? t.encodingStatuses.failed
        : isFullStale
          ? t.encodingStatuses.stale
          : isFullVerified
            ? t.encodingStatuses.verified
            : t.encodingStatuses.not_rendered;

  const handleSafeDownload = async (url: string, filename: string, label: string) => {
    setDownloadError(null);
    try {
      await downloadMedia(url, filename);
    } catch (error) {
      setDownloadError(error instanceof Error ? error.message : `${label} download failed.`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Responsive Trailer Preview & Project Summary */}
      <section className="rounded-xl border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] p-5 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="text-xs font-semibold text-sky-700 dark:text-sky-300 tracking-wide">
              {t.trailerWorkspaceTitle} · LYCEUM | IX
            </div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white mt-0.5">
              {project.title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {project.subject} · {project.gradeLevel} · {project.aspectRatio ?? '16:9'}
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            {isFullVerified ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                {t.verifiedExportLabel}
              </span>
            ) : isFullFailed ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-red-700 dark:text-red-300">
                <XCircle className="w-4 h-4 shrink-0" />
                {t.encodingStatuses.failed}
              </span>
            ) : isFullStale ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-amber-700 dark:text-amber-300">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                {t.encodingStatuses.stale}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 font-semibold text-amber-700 dark:text-amber-300">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                {t.unverifiedExportLabel}
              </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* Responsive Trailer Preview Surface (only plays verified final media) */}
          <div className="lg:col-span-7 flex flex-col">
            {isFullVerified && project.fullRender.mp4Url ? (
              <div className="rounded-xl overflow-hidden border border-[#c8a24b]/40 bg-[#081121] flex flex-col h-full justify-between">
                <video
                  key={`${project.id}-trailer-${project.fullRender.mp4Url}`}
                  preload="metadata"
                  controls
                  src={project.fullRender.mp4Url}
                  className="w-full aspect-video max-h-80 object-contain bg-black"
                />
                <div className="px-4 py-2.5 border-t border-[#1f3659] flex flex-wrap items-center justify-between gap-2 text-xs text-slate-200 font-mono-num">
                  <span className="text-emerald-300 font-semibold">
                    Verified Trailer Output · {project.fullRender.mp4Resolution}
                  </span>
                  <span>
                    {project.fullRender.actualRenderedDurationSec !== null
                      ? `${project.fullRender.actualRenderedDurationSec.toFixed(2)}s`
                      : `${totalDuration.toFixed(2)}s`}
                  </span>
                </div>
              </div>
            ) : (
              <div className="rounded-xl border border-[#c8a24b]/40 bg-[#081121] text-white p-5 flex flex-col justify-between gap-4 h-full">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#e5c97b]">
                      {isFullFailed
                        ? 'Failed Preview Blocked'
                        : isFullStale
                          ? 'Stale Preview Blocked'
                          : 'Unverified Trailer Draft'}
                    </div>
                    <h3 className="text-base font-semibold text-white mt-1">
                      {project.title}
                    </h3>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      {isFullFailed
                        ? 'Render trailer gagal. Media yang gagal tidak ditampilkan sebagai output final terverifikasi.'
                        : isFullStale
                          ? 'Trailer sebelumnya telah kedaluwarsa karena segmen diubah. Render ulang diperlukan sebelum output dianggap final.'
                          : 'Trailer gabungan belum terverifikasi. Lengkapi dan render ketiga segmen untuk menghasilkan pratinjau final terverifikasi.'}
                    </p>
                  </div>
                  <Film className="w-6 h-6 text-sky-400 shrink-0" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {rows.map((r) => (
                    <button
                      key={r.segId}
                      type="button"
                      onClick={() => onSelectSegment(r.segId)}
                      className="text-left rounded-lg border border-[#1f3659] bg-[#0d1b31] hover:border-sky-400 p-3 transition-colors space-y-1"
                    >
                      <div className="text-xs font-semibold text-white truncate">
                        {t.segmentNames[r.segId]}
                      </div>
                      <div className="text-[11px] font-mono-num text-slate-300">
                        {formatTs(r.startSec)}–{formatTs(r.endSec)} ({r.seg.targetDurationSec}s target)
                      </div>
                      <div
                        className={`text-[11px] font-semibold ${
                          r.isFailed
                            ? 'text-red-300'
                            : r.isStale
                              ? 'text-amber-300'
                              : r.isVerified
                                ? 'text-emerald-300'
                                : 'text-slate-400'
                        }`}
                      >
                        {r.isFailed
                          ? t.encodingStatuses.failed
                          : r.isStale
                            ? t.encodingStatuses.stale
                            : r.isVerified
                              ? t.encodingStatuses.verified
                              : t.encodingStatuses.not_rendered}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Trailer KPI Summary & Duration Target */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-4 rounded-xl border border-[#d6e6f5] dark:border-[#1f3659] bg-[#f8fbff] dark:bg-[#081121] p-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-lg bg-white dark:bg-[#0d1b31] border border-[#e3eef9] dark:border-[#1c3254]">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {t.targetDurationLabel}
                </div>
                <div className="text-lg font-bold text-slate-900 dark:text-white font-mono-num mt-0.5">
                  {totalTargetDuration.toFixed(1)}s
                </div>
              </div>

              <div className="p-3 rounded-lg bg-white dark:bg-[#0d1b31] border border-[#e3eef9] dark:border-[#1c3254]">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {t.verifiedPreviewsLabel}
                </div>
                <div
                  className={`text-lg font-bold font-mono-num mt-0.5 ${
                    verifiedPreviewCount === 3
                      ? 'text-emerald-700 dark:text-emerald-300'
                      : 'text-amber-700 dark:text-amber-300'
                  }`}
                >
                  {verifiedPreviewCount} / 3
                </div>
              </div>

              <div className="p-3 rounded-lg bg-white dark:bg-[#0d1b31] border border-[#e3eef9] dark:border-[#1c3254]">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {t.totalProjectDurationLabel}
                </div>
                <div className="text-sm font-semibold text-slate-900 dark:text-white font-mono-num mt-1">
                  {formatTs(totalDuration)} ({totalDuration.toFixed(1)}s)
                </div>
              </div>

              <div className="p-3 rounded-lg bg-white dark:bg-[#0d1b31] border border-[#e3eef9] dark:border-[#1c3254]">
                <div className="text-[11px] text-slate-500 dark:text-slate-400">
                  {t.encodingStatusLabel}
                </div>
                <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 mt-1 truncate">
                  {fullStatus}
                </div>
              </div>
            </div>

            {onApplyTotalProductionDuration && (
              <div className="space-y-1.5 pt-2 border-t border-[#e3eef9] dark:border-[#1c3254]">
                <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  {t.totalProductionTargetLabel}
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  {[60, 90, 120, 180].map((sec) => (
                    <button
                      key={sec}
                      type="button"
                      onClick={() => onApplyTotalProductionDuration(sec)}
                      className={`px-2.5 py-1.5 rounded-md border font-mono-num transition-colors ${
                        Math.round(totalTargetDuration) === sec
                          ? 'border-sky-600 bg-sky-600 text-white font-semibold'
                          : 'border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#0d1b31] text-slate-700 dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-[#142642]'
                      }`}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Explicit Preview Integrity Warnings (Failed / Stale / Unverified) */}
        {(failedSegments.length > 0 ||
          staleSegments.length > 0 ||
          unverifiedSegments.length > 0 ||
          isFullFailed ||
          isFullStale ||
          !isFullVerified) && (
          <div className="space-y-2">
            {(failedSegments.length > 0 || isFullFailed) && (
              <div
                role="alert"
                className="rounded-lg border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 px-3.5 py-2.5 text-xs text-red-800 dark:text-red-200 flex items-start gap-2"
              >
                <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold">Render gagal terdeteksi: </span>
                  {failedSegments.length > 0 && (
                    <span>
                      {failedSegments.map((r) => t.segmentNames[r.segId]).join(', ')}.{' '}
                    </span>
                  )}
                  {isFullFailed && (
                    <span>
                      Video trailer penuh gagal di-encode
                      {project.fullRender.encodingError ? ` (${project.fullRender.encodingError})` : ''}.{' '}
                    </span>
                  )}
                  Media yang gagal tidak ditampilkan atau diekspor sebagai hasil terverifikasi.
                </div>
              </div>
            )}

            {(staleSegments.length > 0 || isFullStale) && (
              <div className="rounded-lg border border-amber-300 dark:border-amber-700/80 bg-amber-50 dark:bg-amber-950/40 px-3.5 py-2.5 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold">Pratinjau kedaluwarsa (stale): </span>
                  {staleSegments.length > 0 && (
                    <span>
                      Segmen berubah setelah render terakhir:{' '}
                      {staleSegments.map((r) => t.segmentNames[r.segId]).join(', ')}.{' '}
                    </span>
                  )}
                  {isFullStale && <span>Trailer penuh perlu di-render ulang agar sesuai naskah dan audio terbaru.</span>}
                </div>
              </div>
            )}

            {(unverifiedSegments.length > 0 || (!isFullVerified && !isFullFailed && !isFullStale)) && (
              <div className="rounded-lg border border-sky-200 dark:border-sky-800 bg-sky-50/80 dark:bg-sky-950/30 px-3.5 py-2.5 text-xs text-sky-900 dark:text-sky-200 flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold">Pratinjau belum terverifikasi: </span>
                  {unverifiedSegments.length > 0 ? (
                    <span>
                      Belum dirender & diverifikasi ffprobe:{' '}
                      {unverifiedSegments.map((r) => t.segmentNames[r.segId]).join(', ')}.
                    </span>
                  ) : (
                    <span>
                      Ketiga segmen siap — jalankan Render Video Lengkap untuk menghasilkan output final terverifikasi.
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Master Proportional Timeline Bar */}
      <section className="rounded-xl border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-sky-600 dark:text-sky-400" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.navTimeline}
            </h3>
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300 font-mono-num">
            {t.totalProjectDurationLabel}:{' '}
            <span className="font-semibold text-slate-900 dark:text-white">
              {formatTs(totalDuration)} ({totalDuration.toFixed(2)}s)
            </span>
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
                <span className="font-mono-num text-[11px] opacity-90 ml-2 whitespace-nowrap hidden sm:inline">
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
              {rows.map(({ segId, seg, startSec, endSec, conflict, isFailed, isStale, isVerified }) => (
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
                          : seg.trioScene?.characters.asep.enabled &&
                              seg.trioScene?.layoutPreset === 'trio_classroom'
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
                    {seg.actualAudioDurationSec !== null
                      ? `${seg.actualAudioDurationSec.toFixed(2)}s`
                      : '—'}
                  </td>
                  <td className="py-3 px-3 font-mono-num text-right text-slate-700 dark:text-slate-200">
                    {isVerified && seg.render.actualRenderedDurationSec !== null
                      ? `${seg.render.actualRenderedDurationSec.toFixed(2)}s`
                      : '—'}
                  </td>
                  <td className="py-3 pl-3 text-right">
                    {isFailed ? (
                      <span className="inline-flex items-center gap-1 text-red-600 dark:text-red-400 font-medium">
                        <XCircle className="w-3.5 h-3.5" />
                        {t.encodingStatuses.failed}
                      </span>
                    ) : isStale ? (
                      <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300 font-medium">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        {t.encodingStatuses.stale}
                      </span>
                    ) : conflict ? (
                      <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300 font-medium">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        WARNING
                      </span>
                    ) : isVerified ? (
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
                  isFullVerified
                    ? 'text-emerald-700 dark:text-emerald-300 font-semibold'
                    : isFullFailed
                      ? 'text-red-600 dark:text-red-400 font-semibold'
                      : 'text-amber-700 dark:text-amber-300 font-semibold'
                }
              >
                {fullStatus}
              </span>
              {isFullVerified && project.fullRender.actualRenderedDurationSec !== null
                ? ` · ${t.actualRenderedLabel}: ${project.fullRender.actualRenderedDurationSec.toFixed(2)}s`
                : ''}
              {isFullVerified && project.fullRender.mp4Resolution
                ? ` · ${project.fullRender.mp4Resolution}`
                : ''}
              {!allSegmentsRendered ? ` · ${t.renderAllPrerequisites}` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busyAction !== null || !allSegmentsHaveAudio}
              title={
                !allSegmentsHaveAudio
                  ? 'Lengkapi audio narasi Opening, Materi Utama, dan Closing terlebih dahulu.'
                  : undefined
              }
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

        {downloadError && (
          <p
            role="alert"
            className="text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-lg px-3 py-2 flex items-center gap-2"
          >
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{downloadError}</span>
          </p>
        )}

        {isFullVerified && project.fullRender.mp4Url && project.fullRender.threeGpUrl ? (
          <div className="space-y-3 pt-3 border-t border-[#e3eef9] dark:border-[#1c3254]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-300 font-mono-num">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  MP4 ({(project.fullRender.mp4FileSizeBytes / 1024).toFixed(1)} KB ·{' '}
                  {project.fullRender.mp4Resolution} ·{' '}
                  {project.fullRender.mp4Codec ?? 'h264'}/
                  {project.fullRender.audioCodec ?? 'aac'}) · 3GP (
                  {(project.fullRender.threeGpFileSizeBytes / 1024).toFixed(1)} KB ·{' '}
                  {project.fullRender.threeGpResolution} ·{' '}
                  {project.fullRender.threeGpCodec ?? 'mpeg4'}/aac)
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    void handleSafeDownload(
                      project.fullRender.mp4Url!,
                      `${project.id}_full.mp4`,
                      'MP4',
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-900 dark:bg-sky-600 text-white hover:bg-slate-800 dark:hover:bg-sky-500 transition-colors whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  {t.downloadMp4Btn}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void handleSafeDownload(
                      project.fullRender.threeGpUrl!,
                      `${project.id}_full.3gp`,
                      '3GP',
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#142642] text-slate-800 dark:text-slate-100 hover:bg-sky-50 transition-colors whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  {t.download3gpBtn}
                </button>
                {project.fullRender.srtUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      void handleSafeDownload(
                        project.fullRender.srtUrl!,
                        `${project.id}_full.srt`,
                        'Subtitle',
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#142642] text-slate-800 dark:text-slate-100 hover:bg-sky-50 transition-colors whitespace-nowrap"
                  >
                    <Download className="w-3.5 h-3.5" />
                    {t.downloadFullSrtBtn}
                  </button>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-[#e3eef9] dark:border-[#1c3254] bg-[#f8fbff] dark:bg-[#081121] px-4 py-3 text-xs text-slate-600 dark:text-slate-300 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>
              Ekspor MP4 dan 3GP final hanya aktif setelah seluruh segmen terverifikasi dan Trailer Lengkap selesai di-render tanpa status stale atau failed.
            </span>
          </div>
        )}
      </section>
    </div>
  );
};
