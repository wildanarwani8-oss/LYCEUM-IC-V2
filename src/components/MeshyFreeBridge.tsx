import React, { useEffect, useState } from 'react';

type MeshyUsage = {
  month: string;
  creditsRemaining: number;
  downloadsRemaining: number;
};

const STORAGE_KEY = 'lyceum_meshy_free_usage_v1';
const FREE_CREDIT_LIMIT = 100;
const FREE_DOWNLOAD_LIMIT = 10;

function currentUtcMonth(): string {
  return new Date().toISOString().slice(0, 7);
}

function loadUsage(): MeshyUsage {
  const month = currentUtcMonth();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw) as Partial<MeshyUsage>;
      if (
        saved.month === month &&
        typeof saved.creditsRemaining === 'number' &&
        Number.isFinite(saved.creditsRemaining) &&
        typeof saved.downloadsRemaining === 'number' &&
        Number.isFinite(saved.downloadsRemaining)
      ) {
        return {
          month,
          creditsRemaining: Math.max(0, Math.min(FREE_CREDIT_LIMIT, Math.floor(saved.creditsRemaining))),
          downloadsRemaining: Math.max(0, Math.min(FREE_DOWNLOAD_LIMIT, Math.floor(saved.downloadsRemaining))),
        };
      }
    }
  } catch {
    // Ignore invalid local tracker data and start with the published Free limits.
  }
  return {
    month,
    creditsRemaining: FREE_CREDIT_LIMIT,
    downloadsRemaining: FREE_DOWNLOAD_LIMIT,
  };
}

