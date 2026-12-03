# Voice Worker Runtime Compatibility Audit

Date: 2026-12-01
Branch: `ainun/voice-orchestrator-tests`
Audited HEAD: `7b467eaf3cf2f14103b08baab8f3a30f3c104f37`

## Verified state

- CI run `46472813190` for the audited HEAD completed successfully. Every job step passed, including TypeScript validation, local-auth tests, orchestration and HTTP tests, mock worker integration, PSD/PNG/pivot validators, timeline checks, and production build.
- The mock integration launches the real coordinator and worker against a loopback mock `POST /synthesize` endpoint. It proves credential-authenticated heartbeat, claim, WAV completion/persistence, failure reporting, revocation, and shutdown.
- This is not evidence that a real Kokoro or Piper runtime is installed, reachable, or protocol-compatible.

## Current contract observed in source

- Queue candidates are limited to `kokoro-tts` and `piper-tts`.
- A queued job currently carries `providerId`, `text`, and a hard-coded language `id` (Indonesian). There is no job-level voice ID, pace, expression/style, or pronunciation dictionary field.
- The worker calls the configured local service at `POST /synthesize` with `providerId`, `text`, `language`, and `format: "wav"`.
- The worker expects JSON containing `audioBase64` and `format: "wav"`; optional metadata includes sample rate, channels, duration, voice ID, and model version.
- The mock fixture exercises only the Kokoro provider ID. It does not verify Piper behavior, actual model loading, voice availability, multilingual synthesis, or audio quality.
- Coordinator WAV validation is structural (RIFF/WAVE and chunk boundaries). It does not validate PCM encoding, sample alignment, or audible speech. The downstream audio analysis code expects uncompressed integer PCM, 16-bit samples, and valid block alignment.

## Compatibility gaps — not production-ready

1. **Provider adapters:** Kokoro and Piper do not yet have independently verified adapters or version-pinned runtime contracts. A generic `/synthesize` endpoint alone does not establish either runtime's native API compatibility.
2. **Language and voice selection:** jobs are Indonesian-only and cannot request a specific voice. Runtime voice IDs are returned as output metadata, not selected as input.
3. **Speech controls:** pace and expression/style are absent from the distributed job schema and worker request.
4. **Audio acceptance:** enforce a documented PCM WAV profile before marking a job usable by downstream analysis; at minimum validate codec/bit depth/block alignment and explicitly normalize accepted audio to the studio's target profile where appropriate.
5. **Coverage:** add separate adapter contract fixtures for Kokoro and Piper, including unsupported language/voice errors, malformed response bodies, invalid base64, oversized payloads, timeout/abort, and valid/invalid WAV cases.
6. **Quality and throughput:** no real synthesis latency, RTF, memory, concurrency, pronunciation, or speech-quality benchmark has been measured.

## Required next implementation sequence

1. Define a provider-neutral synthesis request/response schema with explicit language, voice selection, pace, output format, and optional expression controls. Keep defaults backward-compatible only where they are explicit.
2. Implement separate Kokoro and Piper adapters behind that schema; pin/document the supported local runtime versions and their actual native endpoints.
3. Add adapter contract tests using deterministic fixtures for each provider before wiring either runtime to a live worker.
4. Harden audio acceptance to match downstream PCM requirements and add negative fixtures.
5. Only after those tests pass, perform an opt-in local smoke test with an already-installed runtime. Do not download model weights, expose a worker publicly, use cloud services, or activate paid APIs without CEO approval.

## Guardrails

- FREE-FIRST; no paid API, hosted inference, cloud benchmark, or model download.
- Keep worker credentials private and provisioned only through the authenticated admin flow.
- No merge to `main`, deployment, release, or production activation without explicit CEO approval.
- Status remains: mock integration verified; real Kokoro/Piper compatibility and production readiness **NOT VERIFIED**.
