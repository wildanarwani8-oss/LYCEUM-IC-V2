import React from 'react';
import { AudioLines, Captions, CheckCircle2, Clapperboard, Clock3, Film, RefreshCw, TriangleAlert } from 'lucide-react';
import { SegmentId, VideoProject } from '../../types/studio';

interface ClassroomWorkspaceProps {
  project: VideoProject;
  activeSegmentId: SegmentId;
  saveState: 'idle' | 'saving' | 'saved' | 'error';
  children: React.ReactNode;
  onSelectSegment: (segmentId: SegmentId) => void;
}

const ORDER: SegmentId[] = ['opening', 'main', 'closing'];

const segmentLabel = (id: SegmentId) =>
  id === 'opening' ? 'Opening' : id === 'main' ? 'Materi Utama' : 'Closing';

function getRenderState(segment: VideoProject['segments'][SegmentId]) {
  if (segment.render.encodingStatus === 'rendering') return 'rendering';
  if (segment.render.encodingStatus === 'failed') return 'failed';
  if (segment.render.stale || segment.render.encodingStatus === 'stale') return 'stale';
  if (segment.render.verified && segment.render.encodingStatus !== 'not_rendered') return 'verified';
  return segment.render.mp4Url ? 'unverified' : 'empty';
}

const renderLabel = {
  rendering: 'Sedang render',
  failed: 'Render gagal',
  stale: 'Preview lama',
  verified: 'Terverifikasi',
  unverified: 'Belum diverifikasi',
  empty: 'Belum dirender',
} as const;

export const ClassroomWorkspace: React.FC<ClassroomWorkspaceProps> = ({
  project, activeSegmentId, saveState, children, onSelectSegment,
}) => {
  const activeSegment = project.segments[activeSegmentId];
  const saveLabel = saveState === 'saving' ? 'Menyimpan perubahan…' : saveState === 'saved' ? 'Tersimpan' : saveState === 'error' ? 'Gagal menyimpan' : 'Siap menyimpan';

  return (
    <section className="space-y-4" aria-label="Classroom production workspace">
      <div className="overflow-hidden rounded-2xl border border-sky-200/20 bg-[#0b1728] text-white shadow-lg">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-sky-200/15 bg-gradient-to-r from-[#081426] via-[#173454] to-[#081426] px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-amber-200/25 bg-amber-200/10 text-amber-100"><Clapperboard className="h-5 w-5" /></span>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-sky-200">LYCEUM | IX · FABER LUDENS</p>
              <h2 className="truncate text-sm font-bold sm:text-base">Classroom Production Workspace</h2>
              <p className="truncate text-[10px] text-slate-400">{project.subject} · {project.gradeLevel}</p>
            </div>
          </div>
          <span className="inline-flex min-h-8 items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 text-[10px] text-slate-200" role={saveState === 'error' ? 'alert' : 'status'}>
            {saveState === 'saving' ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : saveState === 'saved' ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" /> : saveState === 'error' ? <TriangleAlert className="h-3.5 w-3.5 text-rose-300" /> : <CheckCircle2 className="h-3.5 w-3.5 text-sky-300" />}
            {saveLabel}
          </span>
        </header>

        <div className="grid grid-cols-1 gap-2 p-3 sm:grid-cols-3 sm:p-4" role="group" aria-label="Pilih scene produksi">
          {ORDER.map((id, index) => {
            const segment = project.segments[id];
            const selected = activeSegmentId === id;
            const renderState = getRenderState(segment);
            const renderTone = renderState === 'verified' ? 'text-emerald-300' : renderState === 'stale' || renderState === 'failed' ? 'text-amber-200' : 'text-slate-400';
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectSegment(id)}
                aria-pressed={selected}
                className={`min-h-[76px] min-w-0 rounded-xl border p-3 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300 ${selected
                  ? 'border-sky-300 bg-sky-300/10 ring-1 ring-sky-300/30'
                  : 'border-white/10 bg-white/[0.03] hover:border-sky-200/40 hover:bg-white/[0.06]'}`}
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-sky-200">Scene 0{index + 1}</span>
                  <span className="inline-flex items-center gap-1 text-[10px] text-slate-400"><Clock3 className="h-3 w-3" />{segment.targetDurationSec}s</span>
                </span>
                <span className="mt-1 block truncate text-xs font-semibold text-white">{segmentLabel(id)}</span>
                <span className={`mt-1 flex items-center gap-1 text-[10px] ${renderTone}`}>
                  {renderState === 'rendering' ? <RefreshCw className="h-3 w-3 animate-spin" /> : renderState === 'stale' || renderState === 'failed' ? <TriangleAlert className="h-3 w-3" /> : <Film className="h-3 w-3" />}
                  {renderLabel[renderState]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <div className="flex min-w-0 items-center gap-2 rounded-xl border border-sky-200/15 bg-[#0b1728] px-3 py-2.5 text-white">
          <AudioLines className="h-4 w-4 shrink-0 text-sky-300" />
          <div className="min-w-0"><p className="text-[9px] uppercase tracking-wider text-slate-400">Audio scene aktif</p><p className="truncate text-[11px] font-semibold">{activeSegment.audioUrl ? 'Audio tersedia' : 'Belum ada audio'}</p></div>
        </div>
        <div className="flex min-w-0 items-center gap-2 rounded-xl border border-sky-200/15 bg-[#0b1728] px-3 py-2.5 text-white">
          <Captions className="h-4 w-4 shrink-0 text-sky-300" />
          <div className="min-w-0"><p className="text-[9px] uppercase tracking-wider text-slate-400">Subtitle cues</p><p className="truncate text-[11px] font-semibold">{activeSegment.subtitles.length} cue</p></div>
        </div>
        <div className="col-span-2 flex min-w-0 items-center gap-2 rounded-xl border border-sky-200/15 bg-[#0b1728] px-3 py-2.5 text-white sm:col-span-1">
          <Clock3 className="h-4 w-4 shrink-0 text-sky-300" />
          <div className="min-w-0"><p className="text-[9px] uppercase tracking-wider text-slate-400">Durasi scene aktif</p><p className="truncate text-[11px] font-semibold">{(activeSegment.actualAudioDurationSec ?? activeSegment.targetDurationSec).toFixed(1)} detik</p></div>
        </div>
      </div>

      <div className="space-y-5">{children}</div>
    </section>
  );
};
