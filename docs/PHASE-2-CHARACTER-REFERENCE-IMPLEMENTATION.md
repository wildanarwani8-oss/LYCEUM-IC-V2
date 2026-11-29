# Phase 2 — Approved Character Reference Audit and Implementation Plan

**Repository:** `wildanarwani8-oss/LYCEUM-IC-V2`  
**Working branch:** `ainun/phase-2-integration`  
**Scope:** KELAS SANTAI PAK GURU AIDAN trio animation  
**Status:** Reference audit completed; asset adaptation and browser/export QC pending.

## 1. Phase relationship

Phase 1 is the approved visual-design foundation. Phase 2 is its direct production continuation: adapt the approved designs into raster-layered, riggable assets (PSD master or transparent PNG layers), build expressive character acting and dialogue-aware animation, then validate the result in the video studio. Existing SVG assets are retained as prototypes/legacy assets, not treated as the authoritative layered master for fidelity-critical character rigging. Phase 2 must not restart the character design or silently replace approved identities.

## 2. Official references located

The following CEO-approved Phase 1 files were found in the user's ChatGPT Library and inspected:

- `Poster Karakter Kelas Santai Pak Guru Aidan(1).png`
- `Lembar Karakter Kelas Santai.png`

The master sheet visibly includes:
- Pak Guru Aidan front/side/back/three-quarter views and a set of distinct facial expressions and teaching poses.
- Kristoper Asnawi turnarounds, joyful/winking/surprised/angry/sleepy expressions, blue patterned headband, dark blue traditional-style outfit with gold accents, and beaded medallion necklace.
- Asep Sekelekton turnarounds, grin/laugh/shock/cool/thinking expressions, and black tuxedo acting poses.

These references are currently in Library, not repository-local files. Do not claim they are committed to GitHub.

## 3. Repository asset audit

### Pak Guru Aidan
Existing assets:
- `pak-guru-aidan-front.svg` — preserved V1 master.
- `pak-guru-aidan-rig-ready.svg` — working derivative with independent named layers.
- `rig-ready-manifest.json` — provisional pivots and validation notes.

Current state: the V1 face/costume geometry is preserved, and the rig derivative exposes facial and limb groups. However, expression artwork/variants and phoneme visemes are not yet complete. Pivots, seams, preview/export parity, and browser QC remain pending.

Implementation direction: preserve face, hair, glasses, facial hair, suit, vest and shirt exactly; add expression/viseme controls as overlays or independently addressable assets without replacing the master geometry.

### Kristoper Asnawi
Existing asset:
- `kristoper-asnawi-front.svg` — layered front-view prototype.

Current state: layer groups exist for tail, body, paws, head, stripes, face, headband and beads; current motion is deterministic secondary motion, not a full expressive rig.

Reference mismatch to resolve:
- Current SVG does not yet reproduce the approved dark navy/blue patterned traditional-style outfit with gold accents.
- Current headband and necklace do not yet match the approved blue patterned headband and prominent beaded medallion necklace.
- Facial artwork is grouped and does not yet provide the full expression set independently.

Implementation direction: adapt the existing prototype to the approved costume/accessories and create separately controllable eyes/eyelids, brows, mouth shapes and expressive poses. Preserve tiger identity, stripes, muzzle, proportions and tail.

### Asep Sekelekton
Existing asset:
- `asep-sekelekton-front.svg` — layered front-view prototype.

Current state: layer groups exist for legs, arms, ribcage, tuxedo, skull, jaw and bow tie. Current motion is a basic deterministic preview, not a complete acting rig.

Implementation direction: preserve the black tuxedo, bow tie and skull silhouette; separate jaw states and facial/emotive overlays; add head, arm, hand and full-body comic acting. No Baduy styling.

## 4. Required Phase 2 animation quality

The target is expressive, anime-influenced character acting—not merely a bobbing SVG puppet.

- Eyes: independent gaze direction, blink/eyelid states and emotional eye shapes.
- Brows: emotion-driven shapes and timing.
- Mouth: speaking visemes plus smile, laugh, surprise, concern and other emotional shapes.
- Head: turns, tilts, anticipation and follow-through.
- Body: torso shifts, breathing, weight changes and readable poses.
- Arms/hands: pointing, presenting, waving, teaching and character-specific gestures.
- Secondary motion: Kristoper's ears/tail/accessories and Asep's jaw/limbs, with controlled follow-through.
- Acting: dialogue- and emotion-aware timing, pauses, reactions and transitions; deterministic and reproducible for export.

## 5. Work sequence

