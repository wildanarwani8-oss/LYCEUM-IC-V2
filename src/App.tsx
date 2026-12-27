import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AuthGate } from './components/AuthGate';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Film,
  FolderPlus,
  Menu,
  Pencil,
  Save,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { AinunVoicePanel } from './components/AinunVoicePanel';
import { AinunDesignRiggingPanel } from './components/AinunDesignRiggingPanel';
import { AquilaEmblem } from './components/AquilaEmblem';
import { CompanyProfileView } from './components/CompanyProfileView';
import { CharacterGallery } from './components/CharacterGallery';
import { NewProjectModal } from './components/NewProjectModal';
import { QualityControlPanel } from './components/QualityControlPanel';
import { SegmentEditor } from './components/SegmentEditor';
import { SettingsView } from './components/SettingsModal';
import { MeshyFreeBridge } from './components/MeshyFreeBridge';
import { StudioCanvasHandle, StudioCanvasStage } from './components/StudioCanvasStage';
import { TimelineOverview } from './components/TimelineOverview';
import { VoiceIntelligencePanel } from './components/VoiceIntelligencePanel';
import { getTimelineSegmentDuration } from './utils/segmentTimeline';
import { TRANSLATIONS } from './i18n/translations';
import {
  LandmarkCalibration,
  LANGUAGE_META,
  LanguageCode,
  SegmentId,
  SubtitleCue,
  SystemHealth,
  VideoAspectRatio,
  VideoProject,
  VideoSegment,
} from './types/studio';

type ActiveTab = 'studio' | 'timeline' | 'qc' | 'ainun' | 'profile' | 'gallery' | 'settings' | 'meshy' | 'voice';
type SaveState = 'ready' | 'saving' | 'saved' | 'failed';

async function safeParseJsonResponse<T extends object>(
  resp: Response,
  fallbackError: string,
): Promise<T & { error?: string }> {
  const raw = await resp.text();
  let parsed: (T & { error?: unknown }) | null = null;
  if (raw.trim()) {
    try {
      parsed = JSON.parse(raw) as T & { error?: unknown };
    } catch {
      parsed = null;
    }
  }
  if (!resp.ok) {
    const serverErr =
      parsed && typeof parsed.error === 'string' && parsed.error.trim()
        ? parsed.error.trim()
        : '';
    throw new Error(serverErr || `${fallbackError} (HTTP ${resp.status})`);
  }
  if (!parsed || typeof parsed !== 'object') {
    throw new Error(`${fallbackError} (invalid JSON response, HTTP ${resp.status})`);
  }
  return parsed as T & { error?: string };
}

