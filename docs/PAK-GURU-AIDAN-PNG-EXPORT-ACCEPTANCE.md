# Pak Guru Aidan — 24 PNG Export Acceptance

## Purpose and source of truth

This gate validates a real directory of runtime PNG exports against `public/assets/characters/pak-guru-aidan/psd-master-authoring-spec.json`. The 24 required filenames are read from each layer's `runtime_export_filename`; the expected runtime canvas is read from `export_contract.dimensions_px`. The validator does not generate, repair, rename, or synthesize assets.

## Acceptance checks

- Exactly the 24 export filenames declared by the authoring spec; missing and unexpected PNGs fail.
- Every expected file is a regular file in the supplied directory (symlink entries are rejected).
- PNG signature, chunk boundaries, CRCs, IHDR/IDAT/IEND structure and zlib stream are valid.
- PNG must be non-interlaced, 8-bit, color type 6 (RGBA).
- Every decoded image is exactly 900 × 1200 pixels, full-canvas and not independently cropped.
- Decoded RGBA data must contain at least one visible pixel (alpha > 0) and at least one transparent pixel (alpha = 0).
- SHA-256 is emitted for original file bytes and decoded RGBA pixels.
- Byte-identical files and decoded pixel-identical layers are rejected as duplicates.
- Decoder supports standard PNG row filters 0–4; unsupported critical chunks and malformed streams fail closed.

The decoder performs full pixel decompression and alpha inspection. It does not decide whether the pixels depict the correct anatomical part, whether hidden anatomy is reconstructed correctly, or whether the layer is visually meaningful beyond non-empty alpha. Those remain human visual-QC gates. A cryptographic hash is identity/integrity evidence, not proof of artistic correctness.

## Usage with real exports

After the artist exports the 24 real layers to one directory:

```bash
bun run validate:aidan-png-pack -- path/to/real/aidan-png-exports
```

The command prints a JSON report with each file's SHA-256, decoded-pixel SHA-256, dimensions, and alpha counts. It exits non-zero on any failed check. No production export directory is checked into CI or assumed to exist.

## CI fixtures

`bun run test:aidan-png-pack` exercises valid and invalid PNG byte streams held in memory. It writes no PNG files and contains no Pak Guru Aidan artwork. CI proves parser/validator behavior only; it does not claim that the production export pack exists or has passed.

## Explicit non-goals

Passing this gate does not certify identity, correct layer anatomy, edge quality, compositing parity with the PSD, hand-pose exclusivity, measured pivots, joint deformation, or production readiness. Those require the real PSD, visual review, editor round-trip, and pivot evidence. Do not publish `rig-raster-manifest.json` until all gates in the PSD authoring and visual-QC contracts pass.
