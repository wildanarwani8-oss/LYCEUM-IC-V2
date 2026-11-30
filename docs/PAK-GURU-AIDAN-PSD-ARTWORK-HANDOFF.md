# Pak Guru Aidan — PSD Master & Raster Artwork Handoff

**Project:** LYCEUM | IX  
**Workstream:** Pak Guru Aidan — PSD Master, Raster Rig & Animation  
**Prepared:** 30 November 2026  
**Status:** Artist handoff brief prepared from the existing repository contract. This is not artwork, a PSD, or production acceptance evidence.

## 1. Purpose and authority

This brief consolidates the existing PSD authoring specification, raster export contract, pivot contract, and visual-QC gates into one artist/editor handoff. It does not supersede those source contracts.

**Authority order**
1. Owner-approved co-equal canonical poster references: `public/assets/aistudio/Poster_Karakter_Kelas_Santai_Pak_Guru_Aidan_00ecfac2.png` on `main` (Git blob `a8032288b98c7193dfcf4de54c2152ba3f779fb3`) and `public/assets/aistudio/Poster_Karakter_Kelas_Santai_Pak_Guru_Aidan_1__ba2e47b2.png` on `main` (Git blob `6511b6ab434dfcfe7422a8983a3ba47438cac123`). The owner confirmed both have identical face likeness and visual design style and approved them together. Preserve both unchanged.
2. Existing code-side contracts in `public/assets/characters/pak-guru-aidan/`.
3. This brief as a production checklist.

If this brief conflicts with the source contracts, stop and resolve the discrepancy; do not silently edit the specification.

## 2. Status labels

- **APPROVED / LOCKED:** decisions explicitly recorded in the handover or existing accepted technical contract. Preserve them.
- **PROPOSED:** a suggested value, not a final decision.
- **PENDING:** requires source material, measurement, artist work, review, or owner confirmation.
- **CONTRACT-DEFINED:** exact technical structure already present in the PSD authoring specification; do not rename or reorder it without explicit authorization.

## 3. Character identity — APPROVED / LOCKED

Preserve the approved Pak Guru Aidan identity:
- Adult male teacher.
- Short, neatly side-combed black hair.
- Dark rectangular glasses.
- Subtle moustache and light beard.
- Black suit and black vest.
- White open-collar shirt.
- Approved face, expression language, body proportions, and overall identity must remain intact.

**No redesign, face substitution, proportion changes, costume redesign, or invented alternate identity.**

The approved visual direction may draw on both “Cinematic Classroom” and “Premium Character Poster”; neither is the sole final design.

### Canonical visual source — OWNER CONFIRMED

The project owner approved two Kelas Santai posters together as co-equal canonical visual references on 2026-11-30: `public/assets/aistudio/Poster_Karakter_Kelas_Santai_Pak_Guru_Aidan_00ecfac2.png` (Git blob `a8032288b98c7193dfcf4de54c2152ba3f779fb3`) and `public/assets/aistudio/Poster_Karakter_Kelas_Santai_Pak_Guru_Aidan_1__ba2e47b2.png` (Git blob `6511b6ab434dfcfe7422a8983a3ba47438cac123`), both on `main`. The owner confirmed their face likeness and visual design style are identical. Preserve both originals unchanged. The former `Lembar_Karakter_Kelas_Santai_9f4c7fc3.png` remains unchanged as an archived supporting reference, not the active canonical authority. The separate Library asset `Aidan-FullBody-900x1200-Alignment-Proof.png` is only a full-body alignment/review aid.

The project owner approved the two Kelas Santai posters as co-equal canonical visual authority for Pak Guru Aidan: `public/assets/aistudio/Poster_Karakter_Kelas_Santai_Pak_Guru_Aidan_00ecfac2.png` (Git blob `a8032288b98c7193dfcf4de54c2152ba3f779fb3`) and `public/assets/aistudio/Poster_Karakter_Kelas_Santai_Pak_Guru_Aidan_1__ba2e47b2.png` (Git blob `6511b6ab434dfcfe7422a8983a3ba47438cac123`), both on `main`. The owner confirmed the face likeness and visual design style are identical. Use both together for identity and artwork decisions; preserve both unchanged. The former `Lembar_Karakter_Kelas_Santai_9f4c7fc3.png` (Git blob `c0ad04d3570a943811954b2cead8528e511ad820`) is archived supporting material only. Raw-byte SHA-256, dimensions, and pixel-level inspection of the canonical poster pair remain pending until image-capable binary access is available.

