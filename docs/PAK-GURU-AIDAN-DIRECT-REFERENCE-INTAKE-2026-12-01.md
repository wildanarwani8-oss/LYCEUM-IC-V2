# Pak Guru Aidan — Direct Canonical Reference Intake

**Date:** 2026-12-01  
**Repository:** `wildanarwani8-oss/LYCEUM-IC-V2`  
**Branch:** `ainun/phase-2-integration`  
**Purpose:** record retrieval and integrity verification before likeness correction and PSD authoring.

## Canonical files retrieved from the user's Library

Both owner-approved poster files were located by exact title search and materialized as original PNG bytes for this work session.

| Reference | Dimensions / mode | SHA-256 | Result |
|---|---:|---|---|
| `Poster Karakter Kelas Santai Pak Guru Aidan.png` — pointing hero pose | 1672×941 RGB | `00ecfac25e1b6180216b70c84eb7813fab548705679608c2d5f6f4123e706c75` | Retrieved; hash matches canonical record |
| `Poster Karakter Kelas Santai Pak Guru Aidan(1).png` — arms-crossed pose / turnaround | 1672×941 RGB | `ba2e47b2a3cf399132f689cdd98af22a67e3a7a5bf711fec9a2b3587d843bfbc` | Retrieved; hash matches canonical record |

The posters remain immutable and co-equal identity references. The pointing poster is the primary pose target; the arms-crossed poster informs identity, clothing, and alternate-pose consistency. Do not combine their arm geometry.

## Direct-input limitation and likeness gate

The original poster files are now available in the Library and in the current processing workspace. However, this image-generation interface accepts saved reference-image asset IDs rather than arbitrary local file paths or Library file IDs. The two poster files are not currently registered as saved reference-image assets. Consequently, this pass does **not** claim that a new generator run was conditioned directly on both poster images.

Do not substitute the older prompt-only provisional raster for a canonical likeness correction. A direct image-conditioned edit must be performed only after the actual two poster images are supplied through a supported image-reference input path. Do not ask the owner to upload duplicates if the existing Library assets can be connected through that path.

## Provisional raster status

The existing provisional runtime preview was re-materialized and hash-checked:
- `Pak Guru Aidan - Likeness Revision Provisional Preview 900x1200 2026-12-01.png`
- 900×1200 RGBA
- SHA-256: `3e31aa8888be1a6e7e701f5dce9522bd99e8e77ed45ca45542a3723584235663`

This remains a flattened, prompt-guided concept raster with previously observed fringe/contamination risk. It is **not accepted** as a cleaned alpha matte, canonical master, source for genuine independent layers, or reconstructed anatomy. No alpha cleanup is claimed in this checkpoint.

## PSD and anatomy decision

No PSD was fabricated. No empty/duplicated placeholder layers were created. The real 24-layer PSD and five group folders require independently meaningful pixels for all listed body parts, reconstructed occluded anatomy, mutually exclusive hand variants, and full-canvas alignment. Those source pixels do not exist yet in the accepted artwork. Splitting the provisional flattened cutout into 24 labels would violate the production contract.

The following remain NOT DONE / NOT ACCEPTED:
- direct poster-conditioned likeness correction;
- production-clean alpha matte;
- hidden anatomy reconstruction;
- genuine 24-content-layer PSD with five folders;
- 24 aligned transparent PNG exports;
- measured pivots and motion QC.

## Next executable production gate

1. Establish a supported direct-image-reference path for both Library poster assets.
2. Produce and compare a corrected full-body pointing master against both canonical posters.
3. Inspect and clean alpha edges against light, dark, and checkerboard backgrounds.
4. Reconstruct occluded anatomy before separating parts.
5. Author the PSD and verify its actual layer/group records; export and validate all 24 PNGs.
6. Measure pivots only after artwork and exports pass QC.

**Change control:** remain on `ainun/phase-2-integration`; no merge to `main`; FREE-FIRST; no paid tools or services.
