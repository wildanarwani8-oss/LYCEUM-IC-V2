# Pak Guru Aidan — Alpha QA Result and Parallel Separation Status

Date: 2026-12-01
Branch: `ainun/phase-2-integration`
Source: `public/assets/aistudio/Pak-Guru-Aidan-Pointing-Cutout-Cleaned_9b98c20d.png`
Source blob: `0f9336753b5c0b3938edfd0dd18923c9928d0d6a`

## Verified pixel-level alpha result

GitHub Actions run: [46580274627](https://github.com/wildanarwani8-oss/LYCEUM-IC-V2/actions/runs/46580274627) — success.

- Canvas: 900×1200 = 1,080,000 pixels.
- Alpha = 0: 841,831 pixels (77.9473%).
- Partial alpha (1–254): 103,487 pixels.
- Fully opaque alpha (255): 134,682 pixels.
- Visible alpha bounding box (left, top, right-exclusive, bottom-exclusive): [234, 40, 666, 1160].
- Outer canvas border: 4,196 transparent pixels; 0 nontransparent pixels.

Conclusion: the source has substantial genuine transparency. The checkerboard shown in the image preview is the viewer's transparency visualization, not evidence of a fully opaque checkerboard background. The alpha matte still needs edge-fringe and compositing QC; do not run background removal.

## Parallel track A — transparency

- Read-only PNG decoder/diagnostic added at `scripts/inspect-aidan-alpha.py`.
- CI runs it against the immutable source.
- The source itself was not modified.
- Remaining: edge-fringe inspection, compositing on light/dark backgrounds, connected-component review, and visual sign-off.

## Parallel track B — 24-part separation

- Existing 24-part authoring contract remains the source of naming/grouping requirements.
- This alpha report provides the verified full-canvas alignment and visible silhouette bounds for the next contour/mask pass.
- No production semantic masks or reconstructed hidden anatomy are claimed complete by this checkpoint.
- Do not generate 24 duplicate/crop placeholders or use the whole-character alpha matte as every part mask.
- Next work: trace distinct contours for hair/head/face, pointing hand and arm segments, jacket/vest/shirt/torso, other arm/hand, legs, and footwear; author only after boundaries and occlusion are reviewed.

## Safety and change control

Read-only analysis only. Preserve the source blob and canonical posters. FREE-FIRST / Rp0. No merge to `main`, no deployment, no paid service activation.