### Additional source audit checkpoint — 30 November 2026

The active Library contains `Aidan-FullBody-900x1200-Alignment-Proof.png` (508,907 bytes; SHA-256 `01f1ee5ddf8f98aae165ea32f6f7fb09bd2042bac01ddcc7ed99e619122f51c8`). It is a 900×1200 RGBA image with alpha range 0–255 and nontransparent bounding box `(223, 1)–(677, 1190)` (exclusive right/bottom coordinates). Visual inspection confirms a full-body frontal character on transparency. It shows a neutral frontal stance with both arms hanging and hands relaxed; it does not evidence the pointing-arm or alternate hand poses. It is a review/alignment proof only, is not committed to the repository, and does not replace the owner-confirmed canonical model sheet. The canonical repository image's binary SHA-256, pixel dimensions, and color mode remain pending because its raw bytes are not present in the active Library/runtime; its Git blob identity is already confirmed above.

Poster/key-art compositions remain supporting references only, not rig source artwork.

## 4. Document and canvas requirements

| Item | Status | Requirement |
|---|---|---|
| Editable master format | APPROVED / LOCKED | Layered Adobe PSD (`.psd`) |
| Content layers | CONTRACT-DEFINED | Exactly 24 real, named content layers |
| Group folders | CONTRACT-DEFINED | Exactly five named folders below |
| Master canvas | PROPOSED | 1800 × 2400 px (2× runtime); confirm framing/margins against final approved artwork before locking. The current 900×1200 alignment proof has only 1 px top and 10 px bottom clearance; it is not sufficient to lock this proposal. |
| Runtime export canvas | APPROVED / LOCKED | 900 × 1200 px |
| Aspect ratio | CONTRACT-DEFINED | 3:4 |
| Color | CONTRACT-DEFINED | RGB, 8-bit, sRGB |
| Background | CONTRACT-DEFINED | Transparent |
| Registration | APPROVED / LOCKED | Every export retains identical full canvas and origin; no independent cropping |
| Supporting editable vector formats | APPROVED / LOCKED | CorelDRAW (`.cdr`) and Adobe Illustrator native files (`.ai`) may be used as supporting/editable source assets where appropriate; they do not replace the layered PSD master or runtime PNG exports. |
| Vector substitute | PROHIBITED | Do not use SVG as a production deliverable or substitute. The agreed production file set is PSD, PNG, CDR, and Adobe Illustrator native files. |

If the proposed 1800 × 2400 master canvas does not preserve the approved full-body framing and margins, stop and request owner confirmation before changing the proposal.

## 5. Five PSD group folders — CONTRACT-DEFINED

| Folder ID | PSD folder name | Members | Purpose |
| 01-lower-body | 01 — Lower Body | `leg-left`, `leg-right` | Separate legs with concealed upper-thigh coverage behind the jacket hem. |
| 02-body-core | 02 — Body Core | `torso`, `shirt`, `vest` | Continuous torso foundation, shirt and vest with reconstructed overlaps. |
| 03-jacket-and-arms | 03 — Jacket & Arms | `jacket-back`, `arm-left-upper`, `arm-right-upper`, `arm-left-fore`, `arm-right-fore` | Jacket rear mass and independently rotatable upper arms and forearms. |
| 04-hands-and-poses | 04 — Hands & Pose Variants | `hand-left`, `hand-right`, `hand-left-open`, `hand-right-open`, `hand-right-point` | Visibility-controlled hand alternatives; do not display mutually exclusive variants simultaneously. |
| 05-head-and-face | 05 — Head & Face | `neck`, `head-base`, `hair`, `eyebrows`, `eyes`, `glasses`, `nose`, `mouth`, `facial-hair` | Head construction and facial overlays; preserve mouth/facial-hair stacking. |

Group folders do not count toward the 24 content-layer total.

## 6. Exact 24-layer map — CONTRACT-DEFINED

Stack order is back-to-front. Preserve IDs, layer names, export filenames, and ordering exactly. The task descriptions guide reconstruction; they do not authorize changing the character design.

