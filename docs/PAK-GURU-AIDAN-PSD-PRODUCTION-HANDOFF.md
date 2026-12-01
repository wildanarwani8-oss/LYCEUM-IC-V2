# Pak Guru Aidan — PSD Production Handoff

**Project:** KELAS SANTAI PAK GURU AIDAN  
**Repository:** `wildanarwani8-oss/LYCEUM-IC-V2`  
**Working branch:** `ainun/phase-2-integration`  
**Status:** production artwork pending; this document is an execution brief, not a claim that a PSD has been created.

## 1. Visual authority — immutable

Use these two owner-approved references as co-equal canonical sources:

1. `public/assets/aistudio/Poster_Karakter_Kelas_Santai_Pak_Guru_Aidan_00ecfac2.png`
   - Git blob: `a8032288b98c7193dfcf4de54c2152ba3f779fb3`
2. `public/assets/aistudio/Poster_Karakter_Kelas_Santai_Pak_Guru_Aidan_1__ba2e47b2.png`
   - Git blob: `6511b6ab434dfcfe7422a8983a3ba47438cac123`

Do not modify either canonical file. The former `Lembar_Karakter_Kelas_Santai_9f4c7fc3.png` is archived supporting material only, not current canonical authority.

Preserve Pak Guru Aidan's approved face likeness, side-combed black hair, dark rectangular glasses, subtle moustache/light beard, black suit and vest, white open-collar shirt, body proportions, watch and expression language. No redesign.

**Format rule:** PSD is the editable master; transparent PNG is the runtime/rigging export. SVG prototypes are legacy/archive only and must not be used as final artwork or as the visual source.

## 2. Existing state — honest baseline

- The PSD authoring specification exists at `public/assets/characters/pak-guru-aidan/psd-master-authoring-spec.json`.
- Previously inspected PSD drafts each contained one actual layer record; none is an accepted editable character master.
- The previous whole-character cutout is flattened and may be used only as an alignment/reference aid.
- The five-zone anatomy guide is planning-only; it is not a pixel mask or a set of movable body parts.
- No accepted 24-layer PSD, 24-part PNG export pack, reconstructed hidden anatomy, measured pivot report or production raster rig manifest has been verified.
- Native-resolution visual inspection of both co-equal canonical poster PNGs and the archived supporting character sheet has now been completed from the materialized Library image files (2026-12-01). The pointing poster and arms-crossed poster are distinct pose references; do not combine their arm geometry. The former character sheet is supporting guidance only. Exact production cut contours, alpha masks, pixel bounds and pivot coordinates remain pending because the posters are composite layouts, not isolated full-body production artwork. Do not fabricate them.

## 3. PSD master requirements

- Exactly **24 genuine content layers** and **five named group folders**.
- RGB, 8-bit, sRGB, transparent background.
- Proposed authoring canvas: **1800×2400**. This is a proposal and must be checked against the final full-body artwork before locking.
- Runtime export canvas: **900×1200 RGBA**.
- Every export preserves identical canvas dimensions and origin; do not independently crop layers.
- Reconstruct hidden anatomy behind overlaps. Do not simply slice the visible silhouette into disconnected pieces.
- Hand-pose variants must be visibility-controlled and mutually exclusive.
- Each content layer must contain its own meaningful artwork; no duplicate whole-character placeholders.

### Five groups and 24 content layers

| Group | Content layers (back-to-front order within the master) |
|---|---|
| 01 — Lower Body | `leg-left`, `leg-right` |
| 02 — Body Core | `torso`, `shirt`, `vest` |
| 03 — Jacket & Arms | `jacket-back`, `arm-left-upper`, `arm-right-upper`, `arm-left-fore`, `arm-right-fore` |
| 04 — Hands & Pose Variants | `hand-left`, `hand-right`, `hand-left-open`, `hand-right-open`, `hand-right-point` |
| 05 — Head & Face | `neck`, `head-base`, `hair`, `eyebrows`, `eyes`, `glasses`, `nose`, `mouth`, `facial-hair` |

Visibility sets:
- Left hand: show exactly one of `hand-left` / `hand-left-open`.
- Right hand: show exactly one of `hand-right` / `hand-right-open` / `hand-right-point`.

## 4. Reconstruction and export

Reconstruct continuous geometry beneath the overlaps:
- head behind hair and facial overlays;
- neck beneath jaw and collar;
- torso beneath shirt, vest, jacket and arms;
- jacket-back beneath shoulders and arm joints;
- upper arms beneath shoulder caps; forearms overlapping at elbows;
- hands overlapping cuffs at wrists;
- upper trouser sections continuing behind jacket hem.

Export exactly 24 uniquely named transparent PNGs, one per content layer, at 900×1200 RGBA. Composite all exports and compare against the approved artwork before acceptance.

