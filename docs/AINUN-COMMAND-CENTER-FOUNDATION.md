# AINUN Command Center — Architecture Foundation

**Project:** LYCEUM | IX — IMPERIAL ACADEMY / AINUN CORE  
**Date:** 2026-12-04  
**Status:** Architecture audit complete; implementation contract proposed; no command execution enabled  
**Working branch:** `fix/storyboard-scene-selection-2026-12-04`

## 1. Executive decision

AINUN Command Center must be a general command-intake, planning, approval, audit, and dispatch layer. It must not be implemented by repurposing the Voice/TTS endpoints, a catalogue endpoint, or the Local Companion status endpoint.

This document establishes the first implementation contract. It does not claim that a general command endpoint, CEO identity verification, approval service, or task executor already exists.

## 2. Existing architecture — verified from this branch

| Existing component | Verified capability | Boundary |
|---|---|---|
| `src/ai/ainunOrchestration.ts` | Task taxonomy, FREE-FIRST policy, provider ranking, bounded parallel selection | Ranks declared candidates; does not invoke generic integrations. Generic routing deliberately excludes speech generation. |
| `server/ainunVoice/*` | Voice provider registry, TTS license gate, queue, worker, job status and benchmark | Voice-specific. Do not use as a general command bus. |
| `/api/ainun/design/registry` and `/api/ainun/design/route` | Design/Rigging catalogue and capability matching | Catalogue only; route response states `executionStarted: false`. |
| `companion/server.mjs` | Loopback-only pairing, health and authenticated status | Explicitly disables file access, application discovery and task execution. |
| `server/localAuth.ts` | Local development authentication, admin/member roles, project access | Local JSON auth is development-only. In production it is disabled. `requireLocalRole` intentionally passes through when local auth is disabled, so it is not sufficient by itself for privileged command approval or execution. |
| `src/components/ainun/SpecialistGrid.tsx` | Displays Voice, Design & Rigging and Voice Intelligence panels | No general command composer, command history, approval inbox or executor status UI is wired. |

## 3. Non-negotiable governance

1. Human CEO retains final authority.
2. FREE-FIRST: paid providers, metered APIs, purchases, or paid assets remain disabled unless the CEO gives explicit approval for the specific use.
3. No merge to `main`, deployment, public posting, messaging, destructive file operations, or external side effects without the required explicit approval.
4. A proposal is not an approval; an approval is not an execution; an accepted job is not a completed job.
5. Never label a catalogue entry as connected or executable unless a real adapter and runtime health check prove it.
6. Preserve the accepted P2.1 decisions:
   - duplicate handling: `return_existing`;
   - approval is scoped to the exact action and scope;
   - approval status includes `revoked`, with `revokedBy`, `revokedAt`, and `revocationNote`;
   - `AinunCommand.actor` is restricted to `ceo | system | agent`.
7. The CEO identity must be verified independently of a generic `admin` role. Do not infer CEO identity from a username, first registered account, or an authentication-disabled development mode.

## 4. Proposed logical architecture

```text
AINUN Command Center UI
        |
        v
Command Intake API ---- Identity & Session Guard
        |
        v
Intent Normalizer / Allowlist
        |
        v
Command Proposal Store ---- Immutable Audit Events
        |
        v
Approval Service (P2.1)
        |
        +---- pending / rejected / revoked ---> blocked; no dispatch
        |
        v
Policy Gate (FREE-FIRST, license, privacy, scope, risk)
        |
        v
Capability Router
        |
        +---- Voice adapter (existing, separate contract)
        +---- Design adapter (only after real connection)
        +---- Research / analysis adapters (only after verified integration)
        |
        v
Job Orchestrator / Worker
        |
        v
Verified result + audit trail
```

The UI and API should communicate through a typed command contract. Provider-specific adapters remain separate and must expose their real capability, availability, cost class, credential requirement, license status, and privacy review status.

## 5. Command lifecycle and data contract

### 5.1 Command record

The implementation should use a typed record with at least:

- `id`: stable command identifier.
- `actor`: exactly `ceo | system | agent`.
- `createdBy`: authenticated principal identifier; not a substitute for CEO verification.
- `idempotencyKey`: caller-supplied key, unique within the authenticated principal.
- `intent`: normalized allowlisted task kind.
- `input`: validated, size-limited structured payload; never raw shell commands.
- `scope`: explicit project/resource/action boundary.
- `riskClass`: read-only, reversible-write, external-side-effect, or privileged.
- `status`: proposed, awaiting_approval, approved, queued, running, completed, failed, rejected, or revoked.
- `approval`: scoped approval record, including status and audit metadata.
- `execution`: nullable job reference and confirmed timestamps/results.
- `createdAt` / `updatedAt`.

### 5.2 Approval record

The P2.1 approval contract must include:

- status: `pending | approved | rejected | revoked`;
- `approvedBy`, `approvedAt`, and decision note where applicable;
- `revokedBy`, `revokedAt`, and `revocationNote` when status is revoked;
- approved action, resource scope, constraints/limits, and expiry;
- immutable history of decision and revocation events.

A revoked approval can never be reused. Any material change to action, target, input, cost, or scope invalidates the previous approval and requires a new decision.

### 5.3 Idempotency

