# Kristoper Asnawi — Character PSD Migration Brief

**Date:** 2026-12-01  
**Status:** preparation brief only — no production PSD or PNG pack claimed  
**Source baseline:** `public/assets/characters/kristoper-asnawi/kristoper-asnawi-front.svg`  
**Source Git blob:** `3328` bytes; inspect current branch blob SHA before any migration.

## 1. Locked identity and staging

Preserve Kristoper Asnawi as the orange Siberian tiger cub with clearly visible dark tiger stripes, expressive cub face, Baduy-inspired headband/iket, and bead/necklace accents. Keep the current orange, cream, dark-outline and warm accessory palette unless the CEO approves a change.

Kristoper's intended role is a shoulder companion to Pak Guru Aidan. That staging relationship belongs to the scene/layout rig; do not distort the cub's anatomy to force a shoulder pose into the neutral character master.

## 2. Existing source inspection

The current 600×700 SVG has eight top-level groups:
- `tail`
- `body`
- `hind-paws`
- `head`
- `stripes`
- `face`
- `headband`
- `beads`

This is a useful visual prototype and grouping reference, not a production PSD layer specification. Several groups contain multiple semantic features, and some features are combined into one path. The current source does not provide an independently articulated forelimb/forepaw set. Do not invent missing anatomy or claim a complete rig from these eight groups.

## 3. Proposed editable PSD structure

The final layer count is intentionally **not fixed yet**. Determine it only after the approved source artwork and articulation requirements are reviewed. Candidate semantic groups/layers:

1. **Tail**
   - tail-root / tail-base / tail-mid / tail-tip only if independently articulated and reconstructed with valid overlaps;
   - tail stripes as separate aligned overlay layers where required.
2. **Body**
   - torso/body base;
   - chest/belly cream marking;
   - left/right forelimb and forepaw only after the CEO-approved anatomy reference resolves the missing source geometry;
   - left/right hind leg/paw with toe details.
3. **Head**
   - head base, left/right ears, muzzle/cheeks;
   - face base, left/right eyes, pupils/highlights, nose, mouth/jaw, whiskers;
   - stripe overlays separated by anatomical region where they need to move with head/body parts.
4. **Baduy-inspired accessories**
   - headband/iket base and woven/bead ornament elements;
   - necklace cord and individual bead/pendant elements where articulation requires them.

Use named folders, semantic parts, consistent anatomical left/right labels, and a shared full-canvas origin. Avoid arbitrary slicing, duplicate whole-character layers, blank filler layers, or independently cropped PNGs.

## 4. Hidden anatomy and articulation requirements

- Reconstruct tail root beneath the body if the tail is to swing.
- Reconstruct shoulder/forelimb anatomy only from an approved reference or explicit CEO direction; current SVG does not settle this.
- Keep belly marking and stripe overlays registered to the correct underlying body/head region.
- Ensure headband and bead/necklace pieces do not detach during head/body movement.
- Define pivots only after the final layered artwork exists; measure them from pixel evidence, never from guessed SVG coordinates.
- Test neutral, blink, talk, head tilt, tail sway, cub reaction, and shoulder-companion placement. Scene placement must not be mistaken for anatomy deformation.

## 5. Output contract

- Editable native PSD master with genuine semantic artwork layers.
- Transparent RGBA PNG exports, all sharing the same canvas size and origin.
- CDR only where there are genuinely vector-native accessory/logo elements that require an editable vector companion; do not auto-trace raster artwork merely to create a CDR.
- Source provenance, dimensions, color mode, per-file SHA-256, layer inventory, composite parity, alpha-edge and visual QC evidence.
- A runtime manifest only after artwork, exports, pivots and tests pass.

## 6. Acceptance checklist

- [ ] CEO-approved visual source/reference hierarchy recorded.
- [ ] Tiger-cub identity, stripes, iket and beads preserved.
- [ ] Missing forelimb geometry resolved from approved source; no invented anatomy.
- [ ] Editable PSD opens, saves, closes and reopens.
- [ ] Every layer contains meaningful non-empty artwork.
- [ ] Occluded anatomy reconstructed and overlap tests pass.
- [ ] Transparent PNG exports share canvas/origin and reconstruct the master.
- [ ] Pivots independently measured with evidence.
- [ ] Animation and shoulder-companion scene tests pass.
- [ ] Hashes, provenance, visual QC and reviewer sign-off recorded.

## 7. Change control

Keep the existing SVG unchanged as a legacy prototype. Do not delete, overwrite, promote, or replace it without CEO approval. Work on a dedicated development branch. FREE-FIRST / Rp0. No merge to `main`, paid service, deployment, or release without explicit approval.

**Current result:** prototype structure inspected; migration plan prepared; production PSD, PNG exports, pivots and acceptance QC remain NOT DONE / NOT VERIFIED.
