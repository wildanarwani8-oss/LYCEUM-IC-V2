# Pak Guru Aidan — PSD Binary Acceptance

## Purpose

This acceptance gate inspects an actual Photoshop Document (PSD v1) binary. It is separate from the planning/specification validator: the authoring contract can pass while no PSD artwork exists.

## Contract source

Expected content-layer names and five folder names are read from:

- `public/assets/characters/pak-guru-aidan/psd-master-authoring-spec.json`

The proposed master canvas is currently **1800 × 2400 px**. This remains a provisional target and must be confirmed against approved final artwork before the production master is locked.

## Binary checks

1. PSD signature `8BPS`, version 1 (PSB is rejected), zero reserved header bytes.
2. Positive PSD v1 dimensions and exact provisional canvas dimensions.
3. RGB color mode (3), 8 bits/channel, and 3 or 4 document channels (RGB with optional alpha).
4. Length-delimited color-mode, image-resource, layer/mask, and layer-info sections remain within file bounds.
5. Every layer record has a valid rectangle, channel descriptors, `8BIM` blend signature, extra-data length, Pascal layer name and valid additional-info blocks.
6. Unicode layer names (`luni`) override legacy Pascal names when present.
7. Exactly 24 non-folder content records; each must have at least three channel records and non-empty channel payloads.
8. Exact, unique content-layer names from the approved authoring contract; no missing or unexpected names.
9. Exactly five named folder-start records (`lsct` type 1 or 2) and five bounding-divider records (`lsct` type 3), with balanced nesting.
10. No malformed/truncated record or channel-data length may overrun its declared section.

Folder marker records are structural PSD records and are not included in the 24 content-layer count. The validator reads record metadata and channel payload boundaries; it does not decode pixels or certify visual content.

## Usage

After the real, editable PSD master is delivered:

```bash
bun run validate:aidan-psd-binary -- path/to/Pak-Guru-Aidan-Working-Master.psd
```

The CLI prints a machine-readable summary and exits non-zero on any failed gate. No PSD path is checked into the repository or assumed by CI.

## CI fixtures

`bun run test:aidan-psd-binary` exercises parser acceptance and rejection using ephemeral in-memory byte fixtures only. The fixtures are never written as PSD files and contain no character artwork. This proves parser behavior, not the existence or acceptance of a production PSD.

## Explicit non-goals / remaining human gates

Passing this binary gate does **not** certify:

- that the 24 channels contain the correct Pak Guru Aidan body-part artwork;
- that silhouettes, occlusion reconstruction, face identity, or pose variants are visually correct;
- that alpha masks, pivots, joint placement, or animation deformations are production-ready;
- that the PSD opens correctly in Photoshop or another compatible editor;
- that 24 full-canvas transparent RGBA exports match the PSD.

Those require real artwork, export inspection, visual QC, and editor round-trip validation. The runtime raster manifest must remain unpublished until those gates pass.
