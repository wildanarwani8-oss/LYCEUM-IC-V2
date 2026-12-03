# AINUN Local TTS Provider Adapter Contracts (Design Only)

Date: 2026-12-01
Status: proposed contracts and mocked fixture requirements; NOT implemented or runtime-verified.
Scope: Laras Indonesian HTTP adapter and Qwen3-TTS Sundanese local-engine adapter. No downloads, package installs, model loads, runtime launches, live HTTP requests, or synthesis.

## 1. Shared provider interface

All providers map to one internal interface. Provider-specific fields must not leak into the coordinator.

```ts
type TtsRequest = {
  requestId: string;
  text: string;
  language: 'id' | 'su';
  voiceId: string;
  paceRate?: number;
  expressionStyle?: 'neutral';
};

type TtsAudio = {
  requestId: string;
  provider: 'laras' | 'qwen3-sunda';
  language: 'id' | 'su';
  voiceId: string;
  mimeType: 'audio/wav';
  sampleRate: number;
  channels: 1;
  bitDepth: 16;
  audio: Uint8Array;
  durationSec: number;
};

interface LocalTtsProvider {
  readonly id: 'laras' | 'qwen3-sunda';
  synthesize(request: TtsRequest, signal?: AbortSignal): Promise<TtsAudio>;
}
```

Rules:
- Require non-empty text, explicit voice ID, exact supported language and bounded text length.
- Never silently substitute a default voice or language.
- Reject unsupported style controls; do not claim expressive/emotional controls unless provider support is independently documented and tested.
- Every output must pass strict RIFF/WAVE PCM16 validation and configured byte/duration limits.
- Provider failures must be normalized to stable error codes without exposing local filesystem paths, secrets or stack traces to end users.
- Local service URLs must be loopback-only by default. If remote access is later required, use authenticated HTTPS and explicit network allow-listing.
- Coordinator credentials must never be forwarded to local TTS providers.
- A model/voice license manifest is a hard gate before provider registration in monetized production.

## 2. Laras Indonesian adapter contract (HTTP provider)

### Documented upstream boundary
- Local base URL default in upstream examples: `http://127.0.0.1:8080` (configuration only; do not launch it as part of this task).
- Health: `GET /health`; expected JSON includes `ok`, `engine: "laras"`, `version`, `lang: "id"`, `takes`, and `default_voice`.
- Synthesis: `POST /tts`, JSON `{ text, voice?, takes? }`.
- Optional voice is a server-side reference WAV path. Never accept an arbitrary client-supplied filesystem path; map an approved AINUN voice ID to a pre-registered path in local configuration.
- `takes` integer 1–5; default 3 upstream. AINUN should set it explicitly (initial proposal: 1 for preview, 3 for final render) to keep cost/latency deterministic.
- Response: `audio/wav`, 24 kHz, mono, PCM16. Relevant headers: `x-cache`, `x-duration`, `x-wer`.
- `POST /tts/stream` exists but uses chunked audio and may return a WAV stream with unknown final length; defer streaming support until a separate streaming contract is approved.

### Proposed AINUN mapping
- `TtsRequest.text` -> `text`.
- `TtsRequest.voiceId` -> configured server-side path, never raw path input.
- `takes` from explicit provider config; no user-controlled unbounded value.
- `language` must be `id`; health response language must be `id`.
- `paceRate` is not documented by Laras API: reject non-default pace requests until a documented, tested control exists.
- `expressionStyle` only `neutral`.
- Require `audio/wav`, parse RIFF chunks rather than trusting headers, and require 24 kHz mono PCM16 unless an explicit, tested conversion stage is added.
- Capture `x-duration` and `x-wer` as telemetry only; do not interpret WER as human audio quality.

