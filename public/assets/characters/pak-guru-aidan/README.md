# Pak Guru Aidan — Character Asset Pack

Status: **Stage 2 / V1 selected by CEO — rig blueprint in progress**

The V1 front-view artwork is the selected visual foundation. Preserve its face, hair, glasses, costume, silhouette and 2D vector treatment. Do not replace it with the V2 likeness refinement or redraw the identity without explicit CEO approval.

## Canonical identity
- Short black hair, neatly combed to the side
- Dark rectangular glasses
- Thin moustache and light beard
- Gentle, approachable smile
- Black suit, black buttoned vest, white open-collar shirt
- Hybrid 2D vector cartoon: bold dark outline, bright solid fills, restrained soft gradients

## Files
- `pak-guru-aidan-front.svg` — transparent 900×1200 front-view layered vector master (V1)
- `manifest.json` — stable layer IDs, pivots, anchors and review status
- `rig-spec.json` — draft hierarchy, pivots, render stack, motion presets and animation gates

## Layer contract
Named top-level groups are the stable source IDs. The current master is a grouped vector source, not yet a production-ready independent-part rig. In particular, the paired hands and some limb elements must be split into independently transformable left/right assets before runtime rigging.

## Rigging sequence
1. Preserve and freeze the V1 visual master.
2. Split paired limbs/hands and verify pivots against the rendered artwork.
3. Validate back-to-front render ordering in the target renderer.
4. Create eye/eyelid and mouth/viseme assets without altering the base likeness.
5. Export transparent per-layer assets and preview sheets.
6. Test idle, talking, explanation and welcome poses before Studio integration.

## Review gates
- CEO approval of the V1 visual identity remains the design gate.
- Rig blueprint and pivots require visual validation; values are initial estimates.
- Viseme artwork and Indonesian voice-to-viseme mapping are not implemented yet.
- No production Studio integration until animation QC and CEO approval.

## Important
Do not silently replace the approved portrait in the Studio. Do not merge this branch into `main` without explicit CEO approval.
