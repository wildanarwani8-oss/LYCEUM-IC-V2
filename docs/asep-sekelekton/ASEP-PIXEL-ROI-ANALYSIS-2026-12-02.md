# ASEP SEKELEKTON — Pixel ROI Analysis
Date: 2026-12-02
Branch: ainun/phase-2-integration
Status: ROI ANALYSIS PASS / TRANSPARENT EXTRACTION HOLD / MASTER HOLD

## Checkpoint and source verification
The requested resume anchor was `01dfb8b2d227c250c8513e127e954c6c352c01aa`. On continuation, the branch had advanced independently to `e2552c8342af552a18c9f5cfc9ca9632bc7b52f4` (commit message: `docs: clarify active trio renderer rig routing`). This update is based on that observed branch HEAD; no force update or history rewrite was performed.

Canonical source mounted locally:
- `Lembar_Karakter_Kelas_Santai_9f4c7fc3_2.png`
- 1536 × 1024 RGBA; 3,662,557 bytes
- SHA-256: `2b3ff815f56628377316ed3fa7a81dc2bbf86db85b6e541bbc5202b9c204db0a`
- Full Asep panel ROI: `(1075,145)-(1536,515)`, x2/y2 exclusive.
The source hash exactly matches the canonical hash recorded in the prior project checkpoint.

## Pixel ROI map
The following are working source-sheet coordinate regions, not transparent cutouts:
| Region | Source-sheet bbox (x1,y1,x2,y2) | Size |
|---|---:|---:|
| Hero gesture | (1078,172,1238,516) | 160 × 344 |
| Turnaround front | (1230,210,1305,465) | 75 × 255 |
| Turnaround side | (1290,210,1370,465) | 80 × 255 |
| Turnaround back | (1355,210,1440,465) | 85 × 255 |
| Head/expression column | (1440,170,1536,515) | 96 × 345 |

These ROIs are intentionally kept as independent evidence plates. The hero raised-hand pose is not merged into the neutral turnaround. Expression heads remain alternative states.

## Processing route and QC outcome
Local runtime check passed: Python 3.13.5, Pillow 12.3.0, OpenCV 4.13.0, NumPy 2.3.5, SciPy 1.17.0, scikit-image 0.26.0 and ImageMagick are available. `psd_tools`, GIMP and Krita are not installed.

Two provisional alpha-extraction experiments were run on the hero gesture:
1. OpenCV GrabCut rectangle initialization — rejected; it retained panel background or lost portions of the subject depending on initialization.
2. Manual polygon plus HSV/GrabCut refinement — rejected; checkerboard review showed blue panel halo and/or destructive texture loss on the skull and suit.

No rejected mask is accepted as an asset. They are not promoted to production, not included in the deliverable set, and must not be used as a rig layer.

A source-locked Asep panel crop and a coordinate overlay were generated locally for continued manual contour work. These are reference/inspection aids only; the crop is opaque and the overlay is annotated. They are not semantic cutouts.

## Gate status
| Deliverable | Status |
|---|---|
| Canonical source file and SHA-256 rechecked | PASS |
| Asep-only panel crop / visual review | PASS |
| Working source ROI coordinates recorded | PASS |
| Hero transparent silhouette extraction | HOLD — provisional masks failed edge/texture QC |
| Front/side/back transparent cutouts | NOT CREATED |
| Head/expression transparent cutouts | NOT CREATED |
| Semantic anatomy/costume layers | NOT CREATED |
| Hidden anatomy reconstruction | NOT CREATED |
| Production PSD master | NOT CREATED |
| AI/CDR masters | NOT CREATED |
| Pivot validation / renderer migration | NOT DONE |
| MASTER handoff | HOLD |

## Next safe action
Continue with manually refined, pose-specific alpha masks using the coordinate overlay and checkerboard inspection. Keep all masks as review-only until silhouette edges, fingers, jaw, lapels, cuffs, shoes and alpha fringe pass inspection. Then split semantic anatomy/costume parts with explicit reconstruction labels for hidden geometry. Only after that should a layered PSD be assembled and reopened for validation.

No Pak Guru Aidan or Kristoper assets were modified. Canonical references remain unchanged. Legacy SVG retirement is not authorized.
