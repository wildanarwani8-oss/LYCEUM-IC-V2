# Pak Guru Aidan — Separation Execution Sheet

Date: 2026-12-01
Branch: `ainun/phase-2-integration`
Canonical separation source: `public/assets/aistudio/Pak-Guru-Aidan-Pointing-Cutout-Cleaned_9b98c20d.png`
Source blob: `0f9336753b5c0b3938edfd0dd18923c9928d0d6a`
Runtime canvas: 900×1200 RGBA
PSD proposal: 1800×2400 RGB, 8-bit, sRGB (confirm margins before finalizing)

## Authoritative contract

The authoritative 24 IDs, back-to-front order, five folder mappings, and overlap rules are defined in:
- `public/assets/characters/pak-guru-aidan/psd-master-authoring-spec.json`
- `public/assets/characters/pak-guru-aidan/authoring-layer-worksheet.json`
- `public/assets/characters/pak-guru-aidan/pointing-pose-layering-brief.json`
- Runtime draw order: `src/animation/pakGuruAidanRasterRig.ts`

Do not rename, reorder, or reinterpret these layers using a chat-generated grouping. This sheet is only a navigation/checkpoint document.

## Exact five groups and 24 layer IDs

### 01 — Lower Body (2)
1. `leg-left`
2. `leg-right`

### 02 — Body Core (3)
3. `torso`
4. `shirt`
5. `vest`

### 03 — Jacket & Arms (5)
6. `jacket-back`
7. `arm-left-upper`
8. `arm-right-upper`
9. `arm-left-fore`
10. `arm-right-fore`

### 04 — Hands & Pose Variants (5)
11. `hand-left`
12. `hand-right`
13. `hand-left-open`
14. `hand-right-open`
15. `hand-right-point`

### 05 — Head & Face (9)
16. `neck`
17. `head-base`
18. `hair`
19. `eyebrows`
20. `eyes`
21. `glasses`
22. `nose`
23. `mouth`
24. `facial-hair`

The exact back-to-front ordering is the order above. The visibility sets must follow the semantic side adapter, not the legacy ID words: character-right slot = `hand-left`, `hand-left-open`, `hand-right-point` (pointing pose selects `hand-right-point`); character-left slot = `hand-right`, `hand-right-open`. Exactly one layer per slot is visible at a time.

## Source and authority notes

- The retrieved pointing cutout is flattened provisional artwork, suitable as a pose/alignment aid, not a native 24-part master.
- The two owner-approved Kelas Santai posters are co-equal canonical identity/style references. Do not treat the former Lembar Karakter sheet as current canonical authority.
- Preserve the canonical source and reference images byte-for-byte.
- The existing source alpha report verifies genuine transparency but explicitly does not certify edge-fringe quality or semantic masks.

## Separation rules

- Trace meaningful semantic contours at native resolution; never use arbitrary rectangular crops.
- Never copy the whole-character alpha to each part or create duplicate placeholders.
- Reconstruct concealed anatomy behind overlaps as specified by the authoritative brief: legs behind jacket hem; torso beneath shirt/vest/jacket/arms; jacket-back under shoulder and arm joints; upper arms under shoulder caps; forearms under cuffs; neck under jaw/collar; head-base under hair and facial overlays.
- Keep exports on the same 900×1200 canvas and origin. Do not independently crop.
- Preserve pointing-pose anatomy. Legacy IDs are not literal anatomical sides: `arm-left-upper` and `arm-left-fore` map to character-right pointing arm; `arm-right-upper` and `arm-right-fore` map to character-left hanging/watch arm. `hand-right-point` is character-right despite its legacy ID; keep legacy `wrist-right` storage binding but semantic pivot is character-right wrist. Actual pivot coordinates remain unmeasured.
- Do not invent pivot coordinates. Measure only from accepted final separated artwork.
- Do not create/update the runtime manifest until all 24 layers, pivots, PSD/PNG parity and visual tests are accepted.

## Current progress

- [x] Canonical pointing cutout retrieved from GitHub; blob SHA verified.
- [x] Authoritative 24-layer specification located and read.
- [x] Exact IDs, five folders, stack order, semantic left/right adapter mappings, mutual-exclusion rules and overlap requirements reconciled into this sheet.
- [ ] Retrieve and inspect the two immutable co-equal canonical posters; current GitHub file fetch returned empty base64 payloads for both, so do not infer missing anatomy from them yet.
- [x] Inspect the pointing cutout visually; it confirms the full-body pointing pose and visible watch-side hanging arm, but it is still a flattened provisional cutout.
- [ ] Perform light/dark edge and connected-component review.
- [ ] Author semantic masks for 24 IDs and reconstruct hidden anatomy.
- [ ] Build editable 24-layer PSD in five folders.
- [ ] Export 24 unique, meaningful, aligned 900×1200 RGBA PNGs.
- [ ] Validate PSD binary, PNG pack, visual composite and hand variants.
- [ ] Measure eight pivots from accepted artwork and run joint rotation tests.
- [ ] Create runtime manifest only after all evidence gates pass.
- [ ] Update START-HERE with final deliverable paths and hashes.

## Cleanup and governance

Keep canonical artwork, approved references, specs, validators and audit evidence. Delete nothing during preparation. Remove only confirmed disposable duplicates after checking code, documentation, tests and approved-source references. FREE-FIRST / Rp0. Work only on this branch; no merge, deployment, release or paid service activation without explicit approval.

## Honest status

Preparation and specification reconciliation only. No pixel masks, hidden-anatomy reconstruction, 24-layer PSD, 24-PNG pack, accepted pivot report or production manifest are complete at this checkpoint.