function rebuildClientSubtitles(
  script: string,
  durationSec: number,
  lang: LanguageCode,
): SubtitleCue[] {
  const cleaned = script.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  const maxCharsPerCue = lang === 'ja' || lang === 'ko' ? 28 : 68;
  const maxCharsPerLine = lang === 'ja' || lang === 'ko' ? 14 : 36;
  const rawSentences = cleaned
    .split(/(?<=[.!?。！？؟])\s*/u)
    .map((s) => s.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  for (const sentence of rawSentences) {
    if (sentence.length <= maxCharsPerCue) {
      chunks.push(sentence);
      continue;
    }
    if (lang === 'ja') {
      for (let i = 0; i < sentence.length; i += maxCharsPerCue) {
        chunks.push(sentence.slice(i, i + maxCharsPerCue));
      }
    } else {
      const words = sentence.split(' ');
      let current = '';
      for (const w of words) {
        if ((current + ' ' + w).trim().length > maxCharsPerCue && current) {
          chunks.push(current.trim());
          current = w;
        } else {
          current = (current + ' ' + w).trim();
        }
      }
      if (current) chunks.push(current.trim());
    }
  }

  const wrap = (txt: string) => {
    if (txt.length <= maxCharsPerLine) return txt;
    if (lang === 'ja') {
      const mid = Math.ceil(txt.length / 2);
      return `${txt.slice(0, mid)}\n${txt.slice(mid)}`;
    }
    const words = txt.split(' ');
    let l1 = '';
    let l2 = '';
    for (const w of words) {
      if ((l1 + ' ' + w).trim().length <= maxCharsPerLine || !l1) l1 = (l1 + ' ' + w).trim();
      else l2 = (l2 + ' ' + w).trim();
    }
    return l2 ? `${l1}\n${l2}` : l1;
  };

  const totalWeight = chunks.reduce((acc, c) => acc + Math.max(c.length, 4), 0);
  const safeDur = Math.max(durationSec, 1);
  const minCueSpan = Math.min(0.45, safeDur / Math.max(chunks.length * 1.25, 1));
  const rawSpans = chunks.map((chunk) =>
    Math.max(minCueSpan, safeDur * (Math.max(chunk.length, 4) / totalWeight)),
  );
  const rawTotal = rawSpans.reduce((a, b) => a + b, 0);
  const normSpans = rawSpans.map((s) => (s / rawTotal) * safeDur);

  let cursor = 0;
  return chunks.map((chunk, i) => {
    const startSec = Number(cursor.toFixed(2));
    const nextCursor = i === chunks.length - 1 ? safeDur : cursor + normSpans[i];
    const endSec = Number(Math.max(startSec + 0.05, nextCursor).toFixed(2));
    cursor = nextCursor;
    return {
      id: `cue-${i + 1}`,
      startSec,
      endSec,
      text: wrap(chunk),
    };
  });
}

function StudioApp() {
  const [uiLanguage, setUiLanguage] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem('liyceum_ui_lang') as LanguageCode | null;
    return saved && saved in LANGUAGE_META ? saved : 'id';
  });

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('liyceum_theme');
    return saved === 'dark' ? 'dark' : 'light';
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>('studio');
  const [activeSegmentId, setActiveSegmentId] = useState<SegmentId>('opening');
  const [projects, setProjects] = useState<VideoProject[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [health, setHealth] = useState<SystemHealth | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [renderProgress, setRenderProgress] = useState(0);
  const [saveState, setSaveState] = useState<SaveState>('saved');
  const [saveError, setSaveError] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ type: 'error' | 'info'; message: string } | null>(null);
  const [showNewModal, setShowNewModal] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [editingMeta, setEditingMeta] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const stageRef = useRef<StudioCanvasHandle | null>(null);
  const saveTimerRef = useRef<number | null>(null);

  const t = TRANSLATIONS[uiLanguage];
  const activeProject = projects.find((p) => p.id === activeProjectId) ?? projects[0] ?? null;

  // Apply theme & language direction on <html>
  useEffect(() => {
    localStorage.setItem('liyceum_ui_lang', uiLanguage);
    document.documentElement.lang = uiLanguage;
    document.documentElement.dir = LANGUAGE_META[uiLanguage].dir;
  }, [uiLanguage]);

  useEffect(() => {
    localStorage.setItem('liyceum_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [projResp, healthResp] = await Promise.all([
        fetch('/api/projects'),
        fetch('/api/health'),
      ]);
      if (projResp.ok) {
        const data = await safeParseJsonResponse<{ projects?: VideoProject[] }>(
          projResp,
          'Failed to load projects',
        );
        const list: VideoProject[] = data.projects ?? [];
        setProjects(list);
        setActiveProjectId((prev) =>
          prev && list.some((p) => p.id === prev) ? prev : list[0]?.id ?? null,
        );
        setSaveState('saved');
        setSaveError(null);
      }
      if (healthResp.ok) {
        setHealth(await safeParseJsonResponse<SystemHealth>(healthResp, 'Failed to load health'));
      }
    } catch (err) {
      setBanner({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to connect to studio server.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const replaceProjectInList = (updated: VideoProject) => {
    setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  const persistProjectPatch = async (project: VideoProject): Promise<boolean> => {
    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    setSaveState('saving');
    setSaveError(null);
    try {
      const resp = await fetch(`/api/projects/${project.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(project),
      });
      const data = await safeParseJsonResponse<{ project?: VideoProject }>(
        resp,
        'Failed to save project',
      );
      if (!data.project) throw new Error('Server did not return updated project.');
      replaceProjectInList(data.project);
      setSaveState('saved');
      setSaveError(null);
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to save changes.';
      setSaveState('failed');
      setSaveError(msg);
      setBanner({
        type: 'error',
        message: msg,
      });
      return false;
    }
  };

  const scheduleProjectSave = (updated: VideoProject) => {
    replaceProjectInList(updated);
    setSaveState('ready');
    setSaveError(null);
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => {
      void persistProjectPatch(updated);
    }, 550);
  };

  const handleUpdateSegment = (
    segmentId: SegmentId,
    updater: (prev: VideoSegment) => VideoSegment,
  ) => {
    if (!activeProject) return;
    const updatedSeg = updater(activeProject.segments[segmentId]);
    const updated: VideoProject = {
      ...activeProject,
      segments: {
        ...activeProject.segments,
        [segmentId]: updatedSeg,
      },
    };
    scheduleProjectSave(updated);
  };

  const handleCreateProject = async (payload: {
    title: string;
    subject: string;
    gradeLevel: string;
    aspectRatio: VideoAspectRatio;
    videoLanguage: LanguageCode;
    subtitleLanguage: LanguageCode;
    pilotPreset?: boolean;
  }) => {
    setBanner(null);
    try {
      const resp = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await safeParseJsonResponse<{ project: VideoProject }>(
        resp,
        'Failed to create project.',
      );
      setProjects((prev) => [data.project, ...prev]);
      setActiveProjectId(data.project.id);
      setActiveTab('studio');
      setActiveSegmentId('opening');
    } catch (err) {
      setBanner({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to create project.',
      });
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    if (projects.length <= 1) return;
    const resp = await fetch(`/api/projects/${projectId}`, { method: 'DELETE' });
    if (resp.ok) {
      const remaining = projects.filter((p) => p.id !== projectId);
      setProjects(remaining);
      if (activeProjectId === projectId) {
        setActiveProjectId(remaining[0]?.id ?? null);
      }
    }
    setDeleteConfirmId(null);
  };

  const handleGenerateTts = async (segmentId: SegmentId) => {
    if (!activeProject) return;
    setBanner(null);
    // Do not generate audio from stale server-side script/voice settings.
    if (!(await persistProjectPatch(activeProject))) return;
    setBusyAction(`tts:${segmentId}`);
    try {
      const resp = await fetch(`/api/projects/${activeProject.id}/segments/${segmentId}/tts`, {
        method: 'POST',
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'TTS generation failed.');
      replaceProjectInList(data.project);
    } catch (err) {
      setBanner({
        type: 'error',
        message: err instanceof Error ? err.message : 'TTS generation failed.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleUploadAudio = async (
    segmentId: SegmentId,
    dataUrl: string,
    source: 'uploaded' | 'recorded',
  ) => {
    if (!activeProject) return;
    setBanner(null);
    setBusyAction(`audio:${segmentId}`);
    try {
      const resp = await fetch(`/api/projects/${activeProject.id}/segments/${segmentId}/audio`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dataUrl, source }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Audio upload failed.');
      replaceProjectInList(data.project);
    } catch (err) {
      setBanner({
        type: 'error',
        message: err instanceof Error ? err.message : 'Audio upload failed.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleAdjustPace = async (segmentId: SegmentId, paceRate: number) => {
    if (!activeProject) return;
    setBanner(null);
    setBusyAction(`pace:${segmentId}`);
    try {
      const resp = await fetch(`/api/projects/${activeProject.id}/segments/${segmentId}/pace`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paceRate }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Failed to adjust pacing.');
      replaceProjectInList(data.project);
    } catch (err) {
      setBanner({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to adjust pacing.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleAssistScript = async (segmentId: SegmentId) => {
    if (!activeProject) return;
    setBanner(null);
    setBusyAction(`assist:${segmentId}`);
    try {
      const resp = await fetch(
        `/api/projects/${activeProject.id}/segments/${segmentId}/script-assist`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            instruction: 'Refine into clear, structured educational speech for Pak Guru Aidan.',
          }),
        },
      );
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Script assist failed.');
      replaceProjectInList(data.project);
    } catch (err) {
      setBanner({
        type: 'error',
        message: err instanceof Error ? err.message : 'Script assist failed.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleRenderSegment = async (segmentId: SegmentId) => {
    if (!activeProject) return;
    setBanner(null);
    // Do not render frames against a project snapshot the server failed to save.
    if (!(await persistProjectPatch(activeProject))) return;
    setBusyAction(`render:${segmentId}`);
    setRenderProgress(5);

    try {
      let frameBatch: { batchId: string; fps: number } | null = null;
      if (stageRef.current) {
        frameBatch = await stageRef.current.exportSegmentFrames(segmentId, (pct) =>
          setRenderProgress(pct),
        );
      }
      setRenderProgress(78);

      const resp = await fetch(`/api/projects/${activeProject.id}/segments/${segmentId}/render`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          frameBatch ? { batchId: frameBatch.batchId, fps: frameBatch.fps } : {},
        ),
      });
      const data = await resp.json();
      if (data.project) replaceProjectInList(data.project);
      if (!resp.ok) throw new Error(data.error || 'Segment rendering failed.');
      setRenderProgress(100);
    } catch (err) {
      setBanner({
        type: 'error',
        message: err instanceof Error ? err.message : 'Segment rendering failed.',
      });
    } finally {
      setBusyAction(null);
      setTimeout(() => setRenderProgress(0), 500);
    }
  };

  const handleRenderAllSegments = async () => {
    if (!activeProject) return;
    const projectId = activeProject.id;
    const segmentOrder: SegmentId[] = ['opening', 'main', 'closing'];
    const missingAudio = segmentOrder.filter((segmentId) => !activeProject.segments[segmentId].audioUrl);
    if (missingAudio.length > 0) {
      setBanner({
        type: 'error',
        message: `Audio narasi belum tersedia untuk: ${missingAudio.join(', ')}. Lengkapi audio ketiga segmen sebelum render antrean.`,
      });
      return;
    }
    setBanner(null);
    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    setBusyAction('render:all');
    setRenderProgress(0);

    const failures: string[] = [];
    try {
      if (!stageRef.current) {
        setActiveTab('studio');
        for (let attempt = 0; attempt < 20 && !stageRef.current; attempt += 1) {
          await new Promise<void>((resolve) => window.setTimeout(resolve, 50));
        }
      }
      if (!stageRef.current) {
        throw new Error('Studio canvas belum siap. Buka tab Studio Video lalu coba lagi.');
      }

      setSaveState('saving');
      setSaveError(null);
      const saveResp = await fetch(`/api/projects/${projectId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(activeProject),
      });
      const saveData = await safeParseJsonResponse<{ project?: VideoProject }>(
        saveResp,
        'Failed to save project before rendering',
      );
      if (saveData.project) replaceProjectInList(saveData.project);
      setSaveState('saved');

      for (const [index, segmentId] of segmentOrder.entries()) {
        try {
          let frameBatch: { batchId: string; fps: number } | null = null;
          if (stageRef.current) {
            frameBatch = await stageRef.current.exportSegmentFrames(segmentId, (pct) => {
              setRenderProgress(Math.round(((index + pct / 100) / segmentOrder.length) * 100));
            });
          }

          const resp = await fetch(`/api/projects/${projectId}/segments/${segmentId}/render`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(frameBatch ? { batchId: frameBatch.batchId, fps: frameBatch.fps } : {}),
          });
          const data = await resp.json();
          if (data.project) replaceProjectInList(data.project);
          if (!resp.ok) throw new Error(data.error || 'Segment rendering failed.');
        } catch (error) {
          failures.push(
            `${segmentId}: ${error instanceof Error ? error.message : 'Unknown render error.'}`,
          );
        } finally {
          setRenderProgress(Math.round(((index + 1) / segmentOrder.length) * 100));
        }
      }

      if (failures.length > 0) {
        setBanner({
          type: 'error',
          message: `Render antrean selesai, tetapi ${failures.length} segmen gagal: ${failures.join(' | ')}`,
        });
      } else {
        setBanner({
          type: 'info',
          message: 'Opening, Materi Utama, dan Closing berhasil dirender. Kamu dapat melanjutkan ke Render Full Video.',
        });
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Render queue failed.';
      if (msg.toLowerCase().includes('save')) {
        setSaveState('failed');
        setSaveError(msg);
      }
      setBanner({
        type: 'error',
        message: msg,
      });
    } finally {
      setBusyAction(null);
      window.setTimeout(() => setRenderProgress(0), 900);
    }
  };

  const handleRenderFullVideo = async () => {
    if (!activeProject) return;
    setBanner(null);
    setBusyAction('render:full');
    try {
      const resp = await fetch(`/api/projects/${activeProject.id}/render-full`, {
        method: 'POST',
      });
      const data = await resp.json();
      if (data.project) replaceProjectInList(data.project);
      if (!resp.ok) throw new Error(data.error || 'Full video assembly failed.');
    } catch (err) {
      setBanner({
        type: 'error',
        message: err instanceof Error ? err.message : 'Full video assembly failed.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleVerifyAll = async () => {
    if (!activeProject) return;
    setBanner(null);
    setBusyAction('qc');
    try {
      const resp = await fetch(`/api/projects/${activeProject.id}/qc/verify`, {
        method: 'POST',
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Verification failed.');
      replaceProjectInList(data.project);
    } catch (err) {
      setBanner({
        type: 'error',
        message: err instanceof Error ? err.message : 'Verification failed.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleAutoSyncSubtitles = (segmentId: SegmentId) => {
    if (!activeProject) return;
    const seg = activeProject.segments[segmentId];
    const dur = Math.max(seg.targetDurationSec, seg.actualAudioDurationSec ?? 0);
    handleUpdateSegment(segmentId, (prev) => ({
      ...prev,
      subtitles: rebuildClientSubtitles(prev.script, dur, activeProject.subtitleLanguage),
    }));
  };

  const handleUpdatePortrait = async (dataUrl: string | null, reset = false) => {
    if (!activeProject) return;
    setBanner(null);
    try {
      const resp = await fetch(`/api/projects/${activeProject.id}/reference-image`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reset ? { resetToOfficial: true } : { dataUrl }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Failed to update portrait.');
      replaceProjectInList(data.project);
    } catch (err) {
      setBanner({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to update portrait.',
      });
    }
  };

  const handleGenerateTurnTts = async (segmentId: SegmentId, turnId: string) => {
    if (!activeProject) return;
    setBanner(null);
    if (!(await persistProjectPatch(activeProject))) return;
    setBusyAction(`trio-tts:${segmentId}:${turnId}`);
    try {
      const resp = await fetch(
        `/api/projects/${activeProject.id}/segments/${segmentId}/trio/turns/${encodeURIComponent(turnId)}/tts`,
        { method: 'POST' },
      );
      const data = await safeParseJsonResponse<{ project?: VideoProject }>(
        resp,
        'Trio turn TTS generation failed',
      );
      if (data.project) replaceProjectInList(data.project);
    } catch (err) {
      setBanner({
        type: 'error',
        message: err instanceof Error ? err.message : 'Trio turn TTS generation failed.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleUploadTurnAudio = async (
    segmentId: SegmentId,
    turnId: string,
    dataUrl: string,
  ) => {
    if (!activeProject) return;
    setBanner(null);
    if (!(await persistProjectPatch(activeProject))) return;
    setBusyAction(`trio-upload:${segmentId}:${turnId}`);
    try {
      const resp = await fetch(
        `/api/projects/${activeProject.id}/segments/${segmentId}/trio/turns/${encodeURIComponent(turnId)}/audio`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ dataUrl }),
        },
      );
      const data = await safeParseJsonResponse<{ project?: VideoProject }>(
        resp,
        'Trio turn audio upload failed',
      );
      if (data.project) replaceProjectInList(data.project);
    } catch (err) {
      setBanner({
        type: 'error',
        message: err instanceof Error ? err.message : 'Trio turn audio upload failed.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleAssembleTrioAudio = async (segmentId: SegmentId) => {
    if (!activeProject) return;
    setBanner(null);
    if (!(await persistProjectPatch(activeProject))) return;
    setBusyAction(`trio-assemble:${segmentId}`);
    try {
      const resp = await fetch(
        `/api/projects/${activeProject.id}/segments/${segmentId}/trio/assemble-audio`,
        { method: 'POST' },
      );
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Failed to assemble Trio audio.');
      replaceProjectInList(data.project);
    } catch (err) {
      setBanner({
        type: 'error',
        message: err instanceof Error ? err.message : 'Failed to assemble Trio audio.',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const languages = Object.values(LANGUAGE_META);

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f9fe] dark:bg-[#071121] text-[#0f1e36] dark:text-[#eef5fc]">
      {/* Responsive Imperial Header — keeps clearance for AuthGate session badge */}
      <header className="sticky top-0 z-30 h-16 border-b border-[#d6e6f5] dark:border-[#1f3659] bg-white/95 dark:bg-[#0b172a]/95 backdrop-blur pl-4 pr-40 sm:pr-48 lg:pl-6 flex items-center justify-between gap-4 xl:gap-8">
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen((v) => !v)}
            aria-label="Menu"
            className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-[#142642]"
          >
            <Menu className="w-5 h-5" />
          </button>
          <a
            href="#studio"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('studio');
            }}
            className="flex items-center gap-2.5 text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0"
          >
            <span className="p-0.5 rounded-lg border border-[#c8a24b]/45 bg-[#0b172a]">
              <AquilaEmblem size={30} />
            </span>
            <span>LYCEUM | IX</span>
          </a>
        </div>

        <nav className="hidden md:flex items-center gap-3.5 xl:gap-5 text-xs xl:text-sm font-medium text-slate-600 dark:text-slate-300 min-w-0 overflow-x-auto no-scrollbar">
          {(
            [
              { id: 'studio', label: t.navStudio },
              { id: 'timeline', label: t.navTimeline },
              { id: 'qc', label: t.navQc },
              { id: 'ainun', label: t.navAinun },
              { id: 'profile', label: t.navProfile },
              { id: 'gallery', label: 'Characters' },
              { id: 'settings', label: t.navSettings },
              { id: 'voice', label: 'Voice Lab' },
              { id: 'meshy', label: 'Meshy 3D' },
            ] as { id: ActiveTab; label: string }[]
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                activeTab === item.id
                  ? 'border-sky-600 dark:border-[#d4af37] text-sky-700 dark:text-sky-300 font-semibold'
                  : 'border-transparent hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => setShowNewModal(true)}
            className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg text-xs font-semibold bg-sky-600 text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0"
          >
            <FolderPlus className="w-4 h-4" />
            <span className="hidden sm:inline">{t.newProject}</span>
          </button>
        </div>
      </header>

      {/* Mobile Nav Strip */}
      <div className="md:hidden flex items-center gap-2 overflow-x-auto px-4 py-2 border-b border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0b172a]">
        {(
          [
            { id: 'studio', label: t.navStudio },
            { id: 'timeline', label: t.navTimeline },
            { id: 'qc', label: t.navQc },
            { id: 'ainun', label: t.navAinun },
            { id: 'profile', label: t.navProfile },
            { id: 'gallery', label: 'Characters' },
            { id: 'settings', label: t.navSettings },
            { id: 'voice', label: 'Voice Lab' },
            { id: 'meshy', label: 'Meshy 3D' },
          ] as { id: ActiveTab; label: string }[]
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveTab(item.id)}
            className={`px-3 py-2 rounded-md text-xs font-medium whitespace-nowrap shrink-0 ${
              activeTab === item.id
                ? 'bg-sky-600 text-white'
                : 'text-slate-600 dark:text-slate-300 bg-[#f5f9fe] dark:bg-[#142642]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Main Workspace Split */}
      <div className="flex-1 flex relative">
        {/* Sidebar: Projects & Independent Video Language Controls */}
        <aside
          className={`${
            mobileSidebarOpen ? 'fixed inset-y-0 left-0 z-40 block' : 'hidden'
          } lg:block lg:static w-72 shrink-0 border-r border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] p-4 space-y-6 overflow-y-auto`}
        >
          <div className="flex items-center justify-between lg:hidden">
            <span className="text-sm font-semibold">{t.projectsHeading}</span>
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              className="p-1 rounded hover:bg-slate-100 dark:hover:bg-[#142642]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="rounded-xl border border-[#c8a24b]/40 dark:border-[#c8a24b]/35 bg-[#0b172a] p-3.5 flex items-center gap-3 text-white">
            <AquilaEmblem size={48} />
            <div className="min-w-0">
              <div className="text-sm font-bold tracking-wide text-white truncate">
                LYCEUM | IX
              </div>
              <div className="text-[11px] text-[#e5c97b] font-medium truncate">
                AINUN CORE · FABER LUDENS
              </div>
              <div className="text-[11px] text-sky-200/80 truncate mt-0.5">
                {t.studioSubtitle}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              {t.projectsHeading}
            </h2>
            <div className="space-y-1.5">
              {projects.map((p) => {
                const isSelected = p.id === activeProject?.id;
                return (
                  <div
                    key={p.id}
                    className={`group flex items-center justify-between gap-2 rounded-lg border px-3 py-2.5 cursor-pointer transition-colors ${
                      isSelected
                        ? 'border-sky-500 bg-[#eaf3fc] dark:bg-[#142642] text-slate-900 dark:text-white'
                        : 'border-transparent hover:bg-[#f5f9fe] dark:hover:bg-[#102038] text-slate-700 dark:text-slate-300'
                    }`}
                    onClick={() => {
                      setActiveProjectId(p.id);
                      setMobileSidebarOpen(false);
                    }}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{p.title}</div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {LANGUAGE_META[p.videoLanguage].nativeName} · {p.qualityReport.overallStatus}
                      </div>
                    </div>
                    {projects.length > 1 && (
                      <button
                        type="button"
                        aria-label={t.deleteProject}
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteConfirmId(p.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-600 transition-opacity"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {activeProject && (
            <>
              <div className="border-t border-[#eaf3fc] dark:border-[#1c3254] pt-4 space-y-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                    {t.aspectRatioLabel}
                  </label>
                  <select
                    value={activeProject.aspectRatio ?? '16:9'}
                    onChange={(e) => {
                      const ratio = e.target.value as VideoAspectRatio;
                      scheduleProjectSave({
                        ...activeProject,
                        aspectRatio: ratio,
                      });
                    }}
                    className="w-full rounded-lg border border-[#c2daf0] dark:border-[#264168] bg-[#f5f9fe] dark:bg-[#081121] px-2.5 py-2 text-xs text-slate-900 dark:text-slate-100"
                  >
                    <option value="9:16">{t.aspectRatioOptions['9:16']}</option>
                    <option value="16:9">{t.aspectRatioOptions['16:9']}</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                    {t.videoLanguageLabel}
                  </label>
                  <select
                    value={activeProject.videoLanguage}
                    onChange={(e) => {
                      const lang = e.target.value as LanguageCode;
                      scheduleProjectSave({
                        ...activeProject,
                        videoLanguage: lang,
                      });
                    }}
                    className="w-full rounded-lg border border-[#c2daf0] dark:border-[#264168] bg-[#f5f9fe] dark:bg-[#081121] px-2.5 py-2 text-xs text-slate-900 dark:text-slate-100"
                  >
                    {languages.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.nativeName}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                    {t.subtitleLanguageLabel}
                  </label>
                  <select
                    value={activeProject.subtitleLanguage}
                    onChange={(e) => {
                      const lang = e.target.value as LanguageCode;
                      const resync = (seg: VideoSegment): VideoSegment => ({
                        ...seg,
                        subtitles: rebuildClientSubtitles(
                          seg.script,
                          Math.max(seg.targetDurationSec, seg.actualAudioDurationSec ?? 0),
                          lang,
                        ),
                      });
                      scheduleProjectSave({
                        ...activeProject,
                        subtitleLanguage: lang,
                        segments: {
                          opening: resync(activeProject.segments.opening),
                          main: resync(activeProject.segments.main),
                          closing: resync(activeProject.segments.closing),
                        },
                      });
                    }}
                    className="w-full rounded-lg border border-[#c2daf0] dark:border-[#264168] bg-[#f5f9fe] dark:bg-[#081121] px-2.5 py-2 text-xs text-slate-900 dark:text-slate-100"
                  >
                    {languages.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.nativeName}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  disabled={saveState === 'saving'}
                  onClick={() => void persistProjectPatch(activeProject)}
                  className={`w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors disabled:opacity-60 ${
                    saveState === 'failed'
                      ? 'border-red-400 dark:border-red-700 bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-950/60'
                      : saveState === 'ready'
                        ? 'border-amber-400 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-200 hover:bg-amber-100'
                        : 'border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#142642] text-slate-800 dark:text-slate-100 hover:bg-sky-50 dark:hover:bg-[#1b3254]'
                  }`}
                >
                  {saveState === 'saved' ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  ) : saveState === 'failed' ? (
                    <AlertTriangle className="w-3.5 h-3.5 text-red-600 dark:text-red-400 shrink-0" />
                  ) : (
                    <Save className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                  )}
                  <span className="whitespace-nowrap">{t.saveStates[saveState]}</span>
                </button>
              </div>

              <div className="border-t border-[#eaf3fc] dark:border-[#1c3254] pt-4 space-y-2 text-xs">
                <div className="font-semibold text-slate-500 dark:text-slate-400">
                  {t.totalProjectDurationLabel}
                </div>
                <div className="flex items-center justify-between text-slate-700 dark:text-slate-200 font-mono-num">
                  <span>Opening / Materi / Closing</span>
                  <span className="font-semibold">
                    {(
                      getTimelineSegmentDuration(activeProject.segments.opening) +
                      getTimelineSegmentDuration(activeProject.segments.main) +
                      getTimelineSegmentDuration(activeProject.segments.closing)
                    ).toFixed(0)}s
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('timeline');
                    setMobileSidebarOpen(false);
                  }}
                  className="w-full text-left text-xs font-medium text-sky-700 dark:text-sky-300 hover:underline pt-1"
                >
                  {t.trailerWorkspaceTitle} →
                </button>
              </div>
            </>
          )}
        </aside>

        {/* Main Viewport */}
        <main className="flex-1 min-w-0 p-4 lg:p-6 space-y-6 max-w-6xl mx-auto w-full">
          {banner && (
            <div
              className={`rounded-xl border px-4 py-3 flex items-start justify-between gap-3 text-xs ${
                banner.type === 'error'
                  ? 'border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/50 text-red-800 dark:text-red-200'
                  : 'border-sky-300 dark:border-sky-800 bg-sky-50 dark:bg-sky-950/50 text-sky-900 dark:text-sky-100'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{banner.message}</span>
              </div>
              <button
                type="button"
                onClick={() => setBanner(null)}
                aria-label={t.closeBtn}
                className="p-0.5 hover:opacity-75"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {loading ? (
            <div className="rounded-xl border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] p-12 text-center text-sm text-slate-500">
              {t.loadingStudioLabel}
            </div>
          ) : (
            <>
              {activeTab === 'studio' && activeProject && (() => {
                const activeSeg = activeProject.segments[activeSegmentId];
                const renderStatusLabel =
                  busyAction === `render:${activeSegmentId}` || busyAction === 'render:all'
                    ? t.encodingStatuses.rendering
                    : activeSeg.render.encodingStatus === 'failed'
                      ? t.encodingStatuses.failed
                      : activeSeg.render.stale
                        ? t.encodingStatuses.stale
                        : activeSeg.render.verified
                          ? t.encodingStatuses.verified
                          : t.encodingStatuses.not_rendered;
                const renderTone =
                  activeSeg.render.encodingStatus === 'failed'
                    ? 'text-red-700 dark:text-red-300'
                    : activeSeg.render.stale
                      ? 'text-amber-700 dark:text-amber-300'
                      : activeSeg.render.verified
                        ? 'text-emerald-700 dark:text-emerald-300'
                        : 'text-slate-600 dark:text-slate-300';
                const actualDurationDisplay =
                  activeSeg.render.verified &&
                  !activeSeg.render.stale &&
                  activeSeg.render.actualRenderedDurationSec !== null
                    ? `${activeSeg.render.actualRenderedDurationSec.toFixed(2)}s`
                    : activeSeg.actualAudioDurationSec !== null
                      ? `${activeSeg.actualAudioDurationSec.toFixed(2)}s (audio)`
                      : '—';

                return (
                <div className="space-y-5">
                  {/* Classroom Workspace Header & Single Scene Selector */}
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      {editingMeta ? (
                        <div className="rounded-xl border border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#0d1b31] p-3 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <input
                            type="text"
                            aria-label={t.projectTitleLabel}
                            value={activeProject.title}
                            onChange={(e) =>
                              scheduleProjectSave({ ...activeProject, title: e.target.value })
                            }
                            className="rounded-lg border border-[#c2daf0] dark:border-[#264168] bg-[#f5f9fe] dark:bg-[#081121] px-2.5 py-1.5 text-xs font-semibold text-slate-900 dark:text-white"
                          />
                          <input
                            type="text"
                            aria-label={t.subjectLabel}
                            value={activeProject.subject}
                            onChange={(e) =>
                              scheduleProjectSave({ ...activeProject, subject: e.target.value })
                            }
                            className="rounded-lg border border-[#c2daf0] dark:border-[#264168] bg-[#f5f9fe] dark:bg-[#081121] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
                          />
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              aria-label={t.gradeLevelLabel}
                              value={activeProject.gradeLevel}
                              onChange={(e) =>
                                scheduleProjectSave({ ...activeProject, gradeLevel: e.target.value })
                              }
                              className="w-full rounded-lg border border-[#c2daf0] dark:border-[#264168] bg-[#f5f9fe] dark:bg-[#081121] px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
                            />
                            <button
                              type="button"
                              disabled={saveState === 'saving'}
                              onClick={async () => {
                                const ok = await persistProjectPatch(activeProject);
                                if (ok) setEditingMeta(false);
                              }}
                              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-sky-600 text-white hover:bg-sky-700 whitespace-nowrap disabled:opacity-50"
                            >
                              {saveState === 'saving' ? t.savingLabel : t.saveChangesBtn}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-start gap-2">
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-sky-700 dark:text-sky-300 tracking-wide">
                              {t.classroomWorkspaceTitle} · LYCEUM | IX
                            </div>
                            <h1 className="text-xl font-semibold text-slate-900 dark:text-white truncate mt-0.5">
                              {activeProject.title}
                            </h1>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                              {activeProject.subject} · {activeProject.gradeLevel} · {activeProject.aspectRatio ?? '16:9'}
                            </p>
                          </div>
                          <button
                            type="button"
                            aria-label={t.editProjectMetaBtn}
                            onClick={() => setEditingMeta(true)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-sky-600 hover:bg-sky-50 dark:hover:bg-[#142642] transition-colors shrink-0 mt-4"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Single Authoritative Opening / Materi Utama / Closing Selector */}
                    <div
                      role="tablist"
                      aria-label={t.classroomWorkspaceTitle}
                      className="flex flex-wrap sm:flex-nowrap items-center gap-1 p-1 rounded-lg bg-[#eaf3fc] dark:bg-[#0d1b31] border border-[#d6e6f5] dark:border-[#1f3659] shrink-0"
                    >
                      {(['opening', 'main', 'closing'] as SegmentId[]).map((segId) => (
                        <button
                          key={segId}
                          type="button"
                          role="tab"
                          aria-selected={activeSegmentId === segId}
                          onClick={() => setActiveSegmentId(segId)}
                          className={`px-3 py-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                            activeSegmentId === segId
                              ? 'bg-white dark:bg-[#1b3254] text-sky-700 dark:text-sky-300 shadow-xs font-semibold border border-[#c8a24b]/40'
                              : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          {t.segmentNames[segId]}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Classroom Scene Telemetry & 4-State Save Bar */}
                  <section className="rounded-xl border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] px-4 py-3">
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
                      <div className="min-w-0">
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {t.encodingStatusLabel}
                        </div>
                        <div className={`font-semibold truncate mt-0.5 flex items-center gap-1.5 ${renderTone}`}>
                          <Film className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{renderStatusLabel}</span>
                        </div>
                      </div>

                      <div className="min-w-0">
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          Audio
                        </div>
                        <div
                          className={`font-semibold truncate mt-0.5 flex items-center gap-1.5 ${
                            activeSeg.audioUrl
                              ? 'text-emerald-700 dark:text-emerald-300'
                              : 'text-amber-700 dark:text-amber-300'
                          }`}
                        >
                          <Volume2 className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate font-mono-num">
                            {activeSeg.audioUrl
                              ? `${t.audioAvailableShort} · ${(activeSeg.actualAudioDurationSec ?? 0).toFixed(1)}s`
                              : t.audioMissingShort}
                          </span>
                        </div>
                      </div>

                      <div className="min-w-0">
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {t.subtitleCuesLabel}
                        </div>
                        <div className="font-semibold text-slate-900 dark:text-slate-100 font-mono-num mt-0.5">
                          {activeSeg.subtitles.length} cues
                        </div>
                      </div>

                      <div className="min-w-0">
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {t.targetDurationLabel}
                        </div>
                        <div className="font-semibold text-slate-900 dark:text-slate-100 font-mono-num mt-0.5 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                          <span>{activeSeg.targetDurationSec.toFixed(1)}s</span>
                        </div>
                      </div>

                      <div className="min-w-0">
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {t.actualRenderedLabel}
                        </div>
                        <div className="font-semibold text-slate-900 dark:text-slate-100 font-mono-num mt-0.5 truncate">
                          {actualDurationDisplay}
                        </div>
                      </div>

                      <div className="min-w-0">
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {t.saveStatusLabel}
                        </div>
                        <div className="mt-0.5 flex items-center gap-1.5">
                          {saveState === 'saved' ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          ) : saveState === 'failed' ? (
                            <AlertTriangle className="w-3.5 h-3.5 text-red-600 dark:text-red-400 shrink-0" />
                          ) : (
                            <Save className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
                          )}
                          <span
                            className={`font-semibold whitespace-nowrap ${
                              saveState === 'failed'
                                ? 'text-red-700 dark:text-red-300'
                                : saveState === 'ready'
                                  ? 'text-amber-700 dark:text-amber-300'
                                  : saveState === 'saving'
                                    ? 'text-sky-700 dark:text-sky-300'
                                    : 'text-emerald-700 dark:text-emerald-300'
                            }`}
                          >
                            {t.saveStates[saveState]}
                          </span>
                          {(saveState === 'ready' || saveState === 'failed') && (
                            <button
                              type="button"
                              onClick={() => void persistProjectPatch(activeProject)}
                              className="ml-1 text-[11px] font-semibold text-sky-700 dark:text-sky-300 underline hover:opacity-80 whitespace-nowrap"
                            >
                              {t.saveChangesBtn}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {saveState === 'failed' && saveError && (
                      <p role="alert" className="mt-2.5 pt-2.5 border-t border-red-200 dark:border-red-900/60 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>Save failed: {saveError}</span>
                      </p>
                    )}
                  </section>

                  {/* Interactive 16:9 Stage Preview */}
                  <StudioCanvasStage
                    ref={stageRef}
                    project={activeProject}
                    activeSegmentId={activeSegmentId}
                    t={t}
                    onActivePreviewSegmentChange={setActiveSegmentId}
                  />

                  {/* Active Segment Production Controls */}
                  <SegmentEditor
                    project={activeProject}
                    segment={activeProject.segments[activeSegmentId]}
                    t={t}
                    busyAction={busyAction}
                    renderProgress={renderProgress}
                    onUpdateSegment={handleUpdateSegment}
                    onGenerateTts={handleGenerateTts}
                    onUploadAudio={handleUploadAudio}
                    onAdjustPace={handleAdjustPace}
                    onAssistScript={handleAssistScript}
                    onRenderSegment={handleRenderSegment}
                    onAutoSyncSubtitles={handleAutoSyncSubtitles}
                    onGenerateTurnTts={handleGenerateTurnTts}
                    onUploadTurnAudio={handleUploadTurnAudio}
                    onAssembleTrioAudio={handleAssembleTrioAudio}
                  />
                </div>
                );
              })()}

              {activeTab === 'timeline' && activeProject && (
                <TimelineOverview
                  project={activeProject}
                  t={t}
                  busyAction={busyAction}
                  renderProgress={renderProgress}
                  onSelectSegment={(segId) => {
                    setActiveSegmentId(segId);
                    setActiveTab('studio');
                  }}
                  onRenderFullVideo={handleRenderFullVideo}
                  onApplyTotalProductionDuration={(totalSec) => {
                    const opDur = activeProject.segments.opening.targetDurationSec;
                    const clDur = activeProject.segments.closing.targetDurationSec;
                    const newMainDur = Math.max(10, Math.round(totalSec - opDur - clDur));
                    handleUpdateSegment('main', (prev) => ({
                      ...prev,
                      targetDurationSec: newMainDur,
                    }));
                  }}
                  onRenderAllSegments={handleRenderAllSegments}
                />
              )}

              {activeTab === 'qc' && activeProject && (
                <QualityControlPanel
                  project={activeProject}
                  t={t}
                  busyAction={busyAction}
                  onVerifyAll={handleVerifyAll}
                />
              )}

              {activeTab === 'ainun' && (
                <div className="space-y-6">
                  <AinunVoicePanel
                    t={t}
                    projectLanguage={activeProject?.videoLanguage ?? uiLanguage}
                    voiceName={activeProject?.segments[activeSegmentId].voiceName ?? 'Charon'}
                  />
                  <AinunDesignRiggingPanel />
                </div>
              )}

              {activeTab === 'gallery' && <CharacterGallery />}

              {activeTab === 'profile' && (
                <CompanyProfileView
                  project={activeProject}
                  t={t}
                  onUpdatePortrait={handleUpdatePortrait}
                  onUpdateCalibration={(cal: LandmarkCalibration) => {
                    if (!activeProject) return;
                    scheduleProjectSave({
                      ...activeProject,
                      landmarkCalibration: cal,
                    });
                  }}
                />
              )}

              {activeTab === 'voice' && <VoiceIntelligencePanel />}

              {activeTab === 'settings' && (
                <SettingsView
                  uiLanguage={uiLanguage}
                  theme={theme}
                  health={health}
                  t={t}
                  onChangeUiLanguage={setUiLanguage}
                  onChangeTheme={setTheme}
                />
              )}

              {activeTab === 'meshy' && <MeshyFreeBridge />}
            </>
          )}
        </main>
      </div>

      {showNewModal && (
        <NewProjectModal
          t={t}
          defaultVideoLanguage={uiLanguage}
          onClose={() => setShowNewModal(false)}
          onCreate={handleCreateProject}
        />
      )}

      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-md rounded-xl border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] p-6 space-y-4 shadow-xl">
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t.deleteProject}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {t.confirmDeleteProject}
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmId(null)}
                className="px-4 py-2 rounded-lg text-xs font-medium border border-[#c2daf0] dark:border-[#264168] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#142642]"
              >
                {t.cancelBtn}
              </button>
              <button
                type="button"
                onClick={() => handleDeleteProject(deleteConfirmId)}
                className="px-4 py-2 rounded-lg text-xs font-semibold bg-red-600 text-white hover:bg-red-700 transition-colors"
              >
                {t.confirmBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


export default function App() {
  return (
    <AuthGate>
      <StudioApp />
    </AuthGate>
  );
}
