# Pak Guru Aidan — Source-Aware Alpha Edge Remediation Protocol

**Date:** 2026-12-01  
**Status:** Engineering protocol; not an approval to modify either existing candidate.  
**Applies to:** New, versioned raster derivatives only.

## 1. Current disposition

The two provisional 1800×2400 RGBA candidates remain immutable review inputs. Both have visible pale fringe on portions of the silhouette when composited over dark backgrounds. Neither is accepted as a production alpha master.

This protocol defines a safe remediation path. It does not claim that the source matte is known, that either candidate has already been corrected, or that a corrected derivative exists.

## 2. Required source provenance

Before pixel editing begins, record:

- exact input filename, dimensions, channel mode, bit depth and embedded ICC profile;
- SHA-256 of the untouched input;
- the actual originating artwork or matte, if available;
- whether alpha is straight/unassociated or premultiplied/associated;
- the known matte colour and colour space, if and only if the source matte is documented;
- editor/tool name and exact version, processing parameters, and output filename.

If the original unmatted artwork or documented matte cannot be established, classify the source as **unknown-matte**. Do not assume that near-white RGB values prove a white matte.

## 3. Non-destructive remediation rules

1. Never overwrite either existing provisional candidate. Create a new versioned derivative.
2. Work in a duplicate and retain the original RGB and alpha channels for comparison.
3. Do not delete white pixels, apply a global colour key, erode the alpha channel globally, or hard-threshold antialiasing.
4. Do not blur, feather, contract, or expand the entire silhouette as a shortcut.
5. Preserve fine hair, glasses edges, moustache/beard detail, fingertips, watch, shirt collar, jacket seams and shoe contours.
6. Keep the delivered alpha convention explicit. Runtime PNGs must use straight/unassociated alpha unless the consuming pipeline explicitly documents otherwise.
7. Any correction must be reviewed on the full figure and on enlarged crops; a numerical score cannot overrule visible anatomy or contour damage.

## 4. Source-aware colour decontamination

### 4.1 Known matte only

For a pixel known to have been composited against a documented matte colour, the compositing relation is:

C = aF + (1-a)B

where C is the observed pixel, F the foreground colour to recover, B the known matte colour, and a the retained alpha.

If recovery is attempted, perform the calculation in a documented linear-light colour space, not directly on gamma-encoded sRGB values. The estimate is ill-conditioned as alpha approaches zero; low-alpha pixels must use a documented edge-aware reconstruction or remain flagged for manual review. Record any clipping or gamut limitation.

### 4.2 Unknown matte

If the matte is unknown, do not apply the inverse equation with a guessed background. Use the original artwork/source to rebuild the edge, or mark the affected region for manual reconstruction. If neither is available, keep the candidate uncorrected and unapproved.

### 4.3 Alpha integrity

Do not alter alpha merely to hide a colour fringe. First determine whether the defect is RGB contamination, an incorrect alpha matte, premultiplication mismatch, or a genuine pale outline in the artwork. Fix only the diagnosed cause.

## 5. Mandatory visual review matrix

Composite each new derivative over all of the following, at native dimensions:

| Background | Example | Purpose |
|---|---|---|
| Near-white | RGB 245,245,245 | Detect dark contamination and clipped edges |
| Dark slate | RGB 28,32,40 | Reveal pale matte fringe |
| Mid-grey | RGB 180,180,180 | Reveal contrast-dependent edge defects |
| Checkerboard | Standard transparency checkerboard | Inspect alpha continuity and accidental opaque regions |

Inspect the complete figure at fit-to-canvas and 100% zoom. Inspect the following regions at 100% and 200%:

- hair perimeter and side-combed strands;
- glasses, ears, face hair and jaw;
- pointing finger, palm, wrist and sleeve overlap;
- opposite hand and watch;
- shoulder and jacket silhouette;
- shirt collar and vest boundaries;
- trouser edges, ankles and shoes.

Review both the original and derivative side by side. Reject any derivative that removes legitimate highlights, thins or breaks contours, creates dark/bright halos, introduces holes, or changes the canonical pose/identity.

## 6. Evidence package

Every candidate derivative must have a companion report containing:

- input and output SHA-256 hashes;
- dimensions, mode, bit depth, alpha bounds and ICC profile;
- matte provenance and alpha convention;
- exact software/version and processing parameters;
- before/after composites for all four backgrounds;
- enlarged crop evidence for every region in section 5;
- a list of manually repaired regions and any unresolved defects;
- reviewer, review timestamp and explicit disposition.

Keep the input and output files together. Do not promote a derivative based only on partial-alpha or near-white pixel counts.

## 7. Acceptance gates

A derivative remains **NOT ACCEPTED** until all are true:

1. Source provenance and matte assumptions are documented.
2. No existing candidate was overwritten.
3. Full-figure and crop review passes on all four backgrounds.
4. No visible fringe, halo, holes, stray opaque pixels, clipped contours or lost fine detail remain.
5. Identity and pointing-pose geometry remain consistent with the approved canonical references.
6. Before/after hashes and evidence are recorded.
7. CEO explicitly approves the selected master.

Only after acceptance may the selected raster be used as a visual source for manual hidden-anatomy reconstruction and the native PSD authoring stage. This protocol does not authorize automatic 24-way segmentation.

## 8. Hard boundaries

- FREE-FIRST; no paid service or API activation.
- No SVG artwork substitute.
- No automatic white-pixel deletion or unverified matte assumptions.
- No edits to the two existing candidates.
- No fake PSD layers, no rectangular slicing, and no promotion of synthetic fixtures as production evidence.
- No merge to main, deployment, release or cleanup under this task.
