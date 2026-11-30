# Pak Guru Aidan — PSD / PNG Character Asset Pack

Status: **Stage 2 — provisional front-turnaround extraction created; final character production NOT complete.**

## Visual asset delivery rule (owner preference, 2026-11-30)
Whenever an image or other visual asset is created, edited, or prepared specifically for LYCEUM IX, commit the actual asset file to the appropriate directory in this GitHub repository as part of the same work session whenever the asset is available. Do not leave project images only in chat, temporary tool output, or a personal Library. After committing, verify the repository path and commit result, then share the GitHub link with the owner. Keep provisional/review assets clearly labeled as drafts; never overwrite the canonical reference or approved production assets. If an image-generation cooldown or tool limitation prevents producing or committing the binary in that turn, state that limitation clearly and continue non-image project work.

## Permanent source format
- Editable master: layered PSD, with one clearly named layer per independently animated part.
- Runtime assets: transparent PNG exports, one file per part, all exported on the same 900×1200 transparent canvas.
- Runtime assets: PNG only.
- Approved project file formats: PSD, PNG, CDR, and native Adobe Illustrator (`.ai`). SVG is not used anywhere in this production workflow.
- Keep the PSD as the editable source of truth; regenerate PNG layers from it whenever artwork changes.

## Visual authority
Owner-approved canonical visual references (2026-11-30): the two visually identical Pak Guru Aidan Kelas Santai posters are co-equal canonical references: `public/assets/aistudio/Poster_Karakter_Kelas_Santai_Pak_Guru_Aidan_00ecfac2.png` (Git blob `a8032288b98c7193dfcf4de54c2152ba3f779fb3`) and `public/assets/aistudio/Poster_Karakter_Kelas_Santai_Pak_Guru_Aidan_1__ba2e47b2.png` (Git blob `6511b6ab434dfcfe7422a8983a3ba47438cac123`) on `main`. The owner confirmed both share the same face likeness and visual design style; use them together as the canonical authority for identity and artwork. The former `Lembar_Karakter_Kelas_Santai_9f4c7fc3.png` is retained unchanged as an archived supporting reference, not the active canonical authority. Do not overwrite or delete any source image. Both canonical source files have been materialized, SHA-256 verified, and visually inspected at native resolution. Their composite layouts still do not expose pixel-accurate contours or concealed anatomy.

Preserve the approved Pak Guru Aidan face, side-combed black hair, dark rectangular glasses, thin moustache/light beard, black suit and vest, white open-collar shirt, proportions, expressions and pose language. Do not redesign or substitute the identity without CEO approval.

## Current extraction checkpoint (not final)

Latest review checkpoint: **pointing-pose cutout + cleaned-alpha PNG draft generated on 2026-11-30.** The 900×1200 RGBA PNG is a flattened whole-character review asset, not a production layer pack. It is stored in the user's Library but has **not** been committed to this repository.

The current Library contains four PSD drafts: `Pak-Guru-Aidan-Working-Master.psd`, `Pak-Guru-Aidan-Provisional-2Layer-PSD.psd`, `Pak-Guru-Aidan-Pointing-Pose-PSD-Draft.psd`, and `Pak-Guru-Aidan-Pointing-Cleaned-PSD-Draft.psd`. A binary layer-record audit on 2026-11-30 found **one layer in each file**. In particular, the file named `Provisional-2Layer` does not contain two layer records. These are reference/provisional drafts, not an editable two-layer master and not the final production PSD. None is committed to this repository.

The cleaned pointing cutout PNG was checked against `pointing-cutout-qa.json`: 900×1200 RGBA, alpha counts of 841,831 fully transparent, 134,682 fully opaque and 103,487 partially transparent pixels; its SHA-256 matches the QA record. Its nontransparent bounding box is (234, 40)–(666, 1160). It remains a single flattened character image, not 24 independently editable body parts.

### Stage 2A binary source audit (2026-11-30)
The Library package `Pak-Guru-Aidan-Stage-2A-Reference-QC.zip` was extracted and its `Pak-Guru-Aidan-Working-Master.psd` binary was inspected. Despite the package's `PRODUCTION-STATUS.md` describing a separate canonical-reference layer and extracted-character layer, the PSD's actual layer-info record count is **one**. The PSD is 1536×1024 RGB/8-bit and is therefore not a two-layer editable character master. The package also contains useful face, expression, gesture and turnaround reference crops, but no independent animation-part PNG exports. The machine-readable hashes, dimensions, layer count, and audit verdict are recorded in `source-artwork-audit.json`.

This checkpoint is **not** the final editable character PSD. It does not contain independently editable head, hair, eyes, glasses, mouth, torso, jacket, arms, hands, legs and shoes layers. The whole-character PNG is not a per-part export pack. No rig or animation QC can pass on this checkpoint.

