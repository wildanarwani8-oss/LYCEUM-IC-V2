# ASEP SEKELEKTON — Native Master Pipeline & Reference Intake
Date: 2026-12-01
Status: OFFICIAL REFERENCE VISUALLY VERIFIED — NATIVE MASTER PIPELINE RECORDED — MASTER HOLD

## Scope and source-of-truth rule
This workstream covers Asep Sekelekton only. Do not edit, export, replace, or regenerate Pak Guru Aidan or Kristoper assets.

The user confirms the official Kelas Santai reference is the visual authority for Asep. No SVG is an approved design source. The existing Asep SVGs are legacy prototypes and must not be used to establish silhouette, proportions, palette, costume details, anatomy, or pivot coordinates.

## Repository inspection at checkpoint 19bc625
Working branch: `ainun/phase-2-integration`
Verified branch HEAD before this record: `19bc62539b9989df95254435b53ba284951537f0`.

### Kelas Santai reference candidates located
The repository tree contains these PNG candidates under `public/assets/aistudio/`:
- `Lembar_Karakter_Trio_Kelas_Santai_8d52b6fd.png` — Git blob `773607a61f9cca26e31d1e6efae403ad8738636d`, 2,776,337 bytes.
- `Lembar_Karakter_Kelas_Santai_9f4c7fc3.png` — Git blob `c0ad04d3570a943811954b2cead8528e511ad820`, 2,705,593 bytes.
- `Lembar_Karakter_Master_Kelas_Santai_c7a1f68c.png` — Git blob `fc0ec95b978a20d996c95601c09d52f2f7a5ba4d`, 2,734,002 bytes.

The November 30 intake inventory separately records original user-supplied files named `Lembar Karakter Trio Kelas Santai.png` (1536×1024; 3,384,319 bytes; SHA-256 `d0baf248f311280c41bbaf033c1c32d52a685d550013b55e48b13f06cea9231e`) and `Lembar Karakter Kelas Santai.png` (1536×1024; 3,330,334 bytes; SHA-256 `60db4ee0777f592727d30bbcc377638400a9041854763bb366117cb496f47f2d`). The inventory states those original bytes were not yet committed at intake. Do not assume the similarly named repository images are byte-identical to the originals.

### Direct visual verification — canonical Asep reference identified
The exact Library image `Lembar_Karakter_Kelas_Santai_9f4c7fc3.png` was located and opened from the user's existing Library (no re-upload requested).
- Dimensions / mode: 1536 × 1024, PNG RGBA.
- File size: 3,662,557 bytes.
- SHA-256: `2b3ff815f56628377316ed3fa7a81dc2bbf86db85b6e541bbc5202b9c204db0a`.
- Library file ID: `file_0000000095e48207a67ef4effe47b8f7`.
- Asep appears in the upper-right character panel, explicitly titled `Asep Sekelekton` / `Si Tengkorak`. The panel contains a large three-quarter front hero pose, front/side/back turnaround views, and four head-expression variants.
- Visual identity directly observed in this panel: ivory skull/bone anatomy; dark navy-to-black tuxedo and trousers; white shirt front; dark bow tie; polished dark shoes; one raised hand gesture; clean bright-blue framed character-sheet presentation.
- Asep-only panel crop was inspected separately to confirm the turnaround and expression details. No Kristoper assets were modified.

Important provenance distinction: the repository contains a similarly named file at `public/assets/aistudio/Lembar_Karakter_Kelas_Santai_9f4c7fc3.png` (Git blob `c0ad04d3570a943811954b2cead8528e511ad820`, 2,705,593 bytes), but it is NOT byte-identical to the Library source (3,662,557 bytes; SHA-256 above). The original Library bytes are the visually verified source; the similarly named repository copy must not be assumed canonical until byte-level comparison or replacement is completed.

The other repository candidates `Lembar_Karakter_Trio_Kelas_Santai_8d52b6fd.png` and `Lembar_Karakter_Master_Kelas_Santai_c7a1f68c.png` were identified by filename and Git metadata only; they were not opened. They are not needed to establish the Asep visual identity because the Library reference explicitly labels and shows Asep.

### Existing Asep production files
The Asep asset folder currently contains only:
- `asep-sekelekton-front.svg`
- `asep-sekelekton-rig-draft.svg`
- `asep-pivot-coordinate-overlay.svg`

No Asep PSD, AI, CDR, or production transparent PNG part pack was found in that folder. No native master is claimed to exist.

