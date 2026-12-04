# LYCEUM | IX — Pak Guru Aidan PSD: Shared Collaborator Priority

**Effective date:** 2026-12-01  
**Priority:** P0 — highest active production priority  
**Owner / final approval:** CEO  
**Working policy:** FREE-FIRST; preserve source assets; no merge to `main` without explicit CEO approval.

## 1. Executive direction

All collaborators must prioritize the genuine, editable **Pak Guru Aidan 24-content-layer PSD production master** before unrelated AINUN features, integrations, design catalogues, optional animation features, or other backlog work.

The deliverable is not a mockup, flattened image, SVG substitute, synthetic fixture, or document describing a future PSD. It must be a real native PSD that opens and remains editable in a compatible PSD editor.

## 2. Non-negotiable production target

- One approved full-body **forward-pointing** Pak Guru Aidan pose.
- Exactly **24 meaningful, non-empty content layers**.
- Exactly **five named PSD group folders**.
- Reconstructed concealed anatomy at required overlaps; no holes when parts move.
- Exactly 24 aligned transparent PNG exports, each **900×1200 RGBA**, sharing the same canvas and origin.
- A native-editor save/close/reopen round-trip check.
- Visual QC on light, dark, and checkerboard backgrounds.
- Eight measured rig pivots with evidence, followed by motion tests.
- A production manifest only after the artwork and all preceding gates pass.

The proposed master canvas is 1800×2400. Confirm margins and canvas against the approved isolated full-body artwork before locking it.

## 3. Canonical identity and pose authority

- Preserve the CEO-approved canonical poster references unchanged.
- The forward-pointing reference is the pose authority for this authoring pass.
- The arms-crossed reference is a co-equal identity/style reference, but it is a separate pose. Never combine its arm or hand geometry with the pointing pose.
- Preserve Pak Guru Aidan's approved face, hair, glasses, facial hair, costume, proportions, watch, and visual style.
- Do not invent hidden anatomy where the source provides no reliable basis. Flag uncertain reconstruction for human review.
- Do not overwrite, auto-repair, or discard any original PSD, PNG, poster, or candidate.

## 4. Required five-group / 24-layer structure

Layers are ordered back-to-front. Group folders do not count as content layers.

| Group | Required content layers | Count |
|---|---|---:|
| 01 — Lower Body | leg-left, leg-right | 2 |
| 02 — Body Core | torso, shirt, vest | 3 |
| 03 — Jacket & Arms | jacket-back, arm-left-upper, arm-right-upper, arm-left-fore, arm-right-fore | 5 |
| 04 — Hands & Pose Variants | hand-left, hand-right, hand-left-open, hand-right-open, hand-right-point | 5 |
| 05 — Head & Face | neck, head-base, hair, eyebrows, eyes, glasses, nose, mouth, facial-hair | 9 |
| **Total** | **24 real content layers** | **24** |

Hand variants are alternatives, not simultaneous duplicate hands:
- Left wrist: hand-left XOR hand-left-open.
- Right wrist: exactly one of hand-right, hand-right-open, or hand-right-point visible.
- Verify character-facing left/right against the front-facing artwork before finalizing side assignments.

Use the repository's `psd-master-authoring-spec.json` and `authoring-layer-worksheet.json` as detailed layer-name/order references.

## 5. Current verified baseline — do not misreport

The four PSD candidates in the Library were structurally inspected in read-only copies. Each contains **one actual layer record**, not 24. The file named `Pak-Guru-Aidan-Provisional-2Layer-PSD.psd` is not a two-layer PSD. The Working Master candidate has a one-byte-short layer-and-mask section/global-mask length boundary and is not accepted for production intake.

Therefore, as of this handoff:
- A genuine 24-layer/five-group production PSD is **not yet accepted or verified**.
- The final 24-PNG export pack is **not yet accepted or verified**.
- Hidden-anatomy reconstruction is **not yet accepted**.
- Production pivots and final runtime manifest are **pending**.
- Passing CI or synthetic fixtures is not evidence that production artwork exists.

See:
- `docs/PAK_GURU_AIDAN_PSD_SOURCE_AUDIT_2026-12-01.md`
- `docs/PAK_GURU_AIDAN_PSD_PRODUCTION_HANDOFF.md`
- `docs/templates/PAK_GURU_AIDAN_PSD_ACCEPTANCE_TRACKER.json`

## 6. Work sequence — follow in order

