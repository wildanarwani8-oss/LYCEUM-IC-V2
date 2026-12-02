# AINUN Superbrain — Gemini Hybrid Integration

## What is integrated
- Gemini text generation is exposed through a server-side adapter using the official `@google/genai` SDK.
- The existing LYCEUM script-assist endpoint now routes through AINUN's capability and FREE-FIRST orchestration policy.
- `GET /api/ainun/brain/status` reports readiness without exposing credentials.
- Supported first-wave tasks: reasoning, writing, coding, translation. This adapter does not claim live web research, speech recognition, or image/video generation.
- Existing Gemini TTS remains a separate voice pipeline and is not replaced.

## Required server environment
- `GEMINI_API_KEY`: API key created in Google AI Studio. Keep it only in server-side secrets.
- `AINUN_GEMINI_GOVERNANCE_REVIEWED=true`: set only after the project owner has reviewed Google's current terms, data handling, and the intended data sent to Gemini.
- `AINUN_GEMINI_TEXT_MODEL`: optional model override; default `gemini-3.8-flash`.

The adapter stays offline unless both the API key and governance-review flag are present. It uses the free-tier routing class and does not automatically opt into paid usage. Quota exhaustion or provider errors are returned; no paid provider is silently selected.

## Hybrid expansion
The orchestration layer is provider-agnostic. Additional providers must have real adapters, task capability declarations, health checks, verified licensing/privacy status, and tests before they can be ranked as ready. A catalog entry is not an active integration.

## Verification
Run:
```sh
bun run validate:ainun-brain
bun run validate:ainun
bun run validate:ainun-router
bun run lint
bun run build
```

A live Gemini request additionally requires the two server environment settings above and an available API quota. Do not paste API keys into source code, chat, or client bundles.
