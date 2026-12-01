# ASEP SEKELEKTON — Semantic Occlusion & PSD Authoring Plan
Date: 2026-12-01
Status: PLANNING / GEOMETRY REVIEW REQUIRED — MASTER HOLD

## Scope and source lock
This plan applies only to Asep Sekelekton in the official Kelas Santai character sheet. It does not authorize edits to Pak Guru Aidan or Kristoper.
Canonical source identity recorded at intake:
- File: `Lembar_Karakter_Kelas_Santai_9f4c7fc3.png`
- Library file ID: `file_0000000095e48207a67ef4effe47b8f7`
- Canvas: 1536 × 1024 RGBA
- Size: 3,662,557 bytes
- SHA-256: `2b3ff815f56628377316ed3fa7a81dc2bbf86db85b6e541bbc5202b9c204db0a`
- Asep panel bounds on source sheet: x=1075..1536, y=145..515 (exclusive right/bottom convention).
The similarly named repository PNG is not byte-identical and is not accepted as the canonical source.

## Evidence classes
- VISIBLE: pixels/features directly visible in the Asep panel.
- INFERRED: geometry required behind an overlap but not visible in the reference.
- TBD: must be resolved by pixel inspection before production masking.
No inferred geometry may be silently represented as source truth. Any reconstructed hidden area must be tagged in the layer manifest and reviewed.

## Pose separation
1. Hero gesture: separate pose study. It is not to be merged with the neutral turnaround.
2. Neutral turnaround: front, side, back are separate views and must remain separate evidence plates.
3. Expression studies: four mutually exclusive head/expression states. They are not simultaneous face layers.
4. Do not create a hybrid character from mismatched views.

## Proposed PSD group order (front-to-back within each pose; exact stack subject to pixel review)
### 01 — Head & jaw
- skull-base
- eye-socket-left / eye-socket-right
- nasal-cavity
- upper-teeth
- jaw-lower
- lower-teeth
- expression-state-neutral
- expression-state-variant-02
- expression-state-variant-03
- expression-state-variant-04

Expression-state layers are alternatives. Confirm which visible head study corresponds to each state before naming semantic expressions.

### 02 — Neck & torso
- neck
- shirt-front
- bow-tie
- lapel-left / lapel-right
- jacket-front-left / jacket-front-right
- jacket-buttons
- jacket-back

The jacket front/back ordering and lapel overlap must be measured from the source, not assumed from conventional clothing anatomy.

### 03 — Arms & hands
- arm-upper-left / arm-fore-left
- arm-upper-right / arm-fore-right
- sleeve-upper-left / sleeve-fore-left
- sleeve-upper-right / sleeve-fore-right
- hand-left-neutral
- hand-right-neutral
- hand-right-raised-gesture

Hand states are pose-specific alternatives. The hero raised hand must not be inserted into the neutral turnaround.

### 04 — Pelvis, legs & shoes
- pelvis
- leg-upper-left / leg-lower-left
- leg-upper-right / leg-lower-right
- shoe-left / shoe-right

### 05 — Costume details / finishing
- shirt highlights and seam details (only if independently visible)
- jacket buttons and accessory details
- shoe highlights
Do not duplicate details already included in their parent garment layer.

## Occlusion rules to validate
1. Head/jaw: verify skull-to-jaw seam, teeth overlap, and whether jaw is independently movable. No jaw pivot is accepted until the hinge landmark is measured.
2. Neck/torso: neck must tuck behind skull and shirt/jacket according to visible contour. Reconstruct only the hidden neck area needed to prevent gaps during motion.
3. Arms: determine left/right from the character's own orientation, not the viewer's screen side. Record source-view orientation in every layer name or manifest field.
4. Sleeves: preserve cuff and wrist boundaries; hands overlap sleeves only where the source contour proves it.
5. Torso: jacket fronts, lapels, shirt, bow tie and buttons must be separated only where their contours are independently traceable.
6. Legs: identify front/back overlap independently for front, side and back views. Do not infer a single leg order across all views.
7. Shoes: preserve shoe-to-trouser overlap and ground contact; no automatic symmetry assumptions.
8. All layers retain the same canvas dimensions and origin. No per-layer auto-crop in the master.
9. Transparent pixels must be genuinely alpha=0 outside the part. Do not use a white/blue matte.
10. Any hidden-area reconstruction is tagged `reconstruction=true`, with its evidence note and reviewer status.