## Required reference gate
Before any pixel/vector construction:
1. The Library source above is now visually verified as the Asep design reference.
2. Transfer the exact Library source bytes into the Asep reference archive on the working branch and verify SHA-256; do not substitute the similarly named repository copy.
3. Record the Asep-only crop bounds from the verified panel and use only that panel for Asep construction.
4. Inspect only the Asep region for this task. Do not modify Kristoper artwork or files.
5. Do not infer hidden anatomy from unrelated character panels or promotional poster compositions.

## Native master pipeline

### Stage A — Source and geometry lock
- Use the visually verified official Asep reference as the sole design authority.
- Record canvas dimensions, crop rectangle, character silhouette, palette samples, line weights, garment boundaries, skull/jaw structure, visible bone landmarks, and source hash.
- Do not carry forward unverified SVG proportions or draft pivot metadata.

### Stage B — PSD master (authoritative layered raster master)
- Create a genuine editable PSD at one fixed canvas size and origin.
- Use named semantic groups and independent transparent layers; reconstruct hidden anatomy only where the canonical reference supports it and label any necessary reconstruction for review.
- Suggested group taxonomy: `01-skull-and-jaw`, `02-neck-and-torso`, `03-arms-and-hands`, `04-legs-and-feet`, `05-tuxedo-and-accessories`.
- Proposed semantic layer map (IDs are a production planning proposal, not an asserted final count):
  - Head/jaw: `skull-base`, `eye-socket-left`, `eye-socket-right`, `nasal-cavity`, `upper-teeth`, `jaw-lower`, `lower-teeth`, `expression-neutral`, `expression-laugh`, `expression-surprised`, `expression-sunglasses`.
  - Neck/torso: `neck`, `shirt-front`, `bow-tie`, `jacket-back`, `jacket-front-left`, `jacket-front-right`, `lapel-left`, `lapel-right`, `jacket-buttons`.
  - Arms/hands: `arm-upper-left`, `arm-upper-right`, `arm-fore-left`, `arm-fore-right`, `sleeve-upper-left`, `sleeve-upper-right`, `sleeve-fore-left`, `sleeve-fore-right`, `hand-left-neutral`, `hand-right-neutral`, `hand-right-raised-gesture`.
  - Legs/feet: `pelvis`, `leg-upper-left`, `leg-upper-right`, `leg-lower-left`, `leg-lower-right`, `shoe-left`, `shoe-right`.
  - The four expression variants are based on the four visible head studies in the Asep panel. Treat them as mutually exclusive head/expression states, not as four simultaneously visible faces. Hand gesture variants are likewise mutually exclusive where they occupy the same hand slot.
- The large raised-hand hero pose and the neutral front/side/back turnaround are separate pose evidence. Use the turnaround as the neutral anatomy/garment construction reference and the hero pose as a gesture/pose reference; do not flatten both into one hybrid pose.
- Final layer count and exact semantic split remain subject to a layer-by-layer inspection of the canonical source crop and an occlusion plan; do not force the legacy SVG's 38-group count onto the PSD.
- Keep every part registered to the same canvas origin. Avoid destructive flattening.
- Validate PSD by reopening it in a compatible application and inspecting layer names, visibility, transparency, composite, and dimensions.

### Stage C — AI and CDR editable vector companions
- Build AI and CDR from the same approved vector geometry, not from an auto-trace of a flattened PNG.
- Preserve named semantic groups, editability, color consistency, canvas/page dimensions, and alignment with the PSD.
- Reopen each native file in its compatible application (Illustrator for AI; CorelDRAW for CDR) and inspect groups, nodes, fonts/outlines, fills, strokes, and composite appearance.
- If compatible native authoring software is unavailable, record the format as NOT CREATED; do not rename SVG/PDF/EPS to .ai or .cdr.

### Stage D — Transparent PNG companion exports
- Export each approved semantic part as RGBA PNG with identical canvas dimensions and origin.
- Export a full composite preview and a checkerboard/alpha QC preview.
- Confirm alpha is genuinely transparent, edges are clean on light and dark backgrounds, all parts align when composited, and no part is a duplicate flattened character.
- PNGs are companion exports only; PSD/AI/CDR remain editable masters.