### Proposed normalized errors
- `LARAS_UNAVAILABLE`: health or synthesis connection failure.
- `LARAS_LANGUAGE_MISMATCH`: health reports a language other than `id`.
- `LARAS_VOICE_NOT_APPROVED`: voice ID absent from local allow-list.
- `LARAS_HTTP_ERROR`: non-2xx response.
- `LARAS_INVALID_AUDIO`: missing/invalid WAV, wrong codec/rate/channels, empty or oversized response.
- `LARAS_TIMEOUT`: request timeout.
- `LARAS_UNSUPPORTED_CONTROL`: non-neutral style or unsupported pace requested.

## 3. Qwen3-TTS Sundanese adapter contract (local engine boundary)

### Provenance and readiness gate
- Fine-tune card: `alkhrzmy/qwen3-tts-0.6b-sundanese`, declared Apache-2.0, base `Qwen/Qwen3-TTS-12Hz-0.6B-Base`, language `su`, female-only SLR44 data.
- Official Qwen base model is declared Apache-2.0, but that does not resolve the upstream training dataset's CC-BY-SA 4.0 obligations.
- OpenSLR SLR44 states CC-BY-SA 4.0, with separate female (861 MB) and male (610 MB) archives. Fine-tune card states female-only. Before production use, legal review must decide whether and how share-alike obligations attach to model weights/derivatives, and verify data/recording provenance. This document makes no legal conclusion.
- The fine-tune card's sample code loads a repository ID ending in `-indonesian` despite this being the Sundanese repository, and sets language to `auto`. Treat the sample as inconsistent; do not copy it into production.
- Qwen official base model lists 10 languages and does not list Sundanese; Sunda support is solely the community fine-tune claim, not an upstream base capability.
- Fine-tune has no published human MOS, independent pronunciation audit, or reliable CPU/GPU/RAM minimum. It is not production approved.

### Proposed engine boundary
The fine-tune card demonstrates a Python `qwen_tts` API, not a stable HTTP server. Do not pretend a native HTTP route exists. The first integration should be a separately supervised local companion process exposing a project-owned, versioned JSON boundary to AINUN; its implementation is deferred until model/API provenance and hardware gates pass.

Proposed internal invocation:
- Load exactly the pinned Sundanese fine-tune revision and pinned base/tokenizer revisions from an already approved local model directory.
- Call the verified Qwen custom-voice generation method with explicit language `Sundanese` (or the exact supported language enum confirmed from pinned code), and explicit speaker `sunda_speaker`.
- Never use `language="auto"` for this single-language voice.
- The current model card does not document pace or expression controls for this fine-tune; reject non-default pace and non-neutral style.
- Return audio samples plus actual sample rate from the engine boundary; serialize to WAV PCM16 in the companion only after validating tensor shape, finite samples and sample-rate metadata.
- No voice cloning from arbitrary user audio in this provider. The only permitted speaker identity in this initial profile is the model's documented `sunda_speaker`.

### Proposed project-owned companion protocol (not upstream API)
- `GET /health` -> `{ "ok": true, "provider": "qwen3-sunda", "modelRevision": "...", "language": "su" }`.
- `POST /v1/tts` JSON -> `{ "requestId": "...", "text": "...", "language": "su", "voiceId": "sunda_speaker" }`.
- Response -> raw `audio/wav` bytes plus `x-request-id`, `x-sample-rate`, `x-channels: 1`, `x-bit-depth: 16`, `x-duration`.
- Companion binds loopback only; no unauthenticated LAN exposure; bounded body/audio, timeout and concurrency.
- This is an AINUN wrapper contract proposal, not an existing Qwen endpoint. No companion is implemented or started by this task.

### Proposed normalized errors
- `QWEN_SUNDA_UNAVAILABLE`, `QWEN_SUNDA_MODEL_NOT_APPROVED`, `QWEN_SUNDA_LANGUAGE_MISMATCH`, `QWEN_SUNDA_VOICE_NOT_FOUND`, `QWEN_SUNDA_UNSUPPORTED_CONTROL`, `QWEN_SUNDA_INVALID_AUDIO`, `QWEN_SUNDA_TIMEOUT`.