## Coordinate and pivot protocol
- Keep source-sheet coordinates and character-panel coordinates as separate coordinate spaces.
- Convert a source point (x,y) to panel-local coordinates by subtracting (1075,145), only after confirming the panel crop convention.
- For every pivot, record: layer ID, view/pose, x/y in full-canvas pixels, x/y panel-local, landmark description, measurement A, measurement B, delta, reviewer, confidence.
- Two independent measurements must agree within 1 px. Otherwise mark pivot HOLD.
- Do not import pivots from legacy SVGs; they are explicitly non-authoritative.
- Pivot anchors to investigate: jaw hinge, neck base, shoulder centers, elbows, wrists, hip joints, knees, ankles. Record only anchors supported by the selected rig motion.

## Production validation checklist
- [ ] Canonical source bytes archived to repository and SHA-256 reverified.
- [ ] Asep-only crop re-opened and bounds confirmed.
- [ ] Per-view contour and overlap map completed.
- [ ] Every semantic layer has a source-evidence note.
- [ ] Hidden reconstruction masks tagged and reviewed.
- [ ] PSD reopened in a compatible application; dimensions, layer names, groups, visibility and composite checked.
- [ ] Each transparent PNG export has 1536×1024 dimensions and alpha channel.
- [ ] Composite of all intended layers matches the approved source pose.
- [ ] Light and dark checkerboard edge review completed.
- [ ] Pivot dual-measurement table passes <=1 px agreement.
- [ ] Rotation/extreme-pose seam tests pass.
- [ ] Renderer migration tests pass while legacy SVG path remains intact.

## Current execution boundary
This document is an authoring plan, not a pixel-accurate occlusion map and not a completed PSD master. The Adobe Creative Cloud search returned no matching Asep source asset. An attempted direct transfer of the Library file to Adobe was blocked by the connector's file-reference egress policy; no Adobe cutout was produced. The local container is available and the source plus reference-study files are present under `/mnt/data`, so pixel inspection and a reproducible local build remain the next viable route. The reference-study PSD is not a semantic master.

## Gate status at this checkpoint
| Deliverable | Status |
|---|---|
| Branch checkpoint d21f4d7 verified | PASS |
| Canonical reference metadata/hash recorded | PASS (prior independent verification) |
| Adobe CC asset search | No matching source asset |
| Adobe direct Library transfer | BLOCKED by file-reference egress policy |
| Local source and study files | PRESENT |
| Pixel-derived occlusion map | NOT YET CREATED |
| Semantic transparent part pack | NOT CREATED |
| Editable semantic PSD master | NOT CREATED |
| AI / CDR masters | NOT CREATED |
| Pivot validation / renderer migration | NOT DONE |
| MASTER handoff | HOLD |

No Pak Guru Aidan or Kristoper assets were modified.

## Timeline checkpoint — 2026-12-01 (latest continuation)
Recorded after the latest attempted execution, preserving the exact stop point:
- 10:44:18Z — branch checkpoint `01dfb8b2d227c250c8513e127e954c6c352c01aa` verified on `ainun/phase-2-integration`; this was the current HEAD at time of recording.
- Canonical source was re-materialized locally at `/mnt/data/asep-work/Lembar_Karakter_Kelas_Santai_9f4c7fc3.png`; byte size 3,662,557 and SHA-256 matches the locked canonical hash above.
- Local processing capabilities checked: ImageMagick, Pillow, OpenCV and NumPy available; `psd_tools` and GIMP unavailable.
- Asep panel inspection image was opened and visually checked. Hero pose, neutral turnaround and four head/expression studies are visible in the canonical panel.
- Attempted provisional hero-contour extraction through the user-visible Python processing service; execution was rejected by service rate limiting. No contour PNG, alpha validation image, semantic layer, or PSD was produced by that attempt.
- A previous reference-study PSD exists at `/mnt/data/asep-native-stage/ASEP_REFERENCE_LAYER_STUDY.psd` (SHA-256 `21c61bba1ec6743e07ede80a1c40e683c7bc657fe53d2f4f481442b14dfbd161`); it is only a reference study/source-plate file, not a semantic layer master.