A repeated create request with the same principal and idempotency key returns the existing command (`return_existing`). It must not enqueue a second job, duplicate an external action, or silently replace the original payload. Reusing a key with a different payload must return a conflict and preserve the original record.

## 6. API contract — proposed, not yet mounted

| Method and path | Purpose | Required guard |
|---|---|---|
| `GET /api/ainun/commands/capabilities` | Return verified capability registry and disabled/unavailable reasons | Authenticated session; no secrets |
| `POST /api/ainun/commands` | Validate and create a proposal only | Authenticated principal, schema validation, idempotency |
| `GET /api/ainun/commands` | List commands visible to caller | Ownership/role scope |
| `GET /api/ainun/commands/:id` | Read one command and its audit history | Ownership/role scope |
| `POST /api/ainun/commands/:id/approve` | Record a CEO-scoped approval decision | Verified CEO identity, exact-scope confirmation, CSRF/origin guard |
| `POST /api/ainun/commands/:id/revoke` | Revoke an approval | Verified authorized principal, immutable reason/event |
| Internal dispatch interface | Dispatch only an approved, unexpired, policy-eligible command | Fail-closed policy gate; never a public arbitrary-execution endpoint |

No generic `/execute-shell`, arbitrary URL fetch, arbitrary file path, or provider-secret endpoint is permitted.

## 7. Routing policy

- Generic command intent and provider selection are separate steps.
- Start with read-only, low-risk capabilities only after a real adapter is connected and verified.
- Unknown or unsupported intents are rejected with a structured reason; they are not guessed into a different action.
- Paid/metered candidates are excluded by default.
- TTS remains on its dedicated manifest/license-gated path; generic provider ranking must not select speech generation.
- Parallel dispatch is allowed only for explicitly independent, eligible tasks, with the existing bounded-worker policy and per-task audit.
- A command that asks for a protected side effect must stop at approval. Approval must be specific, scoped, and revocable.

## 8. Command Center UI contract

The first UI should provide:

1. Command composer with explicit task category and scope.
2. Clear FREE-FIRST and permission boundary indicators.
3. Proposal preview before submission.
4. Command history with truthful lifecycle status.
5. Approval inbox showing exact action, scope, cost/risk, and expiry.
6. Audit timeline including rejection and revocation.
7. Capability registry that distinguishes `connected`, `catalog-only`, `unavailable`, and `approval-required`.
8. A visible “execution unavailable” state until a verified executor is actually connected.

Do not show an “Execute” control for a proposal that lacks verified approval and an eligible adapter. Do not use mock success states.

## 9. Acceptance-test matrix (20 cases; proposed, not yet run)

1. Reject unauthenticated command creation.
2. Reject privileged operations when auth is disabled.
3. Reject member access outside permitted command scope.
4. Reject an unverified principal claiming the `ceo` actor.
5. Enforce the actor enum exactly: `ceo | system | agent`.
6. Reject unknown intent/task kinds.
7. Reject malformed or oversized command payloads.
8. Reject arbitrary shell or arbitrary filesystem execution payloads.
9. Create a proposal without dispatching an executor.
10. Verify proposal status cannot be displayed as running/completed.
11. Same principal + same idempotency key returns the existing record.
12. Same idempotency key + changed payload returns conflict.
13. Approval is bound to exact action, target, and scope.
14. Approval expiry blocks dispatch.
15. A material scope/input/cost change invalidates approval.
16. Rejected approval blocks dispatch.
17. Revoked approval records `revokedBy`, `revokedAt`, and `revocationNote`.
18. Revoked approval cannot be reused or dispatched.
19. Paid/metered provider remains blocked without explicit CEO approval and all separate license gates.
20. Every state transition creates an auditable event; duplicate requests do not duplicate external side effects.

These tests must be implemented and executed before any command executor is enabled. The previously accepted P2.1 set of 20 acceptance tests is not represented as passed by this document.

## 10. Implementation boundary for this work cycle

**Allowed in this branch now:** architecture documentation, frontend-only non-executing presentation work, and static contract review.

**Not performed in this work cycle:** changes to `server.ts`, `server/localAuth.ts`, backend routes, approval persistence, command dispatch, Local Companion execution, provider credentials, PR24, merge, deployment, or paid integrations.

Backend/API integration is intentionally held outside this change because the CEO explicitly prohibited touching PR24/backend without separate approval. The next safe implementation unit is a standalone frontend Command Center shell backed only by verified read-only capability/status data; the API and approval implementation require a separately authorized backend workstream.

## 11. Verification record

- Source files inspected: `server.ts`, `server/localAuth.ts`, `src/ai/ainunOrchestration.ts`, `server/ainunVoice/types.ts`, `server/ainunVoice/jobQueue.ts`, `server/ainunVoice/voiceOrchestrator.ts`, `server/ainunDesign/registry.ts`, `companion/server.mjs`, `companion/server.test.mjs`, `src/components/ainun/SpecialistGrid.tsx`, and relevant validation scripts.
- General command endpoint: not found in inspected server routes.
- Local Companion task execution: explicitly disabled in source.
- Automated test execution: not performed during this architecture audit.
- Browser/Android visual QA: not performed.
- PR24/backend: not modified.
- Merge/deployment: not performed.