## 5. Pivot measurement — no guessing

Measure only after the real PSD and aligned PNG pack have passed artwork QC. Required joints:

`hip`, `neck`, `shoulder-left`, `elbow-left`, `wrist-left`, `shoulder-right`, `elbow-right`, `wrist-right`.

Use two independent measurements by different measurers for every joint. The two readings must be within 1 pixel; accepted coordinate is their arithmetic mean rounded to two decimals. Save crosshair/coordinate-readout evidence and a passing rotation test for every joint. If a joint is hidden or ambiguous, return to artwork reconstruction; never invent a coordinate.

Use the existing `pivot-measurement-contract.json` and `docs/PAK-GURU-AIDAN-PIVOT-MEASUREMENT.md` as the detailed validation authority.

## 6. Acceptance gates

- [ ] Canonical reference pixels inspected at native resolution; identity and framing confirmed.
- [ ] Final full-body artwork reviewed before separation.
- [ ] PSD reopens with exactly 24 genuine content layers and five group folders.
- [ ] All required occluded anatomy is reconstructed.
- [ ] All 24 PNG exports are non-empty, unique, 900×1200 RGBA and canvas-aligned.
- [ ] Layer composite matches the approved master.
- [ ] PSD binary validator and PNG pack validator pass; hashes recorded.
- [ ] Eight pivots have independent measurements, evidence and motion tests.
- [ ] No seams, gaps, clipping or silhouette tearing in neutral, pointing, speaking and arm/head movement tests.
- [ ] 16:9 and 9:16 framing checks pass.
- [ ] Human visual QC is approved.

Only after all gates pass may the production pivot report and `rig-raster-manifest.json` be created. Do not mark the character production-rig-ready before then.

## 7. Production order

1. Pak Guru Aidan — complete and validate PSD + PNG + pivots.
2. Kristoper Asnawi — preserve orange Siberian tiger-cub identity, clearly visible stripes, and Baduy-inspired iket/bead accents only.
3. Asep Sekelekton — preserve the living skeleton identity and tuxedo.

## 8. Change control

- Work only on the named development branch.
- Do not merge to `main`, deploy, publish or release without explicit owner approval.
- FREE-FIRST: no paid tool, subscription or service may be activated without explicit approval.
- Keep original canonical references immutable and retain hashes/provenance for every derived production asset.


## 9. New checkpoint — 2026-12-01

- Archived a new full-body pointing-pose reconstruction study in the user's Library at `/LYCEUM IX/Character References/Pak Guru Aidan - Pointing Pose Reconstruction Study 2026-12-01.png`.
- The study is 1024×1536 RGB with a white background. It is a flattened generated study, not transparent artwork, not a PSD, and not a layer source. Its identity and design must be checked against both canonical posters before acceptance.
- GitHub note: `docs/PAK-GURU-AIDAN-POINTING-POSE-RECONSTRUCTION-STUDY-2026-12-01.md`.
- Added `scripts/validate_pak_guru_aidan_png_pack.py` to check the future 24-file export pack for exact filenames, 900×1200 dimensions, RGBA mode, non-empty alpha, duplicate files and unexpected PNGs. Python syntax check passed; the validator has not yet been run against a production pack because that pack does not exist.
- Both new GitHub files were fetched back from `ainun/phase-2-integration` after writing to verify persistence.
- The PNG binary is safely archived in the user's Library; GitHub currently contains the provenance/usage note, not the binary image.
- Production gate remains unchanged: no accepted 24-layer PSD, aligned PNG pack, reconstructed production masks, measured pivots or final QC are claimed.


## 10. Provisional raster reconstruction — 2026-12-01

Two provisional transparent raster files have been archived in the user's Library:
- `/LYCEUM IX/Character References/Pak Guru Aidan - Provisional Raster Master 1800x2400 2026-12-01.png` — RGBA 1800×2400; SHA-256 `b32b1ad5d1697268891e7b8593c6c9528140418833da712b30b9818c7a6aa92e`.
- `/LYCEUM IX/Character References/Pak Guru Aidan - Provisional Runtime Preview 900x1200 2026-12-01.png` — RGBA 900×1200; SHA-256 `8b6bca480ffb1f5a3c836e522f81963989acdce74a88e500c56d795b28091392`.

The cutout was segmented from a generated checkerboard-style RGB image and placed on a transparent canvas. This is a provisional flattened reconstruction study only. It is not a pixel-faithful edit of the canonical poster pair; both canonical image files were not directly supplied to the generator during this pass. Direct side-by-side likeness/costume review and alpha-edge cleanup remain mandatory. It does not contain separate parts or reconstructed hidden anatomy and is not a PSD or rig.

Checkpoint details: `docs/PAK-GURU-AIDAN-PROVISIONAL-RASTER-RECONSTRUCTION-2026-12-01.md`.


