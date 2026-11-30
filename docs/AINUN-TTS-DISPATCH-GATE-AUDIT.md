# AINUN TTS Dispatch Gate Audit

Status: fail-closed enforcement added; no synthesis/runtime/service was executed.

## Audited speech-generation entry points

| Entry point | Gate location | Required behavior |
|---|---|---|
| Video segment narration `POST /api/projects/:id/segments/:segId/tts` | `server.ts` before `getTtsProviderAdapter('gemini').synthesize()` | Exact model/voice manifest and registry capability required; treats generated narration as monetizable |
| Distributed benchmark enqueue `POST /api/ainun/voice/jobs` | `createDistributedBenchmarkJob()` | Exact provider/language/voice checked before queue persistence; voice ID is mandatory |
| Distributed worker claim `POST /api/ainun/voice/jobs/claim` | `claimDistributedBenchmarkJob()` | Re-evaluates exact manifest at claim time; legacy queued jobs without current approval are marked failed, never assigned |
| Worker adapter dispatch | `scripts/voice-worker.ts` | Requires server-issued `licenseGateDecision: ALLOW` before calling Kokoro/Piper/bridge synthesis |
| CLI benchmark queue | `scripts/queue-voice-benchmark.ts` | Uses only the guarded queue endpoint; it does not invoke adapters directly |

## Enforcement implementation

- `server/ainunTtsDispatch.ts` is the shared dispatch guard. It maps provider aliases, requires an exact provider + language + voice manifest and matching capability registry entry, invokes `routeAinunTtsTask()`, and independently requires an approved, runtime-enabled provider.
- The generic `rankAinunProviders()` and `selectAinunProviders()` APIs now hard-return an empty result for `speech-generation`, even if a caller forges `licenseVerified: true` and `ttsLicenseDecision: ALLOW`. The private ranking function is only called inside `routeAinunTtsTask()` after manifest evaluation. The public `ainunTtsProviderSelection.ts` module re-exports that single gated entry point.
- Missing manifest, missing provider capability, unsupported language, unresolved license, blocked commercial rights, unsupported controls, or disabled runtime all fail closed.
- The TTS benchmark queue and its CLI require an explicit voice ID and language. Implicit voice selection is not accepted.
- Queue creation stores the gate decision only after the route returns a selected provider. Worker claim re-evaluates instead of trusting stale persisted state.
- Worker dispatch performs a second guard on the returned ALLOW decision. A missing or changed decision is reported as a failed job and synthesis is skipped.
- The direct Gemini video narration endpoint is gated too. Gemini currently has no exact manifest or provider capability in the License Gate registry, so narration generation is intentionally blocked until those records are reviewed and approved.
- Kokoro has no exact manifest/registry record, and Piper lacks a matching approved provider capability record. Their current distributed benchmark jobs are therefore blocked. Piper News TTS is also explicitly non-commercial in its dataset provenance.

## Regression fixtures

`scripts/test-ainun-tts-dispatch-audit.ts` checks:
- Laras and Qwen remain non-routable while review/runtime are pending.
- Gemini direct adapter, Kokoro and Piper cannot bypass missing manifest/capability records.
- A fully synthetic, fully approved and runtime-enabled provider is the only positive ALLOW control.
- Generic router calls with forged ALLOW flags cannot select speech-generation.
- Source-order guards enforce License Gate before narration adapter invocation, queue persistence, worker claim assignment and worker synthesis dispatch.
- Queue CLI cannot directly call provider adapters.

The test is offline and dependency-free. It does not create an HTTP server, spawn a worker, call a provider, generate audio, load a model, or activate a runtime.

## Operational impact

Generated video narration and distributed worker benchmark synthesis are blocked for now because none of the currently registered TTS providers meets both the exact license-evidence and runtime-readiness requirements. This is intentional fail-closed behavior, not a CI failure. Manual audio upload/recording paths are separate from generated speech and are not changed by this gate.

To enable a provider later, add its exact per-voice manifest and capability record, resolve license/provenance and attribution evidence, complete review, explicitly approve runtime readiness, then pass the same integration and CI fixtures. No automatic promotion is permitted.
