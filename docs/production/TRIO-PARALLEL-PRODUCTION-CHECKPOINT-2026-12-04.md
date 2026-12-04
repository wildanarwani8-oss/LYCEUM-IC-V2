# LYCEUM | IX — Trio Parallel Production Checkpoint
Date: 2026-12-04 (Asia/Jakarta)
Repository: `wildanarwani8-oss/LYCEUM-IC-V2`
Production branch: `ainun/trio-parallel-production-2026-12-04`
Branch base: `main` at `08f828b63047a9ea6f2b7f2310c110689add45a9`
Status: PARALLEL INTAKE VERIFIED / ARTWORK AUTHORING AND ACCEPTANCE STILL IN PROGRESS

## CEO scope and governance
- Execute Pak Guru Aidan, Kristoper Asnawi, and Asep Sekelekton concurrently.
- Keep all work isolated on this branch. Do not merge, deploy, release, publish, or write to main.
- FREE-FIRST / Rp0. No paid APIs, tools, assets, subscriptions, or hosting.
- Preserve original references and candidate assets byte-for-byte; never overwrite or silently substitute.
- Candidate A remains the only authorized Kristoper production direction. Candidate B is excluded.
- Final visual acceptance remains with the CEO. Technical production authorization is not visual sign-off.
- Do not mark any character complete until the shared acceptance gate is passed.

## Repository branch reconciliation
The prior trio production branch `ainun/trio-final-psd-production` is 3 commits ahead and 4 behind `ainun/phase-2-integration`; it is not a safe current integration base.
The prior Kristoper branch `ainun/kristoper-asset-production` is 10 commits ahead and 82 behind `ainun/phase-2-integration`; do not build the current production package on this stale branch.
The default branch `main` is the current repository baseline. This production branch was created directly from the observed main head above. No merge or deployment was performed.

## Track A — Pak Guru Aidan
### Verified source intake
- `Pak-Guru-Aidan-Source-Intake-QC-2026-12-02.zip` materialized from Library.
- Archive SHA-256: `d3a5665c2e7a5179a39f1411ff6a057b308e5330344d366067e425523c8e56fc`.
- Approved poster reference 1: `Poster_Karakter_Kelas_Santai_Pak_Guru_Aidan_00ecfac2.png`, SHA-256 `00ecfac25e1b6180216b70c84eb7813fab548705679608c2d5f6f4123e706c75`.
- Approved poster reference 2: `Poster_Karakter_Kelas_Santai_Pak_Guru_Aidan_1__ba2e47b2.png`, SHA-256 `ba2e47b2a3cf399132f689cdd98af22a67e3a7a5bf711fec9a2b3587d843bfbc`.
- Working pointing cutout: 900x1200 RGBA, SHA-256 `9b98c20dff6260ac8f69024ed349c5091a6fe2a95cf2e7d0078f4d471cd3c928`.
- The repository's current PSD spec confirms the two poster images are co-equal canonical identity references; the former Lembar sheet is archived supporting material, not current canonical authority.
### Status / blockers
- Working cutout is a single flattened whole-character source, not semantic body parts.
- 24 true internal masks, hidden anatomy reconstruction, editable native PSD, 24 aligned PNG exports, evidence-backed pivots, and visual/editor round-trip QC remain unproduced.
- Existing PSD drafts must not be represented as final layered masters; prior audits found one real content layer.
- Next: derive a layer-by-layer contour/reconstruction worksheet from both canonical posters plus the pointing cutout; do not create guessed anatomy or pivots.

## Track B — Kristoper Asnawi
### Verified source intake
- Candidate A review archive SHA-256: `4d58b6614e290cf6402960a66e81a27be410e61f9feba0485f443eb5dec1a98b`.
- Candidate A source image: `Kristoper-frontview-candidate-A.png`, 1024x1536 RGBA, SHA-256 `be62c903b74c779df1457799d613f7edb3a28d413aa2c79aa0007de625d16417`.
- Candidate A contour-QC archive SHA-256: `41215b1936566269408740737aa426193ea6a2c6a75ef6ae50ad02e649e804de`.
- Approved Master Character Sheet: `Lembar Karakter Master Kelas Santai.png`, SHA-256 `249c7ed01d4366c2d42f2face62ea52eb12f05baf65c06a8e1d47c354efae67f`.
- Secondary trio sheet: `Lembar Karakter Trio Kelas Santai.png`, SHA-256 `d0baf248f311280c41bbaf033c1c32d52a685d550013b55e48b13f06cea9231e`.
### Status / blockers
- Candidate A is the sole production direction/basis; Candidate B remains excluded. Candidate A's intake manifest explicitly labels it CONCEPT REVIEW ONLY, not approved production art or animation-ready.
- Candidate A is a flattened full-body image with dark halo/background fringe; alpha extrema are 0–254, with no fully opaque pixels and nonzero alpha reaching the left canvas edge. The contour QC package reports 808,011 nonzero pixels, all semi-transparent. Its existing alpha is not body-part segmentation and cannot be globally thresholded into final masks.
- Compare/revise Candidate A against the current CEO-approved master reference before final visual lock; preserve Candidate A unchanged as the reference candidate.
- 24 proposed semantic layers are planning only. Hidden tail root, thighs, torso, arms, head under headwear/facial features, and clothing overlaps need authored reconstruction.
- Next: inspect contour-QC evidence, correct fringe without eroding fur tips, lock occlusion/z-order, then create genuine editable layers and aligned PNG exports.

