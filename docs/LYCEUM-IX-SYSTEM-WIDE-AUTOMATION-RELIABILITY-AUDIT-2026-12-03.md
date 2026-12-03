# LYCEUM | IX — System-Wide Automation & Reliability Audit
**Date:** 2026-12-03 (Asia/Jakarta)  
**Repository:** `wildanarwani8-oss/LYCEUM-IC-V2`  
**Audit branch:** `ainun/system-wide-automation-reliability-audit-2026-12-03`  
**Base commit:** `63548bc586176a69a92baddae8909441c034aa06`  
**Scope:** backend, database, authentication, persistent storage, uploads, orchestration, dashboard, error handling, backups, automated tests.  
**Status:** Initial source audit completed; runtime/deployment behavior remains partly NOT VERIFIED.

## Executive result
The repository has meaningful local-first foundations and a broad offline CI suite, but it is **not yet demonstrated to be production-reliable, cross-device persistent, or fully autonomous**. The current persistence model is predominantly local filesystem JSON. No relational/document database adapter or verified backup/restore workflow was evidenced in the audited source. Browser UI preferences are stored in localStorage, not an account profile service. Do not infer durable hosted storage from local file writes.

## Evidence-backed findings

| Domain | Status | Evidence / finding |
|---|---|---|
| Authentication foundation | PASS (source + unit tests) | `server/localAuth.ts`: scrypt password hashes, random session tokens stored as SHA-256 hashes, HttpOnly cookie, same-origin checks, rate limiting, role and project-owner checks. `scripts/test-local-auth.ts` exercises registration roles, credential checks, session create/revoke, ownership and origin checks. |
| Production identity/auth deployment | NOT VERIFIED / BLOCKED BY DESIGN | `server/localAuth.ts` defaults `AUTH_MODE=disabled` in production and explicitly throws if production uses local JSON auth. No production identity provider/adapter is present in audited files. |
| Database | NOT VERIFIED | No database client/schema/migration/connection layer was identified in the inspected package and core server files. Auth and project data are local JSON/filesystem. |
| Project persistence | PASS for local filesystem; NOT VERIFIED across hosts | `server/storage.ts`: projects stored as `storage/projects/<id>/project.json`; media under project subdirectories; direct filesystem reads/writes. Durability depends on persistent mounted volume and backup, neither verified here. |
| Auth persistence | PASS for local filesystem; NOT VERIFIED across hosts | `server/localAuth.ts`: `storage/auth/identity.json` by default; atomic temp-file rename on writes. This is not shared multi-instance storage. |
| Dashboard theme/language | PASS browser-local only; FAIL for account-level sync | `src/App.tsx` stores `liyceum_theme` and `liyceum_ui_lang` in localStorage. They are not fetched from or saved to an account preferences API; browser/device-specific and can disappear with browser storage. |
| Profile/avatar persistence | NOT VERIFIED | No account profile/avatar model or account-scoped avatar upload/read API was evidenced in inspected frontend/backend. Existing `reference-image` endpoint is per-project Pak Guru Aidan portrait, not employee profile/avatar management. |
| Upload safety | PARTIAL | Project reference-image upload accepts PNG/JPEG/WebP data URL and writes under assets with safe path resolution, but inspected handler lacks decoded-byte size limit and magic-byte/content validation. Express JSON parser limit is 60 MB globally. 3D intake has separate bounded/signature validation per adoption record. |
| AINUN orchestration | PARTIAL | `src/ai/ainunOrchestration.ts` defines FREE_FIRST routing and candidate ranking; its own comment says it ranks declared adapters and does not fabricate/invoke integrations. Voice worker queue is implemented, but this is not whole-enterprise agent/task orchestration. |
| Voice job durability/recovery | PARTIAL / FAIL for automatic recovery | `server/ainunVoice/jobQueue.ts` persists up to 60 jobs in `storage/ainun/jobs.json`. On server restart, queued and processing jobs are marked failed, not automatically retried/requeued. |
| Worker concurrency | PASS for serialized local worker; NOT VERIFIED distributed reliability | `server/ainunVoice/voiceWorker.ts` serializes jobs through a process-local promise tail; active promise/lease state is in-memory. This is not a durable multi-process scheduler. |
| Error handling / data integrity | GAP | `server/storage.ts:listProjects()` silently skips corrupt project JSON; if no readable projects remain, it creates a demo project. This may mask storage corruption and should be replaced with explicit recovery/error reporting. |
| Backup / restore | NOT VERIFIED | No automated backup schedule, retention policy, integrity verification, or restore drill was evidenced in the inspected repository sources/workflow. |
| Automated tests / CI | PASS for configured offline checks; PARTIAL coverage | `.github/workflows/ci.yml` runs TypeScript, auth, audio, worker, TTS/license, orchestration, assets, PSD/QC and production build checks. Tests are predominantly fixtures/offline. No dedicated tests were evidenced for profile preferences cross-device persistence, backup/restore, corrupted project recovery, or restart-safe job requeue. Audit branch was not initially included in push trigger list. |

