import 'dotenv/config';
import { execFile } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { promisify } from 'node:util';
import { pathToFileURL } from 'node:url';
import express from 'express';
import {
  allowAuthAttempt,
  canAccessProject,
  assignUnownedProjectsToUser,
  authenticateCredentials,
  authenticateRequest,
  authenticateProxyHeaders,
  clearAuthAttempts,
  clearSessionCookie,
  createSession,
  createUser,
  getProjectOwnerId,
  getRequestAuthUser,
  isSameOriginRequest,
  localAuthEnabled,
  localCredentialAuthEnabled,
  localAuthMiddleware,
  verifyProxyBodyDigest,
  LocalAuthError,
  registrationAllowed,
  removeProjectOwner,
  requireProjectAccess,
  requireLocalRole,
  revokeSessionToken,
  sessionTokenFromRequest,
  setProjectOwner,
  setSessionCookie,
} from './server/localAuth.ts';
import { googleDriveRouter } from './server/googleDrive.ts';
import { AINUN_BROWSER_FALLBACK, AINUN_VOICE_POLICY, AINUN_VOICE_PROVIDERS, getAinunVoiceCandidates } from './src/ai/ainunVoiceRegistry.ts';
import { createServer as createViteServer } from 'vite';
import {
  LanguageCode,
  MASTER_BLUEPRINTS,
  OFFICIAL_ASSETS,
  SegmentId,
  SubtitleCue,
  VideoProject,
} from './src/types/studio.ts';
import { buildDefaultTrioScene } from './src/types/trio.ts';
import {
  assistScriptWithGemini,
  computeScriptAudioHash,
  extractWavAnalysis,
  generateGeminiTtsNarration,
  normalizeAudioToWav,
} from './server/audioEngine.ts';
import {
  ASSETS_DIR,
  STORAGE_ROOT,
  buildAutoSubtitles,
  buildInitialProject,
  computeFileHash,
  deleteProject,
  ensureStorageDirs,
  getProject,
  listProjects,
  resolvePublicAssetFile,
  resolveSafeProjectDir,
  resolveSafeSubpath,
  saveProject,
} from './server/storage.ts';
import {
  hasSegmentRenderInputsChanged,
  invalidateFullRenderAfterSegmentFailure,
  promoteFilesWithRollback,
  renderFullProjectVideo,
  renderSegmentVideos,
  runQualityControl,
} from './server/videoEngine.ts';
import { recoverStaleProcessingJobs } from './server/ainunVoice/jobQueue.ts';
import { runAudioRegressionTests, runLiveVoiceBenchmark } from './server/ainunVoice/voiceBenchmark.ts';
import {
  dispatchVoiceJob,
  getAinunVoiceStatus,
  getVoiceJob,
  synthesizeSegmentAndWait,
} from './server/ainunVoice/voiceOrchestrator.ts';
import { TtsProviderId } from './server/ainunVoice/types.ts';
import { assertProviderCallable } from './server/ainunVoice/providerRegistry.ts';
import { getDesignRegistry, routeDesignTask } from './server/ainunDesign/registry.ts';
import { getLocalDesignBridgeStatus } from './server/ainunDesign/localBridge.ts';
import { assertAinunTtsDispatchAllowed } from './server/ainunTtsDispatch.ts';
import { VOICE_PROVIDERS } from './server/voiceProviders.ts';
import { provisionVoiceNode, listProvisionedVoiceNodes, authenticateVoiceNodeToken, revokeVoiceNode } from './server/voiceNodeAuth.ts';
import { benchmarkResultsToCsv, createBenchmarkResult, listBenchmarkResults } from './server/voiceBenchmark.ts';
import { claimDistributedBenchmarkJob, completeDistributedBenchmarkJob, createDistributedBenchmarkJob, getVoiceOrchestrationStatus, heartbeatVoiceNode, renewDistributedBenchmarkJobLease } from './server/voiceOrchestrator.ts';
import { getAinun3DCapabilityStatus } from './server/ainun3d/capability.ts';
import { decodeAinun3DDataUrl } from './server/ainun3d/intake.ts';
import { AtomicWriteError, atomicWriteFile, withFileLock } from './server/fileLock.ts';

const execFileAsync = promisify(execFile);
const PORT = 3000;
const MAX_3D_ASSETS_PER_PROJECT = 200;
const MAX_3D_PROJECT_ASSET_BYTES = 500 * 1024 * 1024;
const VALID_SEGMENTS = new Set<SegmentId>(['opening', 'main', 'closing']);
const VALID_LANGUAGES = new Set<LanguageCode>(['id', 'su', 'en', 'ar', 'ja', 'ko', 'ru']);

function assertSegmentId(segId: string): SegmentId {
  if (!VALID_SEGMENTS.has(segId as SegmentId)) {
    throw new Error(`Invalid segment identifier: ${segId}`);
  }
  return segId as SegmentId;
}


function hasRenderArtifact(render: { mp4Url?: string | null; threeGpUrl?: string | null; verified?: boolean }): boolean {
  return Boolean(render.mp4Url || render.threeGpUrl || render.verified);
}

function markSegmentRenderStale(render: VideoProject['segments'][SegmentId]['render']): void {
  render.verified = false;
  render.stale = Boolean(render.mp4Url || render.threeGpUrl);
  render.encodingStatus = render.stale ? 'stale' : 'not_rendered';
  render.encodingError = null;
}

function markFullRenderStale(project: VideoProject): void {
  project.fullRender.verified = false;
  project.fullRender.encodingStatus = hasRenderArtifact(project.fullRender) ? 'stale' : 'not_rendered';
  project.fullRender.encodingError = null;
}

function invalidateExistingProjectRenders(project: VideoProject): void {
  (['opening', 'main', 'closing'] as SegmentId[]).forEach((segmentId) => {
    const render = project.segments[segmentId].render;
    if (hasRenderArtifact(render)) markSegmentRenderStale(render);
  });
  markFullRenderStale(project);
}

