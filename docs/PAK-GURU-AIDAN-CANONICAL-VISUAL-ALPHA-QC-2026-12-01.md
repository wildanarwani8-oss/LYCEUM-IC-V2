# Pak Guru Aidan — Canonical Visual & Alpha QC (2026-12-01)

## Canonical source verification
The two approved posters were retrieved from the user's Library and inspected at native resolution.

| Source | Dimensions | SHA-256 | Role |
|---|---:|---|---|
| Poster Karakter Kelas Santai Pak Guru Aidan.png | 1672×941 RGB | `00ecfac25e1b6180216b70c84eb7813fab548705679608c2d5f6f4123e706c75` | Canonical pointing-pose identity/face/costume reference |
| Poster Karakter Kelas Santai Pak Guru Aidan(1).png | 1672×941 RGB | `ba2e47b2a3cf399132f689cdd98af22a67e3a7a5bf711fec9a2b3587d843bfbc` | Canonical arms-crossed pose and supporting expression/turnaround reference |

Both hashes match the previously recorded canonical source hashes. The two poses remain separate; the arms-crossed poster is not a substitute pose for the pointing master.

## Provisional raster measurements
| File | Dimensions | Mode | Alpha bbox | SHA-256 |
|---|---:|---|---|---|
| Provisional Raster Master | 1800×2400 | RGBA | (521,18,1332,2371) | `b32b1ad5d1697268891e7b8593c6c9528140418833da712b30b9818c7a6aa92e` |
| Provisional Runtime Preview | 900×1200 | RGBA | (260,8,667,1186) | `8b6bca480ffb1f5a3c836e522f81963989acdce74a88e500c56d795b28091392` |

Both files contain fully transparent pixels, opaque pixels and antialiased alpha pixels. The comparison sheet was composited over a checkerboard to visually verify that the checkerboard appearance is not a flattened background. This confirms basic alpha presence, not production-grade edge cleanliness.

## Visual audit findings
- The provisional raster has the requested full-body pointing pose and broadly similar black suit/vest, open-collar white shirt, dark glasses, side-combed dark hair and wristwatch.
- It is visibly a new generated interpretation rather than a faithful extraction/reconstruction of the canonical artwork.
- Face likeness, hair silhouette, facial-hair details, suit tailoring/buttons, body proportions and pointing-hand perspective are not yet accepted as canonical matches.
- The second poster's arms-crossed pose and expression panel are useful as separate supporting reference only.
- Alpha channel is valid and the visible cutout is isolated against transparency in the checkerboard inspection. Fine edge halo/contamination and detailed silhouette cleanup still require close pixel QC; no automatic claim of perfect matte is made.

## QC comparison image
Archived in the user's Library:
`/LYCEUM IX/Character References/Pak Guru Aidan - Canonical Comparison QC 2026-12-01.png`

This sheet shows the two canonical poster crops and the provisional master composited over checkerboard. It is an inspection artifact, not production artwork.

## Production decision
**QC status: NOT ACCEPTED as final master.** Keep the current 1800×2400 file as a provisional layout/alignment study only. Do not derive final pixel masks or pivots from it. The next correction pass must use the canonical image assets directly as visual inputs and preserve the official facial identity, proportions and costume design.

## PSD and rigging status
- No genuine 24-layer PSD has been authored or validated.
- No hidden anatomy has been reconstructed as independent movable parts.
- No final 24-PNG aligned export pack exists.
- No eight pivots have been measured.
- No rig-readiness or final production acceptance is claimed.

## Change control
Branch: `ainun/phase-2-integration`. FREE-FIRST. No paid service activation. Do not merge to `main`.