| # | Layer ID / PSD name | Group | Runtime PNG | Authoring / reconstruction task | Art status |
|---:|---|---|---|---|---|
| 1 | `leg-left` | lower-body | `leg-left.png` | rear leg silhouette; hidden thigh and knee under jacket | Pending |
| 2 | `leg-right` | lower-body | `leg-right.png` | front leg silhouette; reconstruct upper thigh behind jacket hem | Pending |
| 3 | `torso` | body-core | `torso.png` | body silhouette beneath shirt, vest and jacket | Pending |
| 4 | `shirt` | body-core | `shirt.png` | collar, placket and visible shirt panels | Pending |
| 5 | `vest` | body-core | `vest.png` | vest front, buttons and lower hem | Pending |
| 6 | `jacket-back` | jacket | `jacket-back.png` | shoulder and rear jacket mass behind torso and sleeves | Pending |
| 7 | `arm-left-upper` | arms | `arm-left-upper.png` | upper sleeve behind forearm; reconstruct shoulder under jacket | Pending |
| 8 | `arm-right-upper` | arms | `arm-right-upper.png` | hanging sleeve from shoulder to elbow | Pending |
| 9 | `arm-left-fore` | arms | `arm-left-fore.png` | pointing sleeve/forearm; preserve overlap with torso | Pending |
| 10 | `arm-right-fore` | arms | `arm-right-fore.png` | hanging sleeve and cuff; watch sits over cuff edge | Pending |
| 11 | `hand-left` | hands | `hand-left.png` | pointing palm and finger base; separate pointing pose detail | Pending |
| 12 | `hand-right` | hands | `hand-right.png` | hanging hand and fingers | Pending |
| 13 | `hand-left-open` | hands | `hand-left-open.png` | alternate open hand; pose variant, not simultaneous | Pending |
| 14 | `hand-right-open` | hands | `hand-right-open.png` | alternate open hand; pose variant, not simultaneous | Pending |
| 15 | `hand-right-point` | hands | `hand-right-point.png` | alternate pointing hand; verify side naming against final pose | Pending |
| 16 | `neck` | head | `neck.png` | neck under jaw and collar; extend beneath collar for head turns | Pending |
| 17 | `head-base` | head | `head-base.png` | face and ears; reconstruct behind hair, glasses and facial features | Pending |
| 18 | `hair` | head | `hair.png` | hair silhouette and internal fringe; extend under head edge | Pending |
| 19 | `eyebrows` | face-details | `eyebrows.png` | left/right brows; keep independent if expressions need it | Pending |
| 20 | `eyes` | face-details | `eyes.png` | eye whites, irises and lids; support blink/visemes | Pending |
| 21 | `glasses` | face-details | `glasses.png` | frame and temples; maintain alignment with eyes | Pending |
| 22 | `nose` | face-details | `nose.png` | nose shading/shape | Pending |
| 23 | `mouth` | face-details | `mouth.png` | mouth shapes; viseme-ready variants required later | Pending |
| 24 | `facial-hair` | face-details | `facial-hair.png` | moustache and beard; maintain identity across expressions | Pending |

## 7. Mutually exclusive hand-pose variants

Visibility must be controlled; never show alternatives simultaneously.

| Set | Members | Rule |
|---|---|---|
| Left hand | `hand-left`, `hand-left-open` | Exactly one visible at a time |
| Right hand | `hand-right`, `hand-right-open`, `hand-right-point` | Exactly one visible at a time |

The layer contract describes `hand-left` as the pointing palm/finger base and `hand-right-point` as an alternate pointing hand. Verify left/right naming against the final approved pose; do not silently rename a layer.

## 8. Hidden anatomy and overlap reconstruction — REQUIRED / PENDING

Do not merely cut visible pixels from a flattened image. Reconstruct occluded anatomy so each moving part remains complete through its intended rotation.

Required overlap coverage:
1. Head base extends behind hair, ears, and facial overlays.
2. Neck extends behind jaw and shirt collar.
3. Torso foundation extends behind shirt, vest, jacket, and arms.
4. Jacket-back extends beneath shoulders and arm joints.
5. Upper arms extend beneath shoulder caps; forearms overlap upper arms at elbows.
6. Hands overlap sleeve cuffs at wrists without transparent gaps.
7. Trouser legs extend behind jacket hem and torso.

No guessed anatomy should be accepted where the canonical reference does not provide enough evidence. Escalate ambiguous/occluded forms for artist reconstruction and owner review.

## 9. Runtime PNG export contract — APPROVED / LOCKED

Deliver exactly 24 separate PNG files:
- RGBA with transparency.
- Exactly 900 × 1200 px each.
- Same canvas dimensions, registration, and origin.
- Unique paths and non-empty, meaningful artwork in every layer.
- No independent cropping.
- No empty placeholders, duplicated whole-character layers, or flattened substitutes.
- Filenames match the 24-layer map exactly.