## 11. Canonical visual and alpha QC — 2026-12-01

- Re-fetched the two canonical poster assets from Library and verified their SHA-256 hashes against the recorded canonical references.
- Produced and archived a comparison sheet at `/LYCEUM IX/Character References/Pak Guru Aidan - Canonical Comparison QC 2026-12-01.png`.
- Audited the 1800×2400 and 900×1200 provisional RGBA raster files: both have transparent, opaque and antialiased pixels, with aligned alpha bounds at exactly 2× scale.
- Visual decision: provisional raster is **not accepted as final canonical master**. It broadly follows the pose and costume brief but face likeness, hair/facial hair, tailoring, proportions and pointing-hand perspective still need correction against the actual canonical artwork.
- The arms-crossed poster remains a separate pose reference.
- No hidden anatomy reconstruction, 24-layer PSD, final PNG pack or measured pivots are claimed.
- Full audit: `docs/PAK-GURU-AIDAN-CANONICAL-VISUAL-ALPHA-QC-2026-12-01.md`.
- Continue only on `ainun/phase-2-integration`; FREE-FIRST; no merge to `main`.


## 12. Likeness revision checkpoint — 2026-12-01

- Added provisional master and runtime preview to Library:
  - `Pak Guru Aidan - Likeness Revision Provisional Master 1800x2400 2026-12-01.png` (RGBA 1800×2400; SHA-256 `7d92f87a69084990169015cf8e75fb77593badba77d0accf43f0a07b2f0fb5c9`).
  - `Pak Guru Aidan - Likeness Revision Provisional Preview 900x1200 2026-12-01.png` (RGBA 900×1200; SHA-256 `3e31aa8888be1a6e7e701f5dce9522bd99e8e77ed45ca45542a3723584235663`).
- Both are aligned 2× exports with alpha channels. Segmentation used GrabCut from a generated checkerboard-style image; visible edge fringes remain, so alpha matte is not production accepted.
- Important: the generation pass did not receive both canonical poster images as direct image inputs. This is a prompt-guided concept revision, not a verified canonical likeness correction. It requires direct reference-conditioned correction and comparison.
- No hidden anatomy, 24-layer PSD, 24-part PNG pack or measured pivots are claimed.
- Detailed report: `docs/PAK-GURU-AIDAN-LIKENESS-REVISION-CHECKPOINT-2026-12-01.md`.
- Keep working on `ainun/phase-2-integration`; FREE-FIRST; do not merge to `main`.


## 13. Native-resolution canonical pair inspection — 2026-12-01

Both co-equal canonical PNGs were materialized from the Library, opened at native resolution, and their dimensions, RGB mode and SHA-256 hashes verified against the repository's recorded Git blobs:

- Pointing hero poster: 1672×941 RGB; SHA-256 `00ecfac25e1b6180216b70c84eb7813fab548705679608c2d5f6f4123e706c75`.
- Arms-crossed hero / turnaround poster: 1672×941 RGB; SHA-256 `ba2e47b2a3cf399132f689cdd98af22a67e3a7a5bf711fec9a2b3587d843bfbc`.

Visual authority is unchanged: both posters are co-equal, immutable references. The pointing poster supplies pointing-pose identity and costume authority; the second supplies the distinct arms-crossed pose and turnaround guidance. Never combine their arm geometry.

Important production limitation confirmed by direct visual inspection: the central pointing figure is overlapped by the tiger and skeleton and the lower body is obscured by the title banner. The second poster is a separate arms-crossed pose. Small inset full-body/turnaround views are reference aids, not sufficiently isolated production cutouts. These two posters cannot by themselves supply exact 24-part alpha contours or reveal all hidden anatomy.

The archived former character sheet and exploratory sheets remain supporting material only. No guessed pixel bounds, cut masks, hidden anatomy, pivots or production layer exports are approved by this inspection. The old coarse review windows are explicitly archived as historical planning notes and must not be used as production cut coordinates.

**Next artwork gate:** create or obtain an isolated, owner-approved full-body pointing master that matches both canonical posters; reconstruct occluded anatomy; review the result; then create genuine PSD layers and aligned PNG exports. Until then, keep the PSD/PNG/rig production gates pending.


## 14. PSD folder membership clarification — 2026-12-01

The 24 layer records retain their existing semantic `group` tags (for example, `jacket`, `arms`, `head`, and `face-details`). These are authoring categories, not Photoshop folder names. A separate explicit `psd_folder` field now maps every content layer to exactly one of the five actual PSD folders:

1. `01-lower-body` — 2 layers
2. `02-body-core` — 3 layers
3. `03-jacket-and-arms` — 5 layers
4. `04-hands-and-poses` — 5 layers
5. `05-head-and-face` — 9 layers

