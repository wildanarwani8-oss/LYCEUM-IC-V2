# Pak Guru Aidan — Uploaded Visual ZIP Binary and Raster Intake Audit

**Audit date:** 2026-12-01  
**Repository:** `wildanarwani8-oss/LYCEUM-IC-V2`  
**Branch:** `ainun/phase-2-integration`  
**Archive commit:** `d14da6ab3f1620e3a3ad23a10d41827fc25b7464`  
**Disposition:** Binary archive verified; contained images inventoried; no image promoted to canonical or production status.

## 1. Exact archive verification

The GitHub archive was compared against the original uploaded conversation file, byte-for-byte through the Git blob object hash.

| Property | Verified value |
|---|---|
| Repository path | `pak-guru-aidan-visual-assets-2026-12-01.zip` |
| Size | 13,943,246 bytes |
| ZIP entries | 12 (one folder entry and 11 PNG files) |
| SHA-256 | `29945b3e7b93b295e84f9654c539aaa1575703eb004d6b83533dd012b9d5c9dd` |
| Git blob SHA-1 | `8764066b47f3b88fb0f4c9afea1d1d3e65e62d0c` |
| GitHub commit | `d14da6ab3f1620e3a3ad23a10d41827fc25b7464` |
| Verification | Local Git blob SHA-1 exactly matches the GitHub PR file blob SHA |

This confirms that the original 13,943,246-byte ZIP is archived in GitHub without recompression or byte changes. It does **not** mean that the separate eight-file Library PNG batch is fully archived.

## 2. Inventory of the 11 PNG entries

All files were extracted read-only and inspected for dimensions, color mode, alpha bounds, and SHA-256.

| File | Dimensions | Mode | SHA-256 | Intake classification |
|---|---:|---|---|---|
| `Presenter Profesional Berjas Hitam.png` | 1086×1448 | RGBA | `fde8a7d5c33dd358c8e006e7c95f0e692a0a2b1a36576a6a5b2c7353a128631d` | Isolated open-palm pose candidate; review only |
| `chart-1(8).png` | 450×600 | RGBA | `3c9328200760c8ff1120940eba23831529af66ccbed3ac788bdd0c2c604b417d` | Small runtime-preview candidate; not a master |
| `Lembar Karakter Pria Profesional Berkacamata.png` | 1229×1280 | RGB | `a22c3de6b1b76cfb8d6298acea9d4e8857b68507c758261fab688c431ff407f4` | Flattened multi-pose character sheet; supporting reference only |
| `Pria Berjas Hitam Menunjuk Percaya Diri.png` | 1024×1536 | RGB | `a570801559ab8d2fd915f15efc8d24e6c749c13b5d9f6847831b514d54205855` | White-background pointing study; matches existing Library study exactly |
| `chart-2.png` | 450×600 | RGBA | `eb37e1be97f61c26190687cbce1c61f0128854a99ca257cae5d25352f16b0ac8` | Small runtime-preview candidate; not a master |
| `Pria Eksekutif Menunjuk ke Depan.png` | 1024×1536 | RGBA | `04950a1530f51e65b5b708e3c96ee741850a8a92a2540636bc837eda3cd0fe56` | Isolated transparent pointing-pose candidate; review only |
| `Lembar Karakter Pak Guru Aidan(1).png` | 1448×1086 | RGBA | `c0aeea6dc87863ca67351dec6a1f6a620289af727139abbb01ec5ccf60920717` | Flattened multi-pose/parts character sheet; not a layered source |
| `Lembar Referensi Karakter Pak Guru Aidan.png` | 1536×1024 | RGBA | `fcd91101be7559c57e2d93f65dd9e35512fd6f189a7b4142d218e64df2cef89c` | Flattened reference poster; supporting material only |
| `Pria Profesional Menunjuk dengan Percaya Diri(1).png` | 1024×1536 | RGB | `17b33f46879bdb4419f843bcd8046ef60ecaee52f36b85a48cb8609113d52479` | White-background pointing variant; review only |
| `Pak-Guru-Aidan-Alpha-QC-Comparison.png` | 786×1626 | RGB | `561583c9b2aa04aa0d597c5444e94f838e3e484f714bcab6c17891d2ec246ce3` | Composite QC comparison image; evidence only |
| `Pria Profesional Menunjuk ke Arah Anda.png` | 1024×1536 | RGB | `ab8bcdcdeba79631d63296daba0b995c17c38c4558e24887a346411746c32bf3` | White-background pointing variant; review only |

