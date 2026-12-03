# AINUN CORE — JARVIS-Level Conversation & Integrated Production Ecosystem
**Blueprint date:** 2026-12-03 (Asia/Jakarta)  
**Repository:** `wildanarwani8-oss/LYCEUM-IC-V2`  
**Base audited:** `main` at `2af3e9ddc4ace57f235d376132e5acc2223b48c9`  
**Blueprint branch:** `ainun/jarvis-core-production-ecosystem-blueprint-2026-12-03`  
**Status:** Phase 0 architecture blueprint; no application code changed by this document.

## 1. CEO-approved product direction

Build one integrated LYCEUM | IX ecosystem in which AINUN CORE is the conversational command, planning, orchestration, and intelligence layer. The CEO gives an idea or instruction by voice or text. AINUN interprets it, discusses ambiguities, creates an ordered plan, coordinates available capabilities, monitors progress, performs quality checks, and presents selectable results. The CEO remains the final authority.

### AINUN voice identity
- Voice character: **warm** — feminine, friendly, natural, calm, and comfortable to listen to.
- Conversation style: **hybrid** — natural companion-like discussion for open conversation; concise JARVIS-style communication for commands, status, and execution.
- Voice interaction: bidirectional speech input and spoken responses, with persistent text transcript and searchable conversation history.
- These are design decisions only; no production voice identity is currently certified or activated by this blueprint.

### Autonomy and learning
AINUN should proactively research, analyze, recommend, reflect on outcomes, and propose improvements. It must not silently rewrite its own production code, policies, identity, memory governance, or permissions.

## 2. Core operating principles

1. **FREE-FIRST / Rp0 target.** Prefer browser-native and local capabilities after quality, privacy, licensing, device-performance, and maintenance checks. Metered/paid providers stay disabled unless the CEO separately approves.
2. **One master account.** All LYCEUM | IX coordination, audit, integration, and reporting take place in this master workspace. Do not request or depend on collaborator-account handoffs.
3. **Single source of truth.** Preserve current repository, approved roles, character identities, three-segment episode model, and source assets.
4. **Modular and optional.** All creative outputs are available as selectable modules. AINUN recommends which ones fit the request; it does not force every feature into every project.
5. **Automation with gates.** Routine, reversible, approved production steps can run automatically. Public release, deployment, paid usage, destructive actions, main-branch merge, policy/core changes, and irreversible actions require explicit CEO approval.
6. **Evidence-first.** Report implemented, tested, available, experimental, blocked, and proposed capabilities separately. Never present a catalogue or adapter stub as a live integration.

## 3. Current repository observations (read-only audit)

Audited on 2026-12-03:
- `LYCEUM-IC-V2` is the parent React/TypeScript application; default branch is `main`.
- Main HEAD at audit: `2af3e9ddc4ace57f235d376132e5acc2223b48c9`.
- The application already has project create/load/update flows and a debounced project autosave in `src/App.tsx`; project persistence is therefore an existing foundation, not a feature to duplicate blindly.
- Existing user-facing areas include Studio, timeline, QC, AINUN voice panel, design/rigging, Voice Intelligence, profile, settings, and a manual Meshy bridge.
- `AinunVoicePanel` currently manages voice status, benchmark, and regression controls; it is not yet a general-purpose conversational companion.
- `VoiceIntelligencePanel` currently exposes provider catalogue, worker/orchestration status, and manual benchmark workflows; manual scoring is not an automated voice-quality test.
- `src/ai/ainunOrchestration.ts` provides deterministic provider ranking and FREE-FIRST policy primitives. It explicitly does not fabricate or invoke missing integrations. Default parallel-worker ceiling is four.
- The application retains the Opening / Materi Utama / Closing episode segment model. Keep it. Any five-beat trailer/sequence format must be an adapter/output format, not a replacement for the three-segment episode structure.
- Existing server-side project storage and render/QC paths should be extended only after checking current tests and persistence contracts.
- The repository contains many pre-existing AINUN branches and PRs. Reconcile before duplicating work. PR #16 remains open and is a planning note for Pak Guru Aidan PSD, not proof that final PSD assets are complete.
- A separate adoption/reconciliation branch exists and documents restored voice/3D routes and passing CI, but those branch-only changes are not automatically part of `main`. Review its exact head and evidence before any adoption or merge.
- Current `main` must be treated as the source baseline until the CEO approves another integration point. No merge is authorized by this blueprint.

## 4. Target architecture