### Stage E — Rig, pivots, and renderer migration
- Derive pivots from the approved native artwork; measure each landmark twice independently, with <=1 px agreement.
- Validate layer visibility/order, overlap, hidden anatomy, rotation extremes, seam integrity, clipping, and jaw motion against rasterized rendered frames.
- Build the replacement loader/renderer to consume the verified PNG part pack or approved native export manifest.
- Keep the current SVG loader/renderer path intact until the replacement is complete, tests pass, and existing call sites are migrated safely.

### Stage F — acceptance and SVG retirement
- Verify source hashes, native file signatures, PSD layer inventory, AI/CDR structure, PNG dimensions/alpha, composite parity, pivot evidence, and motion QC.
- Only after all replacement gates pass may the legacy SVG loader be retired and SVG prototype files be deleted.
- Until then, preserve the SVG files as quarantined legacy code/artifacts, not as design masters.
- MASTER status remains HOLD until visual, technical, and motion QC are accepted.

## Current status
| Gate | Status |
|---|---|
| Repository branch/checkpoint verified | PASS |
| Kelas Santai candidate file paths and blob metadata located | PASS |
| Library canonical reference visual inspection | PASS — 1536×1024 RGBA source opened and Asep panel inspected |
| Asep panel identity and visible turnaround/expressions | PASS — panel labelled Asep Sekelekton / Si Tengkorak |
| Exact canonical source bytes archived to GitHub | PENDING — Library source verified, binary upload path not available in this session |
| PSD layered master | NOT CREATED |
| AI native master | NOT CREATED |
| CDR native master | NOT CREATED |
| Transparent PNG part pack | NOT CREATED |
| Independent dual pivot measurements | NOT DONE |
| Replacement loader/renderer | NOT CREATED |
| Legacy SVG deletion | NOT AUTHORIZED YET — wait for validated replacement |
| MASTER handoff | HOLD |

No changes were made to Pak Guru Aidan or Kristoper assets in this change.


## Progress update — 2026-12-01 continuation from d6ffaac
Verified working branch HEAD before this update: `d6ffaac98fdfa25410effc56063cf2379210bb75`.

### Asep reference-layer study (local working artifact; not production master)
The canonical Library source was rematerialized and its SHA-256 independently rechecked against the recorded value:
- Source SHA-256: `2b3ff815f56628377316ed3fa7a81dc2bbf86db85b6e541bbc5202b9c204db0a`
- Source size: 3,662,557 bytes; dimensions/mode: 1536×1024 RGBA.
- Asep-only panel bounds on the original sheet: `(1075,145)-(1536,515)`.
- A four-scene PSD reference-layer study was authored locally at 1536×1024. It contains source-region reference plates for hero gesture, front/side/back turnaround, head expressions, and panel identity/header. Each scene uses the same full-canvas origin. The file was reopened with ImageMagick identify and all four scenes reported 1536×1024 RGBA.
- Local artifact: `ASEP_REFERENCE_LAYER_STUDY.psd`; SHA-256: `21c61bba1ec6743e07ede80a1c40e683c7bc657fe53d2f4f481442b14dfbd161`.
- Local companion inspection files: `asep-panel-reference.png`, four full-canvas reference-plate PNGs, and `manifest.json` under `/mnt/data/asep-native-stage/`.

**Critical limitation:** this is a reference-study PSD, not the editable semantic character master. The plates retain their original panel backgrounds and are not transparent anatomical cutouts. No production semantic PNG part pack, AI master, or CDR master has been created. The PSD and PNG study artifacts remain local and have not been committed to GitHub in this update. The exact original source bytes are still not archived to GitHub; the available GitHub binary-blob route has not yet been successfully used for this multi-megabyte source.

### Updated gate status
| Gate | Status |
|---|---|
| Canonical Library source hash rechecked | PASS |
| Asep-only panel bounds recorded | PASS — `1075,145,1536,515` |
| Local PSD reference-layer study | PASS — 4 full-canvas scenes; reference-only, not master |
| PSD semantic character cutouts / hidden anatomy reconstruction | NOT DONE |
| Production transparent PNG part pack | NOT CREATED |
| AI native master | NOT CREATED |
| CDR native master | NOT CREATED |
| Exact source binary archived to GitHub | PENDING |
| Study PSD/PNG artifacts committed to GitHub | PENDING |
| Pivots / replacement renderer / motion QC | NOT DONE |
| Legacy SVG retirement | NOT AUTHORIZED |
| MASTER handoff | HOLD |

No Pak Guru Aidan or Kristoper files were accessed for modification or changed.
