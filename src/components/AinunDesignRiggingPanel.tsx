import React, { useEffect, useMemo, useState } from 'react';
import { Boxes, ExternalLink, Filter, RefreshCw, ShieldCheck, Sparkles, WandSparkles } from 'lucide-react';

type Engine = {
  id: string;
  name: string;
  category: string;
  kind: string;
  capabilities: string[];
  sourceUrl: string;
  status: 'catalogued_not_connected' | 'connected';
  licenseReview: string;
};

type LocalBridgeStatus = {
  state: 'not_implemented' | 'disconnected' | 'connected';
  available: boolean;
  paired: boolean;
  executionEnabled: false;
  message: string;
};

type RegistryResponse = {
  totalCandidates: number;
  connected: number;
  cataloguedNotConnected: number;
  freeFirst: boolean;
  paidEnginesEnabled: boolean;
  engines: Engine[];
};

const categories = [
  { value: 'all', label: 'Semua kategori' },
  { value: 'image_generation', label: 'Generative image' },
  { value: 'image_editing', label: 'Image editing' },
  { value: 'reference_guidance', label: 'Reference & matching' },
  { value: 'background_removal', label: 'Background removal' },
  { value: 'upscaling', label: 'Upscaling' },
  { value: 'face_restoration', label: 'Face restoration' },
  { value: 'pose_estimation', label: 'Pose estimation' },
  { value: 'character_rigging', label: 'Character rigging' },
  { value: '2d_animation', label: '2D animation' },
  { value: 'vector_design', label: 'Vector design' },
  { value: 'compositing', label: 'Compositing' },
];

const taskKinds = [
  ['image_generation', 'Generate image'],
  ['image_editing', 'Edit image'],
  ['reference_matching', 'Match official reference'],
  ['background_removal', 'Remove background'],
  ['upscaling', 'Upscale artwork'],
  ['vector_art', 'Vector artwork'],
  ['pose_estimation', 'Estimate pose'],
  ['character_rigging', 'Character rigging'],
  ['2d_animation', '2D animation'],
  ['compositing', 'Compositing'],
  ['character_creation', 'Create character'],
] as const;

