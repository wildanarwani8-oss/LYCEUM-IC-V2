import React, { useEffect, useState } from 'react';
import { googleDrive, type GoogleDriveFile, type GoogleDriveStatus } from '../services/googleDrive';
import { openGoogleDrivePicker } from '../services/googleDrivePicker';
import { CheckCircle2, Globe, Moon, Sun, XCircle } from 'lucide-react';
import { TranslationBundle } from '../i18n/translations';
import { LANGUAGE_META, LanguageCode, SystemHealth } from '../types/studio';

interface SettingsViewProps {
  uiLanguage: LanguageCode;
  theme: 'light' | 'dark';
  health: SystemHealth | null;
  t: TranslationBundle;
  onChangeUiLanguage: (lang: LanguageCode) => void;
  onChangeTheme: (theme: 'light' | 'dark') => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  uiLanguage,
  theme,
  health,
  t,
  onChangeUiLanguage,
  onChangeTheme,
}) => {
  const languages = Object.values(LANGUAGE_META);
  const [driveStatus, setDriveStatus] = useState<GoogleDriveStatus | null>(null);
  const [driveFiles, setDriveFiles] = useState<GoogleDriveFile[]>([]);
  const [driveQuery, setDriveQuery] = useState('');
  const [driveBusy, setDriveBusy] = useState(false);
  const [driveMessage, setDriveMessage] = useState('');
  const refreshDriveStatus = async () => {
    try { setDriveStatus(await googleDrive.status()); }
    catch (error) { setDriveMessage(error instanceof Error ? error.message : 'Drive status unavailable.'); }
  };
  useEffect(() => { void refreshDriveStatus(); }, []);
  const searchDrive = async () => {
    setDriveBusy(true); setDriveMessage('');
    try { const result = await googleDrive.search(driveQuery); setDriveFiles(result.files ?? []); }
    catch (error) { setDriveMessage(error instanceof Error ? error.message : 'Drive search failed.'); }
    finally { setDriveBusy(false); }
  };
  const loadGeneratedImages = async () => {
    setDriveBusy(true); setDriveMessage('');
    try { const result = await googleDrive.listGeneratedImages(); setDriveFiles(result.files ?? []); setDriveMessage('Arsip gambar proyek berhasil dimuat.'); }
    catch (error) { setDriveMessage(error instanceof Error ? error.message : 'Gagal mengambil arsip gambar.'); }
    finally { setDriveBusy(false); }
  };
  const pickDriveFile = async () => {
    setDriveBusy(true); setDriveMessage('');
    try {
      const picked = await openGoogleDrivePicker();
      if (picked?.id) { setDriveFiles([{ id: picked.id, name: picked.name ?? picked.id, mimeType: picked.mimeType ?? 'application/octet-stream' }]); setDriveMessage('File dipilih. Kamu bisa membukanya dari daftar arsip di bawah.'); }
      else setDriveMessage('Pemilihan file dibatalkan.');
    } catch (error) { setDriveMessage(error instanceof Error ? error.message : 'Google Picker gagal dibuka.'); }
    finally { setDriveBusy(false); }
  };
  const archiveLocalFile = async (file?: File) => {
    if (!file || !window.confirm('Arsipkan "' + file.name + '" ke Google Drive LYCEUM | IX?')) return;
    setDriveBusy(true); setDriveMessage('');
    try {
      const { folder } = await googleDrive.ensureArchiveFolder();
      const result = await googleDrive.upload(file, folder.id, true);
      setDriveMessage('Berhasil diarsipkan: ' + result.file.name);
    } catch (error) { setDriveMessage(error instanceof Error ? error.message : 'Upload arsip gagal.'); }
    finally { setDriveBusy(false); }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
        {t.settingsHeading}
      </h2>

      {/* Interface Language Selector (8 Languages, Independent of Video Language) */}
      <section className="rounded-xl border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] p-6 space-y-4">
        <div className="flex items-start gap-3">
          <Globe className="w-5 h-5 text-sky-600 dark:text-sky-400 mt-0.5 shrink-0" />
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.interfaceLanguageLabel}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {t.interfaceLanguageNote}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
          {languages.map((lang) => {
            const active = lang.code === uiLanguage;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => onChangeUiLanguage(lang.code)}
                className={`flex items-center justify-between px-4 py-3 rounded-lg border text-left transition-colors ${
                  active
                    ? 'border-sky-600 bg-sky-50 dark:bg-sky-900/40 text-sky-900 dark:text-sky-100'
                    : 'border-[#d6e6f5] dark:border-[#1f3659] bg-[#f5f9fe] dark:bg-[#081121] text-slate-800 dark:text-slate-200 hover:border-sky-400'
                }`}
              >
                <div>
                  <div className="text-sm font-semibold">{lang.nativeName}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {lang.englishName} · {lang.dir.toUpperCase()}
                  </div>
                </div>
                {active && <CheckCircle2 className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />}
              </button>
            );
          })}
        </div>
      </section>

      {/* Dashboard Theme (Light / Dark) */}
      <section className="rounded-xl border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] p-6 space-y-4">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          {t.themeLabel}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onChangeTheme('light')}
            className={`flex items-center gap-3 px-4 py-3.5 rounded-lg border text-left transition-colors ${
              theme === 'light'
                ? 'border-sky-600 bg-sky-50 text-sky-900'
                : 'border-[#d6e6f5] dark:border-[#1f3659] bg-[#f5f9fe] dark:bg-[#081121] text-slate-700 dark:text-slate-200'
            }`}
          >
            <Sun className="w-5 h-5 text-sky-600 shrink-0" />
            <span className="text-sm font-medium">{t.themeLight}</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeTheme('dark')}
            className={`flex items-center gap-3 px-4 py-3.5 rounded-lg border text-left transition-colors ${
              theme === 'dark'
                ? 'border-sky-400 bg-sky-900/40 text-sky-100'
                : 'border-[#d6e6f5] dark:border-[#1f3659] bg-[#f5f9fe] dark:bg-[#081121] text-slate-700 dark:text-slate-200'
            }`}
          >
            <Moon className="w-5 h-5 text-sky-500 shrink-0" />
            <span className="text-sm font-medium">{t.themeDark}</span>
          </button>
        </div>
      </section>

      {/* Google Drive archive and retrieval */}
      <section className="rounded-xl border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] p-6 space-y-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">Google Drive — Arsip LYCEUM | IX</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Izin minimum drive.file · kebijakan auto-arsip tanpa konfirmasi aktif setelah Drive terhubung dan generator gambar memakai integrasi ini · file asli tidak ditimpa.</p>
          </div>
          <span className={driveStatus?.connected ? 'text-xs font-semibold text-emerald-700' : 'text-xs font-semibold text-amber-700'}>
            {driveStatus?.connected ? 'Terhubung' : driveStatus?.configured ? 'Belum terhubung' : 'Belum dikonfigurasi'}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {!driveStatus?.connected ? (
            <button type="button" disabled={!driveStatus?.configured || driveBusy} onClick={() => googleDrive.connect()} className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">Hubungkan Google Drive</button>
          ) : <>
            <button type="button" disabled={driveBusy || !driveStatus.pickerReady} onClick={() => void pickDriveFile()} className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">Pilih file dari Drive</button>
            <button type="button" disabled={driveBusy} onClick={() => void loadGeneratedImages()} className="rounded-lg border px-4 py-2 text-sm disabled:opacity-50">Ambil arsip gambar</button>
            <button type="button" disabled={driveBusy} onClick={() => void googleDrive.disconnect().then(() => refreshDriveStatus())} className="rounded-lg border px-4 py-2 text-sm">Putuskan</button>
          </>}
          <label className="rounded-lg border px-4 py-2 text-sm cursor-pointer">Arsipkan file lokal
            <input type="file" className="sr-only" disabled={!driveStatus?.connected || driveBusy} onChange={(event) => { void archiveLocalFile(event.target.files?.[0]); event.currentTarget.value = ''; }} />
          </label>
        </div>
        {driveStatus?.connected && <div className="flex flex-wrap gap-2">
          <input value={driveQuery} onChange={(event) => setDriveQuery(event.target.value)} placeholder="Cari arsip di Google Drive..." className="min-w-0 flex-1 rounded-lg border bg-transparent px-3 py-2 text-sm" />
          <button type="button" disabled={driveBusy} onClick={() => void searchDrive()} className="rounded-lg border px-4 py-2 text-sm disabled:opacity-50">Cari</button>
        </div>}
        {driveFiles.map((file) => <div key={file.id} className="flex items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800 pt-2 text-sm">
          <span className="min-w-0 truncate">{file.name}</span>
          <a className="shrink-0 text-sky-700 underline" href={googleDrive.downloadUrl(file.id)} target="_blank" rel="noreferrer">Buka / unduh</a>
        </div>)}
        {driveMessage && <p role="status" className="text-xs text-slate-600 dark:text-slate-300">{driveMessage}</p>}
        {!driveStatus?.configured && <p className="text-xs text-amber-700 dark:text-amber-300">Admin perlu mengatur OAuth Google di secret manager aplikasi sebelum tombol koneksi aktif.</p>}
      </section>

      {/* Server Engine Capabilities */}
      <section className="rounded-xl border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] p-6 space-y-4">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          {t.systemHealthHeading}
        </h3>
        <div className="divide-y divide-[#eaf3fc] dark:divide-[#152847] text-sm">
          {[
            { label: t.ffmpegLabel, ok: health?.ffmpegAvailable ?? false },
            { label: t.ffprobeLabel, ok: health?.ffprobeAvailable ?? false },
            { label: t.geminiTtsLabel, ok: health?.geminiConfigured ?? false },
          ].map((row) => (
            <div key={row.label} className="py-3 flex items-center justify-between gap-4">
              <span className="text-slate-700 dark:text-slate-200 font-medium">{row.label}</span>
              {row.ok ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="w-4 h-4" />
                  {t.availableLabel}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
                  <XCircle className="w-4 h-4" />
                  {t.unavailableLabel}
                </span>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