export async function createApp(options: { includeFrontend?: boolean } = {}) {
  ensureStorageDirs();
  recoverStaleProcessingJobs();
  const app = express();
  // Keep request bodies as bounded raw bytes until the proxy HMAC/body digest is verified.
  // JSON decoding happens only after API authentication; local auth endpoints have a small parser.
  app.use('/api/auth', express.json({ limit: '32kb' }));

  // AINUN voice capability registry (catalogue only; never exposes secrets)
  app.get('/api/ainun/voice/providers', (req, res) => {
    const includeCatalogOnly = req.query.includeCatalogOnly === 'true';
    const providers = getAinunVoiceCandidates({ allowPaid: false, includeCatalogOnly });
    res.json({
      policy: AINUN_VOICE_POLICY,
      providers,
      fallback: AINUN_BROWSER_FALLBACK,
      totalCatalogued: AINUN_VOICE_PROVIDERS.length,
      liveIntegrations: 0,
      note: 'Catalog entries are not live integrations. Paid providers remain disabled pending CEO approval.',
    });
  });

  // Local-first multi-user authentication. Production is explicitly disabled by default.
  app.get('/api/auth/me', (req, res) => {
    res.set('Cache-Control', 'no-store');
    if (!localAuthEnabled) {
      res.json({ enabled: false, user: null, registrationAllowed: false });
      return;
    }
    const user = getRequestAuthUser(req);
    if (!localCredentialAuthEnabled && !user) {
      res.status(401).json({ enabled: true, user: null, registrationAllowed: false });
      return;
    }
    res.json({
      enabled: true,
      user,
      registrationAllowed: localCredentialAuthEnabled && registrationAllowed(),
    });
  });

  app.post('/api/auth/register', (req, res) => {
    res.set('Cache-Control', 'no-store');
    if (!localCredentialAuthEnabled) {
      res.status(404).json({ error: 'Local authentication is disabled.' });
      return;
    }
    if (!isSameOriginRequest(req)) {
      res.status(403).json({ error: 'Cross-origin request rejected.' });
      return;
    }
    if (!allowAuthAttempt(req, 'register')) {
      res.status(429).json({ error: 'Too many registration attempts. Try again later.' });
      return;
    }
    try {
      const user = createUser(req.body?.email, req.body?.password, req.body?.name);
      if (user.role === 'admin') {
        const legacyProjects = listProjects();
        assignUnownedProjectsToUser(legacyProjects.map((project) => project.id), user.id);
      }
      setSessionCookie(res, createSession(user.id), req);
      clearAuthAttempts(req, 'register');
      res.status(201).json({ user });
    } catch (error) {
      const status = error instanceof LocalAuthError ? error.statusCode : 500;
      res.status(status).json({ error: error instanceof Error ? error.message : 'Registration failed.' });
    }
  });

  app.post('/api/auth/login', (req, res) => {
    res.set('Cache-Control', 'no-store');
    if (!localCredentialAuthEnabled) {
      res.status(404).json({ error: 'Local authentication is disabled.' });
      return;
    }
    if (!isSameOriginRequest(req)) {
      res.status(403).json({ error: 'Cross-origin request rejected.' });
      return;
    }
    if (!allowAuthAttempt(req, 'login')) {
      res.status(429).json({ error: 'Too many sign-in attempts. Try again later.' });
      return;
    }
    const user = authenticateCredentials(req.body?.email, req.body?.password);
    if (!user) {
      res.status(401).json({ error: 'Email or password is incorrect.' });
      return;
    }
    setSessionCookie(res, createSession(user.id), req);
    clearAuthAttempts(req, 'login');
    res.json({ user });
  });

  app.post('/api/auth/logout', (req, res) => {
    res.set('Cache-Control', 'no-store');
    if (!localCredentialAuthEnabled) {
      res.status(204).end();
      return;
    }
    if (!isSameOriginRequest(req)) {
      res.status(403).json({ error: 'Cross-origin request rejected.' });
      return;
    }
    revokeSessionToken(sessionTokenFromRequest(req));
    clearSessionCookie(res, req);
    res.status(204).end();
  });

  // Drive data (including rejected requests) must never be cached by browsers or intermediaries.
  app.use('/api/google-drive', (_req, res, next) => {
    res.set('Cache-Control', 'private, no-store');
    next();
  });

  // Authenticate identities from headers before reading any API request body.
  // Worker endpoints have their own credentials and are checked here before streaming.
  app.use('/api', (req, res, next) => {
    const isVoiceWorkerRoute = req.path === '/ainun/voice/nodes/heartbeat'
      || req.path === '/ainun/voice/jobs/claim'
      || /^\/ainun\/voice\/jobs\/[^/]+\/(?:renew|complete)$/.test(req.path);
    if (isVoiceWorkerRoute && !authenticateVoiceNodeToken(req.header('x-ainun-node-token'))) {
      res.status(401).json({ error: 'Unauthorized or revoked voice worker.' });
      return;
    }
    if (req.path === '/health' || req.path === '/ainun/voice/providers' || isVoiceWorkerRoute
        || process.env.AUTH_MODE !== 'proxy') {
      next();
      return;
    }
    const user = authenticateProxyHeaders(req);
    if (!user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    req.authUser = user;
    next();
  });

  // Protect every API endpoint by default; project subroutes add owner-level authorization.
  app.use('/api', localAuthMiddleware);

  // Stream request bytes to a bounded temporary file only after identity authentication.
  // Hashing is incremental; JSON decoding occurs only after the signed digest is verified.
  const MAX_API_BODY_BYTES = 60 * 1024 * 1024;
  const MAX_ACTIVE_API_BODY_STREAMS = 16;
  let activeApiBodyStreams = 0;
  app.use('/api', (req, res, next) => {
    // The small /api/auth parser is mounted above this middleware.
    if (req.body !== undefined) {
      next();
      return;
    }
    const hasBody = req.headers['transfer-encoding'] !== undefined
      || Number(req.headers['content-length'] ?? 0) > 0;
    if (!hasBody) {
      const emptyDigest = crypto.createHash('sha256').update(Buffer.alloc(0)).digest('hex');
      if (process.env.AUTH_MODE === 'proxy' && req.authUser
          && !verifyProxyBodyDigest(req, emptyDigest)) {
        res.status(401).json({ error: 'Authentication required.' });
        return;
      }
      if (req.is('application/json')) req.body = {};
      next();
      return;
    }
    if (activeApiBodyStreams >= MAX_ACTIVE_API_BODY_STREAMS) {
      res.set('Retry-After', '1').status(503).json({ error: 'API request body capacity is temporarily full.' });
      return;
    }
    activeApiBodyStreams += 1;
    const tempPath = path.join(os.tmpdir(), 'lyceum-api-body-' + crypto.randomUUID() + '.tmp');
    const bodyHash = crypto.createHash('sha256');
    let bodyBytes = 0;
    const limiter = new Transform({
      transform(chunk: Buffer, _encoding, callback) {
        bodyBytes += chunk.length;
        if (bodyBytes > MAX_API_BODY_BYTES) {
          const error = Object.assign(new Error('API request body exceeds the 60 MB limit.'), { code: 'LIMIT_BODY_SIZE' });
          callback(error);
          return;
        }
        bodyHash.update(chunk);
        callback(null, chunk);
      },
    });

    void (async () => {
      try {
        await pipeline(req, limiter, fs.createWriteStream(tempPath, { flags: 'wx', mode: 0o600 }));
        const digest = bodyHash.digest('hex');
        if (process.env.AUTH_MODE === 'proxy' && req.authUser
            && !verifyProxyBodyDigest(req, digest)) {
          res.status(401).json({ error: 'Authentication required.' });
          return;
        }
        if (req.is('application/json')) {
          const rawBody = fs.readFileSync(tempPath);
          try {
            req.body = rawBody.length ? JSON.parse(rawBody.toString('utf8')) : {};
          } catch {
            res.status(400).json({ error: 'Malformed JSON request body.' });
            return;
          }
        } else {
          req.body = undefined;
        }
        next();
      } catch (error) {
        if (res.headersSent || res.destroyed) return;
        const code = (error as NodeJS.ErrnoException).code;
        if (code === 'LIMIT_BODY_SIZE') {
          res.status(413).json({ error: 'API request body exceeds the 60 MB limit.' });
        } else {
          res.status(400).json({ error: 'Unable to read API request body.' });
        }
      } finally {
        activeApiBodyStreams = Math.max(0, activeApiBodyStreams - 1);
        try { fs.rmSync(tempPath, { force: true }); } catch { /* best-effort temporary-file cleanup */ }
      }
    })();
  });
  // Google Drive routes run only after LYCEUM user authentication has populated req.authUser.
  app.use('/api/google-drive', googleDriveRouter);
  app.use('/api/projects/:id', requireProjectAccess);

  // Voice Lab uses the existing AINUN catalogue as the source of truth.
  // Benchmarking is restricted to the explicitly FREE-FIRST local candidates.
  app.get('/api/ainun/voice/benchmark-providers', (_req, res) => {
    res.set('Cache-Control', 'no-store');
    res.json({
      providers: VOICE_PROVIDERS.filter((provider) => ['kokoro-tts', 'piper-tts'].includes(provider.id)),
      externalCallsEnabled: false,
      freeFirst: true,
    });
  });

  app.get('/api/ainun/voice/benchmarks', requireLocalRole('admin'), (_req, res) => {
    // Benchmark labels and evaluator notes may contain project-specific information.
    if (!localAuthEnabled) {
      res.status(503).json({ error: 'Benchmark results are unavailable while authentication is disabled.' });
      return;
    }
    try {
      res.set('Cache-Control', 'no-store');
      res.json({ results: listBenchmarkResults() });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal membaca hasil benchmark.' });
    }
  });

  app.get('/api/ainun/voice/benchmarks/export.csv', requireLocalRole('admin'), (_req, res) => {
    if (!localAuthEnabled) {
      res.status(503).json({ error: 'Benchmark export is unavailable while authentication is disabled.' });
      return;
    }
    try {
      const csv = benchmarkResultsToCsv();
      res.status(200).setHeader('Cache-Control', 'no-store')
        .setHeader('Content-Type', 'text/csv; charset=utf-8')
        .setHeader('Content-Disposition', 'attachment; filename="lyceum-ix-voice-benchmarks.csv"')
        .send('\uFEFF' + csv);
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Gagal mengekspor hasil benchmark.' });
    }
  });

  app.post('/api/ainun/voice/benchmarks', requireLocalRole('admin'), (req, res) => {
    if (!localAuthEnabled) {
      res.status(503).json({ error: 'Benchmark writes are unavailable while authentication is disabled.' });
      return;
    }
    try {
      res.status(201).json({ result: createBenchmarkResult(req.body) });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal menyimpan hasil benchmark.' });
    }
  });

  app.get('/api/ainun/voice/benchmarks/audio/:filename', requireLocalRole('admin'), (req, res) => {
    // Audio contains benchmark output and must never become public merely because
    // local session auth is disabled (including the production default).
    if (!localAuthEnabled) {
      res.status(503).json({ error: 'Voice benchmark audio is unavailable while authentication is disabled.' });
      return;
    }
    const filename = String(req.params.filename ?? '');
    if (!/^vjob-[a-f0-9-]{36}\.wav$/.test(filename)) {
      res.status(400).json({ error: 'Nama sampel audio tidak valid.' });
      return;
    }
    const audioDir = path.resolve(ASSETS_DIR, '..', 'voice-benchmark-audio');
    const audioPath = path.resolve(audioDir, filename);
    if (!audioPath.startsWith(audioDir + path.sep) || !fs.existsSync(audioPath)) {
      res.status(404).json({ error: 'Sampel audio benchmark tidak ditemukan.' });
      return;
    }
    res.type('audio/wav').setHeader('Cache-Control', 'private, no-store').sendFile(audioPath);
  });

  app.get('/api/ainun/voice/orchestration/status', requireLocalRole('admin'), (_req, res) => {
    res.set('Cache-Control', 'no-store');
    res.json(getVoiceOrchestrationStatus());
  });

  // Worker credentials are provisioned and revoked only through admin-authenticated browser sessions.
  app.get('/api/ainun/voice/nodes', requireLocalRole('admin'), (_req, res) => {
    if (!localAuthEnabled) return res.status(503).json({ error: 'Node management is unavailable while authentication is disabled.' });
    res.set('Cache-Control', 'no-store').json({ nodes: listProvisionedVoiceNodes() });
  });

  app.post('/api/ainun/voice/nodes', requireLocalRole('admin'), (req, res) => {
    if (!localAuthEnabled) return res.status(503).json({ error: 'Node provisioning is unavailable while authentication is disabled.' });
    try {
      const provisioned = provisionVoiceNode(req.body);
      res.status(201).set('Cache-Control', 'no-store').json(provisioned);
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal membuat kredensial node.' });
    }
  });

  app.delete('/api/ainun/voice/nodes/:nodeId', requireLocalRole('admin'), (req, res) => {
    if (!localAuthEnabled) return res.status(503).json({ error: 'Node revocation is unavailable while authentication is disabled.' });
    const revoked = revokeVoiceNode(req.params.nodeId);
    res.status(revoked ? 200 : 404).json({ revoked });
  });

  // Worker routes bypass browser sessions but derive identity exclusively from an individual node credential.
  const authenticateWorker = (req: express.Request, res: express.Response) => {
    const node = authenticateVoiceNodeToken(req.header('x-ainun-node-token'));
    if (!node) {
      res.status(401).json({ error: 'Unauthorized or revoked voice worker.' });
      return null;
    }
    return node;
  };

  app.post('/api/ainun/voice/nodes/heartbeat', (req, res) => {
    const worker = authenticateWorker(req, res);
    if (!worker) return;
    try {
      res.json({ node: heartbeatVoiceNode({
        id: worker.id, name: worker.name, capabilities: worker.capabilities,
        maxConcurrency: worker.maxConcurrency,
      }) });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Heartbeat node gagal.' });
    }
  });

  app.post('/api/ainun/voice/jobs', requireLocalRole('admin'), (req, res) => {
    if (!localAuthEnabled) return res.status(503).json({ error: 'Benchmark job creation is unavailable while authentication is disabled.' });
    try { res.status(201).json({ job: createDistributedBenchmarkJob(req.body) }); }
    catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal membuat benchmark job.';
      res.status(message.startsWith('AINUN TTS License Gate blocked') ? 403 : 400).json({ error: message });
    }
  });

  app.post('/api/ainun/voice/jobs/claim', (req, res) => {
    const worker = authenticateWorker(req, res);
    if (!worker) return;
    try { res.json({ job: claimDistributedBenchmarkJob(worker.id) }); }
    catch (err) { res.status(400).json({ error: err instanceof Error ? err.message : 'Gagal mengambil job.' }); }
  });

  app.post('/api/ainun/voice/jobs/:jobId/renew', (req, res) => {
    const worker = authenticateWorker(req, res);
    if (!worker) return;
    try { res.json({ job: renewDistributedBenchmarkJobLease(req.params.jobId, worker.id, String(req.body?.leaseToken ?? '')) }); }
    catch (err) { res.status(409).json({ error: err instanceof Error ? err.message : 'Gagal memperpanjang lease.' }); }
  });

  app.post('/api/ainun/voice/jobs/:jobId/complete', (req, res) => {
    const worker = authenticateWorker(req, res);
    if (!worker) return;
    try { res.json({ job: completeDistributedBenchmarkJob(req.params.jobId, worker.id, req.body, String(req.body?.leaseToken ?? '')) }); }
    catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal menyelesaikan job.';
      res.status(/lease|fencing token/i.test(message) ? 409 : 400).json({ error: message });
    }
  });

  // System health endpoint (never exposes secrets)
  app.get('/api/health', async (_req, res) => {
    let ffmpegAvailable = false;
    let ffprobeAvailable = false;
    let storageWritable = false;
    try {
      await execFileAsync('ffmpeg', ['-version']);
      ffmpegAvailable = true;
    } catch {
      ffmpegAvailable = false;
    }
    try {
      await execFileAsync('ffprobe', ['-version']);
      ffprobeAvailable = true;
    } catch {
      ffprobeAvailable = false;
    }
    try {
      const probeFile = path.resolve(STORAGE_ROOT, `.health_probe_${Date.now()}`);
      fs.writeFileSync(probeFile, 'ok');
      fs.unlinkSync(probeFile);
      storageWritable = true;
    } catch {
      storageWritable = false;
    }
    const apiKey = process.env.GEMINI_API_KEY;
    const geminiConfigured = Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY');
    res.json({
      ffmpegAvailable,
      ffprobeAvailable,
      geminiConfigured,
      storageWritable,
      ainunVoiceReady: storageWritable && ffmpegAvailable && ffprobeAvailable,
      activeProductionProvider: 'gemini_tts',
      freeFirstEnforced: true,
    });
  });

  // Serve custom uploaded assets safely
  app.get('/api/assets/:filename', (req, res) => {
    try {
      const safeName = path.basename(req.params.filename);
      const ownedPortrait = /^pak_guru_aidan_(.+)\.(?:png|jpe?g|webp)$/i.exec(safeName);
      if (
        localAuthEnabled &&
        ownedPortrait &&
        req.authUser?.role !== 'admin' &&
        getProjectOwnerId(ownedPortrait[1]) !== req.authUser?.id
      ) {
        res.status(404).json({ error: 'Asset not found.' });
        return;
      }
      const filePath = resolveSafeSubpath(ASSETS_DIR, safeName);
      if (!fs.existsSync(filePath)) {
        res.status(404).json({ error: 'Asset not found.' });
        return;
      }
      res.sendFile(filePath);
    } catch {
      res.status(400).json({ error: 'Invalid asset path.' });
    }
  });

  // Projects CRUD
  app.get('/api/projects', (req, res) => {
    try {
      const allProjects = listProjects();
      if (localAuthEnabled && req.authUser?.role === 'admin') {
        assignUnownedProjectsToUser(allProjects.map((project) => project.id), req.authUser.id);
      }
      const projects = !localAuthEnabled || req.authUser?.role === 'admin'
        ? allProjects
        : allProjects.filter((project) => getProjectOwnerId(project.id) === req.authUser?.id);
      res.json({ projects });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to list projects.' });
    }
  });

  app.post('/api/projects', (req, res) => {
    try {
      const title = String(req.body?.title ?? '').trim() || 'LYCEUM | IX Educational Session';
      const subject = String(req.body?.subject ?? '').trim() || title;
      const gradeLevel = String(req.body?.gradeLevel ?? '').trim() || 'Secondary / Academy';
      const aspectRatio = req.body?.aspectRatio === '16:9' ? '16:9' : '9:16';
      const pilotPreset = Boolean(req.body?.pilotPreset);
      const videoLanguage = VALID_LANGUAGES.has(req.body?.videoLanguage)
        ? (req.body.videoLanguage as LanguageCode)
        : 'id';
      const subtitleLanguage = VALID_LANGUAGES.has(req.body?.subtitleLanguage)
        ? (req.body.subtitleLanguage as LanguageCode)
        : videoLanguage;

      const id = `proj-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
      const project = buildInitialProject({
        id,
        title,
        subject,
        gradeLevel,
        aspectRatio,
        videoLanguage,
        subtitleLanguage,
        pilotPreset,
      });
      saveProject(project);
      if (localAuthEnabled && req.authUser) setProjectOwner(project.id, req.authUser.id);
      res.status(201).json({ project });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to create project.' });
    }
  });

  app.get('/api/projects/:id', (req, res) => {
    try {
      const project = getProject(req.params.id);
      if (!project) {
        res.status(404).json({ error: 'Project not found.' });
        return;
      }
      res.json({ project });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Invalid project request.' });
    }
  });

  app.patch('/api/projects/:id', (req, res) => {
    try {
      const existing = getProject(req.params.id);
      if (!existing) {
        res.status(404).json({ error: 'Project not found.' });
        return;
      }
      const incoming = req.body as Partial<VideoProject>;
      const prevSubtitleLang = existing.subtitleLanguage;
      const nextSubtitleLang =
        incoming.subtitleLanguage && VALID_LANGUAGES.has(incoming.subtitleLanguage)
          ? incoming.subtitleLanguage
          : existing.subtitleLanguage;

      const updated: VideoProject = {
        ...existing,
        title: typeof incoming.title === 'string' && incoming.title.trim() ? incoming.title.trim() : existing.title,
        subject: typeof incoming.subject === 'string' && incoming.subject.trim() ? incoming.subject.trim() : existing.subject,
        gradeLevel:
          typeof incoming.gradeLevel === 'string' && incoming.gradeLevel.trim()
            ? incoming.gradeLevel.trim()
            : existing.gradeLevel,
        aspectRatio:
          incoming.aspectRatio === '9:16' || incoming.aspectRatio === '16:9'
            ? incoming.aspectRatio
            : existing.aspectRatio ?? '16:9',
        videoLanguage:
          incoming.videoLanguage && VALID_LANGUAGES.has(incoming.videoLanguage)
            ? incoming.videoLanguage
            : existing.videoLanguage,
        subtitleLanguage: nextSubtitleLang,
        landmarkCalibration: incoming.landmarkCalibration
          ? {
              eyeYRatio: Math.min(0.5, Math.max(0.1, Number(incoming.landmarkCalibration.eyeYRatio ?? 0.248))),
              eyeSpreadRatio: Math.min(0.2, Math.max(0.02, Number(incoming.landmarkCalibration.eyeSpreadRatio ?? 0.068))),
              mouthYRatio: Math.min(0.65, Math.max(0.2, Number(incoming.landmarkCalibration.mouthYRatio ?? 0.356))),
            }
          : existing.landmarkCalibration,
        segments: incoming.segments ?? existing.segments,
      };

      // Guard locked master blueprints against silent overwrite unless explicitly unlocked
      (['opening', 'closing'] as SegmentId[]).forEach((segId) => {
        const prevSeg = existing.segments[segId];
        const nextSeg = updated.segments[segId];
        if (prevSeg.masterBlueprintLocked && nextSeg.masterBlueprintLocked) {
          if (updated.videoLanguage !== existing.videoLanguage || updated.subject !== existing.subject) {
            const bp = MASTER_BLUEPRINTS[updated.videoLanguage];
            nextSeg.script = segId === 'opening' ? bp.opening(updated.subject) : bp.closing();
            nextSeg.title = segId === 'opening' ? bp.openingTitle : bp.closingTitle;
            const baseDur = nextSeg.actualAudioDurationSec ?? nextSeg.targetDurationSec;
            nextSeg.subtitles = buildAutoSubtitles(
              nextSeg.script,
              baseDur,
              updated.subtitleLanguage,
              nextSeg.energyEnvelope,
            );
          } else {
            nextSeg.script = prevSeg.script;
          }
        }
      });

      // Mark previously verified segment renders as stale if visual/script/subtitle/duration properties changed
      (['opening', 'main', 'closing'] as SegmentId[]).forEach((segId) => {
        const prevSeg = existing.segments[segId];
        const nextSeg = updated.segments[segId];
        if (updated.subtitleLanguage !== prevSubtitleLang) {
          const baseDur = nextSeg.actualAudioDurationSec ?? nextSeg.targetDurationSec;
          nextSeg.subtitles = buildAutoSubtitles(
            nextSeg.script,
            baseDur,
            updated.subtitleLanguage,
            nextSeg.energyEnvelope,
          );
        }
        const changed = hasSegmentRenderInputsChanged(prevSeg, nextSeg, existing, updated);

        if (changed) {
          if (hasRenderArtifact(prevSeg.render)) markSegmentRenderStale(nextSeg.render);
          markFullRenderStale(updated);
        }
      });

      saveProject(updated);
      res.json({ project: updated });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to update project.' });
    }
  });

  app.delete('/api/projects/:id', (req, res) => {
    try {
      const deleted = deleteProject(req.params.id);
      if (!deleted) {
        res.status(404).json({ error: 'Project not found.' });
        return;
      }
      if (localAuthEnabled) removeProjectOwner(req.params.id);
      res.json({ deleted: true });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to delete project.' });
    }
  });

  // Update or reset Pak Guru Aidan official reference portrait
  app.post('/api/projects/:id/reference-image', (req, res) => {
    try {
      const project = getProject(req.params.id);
      if (!project) {
        res.status(404).json({ error: 'Project not found.' });
        return;
      }
      if (req.body?.resetToOfficial) {
        const officialPath = resolvePublicAssetFile(OFFICIAL_ASSETS.portrait);
        const previousPortraitUrl = project.referencePortraitUrl;
        const previousPortraitHash = project.referencePortraitHash;
        project.referencePortraitUrl = OFFICIAL_ASSETS.portrait;
        project.referencePortraitHash = computeFileHash(officialPath);
        if (
          project.referencePortraitUrl !== previousPortraitUrl ||
          project.referencePortraitHash !== previousPortraitHash
        ) invalidateExistingProjectRenders(project);
        saveProject(project);
        res.json({ project });
        return;
      }

      const dataUrl = String(req.body?.dataUrl ?? '');
      const match = /^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/i.exec(dataUrl);
      if (!match) {
        res.status(400).json({ error: 'Invalid image upload payload. Expected PNG/JPEG/WebP data URL.' });
        return;
      }
      const ext = match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase();
      const fileName = `pak_guru_aidan_${project.id}.${ext}`;
      const targetPath = resolveSafeSubpath(ASSETS_DIR, fileName);
      const previousPortraitUrl = project.referencePortraitUrl;
      const previousPortraitHash = project.referencePortraitHash;
      fs.writeFileSync(targetPath, Buffer.from(match[2], 'base64'));

      project.referencePortraitUrl = `/api/assets/${fileName}?v=${Date.now()}`;
      project.referencePortraitHash = computeFileHash(targetPath);
      if (
        project.referencePortraitUrl !== previousPortraitUrl ||
        project.referencePortraitHash !== previousPortraitHash
      ) invalidateExistingProjectRenders(project);
      saveProject(project);
      res.json({ project });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to update reference image.' });
    }
  });

  // Optional AI script assistance (does not modify locked master blueprints)
  app.post('/api/projects/:id/segments/:segId/script-assist', async (req, res) => {
    try {
      const project = getProject(req.params.id);
      if (!project) {
        res.status(404).json({ error: 'Project not found.' });
        return;
      }
      const segId = assertSegmentId(req.params.segId);
      const segment = project.segments[segId];
      if (segment.masterBlueprintLocked) {
        res.status(400).json({
          error: 'This segment uses a locked official LYCEUM | IX Master Blueprint. Unlock it explicitly before editing.',
        });
        return;
      }
      const instruction = String(req.body?.instruction ?? 'Improve clarity and structured pedagogical flow.');
      const script = await assistScriptWithGemini({
        subject: project.subject,
        gradeLevel: project.gradeLevel,
        language: project.videoLanguage,
        currentScript: segment.script,
        instruction,
      });
      segment.script = script;
      const baseDur = segment.actualAudioDurationSec ?? segment.targetDurationSec;
      segment.subtitles = buildAutoSubtitles(
        script,
        baseDur,
        project.subtitleLanguage,
        segment.energyEnvelope,
      );
      if (hasRenderArtifact(segment.render)) markSegmentRenderStale(segment.render);
      markFullRenderStale(project);
      saveProject(project);
      res.json({ project, script });
    } catch (err) {
      res.status(502).json({ error: err instanceof Error ? err.message : 'Script assist failed.' });
    }
  });

  // Generate Gemini TTS narration for a segment via AINUN Voice Orchestrator + Job Queue + Worker
  app.post('/api/projects/:id/segments/:segId/tts', async (req, res) => {
    try {
      const project = getProject(req.params.id);
      if (!project) {
        res.status(404).json({ error: 'Project not found.' });
        return;
      }
      const segId = assertSegmentId(req.params.segId);
      const segment = project.segments[segId];
      if (!segment.script.trim()) {
        res.status(400).json({ error: 'Segment script is empty. Enter dialogue before generating narration.' });
        return;
      }

      const { job, project: updatedProject } = await synthesizeSegmentAndWait({
        projectId: project.id,
        segmentId: segId,
        providerId: 'gemini_tts',
      });
      res.json({ project: updatedProject, voiceJob: job });
    } catch (err) {
      res.status(502).json({
        error: err instanceof Error ? err.message : 'Failed to generate TTS narration.',
      });
    }
  });

  // AINUN Design & Rigging Intelligence (FREE-FIRST catalogue and capability routing)
  app.get('/api/ainun/design/registry', (_req, res) => {
    res.json(getDesignRegistry());
  });

  app.get('/api/ainun/design/route', (req, res) => {
    const taskKind = String(req.query.taskKind ?? '');
    const matches = routeDesignTask(taskKind);
    if (!matches) {
      res.status(400).json({ error: 'Unsupported design task kind.' });
      return;
    }
    res.json({ taskKind, matches, executionStarted: false, freeFirst: true });
  });

  // Local Design Bridge reports explicit status; it never probes or launches local software.
  app.get('/api/ainun/design/bridge/status', (_req, res) => {
    res.json(getLocalDesignBridgeStatus());
  });

  // AINUN Voice Intelligence API (Provider Registry, Job Queue, Worker, Benchmark, Audio Regression)
  // Project-owned 3D assets fail closed if authentication or identity is unavailable.
  const require3DProjectIdentity: express.RequestHandler = (_req, res, next) => {
    if (!localAuthEnabled) {
      res.status(503).json({ error: '3D asset access is unavailable while authentication is disabled.' });
      return;
    }
    if (!_req.authUser) {
      res.status(401).json({ error: 'Authentication required for project 3D assets.' });
      return;
    }
    next();
  };

  // Internal AINUN 3D capability probe; does not claim generation or rigging is available.
  app.get('/api/ainun/3d/status', async (_req, res) => {
    try {
      res.json(await getAinun3DCapabilityStatus());
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to inspect AINUN 3D capabilities.' });
    }
  });

  // Project-level access is enforced by requireProjectAccess mounted above these routes.
  app.get('/api/projects/:id/3d-assets', require3DProjectIdentity, (req, res) => {
    try {
      const project = getProject(req.params.id);
      if (!project) return res.status(404).json({ error: 'Project not found.' });
      const assetDir = resolveSafeSubpath(resolveSafeProjectDir(project.id), '3d-assets');
      const manifestPath = resolveSafeSubpath(assetDir, 'manifest.json');
      if (!fs.existsSync(manifestPath)) return res.json({ assets: [] });
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as Array<Record<string, unknown>>;
      if (!Array.isArray(manifest)) throw new Error('3D asset manifest is invalid.');
      res.json({
        assets: manifest.map((asset) => ({
          ...asset,
          assetUrl: `/api/projects/${project.id}/3d-assets/${String(asset.id)}`,
        })),
      });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to list 3D assets.' });
    }
  });

  app.get('/api/projects/:id/3d-assets/:assetId', require3DProjectIdentity, (req, res) => {
    try {
      const project = getProject(req.params.id);
      if (!project) return res.status(404).json({ error: 'Project not found.' });
      if (!/^[a-f0-9-]{36}$/i.test(req.params.assetId)) {
        return res.status(400).json({ error: 'Invalid 3D asset identifier.' });
      }
      const assetDir = resolveSafeSubpath(resolveSafeProjectDir(project.id), '3d-assets');
      const manifestPath = resolveSafeSubpath(assetDir, 'manifest.json');
      if (!fs.existsSync(manifestPath)) return res.status(404).json({ error: '3D asset not found.' });
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as Array<{ id?: string; storedFilename?: string }>;
      const asset = Array.isArray(manifest) ? manifest.find((entry) => entry.id === req.params.assetId) : undefined;
      if (!asset?.storedFilename || path.basename(asset.storedFilename) !== asset.storedFilename) {
        return res.status(404).json({ error: '3D asset not found.' });
      }
      const assetPath = resolveSafeSubpath(assetDir, asset.storedFilename);
      if (!fs.existsSync(assetPath)) return res.status(404).json({ error: '3D asset file is missing.' });
      res.sendFile(assetPath);
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to read 3D asset.' });
    }
  });

  app.post('/api/projects/:id/3d-assets', require3DProjectIdentity, (req, res) => {
    try {
      const project = getProject(req.params.id);
      if (!project) return res.status(404).json({ error: 'Project not found.' });
      const filename = String(req.body?.filename ?? '').trim();
      if (!filename || filename.length > 180 || path.basename(filename) !== filename || filename.includes('/') || filename.includes(String.fromCharCode(92)) || filename.includes(String.fromCharCode(0))) {
        return res.status(400).json({ error: 'Provide a plain 3D filename without path components (maximum 180 characters).' });
      }
      const decoded = decodeAinun3DDataUrl(filename, String(req.body?.dataUrl ?? ''));
      const assetDir = resolveSafeSubpath(resolveSafeProjectDir(project.id), '3d-assets');
      fs.mkdirSync(assetDir, { recursive: true });
      const id = crypto.randomUUID();
      const storedFilename = `${id}.${decoded.format}`;
      const targetPath = resolveSafeSubpath(assetDir, storedFilename);
      const stagedPath = resolveSafeSubpath(assetDir, `.${id}.upload.tmp`);
      const manifestPath = resolveSafeSubpath(assetDir, 'manifest.json');
      const record = {
        id,
        originalFilename: filename,
        storedFilename,
        format: decoded.format,
        mimeType: decoded.mimeType,
        sizeBytes: decoded.bytes.byteLength,
        sha256: crypto.createHash('sha256').update(decoded.bytes).digest('hex'),
        createdAt: new Date().toISOString(),
      };
      let manifestDurabilityWarning = false;
      withFileLock(manifestPath, () => {
        const manifest = fs.existsSync(manifestPath)
          ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as Array<Record<string, unknown>>
          : [];
        if (!Array.isArray(manifest)) throw new Error('3D asset manifest is invalid; refusing to overwrite it.');
        const accountedAssets = new Map<string, number>();
        for (const asset of manifest) {
          if (!asset || typeof asset.storedFilename !== 'string'
            || path.basename(asset.storedFilename) !== asset.storedFilename
            || !Number.isFinite(Number(asset.sizeBytes)) || Number(asset.sizeBytes) < 0) {
            throw new Error('3D asset manifest contains an invalid record; refusing quota calculation.');
          }
          accountedAssets.set(asset.storedFilename, Number(asset.sizeBytes));
        }
        // Include crash-leftover files, but the new upload is not staged/promoted until after this check.
        for (const filenameOnDisk of fs.readdirSync(assetDir)) {
          if (!/^(?:[a-f0-9-]{36}\.(?:glb|gltf|obj|fbx)|\.[a-f0-9-]{36}\.upload\.tmp)$/i.test(filenameOnDisk)) continue;
          const filePath = resolveSafeSubpath(assetDir, filenameOnDisk);
          const stats = fs.statSync(filePath);
          if (!stats.isFile()) continue;
          accountedAssets.set(filenameOnDisk, Math.max(accountedAssets.get(filenameOnDisk) ?? 0, stats.size));
        }
        const totalBytes = [...accountedAssets.values()].reduce((sum, size) => sum + size, 0);
        if (accountedAssets.size + 1 > MAX_3D_ASSETS_PER_PROJECT) {
          throw new Error(`Project 3D asset count limit (${MAX_3D_ASSETS_PER_PROJECT}) reached.`);
        }
        if (totalBytes + decoded.bytes.byteLength > MAX_3D_PROJECT_ASSET_BYTES) {
          throw new Error('Project 3D asset storage quota (500 MB) would be exceeded.');
        }

        let promoted = false;
        let stagedDescriptor: number | undefined;
        try {
          stagedDescriptor = fs.openSync(stagedPath, 'wx', 0o600);
          fs.writeFileSync(stagedDescriptor, decoded.bytes);
          fs.fsyncSync(stagedDescriptor);
          fs.closeSync(stagedDescriptor);
          stagedDescriptor = undefined;
          fs.renameSync(stagedPath, targetPath);
          promoted = true;
          // The asset bytes and directory entry must be durable before the manifest can reference them.
          const assetDirectoryDescriptor = fs.openSync(assetDir, 'r');
          try { fs.fsyncSync(assetDirectoryDescriptor); } finally { fs.closeSync(assetDirectoryDescriptor); }
          try {
            atomicWriteFile(manifestPath, JSON.stringify([...manifest, record], null, 2));
          } catch (error) {
            if (error instanceof AtomicWriteError && error.committed) {
              // The manifest rename succeeded. Report the accepted asset rather than inviting a duplicate retry.
              manifestDurabilityWarning = true;
            } else {
              throw error;
            }
          }
        } catch (error) {
          if (stagedDescriptor !== undefined) {
            try { fs.closeSync(stagedDescriptor); } catch { /* best effort staged descriptor cleanup */ }
          }
          const manifestCommitted = error instanceof AtomicWriteError && error.committed;
          if (promoted && !manifestCommitted) {
            try { fs.unlinkSync(targetPath); } catch { /* best effort cleanup before manifest commit */ }
          }
          try { fs.unlinkSync(stagedPath); } catch { /* best effort cleanup */ }
          throw error;
        }
      });
      res.status(201).json({
        asset: { ...record, assetUrl: `/api/projects/${project.id}/3d-assets/${id}` },
        note: 'Asset accepted for internal AINUN processing. Import execution, rigging and animation are not implied.',
        ...(manifestDurabilityWarning ? { durabilityWarning: 'Manifest committed atomically, but directory fsync durability could not be confirmed.' } : {}),
      });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : '3D asset intake failed.' });
    }
  });

  app.get('/api/ainun/status', requireLocalRole('admin'), async (_req, res) => {
    try {
      const status = await getAinunVoiceStatus();
      res.json(status);
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to read AINUN Voice Intelligence status.',
      });
    }
  });
  app.post('/api/ainun/jobs', async (req, res) => {
    try {
      const projectId = String(req.body?.projectId ?? '');
      if (localAuthEnabled && !canAccessProject(req.authUser, projectId)) {
        res.status(404).json({ error: 'Project not found.' });
        return;
      }
      const segId = assertSegmentId(String(req.body?.segmentId ?? ''));
      const providerId = (req.body?.providerId ?? 'gemini_tts') as TtsProviderId;
      const { job, completion } = await dispatchVoiceJob({ projectId, segmentId: segId, providerId });
      if (req.body?.wait === true) {
        const done = await completion;
        res.status(201).json({ job: done.job, project: done.project });
        return;
      }
      // Keep unhandled promise caught cleanly in background async dispatch mode
      completion.catch(() => undefined);
      res.status(202).json({ job });
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Failed to enqueue AINUN voice job.',
      });
    }
  });

  app.get('/api/ainun/jobs/:jobId', (req, res) => {
    const job = getVoiceJob(req.params.jobId);
    if (!job || (localAuthEnabled && !canAccessProject(req.authUser, job.projectId))) {
      res.status(404).json({ error: 'Voice job not found.' });
      return;
    }
    res.json({ job });
  });

  app.post('/api/ainun/benchmark', requireLocalRole('admin'), async (req, res) => {
    try {
      const language = VALID_LANGUAGES.has(req.body?.language) ? (req.body.language as LanguageCode) : 'id';
      const voiceName = req.body?.voiceName ?? 'Charon';
      const sampleText = typeof req.body?.sampleText === 'string' ? req.body.sampleText : undefined;
      const runs = await runLiveVoiceBenchmark({ language, voiceName, sampleText });
      const status = await getAinunVoiceStatus();
      res.json({ runs, status });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Voice benchmark execution failed.',
      });
    }
  });

  app.post('/api/ainun/regression-test', requireLocalRole('admin'), async (_req, res) => {
    try {
      const report = await runAudioRegressionTests();
      const status = await getAinunVoiceStatus();
      res.json({ report, status });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Audio regression tests failed.',
      });
    }
  });

  // Upload or record custom audio narration for a segment
  app.post('/api/projects/:id/segments/:segId/audio', async (req, res) => {
    try {
      const project = getProject(req.params.id);
      if (!project) {
        res.status(404).json({ error: 'Project not found.' });
        return;
      }
      const segId = assertSegmentId(req.params.segId);
      const segment = project.segments[segId];

      const dataUrl = String(req.body?.dataUrl ?? '');
      const sourceType = req.body?.source === 'recorded' ? 'recorded' : 'uploaded';
      const match = /^data:audio\/([a-zA-Z0-9.+-]+)(?:;[^;]+)*;base64,(.+)$/i.exec(dataUrl);
      if (!match) {
        res.status(400).json({ error: 'Invalid audio payload. Expected base64 audio data URL.' });
        return;
      }

      const projectDir = resolveSafeProjectDir(project.id);
      const audioDir = resolveSafeSubpath(projectDir, 'audio');
      fs.mkdirSync(audioDir, { recursive: true });

      const ext = match[1].includes('wav')
        ? 'wav'
        : match[1].includes('mpeg') || match[1].includes('mp3')
          ? 'mp3'
          : match[1].includes('ogg')
            ? 'ogg'
            : 'webm';
      const rawPath = resolveSafeSubpath(audioDir, `${segId}_upload.${ext}`);
      const masterWavPath = resolveSafeSubpath(audioDir, `${segId}_master.wav`);
      const wavPath = resolveSafeSubpath(audioDir, `${segId}.wav`);
      const stagedWav = resolveSafeSubpath(audioDir, `${segId}.staged_upload.wav`);
      const stagedMaster = resolveSafeSubpath(audioDir, `${segId}.staged_master.wav`);

      fs.writeFileSync(rawPath, Buffer.from(match[2], 'base64'));
      let parsedAnalysis;
      try {
        await normalizeAudioToWav(rawPath, stagedMaster, 1.0);
        await normalizeAudioToWav(stagedMaster, stagedWav, segment.paceRate);
        parsedAnalysis = extractWavAnalysis(stagedWav, 24);
        if (!parsedAnalysis.analysis.isSpeechLike) {
          throw new Error(
            parsedAnalysis.analysis.rejectionReason ||
              'Uploaded audio appears to be silence or monotone buzz rather than spoken dialogue.',
          );
        }
        promoteFilesWithRollback([
          { stagedPath: stagedMaster, targetPath: masterWavPath },
          { stagedPath: stagedWav, targetPath: wavPath },
        ]);
      } finally {
        if (fs.existsSync(rawPath)) fs.unlinkSync(rawPath);
        if (fs.existsSync(stagedWav)) fs.unlinkSync(stagedWav);
        if (fs.existsSync(stagedMaster)) fs.unlinkSync(stagedMaster);
      }

      const { durationSec, energyEnvelope, analysis } = parsedAnalysis;
      segment.audioUrl = `/api/projects/${project.id}/media/audio/${segId}.wav?v=${Date.now()}`;
      segment.audioSource = sourceType;
      segment.audioScriptHash = null;
      segment.audioAnalysis = analysis;
      segment.actualAudioDurationSec = durationSec;
      segment.energyEnvelope = energyEnvelope;
      segment.lipSyncMethod = 'audio_energy_rms';
      segment.subtitles = buildAutoSubtitles(
        segment.script,
        durationSec,
        project.subtitleLanguage,
        energyEnvelope,
      );
      markSegmentRenderStale(segment.render);
      markFullRenderStale(project);

      saveProject(project);
      res.json({ project });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Audio upload processing failed.' });
    }
  });

  // Adjust audio pacing non-destructively from unstretched _master.wav
  app.post('/api/projects/:id/segments/:segId/pace', async (req, res) => {
    try {
      const project = getProject(req.params.id);
      if (!project) {
        res.status(404).json({ error: 'Project not found.' });
        return;
      }
      const segId = assertSegmentId(req.params.segId);
      const segment = project.segments[segId];
      const newPace = Math.min(1.35, Math.max(0.85, Number(req.body?.paceRate ?? 1.0)));

      const projectDir = resolveSafeProjectDir(project.id);
      const audioDir = resolveSafeSubpath(projectDir, 'audio');
      const wavPath = resolveSafeSubpath(audioDir, `${segId}.wav`);
      const masterWavPath = resolveSafeSubpath(audioDir, `${segId}_master.wav`);

      if (!fs.existsSync(wavPath) && !fs.existsSync(masterWavPath)) {
        const normalizedPace = Number(newPace.toFixed(2));
        if (segment.paceRate !== normalizedPace) {
          segment.paceRate = normalizedPace;
          if (hasRenderArtifact(segment.render)) markSegmentRenderStale(segment.render);
          markFullRenderStale(project);
        }
        saveProject(project);
        res.json({ project });
        return;
      }

      const stageId = `${Date.now()}`;
      const stagedMaster = resolveSafeSubpath(audioDir, `${segId}.staged_master_${stageId}.wav`);
      const stagedWav = resolveSafeSubpath(audioDir, `${segId}.staged_pace_${stageId}.wav`);
      try {
        if (!fs.existsSync(masterWavPath) && fs.existsSync(wavPath)) {
          // Bootstrap legacy master audio through a temporary file before promotion.
          const inverse = 1 / Math.max(0.75, segment.paceRate);
          await normalizeAudioToWav(wavPath, stagedMaster, inverse);
          promoteFilesWithRollback([{ stagedPath: stagedMaster, targetPath: masterWavPath }]);
        }
        if (!fs.existsSync(masterWavPath)) {
          throw new Error('Master narration audio is missing; regenerate or upload narration first.');
        }
        await normalizeAudioToWav(masterWavPath, stagedWav, newPace);
        const stagedAnalysis = extractWavAnalysis(stagedWav, 24);
        if (!stagedAnalysis.analysis.isSpeechLike) {
          throw new Error(stagedAnalysis.analysis.rejectionReason || 'Paced audio failed speech validation.');
        }
        promoteFilesWithRollback([{ stagedPath: stagedWav, targetPath: wavPath }]);
        const { durationSec, energyEnvelope, analysis } = stagedAnalysis;
      segment.paceRate = Number(newPace.toFixed(2));
      segment.audioUrl = `/api/projects/${project.id}/media/audio/${segId}.wav?v=${Date.now()}`;
      segment.audioAnalysis = analysis;
      segment.actualAudioDurationSec = durationSec;
      segment.energyEnvelope = energyEnvelope;
      segment.subtitles = buildAutoSubtitles(
        segment.script,
        durationSec,
        project.subtitleLanguage,
        energyEnvelope,
      );
      markSegmentRenderStale(segment.render);
      markFullRenderStale(project);

      saveProject(project);
      res.json({ project });
      } finally {
        if (fs.existsSync(stagedMaster)) fs.unlinkSync(stagedMaster);
        if (fs.existsSync(stagedWav)) fs.unlinkSync(stagedWav);
      }
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to adjust audio pacing.' });
    }
  });

  // Upload WAV/MP3 audio for an individual Trio dialogue turn
  app.post('/api/projects/:id/segments/:segId/trio/turns/:turnId/audio', async (req, res) => {
    try {
      const project = getProject(req.params.id);
      if (!project) {
        res.status(404).json({ error: 'Project not found.' });
        return;
      }
      const segId = assertSegmentId(req.params.segId);
      const segment = project.segments[segId];
      if (!segment.trioScene) {
        segment.trioScene = buildDefaultTrioScene(segId, project.subject, project.videoLanguage, segment.targetDurationSec);
      }
      const turn = segment.trioScene.dialogueTurns.find((item) => item.id === req.params.turnId);
      if (!turn) {
        res.status(404).json({ error: 'Dialogue turn not found.' });
        return;
      }

      const dataUrl = String(req.body?.dataUrl ?? '');
      const match = /^data:audio\/([a-zA-Z0-9.+-]+)(?:;[^;]+)*;base64,(.+)$/i.exec(dataUrl);
      if (!match) {
        res.status(400).json({ error: 'Invalid audio payload. Expected base64 audio data URL.' });
        return;
      }

      const projectDir = resolveSafeProjectDir(project.id);
      const audioDir = resolveSafeSubpath(projectDir, 'audio');
      fs.mkdirSync(audioDir, { recursive: true });

      const safeTurnId = turn.id.replace(/[^a-zA-Z0-9_-]/g, '');
      const ext = match[1].includes('wav')
        ? 'wav'
        : match[1].includes('mpeg') || match[1].includes('mp3')
          ? 'mp3'
          : match[1].includes('ogg')
            ? 'ogg'
            : 'webm';
      const rawPath = resolveSafeSubpath(audioDir, `trio_${segId}_${safeTurnId}_upload.${ext}`);
      const turnWavName = `trio_${segId}_${safeTurnId}.wav`;
      const turnWavPath = resolveSafeSubpath(audioDir, turnWavName);
      const stagedWav = resolveSafeSubpath(audioDir, `trio_${segId}_${safeTurnId}.staged.wav`);

      fs.writeFileSync(rawPath, Buffer.from(match[2], 'base64'));
      let parsedAnalysis;
      try {
        await normalizeAudioToWav(rawPath, stagedWav, 1.0);
        parsedAnalysis = extractWavAnalysis(stagedWav, 24);
        if (!parsedAnalysis.analysis.isSpeechLike) {
          throw new Error(
            parsedAnalysis.analysis.rejectionReason ||
              'Turn audio appears to be silence or monotone buzz rather than spoken dialogue.',
          );
        }
        fs.renameSync(stagedWav, turnWavPath);
      } finally {
        if (fs.existsSync(rawPath)) fs.unlinkSync(rawPath);
        if (fs.existsSync(stagedWav)) fs.unlinkSync(stagedWav);
      }

      turn.audioUrl = `/api/projects/${project.id}/media/audio/${turnWavName}?v=${Date.now()}`;
      turn.audioSource = 'uploaded';
      turn.actualAudioDurationSec = parsedAnalysis.durationSec;
      turn.durationSec = Math.max(1.5, Number(parsedAnalysis.durationSec.toFixed(1)));
      turn.energyEnvelope = parsedAnalysis.energyEnvelope;

      saveProject(project);
      res.json({ project });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to upload Trio turn audio.' });
    }
  });

  // Generate per-character Gemini TTS for an individual Trio dialogue turn (FREE-FIRST)
  app.post('/api/projects/:id/segments/:segId/trio/turns/:turnId/tts', async (req, res) => {
    try {
      const project = getProject(req.params.id);
      if (!project) {
        res.status(404).json({ error: 'Project not found.' });
        return;
      }
      const segId = assertSegmentId(req.params.segId);
      const segment = project.segments[segId];
      if (!segment.trioScene) {
        segment.trioScene = buildDefaultTrioScene(segId, project.subject, project.videoLanguage, segment.targetDurationSec);
      }
      const turn = segment.trioScene.dialogueTurns.find((item) => item.id === req.params.turnId);
      if (!turn) {
        res.status(404).json({ error: 'Dialogue turn not found.' });
        return;
      }
      if (!turn.line.trim()) {
        res.status(400).json({ error: 'Turn dialogue line is empty.' });
        return;
      }

      const projectDir = resolveSafeProjectDir(project.id);
      const audioDir = resolveSafeSubpath(projectDir, 'audio');
      fs.mkdirSync(audioDir, { recursive: true });

      const safeTurnId = turn.id.replace(/[^a-zA-Z0-9_-]/g, '');
      const turnWavName = `trio_${segId}_${safeTurnId}.wav`;
      const turnWavPath = resolveSafeSubpath(audioDir, turnWavName);
      const charVoice = segment.trioScene.characters[turn.speaker]?.voiceName ?? 'Charon';
      assertAinunTtsDispatchAllowed({
        providerId: 'gemini',
        language: project.videoLanguage,
        voiceId: charVoice,
        monetizedJob: true,
        paceRate: 1.0,
        expressionStyle: turn.expression,
      });
      await assertProviderCallable('gemini_tts', { allowExperimentalBenchmark: false });

      const result = await generateGeminiTtsNarration({
        text: turn.line,
        language: project.videoLanguage,
        voiceName: charVoice,
        expressionStyle: turn.expression,
        paceRate: 1.0,
        outputWavPath: turnWavPath,
      });

      turn.audioUrl = `/api/projects/${project.id}/media/audio/${turnWavName}?v=${Date.now()}`;
      turn.audioSource = 'gemini_tts';
      turn.actualAudioDurationSec = result.durationSec;
      turn.durationSec = Math.max(1.5, Number(result.durationSec.toFixed(1)));
      turn.energyEnvelope = result.energyEnvelope;

      saveProject(project);
      res.json({ project });
    } catch (err) {
      res.status(502).json({ error: err instanceof Error ? err.message : 'Trio turn TTS generation failed.' });
    }
  });

  // Assemble all voiced Trio turns cleanly into the segment's master WAV + synced cues
  app.post('/api/projects/:id/segments/:segId/trio/assemble-audio', async (req, res) => {
    try {
      const project = getProject(req.params.id);
      if (!project) {
        res.status(404).json({ error: 'Project not found.' });
        return;
      }
      const segId = assertSegmentId(req.params.segId);
      const segment = project.segments[segId];
      if (!segment.trioScene) {
        res.status(400).json({ error: 'Trio scene is not configured on this segment.' });
        return;
      }

      const projectDir = resolveSafeProjectDir(project.id);
      const audioDir = resolveSafeSubpath(projectDir, 'audio');
      fs.mkdirSync(audioDir, { recursive: true });

      const voicedTurns = segment.trioScene.dialogueTurns
        .map((turn) => {
          const safeTurnId = turn.id.replace(/[^a-zA-Z0-9_-]/g, '');
          const wavPath = resolveSafeSubpath(audioDir, `trio_${segId}_${safeTurnId}.wav`);
          return { turn, wavPath };
        })
        .filter((item) => fs.existsSync(item.wavPath) && fs.statSync(item.wavPath).size > 44);

      if (voicedTurns.length === 0) {
        res.status(400).json({ error: 'No voiced Trio dialogue turns found. Upload WAV or generate TTS on at least one turn first.' });
        return;
      }

      const masterWavPath = resolveSafeSubpath(audioDir, `${segId}_master.wav`);
      const finalWavPath = resolveSafeSubpath(audioDir, `${segId}.wav`);
      const stagedMaster = resolveSafeSubpath(audioDir, `${segId}.staged_trio_master.wav`);
      const gapWavPath = resolveSafeSubpath(audioDir, `trio_gap_${segId}.wav`);
      const gapSec = 0.18;

      try {
        if (voicedTurns.length === 1) {
          fs.copyFileSync(voicedTurns[0].wavPath, stagedMaster);
        } else {
          await execFileAsync('ffmpeg', [
            '-y',
            '-f',
            'lavfi',
            '-i',
            `anullsrc=r=24000:cl=mono`,
            '-t',
            String(gapSec),
            '-c:a',
            'pcm_s16le',
            gapWavPath,
          ]);

          const ffmpegArgs = ['-y'];
          const inputLabels: string[] = [];
          voicedTurns.forEach((vt, idx) => {
            ffmpegArgs.push('-i', vt.wavPath);
            inputLabels.push(`[${idx * 2}:a]`);
            if (idx < voicedTurns.length - 1) {
              ffmpegArgs.push('-i', gapWavPath);
              inputLabels.push(`[${idx * 2 + 1}:a]`);
            }
          });
          const concatInputs = inputLabels.join('');
          ffmpegArgs.push(
            '-filter_complex',
            `${concatInputs}concat=n=${inputLabels.length}:v=0:a=1[outa]`,
            '-map',
            '[outa]',
            '-ar',
            '24000',
            '-ac',
            '1',
            '-c:a',
            'pcm_s16le',
            stagedMaster,
          );
          await execFileAsync('ffmpeg', ffmpegArgs);
        }

        await normalizeAudioToWav(stagedMaster, finalWavPath, segment.paceRate);
        fs.renameSync(stagedMaster, masterWavPath);
      } finally {
        if (fs.existsSync(gapWavPath)) fs.unlinkSync(gapWavPath);
        if (fs.existsSync(stagedMaster)) fs.unlinkSync(stagedMaster);
      }

      const assembled = extractWavAnalysis(finalWavPath, 24);
      if (!assembled.analysis.isSpeechLike) {
        throw new Error(assembled.analysis.rejectionReason || 'Assembled Trio audio failed speech validation.');
      }

      // Build sequential turn-aligned subtitle cues so captions match every Trio character's turn
      const assembledCues: SubtitleCue[] = [];
      let cursorSec = 0;
      const pace = Math.max(0.75, segment.paceRate);
      for (let i = 0; i < voicedTurns.length; i++) {
        const vt = voicedTurns[i];
        const info = extractWavAnalysis(vt.wavPath, 24);
        const scaledTurnDur = info.durationSec / pace;
        vt.turn.actualAudioDurationSec = Number(scaledTurnDur.toFixed(3));
        vt.turn.durationSec = Math.max(1.5, Number(scaledTurnDur.toFixed(1)));
        vt.turn.energyEnvelope = info.energyEnvelope;

        const startSec = Number(cursorSec.toFixed(2));
        const endSec = Number(
          (i === voicedTurns.length - 1 ? assembled.durationSec : cursorSec + scaledTurnDur).toFixed(2),
        );
        const turnSubChunks = buildAutoSubtitles(
          vt.turn.line,
          Math.max(0.5, endSec - startSec),
          project.subtitleLanguage,
        );
        turnSubChunks.forEach((cue) => {
          assembledCues.push({
            id: `cue-${assembledCues.length + 1}`,
            startSec: Number((startSec + cue.startSec).toFixed(2)),
            endSec: Number(Math.min(endSec, startSec + cue.endSec).toFixed(2)),
            text: cue.text,
          });
        });

        cursorSec += scaledTurnDur + gapSec / pace;
      }

      const allTts = voicedTurns.every((vt) => vt.turn.audioSource === 'gemini_tts');
      segment.audioUrl = `/api/projects/${project.id}/media/audio/${segId}.wav?v=${Date.now()}`;
      segment.audioSource = allTts ? 'gemini_tts' : 'uploaded';
      segment.audioScriptHash = null;
      segment.audioAnalysis = assembled.analysis;
      segment.actualAudioDurationSec = assembled.durationSec;
      segment.energyEnvelope = assembled.energyEnvelope;
      segment.lipSyncMethod = 'audio_energy_rms';
      if (segId === 'main' || !segment.masterBlueprintLocked) {
        segment.script = voicedTurns.map((vt) => vt.turn.line.trim()).filter(Boolean).join(' ');
      }
      segment.subtitles = assembledCues;
      segment.render.verified = false;
      segment.render.stale = Boolean(segment.render.mp4Url);
      segment.render.encodingStatus = segment.render.mp4Url ? 'stale' : 'not_rendered';
      project.fullRender.verified = false;
      if (project.fullRender.mp4Url) project.fullRender.encodingStatus = 'stale';

      saveProject(project);
      res.json({ project });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to assemble Trio audio.' });
    }
  });

  // Receive deterministic browser-rendered frame batch for a segment
  app.post('/api/projects/:id/segments/:segId/frames', (req, res) => {
    try {
      const project = getProject(req.params.id);
      if (!project) {
        res.status(404).json({ error: 'Project not found.' });
        return;
      }
      const segId = assertSegmentId(req.params.segId);
      const batchId = String(req.body?.batchId ?? 'default').replace(/[^a-zA-Z0-9_-]/g, '');
      const reset = Boolean(req.body?.reset);
      const frames = Array.isArray(req.body?.frames) ? req.body.frames : [];

      const projectDir = resolveSafeProjectDir(project.id);
      const framesDir = resolveSafeSubpath(projectDir, 'render', `frames_${segId}_${batchId}`);
      if (reset && fs.existsSync(framesDir)) {
        fs.rmSync(framesDir, { recursive: true, force: true });
      }
      fs.mkdirSync(framesDir, { recursive: true });

      for (const item of frames) {
        const index = Number(item?.index);
        const dataUrl = String(item?.dataUrl ?? '');
        const b64 = dataUrl.replace(/^data:image\/jpeg;base64,/i, '');
        if (!Number.isInteger(index) || index < 0 || !b64) continue;
        const fileName = `frame_${String(index).padStart(5, '0')}.jpg`;
        fs.writeFileSync(resolveSafeSubpath(framesDir, fileName), Buffer.from(b64, 'base64'));
      }

      res.json({ ok: true, count: frames.length });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Failed to store frames.' });
    }
  });

  // Render an individual segment to MP4 + 3GP and run ffprobe QC
  app.post('/api/projects/:id/segments/:segId/render', async (req, res) => {
    let project: VideoProject | null = null;
    let segId: SegmentId | null = null;
    try {
      project = getProject(req.params.id);
      if (!project) {
        res.status(404).json({ error: 'Project not found.' });
        return;
      }
      segId = assertSegmentId(req.params.segId);
      const batchId = req.body?.batchId ? String(req.body.batchId).replace(/[^a-zA-Z0-9_-]/g, '') : null;
      const fps = Number(req.body?.fps ?? 24);

      const projectDir = resolveSafeProjectDir(project.id);
      const framesDir = batchId
        ? resolveSafeSubpath(projectDir, 'render', `frames_${segId}_${batchId}`)
        : null;

      try {
        const result = await renderSegmentVideos({
          project,
          segmentId: segId,
          framesDir,
          fps,
        });

        const vStamp = Date.now();
        project.segments[segId].render = {
          mp4Url: `/api/projects/${project.id}/media/render/${segId}.mp4?v=${vStamp}`,
          threeGpUrl: `/api/projects/${project.id}/media/render/${segId}.3gp?v=${vStamp}`,
          srtUrl: `/api/projects/${project.id}/media/subtitles/${segId}.srt?v=${vStamp}`,
          mp4FileSizeBytes: result.mp4Probe.fileSizeBytes,
          threeGpFileSizeBytes: result.threeGpProbe.fileSizeBytes,
          actualRenderedDurationSec: result.mp4Probe.durationSec,
          audioDurationSec: result.mp4Probe.audioDurationSec,
          videoFrameCount: result.mp4Probe.videoFrameCount,
          mp4Resolution:
            result.mp4Probe.width && result.mp4Probe.height
              ? `${result.mp4Probe.width}x${result.mp4Probe.height}`
              : null,
          threeGpResolution:
            result.threeGpProbe.width && result.threeGpProbe.height
              ? `${result.threeGpProbe.width}x${result.threeGpProbe.height}`
              : null,
          mp4Codec: result.mp4Probe.videoCodec,
          threeGpCodec: result.threeGpProbe.videoCodec,
          audioCodec: result.mp4Probe.audioCodec,
          renderedAt: new Date().toISOString(),
          renderMethod: result.renderMethod,
          encodingStatus: 'verified',
          encodingError: null,
          verified: true,
          stale: false,
        };
        project.fullRender.verified = false;
        if (project.fullRender.mp4Url) project.fullRender.encodingStatus = 'stale';
        project.qualityReport = await runQualityControl(project);
        saveProject(project);
        res.json({ project });
      } finally {
        if (framesDir && fs.existsSync(framesDir)) {
          fs.rmSync(framesDir, { recursive: true, force: true });
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Segment render failed.';
      if (project && segId) {
        const failedSegmentRender = project.segments[segId].render;
        failedSegmentRender.verified = false;
        failedSegmentRender.stale = Boolean(failedSegmentRender.mp4Url || failedSegmentRender.threeGpUrl);
        failedSegmentRender.encodingStatus = 'failed';
        failedSegmentRender.encodingError = msg;

        // A failed segment render cannot leave an earlier Full Video marked as current.
        invalidateFullRenderAfterSegmentFailure(project);

        project.qualityReport = await runQualityControl(project).catch(() => project!.qualityReport);
        saveProject(project);
      }
      res.status(500).json({ error: msg, project });
    }
  });

  // Render complete project (Opening + Materi Utama + Closing -> MP4 & 3GP) + QC
  app.post('/api/projects/:id/render-full', async (req, res) => {
    let project: VideoProject | null = null;
    try {
      project = getProject(req.params.id);
      if (!project) {
        res.status(404).json({ error: 'Project not found.' });
        return;
      }
      const result = await renderFullProjectVideo(project);
      const vStamp = Date.now();
      project.fullRender = {
        mp4Url: `/api/projects/${project.id}/media/render/full.mp4?v=${vStamp}`,
        threeGpUrl: `/api/projects/${project.id}/media/render/full.3gp?v=${vStamp}`,
        srtUrl: `/api/projects/${project.id}/media/subtitles/full.srt?v=${vStamp}`,
        mp4FileSizeBytes: result.mp4Probe.fileSizeBytes,
        threeGpFileSizeBytes: result.threeGpProbe.fileSizeBytes,
        actualRenderedDurationSec: result.mp4Probe.durationSec,
        audioDurationSec: result.mp4Probe.audioDurationSec,
        videoFrameCount: result.mp4Probe.videoFrameCount,
        mp4Resolution:
          result.mp4Probe.width && result.mp4Probe.height
            ? `${result.mp4Probe.width}x${result.mp4Probe.height}`
            : null,
        threeGpResolution:
          result.threeGpProbe.width && result.threeGpProbe.height
            ? `${result.threeGpProbe.width}x${result.threeGpProbe.height}`
            : null,
        mp4Codec: result.mp4Probe.videoCodec,
        threeGpCodec: result.threeGpProbe.videoCodec,
        audioCodec: result.mp4Probe.audioCodec,
        encodingStatus: 'verified',
        encodingError: null,
        renderedAt: new Date().toISOString(),
        verified: true,
      };
      project.qualityReport = await runQualityControl(project);
      saveProject(project);
      res.json({ project });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Full video render failed.';
      if (project) {
        project.fullRender.verified = false;
        project.fullRender.encodingStatus = 'failed';
        project.fullRender.encodingError = msg;
        project.qualityReport = await runQualityControl(project).catch(() => project!.qualityReport);
        saveProject(project);
      }
      res.status(500).json({ error: msg, project });
    }
  });

  // Explicit QC verification pass on demand
  app.post('/api/projects/:id/qc/verify', async (req, res) => {
    try {
      const project = getProject(req.params.id);
      if (!project) {
        res.status(404).json({ error: 'Project not found.' });
        return;
      }
      project.qualityReport = await runQualityControl(project);
      saveProject(project);
      res.json({ project });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'QC verification failed.' });
    }
  });

  // Safe media preview & download endpoint
  app.get('/api/projects/:id/media/:folder/:filename', (req, res) => {
    try {
      const folder = req.params.folder;
      if (!['audio', 'render', 'subtitles'].includes(folder)) {
        res.status(400).json({ error: 'Invalid media folder.' });
        return;
      }
      const projectDir = resolveSafeProjectDir(req.params.id);
      const safeName = path.basename(req.params.filename);
      const filePath = resolveSafeSubpath(projectDir, folder, safeName);
      if (!fs.existsSync(filePath)) {
        res.status(404).json({ error: 'Media file not found.' });
        return;
      }
      if (req.query.download === '1') {
        res.download(filePath, safeName);
        return;
      }
      res.sendFile(filePath);
    } catch {
      res.status(400).json({ error: 'Invalid media path.' });
    }
  });

  // Ensure unmatched /api/* routes always return JSON rather than SPA HTML
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Ensure middleware/body-parser errors on /api/* always return JSON rather than Express HTML
  app.use('/api', (err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    const errObj = err as { status?: number; statusCode?: number } | null;
    const rawStatus = errObj?.status ?? errObj?.statusCode;
    const status = typeof rawStatus === 'number' && rawStatus >= 400 && rawStatus < 600 ? rawStatus : 500;
    const message = err instanceof Error && err.message ? err.message : 'Internal server error.';
    res.status(status).json({ error: message });
  });

  if (options.includeFrontend !== false && process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  } else if (options.includeFrontend !== false) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  return app;
}

async function startServer() {
  const app = await createApp();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LYCEUM | IX V2 Studio Server running on http://0.0.0.0:${PORT}`);
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  startServer().catch((err) => {
    console.error('Failed to start LYCEUM | IX V2 server:', err);
    process.exit(1);
  });
}
