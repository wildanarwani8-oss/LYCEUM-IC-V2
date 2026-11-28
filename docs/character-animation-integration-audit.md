# Pak Guru Aidan — Character Animation Integration Audit

**Branch:** `feat/trio-character-animation`  
**Audit scope:** existing Studio preview, frame export, animation primitives, and approved V1 SVG asset  
**Status:** first runtime integration committed on the feature branch; browser/build validation and visual QC remain pending

## Executive finding

The repository has a usable Canvas-based preview/export pipeline and deterministic motion primitives. A separate rig-ready derivative of the approved V1 artwork is now loaded as named SVG layers and rendered through the shared Canvas frame function. Preview and export therefore use the same layer-rendering path when the rig loads. The existing portrait renderer remains as a safe fallback.

The V1 SVG remains the approved visual foundation. This audit does not modify or replace it.

## Verified current flow

1. `StudioCanvasStage` preloads `project.referencePortraitUrl`, the Aquila image, and the three backdrop images.
2. `renderStudioFrame` paints the presenter portrait into a rounded card. It adds blink shapes and an audio-energy-driven mouth ellipse using `landmarkCalibration`.
3. Preview playback obtains live audio energy through Web Audio and passes it into `renderStudioFrame`.
4. Frame export calls the same `renderStudioFrame` at 24 fps, serializes JPEG frames, and uploads them to the server.
5. `characterMotion.ts` now drives deterministic head tilt, subtle arm/forearm movement, hand follow-through, leg sway, blinking and audio-energy mouth opening on the layered derivative.
6. `characterModel.ts` declares the intended trio rig contracts, but those declarations are not a renderer or a completed rig.

## V1 source-artwork readiness

The approved `pak-guru-aidan-front.svg` is a 900×1200 grouped vector prototype with named groups for torso, clothing, arms, head and facial features. It is a useful source for the next rigging stage, but it is not yet a complete independent-part rig:

- Both legs are currently grouped together.
- Both hands are currently grouped together.
- Face features are grouped as existing shapes; alternate expressions and mouth visemes are not supplied.
- The existing arm groups can be evaluated for independent transforms, but their pivots and overlaps still need visual validation.
- The draft rig pivots and render stack are estimates, not validated production coordinates.

## Integration requirements

### Gate A — preserve and prepare the artwork
- Keep the V1 SVG unchanged as the source master.
- Create a separate rig-ready derivative; never overwrite the approved master during rigging.
- Split paired hands and legs into independently controllable left/right assets without changing the approved silhouette or face.
- Add explicit layer IDs, pivot metadata, and a validated back-to-front stack.
- Keep the face identity, glasses, hairstyle, facial hair, suit, vest, and shirt consistent with the approved V1.

### Gate B — first renderer pass (implemented; validation pending)
- `src/animation/pakGuruAidanSvgRig.ts` fetches and parses the derivative, retains shared SVG definitions, and rasterizes named groups independently.
- `StudioCanvasStage` maps deterministic transforms to the head, arms, forearms, hands and legs.
- Preview and frame export both call the same `renderStudioFrame` with the same rig layers.
- Failed fetch/parse/rasterization falls back to the existing portrait renderer.
- Runtime pivots are still provisional; browser visual validation is required before production use.

### Gate C — facial animation and Indonesian lip-sync
- Create separate neutral/blink eye assets and expression variants.
- Create mouth shapes for Indonesian speech, then validate the mapping against the selected voice.
- Retain the current audio-energy method as a fallback; do not label it phoneme-accurate lip-sync.
- Test mouth timing in both live preview and exported frames.

### Gate D — QC before Studio rollout
- Compare the vector character against the CEO-approved V1 reference at 16:9 and 9:16.
- Test idle, talk, explain-left, explain-right, and welcome motions.
- Check layer occlusion, joint seams, face stability, subtitle overlap, and frame-to-frame consistency.
- Integrate by default only after animation QC and CEO approval.

## Current implementation slice and remaining validation

The rig-ready derivative and first Canvas renderer integration are committed on `feat/trio-character-animation`. The V1 master and manifest remain byte-for-byte unchanged. The renderer uses the shared preview/export frame function and falls back to the portrait path if the rig cannot load. Offline validation has now passed: the committed SVG parses as XML, contains 21 unique required layer IDs, and renders through CairoSVG; a three-frame transform contact sheet was inspected for obvious gaps. Remaining work is browser validation at 16:9 and 9:16, exported-frame inspection, pivot and split-leg seam refinement, and a successful TypeScript/build run. The current pass is not yet production-approved. A follow-up correction also prevents portrait-calibrated blink/mouth overlays from being drawn over the SVG face and avoids applying body sway twice to the head joint.

## Explicit non-goals of this audit

- No changes to the approved V1 SVG or manifest.
- The portrait-based renderer remains available as a fallback; the rig path is now integrated.
- No changes to the FFmpeg pipeline, audio, subtitles, or project schema.
- No merge to `main`.
- No claim that a production-ready character rig or phoneme-level lip-sync exists yet.


## Automated validation added

The feature branch now includes a GitHub Actions workflow that runs Bun dependency installation, TypeScript validation, deterministic character-motion assertions, and the Vite production build. Seven motion assertions cover deterministic poses, audio-driven mouth response, explicit blinking, finite/clamped output, and monotonic audio-energy mapping. The first CI run is pending. Browser-based Studio preview/export parity and 16:9/9:16 visual QC remain release gates.
