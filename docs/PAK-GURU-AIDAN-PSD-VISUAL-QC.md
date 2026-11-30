# Pak Guru Aidan — Visual QC & Editor Round-Trip Gate

## Purpose and independence

This is the second acceptance layer after the PSD binary validator. It requires a human reviewer to inspect the actual editable artwork and record verifiable evidence. It is not a visual-artwork generator and does not create or certify a PSD.

The contract contains **11 global visual/editor checks** and **24 per-layer checks**, one for every approved content layer. Per-layer IDs and names are locked to `psd-master-authoring-spec.json`.

## Required real production inputs

1. The actual editable PSD master, accepted by `validate:aidan-psd-binary`.
2. A separate PSD copy saved by the target editor, closed, then reopened successfully (round-trip copy).
3. Binary validation JSON reports for both the source PSD and the editor round-trip PSD; both must pass and hash their exact inspected files.\n4. A JSON report based on `docs/templates/pak-guru-aidan-psd-visual-qc-report.template.json`.
5. Evidence files, such as editor screenshots, isolated-layer views, composite comparisons and motion-test captures. Every evidence item must have a SHA-256 digest.

No example artwork, sample PSD, synthetic screenshots or fabricated evidence are included in this repository.

## Visual/editor checks

Global checks cover:
- editor open/save/close/reopen round-trip;
- canonical Pak Guru Aidan identity lock;
- full composite completeness;
- hidden anatomy and occlusion reconstruction;
- alpha-edge quality and transparent backgrounds;
- 900×1200 full-canvas export alignment;
- mutually exclusive hand pose variants;
- pointing-pose anatomy and seams;
- RGB 8-bit and sRGB profile consistency;
- joint deformation smoke test in a disposable scene;
- parity between the PSD composite and assembled PNG layers.

The 24 layer-specific checks require both isolated-layer evidence and assembled-composite evidence. A reviewer must inspect each layer, not infer correctness from its filename.

## Report and evidence layout

Use an evidence directory with relative paths, for example:

```text
evidence/
  Pak-Guru-Aidan-Working-Master.psd
  Pak-Guru-Aidan-RoundTrip.psd
  binary-validation.json
  screenshots/
    editor-reopened.png
    composite-full.png
    ...
  layers/
    leg-left-isolated.png
    leg-left-composite.png
    ...
  motion/
    joint-smoke-test.mp4
```

The filenames above are illustrative only. They are not present or asserted to exist. Use the actual deliverables and evidence generated during review.

Fill `source_psd`, `round_trip_psd`, `binary_validation`, and `round_trip_binary_validation` with relative file paths and SHA-256 digests. Both binary validation JSON files must contain `ok: true`, and each `sha256` must match its corresponding exact PSD file. Populate review metadata and all 35 checks. Every check must have status `pass`, at least one evidence item, a non-empty description, and an accurate SHA-256 digest.

Evidence paths are relative to the evidence root. Absolute paths and parent-directory traversal are rejected. The validator checks file existence and hashes, not the semantic truth of screenshots; the named reviewer remains accountable for visual judgement.

## Commands

Validate the contract itself (this is what CI runs; it does not claim artwork passed):

```bash
bun run validate:aidan-psd-visual-qc
```

Validate an actual completed report and evidence bundle:

```bash
bun run validate:aidan-psd-visual-qc -- --report evidence/qc-report.json --evidence-root evidence
```

The real-report mode fails unless:
- source PSD, round-trip PSD and binary validation report exist and match their hashes;
- both binary validation reports say `ok: true`, hash their corresponding exact PSDs, and match the current provisional master canvas;
- reviewer, timestamp, editor and editor version are supplied;
- all 11 global checks and all 24 layer checks appear exactly once;
- all 35 checks are marked pass and have existing, hash-verified evidence.

The template intentionally starts with `not_reviewed` and `pending`; it cannot pass until real evidence has been captured and reviewed.

## Release boundary

A successful visual QC report is necessary but not sufficient for rig release. Separate acceptance is still required for 24 aligned RGBA PNG exports, measured pivots, mask/occlusion quality, renderer deformation tests, and explicit production approval. Do not publish `rig-raster-manifest.json` or claim production-ready rig status before those gates pass.
