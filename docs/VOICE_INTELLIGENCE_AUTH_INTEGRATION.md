# AINUN Voice Intelligence — Authenticated Local Integration

## Scope
This branch ports the Voice Intelligence benchmark and distributed-worker foundation onto the local multi-user authentication branch. It is a review-only integration; it does not merge, deploy, start workers, or activate providers.

## FREE-FIRST boundary
- The existing `/api/ainun/voice/providers` catalogue remains the canonical public, read-only catalogue.
- The Voice Lab benchmark selector is restricted to the Kokoro and Piper local-runtime candidates.
- Cloud providers remain disabled; no provider API is called by benchmark recording or worker coordination.
- Gemini remains the existing production TTS adapter. No routing change to a new provider is made.

## Access control
- Benchmark result listing and orchestration status require a local authenticated session.
- Creating benchmark records and CSV export require the local administrator role.
- Benchmark audio playback requires an authenticated session.
- Worker heartbeat, queue, claim, lease-renewal, and completion endpoints bypass browser-session auth only because they require `AINUN_VOICE_NODE_TOKEN` (minimum 32 characters), compared in constant time.
- Worker job claiming and completion also verify the assigned node ID and active lease.
- Browser unsafe requests remain subject to the existing same-origin protections.

## Local-only limitations
- JSON orchestration and benchmark stores are single-process local-development storage, not a multi-host queue or database.
- In-memory worker/auth throttling and local session storage are not a production multi-instance identity design.
- A worker must use an explicitly configured local inference HTTP service. It does not download model weights or execute arbitrary shell commands.
- WAV uploads are validated as RIFF/WAVE and capped at 15 MB.

## Review gates
1. Verify unauthenticated/member/admin access for benchmark list, create, CSV, status, and audio endpoints.
2. Verify worker token rejection, token acceptance, node ownership, lease expiry, and malformed WAV rejection.
3. Run `bun run lint`, `bun run test:auth`, `bun run test:audio`, and `bun run build`.
4. Confirm CI on this Draft PR before any merge decision.

No merge, deploy, paid provider activation, or billing change is authorized by this branch.


## Additional security limitation
The current worker fleet shares one server-side token. This is acceptable only for trusted local-development workers; any worker holding that token can present a node ID. Do not expose the worker endpoint to untrusted nodes. Before a distributed deployment, replace the shared token with per-node credentials and persist node identity/authorization durably.