1. Keep the approved references as the visual authority and retain all existing source assets.
2. Compare current renders against the official model sheet and record concrete mismatches.
3. Obtain/prepare a layered raster master for Pak Guru Aidan (PSD preferred) or a complete transparent PNG-per-layer set; do not fabricate missing detail by tracing the SVG prototype.
4. Define stable layer IDs, pivots, anchor points, canvas dimensions, and front-to-back ordering for the raster assets.
5. Build and validate a raster-layer loader/renderer in the Studio while preserving the approved artwork's pixel-level details.
6. Repeat the same raster preparation for Kristoper and Asep, resolving their documented costume and expression mismatches against the official model sheet.
7. Implement per-character acting clips and dialogue/viseme hooks using the raster layers.
8. Validate transparent layer isolation, pivots, overlap/seams and renderer ordering.
9. Run browser preview and exported-frame comparisons in both 16:9 and 9:16.
10. Only mark visual QC complete after actual visual inspection and successful automated checks.

## 6. Guardrails

- Work only on `ainun/phase-2-integration`.
- Do not merge to `main`, deploy, publish, delete approved source assets, or activate paid services without separate CEO approval.
- Do not describe a prototype, manifest entry or deterministic motion helper as production-ready animation.
- Keep original masters intact; use reversible derivatives and explicit manifests.
- Report CI/browser/export status from actual results only.


## 7. Raster-first rigging correction (current production direction)

The rigging source-of-truth is now **layered raster artwork**, not SVG:

- Preferred editable master: layered PSD with independently named body/face/accessory layers.
- Open/interchange alternative: transparent PNG per independently controllable part, plus a manifest describing dimensions, pivots, anchors, z-order, and naming.
- Runtime: load the transparent raster layers and animate them with the Studio's 2D transform/mesh pipeline. Preserve original pixel detail; do not redraw or vector-trace the approved illustration as a substitute for the source artwork.
- SVG files and the existing SVG rig loader remain in the repository as reversible prototypes/legacy paths during migration. Do not delete them or extend them as the fidelity-critical character master without a new explicit review.
- PSD support is an asset-ingestion requirement, not a claim that every target rigging application accepts identical PSD features. Validate import compatibility and layer preservation with the chosen toolchain before committing to a specific external rigging format.
- Final video delivery remains MP4 (H.264 preferred; H.265 optional) or WebM. Export implementation and codec availability must be verified separately.

### Raster asset acceptance gate
1. Compare the raster master to the approved Phase 1 reference at native resolution.
2. Confirm every required layer is present, transparent outside its artwork, and named consistently.
3. Confirm no missing pixels at joints, no unintended holes, and sufficient hidden overlap for deformation.
4. Confirm pivots and mesh deformation do not visibly distort the face, glasses, hair, costume, or signature details.
5. Confirm preview and exported frames use the same raster render path.
6. Record visual QC only after inspection of actual rendered frames in 16:9 and 9:16.

**Current limitation:** no layered PSD or complete PNG-per-part master is yet present in the repository. The raster-first migration is therefore specified but not yet implemented. The official Phase 1 reference images remain in the user's Library and must be supplied/materialized as source artwork before pixel-faithful layer extraction can be performed.


### Raster loader implementation status (2026-11-29)

The first reversible runtime step is now in the branch: `src/animation/pakGuruAidanSvgRig.ts` checks for `rig-raster-manifest.json` and prefers a complete transparent-PNG layer set when present. The manifest contract requires all current independently animated layer IDs, same-origin PNG paths under the Pak Guru Aidan asset directory, and the existing 900×1200 stage coordinate system. Every loaded PNG is checked against those dimensions before it is accepted. If the manifest is absent (404), the existing SVG prototype remains the fallback so the current Studio does not lose its preview path.

A deterministic manifest validator is available through `bun run validate:raster-rig` and is included in CI. This validates the contract and unsafe/incomplete paths; it does **not** prove the future PNG artwork is visually faithful, nor does it create or substitute for the missing raster source files.

**Still blocked on source artwork:** the repository does not yet contain the approved layered PSD or complete transparent PNG-per-part set. Therefore the raster runtime is prepared but cannot become the active character source until the CEO-approved original artwork is supplied and extracted. Browser/export visual QC remains pending.


### Studio reliability and identity corrections (2026-11-29)

- The raster manifest validator now rejects malformed payloads, incompatible canvas dimensions, non-local or non-PNG paths, path traversal/query variants, and duplicate PNG sources across independently animated parts.
- The timeline bar now allocates segment widths by duration weights through flex sizing, preserving proportional widths without forcing a 12% minimum that could overflow the total timeline.
- Segment target-duration editing now enforces the UI's documented 4–600 second range.
- Segment render invalidation is centralized in `hasSegmentRenderInputsChanged`. Changes to script, animation, subtitles, voice, pace, audio source/provenance/URL/duration, speech energy, lip-sync method, video/subtitle language, aspect ratio, project title, or portrait calibration mark existing segment and full-video exports stale. A dedicated deterministic validation script covers these dependencies and runs in CI.
- Corrected the official brand spelling to **LYCEUM | IX** in server-rendered overlay labels and server messages.

