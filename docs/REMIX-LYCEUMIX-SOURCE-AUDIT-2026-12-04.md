# Remix LYCEUM|IX — Source Audit & Adoption Map
Date: 2026-12-04

## Status
- Phase: source audit / extraction map only.
- Target repository: `wildanarwani8-oss/LYCEUM-IC-V2`.
- Working branch: `feat/remix-lyceumix-adoption-2026-12-04`.
- Base branch: `fix/classroom-trailer-visual-audit-2026-12-04` (PR30 head); this keeps the work isolated from `main`.
- Source repository: `wildanarwani8-oss/Remix-LYCEUM-IX-Ainun-Superbrain`.
- Source branch: `main`.
- Source HEAD audited: `8a98c5c2de343fd240cdd590377371f38d87e4db`.
- No source files have been copied into the target application in this phase.
- No merge, deployment, or change to target `main` is performed.

## 1. Source repository snapshot
- Public TypeScript repository, default branch `main`.
- Two commits are present on `main`: initial commit `ead074e7c5dde6f7e85fdaa3233e0789465fde54`, followed by `8a98c5c2de343fd240cdd590377371f38d87e4db`.
- One branch (`main`) and no pull requests were found at audit time.
- The second commit removes the initial AI Studio README and adds the app implementation.
- Root files include `index.html`, `package.json`, `tsconfig.json`, `metadata.json`, `src/`, and `public/`.
- No source `.github/workflows` directory was present in the root listing.
- A test file exists at `src/core/logic.test.ts`, but `package.json` exposes only `dev`, `build`, `preview`, `clean`, and `lint`; there is no test script.

## 2. Source architecture
The source is a Vite + TypeScript application with an imperative DOM UI, not a React application:
- `src/index.ts`: bootstraps XRBlocks, creates `ClassroomScene`, initializes the renderer, and mounts `AppShell`.
- `src/ui/AppShell.ts`: large imperative DOM shell and interaction controller (about 79.5 KB at audited HEAD).
- `src/scene/ClassroomScene.ts`: Three.js/XRBlocks classroom renderer (about 40 KB).
- `src/core/state.ts`: theme palettes, language catalog, and shared UI helpers.
- `src/data/`: character specifications, portraits, dialogue, specialist directory, translations, trailer sequence, studio generator, and export package logic.
- `src/services/videoExporter.ts`: browser-side video rendering/export.
- `src/index.css`: custom `lx-` design system and responsive styling.

Dependencies include Vite, TypeScript, Three.js, XRBlocks, Google GenAI SDK, OpenAI SDK, MediaPipe audio/vision, and supporting 3D libraries. Dependency presence alone does not prove a feature is wired or operational.

## 3. Extracted feature inventory

### A. Main workspaces and global controls
- Three main workspaces: Trailer, Ruang Kelas, and Ainun Superbrain.
- Language selector declares seven languages: Indonesian, Sundanese, English, Russian, Chinese, Japanese, and Korean.
- Light, dark, and automatic theme modes.
- XR/simulator entry is conditional on the `?simulator` query parameter in the bootstrap path.
- Header and UI strings are custom-built in `AppShell` and `translations.ts`.

### B. Classroom / 3D stage
- Three.js scene initialized through XRBlocks.
- Classroom environment includes floor, walls/backdrop, bookshelves, board, lights, shadows, and camera/orbit controls.
- Character standees are rendered as textured planes/rigs with name badges and expression labels.
- The scene includes seven character IDs in the source data: Pak Guru A Idan, Asep Wacana, Kogoro Mouri, Kristoper Asnawi, Asep Sekelekton, Ainun, and Teteh Yoona.
- Scene uses a software-WebGL detection path and a slower paced render loop fallback.

### C. Character artwork
- Six JPG image assets under `src/assets/images/`: Ainun, Asep Sekelekton, classroom bookshelves, Kristoper, Pak Guru A Idan, and Teteh Yoona.
- Asep Wacana and Kogoro Mouri artwork are embedded/generated as SVG strings in `characterSpecs.ts`.
- One additional AI Studio JFIF asset exists under `public/assets/aistudio/`.
- Asset dimensions, alpha channels, provenance, usage rights, and visual quality have not yet been independently verified.

### D. Ainun Superbrain
- Directory contains 30 specialist profiles and division/role metadata.
- `filterSpecialists` filters this static directory by division and text.
- Important functional qualification: `AppShell.handleAskAinun()` calls `consultAinunSuperbrain()` locally. The inspected function selects profiles by keyword and returns fixed multilingual synthesis/fiscal-note templates. It does not call a live model API in the inspected implementation.
- Therefore, the UI's “30 AI specialists” should currently be treated as a specialist directory / deterministic local consultation prototype, not verified multi-agent AI orchestration.
- `@google/genai` and `openai` appear in dependencies, but no live provider call was identified in the inspected AppShell/specialist consultation path. A separate provider integration audit is still required before claiming full-repository absence.

