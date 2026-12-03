# Kristoper Asnawi — PSD Authoring Blueprint

**Status:** AUTHORING SPECIFICATION ONLY — not artwork, not a PSD, not runtime exports  
**Checkpoint:** 2026-12-01  
**Branch:** `ainun/kristoper-asset-production`  
**Source:** canonical `Lembar Karakter Kelas Santai.png` (1536×1024; SHA-256 `60db4ee0777f592727d30bbcc377638400a9041854763bb366117cb496f47f2d`)  
**Cost constraint:** Rp0; use existing free/open-source tools.

## 1. Visual authority

Use the canonical sheet as the construction authority. Preserve the orange tiger cub, bold dark stripes, cream muzzle/belly, amber eyes, blue patterned headband, dark navy traditional-style outfit with blue/gold ornament, beaded necklace and round medallion. The hero image is the detail authority for face/costume; turnaround row informs front/side/back silhouette; expression and action rows inform acting targets. The small turnaround figures are not sufficient pixel sources for final high-resolution edges.

Do not use the legacy SVG prototype or Canvas drawing as the production master. They are known visual approximations and do not faithfully reproduce the approved costume/accessories.

## 2. Proposed front-view PSD layer contract (24 leaf layers)

All layer IDs are stable identifiers for the authoring handoff. This list defines intended independent controls; it does not assert that the pixels have been authored.

| # | Layer ID | Visible content / separation requirement |
|---:|---|---|
| 01 | `tail_base` | Complete tail silhouette, including hidden root beneath torso |
| 02 | `tail_stripes` | Tail stripe marks, with clean edges and matching curvature |
| 03 | `leg_rear_left` | Full left rear leg and paw, reconstructed behind clothing |
| 04 | `leg_rear_right` | Full right rear leg and paw, reconstructed behind clothing |
| 05 | `torso_fur_base` | Continuous torso/body silhouette under costume |
| 06 | `belly_cream` | Cream belly/chest fur independent of clothing |
| 07 | `arm_left_base` | Complete left arm beneath sleeve/overlap as applicable |
| 08 | `arm_right_base` | Complete right arm beneath sleeve/overlap as applicable |
| 09 | `paw_left` | Left paw, toes/claws, independent from arm |
| 10 | `paw_right` | Right paw, toes/claws, independent from arm |
| 11 | `outfit_tunic_base` | Navy tunic silhouette, complete behind trim and accessories |
| 12 | `outfit_blue_pattern` | Blue woven/patterned costume panels |
| 13 | `outfit_gold_trim` | Gold piping, embroidery and ornamental accents |
| 14 | `outfit_sash_panels` | Waist/sash panels and lower costume details |
| 15 | `necklace_beads` | Individual bead strand with clean overlaps |
| 16 | `necklace_medallion` | Round medallion, independent from bead strand |
| 17 | `head_base` | Full head/cheek silhouette with hidden fur beneath facial parts |
| 18 | `ears_pair` | Ear forms; split left/right if rig requires independent ear acting |
| 19 | `head_stripes` | Forehead and cheek stripe markings |
| 20 | `headband_iket` | Blue patterned headband and knot/tails |
| 21 | `eyes_pair` | Eye whites, irises and pupils; split per eye for independent gaze/blink |
| 22 | `brows_eyelids` | Brows and eyelids; variants for blink/emotion |
| 23 | `muzzle_nose_whiskers` | Cream muzzle, nose and whiskers |
| 24 | `mouth_shapes` | Neutral/smile/laugh/surprise/angry/speech viseme variants |

**Layer-count note:** 24 is the initial front-view leaf-layer target. Where the PSD needs independent eye/ear/paw control, split the named paired layers into child layers and update the count/manifest transparently; do not merge controls merely to preserve the number 24. Expression variants should be organized in named groups or embedded smart objects, not flattened into the base face.

## 3. Required group order and occlusion

Suggested top-to-bottom PSD group stack:

1. `06_Face_And_Expression` — brows/eyelids, eyes, mouth, muzzle, head stripes
2. `05_Headwear` — headband and knots
3. `04_Necklace_And_Medallion`
4. `03_Arms_And_Paws`
5. `02_Costume` — trim/pattern/sash/tunic
6. `01_Body_And_Tail` — head base, ears, torso, belly, legs, tail

The final stack must be adjusted to match the approved drawing's actual overlap order. Hidden anatomy must extend beneath occluding objects far enough to avoid holes during rotation/gesture. Do not use visible-fragment slicing as a substitute for reconstruction.

## 4. Canvas and export contract

- Confirm final canvas dimensions from the approved high-resolution artwork before authoring; do not infer them from the 1536×1024 reference-sheet canvas.
- Keep every runtime PNG on the same canvas size and origin for its aligned set.
- Export each independently animated part as transparent RGBA PNG; no checkerboard baked into alpha.
- Preserve stable layer IDs, names, visibility, z-order, source provenance and SHA-256 in the runtime manifest.
- Keep CDR/AI companions limited to genuinely vector-native ornaments/pattern geometry when appropriate. They do not replace PSD anatomy or PNG runtime files. Never rename SVG/PDF to claim native CDR/AI.

## 5. Acceptance gates

1. Compare front master at native scale against the approved hero reference.
2. Confirm hidden anatomy and overlap continuity by temporarily rotating/offsetting every movable part.
3. Inspect alpha edges against light and dark backgrounds; reject halos, holes, background pixels, clipping and seams.
4. Confirm expression variants: neutral, joyful grin, wink, surprised-open-mouth, angry-shout, sleepy-content, plus speech visemes.
5. Produce and inspect front, three-quarter, side and back views before declaring full model coverage.
6. Measure pivots from final authored geometry; never estimate from the flattened sheet.
7. Verify PSD opens with editable named layers; verify every PNG's dimensions, RGBA mode, unique non-empty content and hash.
8. Test idle, breathing, blink, talk, gesture, wave, hop, laugh and react at deterministic 24 fps; inspect 16:9 and 9:16 outputs.
9. Record exact tools/versions, validation commands, preview evidence and known limitations.

## 6. Current boundary

This blueprint is a production handoff aid only. It contains no character pixels and is not a deliverable PSD, PNG pack, CDR, AI, rig manifest or QC pass. The approved source is a flattened composite; deliberate redraw and occluded-anatomy reconstruction remain required before production assets can be accepted.