CI verifies the TypeScript build, existing animation and asset checks, raster manifest validation, and segment render invalidation tests. This is code-level verification; it does not replace browser visual QC or a real end-to-end export using approved raster character assets.


Additional QC guardrails:
- Changing or resetting the Pak Guru Aidan reference portrait now invalidates all existing segment and full-video exports; project metadata changes that affect composition are also included in the shared render-input comparison.
- QC now warns when a segment was produced by the static `server_ffmpeg` fallback. Such a file may be technically decodable, but it uses a still portrait rather than the animated Studio canvas rig and must not be mistaken for a fully animated character export.

## 8. Animated frame-export safety gate

The Studio preview may use the approved portrait as a temporary visual fallback while character assets are loading or if the rig cannot be loaded. That fallback is not acceptable as a production animation export. `StudioCanvasStage.exportSegmentFrames` now refuses to create a frame batch unless the Pak Guru Aidan rig layers are loaded. This prevents still-portrait frames from being passed to the video encoder and mislabeled as `browser_canvas_ffmpeg`. The user can retry after the rig is visible in the preview; a genuine rig-load failure must be resolved rather than silently exporting a static presenter.

Automated CI validates TypeScript and the production build for this guard. Actual browser interaction, visual comparison, and exported-frame inspection remain pending and must still be completed before visual QC is marked PASS.

## 9. Full-video animation integrity gate

A segment encoded through the server portrait fallback is not an animated character segment. The full-video merge now rejects any existing/verified segment artifact whose render method is not explicitly `browser_canvas_ffmpeg`, including legacy artifacts with an unknown render method. Such segments must be re-rendered from the Studio canvas with the Pak Guru Aidan rig loaded before Opening, Materi Utama, and Closing can be merged. Automated render-invalidation validation covers static fallback, legacy/unknown method, and valid animated canvas cases. Browser playback and real export QC remain separate required checks.

## 10. Browser frame-batch completeness gate

When the Studio submits a browser-rendered frame batch, the server now requires the batch directory to exist, the JPEG filenames to form a complete zero-based sequential series, the frame count to cover at least 90% of the measured render duration (with a 12-frame minimum), and every frame file to be at least 500 bytes. Missing, truncated, or misnumbered batches fail the render request with a retry instruction; they no longer silently fall through to the static portrait renderer. The legacy server portrait renderer remains a separately identifiable fallback only when no browser frame batch was supplied, and its output is not eligible for Full Video merge.

## 11. Video-stream duration verification

Media integrity checks now validate the probed video-stream duration separately from the container duration. This closes the case where a full-length audio track could make the container appear complete while its video stream is truncated. Accepted segment exports must expose a measurable video codec, dimensions, frame count, video duration, and audio stream; Full Video output also checks both encoded video-track durations against the measured sum of segment durations. Regression tests cover truncated video with full-length audio and missing video metadata.


## 12. Official Pak Guru Aidan reference source located (2026-11-29)

The previously approved Library asset **`Lembar Karakter Kelas Santai.png`** has been located and inspected. Its source dimensions are **1536 × 1024 px** (RGB; approximately 2.7 MB). It contains the official Pak Guru Aidan hero illustration, front/side/back/three-quarter turnaround views, a facial-expression strip, teaching/action poses, and the character color palette. This source is now available for the reconstruction workflow; the CEO does not need to upload the same sheet again.

### Source-use rules
- Treat this sheet as the identity and design authority for Pak Guru Aidan: side-combed short black hair, dark rectangular glasses, thin moustache and light beard, black suit and vest, white open-collar shirt, and the approved friendly/confident facial character.
- Use the large hero illustration as the primary likeness reference; use the turnaround, expression, and action panels as supporting pose references.
- The sheet is a composite layout, not an isolated high-resolution character master. Small turnaround/expression drawings must not be enlarged and misrepresented as original high-resolution artwork.
- Reconstruct missing/occluded anatomy and joint overlap deliberately. Preserve the recognizable face, glasses, hairline, facial hair, costume silhouette, and proportions; do not invent a new identity.
- The existing 900 × 1200 runtime canvas is a coordinate space, not a requirement to stretch the 1536 × 1024 source sheet. Reconstructed individual transparent layers must be composed to that stage only after the artwork is prepared and visually reviewed.
- Do not create a fake PSD by placing a flattened sheet into a single layer and calling it a rig. A valid deliverable is a genuine layered source or a complete set of individually isolated transparent PNG parts plus a validated manifest.

### Current source readiness
The reference sheet is sufficient to begin visual reconstruction and asset planning. It does **not** provide clean isolated pixels behind occluding objects, hidden joint geometry, or high-resolution facial details for every animation state. Those areas require controlled reconstruction and subsequent visual comparison. The raster manifest and loader are already prepared in code; no production raster layer set has yet been created or approved. Browser preview/export QC remains pending.
