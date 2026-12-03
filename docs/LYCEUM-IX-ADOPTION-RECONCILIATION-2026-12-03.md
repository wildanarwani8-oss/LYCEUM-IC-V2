# LYCEUM | IX — Adoption & Reconciliation Record
**Date:** 2026-12-03 (Asia/Jakarta)  
**Status:** Code reconciliation implemented on isolated branch; full CI passed on code HEAD `dc495de57a915d9d212fd749211b4e0c7846d6e9`.  
**Repository:** `wildanarwani8-oss/LYCEUM-IC-V2`  
**Main baseline audited:** `2af3e9ddc4ace57f235d376132e5acc2223b48c9`  
**Working branch:** `ainun/adoption-reconciliation-2026-12-03`

## 1. CEO direction and boundaries
Proceed with adoption of analyzed, compatible collaborator work. Select and adapt the best components; do not import everything indiscriminately.

This authorization does **not** authorize merging to `main`, deployment, release/publication, paid services, destructive deletion, or changes to approved organization, role hierarchy, project identity, or character identities. All production coordination remains in AINUN CORE MASTER; no collaborator handoffs are being created.

## 2. Architecture and identity invariants
- Umbrella: **LYCEUM | IX — IMPERIAL ACADEMY**.
- **AINUN CORE** is the command, orchestration, and intelligence layer.
- **FABER LUDENS** is the creation and exploration layer.
- Academic & Learning System remains the education/research layer.
- Preserve approved employee/agent names, hierarchy, role boundaries, and production characters.
- Preserve FREE-FIRST / Rp0. No paid providers, API usage, subscriptions, hosting, or model downloads without separate CEO approval.
- Gemini cloud TTS is metered and blocked by default under the Rp0 guard. A key or provider registry entry is not proof of an approved active production provider. Current health reporting must remain truthful: no active production TTS provider is certified until exact voice-manifest and runtime gates pass.

## 3. Collaborator PR and branch reconciliation

### Already merged into main (adopt existing implementation; do not duplicate)
| Merged PR | Scope | Reconciliation |
|---|---|---|
| #3 / #4, later consolidated through #10 and #13 | Audio/video QC fixes and Phase 2 CI/QA | Adopt current main implementation and its validators; actual MP4/audio/subtitle output still requires runtime proof |
| #6 | Meshy Free manual bridge | Adopt as manual Free-plan launcher/tracker only; no API key, paid calls, automatic 3D import, or billing |
| #8 | Local-first multi-user auth | Adopt canonical local auth, roles, project ownership, same-origin checks, HttpOnly session cookies and local-only storage boundaries; not production multi-instance identity |
| #10 / #13 | Phase 2 integration reconciliation | Adopt current Studio, timeline/rendering, Google Drive boundary, trio animation contracts, PSD/QC validators and asset archive policy |
| #12 | AINUN Design & Rigging registry | Adopt catalogue/routing/validator foundation; catalogue does not prove a connected desktop editor or production PSD automation |
| #21 | AINUN Voice Intelligence and worker security | Adopt Voice Lab, benchmark/worker APIs, per-node credentials, queue/lease lifecycle, TTS License Gate and tests |
| #22 | Kristoper production handoff documentation | Adopt four planning/audit documents only; these are not Kristoper production PSD/PNG assets |
| #23 | Bounded 3D intake with License Gate | Adopt capability probe, bounded GLB/glTF/OBJ/FBX intake, hash/signature validation, per-project storage and project-owner access checks; does not imply model execution, generation, rigging or animation |

