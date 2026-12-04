import React from 'react';
import { Film, PlayCircle, RefreshCw, TriangleAlert } from 'lucide-react';
import { SegmentId, VideoProject } from '../../types/studio';

interface TrailerWorkspaceProps {
  project: VideoProject;
  children: React.ReactNode;
  onSelectSegment: (segmentId: SegmentId) => void;
}

const ORDER: SegmentId[] = ['opening', 'main', 'closing'];

const getRenderState = (segment: VideoProject['segments'][SegmentId]) => {
  const status = segment.render.encodingStatus;
  if (status === 'rendering') return 'rendering';
  if (status === 'failed') return 'failed';
  if (segment.render.stale || status === 'stale') return 'stale';
  if (segment.render.verified && status !== 'not_rendered') return 'verified';
  return segment.render.mp4Url ? 'unverified' : 'empty';
};

const STATE_LABEL: Record<ReturnType<typeof getRenderState>, string> = {
  rendering: 'Sedang dirender',
  failed: 'Render gagal',
  stale: 'Preview lama · perlu render ulang',
  verified: 'Render terverifikasi',
  unverified: 'Belum terverifikasi',
  empty: 'Belum ada hasil MP4',
};

export const TrailerWorkspace: React.FC<TrailerWorkspaceProps> = ({ project, children, onSelectSegment }) => {
  const verifiedCount = ORDER.filter((id) => getRenderState(project.segments[id]) === 'verified').length;
  const totalTargetDuration = ORDER.reduce((sum, id) => sum + project.segments[id].targetDurationSec, 0);

  return (
  <section className="space-y-5" aria-label="Trailer production workspace">
    <header className="space-y-3 rounded-2xl border border-amber-200/20 bg-gradient-to-r from-[#081426] via-[#173454] to-[#081426] p-4 text-white sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-amber-200/30 bg-amber-200/10 text-amber-100"><Film className="h-5 w-5" /></span>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-sky-200">LYCEUM | IX · FABER LUDENS</p>
            <h2 className="text-base font-bold">Trailer Workspace</h2>
            <p className="truncate text-[10px] text-slate-400">{project.title} · {project.subject}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 text-right">
          <div className="rounded-lg border border-white/10 bg-white/5 px-3 py-2"><p className="text-sm font-bold tabular-nums">{totalTargetDuration.toFixed(0)}s</p><p className="text-[9px] text-slate-400">Target durasi</p></div>
          <div className="rounded-lg border border-white/10 bg-white/5 px-3 py-2"><p className="text-sm font-bold tabular-nums">{verifiedCount}/3</p><p className="text-[9px] text-slate-400">Preview verified</p></div>
        </div>
      </div>
      <p className="text-xs leading-relaxed text-slate-300">Pratinjau tersedia per segmen. Preview yang tidak sesuai dengan input terbaru ditandai sebagai versi lama dan tidak boleh dianggap sebagai hasil final.</p>
    </header>
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
      {ORDER.map((id) => {
        const segment = project.segments[id];
        const label = id === 'opening' ? 'Opening' : id === 'main' ? 'Materi Utama' : 'Closing';
        const state = getRenderState(segment);
        const stale = state === 'stale';
        const verified = state === 'verified';
        const needsReview = stale || state === 'failed' || state === 'unverified';
        const reviewLabel = stale
          ? 'PREVIEW LAMA — tidak mewakili input terbaru'
          : state === 'failed'
            ? 'RENDER GAGAL — jangan gunakan sebagai hasil final'
            : 'PREVIEW BELUM DIVERIFIKASI';
        return (
          <article key={id} className="overflow-hidden rounded-xl border border-sky-200/20 bg-[#0b1728] text-white">
            <div className="flex items-center justify-between gap-2 px-3 py-2"><h3 className="text-xs font-semibold">{label}</h3><span className="text-[10px] text-slate-400">{segment.targetDurationSec}s</span></div>
            <div className="relative aspect-video bg-[#050d19]">
              {segment.render.mp4Url ? (
                <video controls preload="metadata" src={segment.render.mp4Url} aria-label={`${label} render preview`} className="h-full w-full object-contain" />
              ) : (
                <div className="grid h-full place-items-center text-slate-500"><div className="text-center"><PlayCircle className="mx-auto mb-2 h-7 w-7" /><p className="text-[10px]">{STATE_LABEL[state]}</p></div></div>
              )}
              {needsReview && (
                <div className="absolute inset-x-0 top-0 flex items-center gap-2 border-b border-amber-300/30 bg-amber-950/95 px-3 py-2 text-[10px] font-semibold text-amber-100" role="status">
                  <TriangleAlert className="h-3.5 w-3.5 shrink-0" />
                  <span>{reviewLabel}</span>
                </div>
              )}
              {state === 'rendering' && (
                <div className="absolute inset-0 grid place-items-center bg-slate-950/80 text-sky-100" role="status">
                  <span className="inline-flex items-center gap-2 text-xs"><RefreshCw className="h-4 w-4 animate-spin" />Render sedang berjalan</span>
                </div>
              )}
            </div>
            <div className="flex items-center justify-between gap-2 px-3 py-2 text-[10px]">
              <span className={verified ? 'text-emerald-300' : stale || state === 'failed' ? 'text-amber-200' : 'text-slate-400'}>{STATE_LABEL[state]}</span>
              <button type="button" onClick={() => onSelectSegment(id)} className="min-h-11 rounded-md border border-sky-200/20 px-3 py-2 text-sky-100 hover:bg-sky-200/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300">Buka scene</button>
            </div>
          </article>
        );
      })}
    </div>
    {children}
  </section>
  );
};
