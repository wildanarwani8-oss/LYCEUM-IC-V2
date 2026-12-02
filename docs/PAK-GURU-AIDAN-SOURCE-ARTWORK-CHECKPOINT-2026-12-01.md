# Pak Guru Aidan — Source Artwork Inspection & PSD Production Checkpoint

**Date:** 2026-12-01  
**Branch:** `ainun/phase-2-integration`  
**Status:** source inspection advanced; production PSD/artwork still pending.

## Canonical references confirmed

The current authoring specification defines these two posters as a co-equal, owner-approved canonical pair. Preserve both unchanged and use them together for identity/style consistency:

- `Poster Karakter Kelas Santai Pak Guru Aidan.png` — 1672×941, 2,603,293 bytes; Git blob `a8032288b98c7193dfcf4de54c2152ba3f779fb3`; SHA-256 `00ecfac25e1b6180216b70c84eb7813fab548705679608c2d5f6f4123e706c75`.
- `Poster Karakter Kelas Santai Pak Guru Aidan(1).png` — 1672×941, 2,575,655 bytes; Git blob `6511b6ab434dfcfe7422a8983a3ba47438cac123`; SHA-256 `ba2e47b2a3cf399132f689cdd98af22a67e3a7a5bf711fec9a2b3587d843bfbc`.

The first poster's central Pak Guru Aidan pose is the forward-pointing pose. The second poster shows the arms-crossed pose and additional turnarounds/expressions. They are distinct approved pose references, not interchangeable pixel sources.

## Supporting character sheet inspected

`Lembar Karakter Pak Guru Aidan.png` — 1536×1024 RGB, 2,133,391 bytes. It is supporting reference material, not the current canonical authority. Its lower-left **Aset Karakter** panel visibly includes a face/head, eye and mouth examples, arm/hand gestures, a torso/jacket illustration, and trouser/leg examples. These are useful visual guides for the artist's reconstruction and pose planning, but they are embedded in a flattened reference sheet: they are not native editable source layers and must not be passed off as final transparent part exports.

The sheet's seven small pose references and six expression thumbnails are also guidance only. Their scale within the sheet is insufficient to certify production-quality isolated artwork.

## Production interpretation

1. Use the forward-pointing poster as the primary pose target for the current 24-layer master. Use the co-equal second poster to verify identity, costume, face and approved alternate pose language.
2. Keep the arms-crossed pose as a separate pose/reference target. Do not silently combine its crossed-arm anatomy with the pointing pose's arm layers.
3. The 24-layer contract remains exactly as defined in `public/assets/characters/pak-guru-aidan/psd-master-authoring-spec.json`; five named groups and mutually exclusive hand variants remain mandatory.
4. The proposed 1800×2400 PSD master canvas is not yet a locked owner-approved dimension. Runtime exports remain 900×1200 RGBA with identical canvas registration/origin. Confirm the 2× master scale and margins against authored artwork before finalizing.
5. Reconstruct concealed anatomy behind hair, jaw/collar, jacket/shoulders, elbows/cuffs and jacket hem. Do not crop-only split the flattened 900×1200 pointing cutout.
6. Do not assign pivot coordinates until the real parts are authored, assembled, and visually checked.

## Current acceptance status

| Gate | Status |
|---|---|
| Canonical pair located and visually inspected | PASS |
| Supporting character sheet inspected | PASS |
| 24-layer naming/group contract available | PASS — specification only |
| Pixel-accurate contours/masks reviewed | PENDING |
| Editable PSD with 24 real content layers | NOT AVAILABLE |
| Hidden anatomy reconstructed | NOT COMPLETED |
| 24 aligned 900×1200 RGBA exports | NOT AVAILABLE |
| Eight production pivots measured | NOT MEASURED |
| Human visual QC/editor round-trip | NOT STARTED |

The previously inspected PSD drafts each contain one actual content layer. No draft is accepted as the production master. The existing flattened pointing cutout remains an alignment/reference aid only.

## Next production action

Author the primary pointing pose from approved high-resolution artwork in a raster editor (PSD master), using the supporting sheet only as a guide for shapes that are not fully visible in the poster. Record reviewed pixel contours and occlusion/reconstruction decisions before creating the 24 independent layers. Then run the repository's PSD binary validator, PNG pack validator, and human visual QC. Keep `rig-raster-manifest.json` absent until all artwork, export, pivot and QC gates pass.

**Safety boundary:** this checkpoint records source inspection. It does not claim that a PSD, body-part PNG pack, hidden anatomy, pivots or production rig have been completed. No merge, deployment, publication or paid activation is authorized by this checkpoint.
