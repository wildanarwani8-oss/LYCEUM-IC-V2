# Pak Guru Aidan — Visual Source Audit & PSD Preparation Checkpoint

**Date:** 2026-12-01  
**Branch:** `ainun/phase-2-integration`  
**Status:** visual comparison complete; PSD authoring plan prepared; actual artwork separation and PSD creation remain blocked pending an isolated approved source and owner decision.

## 1. Reference authority and files inspected

The two owner-approved posters remain co-equal, immutable canonical references:

| Reference | Role | Dimensions / mode | SHA-256 |
|---|---|---:|---|
| `Poster Karakter Kelas Santai Pak Guru Aidan.png` | Pointing hero pose | 1672×941 RGB | `00ecfac25e1b6180216b70c84eb7813fab548705679608c2d5f6f4123e706c75` |
| `Poster Karakter Kelas Santai Pak Guru Aidan(1).png` | Arms-crossed hero pose and turnaround | 1672×941 RGB | `ba2e47b2a3cf399132f689cdd98af22a67e3a7a5bf711fec9a2b3587d843bfbc` |

Both were materialized from the Library and inspected at native resolution. Their hashes match the existing source-art audit. The pointing poster supplies the pointing-pose identity/costume reference; the second poster supplies the distinct arms-crossed pose and turnaround guidance. **Do not combine their arm geometry.**

## 2. Candidate master comparison

Both candidate files were inspected visually and their original PNG metadata and SHA-256 values independently checked.

| Metric | Candidate A — Provisional Raster Master | Candidate B — Likeness Revision |
|---|---:|---:|
| Dimensions / mode | 1800×2400 RGBA | 1800×2400 RGBA |
| File size | 1,302,215 bytes | 1,293,546 bytes |
| SHA-256 | `b32b1ad5d1697268891e7b8593c6c9528140418833da712b30b9818c7a6aa92e` | `7d92f87a69084990169015cf8e75fb77593badba77d0accf43f0a07b2f0fb5c9` |
| Nontransparent bounds (x0,y0,x1,y1) | (521,18,1332,2371) | (520,11,1328,2371) |
| Partial-alpha pixels | 42,741 | 55,176 |
| Opaque pixels | 976,579 | 970,364 |

### Shared observations

- Both show a full-body, front-facing pointing pose, black suit and vest, open-collar white shirt, dark rectangular glasses, side-combed dark hair and a watch on the hanging wrist.
- Both are flattened single-image RGBA PNGs; neither contains independent movable parts.
- Both retain visible bright/contrasting edge-fringe risk around portions of the silhouette. Their alpha channels have antialiasing, but alpha presence alone does not establish a clean matte.
- The top and bottom clearances differ; the proposed 1800×2400 canvas is not yet locked as a final production canvas.
- Neither is a pixel extraction from the canonical posters. The generation checkpoint previously records that the canonical poster pair was not directly supplied as image inputs during candidate creation.

### Comparative decision (technical recommendation only)

**Candidate B is the better provisional base for a further correction pass**, not an approved master. It has a slightly broader antialiased edge population and a marginally fuller top/left extent, while preserving nearly the same pose and costume as Candidate A. This is not proof of superior likeness or clean alpha. Candidate A remains archived unchanged as an alternate.

Both still require:
1. direct face/hair/glasses/facial-hair comparison and correction against the co-equal canonical posters;
2. suit, vest, collar, watch, body proportion and hand-perspective review;
3. clean alpha-edge work checked over light, dark and checkerboard backgrounds;
4. full-body margin/framing review before locking canvas;
5. explicit CEO approval before either is selected as production source.

No canonical promotion or final-art approval is made by this report.

## 3. Pose/source decision

- The intended PSD pose for the first production rig should be the **pointing hero pose**, because the available candidate masters are pointing-pose artwork and the pointing poster is the matching pose reference.
- The arms-crossed poster remains a separate co-equal canonical pose reference. It may guide an alternate pose study later, but its crossed-arm geometry must not be grafted into the pointing master.
- Do not attempt to derive a full 24-layer PSD from the arms-crossed poster or from the composite poster panels. Both posters are promotional compositions; the central figures overlap companion characters and/or title graphics. Small inset turnarounds are reference aids, not clean pixel sources.
- Current recommendation: continue refinement from Candidate B only as a provisional working base, retain Candidate A, and pause final-source lock pending CEO approval.

## 4. PSD structure — preparation map

The approved technical contract calls for exactly 24 genuine content layers in five Photoshop groups, back-to-front:

