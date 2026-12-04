import React from 'react';
import { Landmark, Shield, Sparkles, Star } from 'lucide-react';
import { AquilaEmblem } from '../AquilaEmblem';

interface ImperialAcademyWorkspaceProps {
  children: React.ReactNode;
}

/**
 * Presentation-only frame for the Imperial Academy classroom workspace.
 * This keeps academy chrome outside the video canvas and exported frames.
 * The production academy backdrop and final heraldic composite remain separate assets.
 */
export const ImperialAcademyWorkspace: React.FC<ImperialAcademyWorkspaceProps> = ({ children }) => (
  <section className="imperial-academy-shell overflow-hidden rounded-2xl border border-amber-300/30 bg-[#081426] shadow-xl">
    <header className="relative overflow-hidden border-b border-amber-300/25 bg-gradient-to-r from-[#081426] via-[#132b49] to-[#081426] px-4 py-3 sm:px-6">
      <div className="pointer-events-none absolute inset-0 opacity-20" aria-hidden="true">
        <div className="absolute -top-12 left-1/4 h-28 w-28 rounded-full border border-amber-200" />
        <div className="absolute -top-16 right-1/4 h-36 w-36 rounded-full border border-amber-200" />
      </div>
      <div className="relative flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <AquilaEmblem size={44} className="rounded-md" />
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-sky-200">LYCEUM | IX</p>
            <h2 className="font-display text-sm font-bold tracking-[0.16em] text-amber-100 sm:text-base">IMPERIAL ACADEMY</h2>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.14em] text-sky-100/80 sm:text-[10px]">
          <span className="rounded-full border border-sky-200/20 px-2.5 py-1">Roman Imperial</span>
          <span className="rounded-full border border-amber-200/30 px-2.5 py-1 text-amber-100">Pajajaran Heritage</span>
        </div>
      </div>
    </header>

    <div className="relative bg-[radial-gradient(ellipse_at_top,rgba(38,100,151,.25),transparent_58%),linear-gradient(180deg,#10233b,#081426)] p-2 sm:p-4">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-amber-300/70 to-transparent" />
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_190px] sm:gap-3">
        <div className="min-w-0 overflow-hidden rounded-xl border border-sky-200/20 bg-[#050d19] shadow-inner">
          {children}
        </div>
        <aside className="grid grid-cols-2 gap-2 sm:grid-cols-1">
          <div className="rounded-xl border border-amber-200/25 bg-[#101f33]/90 p-3">
            <div className="mb-2 flex items-center gap-2 text-amber-200">
              <Shield className="h-4 w-4" />
              <span className="text-[9px] font-bold uppercase tracking-widest">Aquila Crest</span>
            </div>
            <div className="flex items-center gap-3">
              <AquilaEmblem size={48} />
              <p className="text-[9px] leading-relaxed text-slate-300">
                AINUN tetap berupa ukiran kecil pada dahi Aquila; komposit visual final menunggu aset terverifikasi.
              </p>
            </div>
            <p className="mt-2 text-[9px] font-bold tracking-wider text-amber-100">IMPERIAL ACADEMY</p>
            <p className="text-[9px] text-slate-400">Judul fasad di bawah Aquila</p>
          </div>
          <div className="rounded-xl border border-amber-200/25 bg-[#101f33]/90 p-3">
            <div className="mb-1 flex items-center gap-2 text-amber-200"><Landmark className="h-4 w-4" /><span className="text-[9px] font-bold uppercase tracking-widest">Founder Plaque</span></div>
            <p className="text-[9px] leading-relaxed text-white">Dr. Anak Kiri Demograzy, S.Pd., M.Phil.</p>
            <p className="mt-1 text-[9px] text-slate-400">Teks plakat kehormatan pendiri</p>
          </div>
          <div className="col-span-2 rounded-xl border border-sky-200/20 bg-[#101f33]/90 p-3 sm:col-span-1">
            <div className="mb-1 flex items-center gap-2 text-sky-200"><Sparkles className="h-4 w-4" /><span className="text-[9px] font-bold uppercase tracking-widest">Academy Motto</span></div>
            <p className="text-[9px] font-semibold tracking-wide text-white">VENI · VIDI · VICI</p>
            <p className="text-[9px] text-slate-300">SILIH ASAH · SILIH ASIH · SILIH ASUH</p>
          </div>
        </aside>
      </div>

      <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
        <div className="rounded-lg border border-sky-200/15 bg-[#0b1b30]/80 px-3 py-2 text-center">
          <p className="text-[9px] font-bold uppercase tracking-[0.13em] text-sky-100">PERSIB SANG PENAKLUK</p>
          <div className="mt-1 flex justify-center gap-1 text-amber-300" aria-label="Lima bintang Persib">
            {Array.from({ length: 5 }, (_, index) => <Star key={index} className="h-3 w-3 fill-current" />)}
          </div>
        </div>
        <div className="rounded-lg border border-amber-200/20 bg-[#0b1b30]/80 px-3 py-2 text-center">
          <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-amber-100">PERSIB CAHAYA ASIA</p>
        </div>
        <div className="rounded-lg border border-sky-200/15 bg-[#0b1b30]/80 px-3 py-2 text-center">
          <p className="text-[9px] font-bold uppercase tracking-[0.12em] text-sky-100">KELAS SANTAI PAK GURU AIDAN</p>
          <p className="mt-0.5 text-[9px] text-slate-400">Aquila · Knowledge · Faber Ludens</p>
        </div>
      </div>
    </div>
    <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-amber-200/20 bg-[#07111f] px-4 py-2 text-[9px] text-slate-400">
      <span>Elemen lingkungan: patung Einstein · dua penjaga harimau putih Siberia (aset visual belum terintegrasi)</span>
      <span>Roman Imperial base · Pajajaran cultural layer</span>
    </footer>
  </section>
);