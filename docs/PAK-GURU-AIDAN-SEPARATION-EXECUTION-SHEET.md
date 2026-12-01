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


## Recovered reference intake — 2026-12-01

The original Library assets were located and materialized for inspection; no re-upload was needed. Their bytes were SHA-256 checked against the archived `SHA256SUMS.txt` inventory:

- `Poster Karakter Kelas Santai Pak Guru Aidan.png` — 1672×941 RGBA, 3,337,276 bytes, SHA-256 `c895004a77048e734ecef6e5b622ba9727cb49106b7f8c03f6e597f573ccbebf`. Visually contains the pointing-pose poster and serves as the pointing-pose canonical reference corresponding to the blueprint's immutable pointing poster.
- `Poster Karakter Kelas Santai Pak Guru Aidan(1).png` — 1672×941 RGBA, 3,278,513 bytes, SHA-256 `de18ba83c72d6aa9d99fe5f6ec9b1c9adbb76e5a1b4ebfd1f8b24124687e7178`. Visually contains the co-equal identity/turnaround reference.
- `Lembar Karakter Kelas Santai.png` — 1536×1024 RGBA, 3,330,334 bytes, SHA-256 `60db4ee0777f592727d30bbcc377638400a9041854763bb366117cb496f47f2d`. Retain as supporting visual reference only; it is not promoted over the two canonical posters.
- `Lembar Karakter Pak Guru Aidan.png` — 1536×1024 RGBA, 2,650,940 bytes, SHA-256 `fb16a597207ded368688579f18be884cca3209f454cd7927ee8b1e189e603967`. Contains useful separate visual examples for face, eyes, mouth, hands/arms, clothing and poses; use only as supporting contour/identity reference, not as pixel masks or a replacement pose source.

The branch's hashed poster paths still return empty base64 through the GitHub file connector, but the recovered Library originals match the known SHA-256 inventory. The old 900×1200 pointing cutout remains the sole pixel-alignment source for this separation pass.

Two existing review artefacts were also inspected and explicitly classified as non-production: `Peta_Review_24_Zona_Pak_Guru_Aidan.png` contains estimated rectangles (not semantic masks), and `Pak_Guru_Aidan_Cutout_Review_v6.png` is a gray-background review image (not the canonical transparent cutout). Neither may be used as a 24-part export or substituted for the selected source.


## Latest execution checkpoint — 2026-12-01 12:xx WIB

- Latest documentation commit: `75b25ebf151fcbb8b10448190fbeb6d3b8e6f295`.
- GitHub Actions CI run `46583926752` completed with conclusion `success` for that exact commit: https://github.com/wildanarwani8-oss/LYCEUM-IC-V2/actions/runs/46583926752
- This CI result validates the repository checks only. It does not validate artwork separation or prove any new pixel masks/PSD/PNG exports exist.
- Rechecked `scripts/inspect-aidan-alpha.py`: it is read-only alpha-channel QA and explicitly does not create semantic body-part masks.
- The selected source remains the older 900×1200 transparent pointing cutout already committed on the branch. The GitHub connector can identify the blob and fetch its file through the repository file API, but the raw binary cannot currently be materialized into the image-processing workspace in this run. Therefore no coordinate-derived masks or exports have been authored; fabricating them from the gray review preview or from rectangular 24-zone map would violate the source rules.
- The two poster references are the active co-equal canonical visual authority. The former Lembar Karakter sheet is supporting/archived material only. The recovered Library copies are visual reference intake, not substitutes for the selected pointing cutout.

### Next production gate

Obtain the exact selected PNG bytes in the image-authoring workspace (repository source only; no new owner upload required), then run pixel-level edge/contour review. Only after that may semantic masks be authored and each layer visually inspected. Hidden anatomy remains an artist reconstruction task, not something to infer from alpha segmentation. Keep the branch isolated; no merge, deploy, billing change or source cleanup.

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
- [x] Retrieve, visually inspect and SHA-256 verify the two immutable co-equal canonical posters from the original Library; the branch connector's direct binary payload remains empty, but the matching Library originals are verified.
- [x] Retrieve and inspect the supporting Pak Guru Aidan character sheet; use as reference only, not as the primary pose or production masks.
- [x] Audit existing 24-zone review map and v6 cutout preview; both rejected as production masks/source substitutes.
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
