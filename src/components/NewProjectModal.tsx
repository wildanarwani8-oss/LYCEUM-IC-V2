import React, { useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { TranslationBundle } from '../i18n/translations';
import { LANGUAGE_META, LanguageCode, VideoAspectRatio } from '../types/studio';

interface NewProjectModalProps {
  t: TranslationBundle;
  defaultVideoLanguage: LanguageCode;
  onClose: () => void;
  onCreate: (payload: {
    title: string;
    subject: string;
    gradeLevel: string;
    aspectRatio: VideoAspectRatio;
    videoLanguage: LanguageCode;
    subtitleLanguage: LanguageCode;
    pilotPreset?: boolean;
  }) => Promise<void>;
}

export const NewProjectModal: React.FC<NewProjectModalProps> = ({
  t,
  defaultVideoLanguage,
  onClose,
  onCreate,
}) => {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [gradeLevel, setGradeLevel] = useState('SMA / Secondary');
  const [aspectRatio, setAspectRatio] = useState<VideoAspectRatio>('9:16');
  const [videoLanguage, setVideoLanguage] = useState<LanguageCode>(defaultVideoLanguage);
  const [subtitleLanguage, setSubtitleLanguage] = useState<LanguageCode>(defaultVideoLanguage);
  const [pilotPreset, setPilotPreset] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const applyPilot001 = () => {
    setTitle('Mengenal Sistem Peredaran Darah Manusia');
    setSubject('Sistem Peredaran Darah & Organ Jantung Manusia');
    setGradeLevel('SD Kelas V');
    setAspectRatio('9:16');
    setVideoLanguage('id');
    setSubtitleLanguage('id');
    setPilotPreset(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !subject.trim()) return;
    setSubmitting(true);
    try {
      await onCreate({
        title: title.trim(),
        subject: subject.trim(),
        gradeLevel: gradeLevel.trim() || 'General',
        aspectRatio,
        videoLanguage,
        subtitleLanguage,
        pilotPreset,
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  const languages = Object.values(LANGUAGE_META);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
      <div className="w-full max-w-lg rounded-xl border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            {t.newProject}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeBtn}
            className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-[#142642]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={applyPilot001}
          className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium border border-sky-300 dark:border-sky-700 bg-[#eaf3fc] dark:bg-[#142642] text-sky-800 dark:text-sky-200 hover:bg-sky-100 dark:hover:bg-[#1b3254] transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
          <span>{t.pilotPresetBtn}</span>
        </button>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.projectTitleLabel}
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setPilotPreset(false);
              }}
              placeholder={t.titlePlaceholder}
              className="w-full rounded-lg border border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#081121] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {t.subjectLabel}
            </label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                setPilotPreset(false);
              }}
              placeholder={t.subjectPlaceholder}
              className="w-full rounded-lg border border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#081121] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.gradeLevelLabel}
              </label>
              <input
                type="text"
                value={gradeLevel}
                onChange={(e) => setGradeLevel(e.target.value)}
                className="w-full rounded-lg border border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#081121] px-3 py-2 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.aspectRatioLabel}
              </label>
              <select
                value={aspectRatio}
                onChange={(e) => setAspectRatio(e.target.value as VideoAspectRatio)}
                className="w-full rounded-lg border border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#081121] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                <option value="9:16">{t.aspectRatioOptions['9:16']}</option>
                <option value="16:9">{t.aspectRatioOptions['16:9']}</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.videoLanguageLabel}
              </label>
              <select
                value={videoLanguage}
                onChange={(e) => setVideoLanguage(e.target.value as LanguageCode)}
                className="w-full rounded-lg border border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#081121] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                {languages.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.nativeName}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.subtitleLanguageLabel}
              </label>
              <select
                value={subtitleLanguage}
                onChange={(e) => setSubtitleLanguage(e.target.value as LanguageCode)}
                className="w-full rounded-lg border border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#081121] px-3 py-2 text-sm text-slate-900 dark:text-slate-100"
              >
                {languages.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.nativeName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-xs font-medium border border-[#c2daf0] dark:border-[#264168] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#142642]"
            >
              {t.cancelBtn}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-lg text-xs font-semibold bg-sky-600 text-white hover:bg-sky-700 transition-colors disabled:opacity-50"
            >
              {t.createProjectBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
