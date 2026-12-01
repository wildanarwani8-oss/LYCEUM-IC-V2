# Asep Sekelekton — Character PSD Migration Brief

**Date:** 2026-12-01  
**Status:** preparation brief only — no production PSD or PNG pack claimed  
**Source baseline:** `public/assets/characters/asep-sekelekton/asep-sekelekton-front.svg`  
**Existing production checkpoint:** `docs/ASEP-SEKELEKTON-PRODUCTION-CHECKPOINT-2026-12-01.md`

## 1. Locked identity

Preserve Asep as a living ivory skeleton in a dark navy/black tuxedo, white shirt front, and red bow tie. Keep the skull, eye sockets, teeth/jaw, visible ribcage and bone anatomy legible. Preserve the existing palette and tuxedo identity. Do not redesign him into a generic skeleton or alter the bow tie/costume without approval.

## 2. Existing source inspection

The current 600×900 SVG has seven unique top-level groups:
- `legs`
- `arms`
- `ribcage`
- `tuxedo`
- `skull`
- `jaw`
- `bowtie`

The XML and prototype group contract have been checked previously. The groups are too broad for production articulation: both arms are combined, both legs are combined, the ribcage/tuxedo overlap is not independently reconstructed, and skull/jaw/tooth features need separate expression control. Existing code-defined pivots are prototype coordinates, not accepted measured pivots.

## 3. Proposed editable PSD structure

Final layer count and canvas must be approved after source/artwork review. Proposed semantic groups:

1. **Feet and lower limbs**
   - left/right shoes or feet;
   - left/right lower legs;
   - left/right upper legs;
   - pelvis/hip foundation.
2. **Torso and skeleton**
   - neck;
   - ribcage base and individual rib/vertebra details only where they need separate movement;
   - spine/pelvis where visible and needed for articulation.
3. **Arms and hands**
   - left/right upper arms;
   - left/right forearms;
   - left/right hands/finger bones;
   - reconstruct hidden bone segments under tuxedo sleeves.
4. **Tuxedo and shirt**
   - jacket back;
   - left/right jacket fronts and lapels;
   - shirt front;
   - sleeve/cuff components;
   - bow tie as its own visible accessory layer.
5. **Skull and expression**
   - cranium/skull base;
   - left/right eye socket overlays if needed;
   - upper teeth and lower teeth/jaw;
   - lower jaw hinge;
   - expression details only where supported by approved reference art.

This is a proposed semantic map, not an approved exact layer count. Avoid splitting decorative pixels without a movement/QC purpose.

## 4. Occlusion and articulation requirements

- Reconstruct neck beneath skull and shirt collar.
- Preserve ribcage continuity behind jacket fronts and sleeves.
- Reconstruct upper/lower arm bones beneath sleeves and at elbows; separate left/right limbs.
- Reconstruct upper/lower legs and feet beneath jacket/hem overlaps.
- Keep the bow tie attached to the shirt/collar through torso/head movement.
- Give the jaw a real hinge and sufficient hidden overlap for open/close expression; do not merely scale the existing jaw group.
- Measure pivots from final PSD/export artwork. Existing renderer constants must not be reused as accepted measurements.
- Test neutral, jaw open/close, head tilt, torso bob, arm wave, elbow bend, walk cycle, and tuxedo seam integrity.

## 5. Output contract

- Editable native PSD master with genuine semantic layers.
- Aligned transparent RGBA PNG exports, sharing one canvas and origin.
- AI/CDR companions only where there is genuinely vector-native artwork that needs editable vector source; do not auto-trace the raster anatomy.
- Source provenance, dimensions, color mode, per-file hashes, layer inventory, composite parity, alpha-edge and visual QC evidence.
- Production runtime manifest only after real assets and measured pivots pass acceptance.

## 6. Acceptance checklist

- [ ] CEO-approved source/reference hierarchy recorded.
- [ ] Skeleton, skull/jaw, tuxedo and bow tie identity preserved.
- [ ] Left/right upper/lower limbs are independently editable.
- [ ] Hidden anatomy reconstructed under clothing and at joints.
- [ ] Editable PSD opens, saves, closes and reopens.
- [ ] Every layer has meaningful non-empty artwork.
- [ ] PNG exports share canvas/origin and reconstruct the PSD composite.
- [ ] Jaw and limb pivots independently measured with evidence.
- [ ] Rendered motion tests show no gaps, clipping, seams or detachment.
- [ ] Hashes, provenance, visual QC and reviewer sign-off recorded.

## 7. Change control

Keep the current SVG unchanged as a legacy prototype. The existing Asep checkpoint remains authoritative for its prototype-level status. Do not claim production acceptance from SVG parsing, group count, deterministic pose tests, or CI fixtures alone. FREE-FIRST / Rp0. No merge to `main`, paid service, deployment, release, or destructive cleanup without explicit CEO approval.

**Current result:** source structure and articulation gaps documented; migration plan prepared; native PSD, aligned PNG exports, measured production pivots and human visual/motion acceptance remain NOT DONE / NOT VERIFIED.
