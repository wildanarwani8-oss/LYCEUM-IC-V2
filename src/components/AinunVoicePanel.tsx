import React, { useEffect, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Cpu,
  FlaskConical,
  Layers,
  Lock,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { TranslationBundle } from '../i18n/translations';
import { AinunVoiceStatusInfo, LanguageCode, VoiceOption } from '../types/studio';

interface AinunVoicePanelProps {
  t: TranslationBundle;
  projectLanguage: LanguageCode;
  voiceName: VoiceOption;
}

export const AinunVoicePanel: React.FC<AinunVoicePanelProps> = ({
  t,
  projectLanguage,
  voiceName,
}) => {
  const [status, setStatus] = useState<AinunVoiceStatusInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadStatus = async () => {
    try {
      const resp = await fetch('/api/ainun/status');
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Failed to load AINUN Voice status.');
      setStatus(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load AINUN Voice status.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStatus();
  }, []);

  useEffect(() => {
    if (!status) return;
    if (status.queueSummary.queued > 0 || status.queueSummary.processing > 0) {
      const timer = window.setInterval(loadStatus, 1800);
      return () => window.clearInterval(timer);
    }
    return undefined;
  }, [status?.queueSummary.queued, status?.queueSummary.processing]);

  const handleRunBenchmark = async () => {
    setBusy('benchmark');
    setError(null);
    try {
      const resp = await fetch('/api/ainun/benchmark', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language: projectLanguage, voiceName }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Benchmark execution failed.');
      if (data.status) setStatus(data.status);
      else await loadStatus();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Benchmark execution failed.');
    } finally {
      setBusy(null);
    }
  };

  const handleRunRegression = async () => {
    setBusy('regression');
    setError(null);
    try {
      const resp = await fetch('/api/ainun/regression-test', {
        method: 'POST',
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Regression tests failed.');
      if (data.status) setStatus(data.status);
      else await loadStatus();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Regression tests failed.');
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <Activity className="w-5 h-5 text-sky-600 dark:text-sky-400" />
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                {t.ainunHeading}
              </h2>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-sky-100 dark:bg-sky-900/50 text-sky-800 dark:text-sky-200 border border-sky-300 dark:border-sky-700">
                <ShieldCheck className="w-3.5 h-3.5" />
                {t.ainunFreeFirstBadge}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.ainunSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busy !== null}
              onClick={handleRunBenchmark}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold bg-sky-600 text-white hover:bg-sky-700 transition-colors disabled:opacity-50 whitespace-nowrap"
            >
              <Cpu className={`w-3.5 h-3.5 ${busy === 'benchmark' ? 'animate-spin' : ''}`} />
              {t.ainunRunBenchmarkBtn}
            </button>

            <button
              type="button"
              disabled={busy !== null}
              onClick={handleRunRegression}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium border border-[#c2daf0] dark:border-[#264168] bg-[#f5f9fe] dark:bg-[#142642] text-slate-800 dark:text-slate-100 hover:bg-sky-50 dark:hover:bg-[#1b3254] transition-colors disabled:opacity-50 whitespace-nowrap"
            >
              <FlaskConical className="w-3.5 h-3.5" />
              {t.ainunRunRegressionBtn}
            </button>

            <button
              type="button"
              disabled={busy !== null}
              onClick={loadStatus}
              aria-label={t.qcRunVerifyBtn}
              className="p-2 rounded-lg border border-[#c2daf0] dark:border-[#264168] text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-[#142642]"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {error && (
          <p className="text-xs text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-lg px-3 py-2">
            {error}
          </p>
        )}

        {/* TTS Provider Registry */}
        {status && (
          <div className="space-y-2.5 pt-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {t.ainunProvidersHeading}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {status.providers.map((p) => (
                <div
                  key={p.id}
                  className={`rounded-lg border p-3.5 space-y-2 ${
                    p.status === 'active_production'
                      ? 'border-sky-400 dark:border-sky-600 bg-[#f0f7ff] dark:bg-[#102442]'
                      : 'border-[#d6e6f5] dark:border-[#1f3659] bg-[#f8fbff] dark:bg-[#081121]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {p.name}
                      </div>
                      <div className="text-[11px] font-mono-num text-slate-500 dark:text-slate-400 truncate">
                        {p.modelOrEngine}
                      </div>
                    </div>
                    {p.status === 'active_production' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    ) : p.status === 'blocked_paid_policy' ? (
                      <Lock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    ) : (
                      <XCircle className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5 text-[10px] font-mono-num">
                    <span className="px-1.5 py-0.5 rounded bg-white dark:bg-[#142642] border border-[#d6e6f5] dark:border-[#264168] text-slate-700 dark:text-slate-200">
                      {p.tier.toUpperCase()}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-white dark:bg-[#142642] border border-[#d6e6f5] dark:border-[#264168] text-slate-700 dark:text-slate-200">
                      {p.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    {p.notes}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Voice Worker & Job Queue */}
      {status && (
        <section className="rounded-xl border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-sky-600 dark:text-sky-400" />
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {t.ainunQueueHeading}
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono-num text-slate-600 dark:text-slate-300">
              <span>Queued: {status.queueSummary.queued}</span>
              <span>Processing: {status.queueSummary.processing}</span>
              <span className="text-emerald-700 dark:text-emerald-300">
                Completed: {status.queueSummary.completed}
              </span>
              <span className="text-red-600 dark:text-red-400">
                Failed: {status.queueSummary.failed}
              </span>
            </div>
          </div>

          {status.recentJobs.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.ainunNoJobsYet}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#d6e6f5] dark:border-[#1f3659] text-slate-500 dark:text-slate-400">
                    <th className="py-2 pr-3 font-medium">Job</th>
                    <th className="py-2 px-3 font-medium">{t.qcColScope}</th>
                    <th className="py-2 px-3 font-medium">Provider / Voice</th>
                    <th className="py-2 px-3 font-medium">{t.qcColStatus}</th>
                    <th className="py-2 px-3 font-medium text-right">Duration / Latency</th>
                    <th className="py-2 pl-3 font-medium">{t.qcColDetail}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#eaf3fc] dark:divide-[#152847]">
                  {status.recentJobs.slice(0, 12).map((job) => (
                    <tr key={job.id}>
                      <td className="py-2.5 pr-3 font-mono-num text-slate-700 dark:text-slate-200 whitespace-nowrap">
                        {job.id.slice(0, 18)}
                      </td>
                      <td className="py-2.5 px-3 font-mono-num text-slate-600 dark:text-slate-300">
                        {job.segmentId.toUpperCase()} ({job.language})
                      </td>
                      <td className="py-2.5 px-3 font-mono-num text-slate-700 dark:text-slate-200">
                        {job.providerId} · {job.voiceName}
                      </td>
                      <td className="py-2.5 px-3 font-mono-num font-semibold">
                        <span
                          className={
                            job.status === 'completed'
                              ? 'text-emerald-700 dark:text-emerald-300'
                              : job.status === 'failed'
                                ? 'text-red-600 dark:text-red-400'
                                : 'text-sky-700 dark:text-sky-300'
                          }
                        >
                          {job.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono-num text-slate-700 dark:text-slate-200 whitespace-nowrap">
                        {job.audioDurationSec !== null ? `${job.audioDurationSec.toFixed(2)}s` : '—'}
                        {job.latencyMs !== null ? ` / ${(job.latencyMs / 1000).toFixed(2)}s` : ''}
                      </td>
                      <td className="py-2.5 pl-3 text-slate-600 dark:text-slate-300">
                        {job.error
                          ? job.error
                          : job.audioValidation?.isSpeechLike
                            ? `FFprobe OK · peak=${job.audioValidation.peakAmplitude} · stdDev=${job.audioValidation.envelopeStdDev}`
                            : 'Queued'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Voice Benchmark & Audio Regression */}
      {status && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="rounded-xl border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] p-5 space-y-4">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.ainunBenchmarksHeading}
            </h3>
            {status.benchmarkRuns.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.ainunNoBenchmarksYet}
              </p>
            ) : (
              <div className="space-y-2.5">
                {status.benchmarkRuns.slice(0, 8).map((run) => (
                  <div
                    key={run.id}
                    className="rounded-lg border border-[#d6e6f5] dark:border-[#1f3659] bg-[#f8fbff] dark:bg-[#081121] p-3 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {run.providerName}
                      </span>
                      <span
                        className={`font-mono-num font-semibold ${
                          run.status === 'PASS'
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : run.status === 'FAIL'
                              ? 'text-red-600 dark:text-red-400'
                              : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {run.status} {run.score > 0 ? `(${run.score}/100)` : ''}
                      </span>
                    </div>
                    <div className="font-mono-num text-[11px] text-slate-500 dark:text-slate-400">
                      {run.language.toUpperCase()} · {run.voiceName} · Latency: {run.latencyMs}ms · Duration: {run.durationSec.toFixed(2)}s
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300">{run.notes}</p>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-xl border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {t.ainunRegressionHeading}
              </h3>
              {status.regressionReport && (
                <span
                  className={`text-xs font-mono-num font-semibold ${
                    status.regressionReport.overallStatus === 'PASS'
                      ? 'text-emerald-700 dark:text-emerald-300'
                      : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  {status.regressionReport.overallStatus} ({status.regressionReport.passedCount}/
                  {status.regressionReport.totalCount})
                </span>
              )}
            </div>

            {!status.regressionReport ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t.ainunNoRegressionYet}
              </p>
            ) : (
              <div className="space-y-2">
                {status.regressionReport.cases.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-lg border border-[#d6e6f5] dark:border-[#1f3659] bg-[#f8fbff] dark:bg-[#081121] p-3 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {c.name}
                      </span>
                      <span
                        className={`font-mono-num font-semibold ${
                          c.passed
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {c.passed ? 'PASS' : 'FAIL'}
                      </span>
                    </div>
                    <p className="text-[11px] font-mono-num text-slate-600 dark:text-slate-300">
                      expected={c.expectedOutcome} · actual={c.actualOutcome} · {c.detail}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
