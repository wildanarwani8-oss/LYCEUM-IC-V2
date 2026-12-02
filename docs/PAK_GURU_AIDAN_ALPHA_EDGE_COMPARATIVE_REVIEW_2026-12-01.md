# Pak Guru Aidan — Alpha Edge Comparative Review

**Date:** 2026-12-01  
**Status:** Review finding; neither raster master is accepted as final alpha artwork.

## Visual inspection performed

Both provisional 1800×2400 RGBA master candidates were composited at native dimensions over:
- near-white (RGB 245,245,245),
- dark slate (RGB 28,32,40),
- mid-grey (RGB 180,180,180).

The complete figure and enlarged crops around the pointing hand/forearm, shoulder/jacket silhouette, wrist/watch, lower legs and shoes were inspected. The candidates preserve the same pointing-pose composition and full-body silhouette. The comparison does not establish identity approval against the canonical poster pair; that remains a separate review.

## Findings

1. **Both candidates show a light fringe at portions of the outer silhouette on dark backgrounds.** It is most apparent as pale/bright edge pixels along the hair, shoulder/jacket contour, sleeve and lower-body outline. This is a visual rejection for final alpha-matte acceptance until corrected and rechecked.
2. The first provisional master contains 42,741 partially transparent pixels, of which 2,681 also have all RGB channels above 235.
3. The likeness-revision master contains 55,176 partially transparent pixels, of which 13,838 also have all RGB channels above 235.
4. These counts are screening statistics only. A bright semi-transparent pixel may be legitimate antialiasing or artwork highlight; the counts alone do not measure halo severity. The dark-background visual inspection confirms a visible fringe in both candidates, so the issue is not being inferred from counts alone.
5. The likeness-revision master has a larger near-white/partial-alpha population than the first candidate. It must not be presumed cleaner simply because its filename says likeness revision.
6. Both candidates have non-empty alpha and valid full-body bounds. This is a useful starting point, not proof of clean premultiplication/unmatting or production alpha quality.
7. No automatic edge decontamination has been applied. No source candidate has been overwritten.

## Candidate disposition

| Candidate | Binary / alpha structure | Dark-background edge review | Decision |
|---|---|---|---|
| Provisional Raster Master 1800×2400 | Valid RGBA, non-empty alpha | Visible pale fringe in portions of silhouette | Keep as candidate; not accepted |
| Likeness Revision Provisional Master 1800×2400 | Valid RGBA, non-empty alpha | Visible pale fringe in portions of silhouette; larger near-white partial-alpha count | Keep separately; not accepted |

## Required correction and acceptance sequence

1. Return to the best available un-matted artwork/source and perform edge decontamination on a new version.
2. Preserve original RGB edge colour where it is legitimate artwork; do not apply a global white-pixel deletion or hard threshold.
3. Inspect hair strands, glasses, fingers, shirt collar, watch, jacket silhouette, trouser seams and shoe edges at 100% and 200%.
4. Re-composite each revised candidate on light, dark and mid-grey backgrounds.
5. Record before/after hashes and exact software/version used.
6. Obtain owner approval of the selected raster master against both canonical poster references.
7. Only then proceed to manually reconstructed hidden anatomy and the native 24-layer PSD.

## Hard boundaries

- Do not turn either flattened raster into 24 fake layers by rectangular slicing or automated segmentation.
- Do not borrow arm geometry from the arms-crossed poster.
- Do not use SVG as final artwork.
- Do not label either candidate production-ready.
- Keep both source candidates and all drafts. No cleanup, overwrite, merge, deployment or paid tooling.
