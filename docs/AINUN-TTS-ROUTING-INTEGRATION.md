# AINUN TTS License Gate — Provider Selection Integration

Status: implemented as a pure policy/selection boundary; no provider invocation or runtime activation.

## Request path

1. AINUN task router receives a speech-generation request with explicit language, voice ID and monetization flag.
2. `routeAinunTtsTask()` evaluates each candidate's exact license manifest against its provider capability record through the canonical `evaluateTtsLicense()` policy.
3. The result (`ALLOW`, `DENY`, or `REVIEW_REQUIRED`) and reason codes are attached to the routing candidate.
4. Runtime readiness is checked independently. A provider is routable only when its capability record explicitly says `status: approved` and `runtimeEnabled: true`.
5. The generic `rankAinunProviders()` and `selectAinunProviders()` APIs hard-reject `speech-generation` even if a caller supplies forged `ALLOW` flags. The private ranking function is only callable inside `routeAinunTtsTask()`, after manifest evaluation. The legacy `licenseVerified: true` boolean is not a TTS authorization.
6. If no provider qualifies, the route returns an empty selection and explicit evaluations. There is no automatic browser/provider fallback.

## Integration points

- `src/ai/ainunTtsProviderSelection.ts`: public re-export of the single gated TTS route.
- `src/ai/ainunOrchestration.ts`: owns both the generic router and the private candidate-ranking function; only `routeAinunTtsTask()` can invoke the private ranking path for speech generation.
- `server/ainunTtsDispatch.ts`: server-side dispatch guard used by direct narration and distributed worker queue/claim paths.
- `config/ainun-tts-license-manifests.json`: per-model/per-voice rights and provenance input.
- `config/ainun-tts-provider-registry.json`: capabilities and runtime readiness input.
- `scripts/test-ainun-tts-provider-selection.ts`: integration fixtures using actual candidate records plus a fully synthetic positive fixture.

## Fail-closed outcomes

| Candidate | License decision | Runtime | Monetized selection |
|---|---|---|---|
| Laras Indonesian | REVIEW_REQUIRED | disabled | blocked |
| Qwen3-TTS Sunda | REVIEW_REQUIRED | disabled | blocked |
| Piper News TTS | DENY | disabled | blocked |
| Synthetic approved fixture | ALLOW | mock-ready | selected in test only |

The positive fixture is synthetic and does not approve any real provider. Laras and Qwen are intentionally not selectable until evidence and legal review are completed, and they remain runtime-disabled regardless.

## Integration test coverage

- Synthetic fully approved manifest + approved mock capability is selectable.
- Laras and Qwen real candidate manifests remain excluded from monetized jobs.
- Piper News TTS with CC-BY-NC-SA provenance is denied.
- Direct generic task-router calls cannot select speech generation at all, including forged `licenseVerified: true` and `ttsLicenseDecision: ALLOW` flags.
- Missing/unknown decisions, DENY and REVIEW_REQUIRED cannot be selected for monetized speech generation.
- Runtime-disabled providers cannot be selected even if a hypothetical license decision is ALLOW.
- No silent fallback occurs when all candidates are blocked.

CI runs this suite using Node 22's built-in TypeScript type stripping; it does not install packages or execute provider code.