### Exact resume point
1. Use the local container/Python route (Pillow + OpenCV + NumPy) as the next available image-processing path; do not retry the rate-limited user-visible Python service in the same request cycle.
2. Re-inspect the hero-pose ROI against the canonical sheet, then create a clearly labelled provisional hero contour mask/cutout only if the extracted silhouette is visually sound.
3. Verify the output file actually exists; check 1536×1024 canvas, RGBA mode, alpha-zero exterior, nonzero-alpha bounds/count, SHA-256, and light/dark edge composites. Open and inspect the result before reporting it.
4. Treat this as contour proof only. Do not call it anatomy/costume separation. Semantic segmentation, reconstructed occluded areas, validated alpha, PSD authoring, pivots and renderer migration remain pending.
5. If a genuine layered PSD cannot be authored and reopened/verified with available tooling, report that limitation and keep PSD/master gate on HOLD. Do not relabel the reference-study PSD as production.
6. Do not modify Pak Guru Aidan or Kristoper. Do not change canonical references. Keep MASTER HOLD until all production QC gates pass.

### Latest gate status
| Deliverable | Status |
|---|---|
| Current branch HEAD verified | PASS — `01dfb8b2d227c250c8513e127e954c6c352c01aa` |
| Canonical source locally available and hash matched | PASS |
| Asep panel visually inspected | PASS |
| Provisional hero contour extraction | BLOCKED — user-visible processing service rate limit; no output created |
| Local container processing route | AVAILABLE — next execution path |
| Pixel-derived contour proof | NOT CREATED |
| Anatomy/costume semantic layers | NOT CREATED |
| Alpha edge validation | NOT DONE |
| Editable semantic PSD master | NOT CREATED |
| Pivot validation / renderer migration | NOT DONE |
| MASTER handoff | HOLD |

This checkpoint records the actual timeline and must be used as the continuation anchor. Do not restart source discovery or ask for re-upload.
## Checkpoint save verification — 2026-12-01
- Re-checked branch `ainun/phase-2-integration` and re-read this checkpoint document from GitHub.
- Verified saved checkpoint commit: `bfbea7911bebbcecb8eb4ea357365961d90f7271` (`docs(asep): record latest execution checkpoint`), parent `01dfb8b2d227c250c8513e127e954c6c352c01aa`.
- Verified document blob SHA: `ba33e8d4af10a8245779cce98be161b4eba61566`.
- Current branch HEAD at verification: `bfbea7911bebbcecb8eb4ea357365961d90f7271`.
- No new image-processing work was performed in this save-only checkpoint. The exact resume point and all HOLD gates above remain unchanged.

## Checkpoint save verification — 2026-12-01 (session handoff)
- Re-queried GitHub branch search and confirmed `ainun/phase-2-integration` exists.
- Re-queried repository commits sorted by committer date; latest returned commit is `bfa39992aa716bca769d7059b05619193fe1e41c` (merge: LYCEUM | IX Phase 2 integration, 2026-12-01T03:26:21Z). Its commit metadata was fetched successfully. No newer commit was returned by the repository commit search during this checkpoint save.
- Re-fetched this checkpoint document from the target branch before editing; pre-update blob SHA: `b9a22995ccf2d47fa16fcd713df099aa6f82a6f5`.
- No new image-processing or asset-production work was performed in this save-only session. The previously recorded execution state remains unchanged: canonical source metadata/hash and Asep panel inspection are verified; local Pillow/OpenCV/NumPy route is available; contour proof, semantic anatomy/costume layers, alpha QC, production PSD, pivots, and renderer migration remain not created/not done.
- Exact next action remains: use the local container/Python route to re-inspect the Asep hero ROI; create a clearly labelled provisional contour proof only if visually sound; verify file existence, 1536×1024 RGBA, alpha-zero exterior, nonzero-alpha bounds/count, SHA-256, and light/dark composites. Do not call contour proof semantic separation.
- Keep MASTER HOLD. Do not modify Pak Guru Aidan or Kristoper; do not change the canonical Kelas Santai reference. No merge, deployment, or runtime migration is authorized by this checkpoint.
