# Pak Guru Aidan — Character Animation Integration Audit

**Branch:** `feat/trio-character-animation`  
**Audit scope:** existing Studio preview, frame export, animation primitives, and approved V1 SVG asset  
**Status:** architecture audit only; no renderer or artwork changes in this commit

## Executive finding

The repository has a usable Canvas-based preview/export pipeline and deterministic motion primitives, but the approved V1 layered SVG is **not yet connected** to that pipeline. The current Studio presenter still renders the project reference portrait as a single image, then simulates blinking and mouth movement with Canvas overlays.

The V1 SVG remains the approved visual foundation. This audit does not modify or replace it.

## Verified current flow

1. `StudioCanvasStage` preloads `project.referencePortraitUrl`, the Aquila image, and the three backdrop images.
2. `renderStudioFrame` paints the presenter portrait into a rounded card. It adds blink shapes and an audio-energy-driven mouth ellipse using `landmarkCalibration`.
3. Preview playback obtains live audio energy through Web Audio and passes it into `renderStudioFrame`.
4. Frame export calls the same `renderStudioFrame` at 24 fps, serializes JPEG frames, and uploads them to the server.
5. `characterMotion.ts` provides deterministic pose values, but the current presenter rendering does not yet map those values to independently transformable SVG body parts.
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

### Gate B — build a real SVG rig renderer
- Load the rig-ready derivative as named layers rather than flattening it into one image.
- Apply deterministic joint transforms using the existing animation model.
- Keep preview and export on the same frame-rendering function so output remains deterministic.
- Provide a safe fallback to the existing portrait renderer until the vector rig passes visual review.
- Do not use guessed pivots in production; validate them against the actual 900×1200 artwork.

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

## Immediate next implementation slice

Prepare the **rig-ready derivative** from the V1 master, beginning with a layer inventory and geometry review for the paired hands and legs. This is the first artwork-sensitive step. It should be completed as a separate asset so the master remains byte-for-byte intact. After that, implement and validate the Canvas layer renderer against the same preview/export path.

## Explicit non-goals of this audit

- No changes to the approved V1 SVG or manifest.
- No changes to the existing portrait-based Studio renderer.
- No changes to the FFmpeg pipeline, audio, subtitles, or project schema.
- No merge to `main`.
- No claim that a production-ready character rig or phoneme-level lip-sync exists yet.
