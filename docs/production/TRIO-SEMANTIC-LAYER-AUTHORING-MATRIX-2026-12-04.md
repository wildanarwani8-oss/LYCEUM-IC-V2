# LYCEUM | IX — Trio Semantic Layer Authoring Matrix

Date: 2026-12-04 (Asia/Jakarta)  
Repository: `wildanarwani8-oss/LYCEUM-IC-V2`  
Branch: `ainun/trio-parallel-production-2026-12-04`  
Status: AUTHORING PLAN / NOT ARTWORK OUTPUT

This matrix converts the verified source intake into an actionable per-character layer plan. It is deliberately a specification, not a claim that masks, PSD layers, pivots, or animation assets have already been created.

## Production rules shared by all three characters

- Preserve every source reference unchanged and record its SHA-256.
- Work on a duplicate canvas; keep source/reference layers locked and clearly named.
- Every controllable part must be a real independently editable pixel layer or semantic group, not a renamed copy of the full character.
- Reconstruct occluded anatomy and clothing behind overlaps before separating the foreground part.
- Keep all exported part PNGs at the same canvas dimensions and origin, with transparent pixels elsewhere.
- Never derive pivot coordinates from an approximate crop or a reference-sheet thumbnail. Measure only after final layer art is approved.
- Validate composite parity after reassembling all exported parts. A transparent PNG set is not accepted if the parts do not reproduce the approved character.
- A PSD is accepted only after a genuine native editor opens, saves, closes, and reopens it without flattening or losing layers.

## Track A — Pak Guru Aidan

### Source authority

Two approved poster references are co-equal canonical identity sources:
- `Poster_Karakter_Kelas_Santai_Pak_Guru_Aidan_00ecfac2.png`
- `Poster_Karakter_Kelas_Santai_Pak_Guru_Aidan_1__ba2e47b2.png`

The 900×1200 pointing cutout is a working full-character silhouette only. It is not an independent body-part source.

### Proposed semantic layer map (24 controls)

| ID | Semantic control | Required treatment / hidden reconstruction |
|---|---|---|
| A01 | Hair rear mass | Restore hair behind ears/head where obscured |
| A02 | Head / face base | Preserve canonical face shape and expression |
| A03 | Left ear | Separate only if visible and articulatable |
| A04 | Right ear | Separate only if visible and articulatable |
| A05 | Left eye / lens group | Preserve glasses alignment; split only if approved |
| A06 | Right eye / lens group | Preserve glasses alignment; split only if approved |
| A07 | Brows | Keep expression shape tied to canonical posters |
| A08 | Nose | Independent facial feature, no invented contour |
| A09 | Moustache / beard | Preserve subtle approved facial hair |
| A10 | Mouth / jaw expression | Preserve open/closed mouth state as source supports |
| A11 | Neck | Reconstruct beneath collar |
| A12 | Shirt torso | Restore under jacket and tie/collar overlaps |
| A13 | Jacket torso | Preserve black suit silhouette |
| A14 | Rear jacket / tails | Reconstruct behind arms and torso |
| A15 | Left upper arm | Complete hidden shoulder beneath jacket |
| A16 | Left forearm | Preserve sleeve continuity |
| A17 | Left hand / fingers | Separate only where source resolution supports it |
| A18 | Right upper arm | Complete hidden shoulder beneath jacket |
| A19 | Right forearm | Preserve sleeve continuity |
| A20 | Right hand / fingers | Pointing pose hand must retain gesture |
| A21 | Pelvis / waist | Reconstruct beneath jacket hem |
| A22 | Left leg / shoe | Preserve original stance and shoe contour |
| A23 | Right leg / shoe | Preserve original stance and shoe contour |
| A24 | Accessories / small details | Glasses, buttons, and other visible approved details; split into sublayers if needed |

**Do not split facial features into independently moving controls if the poster resolution cannot support clean edges.** The 24-control count is a target schema to validate against the final artwork, not permission to invent detail.

