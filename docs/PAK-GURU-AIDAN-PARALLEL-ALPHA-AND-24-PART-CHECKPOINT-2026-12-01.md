# Pak Guru Aidan — Parallel Alpha QA & 24-Part Separation Checkpoint

Date: 2026-12-01 (Asia/Jakarta)
Repository: `wildanarwani8-oss/LYCEUM-IC-V2`
Branch: `ainun/phase-2-integration`

## Source inspected

- Path: `public/assets/aistudio/Pak-Guru-Aidan-Pointing-Cutout-Cleaned_9b98c20d.png`
- Git blob: `0f9336753b5c0b3938edfd0dd18923c9928d0d6a`
- PNG header: 900×1200, 8-bit RGBA (color type 6).
- The image was fetched as binary Base64 and visually opened from the repository. It shows the full pointing pose and a checkerboard-looking surround.

## Track A — Alpha/transparency QA

- Confirmed the PNG has an RGBA-capable format; this alone does **not** prove that transparent pixels exist or that the checkerboard is not baked into RGB.
- Pixel-level alpha histogram, alpha bounds, edge fringe, checkerboard-in-RGB detection, and compositing over light/dark backgrounds remain to be measured by decoding the PNG pixels.
- Do not run a global background-removal operation or overwrite this source.
- Required evidence: alpha zero/nonzero counts, alpha bounding box, RGB samples in the outer field, edge contact sheets over white/grey/black/checkerboard, and a human visual review.

## Track B — 24-part separation

- Use the pointing pose only for the current rig pass; keep the arms-crossed pose as a separate reference.
- Follow the existing 24-layer contract and five named groups in `docs/PAK-GURU-AIDAN-PSD-PRODUCTION-HANDOFF.md`.
- Separate meaningful parts only after pixel contours are measured. Preserve full-canvas registration and 900×1200 export origin.
- Reconstruct hidden anatomy only where needed for articulation, mark reconstructed regions, and do not fabricate unsupported fingers, joints, or clothing details.
- Hand variants remain mutually exclusive as specified in the hand-visibility contract.
- Do not create crop-only placeholders, duplicate full-character layers, pivots, or a runtime manifest at this stage.

## Parallel execution gates

1. Decode and report alpha statistics while preparing contour/mask annotations from the same immutable source.
2. Review both outputs together: no mask is accepted until its boundary is checked against the alpha QA.
3. Author independent raster parts and hidden continuations only after those checks.
4. Build the editable PSD with exactly 24 genuine content layers in five groups; reopen it and validate its binary structure.
5. Export the aligned 24-file RGBA pack and composite it for comparison against the approved pose.

## Current honest status

- Source retrieval and visual inspection: complete.
- PNG header/format check: complete (900×1200, 8-bit RGBA).
- Actual alpha-channel pixel statistics: pending.
- Clean alpha matte: not yet accepted.
- Production part masks: not yet authored/accepted.
- Reconstructed hidden anatomy: not yet accepted.
- 24-layer PSD and 24-file export pack: not available/verified.

## Change control

Original source and canonical posters remain immutable. Work stays on this development branch. FREE-FIRST; no paid activation, merge to `main`, or deployment.
