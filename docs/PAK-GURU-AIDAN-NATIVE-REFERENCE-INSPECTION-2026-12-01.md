# Pak Guru Aidan — Native-Resolution Reference Inspection Report

**Date:** 2026-12-01  
**Repository:** `wildanarwani8-oss/LYCEUM-IC-V2`  
**Working branch:** `ainun/phase-2-integration`  
**Scope:** pixel-level source inspection and PSD readiness audit  
**Result:** reference inspection completed; production artwork remains blocked pending genuine part separation and hidden-anatomy reconstruction.

## 1. Canonical references retrieved and verified

The two co-equal owner-approved posters were retrieved from the Library and visually inspected at native resolution. Their Git blob IDs exactly match the canonical IDs recorded in the repository audit:

| Reference | Dimensions | Bytes | Git blob SHA |
|---|---:|---:|---|
| `Poster Karakter Kelas Santai Pak Guru Aidan.png` | 1672×941 RGB | 2,603,293 | `a8032288b98c7193dfcf4de54c2152ba3f779fb3` |
| `Poster Karakter Kelas Santai Pak Guru Aidan(1).png` | 1672×941 RGB | 2,575,655 | `6511b6ab434dfcfe7422a8983a3ba47438cac123` |

SHA-256 of retrieved bytes:
- Poster 1: `00ecfac25e1b6180216b70c84eb7813fab548705679608c2d5f6f4123e706c75`
- Poster 2: `ba2e47b2a3cf399132f689cdd98af22a67e3a7a5bf711fec9a2b3587d843bfbc`

Both are unchanged canonical references. No pixel coordinates or artwork modifications are written back to these files.

## 2. Supporting reference sheets inspected

| Reference | Dimensions | Verified role |
|---|---:|---|
| `Lembar Karakter Pak Guru Aidan.png` | 1536×1024 RGB | Aidan facial expression strip, seven pose examples, face/eye/mouth/hand/arm/clothing visual references and supporting objects |
| `Lembar Karakter Master Kelas Santai.png` | 1672×941 RGB | Trio identity and style consistency reference |

Visual observations:
- The canonical hero poster depicts Aidan in a forward-pointing presentation pose, wearing the approved black suit/vest, white open-collar shirt, dark rectangular glasses, side-combed dark hair and subtle facial hair.
- The second poster supplies turnaround/expression references for Aidan and the two supporting characters.
- The dedicated Aidan sheet contains six facial expressions and seven body-pose examples, plus visual element references.
- The master trio sheet is supporting identity reference; it does not supersede either canonical poster.
- No redesign or SVG-derived styling is authorized.

## 3. Existing full-body raster sources inspected

| File | Dimensions / mode | SHA-256 | Finding |
|---|---|---|---|
| `Pak-Guru-Aidan-Pointing-Cutout-Cleaned.png` | 900×1200 RGBA | `9b98c20dff6260ac8f69024ed349c5091a6fe2a95cf2e7d0078f4d471cd3c928` | Flattened pointing-pose cutout; alpha bounding box [234,40,666,1160); matches the canonical pose family; not separate parts |
| `Pak-Guru-Aidan-Reconstruction-Alignment-Proof.png` | 900×1200 RGBA | `7af019999debc40126098f8a3165aed204fa89afebe7bb976dfcdc17c89e095e` | Flattened alternate stance/alignment proof; alpha bounding box [260,60,640,1139); not a part pack |
| `Aidan-FullBody-900x1200-Alignment-Proof.png` | 900×1200 RGBA | `01f1ee5ddf8f98aae165ea32f6f7fb09bd2042bac01ddcc7ed99e619122f51c8` | Flattened full-body neutral stance; alpha bounding box [223,1,677,1190); useful for stance and silhouette comparison, not as replacement for pointing pose |

The pointing cutout has 841,831 fully transparent pixels, 103,487 partially transparent pixels and 134,682 fully opaque pixels. The transparency is real RGBA alpha, not a checkerboard background. Its alpha bounds are measured from the actual file bytes. These are whole-character bounds only, not part contours.

The existing anatomy segmentation guide is a five-zone planning overlay, not a pixel mask. It does not contain accepted per-part contours, hidden anatomy, or pivot coordinates.

## 4. PSD binary inspection

Three available PSD files were parsed at the binary layer-record level:

| PSD file | Canvas | Actual content records | Layer names / result |
|---|---:|---:|---|
| `Pak-Guru-Aidan-Pointing-Cleaned-PSD-Draft.psd` | 900×1200, RGB 8-bit, 4 channels | 1 | `01 - OFFICIAL MODEL SHEET - REFERENCE ONLY` |
| `Pak-Guru-Aidan-Pointing-Pose-PSD-Draft.psd` | 900×1200, RGB 8-bit, 4 channels | 1 | `01 - OFFICIAL REFERENCE (REFERENCE ONLY)` |
| `Pak-Guru-Aidan-Working-Master.psd` | 1536×1024, RGB 8-bit, 3 channels | 1 | `PAK GURU AIDAN - FRONT TURNAROUND EXTRACTION - PROVISIONAL` |

The existing PSDs are valid PSD v1 containers but contain one actual content layer each. They are reference/working drafts, not the requested 24-content-layer production master. Their current hashes are:
- Pointing Cleaned PSD Draft: `f0c8e51a227aaaea59cac8ff27e5d83ce605ca35b10b909bada8b0cd895633b8`
- Pointing Pose PSD Draft: `ea3eea5b633bd28d8ebaa09d3391101def0c132732cc556ae25c66b71ebd1150`
- Working Master PSD: `7eff8512438d1c8438bd7004156faa2f0805489c312c72ff4dc27ee9c98e7d7d`