### Immediate authoring sequence

1. Register both canonical posters to a common comparison canvas and record alignment.
2. Compare the working cutout against both posters; list any silhouette or costume discrepancy.
3. Establish a clean outer contour without erasing hair, jacket, or finger tips.
4. Draw semantic masks only where the source supports the boundary; mark uncertain/occluded regions for manual reconstruction.
5. Rebuild neck, shoulders, torso under jacket, elbows, wrists, waist, and legs behind overlaps.
6. Produce a layered native master, then full-canvas exports and composite parity evidence.

## Track B — Kristoper Asnawi

### Source authority

Candidate A is the only authorized production direction. Candidate B is excluded. Candidate A remains concept-review-only until visual comparison and CEO approval. Preserve the original Candidate A file byte-for-byte.

The existing Candidate A alpha is not a segmentation mask: all 808,011 nonzero pixels are semi-transparent, no pixels are fully opaque, and the nonzero bounding box touches the left edge. Do not use a global alpha threshold to create final body parts.

### Proposed semantic layer map (24 controls)

| ID | Semantic control | Required treatment / hidden reconstruction |
|---|---|---|
| K01 | Rear head / fur silhouette | Clean fringe while retaining fur tips |
| K02 | Face base | Match approved master proportions and markings |
| K03 | Left ear | Reconstruct root beneath head/fur |
| K04 | Right ear | Reconstruct root beneath head/fur |
| K05 | Left eye | Preserve exact approved eye placement |
| K06 | Right eye | Preserve exact approved eye placement |
| K07 | Brows / expression marks | Preserve approved expression language |
| K08 | Nose / muzzle | Maintain muzzle contour and markings |
| K09 | Mouth / jaw | Restore jaw beneath muzzle if required |
| K10 | Neck | Hidden neck beneath clothing/head |
| K11 | Chest / torso core | Reconstruct beneath garment |
| K12 | Garment front | Preserve canonical costume details |
| K13 | Garment rear / back | Restore overlap behind arms and torso |
| K14 | Tail root | Reconstruct beneath torso if present in approved design |
| K15 | Tail main | Preserve silhouette and fur edge |
| K16 | Tail tip | Separate only if the source supports a clean boundary |
| K17 | Left upper arm | Restore shoulder beneath torso/garment |
| K18 | Left forearm / paw | Reconstruct elbow and wrist overlap |
| K19 | Right upper arm | Restore shoulder beneath torso/garment |
| K20 | Right forearm / paw | Reconstruct elbow and wrist overlap |
| K21 | Pelvis / hip | Restore beneath torso and tail |
| K22 | Left thigh / lower leg / foot | Reconstruct hidden hip/knee as needed |
| K23 | Right thigh / lower leg / foot | Reconstruct hidden hip/knee as needed |
| K24 | Small costume / identity details | Split visible details into true sublayers where justified |

**Critical gate:** compare Candidate A against the current approved Master Character Sheet before locking markings, costume, body proportions, tail design, and face. Candidate A's current alpha fringe requires careful edge cleanup; preserve fur tips and do not erase soft edges indiscriminately.

### Immediate authoring sequence

1. Align Candidate A and approved master hero reference for a feature-by-feature discrepancy list.
2. Decide which differences are cleanup defects versus actual design differences; do not silently redesign.
3. Build a clean contour using local edge evidence and manual paint/refine work, not global alpha thresholding.
4. Establish overlap order: head/fur, torso/garment, arms/paws, tail root/tail, pelvis/legs.
5. Reconstruct hidden tail root, shoulders, elbows, torso under arms, pelvis, thighs, and neck.
6. Validate the revised full-body composite with CEO before producing final exports.

## Track C — Asep Sekelekton

### Source authority

The current main-branch character manifest identifies the approved Phase 1 poster and Master Character Sheet as identity sources. The Master Character Sheet is the primary accessible reference; the trio sheet is secondary pose/expression support. A previously recorded isolated-source hash conflicts with the current manifest and remains unresolved.