The composite of all exports in the prescribed back-to-front order must visually match the approved PSD master.

## 10. Pivot measurement — PENDING; NEVER GUESS

Pivot coordinates are measured only after final artwork and aligned runtime PNG exports are complete.

Eight required anchors:
`hip`, `neck`, `shoulder-left`, `elbow-left`, `wrist-left`, `shoulder-right`, `elbow-right`, `wrist-right`.

Acceptance requires:
- Two independent measurements per joint by distinct measurer IDs.
- Evidence showing each landmark crosshair and pixel-coordinate readout.
- Both observations within 1 px Euclidean distance.
- Accepted coordinate is the arithmetic mean, rounded to 2 decimals.
- Motion evidence per joint showing no gaps, detached seams/cuffs, clipping, or silhouette tearing.
- Report SHA-256 binds the exact PSD and all 24 PNG exports.
- PSD binary and PNG pack validation reports are both `ok:true` and bound to exact file hashes.

Coordinate space is the 900 × 1200 runtime export, origin top-left. Never infer coordinates from proportions, bounding boxes, mockups, uncalibrated screenshots, or draft values.

## 11. Acceptance gates and evidence tracker

| Gate | Required evidence / acceptance | Status |
|---|---|---|
| Canonical sources | Owner-approved co-equal poster pair, exact repository paths and Git blob identities recorded on `main`; raw-byte SHA-256, dimensions, and color mode remain pending | OWNER CONFIRMED / BINARY METADATA PENDING |
| Identity review | Face, proportions, hair, glasses, facial hair, suit, vest, shirt match approved identity | PENDING |
| Canvas decision | Confirm full-body framing/margins; owner resolves proposed 1800 × 2400 master size | PENDING |
| Editable PSD | Opens, saves, closes, reopens in target editor; exactly 24 named content layers and five folders | PENDING |
| Occlusion | All seven overlap requirements reconstructed and visually reviewed | PENDING |
| Hand variants | Left and right visibility sets are mutually exclusive and correctly named | PENDING |
| PNG pack | Exactly 24 non-empty 900 × 1200 RGBA PNGs; unique, aligned, same origin | PENDING |
| PSD binary validation | Validator returns `ok:true`; report binds exact PSD SHA-256 | PENDING |
| PNG pack validation | Validator returns `ok:true`; all 24 file hashes match report | PENDING |
| Visual QC | All 11 global and 24 per-layer checks pass; human review recorded | PENDING |
| Composite parity | Reassembled PNG composite matches approved PSD master | PENDING |
| Pivot measurements | Eight anchors × two independent measurements with evidence and tolerance met | PENDING |
| Motion tests | All joints rotate without gaps, seams, clipping, or silhouette tearing | PENDING |
| Production manifest | Created only after every prior gate passes; attestation binds accepted evidence | BLOCKED |

### Visual QC minimum checks

- Identity/costume match both co-equal canonical poster references.
- Full-body silhouette complete, centered, and uncropped.
- Every one of 24 layers contains meaningful independent artwork.
- Hidden anatomy reconstructed behind overlaps.
- Hand variants visibility-controlled and mutually exclusive.
- PSD round-trip open/save/close/reopen confirms intended structure.
- PNG exports are RGBA, 900 × 1200, non-empty, unique, and canvas-aligned.
- Export composite matches approved master.
- Measured pivots pass joint-rotation tests.
- Light/dark edge QC and 16:9 plus 9:16 framing QC pass.

CI contract fixtures are not human visual QC and do not prove production assets exist.

## 12. Delivery package from artist/editor

Submit:
1. Editable layered PSD master.
2. Folder containing exactly 24 runtime PNG exports, named per Section 6.
3. Preview/composite PNG for review (supplementary only; not a substitute for PSD or layer exports).
4. PSD binary validation report and exact PSD SHA-256.
5. PNG pack validation report and per-file SHA-256 values.
6. Completed visual QC report with reviewer/editor and editor round-trip details.
7. Occlusion/reconstruction notes for any non-obvious hidden anatomy.
8. Pivot measurement report and evidence, only after artwork/PNG acceptance.
9. A delivery manifest listing filenames, dimensions, bytes, SHA-256, status, and date.

Do not create a production raster manifest from placeholders or before pivot evidence is accepted.

## 13. Intake checklist