The PSD authoring specification, worksheet and planning validator now cross-check all 24 mappings against the five folder membership lists. This is a schema/contract improvement only; it does not create artwork, PSD groups, hidden anatomy or exports.


## 15. Full Library PSD inventory re-check — 2026-12-01

A recursive Library inventory found four Pak Guru Aidan PSD drafts. Each was materialized and parsed from original bytes. All four contain exactly one PSD layer record, including the file whose name says “2Layer”. No accepted editable 24-layer/five-folder PSD exists in the checked Library inventory or current production branch.


## 16. Visual source comparison and PSD preparation — 2026-12-01

See `docs/PAK-GURU-AIDAN-VISUAL-SOURCE-AND-PSD-PREP-2026-12-01.md` for the native-resolution comparison of both co-equal canonical posters and both 1800×2400 provisional masters.

Technical recommendation only: Candidate B (Likeness Revision) is the better base for another correction pass, but it is not approved final art. Candidate A remains preserved. Both have visible alpha-edge fringe risk and neither was directly generated from the canonical poster pair. CEO approval is required before source promotion.

The 24-layer/five-group PSD plan and hidden-anatomy reconstruction brief are prepared in the authoring worksheet. A left/right naming ambiguity was found: the pointing arm is the character's anatomical right arm (viewer-left), while the hanging watch arm is anatomical left (viewer-right), but legacy layer IDs label those roles the opposite way if read anatomically. Resolve the coordinate convention and check runtime schema/validators before changing IDs or exporting.

No actual PSD, separated body-part art, reconstructed anatomy, PNG export pack or pivot measurements were created in this checkpoint.


## 17. Runtime side-contract audit and migration proposal — 2026-12-01

A cross-contract mismatch is now documented in `docs/PAK-GURU-AIDAN-LEFT-RIGHT-COMPATIBILITY-MIGRATION-PROPOSAL.json`.

- `characterMotion.ts` raises `armRightUpper` / `armRightFore` for the point preset and selects `handPoint`.
- The PSD worksheet and authoring brief label the pointing arm/hand as legacy `arm-left-*` / `hand-left`.
- `pakGuruAidanRasterRig.ts` binds legacy left-side layer IDs to left-side joint IDs, so blindly using the worksheet names would conflict with the existing motion semantics.
- Recommended semantic convention is character-anatomical left/right. Preserve all existing IDs, filenames, render order, manifest keys and motion output properties as compatibility keys. Introduce a versioned adapter/semantic metadata mapping; do not rename files or reverse the point motion in this proposal.
- The pointing arm maps to character-right in the proposal; the hanging/watch arm maps to character-left, pending direct pixel confirmation against both canonical posters. Leg side labels remain unresolved.

The Candidate B correction brief is `docs/PAK-GURU-AIDAN-CANDIDATE-B-CORRECTION-SPEC-2026-12-01.md`. It specifies face, glasses, hair, facial hair, costume, wrist/watch, pointing pose, alpha and framing review against the co-equal canonical posters.

No runtime code, tests, canonical artwork, PSD or PNG layers were changed/created in this checkpoint. Migration remains proposal-only until the owner approves the semantic convention and compatibility implementation.

## 2026-12-01 — Side-adapter CI and 24-layer authoring preparation

- Added the backward-compatible anatomical side adapter fixture command to `.github/workflows/ci.yml`:
  `bun run validate:aidan-side-adapter`.
- GitHub Actions run #764 completed successfully on commit `4cf28d821b8e17c3362fec5afdfad447a146c07a`. The dedicated step **Pak Guru Aidan backward-compatible side adapter fixture tests** passed, alongside the full CI job.
- CI link: https://github.com/wildanarwani8-oss/LYCEUM-IC-V2/actions/runs/46565305705
- Added `public/assets/characters/pak-guru-aidan/psd-24-layer-authoring-blueprint.json` with the five groups, all 24 stable legacy IDs, pose-aware anatomical annotations, layer-by-layer overlap guidance, ten hidden-anatomy reconstruction zones, mutually exclusive hand visibility rules, and production gates.
- Updated the authoring worksheet to record the passing fixture CI and link to the blueprint.
- Important: the fixture intentionally passes while retaining the known `hand-right-point` / `wrist-right` semantic conflict as unresolved. It verifies backward compatibility and ensures the conflict is not silently rewritten; it does **not** prove that the final wrist pivot is correct.
- Candidate B remains provisional and unapproved. Both canonical posters remain immutable. No pixel correction, PSD, separated PNGs, reconstructed anatomy artwork, pivots, or runtime manifest were created in this preparation pass.
- Next production work: source-aware visual correction draft and wrist-side evidence review, then actual editable PSD authoring with meaningful artwork in all 24 layers. Do not fabricate layer slices or hidden anatomy.
- FREE-FIRST. No merge to `main`, deployment, release, or SVG final artwork.