The accessible reference crops are review crops from composite sheets. They are not original isolated full-resolution production artwork.

### Proposed semantic layer map (20 controls)

| ID | Semantic control | Required treatment / hidden reconstruction |
|---|---|---|
| S01 | Skull rear / cranium | Preserve ivory living-skeleton silhouette |
| S02 | Left eye socket / brow ridge | Preserve dark socket and approved shape |
| S03 | Right eye socket / brow ridge | Preserve dark socket and approved shape |
| S04 | Nose cavity / mid-face | Preserve skull anatomy; no human nose substitution |
| S05 | Upper jaw / teeth | Maintain skull proportions and visible teeth |
| S06 | Lower jaw / teeth | Separate jaw only if expression animation requires it |
| S07 | Neck vertebrae | Reconstruct beneath shirt collar |
| S08 | Shoulder / clavicle structure | Restore under tuxedo jacket |
| S09 | Rib cage / torso bones | Keep hidden anatomy consistent beneath shirt |
| S10 | Spine / rear torso | Reconstruct only where articulation needs it |
| S11 | Left upper arm bones | Rebuild beneath sleeve |
| S12 | Left forearm / hand bones | Preserve skeletal hand proportions |
| S13 | Right upper arm bones | Rebuild beneath sleeve |
| S14 | Right forearm / hand bones | Preserve skeletal hand proportions |
| S15 | Pelvis / hip bones | Reconstruct beneath waistcoat and trousers |
| S16 | Left leg bones | Complete knee, shin, ankle and foot |
| S17 | Right leg bones | Complete knee, shin, ankle and foot |
| S18 | White shirt / collar | Preserve approved white shirt |
| S19 | Black tuxedo / lapels / bow tie | Preserve black tuxedo and bow tie as separate garment controls |
| S20 | Trousers / shoes / details | Preserve full lower-body silhouette and shoe details |

**Identity lock:** ivory living skeleton, expressive skull/jaw/teeth, dark eye sockets, black tuxedo, white shirt, black bow tie. No Baduy styling.

### Immediate authoring sequence

1. Resolve the canonical Phase 1 poster and Master Character Sheet file/hash against the current manifest.
2. Obtain or recover the isolated high-resolution full-body source if it exists in the approved source set.
3. Use the composite sheet only to map pose and expression references, not as a substitute for high-resolution isolated anatomy.
4. Reconstruct the complete skull, jaw, neck, rib cage, pelvis, limbs, and feet behind tuxedo overlaps.
5. Reject any cutout that truncates lower legs or shoes.
6. CEO visual review is required before final art lock.

## Shared release gate — no exceptions

- [ ] Source file and provenance hash recorded.
- [ ] Visual discrepancy list closed by CEO or explicitly accepted.
- [ ] Native editable PSD with semantic layers/groups.
- [ ] Occluded anatomy and overlap reconstruction completed.
- [ ] Full-canvas transparent RGBA PNG per independent control.
- [ ] Composite parity verified against the PSD master.
- [ ] Manifest includes IDs, names, dimensions, alpha, hashes, and source mapping.
- [ ] Pivots measured from final artwork in two independent passes.
- [ ] 24 fps stress tests passed on light, dark, and checkerboard backgrounds.
- [ ] Native editor open-save-close-reopen test passed.
- [ ] CEO visual approval recorded.

## Tooling decision

The currently inspected workspace has Inkscape and LibreOffice, but no GIMP/Krita executable and no PSD authoring Python package. Neither Inkscape nor LibreOffice establishes a verified native PSD authoring round-trip. Do not fabricate a PSD by renaming a flattened file or by generating placeholder layer metadata.

Until a free native editor capable of preserving real PSD layers is available, prepare source-aligned reconstruction plans and non-destructive reference documents only. No paid software or service may be activated without explicit CEO approval.