## Track C — Asep Sekelekton
### Verified source intake
- The current main-branch character manifest identifies the CEO-approved Phase 1 poster and Master Character Sheet in Library as the source of truth.
- The shared Master Character Sheet is available and verified: 1672x941 RGBA, SHA-256 `249c7ed01d4366c2d42f2face62ea52eb12f05baf65c06a8e1d47c354efae67f`. It visibly includes Asep's full-body tuxedo character and multiple expressions.
- The trio sheet is also available as a secondary source: SHA-256 `d0baf248f311280c41bbaf033c1c32d52a685d550013b55e48b13f06cea9231e`.
### Status / blockers
- The older trio intake JSON's expected `2b3ff815...` source hash conflicts with the current main-branch manifest's source-of-truth declaration. Do not treat the old hash as canonical without reconciliation.
- The accessible master sheet is a composite reference sheet, not a high-resolution isolated full-body source. It is enough to lock identity and plan segmentation, but not enough by itself to claim a final full-resolution rig.
- Preserve ivory living-skeleton anatomy, expressive skull/jaw, black tuxedo, white shirt, black bow tie, and dark eye sockets. No Baduy styling.
- Next: isolate the Asep reference region for review only, compare the secondary trio sheet, resolve the exact canonical source file/hash from the approved Phase 1 poster/master source set, and then author complete anatomy. The previously truncated lower-leg cutout remains rejected.

## Shared technical acceptance gate
For each character, require:
1. Editable native PSD with meaningful semantic layers/groups and source provenance.
2. Hidden overlaps/anatomy reconstructed wherever articulation requires them.
3. Full-canvas, origin-aligned transparent RGBA PNG exports for every independent control.
4. Composite parity against the editable master.
5. SHA-256, dimensions, alpha, uniqueness, and layer mapping manifest.
6. Pivot measurements taken from final artwork with two independent measurement passes; no guessed coordinates.
7. Deterministic 24 fps motion stress tests on light, dark, and checkerboard backgrounds.
8. Native editor open-save-close-reopen verification where the editor route is available.
9. CEO visual approval as a separate final gate.

## Tooling constraint observed
The current execution environment has Inkscape and ImageMagick, plus Pillow/OpenCV/NumPy. No GIMP/Krita executable or PSD authoring Python package was detected in the inspected environment. Inkscape/ImageMagick alone are not being claimed as a verified native PSD authoring/editor round-trip route. Do not create a nominal PSD by relabeling a flattened image or by writing fake layer metadata. Before final PSD authoring, establish a free native-editor route that can actually reopen and save the layered PSD.

## Current state
- Reference archives and image hashes above were materialized/recomputed in the active workspace.
- The production branch has been created from current main.
- This checkpoint records intake and production blockers; it is not a completed PSD/PNG deliverable.
- No PR was merged, no deployment/release/publish occurred, no paid service was activated, and main was not modified.

## CI observation after checkpoint commits
- Push workflow run #356 (`47289831777`) failed in the unrelated `AINUN TTS License Gate` workflow.
- Push workflow run #357 (`47289956249`) also failed in the same workflow.
- The failing step is `scripts/test-ainun-tts-dispatch-audit.ts`, assertion at line 67: `video narration route gates before worker-backed synthesis queue`.
- Registry validation, offline policy fixtures, provider catalog audit, and provider-selection integration passed before that failure.
- This workflow does not validate trio artwork, PSD authoring, PNG exports, or visual QC. No trio-specific CI result is inferred from it. The TTS failure is recorded for separate remediation; this character-production branch does not change unrelated TTS code.
