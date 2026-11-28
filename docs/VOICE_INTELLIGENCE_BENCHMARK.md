# AINUN VOICE INTELLIGENCE — Benchmark Lab

## Scope
A provider registry and controlled evaluation workflow for LYCEUM | IX. The registry is a discovery catalogue, not proof that providers are connected, available, free, or production-ready.

## Current integration boundary
- Existing narration generation remains on the current Gemini endpoint until an adapter is explicitly implemented and validated.
- The registry and Voice Lab UI are implemented. Benchmark scores can now be entered manually and are persisted in `storage/voice-benchmark-results.json` through `/api/voice/benchmarks`.
- The weighted score is calculated server-side from the five rubric dimensions. This is a human-entered scorecard, not an automated audio benchmark or audio upload/playback feature.
- The current phase does not change the MP4, subtitle, WAV normalization, duration, or lip-sync pipeline.
- No provider is activated by default. No external API is called by listing the registry.
- Secrets must remain server-side in environment variables. Never return key values from health or registry endpoints.

## Initial six candidates
1. Google Cloud Text-to-Speech
2. ElevenLabs
3. Microsoft Azure AI Speech
4. PROSA.ai
5. Kokoro TTS
6. Piper TTS

Gemini is retained as a control sample. The six candidates are not yet connected.

## Benchmark protocol
Use the exact same approved Pak Guru Aidan script, language, text, and requested delivery profile for every provider. Preserve the official opening and closing scripts; use a separately approved neutral benchmark paragraph if those scripts are too long.

Record per sample:
- provider/model/voice and model version
- language and locale
- request date, latency, success/failure and retry count
- audio format, sample rate, channels, measured duration and file size
- Indonesian pronunciation (1–10)
- naturalness/prosody (1–10)
- character fit for Pak Guru Aidan (1–10)
- comedic timing and expressive control (1–10)
- artifact/noise assessment (1–5; higher is cleaner)
- human reviewer notes and consent/source of any cloned voice
- price/quota at test time and applicable license/terms URL

Suggested weighted score: pronunciation 30%, naturalness 25%, character fit 20%, expressive/comedic control 15%, audio cleanliness 10%. Latency, cost, reliability and license are separate gate checks, not hidden in the quality score.

## Implemented in the feature branch\n- 30-provider discovery registry and six initial priorities.
- Stable `TtsProviderAdapter` interface, with the existing Gemini TTS path wrapped as the only validated production adapter.\n- Read-only provider metadata endpoint (`GET /api/voice/providers`).\n- Manual score entry and history endpoints (`GET/POST /api/voice/benchmarks`).\n- Server-side weighted score calculation and JSON persistence.\n- Voice Lab UI for rubric entry and result history.\n- GitHub Actions workflow for TypeScript and production-build checks.\n\nThe scorecard stores provider, sample label, Indonesian locale, five scores (1–10), optional latency, notes, weighted score, and timestamp. It does not claim that an audio sample exists.\n\n## Production gates
A provider may only become eligible for production when:
1. Indonesian speech has been listened to and approved by a human reviewer.
2. The model, voice, API, and any voice asset license permit the intended commercial use.
3. Price, free quota, rate limits, data retention and privacy terms are reviewed.
4. WAV normalization and speech validation pass.
5. Audio duration, subtitle timing and RMS lip-sync pass on Opening, Materi Utama and Closing.
6. A failed provider can fall back without corrupting project state or replacing a valid prior audio file.

## Free-first policy
Prefer local/open-weight options only after license and hardware checks. A free trial is not assumed to grant commercial rights. Cloud billing must never be enabled automatically. Credentials are optional per provider and must be stored as server environment secrets.

## Status vocabulary
- `catalog_only`: listed, not integrated or tested.
- `candidate_for_benchmark`: prioritized for a future controlled test; not yet connected.
- `needs_license_review`: do not use in production until license review is complete.

## Benchmark report export
- The Voice Lab provides a CSV download at `/api/voice/benchmarks/export.csv`.
- Export includes human-entered scores, weighted score, latency, notes, provider ID and timestamps.
- CSV cells are quoted and spreadsheet-formula prefixes are neutralized to reduce formula-injection risk.
- Export is a report of recorded manual evaluations; it is not an automatic judgement of voice quality.

## Next engineering steps
1. Build provider adapters behind a stable interface.
2. Add explicit per-provider opt-in and credential presence checks (never expose secrets).
3. Add benchmark job/sample persistence and side-by-side audio playback.
4. Add score entry and exportable report.
5. Integrate approved providers into the existing segment TTS flow while retaining the current audio QC pipeline.


## Hybrid automatic + distributed parallel architecture (CEO-approved)

### Hybrid automatic routing
- The coordinator reports the current validated production provider as Gemini only.
- No unvalidated provider is eligible for automatic production routing. The fallback list is intentionally empty until another adapter passes the production gates.
- Cloud provider calls remain disabled; no credentials, billing, or paid API access are enabled by this implementation.
- This is a safe routing foundation, not yet an automatic multi-provider TTS failover engine.