- [x] Both Kelas Santai posters explicitly approved together as co-equal canonical references; paths and Git blob identities recorded on `main`.
- [x] Canonical repository path and Git blob identity recorded; preserve the source file unchanged.
- [ ] Raw source bytes inspected and pixel dimensions, color mode, byte size, and SHA-256 recorded.
- [ ] Any secondary references clearly labeled as supporting, not canonical.
- [ ] Artist confirms the exact 24-layer map and five folders.
- [ ] Canvas proposal reviewed without treating it as approved.
- [ ] Hidden anatomy reconstruction plan reviewed.
- [ ] Hand-pose visibility sets confirmed.
- [ ] PSD delivered and round-trip checked.
- [ ] All 24 PNGs delivered and hash-verified.
- [ ] Binary validation and human visual QC passed.
- [ ] Pivot measurements/evidence accepted.
- [ ] Production manifest gate reviewed.

## 14. Current blockers and next actions

1. **Canonical references locked:** both owner-approved Kelas Santai posters are co-equal canonical references. Preserve both originals unchanged. The former Lembar Karakter sheet is archived supporting material only.
2. **Binary metadata intake:** retrieve the exact PNG bytes from that repository path in the artist/editor workspace and record dimensions, color mode, byte size, and SHA-256. The active Library currently contains a separate full-body alignment proof, not the canonical sheet binary.
3. **Artist/editor:** use the canonical repository source and this brief to create the real PSD and 24 real PNG parts. The existing `Aidan-FullBody-900x1200-Alignment-Proof.png` is supplementary framing evidence only.
4. **Engineering:** after delivery, run the repository PSD/PNG validators and human QC workflow; measure pivots only after artwork acceptance.

## 15. Non-negotiable operating rules

- Preserve Pak Guru Aidan identity and all CEO-approved decisions.
- Do not change the 24-layer contract, group structure, IDs, or order without explicit approval.
- Do not silently promote proposed values to approved decisions.
- Do not fabricate artwork, PSD layers, PNG exports, hashes, measurements, or QC results.
- Do not mark production-ready from specifications or synthetic CI fixtures.
- FREE-FIRST: no paid services or costs without explicit CEO approval.
- No merge, deploy, publish, or release without explicit CEO approval.

---
**Source contracts:** `public/assets/characters/pak-guru-aidan/psd-master-authoring-spec.json`, `rig-spec.json`, `pivot-measurement-contract.json`, `psd-visual-qc-contract.json`, and the LYCEUM | IX Project Handover dated 2026-11-30.


## 16. Character construction plan — 24 layers (planning only)

A machine-readable construction plan is maintained at `public/assets/characters/pak-guru-aidan/character-construction-plan.json`. It formalizes the build sequence, the eight joint interfaces, hidden-anatomy reconstruction register, hand-variant visibility rules, and production gates. It is a planning artifact only: it creates no artwork, no PSD layers, no PNG exports, and no pivot coordinates.

### Construction sequence

1. **Silhouette and hidden base anatomy:** `leg-left`, `leg-right`, `torso`, `neck`, `head-base`.
2. **Clothing core and back mass:** `shirt`, `vest`, `jacket-back`.
3. **Upper limbs and articulation:** `arm-left-upper`, `arm-right-upper`, `arm-left-fore`, `arm-right-fore`.
4. **Hands and pose variants:** `hand-left`, `hand-right`, `hand-left-open`, `hand-right-open`, `hand-right-point`.
5. **Head finish and identity details:** `hair`, `eyebrows`, `eyes`, `glasses`, `nose`, `mouth`, `facial-hair`.

This is the artist's construction sequence. The final PSD/render stack must still follow the exact locked back-to-front layer order in the authoring spec and runtime rig contract.

### Joint seam map and hidden anatomy

| Joint | Layer interface | Required concealed overlap | QC focus |
|---|---|---|---|
| hip | torso, legs, shirt, vest, jacket-back | pelvis/waist base and upper thighs under jacket hem | no exposed waist or holes during leg rotation |
| neck | torso, neck, head-base, hair, face details, shirt | neck under jaw and inside collar; head base behind hairline | no jaw/collar/hairline gaps during head turns |
| shoulder-left | torso, jacket-back, arm-left-upper | shoulder cap and upper arm under jacket/sleeve | no shoulder hole or detached sleeve |
| elbow-left | arm-left-upper, arm-left-fore | reciprocal sleeve overlap | no elbow slit or pinched sleeve |
| wrist-left | arm-left-fore, hand-left, hand-left-open | hand/wrist base beneath cuff | no gap when switching left hand variants |
| shoulder-right | torso, jacket-back, arm-right-upper | shoulder cap and upper arm under jacket/sleeve | no shoulder hole or detached sleeve |
| elbow-right | arm-right-upper, arm-right-fore | reciprocal sleeve overlap | no elbow slit; preserve approved cuff/watch overlap |
| wrist-right | arm-right-fore, right hand variants | hand base beneath cuff | no gap when switching right hand variants |

