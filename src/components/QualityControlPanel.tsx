import React from 'react';
import { AlertTriangle, CheckCircle2, HelpCircle, RefreshCw, XCircle } from 'lucide-react';
import { TranslationBundle } from '../i18n/translations';
import { QcStatus, VideoProject } from '../types/studio';

interface QualityControlPanelProps {
  project: VideoProject;
  t: TranslationBundle;
  busyAction: string | null;
  onVerifyAll: () => Promise<void>;
}

const StatusDisplay: React.FC<{ status: QcStatus; label: string }> = ({ status, label }) => {
  if (status === 'PASS') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
        <CheckCircle2 className="w-4 h-4 shrink-0" />
        {label}
      </span>
    );
  }
  if (status === 'FAIL') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 dark:text-red-300">
        <XCircle className="w-4 h-4 shrink-0" />
        {label}
      </span>
    );
  }
  if (status === 'WARNING') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
        <AlertTriangle className="w-4 h-4 shrink-0" />
        {label}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
      <HelpCircle className="w-4 h-4 shrink-0" />
      {label}
    </span>
  );
};

export const QualityControlPanel: React.FC<QualityControlPanelProps> = ({
  project,
  t,
  busyAction,
  onVerifyAll,
}) => {
  const { qualityReport } = project;

  return (
    <section className="rounded-xl border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            {t.qcHeading}
          </h2>
          <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-slate-500 dark:text-slate-400">
            <span>
              {t.qcOverallLabel}:{' '}
              <StatusDisplay
                status={qualityReport.overallStatus}
                label={t.qcStatuses[qualityReport.overallStatus]}
              />
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num">
              {t.qcLastCheckedLabel}:{' '}
              {qualityReport.checkedAt
                ? new Date(qualityReport.checkedAt).toLocaleString()
                : '—'}
            </span>
          </div>
        </div>

        <button
          type="button"
          disabled={busyAction !== null}
          onClick={onVerifyAll}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-sky-600 text-white hover:bg-sky-700 transition-colors disabled:opacity-50 whitespace-nowrap"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${busyAction === 'qc' ? 'animate-spin' : ''}`} />
          {t.qcRunVerifyBtn}
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#d6e6f5] dark:border-[#1f3659] text-slate-500 dark:text-slate-400">
              <th className="py-2.5 pr-4 font-medium">{t.qcColCheck}</th>
              <th className="py-2.5 px-3 font-medium">{t.qcColScope}</th>
              <th className="py-2.5 px-3 font-medium">{t.qcColStatus}</th>
              <th className="py-2.5 px-3 font-medium">{t.qcColMeasured}</th>
              <th className="py-2.5 pl-3 font-medium">{t.qcColDetail}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eaf3fc] dark:divide-[#152847]">
            {qualityReport.checks.map((item) => (
              <tr key={item.id} className="hover:bg-[#f5f9fe] dark:hover:bg-[#142642]">
                <td className="py-3 pr-4 font-medium text-slate-900 dark:text-slate-100">
                  {t.qcCategories[item.category] ?? item.category}
                </td>
                <td className="py-3 px-3 text-slate-600 dark:text-slate-300 font-mono-num">
                  {item.scope === 'full' ? 'FULL' : item.scope.toUpperCase()}
                </td>
                <td className="py-3 px-3 whitespace-nowrap">
                  <StatusDisplay status={item.status} label={t.qcStatuses[item.status]} />
                </td>
                <td className="py-3 px-3 font-mono-num text-slate-700 dark:text-slate-200 whitespace-nowrap">
                  {item.measuredValue}
                </td>
                <td className="py-3 pl-3 text-slate-600 dark:text-slate-300">
                  {item.detail}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
