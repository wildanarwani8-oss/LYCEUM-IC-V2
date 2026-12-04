import React from 'react';
import { Archive, Download, FileText, Film, ShieldCheck, TriangleAlert } from 'lucide-react';
import { VideoProject } from '../../types/studio';
import { downloadMedia } from '../../utils/downloadMedia';

interface ExportPackageProps { project: VideoProject; }

const saveMedia = (url: string | null | undefined, filename: string) => {
  if (!url) return;
  void downloadMedia(url, filename).catch((error) => {
    window.alert(error instanceof Error ? error.message : 'Media download failed.');
  });
};

export const ExportPackage: React.FC<ExportPackageProps> = ({ project }) => {
  const segments = [project.segments.opening, project.segments.main, project.segments.closing];
  const isSegmentStale = (segment: typeof segments[number]) =>
    Boolean(segment.render.stale || segment.render.encodingStatus === 'stale');
  const isSegmentExportReady = (segment: typeof segments[number]) =>
    segment.render.verified && !isSegmentStale(segment) &&
    segment.render.encodingStatus !== 'failed' && segment.render.encodingStatus !== 'rendering';
  const verifiedSegments = segments.filter((segment) =>
    isSegmentExportReady(segment) && segment.render.mp4Url,
  ).length;
  const fullStale = project.fullRender.encodingStatus === 'stale';
  const fullReady = project.fullRender.verified && !fullStale &&
    project.fullRender.encodingStatus !== 'failed' && project.fullRender.encodingStatus !== 'rendering' &&
    !!project.fullRender.mp4Url;
  const subtitleReady = segments.filter((segment) => segment.subtitles.length > 0).length;

  return (
    <section className="space-y-4 rounded-2xl border border-sky-200/20 bg-[#0b1728] p-4 text-white shadow-lg sm:p-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl border border-sky-200/20 bg-sky-200/10 text-sky-100"><Archive className="h-4 w-4" /></span>
          <div><p className="text-[10px] uppercase tracking-[0.18em] text-sky-200">LYCEUM | IX</p><h2 className="text-sm font-bold">Export Package</h2></div>
        </div>
        <span className={fullReady ? 'rounded-full bg-emerald-400/10 px-2.5 py-1 text-[10px] text-emerald-200' : 'rounded-full bg-amber-300/10 px-2.5 py-1 text-[10px] text-amber-100'}>
          {fullStale ? 'Full render versi lama' : fullReady ? 'Full render terverifikasi' : 'Full render belum terverifikasi'}
        </span>
      </header>
      {fullStale && (
        <div className="flex items-start gap-2 rounded-lg border border-amber-300/25 bg-amber-950/30 px-3 py-2 text-[11px] leading-relaxed text-amber-100" role="status">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <span>Full Video yang tersimpan sudah stale. Unduhan MP4/3GP dinonaktifkan sampai render terbaru berhasil diverifikasi.</span>
        </div>
      )}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3"><p className="text-lg font-bold">{verifiedSegments}/3</p><p className="text-[10px] text-slate-400">Segmen MP4 terverifikasi & terbaru</p></div>
        <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3"><p className="text-lg font-bold">{subtitleReady}/3</p><p className="text-[10px] text-slate-400">Segmen memiliki subtitle</p></div>
        <div className="col-span-2 rounded-lg border border-white/10 bg-white/[0.03] p-3 sm:col-span-1"><p className="text-lg font-bold">{project.fullRender.actualRenderedDurationSec?.toFixed(1) ?? '—'}s</p><p className="text-[10px] text-slate-400">Durasi full render tersimpan</p></div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={!fullReady} onClick={() => saveMedia(project.fullRender.mp4Url, project.id + '_full.mp4')} className="inline-flex items-center gap-2 min-h-11 rounded-lg bg-sky-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-sky-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300 disabled:cursor-not-allowed disabled:opacity-40"><Film className="h-3.5 w-3.5" />Full MP4</button>
        <button type="button" disabled={!fullReady || !project.fullRender.threeGpUrl} onClick={() => saveMedia(project.fullRender.threeGpUrl, project.id + '_full.3gp')} className="inline-flex items-center gap-2 min-h-11 rounded-lg border border-white/15 px-4 py-2.5 text-xs text-slate-100 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300 disabled:cursor-not-allowed disabled:opacity-40"><Download className="h-3.5 w-3.5" />Full 3GP</button>
        <button type="button" disabled={fullStale || !project.fullRender.srtUrl} onClick={() => saveMedia(project.fullRender.srtUrl, project.id + '_full.srt')} className="inline-flex items-center gap-2 min-h-11 rounded-lg border border-white/15 px-4 py-2.5 text-xs text-slate-100 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300 disabled:cursor-not-allowed disabled:opacity-40"><FileText className="h-3.5 w-3.5" />Full SRT</button>
      </div>
      <div className="space-y-2 border-t border-white/10 pt-3">
        <h3 className="flex items-center gap-2 text-[11px] font-semibold text-slate-200"><ShieldCheck className="h-3.5 w-3.5 text-sky-200" />Per-segment package</h3>
        {segments.map((segment) => {
          const stale = isSegmentStale(segment);
          const ready = isSegmentExportReady(segment);
          return <div key={segment.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 px-3 py-2">
            <div><p className="text-xs font-semibold capitalize">{segment.id === 'main' ? 'Materi Utama' : segment.id}</p><p className={ready ? 'text-[10px] text-emerald-300' : 'text-[10px] text-amber-200'}>{stale ? 'Preview lama — render ulang' : ready ? 'Render terverifikasi' : 'Perlu render / verifikasi'}</p></div>
            <div className="flex flex-wrap gap-1.5">
              <button type="button" disabled={!ready || !segment.render.mp4Url} onClick={() => saveMedia(segment.render.mp4Url, project.id + '_' + segment.id + '.mp4')} className="min-h-10 min-w-12 rounded-md border border-white/15 px-3 py-2 text-[10px] hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300 disabled:opacity-40">MP4</button>
              <button type="button" disabled={!ready || !segment.render.threeGpUrl} onClick={() => saveMedia(segment.render.threeGpUrl, project.id + '_' + segment.id + '.3gp')} className="min-h-10 min-w-12 rounded-md border border-white/15 px-3 py-2 text-[10px] hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300 disabled:opacity-40">3GP</button>
              <button type="button" disabled={stale || (!segment.render.srtUrl && segment.subtitles.length === 0)} onClick={() => saveMedia(segment.render.srtUrl ?? '/api/projects/' + project.id + '/media/subtitles/' + segment.id + '.srt', project.id + '_' + segment.id + '.srt')} className="min-h-10 min-w-12 rounded-md border border-white/15 px-3 py-2 text-[10px] hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300 disabled:opacity-40">SRT</button>
            </div>
          </div>;
        })}
      </div>
      <p className="text-[10px] leading-relaxed text-slate-400">Hanya artefak yang sudah tersedia dan tidak stale yang dapat diunduh sebagai video. Panel ini tidak membuat ZIP dan tidak memulai render baru; proses render tetap melalui kontrol produksi yang sudah ada.</p>
    </section>
  );
};