### PSD master authoring contract (2026-11-30)

The detailed authoring contract is committed as [`psd-master-authoring-spec.json`](./psd-master-authoring-spec.json). It defines the 24 content-layer names and back-to-front order, five PSD group folders, mutually exclusive hand-pose visibility sets, a proposed 1800×2400 PSD master canvas with aligned 900×1200 runtime exports, occlusion reconstruction, pivot measurement rules, and acceptance gates. This is a preparation specification only: it is not a PSD, artwork, alpha masks, PNG exports, measured pivots, or a runtime manifest. The proposed 2× master canvas must be confirmed against the approved full-body artwork before production lock.

### Pointing-pose layering brief (2026-11-30)
A production planning brief now exists at `pointing-pose-layering-brief.json`. It describes all 24 planned rig layers, group responsibilities, pose-specific overlap reconstruction, and acceptance gates. It is explicitly a planning document—not a pixel mask set, PSD layer file, PNG export pack, pivot map, or runtime manifest. Pivots and exact draw order must be measured from final separated artwork; no placeholder values are accepted. In particular, the numeric pivot coordinates currently shown in `rig-spec.json` are draft blueprint values only and must not be copied into the production manifest.

### Anatomy segmentation planning checkpoint (2026-11-30)
A non-runtime planning guide was prepared for the pointing-pose review image. It identifies five broad work zones: head/neck, pointing arm/hand, torso/jacket, hanging arm/watch, and lower body/shoes. These are overlapping rectangular work areas only—not pixel-accurate masks, independent PNG layers, pivots, or occlusion reconstruction. The visual guide PNG remains a working-session artifact and is not yet stored as a binary asset in this repository. The machine-readable planning data is committed as `anatomy-segmentation-guide.json`; the provisional alpha review record is committed as `pointing-cutout-qa.json`. The character PNG and PSD binary drafts are still not stored in this repository. Do not interpret the zones as approved rig parts.

## Required independently exported PNG layers
leg-left, leg-right, torso, shirt, vest, jacket-back, arm-left-upper, arm-right-upper, arm-left-fore, arm-right-fore, hand-left, hand-right, hand-left-open, hand-right-open, hand-right-point, neck, head-base, hair, eyebrows, eyes, glasses, nose, mouth, facial-hair.

Every PNG must have identical dimensions and alignment. Transparent padding is intentional; do not crop parts independently. The PSD must retain corresponding named layers and useful groups.

## Current production handoff (2026-12-01)

The artist/editor-ready production brief is [`docs/PAK_GURU_AIDAN_PSD_PRODUCTION_HANDOFF.md`](../../../docs/PAK_GURU_AIDAN_PSD_PRODUCTION_HANDOFF.md). The machine-readable acceptance tracker is [`docs/templates/PAK_GURU_AIDAN_PSD_ACCEPTANCE_TRACKER.json`](../../../docs/templates/PAK_GURU_AIDAN_PSD_ACCEPTANCE_TRACKER.json). The handoff consolidates the co-equal canonical sources, the five-folder / 24-layer contract, reconstruction requirements, PSD round-trip, PNG export, QC and pivot gates. All production gates remain pending until real artwork and evidence are delivered.

See also [`docs/PAK_GURU_AIDAN_PSD_SOURCE_AUDIT_2026-12-01.md`](../../../docs/PAK_GURU_AIDAN_PSD_SOURCE_AUDIT_2026-12-01.md) for the four-file PSD binary audit and [`docs/ASSET_ARCHIVE_POLICY.md`](../../../docs/ASSET_ARCHIVE_POLICY.md) for the shared visual asset archive convention.

## Remaining production gates
0. Upload the reviewed provisional PNG/PSD/QA artifacts to this directory as explicitly named draft/review files; verify each Git blob and commit before reporting them as repository-stored. Do not overwrite canonical artwork or runtime assets with a provisional draft.
1. Reconstruct/clean a high-resolution front master against the locked official references.
2. Create the true layered PSD with independently editable/animated body parts, including overlap/occlusion reconstruction.
3. Export all required aligned transparent PNG parts with pivot and layer-order metadata.
4. Add and validate `rig-raster-manifest.json`.
5. Integrate the completed PNG pack into the raster rig; remove the Aidan placeholder/no-rig state.
6. Verify blink, expressions, Indonesian visemes, gestures, body motion, preview/export parity, 16:9 and 9:16.
7. Complete visual QC and CI before marking production-ready.

**No SVG character asset or fallback is permitted.** Until every acceptance gate passes, do not claim the Pak Guru Aidan character or rig is complete.