### Distributed benchmark workers
- Added a persistent coordinator state file at `storage/voice-orchestration.json`.
- Workers register/update through `POST /api/voice/nodes/heartbeat`, advertise provider capabilities, and report bounded concurrency. A worker can claim only jobs for provider IDs it explicitly advertises; an empty capability list claims nothing.
- Authorized workers claim queued benchmark jobs through `POST /api/voice/jobs/claim` and submit completion through `POST /api/voice/jobs/:jobId/complete`.
- Benchmark jobs are explicit and independent; they do not change project narration or the production TTS provider.
- Job leases expire after five minutes, can be renewed by the assigned worker during long synthesis through `POST /api/voice/jobs/:jobId/renew`, and are returned to the queue if a worker disappears.
- Worker endpoints require `AINUN_VOICE_NODE_TOKEN` (minimum 32 characters), supplied as `x-ainun-node-token`. Keep it in server-side environment configuration only; never place it in browser code or commit it to Git.
- Worker endpoints return HTTP 503 until the token is configured. The public status endpoint exposes operational metadata only, not the token.

### Current limits and safety
- The coordinator and API are implemented, but no worker agent/runtime has been deployed or connected yet. Therefore distributed execution is not live until a trusted node is configured and sends heartbeats.
- A worker's advertised capability is a routing hint, not proof that a model is installed, licensed, or capable of Indonesian speech. Validate those facts on the worker before executing a job.
- The first worker protocol is for benchmark jobs only. It does not accept arbitrary shell commands, files, or project TTS replacement requests.
- State is stored in a local JSON file and is intended for the current single-server deployment. Multi-instance deployments need a shared transactional queue/database before scaling.
- Node authentication uses one shared secret. Rotate it if exposed and use HTTPS for all remote worker traffic. HTTP is accepted only on loopback for local development.
- The coordinator does not implement parallel audio generation, audio upload/playback, automatic audio scoring, or production routing to Kokoro/Piper yet.


## Local worker agent and WAV sample transport

### Worker agent
Start the trusted node agent with `npm run worker:voice` after installing project dependencies. Configure these environment variables on the worker host only:

- `AINUN_VOICE_NODE_URL`: HTTPS URL of the LYCEUM server (plain HTTP is allowed only for localhost/loopback development).
- `AINUN_VOICE_NODE_TOKEN`: same strong secret configured on the server; minimum 32 characters.
- `AINUN_VOICE_NODE_ID`: stable node ID (letters, digits, underscore, hyphen).
- `AINUN_VOICE_NODE_NAME`: human-readable machine name.
- `AINUN_LOCAL_TTS_URL`: HTTPS URL of a remote inference service, or HTTP only when the service is on localhost/loopback.
- `AINUN_VOICE_CAPABILITIES`: comma-separated provider IDs actually installed and verified on that node, for example `kokoro` or `piper`.
- `AINUN_VOICE_MAX_CONCURRENCY`: bounded number of job loops (1–4; set according to available CPU/GPU memory).
- Optional polling: `AINUN_VOICE_POLL_MS` and `AINUN_VOICE_HEARTBEAT_MS`.

The worker sends heartbeats, claims jobs only for advertised capabilities, renews its five-minute job lease every 60 seconds during synthesis, calls the configured local inference service, and reports success/failure. It never downloads model weights, runs arbitrary shell commands, or calls cloud TTS providers.

### Local inference service contract
The worker calls `POST {AINUN_LOCAL_TTS_URL}/synthesize` with JSON:
`{ "providerId": "kokoro", "text": "...", "language": "id", "format": "wav" }`

The local service must return JSON containing:
`{ "audioBase64": "...", "format": "wav", "sampleRate": 24000, "channels": 1, "durationSec": 4.2, "voiceId": "...", "modelVersion": "..." }`

Only WAV is accepted by the coordinator. WAV samples are validated (RIFF/WAVE header, 44-byte minimum, 15 MB maximum), stored under `storage/voice-benchmark-audio`, and the base64 payload is stripped before job metadata is persisted. The sample is available to the app at `/api/voice/benchmarks/audio/{job-id}.wav`.

### Deployment sequence
1. Configure `AINUN_VOICE_NODE_TOKEN` on the LYCEUM server using the hosting provider's secret manager. Do not commit it.
2. Deploy a local inference service for a provider whose model, voice and commercial license have been reviewed. Bind it to localhost or a trusted private network; do not expose it publicly without TLS and network controls.
3. Configure the worker environment variables and run `npm run worker:voice` on the same host/network as the inference service.
4. Confirm the node appears online in `GET /api/voice/orchestration/status`.
5. Queue a benchmark job for a provider ID advertised by that node. Verify the WAV sample, duration, pronunciation and metadata manually before entering a score.
6. Start with concurrency 1. Increase only after checking RAM/VRAM, queue stability and audio quality.

### Important operational note
This repository now includes the worker agent and a generic inference-service contract, not a bundled Kokoro/Piper model server. The model runtime and weights are separate deployment components. Do not advertise a capability until the matching local model and voice are installed, licensed and tested for Indonesian. The worker agent has not been deployed from this repository automatically.


### Queueing benchmark jobs
An authorized operator can enqueue a benchmark job without exposing the worker token to the browser:
`AINUN_VOICE_NODE_URL=https://your-lyceum-host AINUN_VOICE_NODE_TOKEN=<server-secret> npm run voice:queue -- kokoro "Teks benchmark yang telah disetujui"`

The CLI sends the job to the protected server endpoint. The status endpoint redacts benchmark text; it returns job IDs, provider/status metadata and result metadata only. Treat audio sample URLs as internal project data and use HTTPS.