### Hidden anatomy reconstruction register

- Pelvis and upper thighs behind clothing and jacket hem.
- Both shoulder caps and proximal upper arms beneath jacket and sleeve overlaps.
- Reciprocal upper-arm/forearm sleeve overlap at both elbows.
- Wrist and palm bases beneath cuffs for every hand pose.
- Neck beneath jaw and inside shirt collar.
- Head/face base behind hair, glasses, and facial hair.

All reconstruction must be derived from the canonical artwork and approved supporting references. Where the source does not show a form clearly, flag it for artist/owner review rather than inventing a new design.

### Pose-variant control

- Left wrist: `hand-left` XOR `hand-left-open`.
- Right wrist: `hand-right` XOR `hand-right-open` XOR `hand-right-point`.
- Confirm character-facing left/right before production. Hand variants share their side's wrist anchor; pivots remain unmeasured until final art and PNG exports exist.

### Acceptance gates

1. Confirm canonical binary metadata and review the five approved visual references.
2. Approve full-body framing/margins before locking the proposed master canvas.
3. Create 24 genuinely independent artwork layers and reassemble for identity comparison.
4. Test eight joint seams for gaps, detachment, clipping, and silhouette tearing.
5. Export 24 aligned non-empty RGBA PNGs at 900×1200.
6. Measure pivots only after artwork acceptance, under the existing two-measurer protocol.

No design changes, new details, or guessed pivots are authorized by this plan.


## 17. 24-layer cut-area map — semantic draft

A machine-readable cut-area map is now maintained at `public/assets/characters/pak-guru-aidan/24-layer-cut-area-map.json` on `ainun/phase-2-integration`. It assigns all 24 layer IDs to semantic visual regions, specifies the intended cut/overlap logic, and records the checks required before pixel-level tracing.

**Important inspection limitation:** both canonical poster paths and Git blob identities were verified, but the current GitHub file-content response did not provide readable image bytes. Consequently, this pass does not claim a completed visual/pixel inspection. The map deliberately contains no guessed bounding boxes, contour coordinates, pivots, or canvas approval. Its state is `semantic_cut_area_map_draft_pixel_inspection_pending`.

### Next visual gate

Open both co-equal canonical poster PNGs from `main` in a visual-capable editor, then inspect the approved supporting pose/reference assets. Only after that review should the artist add exact cut contours, pixel bounds, character-facing left/right assignment, and overlap annotations. Preserve both canonical sources unchanged and keep all 24-layer production gates in force.


## Continuation checkpoint — 2026-11-30 (Head & Face)

The two Kelas Santai posters remain the co-equal owner-approved canonical visual references. Preserve both original PNGs unchanged. The former Lembar Karakter sheet is archived supporting material only.

The nine Head & Face deliverables are still pending: `neck.png`, `head-base.png`, `hair.png`, `eyebrows.png`, `eyes.png`, `glasses.png`, `nose.png`, `mouth.png`, and `facial-hair.png`. Their intended repository directory is `public/assets/characters/pak-guru-aidan/head-face/`. These are target names only; no such production exports are claimed to exist yet.

The current GitHub file-content connector confirms each canonical poster's Git blob SHA but returns an empty content payload for PNG files (both UTF-8 and base64 fetch attempts); the blob endpoint also fails to decode the PNG's binary signature as UTF-8. Therefore, native-pixel review, exact contour tracing, alpha-mask creation, and export verification remain blocked. Do not substitute the archived sheet or historical 1024×1024 geometry reference as the active canonical pixel source. Do not guess bounds, contours, pivots, or hidden anatomy.

The machine-readable review record is `public/assets/characters/pak-guru-aidan/head-face-internal-contour-review-v1.json`, now explicitly marked `semantic_review_regions_only_canonical_binary_pixel_inspection_pending`. Its nine rectangles are provisional semantic review regions only, not pixel-verified cut boundaries. Once canonical PNG bytes are accessible through an image-capable source, inspect both posters at native resolution, reconcile the nine contours, export each aligned transparent RGBA PNG, and read back every committed file to verify its Git blob identity and image metadata.