1. **Source intake:** verify immutable canonical references, provenance, and hashes; identify the approved isolated pointing artwork.
2. **Isolated master:** prepare a full-body pointing artwork with safe margins and submit for CEO visual approval before detailed cutting.
3. **Identity QC:** compare face, hair, glasses, facial hair, costume, proportions, watch, and style against both canonical references.
4. **Hidden anatomy:** reconstruct covered continuations on editable source layers; record uncertain areas for review.
5. **PSD authoring:** create the five folders and exactly 24 semantically distinct content layers; no arbitrary silhouette slicing or blank filler layers.
6. **Native round-trip:** save, close, reopen, and inspect the actual PSD in a native-compatible editor.
7. **PNG export:** export exactly 24 aligned 900×1200 RGBA PNGs with identical origin; never crop each part independently.
8. **Binary and visual QC:** validate real binaries; inspect every layer and assembled composite over light, dark, and checkerboard backgrounds.
9. **Pivot measurement:** measure eight joints independently twice; retain measurements and evidence.
10. **Rig/runtime gate:** only after all previous gates pass, prepare the production manifest and run movement/pose tests.

## 7. Collaborator coordination rules

Every collaborator must:
- Read this handoff and the detailed production handoff before editing.
- Claim a specific task in the shared PR/task discussion before changing files.
- Work on a feature branch; do not commit directly to `main`.
- Keep source originals immutable and create versioned working copies.
- Avoid overlapping edits to the same source/artifact without coordinating first.
- Attach evidence: source path, output path, dimensions, layer/group counts, SHA-256, tool/editor version, validation output, and visual screenshots where relevant.
- Mark each tracker item as pending, blocked, passed, or rejected; include a reason and evidence link.
- Report blockers explicitly rather than silently approximating.
- Preserve failed candidates for comparison; cleanup/deletion requires CEO approval.
- Request CEO approval for visual identity changes, promotion of a candidate to canonical, paid services, merge, deployment, or release.

Suggested work ownership (assign names in the PR; these are workstreams, not invented personnel assignments):
- **PSD authoring:** native layer/group creation and hidden anatomy.
- **Visual QC:** likeness, silhouette, overlap, alpha edges, and pose comparison.
- **Export/QC engineering:** aligned PNG exports, hashes, binary validation, and pack manifest.
- **Rigging:** pivot measurement and motion tests, only after art acceptance.
- **Integration/CI:** parser and validators against real production files; fixtures remain supplementary.
- **CEO:** final visual approval and release/merge authorization.

## 8. Scope and cost controls

- FREE-FIRST: target Rp0; no paid API, subscription, asset, plugin, or service without explicit CEO approval.
- Do not divert effort into unrelated AINUN or optional feature work while a PSD production gate is active.
- Existing PSD parser/validator work may continue only where it directly unblocks or verifies the real Pak Guru Aidan PSD deliverable.
- Keep PR #12 in Draft until its own review and mergeability blockers are resolved. Do not merge it as a substitute for completing the artwork.
- No merge to `main`, deployment, or release is authorized by this note.

## 9. Definition of done

The PSD task is done only when all are true:
- [ ] CEO-approved isolated full-body pointing artwork exists.
- [ ] Native PSD opens, saves, closes, and reopens successfully.
- [ ] Exactly five correctly named groups contain exactly 24 meaningful content layers.
- [ ] Required layer names/order and hand-variant visibility rules pass.
- [ ] Hidden anatomy supports intended overlaps without holes or tears.
- [ ] Exactly 24 non-empty aligned 900×1200 RGBA PNGs are exported.
- [ ] Hashes, dimensions, alpha, and duplicate checks are recorded.
- [ ] Visual QC passes on light, dark, and checkerboard backgrounds.
- [ ] Eight pivots have repeatable measurement evidence and approval.
- [ ] Rig movement tests pass and the final manifest matches the accepted assets.
- [ ] CEO explicitly approves promotion/integration.

**If any item is pending, the production PSD is not done.**

## 10. Audit update — 2026-12-04

The latest technical audit on the isolated integration branch confirms that the provisional Aidan pack passes structural checks: 24 RGBA PNGs, 900×1200 runtime dimensions, 24 PSD content layers, five folders, eight pivot joints with 24 bindings, and deterministic 24 fps motion validation. These results are evidence for technical preflight only and do not change the production boundary in this document.

The remaining release blockers are the PSD SHA-256 discrepancy between historical evidence files, native-editor save/close/reopen evidence, independent visual review of all 24 layers and composites, hidden-anatomy and occlusion review, joint-extreme motion inspection, and explicit CEO/AINUN visual approval. Until those items have evidence and human sign-off, keep `productionReady: false` and `releaseStatus: provisional-owner-review-pending`.

The contract-draft validator for Kristoper and Asep also passes structurally, but those characters still have no approved production PSD/PNG source. Legacy SVG remains reference-only and must not be promoted.
