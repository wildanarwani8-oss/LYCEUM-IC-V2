# Asep Sekelekton — Dual Pivot Measurement Register
Date: 2026-12-01
Status: PREPARATION ONLY — no production pivot is approved.

## Measurement protocol
For every pivot, record two independent measurements from the same canonical, full-resolution artwork:
- Pass A: operator measures the anatomical joint center from the rendered reference at 100% scale.
- Pass B: a second independent pass measures the same landmark without viewing Pass A's coordinate.
- Agreement gate: Euclidean distance between A and B must be <= 1.0 SVG unit (the current 600 × 900 viewBox unit).
- If agreement exceeds 1.0, re-inspect the landmark; do not average and silently approve.
- Record source image hash, zoom, tool, operator, and date with each pass.
- The coordinates below are geometry-derived candidate anchors from the draft SVG only. They are not Pass A or Pass B results.

## Candidate anchors from current draft geometry
| Joint / pivot | Candidate x | Candidate y | Draft geometry cue | Pass A | Pass B | Delta | Gate |
|---|---:|---:|---|---|---|---|---|
| Character-left shoulder | 190 | 330 | upper-arm bone origin | pending | pending | pending | HOLD |
| Character-right shoulder | 410 | 330 | upper-arm bone origin | pending | pending | pending | HOLD |
| Character-left elbow | 145 | 405 | upper/forearm meeting + joint marker | pending | pending | pending | HOLD |
| Character-right elbow | 455 | 405 | upper/forearm meeting + joint marker | pending | pending | pending | HOLD |
| Character-left wrist | 83 | 570 | forearm endpoint / palm origin | pending | pending | pending | HOLD |
| Character-right wrist | 517 | 570 | forearm endpoint / palm origin | pending | pending | pending | HOLD |
| Character-left hip | 245 | 625 | left upper-leg origin | pending | pending | pending | HOLD |
| Character-right hip | 355 | 625 | right upper-leg origin | pending | pending | pending | HOLD |
| Character-left knee | 232 | 710 | upper/lower-leg meeting + joint marker | pending | pending | pending | HOLD |
| Character-right knee | 368 | 710 | upper/lower-leg meeting + joint marker | pending | pending | pending | HOLD |
| Character-left ankle | 225 | 790 | lower-leg / foot transition | pending | pending | pending | HOLD |
| Character-right ankle | 375 | 790 | lower-leg / foot transition | pending | pending | pending | HOLD |
| Jaw hinge pair | 235 / 365 | 280 | bilateral mandible hinge markers | pending | pending | pending | HOLD |
| Neck pivot | 300 | 330 | neck / torso centerline | pending | pending | pending | HOLD |

## Data attribute audit — correction required before rig motion
Some existing `data-pivot` attributes are intentionally provisional and do not coincide with the candidate geometry anchors above (notably upper-leg and upper-arm origins). Do not consume those attributes as runtime pivot truth. Update them only after both measurement passes and visual review.

## Evidence checklist
- [ ] Canonical reference source and immutable hash recorded
- [ ] Pass A measurements recorded with evidence
- [ ] Pass B measurements recorded independently
- [ ] <= 1.0 unit agreement confirmed for every pivot
- [ ] Pivot overlay inspected at 100% and at joint extremes
- [ ] Occlusion and seam coverage checked after rotation
- [ ] Runtime manifest updated only after all preceding checks pass

MASTER handoff remains HOLD until this register and all other production gates are complete.


## Preliminary coordinate discrepancy audit — 2026-12-01
This is a comparison of draft metadata against visible path-origin cues, not the required independent visual Pass A / Pass B. It is recorded to prevent provisional metadata from being mistaken for approved pivots.

| Landmark | `data-pivot` metadata | Visible geometry cue | Delta (SVG units) | Disposition |
|---|---:|---:|---:|---|
| Character-left shoulder / upper arm | 190,350 | upper-arm bone begins 190,330 | 20.0 | HOLD — mismatch |
| Character-right shoulder / upper arm | 410,350 | upper-arm bone begins 410,330 | 20.0 | HOLD — mismatch |
| Character-left upper-leg / hip | 300,635 | upper-leg bone begins 245,625 | 55.9 | HOLD — major mismatch |
| Character-right upper-leg / hip | 355,635 | upper-leg bone begins 355,625 | 10.0 | HOLD — mismatch |
| Character-left upper sleeve | 190,350 | sleeve silhouette begins at 190,330 | 20.0 | HOLD — mismatch |
| Character-right upper sleeve | 410,350 | sleeve silhouette begins at 410,330 | 20.0 | HOLD — mismatch |
| Lower jaw hinge midpoint | 300,282 | midpoint of hinge markers (235,280) and (365,280) = 300,280 | 2.0 | HOLD — mismatch |

These deltas are reproducible coordinate comparisons from the checked-in vector source. They are not independent measurements from a canonical rendered reference, and must not be used to approve pivots. The upper-leg left metadata mismatch is particularly significant. Leave all runtime pivot values unapproved until independent reference-based measurements are captured.
