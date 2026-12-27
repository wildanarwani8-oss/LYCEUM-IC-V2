import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Upload } from 'lucide-react';
import { drawBackdrop2D } from '../animation/trio/drawBackdrop2D';
import { TranslationBundle } from '../i18n/translations';
import { BackdropPreset, LandmarkCalibration, OFFICIAL_ASSETS, OFFICIAL_PERSONA, VideoProject } from '../types/studio';
import { PRESENTATION_PROP_CATALOG, TRIO_CHARACTER_SPECS, TRIO_VISUAL_REFERENCES } from '../types/trio';
import { AquilaEmblem } from './AquilaEmblem';

const BackdropPreviewCanvas: React.FC<{ backdrop: BackdropPreset }> = ({ backdrop }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    drawBackdrop2D({
      ctx,
      width: canvas.width,
      height: canvas.height,
      backdrop,
      timeSec: 1.5,
    });
  }, [backdrop]);
  return (
    <canvas
      ref={ref}
      width={480}
      height={270}
      className="w-full aspect-video object-cover rounded-lg border border-[#d6e6f5] dark:border-[#1f3659]"
    />
  );
};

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
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
          {t.profileHeading}
        </h2>
        <span className="text-xs font-mono-num uppercase tracking-[0.16em] text-[#9b7a2f] dark:text-[#e5c97b]">
          FABER LUDENS · AINUN CORE
        </span>
      </div>

      {/* Official LYCEUM | IX Brand Facade */}
      <section
        aria-label="LYCEUM | IX Official Brand Facade"
        className="relative overflow-hidden rounded-2xl border border-[#c8a24b]/50 bg-[#081121] px-5 py-8 sm:px-8 sm:py-10 text-center text-white"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#e5c97b]/70 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 bottom-0 h-px bg-gradient-to-r from-transparent via-sky-400/50 to-transparent"
        />

        <div className="mx-auto max-w-2xl flex flex-col items-center">
          {/* 1. Primary Brand Crown */}
          <div className="text-xs sm:text-sm font-bold uppercase tracking-[0.38em] text-[#e5c97b]">
            LYCEUM | IX
          </div>

          {/* 2. Official Aquila Emblem (AINUN remains small forehead marking on emblem) */}
          <div className="mt-4 mb-4 p-2.5 rounded-2xl border border-[#c8a24b]/45 bg-[#0b172a]">
            <AquilaEmblem size={116} />
          </div>

          {/* 3. Public brand identity */}
          <h3 className="text-2xl sm:text-3xl font-bold tracking-[0.18em] text-white uppercase">
            FABER LUDENS
          </h3>

          {/* 4. Platform designation */}
          <div className="mt-4 inline-flex items-center justify-center rounded-lg border border-[#c8a24b]/65 bg-[#0d1b31] px-5 py-2">
            <span className="text-xs sm:text-sm font-semibold uppercase tracking-[0.26em] text-[#e5c97b]">
              RENAISSANCE
            </span>
          </div>

          {/* 5. Core System & Creative Philosophy Pillars */}
          <div className="mt-5 flex flex-col items-center gap-1 text-xs text-sky-200/90">
            <span>
              Core System: <strong className="text-white font-semibold">AINUN CORE</strong>
            </span>
            <span aria-hidden="true" className="text-[#c8a24b]/60">
              ·
            </span>
            <span>
              Platform: <strong className="text-white font-semibold">LYCEUM | IX</strong>
            </span>
          </div>

          {/* 6. Founder Plaque */}
          <div className="mt-6 w-full max-w-lg rounded-xl border border-[#1f3659] bg-[#0b172a]/90 px-4 py-3">
            <div className="text-[10px] uppercase tracking-[0.22em] text-sky-300/80">
              Founder Plaque
            </div>
            <div className="mt-1 text-sm font-semibold text-white">
              Dr. Anak Kiri Demograzy, S.Pd., M.Phil.
            </div>
            <div className="mt-1 text-[11px] text-slate-300">
              Forehead Laurel Marking: <span className="text-[#e5c97b] font-medium">AINUN</span> (preserved on official Aquila emblem; never main facade title)
            </div>
          </div>
        </div>
      </section>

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
                Dr. Anak Kiri Demograzy, S.Pd., M.Phil.
              </span>
              <span>
                <strong className="text-slate-800 dark:text-slate-100">Standard:</strong>{' '}
                {OFFICIAL_PERSONA.visualStandard} (v{OFFICIAL_PERSONA.blueprintVersion})
              </span>
            </div>
          </section>

          <section className="rounded-xl border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] p-6 flex items-start gap-5">
            <div className="w-24 h-24 rounded-xl bg-[#0b172a] border border-[#c8a24b]/40 flex items-center justify-center shrink-0 p-1.5">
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

          {/* Studio Backdrop Reference Strip (3 Latar Presentasi Resmi) */}
          <section className="rounded-xl border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {t.backdropLabel} (3 Pratinjau Latar Studio)
            </h3>
            <div className="grid grid-cols-3 gap-3">
              {(['science_lab', 'history_gallery', 'knowledge_library'] as const).map((key) => (
                <div key={key} className="space-y-1.5">
                  <BackdropPreviewCanvas backdrop={key} />
                  <p className="text-xs font-medium text-slate-700 dark:text-slate-200 truncate">
                    {t.backdropOptions[key]}
                  </p>
                </div>
              ))}
            </div>
            <div className="pt-1 space-y-2">
              <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">Katalog properti presentasi</p>
              <div className="flex flex-wrap gap-1.5">
              {Object.values(PRESENTATION_PROP_CATALOG).map((prop) => (
                <span
                  key={prop.type}
                  className="px-2 py-0.5 rounded-md bg-[#f1f7fd] dark:bg-[#081121] border border-[#d6e6f5] dark:border-[#1f3659] text-[11px] text-slate-700 dark:text-slate-300"
                >
                  {prop.name}
                </span>
              ))}
              </div>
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
                  alt="Pak Guru Aidan — LYCEUM | IX"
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

      {/* Official Trio Cast Specs & 11 Audited Visual References */}
      <section className="rounded-xl border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] p-6 space-y-5">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Referensi Visual Resmi Trio Kelas Santai LYCEUM | IX (11 Aset Ter-audit)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Seluruh 11 gambar referensi disimpan sebagai acuan resmi konsistensi Pak Guru Aidan, Kristoper Asnawi (busana Baduy), dan Asep Sekelekton (tuksedo resmi). Catatan audit teknis: gambar lembar karakter bersifat rata (rgb24 non-alpha), sehingga animasi produksi memakai Rig Hybrid 2D berlapis.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(['aidan', 'kristoper', 'asep'] as const).map((cid) => {
            const spec = TRIO_CHARACTER_SPECS[cid];
            return (
              <div
                key={cid}
                className="rounded-lg border border-[#d6e6f5] dark:border-[#1f3659] bg-[#f8fbff] dark:bg-[#081121] p-4 space-y-2"
              >
                <div className="text-xs font-bold text-slate-900 dark:text-white">
                  {spec.name} · <span className="text-sky-600 dark:text-sky-400">{spec.nickname}</span>
                </div>
                <ul className="text-[11px] text-slate-600 dark:text-slate-300 space-y-1 list-disc list-inside">
                  {spec.visualTraits.slice(0, 2).map((tr) => (
                    <li key={tr}>{tr}</li>
                  ))}
                  {spec.costumeRules.slice(0, 2).map((cr) => (
                    <li key={cr}>{cr}</li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {TRIO_VISUAL_REFERENCES.map((refItem) => (
            <div
              key={refItem.id}
              className="rounded-lg border border-[#e3eef9] dark:border-[#1c3254] bg-[#f9fcff] dark:bg-[#081121] overflow-hidden flex flex-col"
            >
              <img
                src={refItem.url}
                alt={refItem.label}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full aspect-video object-cover border-b border-[#e3eef9] dark:border-[#1c3254]"
              />
              <div className="p-3 space-y-1 flex-1 flex flex-col justify-between">
                <div>
                  <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {refItem.label}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    {refItem.note}
                  </p>
                </div>
                <div className="pt-2 flex items-center justify-between text-[10px] font-mono-num text-slate-500 dark:text-slate-400">
                  <span>{refItem.resolution}</span>
                  <span
                    className={
                      refItem.auditStatus === 'valid_reference'
                        ? 'text-emerald-700 dark:text-emerald-300 font-semibold'
                        : 'text-amber-700 dark:text-amber-300 font-semibold'
                    }
                  >
                    {refItem.auditStatus === 'valid_reference'
                      ? 'REFERENSI RESMI'
                      : refItem.auditStatus === 'minor_inconsistency'
                        ? 'CATATAN MINOR'
                        : 'VARIAN ALTERNATIF'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