export const MeshyFreeBridge: React.FC = () => {
  const [usage, setUsage] = useState<MeshyUsage>(loadUsage);
  const [storageAvailable, setStorageAvailable] = useState(true);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(usage));
      setStorageAvailable(true);
    } catch {
      // Keep the tracker usable for this session when browser storage is blocked or full.
      setStorageAvailable(false);
    }
  }, [usage]);

  useEffect(() => {
    let monthResetTimer: number;

    const refreshMonth = () => {
      window.clearTimeout(monthResetTimer);
      const now = new Date();
      const month = currentUtcMonth();
      setUsage((previous) =>
        previous.month === month
          ? previous
          : {
              month,
              creditsRemaining: FREE_CREDIT_LIMIT,
              downloadsRemaining: FREE_DOWNLOAD_LIMIT,
            },
      );

      const nextUtcMonth = Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1);
      monthResetTimer = window.setTimeout(
        refreshMonth,
        Math.max(1000, nextUtcMonth - now.getTime() + 1000),
      );
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') refreshMonth();
    };

    refreshMonth();
    window.addEventListener('focus', refreshMonth);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.clearTimeout(monthResetTimer);
      window.removeEventListener('focus', refreshMonth);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const updateUsage = (field: 'creditsRemaining' | 'downloadsRemaining', value: string) => {
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) return;
    const max = field === 'creditsRemaining' ? FREE_CREDIT_LIMIT : FREE_DOWNLOAD_LIMIT;
    setUsage((previous) => ({
      ...previous,
      [field]: Math.max(0, Math.min(max, Math.floor(parsed))),
    }));
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-sky-700 dark:text-sky-300">
            Optional 3D workflow · Free plan only
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">Meshy Free Bridge</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Hubungkan alur kerja Meshy dari LYCEUM tanpa API berbayar. Proses rigging tetap dilakukan
            secara manual di Meshy Web App; panel ini membantu membuka layanan dan mencatat batas akun.
          </p>
        </div>
        <a
          href="https://www.meshy.ai/"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center justify-center rounded-lg bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sky-700"
        >
          Buka Meshy Free ↗
        </a>
      </div>

      <section className="rounded-xl border border-sky-200 bg-sky-50 p-4 dark:border-sky-900 dark:bg-sky-950/30">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Batas paket gratis</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-sky-100 bg-white p-3 dark:border-sky-900 dark:bg-[#0d1b31]">
            <p className="text-xs text-slate-500 dark:text-slate-400">Kredit bulanan</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">100</p>
          </div>
          <div className="rounded-lg border border-sky-100 bg-white p-3 dark:border-sky-900 dark:bg-[#0d1b31]">
            <p className="text-xs text-slate-500 dark:text-slate-400">Unduhan gratis</p>
            <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900 dark:text-white">10</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Hanya Meshy 6 Lite tanpa tekstur</p>
          </div>
          <div className="rounded-lg border border-sky-100 bg-white p-3 dark:border-sky-900 dark:bg-[#0d1b31]">
            <p className="text-xs text-slate-500 dark:text-slate-400">Akses API</p>
            <p className="mt-1 text-lg font-bold text-amber-700 dark:text-amber-300">Tidak tersedia</p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">Free plan · Web App saja</p>
          </div>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          Kredit direset setiap tanggal 1 pukul 00.00 UTC dan tidak diakumulasikan. Batas 10 unduhan
          hanya berlaku untuk model Meshy 6 Lite tanpa tekstur. Model bertekstur (termasuk setelah proses
          texturing), Meshy 6/7, T2.5, dan 3D Agent tidak termasuk unduhan gratis. Rigging di Web App
          tersedia pada paket Free dan tidak memerlukan tekstur. Jangan lanjutkan jika antarmuka meminta
          upgrade atau pembayaran; panel ini tidak melakukan pembelian atau upgrade.
        </p>
      </section>

      <section className="rounded-xl border border-[#d6e6f5] bg-white p-5 dark:border-[#1f3659] dark:bg-[#0d1b31]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Pencatat saldo manual</h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">Periode UTC: {usage.month}</span>
        </div>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Sesuaikan angka setelah memeriksa dashboard Meshy. Angka ini disimpan hanya di browser ini,
          bukan sinkronisasi langsung dengan akun Meshy. Penghitung tidak berkurang otomatis saat kamu
          memakai Meshy.
        </p>
        {!storageAvailable && (
          <p role="status" className="mt-2 text-xs text-amber-700 dark:text-amber-300">
            Penyimpanan browser tidak tersedia. Pencatat tetap bisa dipakai selama halaman ini terbuka,
            tetapi perubahan tidak dapat disimpan setelah sesi berakhir.
          </p>
        )}
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-slate-700 dark:text-slate-200">Sisa kredit (maks. 100)</span>
            <input
              type="number"
              min="0"
              max="100"
              step="1"
              value={usage.creditsRemaining}
              onChange={(event) => updateUsage('creditsRemaining', event.target.value)}
              className="w-full rounded-lg border border-[#c2daf0] bg-[#f5f9fe] px-3 py-2 text-sm text-slate-900 dark:border-[#264168] dark:bg-[#081121] dark:text-white"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-slate-700 dark:text-slate-200">Sisa unduhan Meshy 6 Lite (maks. 10)</span>
            <input
              type="number"
              min="0"
              max="10"
              step="1"
              value={usage.downloadsRemaining}
              onChange={(event) => updateUsage('downloadsRemaining', event.target.value)}
              className="w-full rounded-lg border border-[#c2daf0] bg-[#f5f9fe] px-3 py-2 text-sm text-slate-900 dark:border-[#264168] dark:bg-[#081121] dark:text-white"
            />
          </label>
        </div>
      </section>

      <section className="rounded-xl border border-[#d6e6f5] bg-white p-5 dark:border-[#1f3659] dark:bg-[#0d1b31]">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Alur kerja karakter LYCEUM</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          <li>Siapkan model 3D humanoid dalam pose A/T yang jelas. Tekstur tidak diperlukan untuk rigging; jangan melakukan texturing jika targetnya unduhan gratis Meshy 6 Lite tanpa tekstur. Meshy tidak merig gambar 2D atau PSD.</li>
          <li>Buka Meshy, lakukan pemeriksaan kelayakan model, lalu jalankan auto-rigging hanya jika fitur tersedia di akun Free.</li>
          <li>Periksa kelayakan unduhan sebelum membuat aset tambahan agar tidak terkena paywall.</li>
          <li>Catat saldo aktual di panel ini dan periksa hasil rig secara manual sebelum dipertimbangkan untuk produksi.</li>
        </ol>
        <p className="mt-4 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-600 dark:bg-[#081121] dark:text-slate-300">
          Catatan kompatibilitas: Meshy adalah alat 3D. Hasilnya belum terhubung ke renderer karakter 2D
          LYCEUM dan tidak menggantikan master PSD, ekspor PNG transparan per bagian, atau CDR pendamping
          untuk elemen vektor-native.
        </p>
      </section>

      <section className="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/20">
        <h2 className="text-sm font-semibold text-amber-900 dark:text-amber-200">Lisensi dan biaya</h2>
        <p className="mt-1 text-xs leading-relaxed text-amber-900/90 dark:text-amber-100/90">
          Output paket Free menggunakan lisensi CC BY 4.0 dan memerlukan atribusi Meshy, termasuk untuk
          penggunaan komersial. Jangan gunakan output sebagai aset final sebelum atribusi dan hak sumber
          diperiksa. LYCEUM tidak menyimpan API key dan tidak melakukan panggilan API Meshy.
        </p>
      </section>
    </div>
  );
};
