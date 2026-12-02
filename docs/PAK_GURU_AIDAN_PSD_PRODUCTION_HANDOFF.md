# Pak Guru Aidan — Production PSD Authoring Handoff

**Status:** Artist/editor handoff specification; production artwork is not yet accepted  
**Work branch:** `ainun/phase-2-integration`  
**Authority:** CEO-approved co-equal canonical poster pair  
**Change control:** FREE-FIRST; preserve source references; no merge to `main` without explicit CEO approval

## 1. Objective

Create one editable, native PSD master for the canonical forward-pointing Pak Guru Aidan pose, with exactly **24 meaningful content layers** in **five PSD group folders**. Reconstruct concealed anatomy before cutting parts. Export exactly 24 transparent RGBA PNGs with a common canvas and origin.

This is a production handoff—not a claim that the PSD, 24 layers, hidden anatomy, PNG pack, pivots, or rig are already complete.

## 2. Visual authority and source protection

The following two poster files are co-equal owner-approved canonical references. Keep both immutable and use them together for identity, costume, face likeness, and style consistency:

1. [Canonical pointing hero poster](../../public/assets/aistudio/Poster_Karakter_Kelas_Santai_Pak_Guru_Aidan_00ecfac2.png) — 1672×941 RGB; SHA-256 `00ecfac25e1b6180216b70c84eb7813fab548705679608c2d5f6f4123e706c75`; Git blob `a8032288b98c7193dfcf4de54c2152ba3f779fb3`.
2. [Co-equal arms-crossed / turnaround poster](../../public/assets/aistudio/Poster_Karakter_Kelas_Santai_Pak_Guru_Aidan_1__ba2e47b2.png) — 1672×941 RGB; SHA-256 `ba2e47b2a3cf399132f689cdd98af22a67e3a7a5bf711fec9a2b3587d843bfbc`; Git blob `6511b6ab434dfcfe7422a8983a3ba47438cac123`.

The forward-pointing poster defines the pose for this authoring pass. The arms-crossed poster is a separate pose and identity cross-check; **never combine arm/hand geometry from the two poses**. The former character sheet is archived supporting material only, not current canonical authority.

Preserve the approved adult male face, side-combed black hair, dark rectangular glasses, subtle moustache/light beard, black suit and vest, white open-collar shirt, body proportions, expression language, and watch. Do not redesign or embellish the identity.

The poster compositions are not isolated full-body cut sources: overlapping characters, banners, and layout elements obscure parts of the hero. Do not infer hidden anatomy, pixel contours, masks, or pivots from those composite overlaps. Use an approved isolated full-body pointing artwork as the actual pixel source.

## 3. Document and export contract

| Property | Contract | Status |
|---|---|---|
| Editable master | Native layered PSD | Required |
| Master canvas | 1800×2400 px, 2× runtime scale | Proposed; lock only after isolated artwork and margins are reviewed |
| Runtime exports | 900×1200 px each | Required |
| Color | RGB, 8 bits/channel, sRGB | Required |
| Background | Transparent | Required |
| Part alignment | Every export retains identical 900×1200 canvas and origin | Required |
| Content layers | Exactly 24 genuine, non-empty, semantically distinct pixel layers | Required |
| Group folders | Exactly five named PSD folders; excluded from the 24 content-layer count | Required |
| Vector artwork | SVG is not an approved substitute | Prohibited |

Never independently crop exported parts. Transparent padding and original shared coordinates are intentional.

## 4. Required PSD groups and layer inventory

Layer order is back-to-front. Preserve the exact 24 layer names used by the authoring contract.

| PSD group | Required content layers | Count |
|---|---|---:|
| `01 — Lower Body` | `leg-left`, `leg-right` | 2 |
| `02 — Body Core` | `torso`, `shirt`, `vest` | 3 |
| `03 — Jacket & Arms` | `jacket-back`, `arm-left-upper`, `arm-right-upper`, `arm-left-fore`, `arm-right-fore` | 5 |
| `04 — Hands & Pose Variants` | `hand-left`, `hand-right`, `hand-left-open`, `hand-right-open`, `hand-right-point` | 5 |
| `05 — Head & Face` | `neck`, `head-base`, `hair`, `eyebrows`, `eyes`, `glasses`, `nose`, `mouth`, `facial-hair` | 9 |
| **Total** | **24 real content layers** | **24** |

Use the repository's `psd-master-authoring-spec.json` and `authoring-layer-worksheet.json` as the detailed layer-by-layer source of truth. Group folders and their PSD divider records do not count as content layers. All required content layers must be inside the correct folder; no content layer may sit at the PSD root.

Hand variants are visibility alternatives, not simultaneous duplicate hands:
- Left wrist: `hand-left` XOR `hand-left-open`.
- Right wrist: `hand-right`, `hand-right-open`, or `hand-right-point`—exactly one visible at a time.

Verify character-facing left/right against the front-facing artwork before finalizing any side-specific assignment.

## 5. Reconstruction and overlap requirements

Reconstruct concealed anatomy on the editable master before final separation. The parts must survive small rotations without transparent gaps or silhouette tearing.

