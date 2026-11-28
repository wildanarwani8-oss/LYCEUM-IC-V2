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

## Next engineering steps
1. Build provider adapters behind a stable interface.
2. Add explicit per-provider opt-in and credential presence checks (never expose secrets).
3. Add benchmark job/sample persistence and side-by-side audio playback.
4. Add score entry and exportable report.
5. Integrate approved providers into the existing segment TTS flow while retaining the current audio QC pipeline.
