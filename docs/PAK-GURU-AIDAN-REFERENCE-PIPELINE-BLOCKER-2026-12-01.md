# Pak Guru Aidan — Reference Pipeline Capability Check

**Date:** 2026-12-01  
**Branch:** `ainun/phase-2-integration`  
**Status:** reference retrieval verified; direct image-conditioning bridge not available in the current tool surface.

## What works

- Both canonical posters were located in the user's Library by exact filename and materialized as original PNG bytes into the local processing workspace.
- Their previously recorded SHA-256 hashes match:
  - Pointing poster: `00ecfac25e1b6180216b70c84eb7813fab548705679608c2d5f6f4123e706c75`
  - Arms-crossed / turnaround poster: `ba2e47b2a3cf399132f689cdd98af22a67e3a7a5bf711fec9a2b3587d843bfbc`
- The current GitHub integration supports branch-scoped text-file fetch/create/update. Existing PSD authoring specs and PNG validator are present on this branch.

## Supported-path investigation

1. **Library → local workspace:** supported by Files materialization. This enables programmatic pixel inspection and processing.
2. **Library/local workspace → ImageGen direct reference:** not supported by the currently exposed interface. ImageGen reference inputs require saved reference-image asset IDs (sediment references); Library file IDs and local filesystem paths are not accepted as equivalent inputs.
3. **Library → saved reference-image registration:** the exposed reference-image creation operation requires an uploaded-image sediment ID. It cannot convert a Library file ID or local path into that ID.
4. **Dedicated PSD editor integration:** no Photoshop, Krita, GIMP, Affinity, or generic layered-PSD editing connector is exposed in the current tool inventory.
5. **Repository search:** no existing PSD writer/exporter or alpha-matte pipeline implementation was found by searching the repository for PSD writer/export, Photoshop, layered PSD, and alpha matte terms.

Therefore the existing Library posters are retrievable for local image processing, but they cannot currently be passed as direct ImageGen references without a supported upload/asset-registration bridge. No claim is made that the current toolchain has solved this.

## Production decision

Do not generate a likeness revision from text alone and label it direct-reference-conditioned. Do not promote the provisional flattened raster. Do not infer missing anatomy from poster composites, whose arm geometry belongs to distinct poses. Do not manufacture 24 nominal layers from repeated, blank, or arbitrary silhouette slices.

The following gates remain open:
- direct reference-conditioned likeness correction;
- alpha-matte cleanup against contrasting backgrounds and edge-fringe inspection;
- reconstructed hidden anatomy;
- actual PSD with exactly 24 meaningful pixel layers and five named groups;
- 24 aligned 900×1200 RGBA exports and composite comparison;
- PSD structure validation, pivot measurement, and movement QC.

## Next viable production route

Use a supported image-upload/reference-registration path that yields an actual saved reference-image asset ID for each poster, or use an external image editor workflow that can accept the retrieved local PNG files and author a real layered PSD. The latter must be available at no cost or explicitly approved; no paid activation is authorized. Once that bridge exists, continue with the established PSD handoff specification.

**Change control:** stay on `ainun/phase-2-integration`; do not merge to `main`; FREE-FIRST.
