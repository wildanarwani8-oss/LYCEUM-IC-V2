# Pak Guru Aidan — Provisional Artwork Intake & Alpha Audit

Date: 2026-12-01
Branch: `ainun/phase-2-integration`
Status: intake evidence only; **not PSD acceptance and not rig-ready**.

## Files inspected

| Asset | Dimensions / mode | SHA-256 | Classification |
|---|---:|---|---|
| `Pak Guru Aidan - Likeness Revision Provisional Master 1800x2400 2026-12-01.png` | 1800×2400 RGBA | `7d92f87a69084990169015cf8e75fb77593badba77d0accf43f0a07b2f0fb5c9` | Provisional full-character pointing illustration with alpha; visual candidate only |
| `Pak Guru Aidan - Pointing Pose Reconstruction Study 2026-12-01.png` | 1024×1536 RGB | `a570801559ab8d2fd915f15efc8d24e6c749c13b5d9f6847831b514d54205855` | White-background visual study; not a transparent production source |
| `Pak Guru Aidan - Canonical Comparison QC 2026-12-01.png` | 1500×1050 RGB | `2cea47661f1f1c7355bfeeb43d6c7d069b88f10417cfdfba352d57f2f5b83f23` | Comparison sheet; review evidence only |

## Alpha-channel diagnostic — provisional 1800×2400 master

- Transparent pixels (alpha = 0): **3,294,460**
- Partially transparent pixels (0 < alpha < 255): **55,176**
- Fully opaque pixels (alpha = 255): **970,364**
- Non-transparent bounding box: **[520, 11, 1327, 2370]**
- Distinct alpha values: **256**
- Connected components in alpha > 0 mask: **214**; largest component: **1,023,168 pixels**; 171 components are 16 pixels or smaller (898 pixels total).
- 30,029 partially transparent pixels lie within a 2-pixel dilation of fully transparent pixels.

These values confirm an RGBA image with a substantial transparent canvas and antialiased edge pixels. They do **not** prove clean edge decontamination, absence of stray fragments, canonical likeness approval, semantic part separation, or animation readiness. Small components require visual review; they must not be automatically deleted without inspection.

## Production interpretation

1. The provisional master is a useful higher-resolution full-character visual candidate and may be considered for later tracing/reconstruction after CEO identity/style approval.
2. It is still one flattened character image. It does not contain 24 independently editable body-part layers.
3. The pointing reconstruction study is RGB with a white background and cannot be treated as the transparent master or as pixel masks.
4. Neither provisional image supersedes the two owner-approved canonical posters or the repository's designated pointing-cutout alignment source.
5. No hidden anatomy has been reconstructed; no semantic masks, 24 PNG exports, 24-layer PSD, measured pivots, pivot report, or production raster manifest were created by this audit.

## Next production gate

- Confirm the provisional master as an approved production artwork source before deriving pixel masks from it.
- Obtain/retain the exact canonical source bytes in the image-authoring workspace.
- Perform full-size light/dark edge review and inspect every detached component.
- Author and visually inspect true semantic layers, reconstructing occluded anatomy.
- Build and reopen the five-folder / 24-content-layer PSD; export and hash all 24 aligned 900×1200 RGBA PNGs.
- Only then measure the eight pivots independently and run joint-motion tests.

FREE-FIRST / Rp0. Preserve canonical sources. No deletion, merge, deployment, release, or paid activation.
