# Pak Guru Aidan — Provisional Raster Reconstruction Checkpoint (2026-12-01)

## Artifacts saved to Library
1. `/LYCEUM IX/Character References/Pak Guru Aidan - Provisional Raster Master 1800x2400 2026-12-01.png`
   - PNG, 1800×2400, RGBA, transparent background.
   - SHA-256: `b32b1ad5d1697268891e7b8593c6c9528140418833da712b30b9818c7a6aa92e`
2. `/LYCEUM IX/Character References/Pak Guru Aidan - Provisional Runtime Preview 900x1200 2026-12-01.png`
   - PNG, 900×1200, RGBA, transparent background.
   - SHA-256: `8b6bca480ffb1f5a3c836e522f81963989acdce74a88e500c56d795b28091392`

## What was done
- Generated a full-body pointing-pose reconstruction study.
- Segmented the figure from the generated checkerboard preview using a GrabCut foreground mask.
- Placed the cutout on a shared 1800×2400 transparent canvas and produced a 900×1200 aligned preview.
- Verified both files are RGBA and contain both transparent and opaque pixels; recorded hashes and alpha bounds.

## Mandatory limitations
- **Provisional concept reconstruction only.** The generated image is not a pixel-faithful edit of the canonical poster pair.
- The canonical posters remain the visual authority. In this checkpoint the generator was not given both canonical poster image files directly; this output was based on the established written identity/costume specification. Therefore direct side-by-side canonical likeness review remains pending.
- Background segmentation is algorithmic; inspect edges for checkerboard contamination/halos before production acceptance.
- Hidden anatomy has not been reconstructed as separate movable components.
- This is one flattened RGBA raster, not a PSD and not a 24-layer pack.
- No pivots are measured. No rig readiness is claimed.
- The generated source image was RGB with a checkerboard appearance; the exported PNGs have alpha channels, but edge quality requires visual QC.

## Next gates
1. Compare the provisional raster directly against both canonical posters and correct face, hair, glasses, facial hair, costume, watch and pose differences.
2. Manually refine the alpha edge and approve the silhouette.
3. Reconstruct hidden anatomy and author 24 distinct semantic raster layers in the five required groups.
4. Create a true editable PSD, export 24 aligned 900×1200 RGBA PNGs, and run validators.
5. Measure eight pivots only after PSD/PNG visual QC.

## Change control
Working branch: `ainun/phase-2-integration`. Do not merge to `main`. FREE-FIRST. No paid service activation.