### E. Trailer and production studio
- Five default trailer slots are defined: `wapres_imagine`, `jokowi_clip`, `bahlil_clip`, `wapres_return`, and `classroom_opening`.
- Slot operations include reorder, assign/clear uploaded media, natural-duration handling, duration updates, and transitions (cut, crossfade, slide, zoom).
- Procedural canvas frames are available when a slot uses automatic animation.
- Studio generator creates dialogue beats and storyboard scenes from local code/data; the inspected interaction handler calls `generateSatiricalEpisode()` locally.
- Export package helpers create JSON/TXT production packages.
- Video export uses browser-side MediaRecorder/canvas logic and offers 720p, 1080p, and 4K resolution settings; actual browser codec support and playback/download behavior are not verified in this audit.

## 4. Technical and quality findings
1. The source UI is imperative DOM/TypeScript, whereas LYCEUM-IC-V2 is React/Vite. Port UI concepts and reusable domain data selectively; do not transplant AppShell wholesale.
2. Three.js/XRBlocks is a significant new runtime surface. Integrate only if it can coexist with the target's existing classroom canvas, rendering, animation, and mobile performance constraints.
3. Source has no configured test command despite a Node test file.
4. Source has no visible GitHub Actions workflow in the inspected root structure.
5. Source has no README at audited HEAD (the prior README was removed in the second commit).
6. No local install, TypeScript lint, production build, automated test, or browser/XR run was performed in this connector-only audit. These remain NOT VERIFIED.
7. The source contains political satire and named public-figure trailer slots; any content reuse should be checked against target editorial policy and rights requirements.
8. Source image files are large JPGs (roughly 0.5–0.93 MB each), so optimize/convert only after inspecting quality and preserving original masters.

## 5. Adoption map for LYCEUM-IC-V2

| Source capability | Candidate target treatment | Gate / caution |
|---|---|---|
| Three-workspace navigation | Reuse or refine existing Trailer / Ruang Kelas / AINUN Superbrain navigation already represented in the PR25–PR30 UI workstream | Avoid duplicate shells and navigation state |
| Theme and language controls | Map to existing target theme/i18n systems | Preserve target catalogs and persistence |
| Classroom composition | Adopt selected layout ideas (library shelves, material board, character staging, nameplates) into existing ClassroomWorkspace / StudioCanvasStage | Do not replace target renderer or exported-video canvas |
| Character nameplates / expressions | Map source data to existing target trio/character model | Do not duplicate character state or override official Aidan assets |
| Specialist grid | Adopt directory presentation and filters; connect to target AINUN services only through verified routes | Do not present local canned responses as live AI |
| Trailer slot editor | Compare source five-slot concept with target's existing segment/timeline model | Do not replace target render pipeline or media persistence |
| Storyboard / script | Reuse presentation pattern, but keep target project/segment as source of truth | Avoid parallel generated-script state |
| Video export | Use source UX as reference only | Target verified render/download APIs remain authoritative |
| XR | Treat as optional future capability | Do not expose a fake XR action; require device/browser validation |

## 6. Existing target work discovered
At audit time, LYCEUM-IC-V2 already has an open, isolated UI workstream:
- PR25 — UI: LYCEUMIX Adaptation (draft), branch `feat/lyceumix-ui-adaptation-2026-12-04`.
- PR26 — QA: server app factory and HTTP tests (draft).
- PR27 — UI: stale preview and Imperial Academy visual integration (draft).
- PR28 — Responsive UI & Accessibility (draft).
- PR29 — UI: Classroom & Trailer Workspace (draft).
- PR30 — UI: Classroom & Trailer Visual Audit Fixes (draft).

PR25's existing blueprint explicitly adopts a reference's workspace composition while preserving the target's Imperial Academy identity and production logic. The newly audited source repository is a separate, newer codebase. This new adoption must be treated as an additional source audit, not assumed to be the same source as PR25. The new branch is based on PR30's head to keep the new work isolated and downstream of the latest current UI stack.

## 7. Recommended next phases
- **A1 — Asset audit:** inspect all source artwork at full resolution; record dimensions, alpha, file hashes, provenance, and licensing/ownership evidence. Keep original assets untouched.
- **A2 — UI extraction:** prepare component-by-component design/interaction specs from the screenshot and source code, including desktop/mobile behavior and state ownership.
- **A3 — Compatibility spike:** verify target stack dependencies and decide whether to port visual-only Three.js elements or keep the existing target renderer.
- **A4 — AI truthfulness/security:** map the static specialist logic to target AINUN services; never expose provider keys in browser code; require real server-side routes and tests for live AI.
- **A5 — selective implementation:** implement on this isolated branch only, reuse target components/state/services, and keep changes behind existing project architecture.
- **A6 — validation:** TypeScript, focused tests, full regression suite, production build, desktop/mobile browser QA, keyboard/accessibility checks, actual export/download tests, and XR tests only if XR is retained.

## 8. Governance and acceptance
- Keep target `main` and all existing PR branches unchanged.
- No merge, deployment, paid API/provider activation, paid asset, or external hosting.
- No claim of completed extraction, successful build, or functional live AI until evidenced by executed tests.
- This audit document is the only intended change in this phase.
- A subsequent implementation PR requires separate review; merge/deployment requires explicit approval.