### Closed/unmerged source PRs — do not merge/import wholesale
| Source PR | Decision | Reason |
|---|---|---|
| #1 Voice Intelligence draft | Superseded by #21 | #21 is the clean main-based integration |
| #2 optional OpenAI integration | Reject / keep disabled | Optional metered cloud provider conflicts with Rp0 default; no activation |
| #7 local auth foundation | Superseded by #8 | Do not import both auth implementations |
| #9 voice/auth reconciliation | Superseded by #21 | #21 contains the reviewed clean integration |
| #11 voice worker regression tests | Superseded by #21 | Tests were integrated through the clean PR |
| #17 Kristoper handoff | Superseded by #22 | Documentation only; not production artwork |
| #18 Studio-shell consolidation | Do not adopt | Closed/unmerged; preserve the approved Studio shell and active tabs |
| #19 voice-cost/3D foundation | Superseded by #23 | #23 is the clean bounded 3D/License Gate integration |

### Active review item
- PR #16 remains an open draft for Pak Guru Aidan PSD production priorities. It is planning and acceptance guidance, not evidence that the final PSD package is complete.

## 4. Regression found in current main and restored on this branch
The latest main commit `2af3e9ddc4ace57f235d376132e5acc2223b48c9` improves auth cookie/origin security, but its `server.ts` diff removed 351 lines, including the merged Voice Lab/worker API routes, the merged 3D intake endpoints, and explicit TTS gates on direct synthesis paths. It also changed health reporting to claim `gemini_tts` as the active provider.

This branch restores the compatible capabilities without reverting the newer auth implementation:
- Restored authenticated Voice Lab benchmark, worker-node provisioning/revocation, worker heartbeat, job claim/renew/complete, and orchestration-status routes from the clean PR #21 integration.
- Restored AINUN 3D capability status and project-scoped list/read/upload routes from PR #23. Routes remain behind `requireProjectAccess`; uploads use bounded signature-validated decoding and safe per-project storage.
- Reinstated the exact-voice TTS License Gate before direct Trio Gemini synthesis. Narration continues through the worker-backed orchestrator, which gates before enqueue/dispatch.
- Corrected health reporting so it does not claim an active production TTS provider while exact voice-manifest/runtime approval is absent.
- Exported a testable `createApp({ includeFrontend: false })` factory and prevented the server listener from starting when `server.ts` is imported by tests.
- Hardened 3D filename validation against path separators and NUL characters.
- Updated regression tests to validate the actual delegated orchestration architecture, fail-closed auth behavior, project isolation, worker credentials, and 3D asset access.

These changes are isolated on the working branch only. They have not been merged to main.

## 5. Trio production branch audit — no blind adoption
Branch `ainun/trio-final-psd-production` was inspected against current main:
- Branch HEAD: `6e7df95324142cefccad922aed3cbb38b53a600a`.
- GitHub compare reports 81 commits ahead and 94 behind; the branch is diverged and is **not** a safe merge candidate.
- Its own authorization/checkpoint says production is in progress but deliverables are not yet verified; all three characters must pass the same technical gate together.
- Do not merge or wholesale-copy this branch. Preserve it as an evidence/source workstream and selectively reconcile individual artifacts only after provenance and QC pass.

### Pak Guru Aidan
- A provisional 24-layer PSD exists on the trio branch (69,629,540 bytes) with 24 aligned 900×1200 RGBA exports and provisional pivot/motion evidence.
- Its QC summary explicitly says provisional technical pass and owner visual review pending.
- Two reports record different SHA-256 values for the same PSD path: `66f95c2d…` and `3769fe3b…`. This conflict is unresolved; regenerate dependent evidence from one exact immutable binary.
- Native editor open-save-close-reopen and CEO visual approval are not verified. Do not promote the PSD or exports to canonical production assets.

### Kristoper Asnawi
- Master and secondary trio reference sheets are inventoried; draft layer/pivot contracts exist.
- The handoff calls for layer-contract and occlusion-map revision, separation of body markings where appropriate, explicit transform-parent/dependency semantics, hidden-overlap inspection, and new measured pivots.
- No accepted final PSD, production PNG part pack, measured pivots, or final animation QC is evidenced.

