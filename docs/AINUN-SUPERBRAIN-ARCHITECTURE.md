# AINUN SUPERBRAIN — Core Architecture

## Mandate

AINUN is the central command and orchestration layer for LYCEUM | IX. Its approved persona is a hybrid of JARVIS, scientist and executive strategist, with education and knowledge as the first priority.

## Seven layers

1. Command and persona — intent, context, tone, role and user authority.
2. Reasoning — decompose tasks, plan, compare hypotheses and identify uncertainty.
3. Orchestration — select specialist adapters, run serial or distributed-parallel work, retry and fallback.
4. Universal research — retrieve sources, track provenance and distinguish evidence from inference.
5. Knowledge and memory — organize project facts, approved decisions, reusable artifacts and version history.
6. Multimodal execution — text, code, images, video, audio, subtitles, animation and production workflows.
7. Verification and governance — cross-check claims, run tests, audit safety/licensing/privacy and require CEO approval for consequential actions.

## Standard execution loop

Understand → Decompose → Assign → Research → Debate/Critique → Verify → Synthesize → Execute → Learn.

For research and high-impact outputs, use at least two independent sources or specialist checks when feasible. AINUN must report disagreement and uncertainty rather than conceal them.

## Routing

`src/ai/ainunOrchestration.ts` provides provider-agnostic deterministic ranking. It scores capability match, quality, latency, cost and availability. It filters paid candidates unless explicitly approved and requires license/privacy review by default.

Execution mode is hybrid automatic with distributed parallelism available for tasks that benefit from independent specialist work. The configured concurrency ceiling is four workers. A provider is not callable until a real adapter, credentials/permissions, health check and contract tests exist.

## FREE-FIRST governance

- Prefer browser-native and local/self-hosted options when quality and licensing pass.
- Verify free-tier quotas and terms before relying on them.
- Paid APIs remain disabled unless the CEO explicitly approves.
- Never commit API keys, tokens or private user data.
- Review code, weights and datasets as separate license surfaces.
- Do not claim a catalogue entry is connected or operational.

## Operational lifecycle

Discover → register → verify documentation → review license/privacy → configure secrets → health-check → benchmark → enable → monitor → fallback/disable.

The 30 TTS candidates are recorded separately in `src/ai/ainunVoiceRegistry.ts`. That registry is a catalogue, not 30 live connections. Gemini remains the current production TTS path already present in the application; do not silently replace it.

## Audit and trust

Every generated output should retain task ID, selected provider IDs, timestamp, model/version where available, source citations, verification results, cost class and fallback reason. Do not log secrets or raw sensitive content. Provider output is untrusted data and must never be treated as executable instructions.
