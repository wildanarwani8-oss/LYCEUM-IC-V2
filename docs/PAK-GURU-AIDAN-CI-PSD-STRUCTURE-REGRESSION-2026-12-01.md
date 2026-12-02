# Pak Guru Aidan — CI and PSD Structure Regression Checkpoint

**Date:** 2026-12-01  
**Branch:** `ainun/phase-2-integration`  
**Verified commit:** `4b7e471c829165d1cac3b04ece304ba6d64bea5a`  
**GitHub Actions run:** [LYCEUM IX CI #633](https://github.com/wildanarwani8-oss/LYCEUM-IC-V2/actions/runs/46483459151)  
**Result:** all 25 workflow steps passed, including the production build.

## CI integration

The existing `.github/workflows/ci.yml` already ran both Pak Guru Aidan fixture suites. The regression work was integrated into those existing Bun commands rather than introducing a separate Python runtime or duplicate workflow:

- `bun run test:aidan-psd-binary`
- `bun run test:aidan-png-pack`

The workflow step labels now identify these as PSD binary-structure and PNG-pack regression tests. An unused Python/Pillow test harness was removed; CI remains on the repository's existing Bun toolchain and dependencies.

## PSD binary validator changes

`scripts/validate-aidan-psd-binary.ts` now checks actual PSD layer-record group nesting and validates the folder assignment of every required content layer against the authoring specification. It rejects content records outside a required folder and reports a layer placed in the wrong folder.

The regression fixture deliberately moves `leg-left` into the wrong folder and verifies that validation fails. The validator now also reads each content layer's channel payloads and checks compression framing and decoded byte counts. It supports PSD channel compression modes 0 (raw), 1 (PackBits RLE), 2 (ZIP), and 3 (ZIP prediction), and rejects malformed row tables, invalid PackBits runs, truncated raw data, invalid ZIP streams, and payloads whose decoded size does not match the layer bounds. The passing fixtures verify:

- PSD v1 header, RGB mode, 8 bits/channel and expected authoring canvas;
- 24 distinct named content-layer records;
- exactly five named group-folder records and five matching bounding-divider records;
- valid group boundaries and expected layer-to-folder membership;
- raw, PackBits RLE, ZIP and ZIP-prediction channel payloads, plus rejection of truncated channel data;
- malformed headers, truncated data, wrong canvas, color mode, bit depth, channel count, missing/unexpected layer names and folder-name mismatches.

The fixtures are generated in memory. They are not production artwork and no PSD binary is fabricated or written.

## PNG regression coverage

The existing Bun PNG fixture suite was expanded to include duplicate filenames, unexpected export names and unreadable/corrupt PNG bytes in addition to missing files, duplicate pixel content, transparent-only layers, opaque-only layers, wrong dimensions, bad signatures and CRC errors.

## Verified CI result

For commit `4b7e471c829165d1cac3b04ece304ba6d64bea5a`, GitHub Actions reported success for all 25 workflow steps, including TypeScript validation, PSD authoring-contract validation, PSD binary regression fixtures (including all four compression modes), PNG pack regression fixtures, pivot contract and fixture tests, other existing validators, and the production build.

## Explicit limits — not production acceptance

The PSD binary validator is a structural gate, not an artwork judge. It cannot prove that each layer contains the correct body-part pixels, that hidden anatomy is reconstructed, that alpha edges are clean, or that the composite visually matches the canonical posters. A PSD may pass structural checks while containing unsuitable pixel artwork. Human visual QC, genuine editable artwork, 24 aligned RGBA exports, and evidence-backed pivot measurements remain separate acceptance gates.

No accepted 24-layer production PSD or PNG export pack is claimed by this checkpoint. No runtime activation, paid service, deployment, or merge to `main` occurred.
