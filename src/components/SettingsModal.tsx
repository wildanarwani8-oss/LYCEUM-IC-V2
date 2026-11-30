import React from 'react';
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

  return (
    <div className="space-y-6 max-w-4xl">
      <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
        {t.settingsHeading}
      </h2>

      {/* Interface Language Selector (7 Languages, Independent of Video Language) */}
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

      {/* Server Engine Capabilities */}
      <section className="rounded-xl border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] p-6 space-y-4">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          {t.systemHealthHeading}
        </h3>
        <div className="divide-y divide-[#eaf3fc] dark:divide-[#152847] text-sm">
          {[
            { label: t.ffmpegLabel, ok: health?.ffmpegAvailable ?? false },
            { label: t.ffprobeLabel, ok: health?.ffprobeAvailable ?? false },
            { label: 'Gemini TTS (production)', ok: health?.geminiConfigured ?? false },
            { label: 'OpenAI API (optional)', ok: health?.openaiConfigured ?? false },
            { label: 'Storage writable', ok: health?.storageWritable ?? false },
            { label: 'TTS pipeline ready', ok: health?.readyForTts ?? false },
            { label: 'Video render ready', ok: health?.readyForVideoRender ?? false },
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