| PSD group | Count | Content layers |
|---|---:|---|
| 01 — Lower Body | 2 | `leg-left`, `leg-right` |
| 02 — Body Core | 3 | `torso`, `shirt`, `vest` |
| 03 — Jacket & Arms | 5 | `jacket-back`, `arm-left-upper`, `arm-right-upper`, `arm-left-fore`, `arm-right-fore` |
| 04 — Hands & Pose Variants | 5 | `hand-left`, `hand-right`, `hand-left-open`, `hand-right-open`, `hand-right-point` |
| 05 — Head & Face | 9 | `neck`, `head-base`, `hair`, `eyebrows`, `eyes`, `glasses`, `nose`, `mouth`, `facial-hair` |
| **Total** | **24** | **5 folders** |

Hand variants are mutually exclusive: one left-hand variant visible at a time and one right-hand variant visible at a time.

### Important side-label ambiguity

The existing worksheet assigns the pointing arm to IDs beginning `*-left-*` and the hanging/watch arm to IDs beginning `*-right-*`. In the frontal pointing image, the pointing arm appears on the viewer's left and is anatomically the character's **right** arm; the watch/hanging arm appears on the viewer's right and is anatomically the character's **left** arm. Therefore the legacy ID naming is ambiguous or reversed if interpreted anatomically.

**Do not silently rename production files or export using assumed left/right labels.** Before PSD authoring, lock the coordinate convention (recommended: character-anatomical left/right), then either migrate IDs consistently through the spec, worksheet, rig schema and validators, or explicitly document a viewer-side convention. The existing runtime/code contract must be checked before any rename.

## 5. Hidden anatomy reconstruction map

The following are reconstruction tasks, not existing masks or completed artwork:

| Area | Required hidden continuation | QC condition |
|---|---|---|
| Head / hair | Complete scalp and forehead under hair; continue ears/temples behind hair and glasses | No holes during head rotation; hair edge does not reveal transparent gaps |
| Face overlays | Face base beneath brows, eyes, glasses, nose, mouth and facial hair | Facial overlays align; blink/viseme swaps do not expose blank holes |
| Neck / collar | Neck extends beneath jaw and shirt collar; collar/neck overlap rebuilt | Head turns do not reveal neck gaps |
| Shoulder / jacket | Continuous torso and jacket-back beneath shoulder caps and sleeves | Shoulder rotation exposes no holes |
| Upper arm / elbow | Upper sleeves continue under shoulder seams and overlap forearms at elbows | Elbow bend remains covered at maximum test angles |
| Forearm / wrist | Sleeve and forearm continue under cuff; hand overlaps cuff | Wrist rotation shows no gap; watch remains attached to correct anatomical wrist |
| Hands | Palm/finger bases continue beneath pointing/open-hand variants | No clipped fingers or visible seams during pose swap |
| Torso / vest | Torso foundation continues behind shirt, vest, lapels and arms | Arm movement never reveals transparent torso holes |
| Hips / jacket hem | Pelvis and upper thighs extend behind jacket hem | Hip/torso movement exposes no gap |
| Legs | Both trouser legs include concealed upper-thigh coverage and knee continuity | Leg rotation preserves silhouette and trouser seam continuity |

Reconstruction must be painted/constructed from the approved source and appropriate anatomy references. Do not invent flat patches, clone unrelated pixels, or use a simple silhouette cut as a substitute for hidden anatomy.

## 6. Canvas, export and pivot plan

- Proposed master: 1800×2400 RGB, 8-bit, sRGB, transparent; verify framing before lock.
- Runtime exports: exactly 24 PNGs, 900×1200 RGBA, identical canvas and origin; no independent crop.
- Every layer must contain unique, meaningful art and non-empty alpha; no duplicate whole-character placeholders.
- PSD must reopen with exactly 24 content layers and five named folders.
- Measure eight pivots only after source artwork, PSD and PNG pack pass QC: hip, neck, both shoulders, both elbows and both wrists. No guessed coordinates.
- Composite the 24 exports and compare against the approved full-body source; inspect isolated layers on light/dark/checkerboard backgrounds and test rotation for gaps/tearing.

## 7. Current gate status

| Deliverable | Status |
|---|---|
| Canonical poster pair native-resolution inspection | Complete |
| Candidate A/B visual and metadata comparison | Complete |
| Provisional source recommendation | Candidate B for next revision only; CEO approval pending |
| Five-group / 24-layer preparation map | Prepared |
| Hidden-anatomy reconstruction brief | Prepared; artwork not created |
| Left/right naming ambiguity | Identified; requires contract decision before export |
| Clean final full-body master | Not accepted |
| Actual 24-layer PSD | Not created |
| 24 aligned PNG parts | Not created |
| Measured pivots / runtime manifest | Not started |

## 8. Change control

Originals remain unchanged. Candidate B is not promoted. No PSD or placeholder layer files were fabricated. No SVG final artwork was created. Work remains on `ainun/phase-2-integration`; PR #10 remains open and unmerged. FREE-FIRST.
