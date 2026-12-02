# Pak Guru Aidan — Likeness Revision Checkpoint (2026-12-01)

## New Library artifacts
1. `/LYCEUM IX/Character References/Pak Guru Aidan - Likeness Revision Provisional Master 1800x2400 2026-12-01.png`
   - 1800×2400 PNG RGBA, alpha bbox (524,14,1325,2367)
   - SHA-256: `7d92f87a69084990169015cf8e75fb77593badba77d0accf43f0a07b2f0fb5c9`
2. `/LYCEUM IX/Character References/Pak Guru Aidan - Likeness Revision Provisional Preview 900x1200 2026-12-01.png`
   - 900×1200 PNG RGBA, alpha bbox (262,7,662,1184)
   - SHA-256: `3e31aa8888be1a6e7e701f5dce9522bd99e8e77ed45ca45542a3723584235663`

## Source and method
- Re-inspected the two canonical poster files from the user's Library: the forward-pointing hero poster and the separate arms-crossed/turnaround poster. Their previously recorded canonical hashes remain the authoritative identifiers.
- Generated a new full-body pointing-pose concept revision, then used GrabCut foreground segmentation and light alpha smoothing to remove the generated checkerboard-style background.
- Composited on a shared 1800×2400 transparent canvas and downsampled to 900×1200 with the same origin and 2× scale.

## Critical provenance / likeness limitation
The generation pass was not supplied the two poster image files as direct image inputs. The new drawing is therefore a prompt-guided provisional concept revision, not a true image-conditioned canonical correction. It should not be called a confirmed likeness match. It broadly follows the required hair, glasses, facial hair, black suit/vest, open-collar shirt, watch and pointing pose; visual identity still needs owner/artist QC against the canonical posters.

## Alpha QC
- Both exports are RGBA with 256 distinct alpha values and non-empty transparent/opaque regions.
- The extracted figure is isolated on a transparent canvas, but fine white/bright fringe and possible checkerboard contamination are visible around portions of the silhouette. Alpha matte is **not production accepted** and requires manual edge cleanup.
- The 900×1200 preview is aligned to the same full-canvas origin as the 1800×2400 master.

## Not completed
- No separate hidden-anatomy pieces were reconstructed.
- No 24 semantic artwork layers / five PSD groups were authored.
- No genuine production PSD exists from this pass.
- No 24 aligned transparent PNG parts were exported.
- No pivots were measured; no rig-readiness is claimed.

## Next production gate
1. Perform direct image-conditioned likeness correction using both canonical posters as inputs.
2. Refine alpha edge at native resolution and remove halos.
3. Reconstruct occluded anatomy as independent movable raster components.
4. Build a real editable 24-layer PSD with the five required groups.
5. Export aligned full-canvas PNGs and run the validator; measure pivots only after acceptance.

## Change control
Branch: `ainun/phase-2-integration`. FREE-FIRST. No paid service activation. Do not merge to `main`.