- **Head / hair / face:** head base continues beneath hair, glasses, ears, and facial hair; preserve canonical facial proportions and feature alignment.
- **Neck / collar:** neck extends beneath jaw and shirt collar.
- **Torso / clothing:** torso continues beneath shirt, vest, jacket, and arms; shirt and vest extend beneath adjacent clothing where needed.
- **Shoulders / elbows:** upper sleeves continue under shoulder caps; forearms overlap upper arms at elbows; jacket-back continues beneath shoulder and arm roots.
- **Wrists / hands:** palm and wrist continue beneath cuffs; variants share the same wrist origin.
- **Hips / legs:** upper thighs continue behind jacket hem and torso; preserve the approved trouser and shoe silhouette.

Do not fabricate anatomy where no visual basis exists. Mark uncertain reconstruction for human review instead of silently guessing.

## 6. Authoring and delivery sequence

1. **Source intake:** open the two canonical posters unchanged; record source hashes and the isolated pointing artwork source. Confirm that the pointing pose is the selected pose.
2. **Isolated full-body master:** create or obtain an owner-reviewable full-body pointing artwork with safe head, shoe, and motion margins. Confirm the proposed 1800×2400 canvas before locking.
3. **Identity review:** compare face, hair, glasses, facial hair, suit, vest, shirt, proportions, watch, and line/shading style against both canonical posters. Do not mix pose geometry.
4. **Hidden anatomy:** reconstruct all required concealed body/clothing continuations on editable layers.
5. **PSD authoring:** create exactly 24 meaningful pixel layers in the five named groups, in the required back-to-front order. Keep hand variants visibility-controlled.
6. **Native round-trip:** save the PSD, close it, reopen the saved copy in a native editor, and verify all groups, names, layer pixels, visibility, and composite appearance.
7. **PNG export:** export exactly 24 RGBA PNGs at 900×1200, identical origin and canvas, no independent cropping.
8. **Binary validation:** run the repository PSD binary validator and PNG-pack validator against the real files, not synthetic fixtures.
9. **Visual QC:** inspect every layer and the assembled composite over light, dark, and checkerboard backgrounds; inspect edges, overlap, missing pixels, duplicates, and pose switching.
10. **Pivot measurement:** only after visual acceptance, measure the eight rig joints twice independently, retain evidence, and create the accepted pivot report.
11. **Runtime handoff:** only after all prior gates pass, prepare the production raster rig manifest and run motion tests.

## 7. Acceptance checklist

A production handoff is rejected unless every applicable item passes:

- [ ] Canonical source pair remains unchanged; source provenance and hashes are recorded.
- [ ] Isolated full-body pointing master is approved and has safe margins.
- [ ] Face likeness, costume, proportions, watch, and visual style pass owner review.
- [ ] PSD reopens successfully in a native editor after save.
- [ ] Exactly 24 real content layers exist; no blank, duplicate, or arbitrary silhouette-slice layers.
- [ ] Exactly five correctly named folders exist and all content layers are in the correct folder.
- [ ] All required layer names and back-to-front order match the repository contract.
- [ ] Concealed anatomy is reconstructed at every required overlap.
- [ ] Hand variants share wrist anchors and are mutually exclusive.
- [ ] Exactly 24 PNG exports exist; each is 900×1200 RGBA with identical origin.
- [ ] PNGs contain meaningful non-empty pixels and are not accidental duplicates.
- [ ] Reassembled neutral/pointing composite matches the approved master without holes, seams, halos, or altered identity.
- [ ] Light/dark/checkerboard edge inspection passes.
- [ ] Real PSD and PNG binaries pass repository validators.
- [ ] Eight pivot measurements have independent evidence and reviewer acceptance.
- [ ] Motion tests pass before production rig status is changed.

The machine-readable checklist is `docs/templates/PAK_GURU_AIDAN_PSD_ACCEPTANCE_TRACKER.json`. Every status starts pending; synthetic CI fixtures are not production evidence.

## 8. Current blockers and honest status

- Four Library PSD drafts were structurally inspected; each has one actual layer record. None is a 24-layer production master.
- The Working Master draft also has a one-byte-short layer-and-mask section boundary; preserve it and do not auto-repair the source.
- The available flattened pointing cutout is a review/alignment aid only, not an accepted alpha master or source for automatic 24-way splitting.
- The canonical poster images are available in the repository and were visually inspected at native resolution. Their composite layout does not reveal the hidden anatomy or pixel-accurate part contours.
- The current image-conditioning bridge cannot pass arbitrary Library file IDs or local materialized paths directly into the image-generation reference input. Do not claim that a new image was conditioned on both canonical posters unless that path is actually supported and verified.
- No accepted 24-layer PSD, 24 aligned PNG pack, reconstructed hidden anatomy, production pivots, or runtime manifest exists yet.

## 9. Repository paths and control

- Detailed layer spec: `public/assets/characters/pak-guru-aidan/psd-master-authoring-spec.json`
- Layer worksheet: `public/assets/characters/pak-guru-aidan/authoring-layer-worksheet.json`
- Pose-specific notes: `public/assets/characters/pak-guru-aidan/pointing-pose-layering-brief.json`
- Visual QC contract: `public/assets/characters/pak-guru-aidan/psd-visual-qc-contract.json`
- PSD binary validator: `scripts/validate-aidan-psd-binary.ts`
- PNG pack validator: `scripts/validate-aidan-png-pack.ts`
- Acceptance tracker: `docs/templates/PAK_GURU_AIDAN_PSD_ACCEPTANCE_TRACKER.json`

Keep all development on `ainun/phase-2-integration` and review through the shared PR. Do not merge, deploy, release, or incur paid costs without explicit CEO approval. Preserve unused candidates; cleanup is deferred.
