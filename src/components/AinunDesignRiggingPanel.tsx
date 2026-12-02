import React, { useEffect, useMemo, useState } from 'react';
import { Boxes, ExternalLink, Filter, RefreshCw, ShieldCheck, Sparkles, WandSparkles, Unplug, FileSearch } from 'lucide-react';
import { inspectPsdHeader, inspectPsdLayers } from '../../server/ainunDesign/adapters/psdPreflight';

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

type PsdLayerInspectionSuccess = Extract<ReturnType<typeof inspectPsdLayers>, { valid: true }>;

type RegistryResponse = {
  totalCandidates: number;
  connected: number;
  cataloguedNotConnected: number;
  freeFirst: boolean;
  paidEnginesEnabled: boolean;
  engines: Engine[];
};

const COMPANION_URL = 'http://127.0.0.1:43179';
const SESSION_TOKEN_KEY = 'ainun.local-companion.token';

const categories = [
  { value: 'all', label: 'Semua kategori' },
  { value: 'image_generation', label: 'Generative image' },
  { value: 'image_editing', label: 'Image editing' },
  { value: 'reference_guidance', label: 'Reference & matching' },
  { value: 'segmentation', label: 'Segmentation & masks' },
  { value: 'background_removal', label: 'Background removal' },
  { value: 'upscaling', label: 'Upscaling' },
  { value: 'face_restoration', label: 'Face restoration' },
  { value: 'pose_estimation', label: 'Pose estimation' },
  { value: 'character_rigging', label: 'Character rigging' },
  { value: '2d_animation', label: '2D animation' },
  { value: 'vector_design', label: 'Vector design' },
  { value: 'digital_painting', label: 'Digital painting' },
  { value: 'character_creation', label: 'Character creation' },
  { value: 'compositing', label: 'Compositing' },
];

const taskKinds = [
  ['image_generation', 'Generate image'],
  ['image_editing', 'Edit image'],
  ['reference_matching', 'Match official reference'],
  ['face_restoration', 'Restore face details'],
  ['background_removal', 'Remove background'],
  ['upscaling', 'Upscale artwork'],
  ['vector_art', 'Vector artwork'],
  ['pose_estimation', 'Estimate pose'],
  ['character_rigging', 'Character rigging'],
  ['2d_animation', '2D animation'],
  ['compositing', 'Compositing'],
  ['character_creation', 'Create character'],
] as const;

function readSessionToken() {
  try {
    return window.sessionStorage.getItem(SESSION_TOKEN_KEY) ?? '';
  } catch {
    return '';
  }
}

function writeSessionToken(token: string) {
  try {
    if (token) window.sessionStorage.setItem(SESSION_TOKEN_KEY, token);
    else window.sessionStorage.removeItem(SESSION_TOKEN_KEY);
  } catch {
    throw new Error('Browser tidak mengizinkan penyimpanan token sesi. Periksa pengaturan privasi browser.');
  }
}