## 4. Deterministic fixture contract (mock only)

Fixtures must use synthetic short WAV buffers and injected fake transport/engine functions. They must not open sockets, spawn subprocesses, load weights, read arbitrary files, or reach the network.

### Laras fixture cases
1. Health success with `lang=id` and expected version: adapter may proceed.
2. Health language `su` or unknown: reject before synthesis (`LARAS_LANGUAGE_MISMATCH`).
3. Valid request sends exactly `text`, configured voice path, and bounded `takes`; never forwards raw voice path from caller.
4. Valid `audio/wav` 24 kHz mono PCM16 response is accepted; preserve `x-duration`, `x-wer`, `x-cache` as bounded telemetry.
5. Wrong MIME, invalid RIFF size, non-PCM16, stereo, wrong sample rate, empty body, oversized body, non-2xx and timeout each fail closed.
6. Non-default pace and non-neutral style reject before transport.
7. Unapproved voice ID rejects before health/synthesis transport.

### Qwen Sunda fixture cases
1. Mock engine reports pinned model/base revisions and language `su`: request may proceed only when license gate state is `approved`.
2. License gate `unknown` or `blocked`: reject before engine invocation.
3. Request uses exact language `su` and speaker `sunda_speaker`; never uses `auto` or an Indonesian repository identifier.
4. Model ID, base revision, tokenizer revision mismatch: reject before generation.
5. Invalid tensor metadata (NaN/Infinity, empty samples, invalid sample rate, unexpected channel count) rejects before WAV encoding.
6. Valid mono audio is encoded as PCM16 WAV and validated by the shared parser.
7. Non-default pace, non-neutral style, unapproved speaker, unsupported language, timeout, engine exception and oversized audio all fail closed.
8. Fixture engine is an injected pure mock; it must not import `qwen_tts`, torch, onnxruntime or any model library.

### License manifest fixture
Each provider/voice record must include:
- `providerId`, `voiceId`, `language`, `modelRevision`, `baseModelRevision` (if any).
- `codeLicense`, `weightLicense`, `datasetLicense`, `datasetSourceUrl`, `attributionText`, `shareAlikeReview`, `commercialUseStatus`, `reviewedAt`, `reviewEvidence`.
- `commercialUseStatus` enum: `approved`, `blocked`, `unknown`.
- Provider registry must reject `blocked` and `unknown` for monetized jobs.
- Do not infer model/voice license from the runtime repository's license.

## 5. Acceptance gates before any implementation/runtime
1. CEO explicitly approves a separate implementation and runtime evaluation.
2. Qwen fine-tune + base + tokenizer + SLR44 dataset provenance/license reviewed by qualified counsel or documented rights holder clarification.
3. Piper voice licenses cleared individually; neither current Indonesian Piper listing is cleared for monetized output (details in license audit).
4. Pin immutable model revisions and produce a complete license manifest.
5. Hardware requirements measured on the intended computer, with explicit approval before model download/runtime.
6. Human listening evaluation by fluent Indonesian and Sundanese speakers, with consent and no unauthorized voice imitation.
7. Fixture suite passes in CI before any runtime smoke test.

## 6. References
- Laras README/API: https://github.com/Urdemonlord/laras-tts
- Qwen fine-tune card: https://huggingface.co/alkhrzmy/qwen3-tts-0.6b-sundanese
- Qwen base model: https://huggingface.co/Qwen/Qwen3-TTS-12Hz-0.6B-Base
- OpenSLR SLR44: https://www.openslr.org/44
- Piper official Indonesian voice card: https://huggingface.co/rhasspy/piper-voices/blob/main/id/id_ID/news_tts/medium/MODEL_CARD
- INDspeech_NEWS_TTS license: https://github.com/s-sakti/data_indsp_news_tts
- Piper Indo Goreng catalogue: https://piperhub.org/id/model/indo-goreng-indonesian-id-medium/