## Priority gaps

### P0 — Reliability and data-loss protection
1. Define supported deployment/storage model. If hosted/multi-instance, move identity, project metadata, job state and user preferences to a shared persistent database/storage service; keep FREE-FIRST and do not activate paid services without CEO approval.
2. Add backup/restore with documented scope, retention, checksums, and a tested restore drill. No backup is considered real until restore is demonstrated.
3. Change corrupt-project handling: do not silently skip unreadable project files and auto-create a starter project. Surface explicit error and preserve source files for recovery.
4. Add upload byte limits, decoded-size limits, MIME/signature verification and failure-safe writes for all image/avatar endpoints.

### P1 — User and employee identity persistence
5. Add account-scoped profile/preferences model and APIs for profile image, avatar assets, UI language, theme and dashboard mode. Browser localStorage may remain a cache, not the source of truth.
6. Add restart/cross-device tests: upload avatar, change preferences, logout, restart service, login from a clean browser/device, verify restored state and asset access controls.
7. Add storage abstraction and migration/versioning strategy rather than coupling all state directly to local JSON files.

### P1 — Automation and orchestration
8. Distinguish provider catalogue/routing policy from real executable integrations. Add explicit capability/connection/health probes and task lifecycle/audit records for each agent.
9. Make job queue durable and restart-safe with retry policy, idempotency keys, lease recovery, bounded attempts, dead-letter state and concurrency tests.
10. Add end-to-end workflow tests for task assignment, approvals, worker failure, retry, cancellation and final output delivery.

### P2 — Dashboard / operations
11. Persist active dashboard mode and user preferences server-side; design Hybrid Fusion, Immersive, JARVIS and optional VR as presets only after account persistence and device capability detection exist.
12. Add operational health views for storage writability, backup age, queue backlog, worker status, failed tasks and integration readiness.

## CI trigger correction
The existing workflow push trigger did not include this audit branch. A minimal workflow change is required so the isolated audit branch can run the repository's existing CI. This changes only the audit branch and does not merge/deploy.

## Verification limits
- This is a source and test-definition audit based on the repository branch, not a live deployment inspection.
- No production host, persistent volume, secrets, external database, or backup target was accessed.
- No real cross-device logout/login test or disaster-recovery restore drill was run.
- No paid provider or external service was called.
- Findings marked PASS refer only to the source behavior and configured tests explicitly described, not production uptime or operational guarantees.

**Cost:** Rp0.  
**Main merge:** none. **Deployment/release:** none.


## Stage 2 — focused persistence/recovery/upload probes

**Source evidence confirmed:**
- `server/storage.ts:listProjects()` silently catches project JSON parse/read errors. If zero projects are parsed, it creates and saves a demo project. This can conceal corruption and create misleading empty-state data.
- `server/ainunVoice/jobQueue.ts:recoverStaleProcessingJobs()` changes both `queued` and `processing` jobs to `failed` on startup. No automatic requeue/retry is implemented by this recovery function.
- `server.ts` reference-image endpoint accepts a PNG/JPEG/WebP base64 data URL and writes decoded bytes, but the inspected handler has no dedicated decoded-byte cap or file-signature sniffing. Global Express JSON body limit is 60 MB; it is not an image-specific validation policy.
- `src/App.tsx` reads/writes `liyceum_theme` and `liyceum_ui_lang` in browser localStorage. No server-backed account preference/profile API was found in the inspected route source.
- `server/localAuth.ts` and `jobQueue.ts` use temporary-file + rename writes (positive atomic-write behavior for those JSON files), but this does not provide backup, multi-host consistency, or transactional database semantics.

**New automated audit probes added:**
- `scripts/test-system-reliability-audit.ts`
- package script `test:system-reliability-audit`
- CI step `System reliability audit probes`

The probes are deliberately source-level characterization checks. They report existing safeguards and known gaps; a green probe run does **not** mean the known gaps have been fixed. They do not simulate a real deployment restart, cross-device browser session, backup restore, or adversarial upload.

**Stage 2 classification:**
| Check | Result |
|---|---|
| Atomic JSON write patterns for auth and voice queue | PASS (source pattern) |
| 3D upload uses dedicated decoder | PASS (source pattern) |
| Account profile/avatar API | FAIL (not found in inspected server routes) |
| Cross-device dashboard preferences | FAIL (browser localStorage only) |
| Backup/restore automation | NOT VERIFIED (no focused implementation found) |
| Restart-safe voice queue recovery | FAIL (jobs are marked failed, not requeued) |
| Corrupt project handling | FAIL (silent skip + demo fallback) |
| Reference image decoded-size/signature validation | FAIL (not found in inspected handler) |

**Remaining proof required:** execute CI on this branch; inspect workflow jobs/results; run isolated runtime tests for corrupted project files and restart recovery; run real upload boundary/signature tests; and perform backup/restore and cross-device tests only in an explicitly available test environment. No production data was touched.
