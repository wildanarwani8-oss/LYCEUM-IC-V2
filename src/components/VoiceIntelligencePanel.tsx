import React, { useEffect, useMemo, useState } from 'react';

type Provider = {
  id: string;
  name: string;
  kind: string;
  status: string;
  benchmarkPriority: number | null;
  indonesiaSupport: string;
  deployment: string;
  credentialsRequired: boolean;
  notes: string;
};

const statusLabel: Record<string, string> = {
  catalog_only: 'Katalog saja',
  candidate_for_benchmark: 'Prioritas benchmark',
  needs_license_review: 'Perlu tinjau lisensi',
};

export function VoiceIntelligencePanel() {
  const [providers, setProviders] = useState<Provider[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<'all' | 'priority' | 'local' | 'review'>('all');

  useEffect(() => {
    let cancelled = false;
    fetch('/api/voice/providers')
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Gagal memuat katalog TTS.');
        if (!cancelled) setProviders(data.providers ?? []);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Gagal memuat katalog TTS.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  const visibleProviders = useMemo(() => providers.filter((provider) => {
    if (filter === 'priority') return provider.benchmarkPriority !== null;
    if (filter === 'local') return provider.deployment === 'self_hosted';
    if (filter === 'review') return provider.status === 'needs_license_review';
    return true;
  }), [providers, filter]);

  const priorityProviders = providers
    .filter((provider) => provider.benchmarkPriority !== null)
    .sort((a, b) => (a.benchmarkPriority ?? 99) - (b.benchmarkPriority ?? 99));

  return (
    <section className="w-full max-w-6xl mx-auto p-4 md:p-7 space-y-6">
      <div className="rounded-2xl border border-sky-200 dark:border-[#25456f] bg-white dark:bg-[#0d1b31] p-5 md:p-7 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-700 dark:text-sky-300">AINUN SUPERBRAIN</p>
            <h1 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">Voice Intelligence</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">
              Pusat katalog, evaluasi, dan pemilihan mesin suara untuk Pak Guru Aidan.
              Semua provider di bawah ini belum dianggap terhubung hanya karena tercantum.
            </p>
          </div>
          <div className="rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 px-3 py-2 text-xs font-semibold text-amber-800 dark:text-amber-200">
            FREE-FIRST · tanpa aktivasi otomatis
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
          <div className="rounded-xl bg-sky-50 dark:bg-[#132b49] p-4"><div className="text-2xl font-bold text-sky-800 dark:text-sky-200">{providers.length || '—'}</div><div className="text-xs text-slate-600 dark:text-slate-300 mt-1">Kandidat terdaftar</div></div>
          <div className="rounded-xl bg-sky-50 dark:bg-[#132b49] p-4"><div className="text-2xl font-bold text-sky-800 dark:text-sky-200">{priorityProviders.length || '—'}</div><div className="text-xs text-slate-600 dark:text-slate-300 mt-1">Prioritas pengujian</div></div>
          <div className="rounded-xl bg-sky-50 dark:bg-[#132b49] p-4"><div className="text-2xl font-bold text-sky-800 dark:text-sky-200">0</div><div className="text-xs text-slate-600 dark:text-slate-300 mt-1">Provider baru aktif</div></div>
          <div className="rounded-xl bg-sky-50 dark:bg-[#132b49] p-4"><div className="text-2xl font-bold text-sky-800 dark:text-sky-200">Gemini</div><div className="text-xs text-slate-600 dark:text-slate-300 mt-1">Mesin produksi saat ini</div></div>
        </div>
      </div>

      <div className="rounded-2xl border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h2 className="font-bold text-slate-900 dark:text-white">Benchmark Lab</h2><p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Enam kandidat awal, satu naskah dan standar penilaian yang sama.</p></div>
          <span className="text-xs rounded-full px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">Menunggu konektor & persetujuan lisensi</span>
        </div>
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-3">
          {priorityProviders.map((provider, index) => (
            <div key={provider.id} className="rounded-xl border border-sky-100 dark:border-[#25456f] p-4">
              <div className="flex items-center justify-between gap-2"><span className="text-xs font-bold text-sky-700 dark:text-sky-300">PRIORITAS {index + 1}</span><span className="text-[10px] rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-1 text-slate-500">Belum diuji</span></div>
              <h3 className="font-semibold text-sm text-slate-900 dark:text-white mt-2">{provider.name}</h3>
              <p className="text-xs leading-5 text-slate-500 dark:text-slate-400 mt-1">{provider.notes}</p>
            </div>
          ))}
        </div>
        <div className="rounded-xl bg-slate-50 dark:bg-[#081525] p-4">
          <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Rubrik penilaian</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-3 text-xs">
            <div><b>30%</b><p className="text-slate-500 mt-1">Pelafalan Indonesia</p></div>
            <div><b>25%</b><p className="text-slate-500 mt-1">Naturalitas & prosodi</p></div>
            <div><b>20%</b><p className="text-slate-500 mt-1">Karakter Pak Guru Aidan</p></div>
            <div><b>15%</b><p className="text-slate-500 mt-1">Ekspresi & timing humor</p></div>
            <div><b>10%</b><p className="text-slate-500 mt-1">Kebersihan audio</p></div>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-3">Biaya, batas gratis, latensi, reliabilitas, privasi, dan lisensi menjadi gerbang kelayakan terpisah.</p>
        </div>
      </div>

      <div className="rounded-2xl border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div><h2 className="font-bold text-slate-900 dark:text-white">Registry 30 TTS</h2><p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Katalog riset; bukan status integrasi.</p></div>
          <select value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)} className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#081525] px-3 py-2 text-xs">
            <option value="all">Semua provider</option><option value="priority">Prioritas benchmark</option><option value="local">Self-hosted / lokal</option><option value="review">Perlu tinjau lisensi</option>
          </select>
        </div>
        {loading && <p className="text-sm text-slate-500">Memuat katalog...</p>}
        {error && <p className="text-sm text-red-600">{error}</p>}
        {!loading && !error && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs min-w-[680px]">
              <thead><tr className="border-b border-slate-200 dark:border-slate-700 text-slate-500"><th className="py-3 pr-3">Provider</th><th className="py-3 pr-3">Jenis</th><th className="py-3 pr-3">Deployment</th><th className="py-3 pr-3">Bahasa Indonesia</th><th className="py-3">Status</th></tr></thead>
              <tbody>{visibleProviders.map((provider) => <tr key={provider.id} className="border-b border-slate-100 dark:border-slate-800 align-top"><td className="py-3 pr-3"><div className="font-semibold text-slate-800 dark:text-slate-100">{provider.name}</div><p className="text-slate-500 mt-1 max-w-sm leading-5">{provider.notes}</p></td><td className="py-3 pr-3 text-slate-500">{provider.kind.replace('_', ' ')}</td><td className="py-3 pr-3 text-slate-500">{provider.deployment.replace('_', ' ')}</td><td className="py-3 pr-3 text-slate-500">{provider.indonesiaSupport}</td><td className="py-3"><span className="inline-block rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-1 text-slate-600 dark:text-slate-300 whitespace-nowrap">{statusLabel[provider.status] ?? provider.status}</span></td></tr>)}</tbody>
            </table>
          </div>
        )}
      </div>
      <p className="text-[11px] leading-5 text-slate-500 dark:text-slate-400">Catatan: belum ada audio benchmark yang dibuat. Provider cloud belum dipanggil dan tidak ada biaya yang dipicu. Integrasi dan uji suara nyata akan dilakukan setelah adapter, akses, kuota, dan lisensi masing-masing diverifikasi.</p>
    </section>
  );
}
