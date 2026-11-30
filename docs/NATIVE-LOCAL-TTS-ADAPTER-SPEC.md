# Native Local TTS Adapter Protocol Specification

Date: 2026-12-01
Scope: native HTTP adapter implementation and deterministic fixture verification; no runtime installation or activation.

## Why separate adapters are required

The current coordinator/worker bridge uses a project-owned JSON contract at `POST /synthesize`. That is useful for deterministic integration tests, but it is not the native API of either KokoroTTS or Piper. Each provider must have its own HTTP adapter and response parser.

## KokoroTTS adapter candidate

Reference: upstream `hangry-labs/kokoroTTS` README and API documentation.

- Local server default shown by upstream: `http://localhost:7860`.
- OpenAI-compatible synthesis: `POST /v1/audio/speech`.
- Request fields documented: `model: "kokoro"`, `input` (text), `voice`, `speed`, and `response_format: "wav"`.
- Response is audio bytes, not the worker's current JSON `audioBase64` object.
- Native endpoint `POST /tts/generate` is also documented; it returns WAV by default and supports `voice`, `output_format`, and `tempo`.
- Voice inventory can be queried from the upstream voices endpoint; voice IDs select language/accent families. The currently documented 173-voice catalogue covers American/British English, Japanese, Mandarin, Spanish, French, Hindi, Italian, Brazilian Portuguese, German and Vietnamese. Indonesian and Sundanese are not listed in that catalogue.
- Natural-language `expressionStyle` instructions are not supported by the OpenAI-compatible endpoint. Do not send them as if they were supported. If style mapping is later implemented, it must use explicitly supported native controls/SSML and be fixture-tested.

Proposed adapter mapping:
- `text` → `input`
- `voiceId` → `voice` (required; no fabricated default voice)
- `paceRate` → `speed`
- `response_format` → `wav`
- `language` is not a free-form API field; validate the selected voice's language through the installed server's voice inventory before synthesis.

## Piper HTTP adapter candidate

Reference: upstream `piper-tts` `docs/API_HTTP.md`.

- Installable HTTP extra and server command are documented upstream, but installation/download is outside this change and requires CEO approval.
- Default server port shown: `5000`.
- Synthesis: `POST /` with JSON `text` (required), optional `voice`, `speaker`, `speaker_id`, `length_scale`, `noise_scale`, and `noise_w_scale` (current `hawkhai/piper-tts` HTTP server).
- Response is raw WAV bytes, not JSON base64.
- Voice inventory: `GET /voices`.
- The configured voice/model determines available language; verify the selected voice against the installed server's inventory.

