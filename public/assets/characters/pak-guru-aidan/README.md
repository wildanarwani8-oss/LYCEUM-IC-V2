# Pak Guru Aidan — PSD / PNG Character Asset Pack

Status: **Raster migration in progress — approved V1 likeness is locked**

## Permanent source format
- Editable master: layered PSD, with one clearly named layer per independently animated part.
- Runtime assets: transparent PNG exports, one file per part, all exported on the same 900×1200 transparent canvas.
- Runtime loader: PNG-only. SVG character artwork is not an accepted source, fallback, or delivery format.
- Keep the PSD as the editable source of truth; regenerate PNG layers from it whenever artwork changes.

## Visual authority
Canonical reference (locked): `Lembar Karakter Kelas Santai.png`, Library file ID `file_00000000729882118e52c75699eae2d2`, 1536×1024 RGBA, SHA-256 `60db4ee0777f592727d30bbcc377638400a9041854763bb366117cb496f47f2d`. This exact sheet is the visual authority. Preserve the approved Pak Guru Aidan face, side-combed black hair, dark rectangular glasses, thin moustache/light beard, black suit and vest, white open-collar shirt, proportions, expressions and pose language. Do not redesign or substitute the identity. The permanent PSD-master / transparent-PNG runtime rule is defined in `public/assets/characters/CHARACTER-ASSET-POLICY.md` and applies to the entire trio. Preserve the approved face, side-combed black hair, dark rectangular glasses, thin moustache/light beard, black suit and vest, and white open-collar shirt. Do not redesign or substitute the identity.

## Required independently exported PNG layers
leg-left, leg-right, torso, shirt, vest, jacket-back, arm-left-upper, arm-right-upper, arm-left-fore, arm-right-fore, hand-left, hand-right, hand-left-open, hand-right-open, hand-right-point, neck, head-base, hair, eyebrows, eyes, glasses, nose, mouth, facial-hair.

Every PNG must have identical dimensions and alignment. Transparent padding is intentional; do not crop parts independently. The PSD must retain corresponding named layers and useful groups.

## Production gates
1. Create and inspect the layered PSD against the approved reference.
2. Export every required transparent PNG layer from the PSD.
3. Add rig-raster-manifest.json with validated paths, canvas dimensions, pivots and layer order.
4. Run raster-manifest tests and inspect assembled stills for gaps, overlaps and likeness drift.
5. Validate blink, expressions, Indonesian visemes, body motion, preview/export parity, 16:9 and 9:16 output.

Important: the complete PSD and PNG layer pack are not yet present. Until they are created and reviewed, the PNG-only loader intentionally returns no rig. Do not restore SVG fallback or claim the character rig is production-ready.