## 3. Transparent raster candidate screening

### Pointing pose — `Pria Eksekutif Menunjuk ke Depan.png`

- 1024×1536 RGBA; non-empty alpha.
- Alpha bounds: `(2, 0)–(994, 1520)`.
- 460,936 non-zero-alpha pixels and 1,111,928 fully transparent pixels.
- No fully opaque pixels; maximum alpha is 254 and the 95th percentile is 253. The subject is therefore mostly near-opaque, but alpha is not binary.
- 5,907 partially transparent pixels have all RGB channels above 235. This is a screening statistic only, not proof of a white halo.
- Visual composites on light and dark backgrounds did not reveal an obvious pale fringe in the inspected full-figure view.
- **Blocking issue:** the subject reaches the top edge and comes within two pixels of the left edge. The canvas does not provide safe motion/rotation margins. No hidden anatomy is exposed behind the visible silhouette.

**Disposition:** strongest pointing-pose candidate in this uploaded ZIP for further source review; not an accepted master, not rig-ready, and not CEO-approved. Preserve unchanged. Do not upscale and call it a native 1800×2400 master.

### Open-palm pose — `Presenter Profesional Berjas Hitam.png`

- 1086×1448 RGBA; non-empty alpha.
- Alpha bounds: `(74, 10)–(940, 1432)`.
- 416,736 partially transparent pixels; 4,704 partially transparent near-white RGB pixels.
- The visible pose is an open-palm presentation gesture, not the pointing pose.
- Visual composite on a dark background did not reveal an obvious pale fringe in the inspected full-figure view.
- Top and bottom margins remain narrow for motion/rotation; hidden anatomy is not available.

**Disposition:** preserve as a separate open-palm pose candidate. Do not combine its arm/hand geometry with the pointing pose.

## 4. Provenance cross-check against the existing Library index

The ZIP contains one exact duplicate of a previously inventoried Library asset:

- `Pria Berjas Hitam Menunjuk Percaya Diri.png`
- SHA-256: `a570801559ab8d2fd915f15efc8d24e6c749c13b5d9f6847831b514d54205855`
- This exactly matches the Library `Pointing Pose Reconstruction Study 2026-12-01.png`.

The other seven Library PNGs listed in `PAK-GURU-AIDAN-ASSET-ARCHIVE-INDEX-2026-12-01.json` are not present as exact binary entries in this ZIP. Their separate GitHub binary transfer remains pending. Do not mark the Library batch complete based on this ZIP alone.

## 5. PSD / rigging gate

The uploaded ZIP contains reference sheets, flattened composites, isolated pose candidates, previews, and a QC image. It does not contain a native layered PSD or 24 aligned part exports.

The existing production contract remains unchanged:
- exactly 24 meaningful pixel layers in five named PSD groups;
- reconstructed hidden anatomy at all overlap joints;
- hand variants visibility-switched and sharing wrist anchors;
- native PSD save/close/reopen round-trip;
- exactly 24 aligned 900×1200 RGBA exports;
- light/dark/checkerboard visual QC;
- accepted pivot measurements before a runtime rig manifest.

No automated 24-way split was performed. No SVG substitute was created. No source image was edited or overwritten.

## 6. Next actions

1. Compare the transparent pointing candidate against both co-equal canonical posters at native resolution, including face, hair, glasses, facial hair, suit/vest, watch, proportions, and pointing-hand geometry.
2. Decide with CEO review whether it can serve as the base source; resolve its near-edge framing and hidden-anatomy limitations before authoring.
3. Keep the open-palm candidate separate as a gesture variant; do not merge its arm geometry into the pointing pose.
4. Transfer the seven remaining Library PNG binaries separately using a verified binary-capable path and record each Git blob SHA and SHA-256.
5. Only after source approval, author the native 24-layer PSD and run the real-binary validators.

## 7. Change control

FREE-FIRST. This audit does not approve either raster candidate as canonical or production art. Keep all originals and candidates. No overwrite, cleanup, merge to `main`, deployment, release, or paid activation.
