# Asep Sekelekton — PSD & Raster Rig Authoring Blueprint
Date: 2026-12-04 (Asia/Jakarta)
Status: SOURCE-BASED AUTHORING PLAN ONLY — NOT A PSD, PNG PACK, OR ACCEPTED RIG
Production branch: `ainun/trio-parallel-production-2026-12-04`

## 1. Visual authority and provenance
The current `main` branch character manifest defines Asep's source of truth as the CEO-approved Phase 1 poster and Master Character Sheet in Library.
Primary identity reference available in Library:
- `Lembar Karakter Master Kelas Santai.png`
- 1672×941 RGBA
- SHA-256: `249c7ed01d4366c2d42f2face62ea52eb12f05baf65c06a8e1d47c354efae67f`
- Role: approved master-sheet identity anchor; includes Asep's full-body tuxedo character and expression references.
Secondary pose/reference sheet:
- `Lembar Karakter Trio Kelas Santai.png`
- 1536×1024 RGBA
- SHA-256: `d0baf248f311280c41bbaf033c1c32d52a685d550013b55e48b13f06cea9231e`
- Role: supporting reference for Asep's front/side/back/three-quarter turnaround, expressions, and action poses. Do not silently promote it over the current manifest's stated source of truth.
An older isolated-source hash recorded in a previous trio intake conflicts with the current main-branch manifest and is not used as an authoritative replacement. Preserve that discrepancy in provenance notes until the exact older file is recovered and compared.

## 2. Locked identity
- Living, expressive, mobile skeleton.
- Bone/ivory-white skull and visible bones; dark eye sockets.
- Distinct expressive jaw and teeth; preserve the approved skull silhouette.
- Black tuxedo, white shirt, black bow tie.
- No Baduy clothing, headband, or cultural styling.
- Preserve approved body proportions, face language, costume silhouette, and comic personality.
- No redesign or identity substitution.

## 3. Source review and construction limits
The master sheet is a composite reference, not an editable character master. The secondary trio sheet provides more complete turnaround/action evidence but is also a composite.
Use the large full-body Asep figure on the master sheet as the identity anchor. Use the trio sheet's turnaround row to understand side/back proportions and its action row to guide articulation. Small turnaround figures are guidance only; they are not sufficient pixel sources for final-resolution anatomy.
The previously failed lower-leg-truncated hero cutout is rejected and must not be used as a production source.
Do not infer hidden bone/joint anatomy from a flattened silhouette. Reconstruct only where the source and approved anatomy provide enough evidence; otherwise mark the joint blocked for visual review.

## 4. Proposed semantic layer map
This is a proposed authoring map, not a claim that pixels have been separated. Final layer count and split granularity must be confirmed against the chosen rig controls.
### Skeleton anatomy
- Skull cranium and facial plate
- Lower jaw / teeth (independent jaw control)
- Neck / cervical spine
- Rib cage / sternum
- Spine / pelvis
- Left and right upper arms
- Left and right forearms
- Left and right hands
- Left and right upper legs
- Left and right lower legs
- Left and right feet
### Tuxedo and accessories
- Jacket back / tails
- Jacket front left / right
- White shirt / collar
- Bow tie
- Trousers left / right panels as needed for articulation
- Cuffs / visible shirt details
- Shoe surfaces only if the source confirms distinct shapes
### Facial controls
- Eye socket base (preserve skull)
- Eye inserts/highlights only if present in approved art
- Jaw-open / jaw-closed variants, with mutual exclusion
- Expression details only where supported by approved reference art

## 5. Occlusion and articulation requirements
- Reconstruct upper arm/shoulder portions beneath jacket sleeves.
- Reconstruct forearms beneath cuffs and hands at wrist joints.
- Reconstruct femur/pelvis overlaps beneath jacket and trouser waist.
- Preserve continuous bone silhouettes at elbows, knees, wrists, ankles and neck.
- Keep tuxedo panels separate from anatomy; clothing must not be used to conceal missing bone geometry.
- Separate lower jaw from cranium only after its hinge line is visually confirmed.
- Test each joint in neutral and rotated states; no holes, detached seams, clipping, or silhouette tearing.
- The back-view construction must be based on the turnaround reference, not mirrored front-view artwork.

## 6. Export, pivot, and QC contract
- Native editable PSD with semantic names and organized groups.
- Transparent RGBA PNG per independently controlled part, each on an identical full canvas and common origin.
- Composite parity against the PSD master.
- Per-file dimensions, alpha, uniqueness, layer mapping, and SHA-256 manifest.
- Pivots measured from final accepted raster art, with two independent measurement passes and visible landmark evidence. No guessed coordinates.
- Deterministic 24 fps stress tests: idle, blink, talk/jaw, gesture, point, wave, walk, laugh, react.
- Inspect light, dark, and checkerboard backgrounds plus 16:9 and 9:16 framing.
- Native editor open-save-close-reopen verification before claiming editable PSD acceptance.
- CEO visual approval remains a separate final gate.

## 7. Current status
- Identity source and supporting turnaround sheet are available and hash-verified in the active Library.
- Full-resolution isolated source art: not yet available as a standalone native asset.
- Semantic anatomy layers: not authored.
- Hidden anatomy reconstruction: not started.
- Editable PSD and runtime PNG pack: not produced.
- Pivots, manifest, motion tests, and visual QC: not produced.
- No merge, deployment, paid activation, or main-branch modification authorized or performed.