## 5. 24-layer separation plan — status

Use the existing `psd-master-authoring-spec.json` and `24-layer-cut-area-map.json` as the authoritative layer contracts. Required content layers:

`leg-left`, `leg-right`, `torso`, `shirt`, `vest`, `jacket-back`, `arm-left-upper`, `arm-right-upper`, `arm-left-fore`, `arm-right-fore`, `hand-left`, `hand-right`, `hand-left-open`, `hand-right-open`, `hand-right-point`, `neck`, `head-base`, `hair`, `eyebrows`, `eyes`, `glasses`, `nose`, `mouth`, `facial-hair`.

Five PSD folders remain required by the authoring specification. All runtime PNGs must be aligned 900×1200 RGBA exports with identical canvas origin.

### Reconstruction work required before release

- Build concealed torso/shoulder/upper-arm/forearm/hip/thigh/neck/scalp/face continuations behind visible overlaps.
- Separate sleeves at shoulder, elbow and wrist with concealed overlap, retaining cuff/watch registration.
- Separate shirt, vest and jacket without double contours or transparent gaps.
- Keep hand alternatives mutually exclusive and aligned to shared wrist anchors.
- Separate face features only where they are clearly visible in the approved art; do not invent expression or facial geometry.
- Preserve all original contours and antialiasing.

**Important:** These reconstructions cannot be recovered from a flattened PNG by simple cropping. They must be authored as genuine hidden artwork and then visually reviewed. No guessed masks, pivot coordinates or fake body-part exports are accepted.

## 6. Current gate status

| Gate | Status |
|---|---|
| Canonical poster retrieval and pixel identity verification | PASS |
| Supporting character-sheet visual inspection | PASS |
| Full-body cutout dimensions, alpha and bounds inspection | PASS |
| Existing PSD layer-record inspection | PASS — confirms drafts are single-layer |
| Approved 24-layer naming contract | Available |
| Five-folder editable PSD with 24 genuine parts | NOT STARTED / NOT ACCEPTED |
| Hidden anatomy reconstruction | NOT COMPLETED |
| 24 independent transparent PNG exports | NOT AVAILABLE |
| Eight measured production pivots | NOT MEASURED |
| Human visual/motion QC | NOT COMPLETED |
| Production raster rig manifest | NOT RELEASED |

## 7. Next execution sequence

1. Author the 24 genuine parts from the canonical pointing-pose source and dedicated Aidan sheet.
2. Reconstruct hidden anatomy beneath all overlaps; do not crop-only split.
3. Build an editable PSD with five groups and 24 content layers.
4. Export the 24 aligned transparent PNGs at 900×1200.
5. Run PSD binary validation, PNG pack validation, composite parity and human visual QC.
6. Measure the eight pivots twice independently with visual evidence.
7. Create the runtime raster manifest only after all gates pass.

## 8. Change control

- This report is an inspection record, not a PSD production completion claim.
- Do not use SVG as final artwork.
- Keep canonical source files immutable.
- Continue only on `ainun/phase-2-integration`.
- Do not merge to `main`, deploy, publish, or activate paid tools without explicit owner approval.


## 9. Pose-side convention confirmed from the inspected pointing cutout

In the 900×1200 pointing cutout, the extended pointing arm is on the viewer's left, which corresponds to the character's anatomical right in a front-facing view. The opposite arm, on the viewer's right, carries the wristwatch and corresponds to the character's anatomical left. This is consistent with the approved identity note specifying a watch on the left wrist.

Use this as the provisional side assignment when tracing the pointing pose:
- `arm-right-upper` / `arm-right-fore` / `hand-right-point`: viewer-left pointing arm.
- `arm-left-upper` / `arm-left-fore` / `hand-left`: viewer-right hanging/watch arm.

This resolves only the pose-side naming. It does not establish joint coordinates, contours, masks, or hidden anatomy.


## 9. Additional Library PSD draft audit — 2026-12-01

Four PSD files were materialized from the Library and parsed directly from their original bytes. All four are PSD v1 RGB 8-bit files, but each contains exactly **one actual layer record**:

| File | Canvas | Layer records | SHA-256 |
|---|---:|---:|---|
| `Pak-Guru-Aidan-Pointing-Cleaned-PSD-Draft.psd` | 900×1200 | 1 | `f0c8e51a227aaaea59cac8ff27e5d83ce605ca35b10b909bada8b0cd895633b8` |
| `Pak-Guru-Aidan-Pointing-Pose-PSD-Draft.psd` | 900×1200 | 1 | `ea3eea5b633bd28d8ebaa09d3391101def0c132732cc556ae25c66b71ebd1150` |
| `Pak-Guru-Aidan-Provisional-2Layer-PSD.psd` | 900×1200 | 1 | `cbb4f1da7d0e67847651c5905d7baf18ec77f2c7edcbc0266ac41313b89de93a` |
| `Pak-Guru-Aidan-Working-Master.psd` | 1536×1024 | 1 | `7eff8512438d1c8438bd7004156faa2f0805489c312c72ff4dc27ee9c98e7d7d` |

The file named `Pak-Guru-Aidan-Provisional-2Layer-PSD.psd` is also a single-layer file; the filename must not be treated as layer-count evidence. These remain reference/provisional drafts and are not a 24-layer editable master.
