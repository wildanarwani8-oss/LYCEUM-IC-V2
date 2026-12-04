import React from 'react';
import { Film, PlayCircle } from 'lucide-react';
import { SegmentId, VideoProject } from '../../types/studio';

interface TrailerWorkspaceProps {
  project: VideoProject;
  children: React.ReactNode;
  onSelectSegment: (segmentId: SegmentId) => void;
}

const ORDER: SegmentId[] = ['opening', 'main', 'closing'];

export const TrailerWorkspace: React.FC<TrailerWorkspaceProps> = ({ project, children, onSelectSegment }) => (
  <section className="space-y-5">
    <header className="rounded-2xl border border-amber-200/20 bg-gradient-to-r from-[#081426] via-[#173454] to-[#081426] p-4 text-white sm:p-5">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl border border-amber-200/30 bg-amber-200/10 text-amber-100"><Film className="h-5 w-5" /></span>
        <div><p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-sky-200">LYCEUM | IX · FABER LUDENS</p><h2 className="text-base font-bold">Trailer Studio</h2></div>
      </div>
      <p className="mt-2 text-xs text-slate-300">Pratinjau hasil render tersedia per segmen. Gunakan Linimasa di bawah untuk menyusun durasi dan merender video penuh.</p>
    </header>
    <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
      {ORDER.map((id) => {
        const segment = project.segments[id];
        const label = id === 'opening' ? 'Opening' : id === 'main' ? 'Materi Utama' : 'Closing';
        return (
          <article key={id} className="overflow-hidden rounded-xl border border-sky-200/20 bg-[#0b1728] text-white">
            <div className="flex items-center justify-between gap-2 px-3 py-2"><h3 className="text-xs font-semibold">{label}</h3><span className="text-[10px] text-slate-400">{segment.targetDurationSec}s</span></div>
            {segment.render.mp4Url ? <video controls preload="metadata" src={segment.render.mp4Url} className="aspect-video w-full bg-black object-contain" /> : (
              <div className="grid aspect-video place-items-center bg-[#050d19] text-slate-500"><div className="text-center"><PlayCircle className="mx-auto mb-2 h-7 w-7" /><p className="text-[10px]">Belum ada hasil MP4</p></div></div>
            )}
            <div className="flex items-center justify-between gap-2 px-3 py-2 text-[10px]">
              <span className={segment.render.verified && !segment.render.stale ? 'text-emerald-300' : 'text-amber-200'}>{segment.render.verified && !segment.render.stale ? 'Terverifikasi' : 'Belum terverifikasi'}</span>
              <button type="button" onClick={() => onSelectSegment(id)} className="rounded-md border border-sky-200/20 px-2.5 py-1 text-sky-100 hover:bg-sky-200/10">Buka scene</button>
            </div>
          </article>
        );
      })}
    </div>
    {children}
  </section>
);