### A. AINUN Conversation & Companion Layer
- Unified text and voice conversation surface.
- Speech-to-text input, turn-taking, interruption/barge-in, spoken response, and visible transcript.
- Conversation sessions with summaries, search, and explicit project links.
- Context assembly from current project, approved decisions, relevant history, and source-of-truth files.
- Clear uncertainty and provenance; separate facts, assumptions, recommendations, and pending questions.
- Android-first responsive experience, with text-only fallback when microphone, speaker, browser API, or network capability is unavailable.

### B. AINUN Core Brain
- Intent understanding and task classification.
- Reasoning and plan decomposition into small, dependency-aware tasks.
- Deterministic orchestration of real, permissioned adapters.
- Serial execution by default; bounded distributed parallel work only when tasks are independent.
- Retry, timeout, cancellation, checkpointing, and human escalation.
- Approval policy and auditable action ledger.
- No unrestricted shell, browser, external account, or provider access.

### C. Continuous Intelligence Development Engine
- Knowledge acquisition from approved sources with provenance and timestamps.
- Retrieval and structured knowledge indexing.
- Reflection on task outcomes and QC failures.
- Proposal generation for prompts, workflow, routing, tests, and documentation improvements.
- Sandboxed experiments and benchmark comparisons.
- Versioned candidate improvements, rollback plan, and regression tests.
- CEO approval required before production code, core architecture, policy, role, or permission changes.
- No claim that model weights self-improve unless a separately authorized training/fine-tuning pipeline is actually built and evaluated.

### D. Integrated Media & Production Pipeline
AINUN turns one instruction into a dependency-ordered workflow:
1. Understand brief and ask only essential clarifying questions.
2. Research and validate source material.
3. Create learning objectives, outline, and script.
4. Build dialogue, narration, and timing.
5. Create storyboard, shot list, visual prompts, and asset checklist.
6. Select characters, expressions, animation, backgrounds, and media.
7. Produce voice/audio/subtitles using eligible providers or user-supplied assets.
8. Assemble and render the episode.
9. Run technical and editorial QC.
10. Present preview, variants, revision suggestions, and export options.

The CEO should primarily choose creative options and approve consequential actions, not manually arrange the production sequence.

### E. Optional Cinematic Promotion Studio
One project can optionally produce:
- Cinematic film-style trailer.
- Short social teasers (platform-specific aspect ratios and duration).
- Episode promotion package (poster, announcement, character introductions, countdown/CTA).
- Inserted video, photo, audio, text, logo, transitions, narration, music, and sound effects.

All are optional per project. AINUN recommends a package from the brief and lets the CEO select or disable outputs. Trailer story beats may use five or more shots internally while the main episode remains Opening / Materi Utama / Closing.

### F. Shared XRBlocks / Three.js Virtual Production
Use one shared 3D engine with two access modes:
- **Integrated mode:** open the 3D stage inside the video or trailer workflow.
- **Standalone mode:** open a dedicated 3D virtual-production workspace for character, environment, animation, camera, and lighting work.

Both modes share the same project assets, character identities, scene configurations, and persistence. XRBlocks/Three.js is a 3D scene and spatial-UI foundation; it is not itself a complete trailer editor, video renderer, model generator, auto-rigger, or auto-animator. Feature availability must be probed and truthfully reported. Android performance fallback and non-3D alternatives are required.

### G. Project Persistence & Media Library
Extend existing project persistence rather than creating a competing project store:
- Save project brief, plan, script versions, storyboards, selected options, media references, 3D scene configuration, render jobs, QC reports, and approvals.
- Autosave with visible state, recovery after interruption, version history, and explicit export/backup.
- Store references and hashes for assets; preserve original files and provenance.
- Keep project permissions and data isolation enforced server-side.

## 5. Automation contract

For each instruction, AINUN creates a task graph with:
- task ID, objective, owner/adapter, dependencies, input/output contract, status, retry policy, cost class, license/privacy state, evidence, and approval requirement.
- AINUN chooses the smallest valid workflow and leaves optional modules off unless requested or recommended.
- AINUN may run low-risk, reversible steps automatically when a real adapter exists and all policy checks pass.
- If an adapter is absent, AINUN prepares a plan or manual handoff and marks the task blocked; it must not simulate completion.
- Each milestone returns a CEO-friendly summary and choices: accept, revise, skip optional module, or request further analysis.
- Export, publish, deploy, paid calls, merge, deletion, and production-core changes remain gated.

## 6. Delivery phases and acceptance gates

