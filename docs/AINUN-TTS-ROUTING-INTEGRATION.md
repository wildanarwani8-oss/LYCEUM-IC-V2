# AINUN TTS License Gate — Provider Selection Integration

Status: implemented as a pure policy/selection boundary; no provider invocation or runtime activation.

## Request path

1. AINUN task router receives a speech-generation request with explicit language, voice ID and monetization flag.
2. `routeAinunTtsTask()` evaluates each candidate's exact license manifest against its provider capability record through the canonical `evaluateTtsLicense()` policy.
3. The result (`ALLOW`, `DENY`, or `REVIEW_REQUIRED`) and reason codes are attached to the routing candidate.
4. Runtime readiness is checked independently. A provider is routable only when its capability record explicitly says `status: approved` and `runtimeEnabled: true`.
5. The generic task router ranks eligible candidates. For `speech-generation`, it defaults to requiring `ttsLicenseDecision === 'ALLOW'` even when the caller omits monetization context. Only an explicit `monetizedJob: false` marks a request non-monetized. The legacy `licenseVerified: true` boolean is never sufficient for monetized routing.
6. If no provider qualifies, the route returns an empty selection and explicit evaluations. There is no automatic browser/provider fallback.

## Integration points

- `src/ai/ainunTtsProviderSelection.ts`: TTS-specific task entry point; invokes the canonical license evaluator, enforces runtime readiness and delegates to the task router.
- `src/ai/ainunOrchestration.ts`: generic task router; adds a monetized-job context and hard ALLOW-only filter for speech generation.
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
- Direct task-router calls cannot bypass the gate with `licenseVerified: true` or by omitting monetization context; speech generation defaults to fail-closed.
- Missing/unknown decisions, DENY and REVIEW_REQUIRED cannot be selected for monetized speech generation.
- Runtime-disabled providers cannot be selected even if a hypothetical license decision is ALLOW.
- No silent fallback occurs when all candidates are blocked.

CI runs this suite using Node 22's built-in TypeScript type stripping; it does not install packages or execute provider code.
