# AINUN CORE — Voice Cost Guard & 3D Foundation Checkpoint
**Date:** 2026-12-03  
**Repository:** `wildanarwani8-oss/LYCEUM-IC-V2`  
**Base:** `ainun/p0-single-studio-shell` at `8f2f6f9105fa3443063185d4d8e7cfa363e62c67`  
**Working branch:** `ainun/voice-cost-guard-3d-foundation`  
**Pull request:** #19 — https://github.com/wildanarwani8-oss/LYCEUM-IC-V2/pull/19  
**PR state:** OPEN / DRAFT / NOT MERGED  
**Cost policy:** FREE-FIRST, Rp0 target

## Implemented in this branch
- Gemini cloud TTS is classified as metered, not guaranteed free.
- Gemini TTS requires the explicit server environment flag `AINUN_ALLOW_METERED_GEMINI_TTS=true` in addition to a configured API key. The default is blocked.
- Voice status reports `activeProductionProvider: null` when no approved production provider is active.
- Voice worker stores the actual provider ID as the segment audio source; `espeak_local` is included in the audio-source type.
- Added an internal 3D capability adapter and `GET /api/ainun/3d/status`.
- The adapter detects local Blender and Assimp availability using `where.exe` on Windows and `which` on Unix-like hosts, reports Meshy API as unavailable, and explicitly reports text-to-3D, auto-rigging, and auto-animation as unavailable until implemented.
- Added bounded GLB/glTF/OBJ/FBX format recognition and basic signature/size validation; GLB validation also checks version 2 and that the declared container length matches the actual byte length.
- Added an internal project-scoped 3D asset intake API: `POST /api/projects/:id/3d-assets`, `GET /api/projects/:id/3d-assets`, and `GET /api/projects/:id/3d-assets/:assetId`.
- Intake accepts base64 data URLs with strict MIME/extension checks, canonical base64 validation, signature checks, and a 40 MiB raw-file limit (chosen to fit the existing 60 MB JSON parser limit). Files are stored under each project's ignored `storage/projects/<projectId>/3d-assets/` directory with a SHA-256 manifest; filenames are generated server-side.
- Added validator fixtures for valid GLB data URL decoding and rejection of unsupported extensions, MIME mismatch, malformed base64, and file-format mismatch. CI now runs this validator.
- Added `bun run validate:ainun-production-guards` for policy and asset-validation fixtures.

## Important limitations
- No local test/build command was executed in this environment; validation was performed by GitHub Actions.
- CI trigger gap remediation: added `ainun/p0-single-studio-shell` to the base branch `pull_request.branches` filter (commit `487f597ef930a872ad9a3c8392afa7ae5dc64c3c`, in PR #18) and the PR #19 branch to its push filter. The initial CI run exposed `TS2322` in `voiceWorker.ts` because the provider union includes blocked `paid_cloud_tts`; the worker now narrows executable IDs to `gemini_tts` and `espeak_local` (commit `c97959235f1db43911b1887b4a1f0b66b6978c55`). Full CI and production build passed on commit `1cd75f5bb17fd6c56b240b593f7b906031aaedb0` (PR run https://github.com/wildanarwani8-oss/LYCEUM-IC-V2/actions/runs/46962174534), including the new 3D intake validator and strict GLB declared-length check. Windows/Unix engine-discovery portability passed full CI on code commit `5462a6d02bc8b11f15760f938dc45a320c67b047` (run https://github.com/wildanarwani8-oss/LYCEUM-IC-V2/actions/runs/46962290136). The latest checkpoint/document commit `79ecaa369ddcfa477e26a7371d78ab8588031fb6` also passed the complete pull-request CI and production build (run https://github.com/wildanarwani8-oss/LYCEUM-IC-V2/actions/runs/46962378962).
- The 3D upload endpoint is a safe intake/storage foundation only. It does not yet deeply parse imported model graphs, resolve external dependencies, execute Blender/Assimp, generate models, rig characters, or animate them. No archive extraction is performed.
- eSpeak remains experimental and is not promoted to production without language-quality benchmark/QC.
- With the Rp0 guard active, automated cloud TTS intentionally stops and asks for supplied narration audio or explicit owner approval; this branch does not silently fall back to a metered service.

## Governance
- No paid provider activated.
- No API secrets requested or modified.
- No merge, deployment, release, or production asset replacement performed.
- Existing Studio remains the user-facing workspace; no new panel/tab was added.

## Next actions
1. Continue with deep model dependency inspection and execution gating; current CI and production build are green.
2. Add deep model inspection and reference-dependency policy before allowing Blender/Assimp to open uploaded assets.
3. Verify local Blender/Assimp availability in the target runtime before adding actual processing jobs.
4. Benchmark local TTS for Indonesian and other required languages before production promotion.
5. Keep PR #19 draft until validation is complete; do not merge without explicit CEO approval.

## Latest timeline checkpoint — 2026-12-03 (live re-verification)
- Verified PR #19 head: `a04fc87573cbb26a23d7f3f6fc38158f7cd9ef9b`.
- PR remains OPEN / DRAFT / NOT MERGED; base remains `ainun/p0-single-studio-shell` at `8f2f6f9105fa3443063185d4d8e7cfa363e62c67`.
- Latest workflow: **LYCEUM IX CI**, run #894 / ID `46962539590`, event `pull_request`, completed **SUCCESS** on the exact PR HEAD above.
- Current PR metadata at checkpoint: 32 commits, 12 changed files, 435 additions, 40 deletions.
- This green run validates the latest documentation-only HEAD; the prior implementation and Windows/Unix engine-discovery changes also have their own successful full CI/build runs linked above.
- No governance state changed: FREE-FIRST/Rp0 remains active; no paid provider, merge, deployment, release, or production asset replacement.
- Resume point: deep model dependency inspection and execution gating; then verify target-runtime Blender/Assimp availability before controlled processing jobs; benchmark Indonesian eSpeak/local TTS before production promotion; continue integrating capabilities behind the existing Studio through AINUN CORE.