Proposed adapter mapping:
- `text` → `text`
- `voiceId` → `voice` (required by this adapter; never rely on Piper's implicit default voice)
- `paceRate` → `length_scale = 1 / paceRate`. Piper's length scale controls phoneme duration (larger means longer/slower); the inverse mapping is fixture-tested. The worker's existing pace bounds remain 0.75–1.5.
- Response bytes must be treated as WAV and validated before upload.

## Implemented adapter contract (fixture-tested)

- `scripts/native-local-tts-adapters.ts` provides independent Kokoro and Piper HTTP adapters.
- Kokoro: `GET /tts/voices`, then `POST /v1/audio/speech` with `model`, `input`, `voice`, `speed`, `response_format: wav`; response must be raw WAV bytes.
- Piper: `GET /voices`, then `POST /` with `text`, explicit `voice`, and reciprocal `length_scale`; response must be raw WAV bytes. The current upstream Flask handler may label raw bytes as `text/html`; the adapter accepts that MIME only for Piper and still requires strict PCM16 RIFF/WAVE validation.
- Both adapters require an explicit `voiceId`, verify the selected voice's advertised language against the job language, reject unknown/mismatched/undocumented language metadata, and accept only `expressionStyle=neutral` because no expressive style mapping is implemented.
- Both enforce loopback-or-HTTPS URLs, bounded requests, 15 MB response limit, raw audio content type, and structurally valid PCM16 WAV.
- Worker routing uses `AINUN_KOKORO_URL` and `AINUN_PIPER_URL`; Kokoro may use a separate optional `AINUN_KOKORO_API_KEY`. Coordinator node credentials are never forwarded to either runtime. The legacy project mock bridge is only available with explicit `AINUN_LOCAL_TTS_PROTOCOL=project-json-v1`.
- Fixture suite: `bun run test:native-local-tts` (no runtime, model, download, or external network required).

## Shared acceptance requirements

1. Native adapters must use separate configured base URLs, never guess a provider from a generic URL.
2. Require HTTPS outside loopback and retain per-node coordinator credentials; never forward coordinator credentials to TTS runtimes.
3. Enforce request timeout, response size limits, content type, and non-empty WAV bytes.
4. Parse the returned WAV profile and require uncompressed integer PCM 16-bit with valid block alignment before marking a job complete; normalize only in an explicitly tested local step if needed.
5. Validate requested voice and language against the provider's actual local voice inventory. Return a clear unsupported-language/voice error rather than silently using a default.
6. `expressionStyle` is currently metadata for the bridge contract. Native Kokoro/Piper adapters must reject unsupported style values or define a tested mapping; never silently claim expressive control.
7. Add deterministic fixtures for native request payloads, raw WAV response handling, provider errors, missing voices, unsupported language, timeout, oversized response and malformed WAV.
8. Do not download model weights, install dependencies, launch runtimes, or run real synthesis without CEO approval.

## Current status

- Project-owned mock bridge: verified in CI, including language/voice/pace/style forwarding.
- Native KokoroTTS adapter: implemented and fixture-tested; real local compatibility, voice catalogue metadata and language coverage remain not verified.
- Native Piper adapter: implemented and fixture-tested; real local compatibility, installed voice inventory and language coverage remain not verified.
- Indonesian/Sundanese voice availability: not verified for either installed runtime.
- Production TTS remains the existing validated Gemini adapter; no fallback is enabled by this research.


## 2026-12-01 — Upstream protocol and language catalogue audit

- Re-checked current upstream documentation and source:
  - KokoroTTS documents `GET /tts/voices` and `POST /v1/audio/speech`; its currently listed 173 voices cover English, Japanese, Mandarin, Spanish, French, Hindi, Italian, Brazilian Portuguese, German and Vietnamese. Indonesian (`id`) and Sundanese (`su`) are not listed.
  - Piper HTTP server source exposes `GET /voices` for locally downloaded voice configs and `POST /` for synthesis. The official voice catalogue lists Indonesian (`id_ID`) but not Sundanese. `/voices` is the installed/local inventory, not a promise that every catalogue entry exists on a user's machine.
  - Piper's HTTP handler returns raw WAV bytes from a Flask route. Because it returns bytes directly, Flask may label the response `text/html`; adapter now tolerates this provider-specific MIME only after validating the payload as strict PCM16 RIFF/WAVE.
- Corrected Piper native synthesis route from the previously incorrect `/synthesize` to `/`.
- Expanded fixtures to model a realistic Piper voice config with `language.code = id_ID`, verify Indonesian language normalization/routing, reject Sundanese routing against an Indonesian-only installed inventory, and accept raw Piper WAV bytes with Flask's possible default MIME.
- No live endpoint was queried; no runtime, model, package, service, or download was installed or activated. Fixture tests remain mocked HTTP tests.
- Source references:
  - Kokoro API/catalogue: https://github.com/hangry-labs/kokoroTTS/blob/main/kokorotts/README.md
  - Piper HTTP API and implementation: https://github.com/hawkhai/piper-tts/blob/main/docs/API_HTTP.md and https://github.com/hawkhai/piper-tts/blob/main/src/piper/http_server.py
  - Piper voice catalogue: https://github.com/hawkhai/piper-tts/blob/main/docs/VOICES.md


## 2026-12-01 — Proposed Laras and Qwen Sunda adapter design

See `docs/LOCAL-TTS-PROVIDER-ADAPTER-CONTRACTS.md` for the complete provider-neutral interface, Laras HTTP mapping, proposed Qwen local companion boundary, normalized errors, license manifest and deterministic mocked fixture matrix.

- Laras is an Indonesian-only HTTP provider candidate: `GET /health`, `POST /tts`, explicit bounded `takes`, configured server-side voice path, 24 kHz mono PCM16 WAV. Arbitrary caller-supplied voice paths are forbidden. Streaming is deferred. Pace control is not documented and must reject non-default values.
- Qwen Sunda does not document a native HTTP endpoint in the fine-tune card. The proposed boundary is an AINUN-owned local companion wrapper around a pinned Python engine API; this is a design, not an upstream protocol. Require explicit `su` and `sunda_speaker`, never `auto`; verify the actual API because the fine-tune sample points at an Indonesian repository ID.
- Add a hard license manifest gate (`approved|blocked|unknown`) before provider registration. Piper official News TTS is blocked by linked CC-BY-NC-SA 4.0 dataset; Indo Goreng is unknown because no license is specified; Qwen Sunda requires legal review of SLR44 CC-BY-SA 4.0 vs declared Apache-2.0 fine-tune.
- This is documentation and mocked fixture design only. No provider implementation, dependency installation, model loading, network request, local service or synthesis is part of this change.