### Phase 0 — Reconciliation & architecture baseline
- Inspect main, all relevant branches/PRs, tests, existing persistence, voice and orchestration routes, and adoption-branch diffs.
- Produce a source-of-truth register and dependency map.
- Identify duplicated, stale, branch-only, and unsafe code paths.
- Acceptance: exact commit references, evidence-backed capability matrix, no unverified status claims.

### Phase 1 — Conversation foundation
- Design session/message/transcript data model and API contracts.
- Build text-first conversation UI and session persistence before voice streaming.
- Add project context linking, search, summary, and audit events.
- Acceptance: conversations survive refresh/restart, can be searched, and project context is explicit.

### Phase 2 — Bidirectional voice
- Add speech input, speech output, turn-taking, interruption, transcript synchronization, device fallback, and language tests.
- Apply warm feminine voice identity and hybrid conversational style as product requirements.
- Prefer local/browser-native or demonstrably free providers; exact license and quality gates before activation.
- Acceptance: Indonesian speech recognition and response are measured; text transcript is complete; no metered service is called by default; Android/browser fallback works.

### Phase 3 — Core orchestration & task graph
- Convert conversation intents into plans and dependency-aware tasks.
- Integrate only verified adapters; bounded concurrency; retries, cancellation, and checkpoint recovery.
- Approval policy and audit log.
- Acceptance: deterministic task graph, truthful status, policy tests, no duplicate execution, safe resume.

### Phase 4 — Automated episode production
- Connect research, learning objectives, script, storyboard, media, voice, render, and QC.
- Preserve the three-segment episode structure.
- Acceptance: one brief produces a complete reviewable production package; every step has traceable inputs/outputs and QC.

### Phase 5 — Cinematic promotion & shared 3D
- Add optional trailer, social teaser, and promotion package.
- Adapt LYCEUMIX UI/workflows into the existing React app; isolate Three.js/XRBlocks scene runtime behind a shared integration layer.
- Provide integrated and standalone access to the same 3D engine.
- Acceptance: optional outputs can be enabled/disabled independently; 3D assets/config persist and transfer between modes; mobile fallback works.

### Phase 6 — Continuous Intelligence Development
- Add knowledge ingestion, retrieval, reflection, experiments, benchmarks, candidate improvements, and rollback.
- Acceptance: every proposed improvement is evidence-backed, tested in isolation, versioned, and requires CEO approval before production change.

### Phase 7 — End-to-end reliability & release readiness
- Cross-module regression, accessibility, mobile performance, security/privacy, licensing, backup/recovery, and failure drills.
- Acceptance: documented test evidence and CEO review. Deployment/release requires separate explicit approval.

## 7. Immediate execution order

1. Finish Phase 0: reconcile current `main` against the adoption/reliability/voice/3D branches and existing PRs. Do not duplicate existing code.
2. Maintain the existing P0 Pak Guru Aidan/trio production workstream and its source/QC gates; do not silently promote provisional assets.
3. Build a capability matrix for current conversation, voice, orchestration, project persistence, media, trailer, XRBlocks, and self-improvement features.
4. Present the Phase 1 implementation proposal and exact files/APIs to the CEO before code changes.
5. Only then begin isolated implementation with tests. No merge to `main`.

## 8. Non-goals and prohibited shortcuts

- No new parallel app or replacement shell.
- No replacement of the three-segment episode model with a trailer sequence model.
- No assumption that XRBlocks supplies video editing/rendering or automatic character generation.
- No provider catalogues described as live integrations.
- No unbounded self-modification, autonomous policy changes, or hidden training.
- No paid API, hosting, model download, subscription, or service activation without explicit approval.
- No deployment, release, publication, destructive asset replacement, or main merge without separate approval.
- No external collaborator-account coordination; this master workspace is the single coordination point.

## 9. CEO decisions already captured

- AINUN voice character: **warm**.
- Conversation style: **hybrid natural + JARVIS-style**.
- Communication: bidirectional voice plus persistent readable/searchable text transcript.
- Video production: automate and systematize the workflow; CEO selects creative options and reviews results.
- Trailer formats: cinematic trailer, social teaser, and episode promotion package are all available but optional.
- Media types: video, photo, audio, and text are selectable.
- XRBlocks: integrated and standalone access modes share one 3D engine and project data.
- AINUN intelligence: continuous learning, reflection, proactive research, sandboxed improvement proposals, benchmark/QC, and CEO-governed production changes.
- Governance: FREE-FIRST/Rp0, master-account-only coordination, CEO final authority.

---
**Status note:** This file records the approved product direction and proposed architecture. It does not claim that the planned capabilities are implemented. Phase 0 audit is underway; no production code, main branch, deployment, or paid provider was changed by this blueprint.
