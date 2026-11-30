import React, { useEffect, useMemo, useState } from 'react';

type BenchmarkResult = { id: string; providerId: string; sampleLabel: string; language: 'id'; scores: { pronunciation: number; naturalness: number; characterFit: number; expression: number; audioCleanliness: number }; weightedScore: number; latencyMs: number | null; notes: string; createdAt: string; };

type OrchestrationStatus = {
  strategy: string;
  productionProvider: string;
  distributedWorkersEnabled: boolean;
  freeFirst: boolean;
  nodes: Array<{ id: string; name: string; capabilities: string[]; activeJobs: number; maxConcurrency: number; status: 'online' | 'stale' }>;
  jobs: Array<{ id: string; providerId: string; status: string; assignedNodeId: string | null; createdAt: string; result: null | { audioUrl?: string; durationSec?: number; sampleRate?: number; voiceId?: string; modelVersion?: string } }>;
};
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
  const [results, setResults] = useState<BenchmarkResult[]>([]);
  const [selectedProvider, setSelectedProvider] = useState('kokoro-tts');
  const [sampleLabel, setSampleLabel] = useState('Uji standar Pak Guru Aidan - Bahasa Indonesia');
  const [scores, setScores] = useState({ pronunciation: 7, naturalness: 7, characterFit: 7, expression: 7, audioCleanliness: 7 });
  const [latencyMs, setLatencyMs] = useState('');
  const [notes, setNotes] = useState('');
  const [savingResult, setSavingResult] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [orchestration, setOrchestration] = useState<OrchestrationStatus | null>(null);
  const [orchestrationError, setOrchestrationError] = useState('');


  useEffect(() => {
    let cancelled = false;
    const loadStatus = async () => {
      try {
        const response = await fetch('/api/ainun/voice/orchestration/status');
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Gagal membaca status worker.');
        if (!cancelled) { setOrchestration(data); setOrchestrationError(''); }
      } catch (err) {
        if (!cancelled) setOrchestrationError(err instanceof Error ? err.message : 'Status worker tidak tersedia.');
      }
    };
    void loadStatus();
    const timer = window.setInterval(loadStatus, 15000);
    return () => { cancelled = true; window.clearInterval(timer); };
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/ainun/voice/benchmark-providers')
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

  useEffect(() => {
    fetch('/api/ainun/voice/benchmarks').then(async (response) => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Gagal memuat hasil benchmark.');
      setResults(data.results ?? []);
    }).catch((err) => setSaveMessage(err instanceof Error ? err.message : 'Gagal memuat hasil benchmark.'));
  }, []);

  const saveBenchmark = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault(); setSavingResult(true); setSaveMessage('');
    try {
      const response = await fetch('/api/ainun/voice/benchmarks', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ providerId: selectedProvider, sampleLabel, scores, latencyMs, notes }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Gagal menyimpan nilai.');
      setResults((current) => [data.result, ...current]); setSaveMessage('Nilai tersimpan. Ini penilaian manual, bukan uji audio otomatis.'); setNotes('');
    } catch (err) { setSaveMessage(err instanceof Error ? err.message : 'Gagal menyimpan nilai.'); }
    finally { setSavingResult(false); }
  };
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
          <div><h2 className="font-bold text-slate-900 dark:text-white">Orkestrasi Hybrid & Distributed</h2><p className="text-xs text-slate-500 mt-1">Status node dan antrean benchmark diperbarui otomatis setiap 15 detik.</p></div>
          <span className="text-xs rounded-full px-3 py-1 bg-sky-50 dark:bg-sky-950/30 text-sky-700 dark:text-sky-200">Gemini · produksi tervalidasi</span>
        </div>
        {orchestrationError && <p className="text-xs text-amber-700 dark:text-amber-300">{orchestrationError}</p>}
        {!orchestration && !orchestrationError && <p className="text-xs text-slate-500">Memuat status orkestrasi...</p>}
        {orchestration && <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="rounded-xl bg-slate-50 dark:bg-[#081525] p-3"><b className="text-xl">{orchestration.nodes.filter((n) => n.status === 'online').length}</b><p className="text-xs text-slate-500 mt-1">Worker online</p></div>
            <div className="rounded-xl bg-slate-50 dark:bg-[#081525] p-3"><b className="text-xl">{orchestration.jobs.filter((j) => j.status === 'queued').length}</b><p className="text-xs text-slate-500 mt-1">Antrean</p></div>
            <div className="rounded-xl bg-slate-50 dark:bg-[#081525] p-3"><b className="text-xl">{orchestration.jobs.filter((j) => j.status === 'running').length}</b><p className="text-xs text-slate-500 mt-1">Sedang berjalan</p></div>
            <div className="rounded-xl bg-slate-50 dark:bg-[#081525] p-3"><b className="text-xl">{orchestration.jobs.filter((j) => j.status === 'completed').length}</b><p className="text-xs text-slate-500 mt-1">Selesai</p></div>
          </div>
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Node terdaftar</h3>
            {orchestration.nodes.length === 0 ? <p className="text-xs text-slate-500">Belum ada worker terhubung. Pasang worker agent dan konfigurasi secret server untuk mengaktifkan node.</p> : orchestration.nodes.map((node) => <div key={node.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 dark:border-slate-800 p-3 text-xs"><div><b>{node.name}</b><p className="text-slate-500 mt-1">{node.capabilities.join(', ') || 'Tanpa capability'} · {node.activeJobs}/{node.maxConcurrency} job</p></div><span className={node.status === 'online' ? 'text-emerald-600' : 'text-slate-500'}>{node.status === 'online' ? 'Online' : 'Stale'}</span></div>)}
          </div>
          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100">Benchmark terdistribusi</h3>
            {orchestration.jobs.length === 0 ? <p className="text-xs text-slate-500">Belum ada job. Operator dapat mengantrekan benchmark melalui CLI aman yang dijelaskan pada dokumentasi proyek.</p> : orchestration.jobs.map((job) => <div key={job.id} className="rounded-lg border border-slate-100 dark:border-slate-800 p-3 text-xs"><div className="flex flex-wrap justify-between gap-2"><b>{job.providerId}</b><span className="text-slate-500">{job.status}</span></div><p className="text-slate-500 mt-1">{job.id} · {job.assignedNodeId ?? 'belum ditugaskan'}</p>{job.result?.audioUrl && <div className="mt-3 space-y-1"><audio controls preload="none" className="w-full" src={job.result.audioUrl}>Browser tidak mendukung pemutar audio.</audio><p className="text-[11px] text-slate-500">{job.result.durationSec ? `${job.result.durationSec.toFixed(2)} detik · ` : ''}{job.result.sampleRate ? `${job.result.sampleRate} Hz · ` : ''}{job.result.modelVersion ?? 'Model tidak dicantumkan'}</p></div>}</div>)}
          </div>
        </>}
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
        <div className="rounded-2xl border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] p-5 space-y-4">
        <div><h2 className="font-bold text-slate-900 dark:text-white">Catat hasil penilaian</h2><p className="text-xs text-slate-500 mt-1">Pencatatan manual; belum membuat atau memutar audio.</p></div>
        <div className="rounded-xl bg-sky-50 dark:bg-[#081525] p-4 text-sm leading-6 text-slate-700 dark:text-slate-200"><b>Naskah benchmark standar</b><p className="mt-2">Halo, saya Pak Guru Aidan. Hari ini kita belajar dengan cara yang sederhana, jelas, dan menyenangkan. Ingat, memahami konsep jauh lebih penting daripada sekadar menghafal. Kalau belum paham, jangan panik—otak kita bukan mesin fotokopi.</p><p className="text-[11px] text-slate-500 mt-2">Gunakan teks yang sama persis pada setiap mesin.</p></div>
        <form onSubmit={saveBenchmark} className="grid md:grid-cols-2 gap-3">
          <label className="text-xs text-slate-600 dark:text-slate-300">Provider<select value={selectedProvider} onChange={(e) => setSelectedProvider(e.target.value)} className="mt-1 w-full rounded-lg border bg-white dark:bg-[#081525] p-2">{providers.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
          <label className="text-xs text-slate-600 dark:text-slate-300">Label sampel<input value={sampleLabel} onChange={(e) => setSampleLabel(e.target.value)} required maxLength={100} className="mt-1 w-full rounded-lg border bg-white dark:bg-[#081525] p-2" /></label>
          {([['pronunciation','Pelafalan Indonesia · 30%'],['naturalness','Naturalitas & prosodi · 25%'],['characterFit','Karakter Pak Guru Aidan · 20%'],['expression','Ekspresi & timing humor · 15%'],['audioCleanliness','Kebersihan audio · 10%']] as const).map(([key,label]) => <label key={key} className="text-xs text-slate-600 dark:text-slate-300">{label}<input type="number" min="1" max="10" step="0.1" required value={scores[key]} onChange={(e) => setScores((prev) => ({ ...prev, [key]: Number(e.target.value) }))} className="mt-1 w-full rounded-lg border bg-white dark:bg-[#081525] p-2" /></label>)}
          <label className="text-xs text-slate-600 dark:text-slate-300">Latensi (ms, opsional)<input type="number" min="0" max="3600000" value={latencyMs} onChange={(e) => setLatencyMs(e.target.value)} className="mt-1 w-full rounded-lg border bg-white dark:bg-[#081525] p-2" /></label>
          <label className="text-xs text-slate-600 dark:text-slate-300 md:col-span-2">Catatan<textarea value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={2000} rows={2} className="mt-1 w-full rounded-lg border bg-white dark:bg-[#081525] p-2" /></label>
          <div className="md:col-span-2 flex items-center gap-3"><button disabled={savingResult} className="rounded-lg bg-sky-700 text-white px-4 py-2 text-xs font-semibold disabled:opacity-50">{savingResult ? 'Menyimpan...' : 'Simpan penilaian'}</button>{saveMessage && <span className="text-xs text-slate-500">{saveMessage}</span>}</div>
        </form>
        <div><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-semibold text-sm text-slate-900 dark:text-white">Riwayat penilaian ({results.length})</h3><a href="/api/ainun/voice/benchmarks/export.csv" className="rounded-lg border border-sky-200 dark:border-sky-800 px-3 py-2 text-xs font-semibold text-sky-700 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/30">Ekspor CSV</a></div>{results.length === 0 ? <p className="text-xs text-slate-500 mt-2">Belum ada penilaian tersimpan.</p> : <div className="overflow-x-auto mt-2"><table className="w-full min-w-[620px] text-xs text-left"><thead><tr className="text-slate-500 border-b"><th className="py-2">Provider</th><th>Skor / 10</th><th>Latensi</th><th>Tanggal</th></tr></thead><tbody>{results.map((r) => <tr key={r.id} className="border-b"><td className="py-2">{providers.find((p) => p.id === r.providerId)?.name ?? r.providerId}</td><td className="font-bold">{r.weightedScore.toFixed(2)}</td><td>{r.latencyMs === null ? '—' : `${r.latencyMs} ms`}</td><td>{new Date(r.createdAt).toLocaleString('id-ID')}</td></tr>)}</tbody></table></div>}</div>
      </div>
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