export function AinunDesignRiggingPanel() {
  const [registry, setRegistry] = useState<RegistryResponse | null>(null);
  const [bridgeStatus, setBridgeStatus] = useState<LocalBridgeStatus | null>(null);
  const [category, setCategory] = useState('all');
  const [taskKind, setTaskKind] = useState('character_rigging');
  const [routeResults, setRouteResults] = useState<Engine[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadRegistry = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/ainun/design/registry');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Registry belum dapat dimuat.');
      setRegistry(data);
      try {
        const bridgeResponse = await fetch('/api/ainun/design/bridge/status');
        const bridgeData = await bridgeResponse.json();
        if (!bridgeResponse.ok) throw new Error(bridgeData.error || 'Status bridge gagal dimuat.');
        setBridgeStatus(bridgeData);
      } catch {
        setBridgeStatus(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat registry.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void loadRegistry(); }, []);

  const filtered = useMemo(
    () => (registry?.engines ?? []).filter((engine) => category === 'all' || engine.category === category),
    [registry, category],
  );

  const runRouter = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch(`/api/ainun/design/route?taskKind=${encodeURIComponent(taskKind)}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Routing gagal.');
      setRouteResults(data.matches ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Routing gagal.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="space-y-5 rounded-2xl border border-[#c9def2] dark:border-[#29466c] bg-white dark:bg-[#0d1b31] p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-sky-100 dark:bg-sky-900/40 p-2.5 text-sky-700 dark:text-sky-300"><WandSparkles className="h-5 w-5" /></div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">AINUN Design & Rigging Intelligence</h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Pusat katalog dan pemilihan mesin desain, ilustrasi, image processing, vector, dan rigging.</p>
          </div>
        </div>
        <button type="button" onClick={() => void loadRegistry()} disabled={loading} className="inline-flex items-center gap-2 rounded-lg border border-sky-200 dark:border-[#35577f] px-3 py-2 text-xs font-semibold text-sky-800 dark:text-sky-200 disabled:opacity-50">
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <div className="rounded-xl bg-sky-50 dark:bg-[#132844] p-3"><div className="text-xl font-bold text-slate-900 dark:text-white">{registry?.totalCandidates ?? '—'}</div><div className="text-[11px] text-slate-500 dark:text-slate-400">Kandidat terdata</div></div>
        <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 p-3"><div className="text-xl font-bold text-emerald-700 dark:text-emerald-300">{registry?.connected ?? '—'}</div><div className="text-[11px] text-slate-500 dark:text-slate-400">Sudah terhubung</div></div>
        <div className="rounded-xl bg-amber-50 dark:bg-amber-950/25 p-3"><div className="text-xl font-bold text-amber-700 dark:text-amber-300">{registry?.cataloguedNotConnected ?? '—'}</div><div className="text-[11px] text-slate-500 dark:text-slate-400">Belum terhubung</div></div>
        <div className="rounded-xl bg-slate-100 dark:bg-[#172a43] p-3"><div className="flex items-center gap-1 text-sm font-bold text-slate-900 dark:text-white"><ShieldCheck className="h-4 w-4 text-emerald-600" /> FREE-FIRST</div><div className="text-[11px] text-slate-500 dark:text-slate-400">Mesin berbayar nonaktif</div></div>
      </div>

      <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/20 p-3 space-y-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-amber-900 dark:text-amber-200">Local Design Bridge</span>
          <span className="rounded-full bg-amber-100 dark:bg-amber-900/50 px-2 py-1 text-[10px] font-bold text-amber-800 dark:text-amber-200">
            {bridgeStatus?.state === 'connected' ? 'TERHUBUNG' : bridgeStatus?.state === 'disconnected' ? 'TERPUTUS' : 'BELUM DIPASANG'}
          </span>
        </div>
        <p className="text-[11px] leading-relaxed text-amber-900/80 dark:text-amber-100/80">
          {bridgeStatus?.message ?? 'Status bridge belum dapat dibaca. Katalog tetap tersedia, tetapi eksekusi aplikasi desktop belum aktif.'}
        </p>
        <p className="text-[10px] text-amber-800/80 dark:text-amber-200/70">Pairing eksplisit dan persetujuan setiap tugas wajib dilakukan sebelum integrasi lokal diaktifkan.</p>
      </div>

      <div className="rounded-xl border border-sky-200 dark:border-[#29466c] p-3 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white"><Sparkles className="h-4 w-4 text-sky-600" /> Intelligent Design Router</div>
        <div className="flex flex-col sm:flex-row gap-2">
          <select value={taskKind} onChange={(event) => { setTaskKind(event.target.value); setRouteResults(null); }} className="min-w-0 flex-1 rounded-lg border border-slate-200 dark:border-[#35577f] bg-white dark:bg-[#081629] px-3 py-2 text-xs text-slate-800 dark:text-slate-100">
            {taskKinds.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          <button type="button" onClick={() => void runRouter()} disabled={loading} className="rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700 disabled:opacity-50">Cari mesin cocok</button>
        </div>
        {routeResults && <div className="text-xs text-slate-600 dark:text-slate-300">Ditemukan {routeResults.length} kandidat yang sesuai. Ini rekomendasi, belum menjalankan atau menghubungkan mesin.</div>}
        {routeResults && <div className="flex flex-wrap gap-2">{routeResults.map((item) => <span key={item.id} className="rounded-full bg-sky-50 dark:bg-[#183252] px-3 py-1.5 text-xs text-sky-800 dark:text-sky-200">{item.name}</span>)}</div>}
      </div>

      <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200"><Filter className="h-4 w-4" /> Filter katalog</div>
        <select value={category} onChange={(event) => setCategory(event.target.value)} className="min-w-0 flex-1 rounded-lg border border-slate-200 dark:border-[#35577f] bg-white dark:bg-[#081629] px-3 py-2 text-xs text-slate-800 dark:text-slate-100">
          {categories.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
        </select>
        <span className="text-[11px] text-slate-500 dark:text-slate-400">{filtered.length} kandidat</span>
      </div>

      {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">{error}</div>}
      {loading && !registry && <p className="text-xs text-slate-500">Memuat katalog AINUN…</p>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
        {filtered.map((engine) => (
          <article key={engine.id} className="rounded-xl border border-slate-200 dark:border-[#29466c] p-3 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0"><Boxes className="h-4 w-4 shrink-0 text-sky-600" /><h3 className="truncate text-sm font-semibold text-slate-900 dark:text-white">{engine.name}</h3></div>
              <span className="shrink-0 rounded-full bg-amber-100 dark:bg-amber-950/50 px-2 py-1 text-[10px] font-semibold text-amber-800 dark:text-amber-300">Katalog</span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">{engine.capabilities.join(' · ')}</p>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] text-slate-500 dark:text-slate-400">Belum terhubung · Lisensi perlu ditinjau</span>
              <a href={engine.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-700 dark:text-sky-300">Sumber <ExternalLink className="h-3 w-3" /></a>
            </div>
          </article>
        ))}
      </div>
      <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">Catatan: 30 entri ini adalah kandidat perangkat lunak/model gratis atau open-source, bukan 30 integrasi aktif. Status koneksi hanya akan berubah setelah adapter lokal/API lolos health check dan uji round-trip. Lisensi aplikasi dan bobot model wajib diperiksa terpisah sebelum penggunaan komersial.</p>
    </section>
  );
}
