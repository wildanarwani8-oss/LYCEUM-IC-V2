# Pak Guru Aidan — Provisional Raster Master QC Report

**Audit date:** 2026-12-01  
**Scope:** Five provisional image artifacts found in the project Library; original files were materialized read-only and inspected. No source was modified.  
**Disposition:** Review-only. None of these files is a layered PSD or approved production rig asset.

## 1. Files and binary evidence

| Artifact | Dimensions / mode | SHA-256 | Alpha bounds (if present) | Finding |
|---|---|---|---|---|
| Provisional Raster Master | 1800×2400 RGBA | `b32b1ad5d1697268891e7b8593c6c9528140418833da712b30b9818c7a6aa92e` | (521,18)–(1332,2371) | Valid full-canvas RGBA raster; alpha present |
| Likeness Revision Provisional Master | 1800×2400 RGBA | `7d92f87a69084990169015cf8e75fb77593badba77d0accf43f0a07b2f0fb5c9` | (520,11)–(1328,2371) | Valid full-canvas RGBA raster; alpha present |
| Provisional Runtime Preview | 900×1200 RGBA | `8b6bca480ffb1f5a3c836e522f81963989acdce74a88e500c56d795b28091392` | (260,8)–(667,1186) | Runtime-sized raster; alpha present |
| Likeness Revision Provisional Preview | 900×1200 RGBA | `3e31aa8888be1a6e7e701f5dce9522bd99e8e77ed45ca45542a3723584235663` | (260,5)–(665,1186) | Runtime-sized raster; alpha present |
| Pointing Pose Reconstruction Study | 1024×1536 RGB | `a570801559ab8d2fd915f15efc8d24e6c749c13b5d9f6847831b514d54205855` | N/A | White-background study; not transparent production master |

## 2. Alpha and edge findings

The two 1800×2400 masters have transparent pixels and non-empty alpha bounds. This confirms that they are not simply opaque rectangular composites. The 900×1200 previews also carry alpha.

However, semi-transparent edge pixels containing near-white RGB were detected:
- Provisional Raster Master: 2,681 pixels.
- Likeness Revision Provisional Master: 13,838 pixels.
- Provisional Runtime Preview: 1,789 pixels.
- Likeness Revision Provisional Preview: 3,520 pixels.

This count is a screening signal, not a definitive halo defect classification. The images must be composited and inspected over light, dark, and checkerboard backgrounds at 100% zoom. The higher count in the likeness revision means it should not automatically replace the earlier provisional master.

## 3. Visual / pose assessment

- The Pointing Pose Reconstruction Study depicts one isolated, full-body pointing character on a white background. It is useful as an artwork review reference but has no alpha channel.
- The provisional 1800×2400 raster masters depict the same pointing pose with transparency and full-body margins.
- The pose broadly follows the pointing direction in the canonical poster. The separate arms-crossed canonical poster remains an identity/style cross-check only; do not borrow its arm geometry.
- The available images are single flattened composites. They do not contain independently editable body parts, group folders, masks, or hidden-anatomy layers.
- The artwork and face likeness remain provisional and require owner review. This report does not grant canonical or production approval.

## 4. Production gates that remain blocked

1. No native editable PSD with exactly 24 meaningful content layers in five named groups was present in the inspected Library results.
2. No evidence of reconstructed concealed anatomy on independently editable layers.
3. No native-editor save/close/reopen round-trip evidence.
4. No verified 24-file aligned 900×1200 RGBA export pack.
5. No accepted edge-QC report across light, dark, and checkerboard backgrounds.
6. No accepted eight-joint pivot measurements or runtime motion-QC report.
7. The inspected image files are Library artifacts; their original binary bytes have not yet been committed to the repository. A GitHub binary-blob API exists, but this current execution path has not transferred these Library bytes into a Git blob. Do not claim repository archival until the exact file path, blob, commit, and hash are verified.

## 5. Recommended next actions

1. Preserve both 1800×2400 master variants as separate provisional candidates; do not overwrite either.
2. Compare the two master candidates side by side against both canonical posters and the official character reference.
3. Inspect alpha edges at native resolution over three background types; correct only on a new version, never in-place.
4. Select an owner-approved raster master before PSD separation.
5. Build the native PSD with five groups and 24 real pixel layers, reconstructing hidden anatomy rather than slicing the flattened image.
6. Complete native-editor round-trip, aligned PNG export, visual QC, binary validation, and pivot evidence.
7. Archive exact original binary files in GitHub once the transfer path is verified.

## 6. Change control

FREE-FIRST. Keep all candidates and unused drafts. No cleanup, overwrite, merge to `main`, paid service activation, or production approval is implied by this report.
