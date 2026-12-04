import React from 'react';
import {
  Activity,
  AudioLines,
  BookOpenCheck,
  Bot,
  CheckCircle2,
  CircleDashed,
  LockKeyhole,
  Palette,
  ShieldCheck,
  Workflow,
  XCircle,
} from 'lucide-react';

type CapabilityState = 'limited' | 'not-ready' | 'policy';

const stateStyles: Record<CapabilityState, string> = {
  limited: 'border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-200',
  'not-ready': 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200',
  policy: 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200',
};

const capabilities = [
  {
    title: 'Command Intake umum',
    state: 'not-ready' as const,
    label: 'Belum tersedia',
    detail: 'Belum ditemukan endpoint untuk menerima dan mencatat perintah umum AINUN.',
    icon: Bot,
  },
  {
    title: 'Approval CEO · P2.1',
    state: 'not-ready' as const,
    label: 'Spesifikasi saja',
    detail: 'Keputusan tata kelola sudah didokumentasikan; layanan approval dan 20 acceptance test belum diimplementasikan.',
    icon: LockKeyhole,
  },
  {
    title: 'Generic task execution',
    state: 'not-ready' as const,
    label: 'Tidak aktif',
    detail: 'Belum ada dispatcher umum yang terverifikasi. Command Center tidak mengirim atau menjalankan tugas.',
    icon: Workflow,
  },
  {
    title: 'Voice & TTS',
    state: 'limited' as const,
    label: 'Jalur khusus',
    detail: 'Registry, queue, worker, dan status tersedia untuk pekerjaan suara. Jalur ini bukan command bus umum.',
    icon: AudioLines,
  },
  {
    title: 'Design & Rigging',
    state: 'limited' as const,
    label: 'Katalog saja',
    detail: 'Registry dan pencocokan kandidat tersedia. Kandidat katalog tidak otomatis berarti engine terhubung atau siap dieksekusi.',
    icon: Palette,
  },
  {
    title: 'Local Companion',
    state: 'limited' as const,
    label: 'Pairing & status',
    detail: 'Health, pairing, dan status tersedia. Akses file, penemuan aplikasi, dan eksekusi tugas dinonaktifkan.',
    icon: Activity,
  },
  {
    title: 'FREE-FIRST',
    state: 'policy' as const,
    label: 'Kebijakan aktif',
    detail: 'Provider berbayar atau bermeter tetap dikecualikan tanpa persetujuan CEO yang spesifik.',
    icon: ShieldCheck,
  },
];

function StateLabel({ state, label }: { state: CapabilityState; label: string }) {
  const Icon = state === 'limited' ? CheckCircle2 : state === 'policy' ? ShieldCheck : XCircle;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold ${stateStyles[state]}`}>
      <Icon className="h-3 w-3" />
      {label}
    </span>
  );
}

export function AinunCommandCenterReadOnly() {
  return (
    <section
      aria-labelledby="ainun-command-center-title"
      className="space-y-4 rounded-2xl border border-[#c9def2] bg-white p-4 dark:border-[#29466c] dark:bg-[#0d1b31] sm:p-5"
    >
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="rounded-xl border border-amber-200/30 bg-[#102440] p-2.5 text-amber-100">
            <BookOpenCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-sky-600 dark:text-sky-300">
              AINUN CORE · COMMAND CENTER
            </p>
            <h2 id="ainun-command-center-title" className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
              Pusat Kendali — Read-only
            </h2>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              Peta kemampuan berdasarkan implementasi yang terverifikasi di branch ini. Panel ini tidak menerima,
              menyetujui, mengirim, atau mengeksekusi perintah.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[10px] font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
          <CircleDashed className="h-3 w-3" />
          Observasi arsitektur
        </span>
      </header>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {capabilities.map(({ title, state, label, detail, icon: Icon }) => (
          <article key={title} className="rounded-xl border border-[#d6e6f5] bg-[#f8fbff] p-3.5 dark:border-[#1f3659] dark:bg-[#081629]">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 text-slate-800 dark:text-slate-100">
                <Icon className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-300" />
                <h3 className="text-xs font-semibold">{title}</h3>
              </div>
              <StateLabel state={state} label={label} />
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">{detail}</p>
          </article>
        ))}
      </div>

      <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-[11px] leading-relaxed text-amber-900 dark:border-amber-900/70 dark:bg-amber-950/30 dark:text-amber-100">
        <LockKeyhole className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <p>
          <strong>Batas keamanan:</strong> tidak ada tombol Execute, approval, dispatch, atau klaim bahwa sebuah tugas
          sedang berjalan. Status koneksi runtime hanya boleh ditampilkan oleh panel yang benar-benar memeriksa endpoint
          terkait; ringkasan ini bukan health check langsung.
        </p>
      </div>
    </section>
  );
}
