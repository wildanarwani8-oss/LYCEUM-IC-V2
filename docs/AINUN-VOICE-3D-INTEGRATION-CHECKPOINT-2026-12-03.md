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
- The adapter detects local Blender and Assimp availability, reports Meshy API as unavailable, and explicitly reports text-to-3D, auto-rigging, and auto-animation as unavailable until implemented.
- Added bounded GLB/glTF/OBJ/FBX format recognition and basic signature/size validation (100 MiB default intake ceiling).
- Added `bun run validate:ainun-production-guards` for policy and asset-validation fixtures.

## Important limitations
- No local test/build command was executed in this environment.
- CI trigger gap remediation: added `ainun/p0-single-studio-shell` to the base branch `pull_request.branches` filter (commit `487f597ef930a872ad9a3c8392afa7ae5dc64c3c`, in PR #18) and added the PR #19 working branch to its own push filter. The first PR #19 CI run exposed `TS2322` in `voiceWorker.ts` because `TtsProviderId` also includes the blocked `paid_cloud_tts`; fixed by explicitly narrowing worker-supported IDs to `gemini_tts` and `espeak_local` (commit `c97959235f1db43911b1887b4a1f0b66b6978c55`). A fresh validation run for that commit is in progress; CI is NOT VERIFIED until it completes successfully.
- The 3D work is an internal capability probe plus asset validation foundation. It is not yet a file-upload endpoint, production importer, model generator, rigging engine, or animation engine.
- eSpeak remains experimental and is not promoted to production without language-quality benchmark/QC.
- With the Rp0 guard active, automated cloud TTS intentionally stops and asks for supplied narration audio or explicit owner approval; this branch does not silently fall back to a metered service.

## Governance
- No paid provider activated.
- No API secrets requested or modified.
- No merge, deployment, release, or production asset replacement performed.
- Existing Studio remains the user-facing workspace; no new panel/tab was added.

## Next actions
1. Run the new validator, TypeScript lint, and production build in CI or an authorized local checkout.
2. Fix any reported compile/test regressions.
3. Extend the 3D adapter with safe asset intake/storage and actual local Blender/Assimp execution only after engine availability is verified.
4. Benchmark local TTS for Indonesian and other required languages before production promotion.
5. Keep PR #19 draft until validation is complete; do not merge without explicit CEO approval.
