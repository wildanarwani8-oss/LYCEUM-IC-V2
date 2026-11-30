# Native Local TTS Adapter Protocol Specification

Date: 2026-12-01
Scope: protocol research only; no runtime installation or activation.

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
- Synthesis: `POST /` with JSON `text` (required), optional `voice`, `speaker`, `speaker_id`, `length_scale`, `noise_scale`, and `noise_w_scale`.
- Response is raw WAV bytes, not JSON base64.
- Voice inventory: `GET /voices`.
- The configured voice/model determines available language; verify the selected voice against the installed server's inventory.

Proposed adapter mapping:
- `text` → `text`
- `voiceId` → `voice` (optional only if the server has an explicitly configured default)
- `paceRate` → `length_scale` only after confirming the installed Piper version's direction/range in its own documentation and tests; do not assume it is equivalent to Kokoro speed.
- Response bytes must be treated as WAV and validated before upload.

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
- Native KokoroTTS adapter: protocol documented; implementation and real local compatibility not verified.
- Native Piper adapter: protocol documented; implementation and real local compatibility not verified.
- Indonesian/Sundanese voice availability: not verified for either installed runtime.
- Production TTS remains the existing validated Gemini adapter; no fallback is enabled by this research.
