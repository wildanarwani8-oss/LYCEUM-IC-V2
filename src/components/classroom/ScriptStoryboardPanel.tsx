import React from 'react';
import { Clapperboard, Clock3, FileText } from 'lucide-react';
import { SegmentId, VideoProject } from '../../types/studio';

interface ScriptStoryboardPanelProps {
  project: VideoProject;
  activeSegmentId: SegmentId;
  onSelectSegment: (segmentId: SegmentId) => void;
}

const ORDER: SegmentId[] = ['opening', 'main', 'closing'];

export const ScriptStoryboardPanel: React.FC<ScriptStoryboardPanelProps> = ({
  project, activeSegmentId, onSelectSegment,
}) => (
  <section className="space-y-3 rounded-2xl border border-sky-200/20 bg-[#0b1728] p-4 text-white shadow-lg sm:p-5">
    <header className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2 text-sky-100">
        <Clapperboard className="h-4 w-4" />
        <h3 className="text-xs font-bold uppercase tracking-[0.18em]">Script & Storyboard</h3>
      </div>
      <span className="text-[10px] text-slate-400">Opening · Materi Utama · Closing</span>
    </header>
    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
      {ORDER.map((id, index) => {
        const segment = project.segments[id];
        const selected = activeSegmentId === id;
        return (
          <button key={id} type="button" onClick={() => onSelectSegment(id)}
            aria-pressed={selected}
            className={`min-w-0 w-full rounded-xl border p-3 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300 ${selected
              ? 'border-sky-300 bg-sky-300/10 ring-1 ring-sky-300/30'
              : 'border-white/10 bg-white/[0.03] hover:border-sky-200/40 hover:bg-white/[0.06]'}`}>
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-sky-200">Scene 0{index + 1}</span>
              <span className="inline-flex items-center gap-1 text-[10px] text-slate-400"><Clock3 className="h-3 w-3" />{segment.targetDurationSec}s</span>
            </div>
            <p className="mb-2 text-xs font-semibold text-white">{id === 'opening' ? 'Opening' : id === 'main' ? 'Materi Utama' : 'Closing'}</p>
            <p className="line-clamp-4 min-h-16 whitespace-pre-line text-[11px] leading-relaxed text-slate-300">
              {segment.script.trim() || 'Naskah belum diisi.'}
            </p>
            <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2 text-[10px] text-slate-400">
              <span className="inline-flex items-center gap-1"><FileText className="h-3 w-3" />{segment.subtitles.length} subtitle cues</span>
              <span>{selected ? 'Scene aktif' : 'Ringkasan scene'}</span>
            </div>
          </button>
        );
      })}
    </div>
  </section>
);
