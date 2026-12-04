import React from 'react';
import { Landmark, Shield, Sparkles, Star } from 'lucide-react';
import { AquilaEmblem } from '../AquilaEmblem';

interface ImperialAcademyWorkspaceProps {
  children: React.ReactNode;
}

/** A presentation-only academy facade; it never enters exported video frames. */
const AcademyFacadeArt: React.FC = () => (
  <div className="relative isolate overflow-hidden rounded-xl border border-amber-200/30 bg-[#071323]">
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(218,174,91,.2),transparent_52%),linear-gradient(180deg,#142d49_0%,#091729_75%)]" />
    <svg viewBox="0 0 1200 340" role="img" aria-label="Ilustrasi fasad Imperial Academy dengan pilar klasik, patung ilmuwan, dan dua penjaga harimau putih" className="relative block h-auto w-full">
      <defs>
        <linearGradient id="academy-stone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e6d4a9"/><stop offset="1" stopColor="#8f7851"/></linearGradient>
        <linearGradient id="academy-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff0bd"/><stop offset=".5" stopColor="#c99a45"/><stop offset="1" stopColor="#785322"/></linearGradient>
        <linearGradient id="academy-marble" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fffdf4"/><stop offset="1" stopColor="#aeb9c4"/></linearGradient>
        <pattern id="academy-stars" width="90" height="60" patternUnits="userSpaceOnUse"><circle cx="12" cy="13" r="1.2" fill="#f5d99b" opacity=".65"/><circle cx="60" cy="38" r=".8" fill="#d7eaff" opacity=".5"/></pattern>
      </defs>
      <rect width="1200" height="340" fill="url(#academy-stars)"/>
      <path d="M0 292H1200V340H0Z" fill="#050c16"/>
      <path d="M155 288V148L600 32L1045 148V288Z" fill="url(#academy-stone)" stroke="#f0d9a2" strokeWidth="4"/>
      <path d="M115 151L600 18L1085 151L1045 169L600 47L155 169Z" fill="url(#academy-gold)" stroke="#f6e4ba" strokeWidth="3"/>
      <path d="M195 162H1005V279H195Z" fill="#122640" stroke="#d8bb7d" strokeWidth="4"/>
      {Array.from({length: 8}, (_, i) => <g key={i} transform={`translate(${235+i*105},0)`}><rect x="0" y="164" width="54" height="112" rx="3" fill="url(#academy-stone)" stroke="#f5e6c7" strokeWidth="2"/><path d="M-8 164H62L54 153H0Z" fill="url(#academy-gold)"/><path d="M-8 278H62V288H-8Z" fill="#b89a65"/></g>)}
      <path d="M170 288H1030" stroke="#e7d09e" strokeWidth="8"/>
      <path d="M425 128H775V151H425Z" fill="#071323" stroke="#d9b76e" strokeWidth="2"/>
      <text x="600" y="145" fill="#f8e9c5" fontSize="18" fontWeight="700" letterSpacing="5" textAnchor="middle">IMPERIAL ACADEMY</text>
      <path d="M545 62H655V119H545Z" fill="#0a1a2c" stroke="#d7b36a" strokeWidth="2"/>
      <path d="M560 108L600 70L640 108" fill="none" stroke="#d7b36a" strokeWidth="2"/>
      <text x="600" y="93" fill="#f6dfaa" fontSize="10" textAnchor="middle" letterSpacing="2">LEGIO IX</text>
      <rect x="30" y="170" width="125" height="112" rx="8" fill="#101d2b" stroke="#cba65f" strokeWidth="3"/>
      <path d="M45 182H140V270H45Z" fill="none" stroke="#f0d8a2" strokeWidth="1.5"/>
      <text x="92" y="204" fill="#f5dca7" fontSize="11" textAnchor="middle" letterSpacing="1">FOUNDER</text>
      <text x="92" y="224" fill="#fff7e6" fontSize="9" textAnchor="middle">Dr. Anak Kiri</text>
      <text x="92" y="238" fill="#fff7e6" fontSize="9" textAnchor="middle">Demograzy</text>
      <text x="92" y="253" fill="#d9bd82" fontSize="8" textAnchor="middle">S.Pd., M.Phil.</text>
      <g transform="translate(1050 176)">
        <path d="M40 4C13 5 0 28 7 53C13 75 31 85 53 78C72 72 81 49 69 27C63 14 52 6 40 4Z" fill="url(#academy-marble)" stroke="#d6e0e8" strokeWidth="2"/>
        <path d="M22 24Q39 3 58 23L65 42Q53 34 43 39Q31 33 18 43Z" fill="#d6e0e8"/>
        <path d="M27 47L39 51L52 47M37 58Q44 62 51 58" fill="none" stroke="#657586" strokeWidth="2" strokeLinecap="round"/>
        <path d="M18 80L11 111H78L67 80Z" fill="url(#academy-marble)" stroke="#d6e0e8" strokeWidth="2"/>
        <text x="44" y="126" fill="#f2dfb8" fontSize="9" textAnchor="middle" letterSpacing="1">EINSTEIN</text>
      </g>
      <g transform="translate(170 190)">
        <path d="M5 54Q0 19 31 7Q62 -2 81 23Q97 47 76 75Q55 95 25 78Q9 69 5 54Z" fill="#f4f1e8" stroke="#c9d3dc" strokeWidth="3"/>
        <path d="M15 29L24 5L39 22L51 5L65 29" fill="#e8edf0" stroke="#c9d3dc" strokeWidth="2"/>
        <path d="M24 39L33 44L42 39M53 39L62 44L70 39" fill="none" stroke="#46515c" strokeWidth="4" strokeLinecap="round"/>
        <path d="M42 44L37 57L48 60" fill="none" stroke="#697887" strokeWidth="2"/>
        <path d="M22 66Q43 83 66 65" fill="none" stroke="#697887" strokeWidth="3"/>
        <path d="M18 31L27 55M68 28L59 55M39 22L42 34" stroke="#b78c40" strokeWidth="4"/>
        <text x="43" y="105" fill="#f2dfb8" fontSize="9" textAnchor="middle">TIGER GUARD</text>
      </g>
      <g transform="translate(945 190) scale(-1 1)">
        <path d="M5 54Q0 19 31 7Q62 -2 81 23Q97 47 76 75Q55 95 25 78Q9 69 5 54Z" fill="#f4f1e8" stroke="#c9d3dc" strokeWidth="3"/>
        <path d="M15 29L24 5L39 22L51 5L65 29" fill="#e8edf0" stroke="#c9d3dc" strokeWidth="2"/>
        <path d="M24 39L33 44L42 39M53 39L62 44L70 39" fill="none" stroke="#46515c" strokeWidth="4" strokeLinecap="round"/>
        <path d="M42 44L37 57L48 60" fill="none" stroke="#697887" strokeWidth="2"/>
        <path d="M22 66Q43 83 66 65" fill="none" stroke="#697887" strokeWidth="3"/>
        <path d="M18 31L27 55M68 28L59 55M39 22L42 34" stroke="#b78c40" strokeWidth="4"/>
      </g>
      <path d="M0 300Q300 280 600 300T1200 300" fill="none" stroke="#c99a45" strokeWidth="2" opacity=".7"/>
    </svg>
    <div className="absolute left-1/2 top-[8%] flex -translate-x-1/2 flex-col items-center drop-shadow-[0_4px_14px_rgba(0,0,0,.75)]">
      <AquilaEmblem size={76} className="rounded-full border border-amber-200/40 bg-[#081426]/70 p-1 sm:h-24 sm:w-24" />
      <span className="mt-1 rounded-sm bg-[#081426]/90 px-3 py-1 text-[9px] font-bold tracking-[0.2em] text-amber-100 sm:text-[10px]">IMPERIAL ACADEMY</span>
    </div>
    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full border border-amber-200/30 bg-[#071323]/90 px-3 py-1 text-[9px] font-semibold tracking-[0.12em] sm:text-[10px] text-amber-100 sm:text-[9px]">ROMAN IMPERIAL · PAJAJARAN HERITAGE</div>
  </div>
);

export const ImperialAcademyWorkspace: React.FC<ImperialAcademyWorkspaceProps> = ({ children }) => (
  <section className="imperial-academy-shell overflow-hidden rounded-2xl border border-amber-300/30 bg-[#081426] shadow-xl">
    <header className="relative overflow-hidden border-b border-amber-300/25 bg-gradient-to-r from-[#081426] via-[#132b49] to-[#081426] px-4 py-3 sm:px-6">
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

    <div className="space-y-3 bg-[radial-gradient(ellipse_at_top,rgba(38,100,151,.25),transparent_58%),linear-gradient(180deg,#10233b,#081426)] p-2 sm:p-4">
      <AcademyFacadeArt />
      <div className="grid grid-cols-1 gap-2 lg:grid-cols-[minmax(0,1fr)_190px] sm:gap-3">
        <div className="min-w-0 overflow-hidden rounded-xl border border-sky-200/20 bg-[#050d19] shadow-inner">
          {children}
        </div>
        <aside className="grid grid-cols-2 gap-2 lg:grid-cols-1">
          <div className="rounded-xl border border-amber-200/25 bg-[#101f33]/90 p-3">
            <div className="mb-2 flex items-center gap-2 text-amber-200"><Shield className="h-4 w-4" /><span className="text-[10px] font-bold uppercase tracking-widest">Aquila Crest</span></div>
            <div className="flex items-center gap-3"><AquilaEmblem size={48} /><p className="text-[10px] leading-relaxed text-slate-300">AINUN tetap menjadi ukiran kecil pada dahi Aquila.</p></div>
            <p className="mt-2 text-[9px] font-bold tracking-wider text-amber-100">IMPERIAL ACADEMY</p>
            <p className="text-[10px] text-slate-400">Nama fasad di bawah Aquila</p>
          </div>
          <div className="rounded-xl border border-amber-200/25 bg-[#101f33]/90 p-3">
            <div className="mb-1 flex items-center gap-2 text-amber-200"><Landmark className="h-4 w-4" /><span className="text-[10px] font-bold uppercase tracking-widest">Founder Plaque</span></div>
            <p className="text-[10px] leading-relaxed text-white">Dr. Anak Kiri Demograzy, S.Pd., M.Phil.</p>
            <p className="mt-1 text-[10px] text-slate-400">Plakat kehormatan pendiri</p>
          </div>
          <div className="col-span-2 rounded-xl border border-sky-200/20 bg-[#101f33]/90 p-3 lg:col-span-1">
            <div className="mb-1 flex items-center gap-2 text-sky-200"><Sparkles className="h-4 w-4" /><span className="text-[10px] font-bold uppercase tracking-widest">Academy Motto</span></div>
            <p className="text-[10px] font-semibold tracking-wide text-white">VENI · VIDI · VICI</p>
            <p className="text-[9px] text-slate-300">SILIH ASAH · SILIH ASIH · SILIH ASUH</p>
          </div>
        </aside>
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
        <div className="rounded-lg border border-sky-200/15 bg-[#0b1b30]/80 px-3 py-2 text-center">
          <p className="text-[9px] font-bold uppercase tracking-[0.13em] text-sky-100">PERSIB SANG PENAKLUK</p>
          <div className="mt-1 flex justify-center gap-1 text-amber-300" aria-label="Lima bintang Persib">{Array.from({ length: 5 }, (_, index) => <Star key={index} className="h-3 w-3 fill-current" />)}</div>
        </div>
        <div className="rounded-lg border border-amber-200/20 bg-[#0b1b30]/80 px-3 py-2 text-center"><p className="text-[9px] font-bold uppercase tracking-[0.12em] text-amber-100">PERSIB CAHAYA ASIA</p></div>
        <div className="rounded-lg border border-sky-200/15 bg-[#0b1b30]/80 px-3 py-2 text-center"><p className="text-[9px] font-bold uppercase tracking-[0.12em] text-sky-100">KELAS SANTAI PAK GURU AIDAN</p><p className="mt-0.5 text-[10px] text-slate-400">Aquila · Knowledge · Faber Ludens</p></div>
      </div>
    </div>
    <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-amber-200/20 bg-[#07111f] px-4 py-2 text-[10px] text-slate-400">
      <span>Roman Imperial architecture · Pajajaran cultural layer · scholar statue · twin white tiger sentinels</span>
      <span>LYCEUM | IX — IMPERIAL ACADEMY</span>
    </footer>
  </section>
);