export function AinunDesignRiggingPanel() {
  const [registry, setRegistry] = useState<RegistryResponse | null>(null);
  const [bridgeStatus, setBridgeStatus] = useState<LocalBridgeStatus | null>(null);
  const [category, setCategory] = useState('all');
  const [taskKind, setTaskKind] = useState('character_rigging');
  const [routeResults, setRouteResults] = useState<Engine[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [pairingBusy, setPairingBusy] = useState(false);
  const [pairingCode, setPairingCode] = useState('');
  const [error, setError] = useState('');
  const [bridgeError, setBridgeError] = useState('');
  const [psdBusy, setPsdBusy] = useState(false);
  const [psdError, setPsdError] = useState('');
  const [psdReport, setPsdReport] = useState<{ fileName: string; fileSize: number; width: number; height: number; layers: PsdLayerInspectionSuccess['layers'] } | null>(null);

  const refreshCompanionStatus = async (tokenOverride?: string) => {
    try {
      const healthResponse = await fetch(`${COMPANION_URL}/health`, { method: 'GET', mode: 'cors' });
      if (!healthResponse.ok) throw new Error('Companion merespons dengan status yang tidak valid.');
      const health = await healthResponse.json();
      const token = tokenOverride ?? readSessionToken();

      if (token) {
        const statusResponse = await fetch(`${COMPANION_URL}/v1/status`, {
          method: 'GET',
          mode: 'cors',
          headers: { Authorization: `Bearer ${token}` },
        });
        if (statusResponse.ok) {
          setBridgeStatus({
            state: 'connected',
            available: true,
            paired: true,
            executionEnabled: false,
            message: 'Companion terhubung dan terautentikasi. Akses file dan eksekusi aplikasi masih nonaktif.',
          });
          setBridgeError('');
          return;
        }
        writeSessionToken('');
      }

      setBridgeStatus({
        state: 'disconnected',
        available: true,
        paired: false,
        executionEnabled: false,
        message: health.state === 'paired'
          ? 'Companion sudah dipairing, tetapi token sesi browser ini tidak tersedia. Restart companion untuk membuat kode pairing baru.'
          : 'Companion aktif dan menunggu pairing. Belum ada akses file atau eksekusi aplikasi.',
      });
      setBridgeError('');
    } catch (err) {
      setBridgeStatus({
        state: 'disconnected',
        available: false,
        paired: false,
        executionEnabled: false,
        message: 'Companion belum dapat dijangkau dari browser. Pastikan aplikasi companion berjalan di komputer ini.',
      });
      setBridgeError(err instanceof Error ? err.message : 'Koneksi ke companion gagal. Periksa izin Local Network Access browser.');
    }
  };

  const loadRegistry = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/ainun/design/registry');
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Registry belum dapat dimuat.');
      setRegistry(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat registry.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadRegistry();
  }, []);

  const inspectLocalPsd = async (file?: File) => {
    if (!file) return;
    setPsdBusy(true);
    setPsdError('');
    setPsdReport(null);
    try {
      if (!file.name.toLowerCase().endsWith('.psd')) throw new Error('Pilih file PSD biasa (.psd). PSB belum didukung.');
      if (file.size > 300 * 1024 * 1024) throw new Error('Ukuran file melebihi batas pemeriksaan browser 300 MB.');
      const bytes = new Uint8Array(await file.arrayBuffer());
      const header = inspectPsdHeader(bytes);
      if (!header.valid) throw new Error(header.reason);
      const result = inspectPsdLayers(bytes);
      if (!result.valid) throw new Error(result.reason);
      setPsdReport({
        fileName: file.name,
        fileSize: file.size,
        width: header.width,
        height: header.height,
        layers: result.layers,
      });
    } catch (err) {
      setPsdError(err instanceof Error ? err.message : 'Pemeriksaan PSD gagal.');
    } finally {
      setPsdBusy(false);
    }
  };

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

  const pairCompanion = async () => {
    const code = pairingCode.trim();
    if (!/^[a-f0-9]{64}$/i.test(code)) {
      setBridgeError('Kode pairing harus terdiri dari 64 karakter heksadesimal.');
      return;
    }
    setPairingBusy(true);
    setBridgeError('');
    try {
      const response = await fetch(`${COMPANION_URL}/v1/pair`, {
        method: 'POST',
        mode: 'cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Pairing ditolak. Periksa kode dan origin aplikasi.');
      writeSessionToken(data.accessToken);
      setPairingCode('');
      await refreshCompanionStatus(data.accessToken);
    } catch (err) {
      setBridgeError(err instanceof Error ? err.message : 'Pairing gagal. Periksa companion dan izin jaringan lokal browser.');
    } finally {
      setPairingBusy(false);
    }
  };

  const unpairCompanion = async () => {
    const token = readSessionToken();
    if (!token) {
      await refreshCompanionStatus();
      return;
    }
    setPairingBusy(true);
    setBridgeError('');
    try {
      const response = await fetch(`${COMPANION_URL}/v1/unpair`, {
        method: 'POST',
        mode: 'cors',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Pencabutan pairing gagal.');
      writeSessionToken('');
      await refreshCompanionStatus('');
    } catch (err) {
      setBridgeError(err instanceof Error ? err.message : 'Pencabutan pairing gagal.');
    } finally {
      setPairingBusy(false);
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
        <button type="button" onClick={() => { void loadRegistry(); void refreshCompanionStatus(); }} disabled={loading || pairingBusy} className="inline-flex items-center gap-2 rounded-lg border border-sky-200 dark:border-[#35577f] px-3 py-2 text-xs font-semibold text-sky-800 dark:text-sky-200 disabled:opacity-50">
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <div className="rounded-xl bg-sky-50 dark:bg-[#132844] p-3"><div className="text-xl font-bold text-slate-900 dark:text-white">{registry?.totalCandidates ?? '—'}</div><div className="text-[11px] text-slate-500 dark:text-slate-400">Kandidat terdata</div></div>
        <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 p-3"><div className="text-xl font-bold text-emerald-700 dark:text-emerald-300">{registry?.connected ?? '—'}</div><div className="text-[11px] text-slate-500 dark:text-slate-400">Sudah terhubung</div></div>
        <div className="rounded-xl bg-amber-50 dark:bg-amber-950/25 p-3"><div className="text-xl font-bold text-amber-700 dark:text-amber-300">{registry?.cataloguedNotConnected ?? '—'}</div><div className="text-[11px] text-slate-500 dark:text-slate-400">Belum terhubung</div></div>
        <div className="rounded-xl bg-slate-100 dark:bg-[#172a43] p-3"><div className="flex items-center gap-1 text-sm font-bold text-slate-900 dark:text-white"><ShieldCheck className="h-4 w-4 text-emerald-600" /> FREE-FIRST</div><div className="text-[11px] text-slate-500 dark:text-slate-400">Mesin berbayar nonaktif</div></div>
      </div>

      <div className="rounded-xl border border-sky-200 dark:border-[#29466c] p-3 space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
          <FileSearch className="h-4 w-4 text-sky-600" /> PSD Layer Inspector (read-only)
        </div>
        <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
          Pilih PSD dari komputer. Pemeriksaan berjalan lokal di browser; file tidak diunggah, diubah, atau ditulis ulang.
        </p>
        <label htmlFor="ainun-psd-file" className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700">
          <FileSearch className="h-4 w-4" /> {psdBusy ? 'Memeriksa PSD…' : 'Pilih file PSD'}
          <input id="ainun-psd-file" type="file" accept=".psd,application/photoshop" className="sr-only" disabled={psdBusy} onChange={(event) => { void inspectLocalPsd(event.target.files?.[0]); event.currentTarget.value = ''; }} />
        </label>
        {psdError && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-2 text-[11px] text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">{psdError}</p>}
        {psdReport && (
          <div className="space-y-2">
            <div className="rounded-lg bg-sky-50 dark:bg-[#132844] p-3 text-xs text-slate-700 dark:text-slate-200">
              <div className="font-semibold">{psdReport.fileName}</div>
              <div className="mt-1">{psdReport.width.toLocaleString()} × {psdReport.height.toLocaleString()} px · {(psdReport.fileSize / 1024 / 1024).toFixed(1)} MB · {psdReport.layers.length} layer terdeteksi</div>
            </div>
            <div className="max-h-72 overflow-auto rounded-lg border border-slate-200 dark:border-[#29466c]">
              <table className="w-full min-w-[640px] text-left text-[11px]">
                <thead className="sticky top-0 bg-slate-100 dark:bg-[#172a43] text-slate-700 dark:text-slate-200">
                  <tr><th className="p-2">#</th><th className="p-2">Nama layer</th><th className="p-2">Bounds</th><th className="p-2">Blend</th><th className="p-2">Opacity</th><th className="p-2">Channels</th></tr>
                </thead>
                <tbody>
                  {psdReport.layers.map((layer) => (
                    <tr key={layer.index} className="border-t border-slate-100 dark:border-[#29466c] text-slate-700 dark:text-slate-300">
                      <td className="p-2 tabular-nums">{layer.index + 1}</td>
                      <td className="p-2">{layer.name || '(tanpa nama)'}</td>
                      <td className="p-2 tabular-nums">{layer.bounds.left},{layer.bounds.top} → {layer.bounds.right},{layer.bounds.bottom}</td>
                      <td className="p-2">{layer.blendMode}</td>
                      <td className="p-2 tabular-nums">{layer.opacity}</td>
                      <td className="p-2">{layer.channels.map((channel) => String(channel.id) + ':' + channel.compression).join(' · ') || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-[10px] text-slate-500 dark:text-slate-400">Metadata record layer saja. Belum membaca pixel, mask, efek, Smart Object, atau nama Unicode; belum memisahkan atau mengekspor layer.</p>
          </div>
        )}
      </div>

      <div className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/20 p-3 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-amber-900 dark:text-amber-200">Local Design Bridge</span>
          <span className="rounded-full bg-amber-100 dark:bg-amber-900/50 px-2 py-1 text-[10px] font-bold text-amber-800 dark:text-amber-200">
            {bridgeStatus?.state === 'connected' ? 'TERHUBUNG' : bridgeStatus?.available ? 'MENUNGGU PAIRING' : bridgeStatus ? 'OFFLINE' : 'BELUM DIPERIKSA'}
          </span>
        </div>
        <p className="text-[11px] leading-relaxed text-amber-900/80 dark:text-amber-100/80">
          {bridgeStatus?.message ?? 'Belum ada pemeriksaan koneksi. Tekan “Periksa koneksi” untuk menghubungi Local Companion di komputer ini.'}
        </p>
        {!bridgeStatus?.paired && (
          <button type="button" onClick={() => void refreshCompanionStatus()} disabled={pairingBusy} className="inline-flex items-center gap-2 rounded-lg border border-amber-300 dark:border-amber-800 px-3 py-2 text-xs font-semibold text-amber-900 dark:text-amber-200 disabled:opacity-50">
            <RefreshCw className="h-3.5 w-3.5" /> Periksa koneksi
          </button>
        )}
        {bridgeStatus?.paired ? (
          <button type="button" onClick={() => void unpairCompanion()} disabled={pairingBusy} className="inline-flex items-center gap-2 rounded-lg border border-amber-300 dark:border-amber-800 px-3 py-2 text-xs font-semibold text-amber-900 dark:text-amber-200 disabled:opacity-50">
            <Unplug className="h-3.5 w-3.5" /> {pairingBusy ? 'Memproses…' : 'Putuskan pairing'}
          </button>
        ) : (
          <div className="space-y-2">
            <label htmlFor="ainun-pairing-code" className="block text-[11px] font-semibold text-amber-900 dark:text-amber-200">Kode pairing dari terminal Local Companion</label>
            <div className="flex flex-col sm:flex-row gap-2">
              <input id="ainun-pairing-code" value={pairingCode} onChange={(event) => setPairingCode(event.target.value.replace(/[^a-f0-9]/gi, '').slice(0, 64))} placeholder="Tempel kode 64 karakter" autoComplete="off" spellCheck={false} className="min-w-0 flex-1 rounded-lg border border-amber-300 dark:border-amber-800 bg-white dark:bg-[#081629] px-3 py-2 text-xs text-slate-900 dark:text-white" />
              <button type="button" onClick={() => void pairCompanion()} disabled={pairingBusy || pairingCode.length !== 64} className="rounded-lg bg-amber-700 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-800 disabled:opacity-50">
                {pairingBusy ? 'Memproses…' : 'Pair perangkat'}
              </button>
            </div>
          </div>
        )}
        {bridgeError && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-2 text-[11px] text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">{bridgeError}</p>}
        <p className="text-[10px] text-amber-800/80 dark:text-amber-200/70">Pairing hanya mengautentikasi companion. Token disimpan selama sesi tab browser; akses file, penemuan aplikasi, dan eksekusi tugas tetap nonaktif.</p>
        <a href="https://github.com/wildanarwani8-oss/LYCEUM-IC-V2/blob/feat/ainun-design-rigging-registry/companion/README.md" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-700 dark:text-sky-300">Panduan memasang Local Companion <ExternalLink className="h-3 w-3" /></a>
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