### Asep Sekelekton
- Current SVG is a prototype, not a production rig. The hero-gesture QC explicitly failed because the source panel truncates both lower legs; do not reconstruct missing legs/shoes by guesswork.
- No accepted editable PSD/PNG production rig or independently measured pivot set is evidenced.
- The prior audit expected canonical source SHA-256 `2b3ff815…`, but that exact source remains unresolved.
- A Library image named `Lembar Karakter Kelas Santai.png` was found and inspected: 1536×1024 RGB, 2,705,593 bytes, SHA-256 `9f4c7fc355b557a49bb1658e6062218779765129acfdbffa9298f43cdc04d307`. It visibly contains the trio and Asep in tuxedo, and its hash matches the `9f4c7fc3` filename suffix used in a prior asset path. **It does not match the prior expected `2b3ff815…` hash**, so it is recorded as a candidate only, not silently substituted as the canonical source. CEO/source provenance confirmation remains required.

### Shared production blockers
- The audited environment had no native PSD editor or PSD writer library available. A parser-generated binary/structure pass is not a native editor round-trip.
- Final PSDs, independent semantic RGBA part exports, reconstructed hidden anatomy, composite parity, two independent pivot passes (≤1 px disagreement), runtime manifests/dependency DAGs, and 24 fps joint-extreme visual QC remain required for all three.
- CEO visual sign-off remains separate from technical acceptance. No character is declared production-ready by this record.

## 6. Branch work and verification evidence
- Working branch: `ainun/adoption-reconciliation-2026-12-03`.
- Initial adoption record commit: `c581c4f75cf797694d4e259a52430b9aeba1f82c`.
- CI branch-inclusion commit: `377dd7d28fc6bffabd93d2c66bb850410ff127ca`.
- Code reconciliation HEAD tested: `dc495de57a915d9d212fd749211b4e0c7846d6e9`.
- Full CI run: [47094655745](https://github.com/wildanarwani8-oss/LYCEUM-IC-V2/actions/runs/47094655745) — **SUCCESS**.
- Separate AINUN TTS License Gate run: [47094655707](https://github.com/wildanarwani8-oss/LYCEUM-IC-V2/actions/runs/47094655707) — **SUCCESS**.
- Verified CI steps include TypeScript validation, local auth, audio regression, voice orchestration/worker, disabled-auth and local-auth HTTP routes, native local-TTS fixtures, PNG integrity, character motion, AINUN registry and License Gate, provider selection/dispatch/catalog audits, 3D production guards, trio motion/visemes/assets, Pak Guru Aidan PSD/PNG/pivot checks, Google Drive/design/companion/PSD checks, and production build.
- CI is offline/fixture-based for the relevant provider and artwork checks. It does not certify a live Kokoro/Piper runtime, paid provider, native PSD editor round-trip, or CEO visual approval.

## 7. Next execution sequence
1. Verify the newest branch CI after this documentation reconciliation; fix only evidence-backed failures with minimal diffs.
2. Keep the restored voice and 3D routes on this branch until the CEO reviews the reconciliation; do not merge.
3. Resolve the Aidan PSD hash conflict from exact committed bytes and regenerate all dependent reports from one immutable file.
4. Confirm the canonical Asep source by exact hash; do not substitute the 9f4c candidate for the 2b3f expected source without CEO/source confirmation.
5. Revise Kristoper's layer/occlusion contract and continue all three PSD tracks under the shared acceptance gate.
6. Report exact adopted files, CI evidence, deferred items, blockers, and remaining CEO decisions.
7. Obtain separate explicit approval before any merge to `main`, deployment, release/publication, or paid activation.

## 8. Evidence and limits
This record is based on live GitHub PR/commit/branch inspection, file-level source comparisons, existing production checkpoint documents, Files Library metadata/materialization for the 9f4c candidate image, and GitHub Actions evidence. It does not claim that branch-only PRs have been merged, that provider catalogues are live, that local TTS engines are installed, or that any of the three final production PSD packages has passed all gates.

**Cost:** Rp0.  
**Destructive actions:** none.  
**Main-branch changes:** none.  
**Deployment/release:** none.
