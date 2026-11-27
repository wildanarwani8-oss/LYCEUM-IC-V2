import React, { useRef, useState } from 'react';
import { RotateCcw, Upload } from 'lucide-react';
import { TranslationBundle } from '../i18n/translations';
import { LandmarkCalibration, OFFICIAL_ASSETS, OFFICIAL_PERSONA, VideoProject } from '../types/studio';
import { AquilaEmblem } from './AquilaEmblem';

interface CompanyProfileViewProps {
  project: VideoProject | null;
  t: TranslationBundle;
  onUpdatePortrait: (dataUrl: string | null, reset?: boolean) => Promise<void>;
  onUpdateCalibration: (cal: LandmarkCalibration) => void;
}

const DEFAULT_CALIBRATION: LandmarkCalibration = {
  eyeYRatio: 0.248,
  eyeSpreadRatio: 0.068,
  mouthYRatio: 0.356,
};

export const CompanyProfileView: React.FC<CompanyProfileViewProps> = ({
  project,
  t,
  onUpdatePortrait,
  onUpdateCalibration,
}) => {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [imgError, setImgError] = useState(false);

  const portraitSrc = project?.referencePortraitUrl ?? OFFICIAL_ASSETS.portrait;
  const cal = project?.landmarkCalibration ?? DEFAULT_CALIBRATION;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        setImgError(false);
        await onUpdatePortrait(reader.result, false);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
          {t.profileHeading}
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Company Philosophy & Aquila Emblem */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <section className="rounded-xl border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] p-6 space-y-3">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.profilePhilosophyTitle}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {t.profilePhilosophyBody}
            </p>
            <div className="pt-2 border-t border-[#eaf3fc] dark:border-[#1c3254] flex flex-wrap gap-x-6 gap-y-1.5 text-xs text-slate-600 dark:text-slate-300">
              <span>
                <strong className="text-slate-800 dark:text-slate-100">{OFFICIAL_PERSONA.stageName}:</strong>{' '}
                {OFFICIAL_PERSONA.fullName}, {OFFICIAL_PERSONA.academicTitle}
              </span>
              <span>
                <strong className="text-slate-800 dark:text-slate-100">Standard:</strong>{' '}
                {OFFICIAL_PERSONA.visualStandard} (v{OFFICIAL_PERSONA.blueprintVersion})
              </span>
            </div>
          </section>

          <section className="rounded-xl border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] p-6 flex items-start gap-5">
            <div className="w-24 h-24 rounded-xl bg-[#0b172a] border border-[#1f3659] flex items-center justify-center shrink-0 p-1.5">
              <AquilaEmblem size={80} />
            </div>
            <div className="space-y-2">
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {t.profileAquilaTitle}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {t.profileAquilaBody}
              </p>
            </div>
          </section>

          {/* Studio Backdrop Reference Strip */}
          <section className="rounded-xl border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t.backdropLabel}
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {(['sky_studio', 'frost_classroom', 'navy_academic'] as const).map((key) => (
                <div key={key} className="space-y-1.5">
                  <img
                    src={OFFICIAL_ASSETS.backdrops[key]}
                    alt={t.backdropOptions[key]}
                    referrerPolicy="no-referrer"
                    className="w-full aspect-video object-cover rounded-lg border border-[#d6e6f5] dark:border-[#1f3659]"
                  />
                  <p className="text-xs text-slate-600 dark:text-slate-300 truncate">
                    {t.backdropOptions[key]}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Pak Guru Aidan Reference Portrait */}
        <div className="lg:col-span-5">
          <section className="h-full rounded-xl border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] p-6 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {t.profilePresenterTitle}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {t.profilePresenterBody}
              </p>
            </div>

            <div className="relative rounded-xl overflow-hidden border border-[#d6e6f5] dark:border-[#1f3659] bg-[#eaf3fc] dark:bg-[#081121] aspect-[3/4] max-h-96 mx-auto w-full">
              {!imgError ? (
                <img
                  src={portraitSrc}
                  alt="Pak Guru Aidan — LIYCEUM | IX"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-slate-500 dark:text-slate-400">
                  <AquilaEmblem size={48} />
                  <span className="text-xs font-medium">Pak Guru Aidan</span>
                </div>
              )}
            </div>

            {project && (
              <div className="space-y-3">
                <div className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400">
                  SHA256: {project.referencePortraitHash}
                </div>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold bg-sky-600 text-white hover:bg-sky-700 transition-colors whitespace-nowrap"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    {t.replacePortraitBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setImgError(false);
                      onUpdatePortrait(null, true);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-[#c2daf0] dark:border-[#264168] bg-[#f5f9fe] dark:bg-[#142642] text-slate-800 dark:text-slate-100 hover:bg-sky-50 transition-colors whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    {t.resetPortraitBtn}
                  </button>
                </div>

                {/* Compact Blink & Mouth Landmark Calibration */}
                <div className="pt-3 border-t border-[#eaf3fc] dark:border-[#1c3254] space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {t.landmarkHeading}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateCalibration(DEFAULT_CALIBRATION)}
                      className="text-[11px] text-sky-600 dark:text-sky-400 hover:underline"
                    >
                      {t.resetCalibrationBtn}
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-[11px]">
                    <label className="space-y-1 text-slate-600 dark:text-slate-300">
                      <span className="block truncate">{t.eyeYLabel}: {cal.eyeYRatio.toFixed(3)}</span>
                      <input
                        type="range"
                        min={0.14}
                        max={0.4}
                        step={0.004}
                        value={cal.eyeYRatio}
                        onChange={(e) =>
                          onUpdateCalibration({ ...cal, eyeYRatio: Number(e.target.value) })
                        }
                        className="w-full accent-sky-600"
                      />
                    </label>
                    <label className="space-y-1 text-slate-600 dark:text-slate-300">
                      <span className="block truncate">{t.eyeSpreadLabel}: {cal.eyeSpreadRatio.toFixed(3)}</span>
                      <input
                        type="range"
                        min={0.03}
                        max={0.14}
                        step={0.004}
                        value={cal.eyeSpreadRatio}
                        onChange={(e) =>
                          onUpdateCalibration({ ...cal, eyeSpreadRatio: Number(e.target.value) })
                        }
                        className="w-full accent-sky-600"
                      />
                    </label>
                    <label className="space-y-1 text-slate-600 dark:text-slate-300">
                      <span className="block truncate">{t.mouthYLabel}: {cal.mouthYRatio.toFixed(3)}</span>
                      <input
                        type="range"
                        min={0.25}
                        max={0.55}
                        step={0.004}
                        value={cal.mouthYRatio}
                        onChange={(e) =>
                          onUpdateCalibration({ ...cal, mouthYRatio: Number(e.target.value) })
                        }
                        className="w-full accent-sky-600"
                      />
                    </label>
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
