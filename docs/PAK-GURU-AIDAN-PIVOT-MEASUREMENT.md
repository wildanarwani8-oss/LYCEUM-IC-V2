# Pak Guru Aidan — Pivot Measurement & Acceptance

## Status and non-negotiable rule

This is a measurement protocol, not a set of coordinates. The eight joint positions remain unmeasured until they are located on the approved final separated artwork. Do not infer them from body proportions, bounding boxes, screenshots without coordinate rulers, draft rig values, mockups, or another pose.

The previous numeric values in `rig-spec.json` were unverified planning placeholders. They have been invalidated and replaced with `null`. They must not be used by runtime animation.

## Measurement surface and coordinates

- Use the final, visually approved 24-layer composite, assembled from the real 900 × 1200 RGBA exports.
- Preserve the shared canvas and top-left origin. Record coordinates in runtime export canvas pixels, not screen pixels.
- Use an editor pixel ruler, coordinate readout, or calibrated overlay. Each evidence capture must show the joint landmark/crosshair and the actual pixel coordinate.
- The joint center is the anatomical rotation center between connected parts, not the midpoint of a layer bounding box.
- If the center is hidden, ambiguous, or unsupported by the artwork, stop and return to artwork separation/reconstruction. Do not estimate.

## Required measured anchors

1. hip — pelvis/leg articulation
2. neck — head-to-neck articulation
3. shoulder-left
4. elbow-left
5. wrist-left
6. shoulder-right
7. elbow-right
8. wrist-right

Left/right must follow the approved character-facing convention. Left and right wrist anchors are shared by their corresponding hand-pose alternatives.

## Independent measurement and agreement

Each joint requires two independent measurement passes by distinct measurer IDs. Each pass includes a timestamp, coordinate, and evidence file. The Euclidean distance between the two observations must be no more than 1 pixel. The accepted coordinate is calculated automatically as the arithmetic mean, rounded to two decimal places. A manually typed accepted value that differs from this calculation is rejected.

Each accepted joint also needs a motion-test evidence record showing the connected parts rotated around that anchor without gaps, detached seams, clipping, or silhouette tearing.

## Layer pivot bindings

The contract maps all 24 layers to one of the eight measured anchors. This avoids inventing 24 unrelated pivot coordinates. Face details and head layers follow the measured neck anchor; upper arms use shoulders; forearms use elbows; hands use wrists; body and legs use hip. The mapping is an explicit rig policy and must be visually checked in the final composite. Hand alternatives share the same wrist anchor.

## Evidence report

Create a report using the schema implied by `pivot-measurement-contract.json`. All paths are relative to an evidence root. Include:
- exact final PSD and its SHA-256;
- passing PSD binary validation report bound to that PSD hash;
- passing PNG pack validation report;
- all 24 real PNG exports with layer IDs and SHA-256;
- reviewer/editor/measurement-tool metadata;
- two measurements and two landmark evidence files per joint;
- one passing motion-test evidence file per joint;
- 24 layer-to-joint bindings whose coordinates exactly match the accepted anchor coordinates.

Run contract validation:

```bash
bun run validate:aidan-pivots
```

Run report and evidence validation after the actual artwork exists:

```bash
bun run validate:aidan-pivots -- --report path/to/pivot-measurement-report.json --evidence-root path/to/pivot-evidence
```

The report validator checks relative paths, file hashes, PSD/PNG validation reports, all 24 source PNG hashes, two distinct measurers, measurement agreement, coordinate bounds, arithmetic-mean derivation, layer bindings and motion-test evidence.

## Runtime manifest provenance (schema v3)

A future `rig-raster-manifest.json` must include `pivotAcceptance` with `schemaVersion: 1`, `status: accepted`, the SHA-256 of the accepted measurement report, the SHA-256 of the exact source PSD, acceptance timestamp, reviewer, `rootPivotJoint: hip`, and all eight accepted joint coordinates. Every layer must carry both `pivotJointId` and `pivot`; the validator enforces the prescribed 24-layer-to-eight-joint mapping and exact equality between each layer pivot and its accepted joint coordinate. Schema v2 manifests without this provenance are rejected by the runtime loader.

The runtime schema check validates attestation shape and internal coordinate consistency; it does not independently re-hash the report or PSD in the browser. The production asset/evidence acceptance step remains responsible for validating the report, PSD, PNG pack, and evidence file hashes before the manifest is generated or committed. A report hash string alone is not proof of acceptance.

## Release boundary

Passing the structural validator does not replace human visual approval. Do not populate runtime pivots or create `rig-raster-manifest.json` until the final PSD, all 24 exports, visual QC, pivot report and all eight joint motion tests pass. No production coordinates or fake artwork are included in this protocol.
