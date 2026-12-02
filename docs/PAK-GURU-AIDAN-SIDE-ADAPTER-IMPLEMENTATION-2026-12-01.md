# Pak Guru Aidan — Side Adapter Implementation Checkpoint

Date: 2026-12-01  
Branch: `ainun/phase-2-integration`  
Status: adapter code and fixtures committed; test execution pending; artwork authoring remains gated.

## Implemented

- Added `src/animation/pakGuruAidanSideAdapter.ts`.
- Preserved all 24 legacy raster layer IDs, paths, draw order, joint keys and CharacterPose channel names.
- Added semantic metadata for all 24 IDs. Anatomical sides for the two legs remain explicitly unresolved pending direct source evidence.
- Added a pointing-chain semantic description for the existing pose channels.
- Exposed additive `layerSemantics` metadata from the raster rig loader; existing image keys and pivot values are unchanged.
- Added `scripts/validate-aidan-side-adapter.ts` and package script `validate:aidan-side-adapter`.

## Critical conflict retained as an explicit blocker

The pointing hand layer is `hand-right-point`, anatomically tagged as character-right, but its legacy pivot binding is `wrist-right`. The legacy joint-side adapter interprets `wrist-right` as character-left based on the other arm chain. The pointing-hand entry therefore carries `pivotSemanticConflict: true` and resolves to `unresolved-legacy-wrist-right`, not a fabricated right-wrist pivot.

This is intentional: no pivot coordinate or legacy key has been silently swapped. Resolve the pointing-hand wrist association from the canonical pointing poster and approved separated artwork before creating a runtime manifest or final pivots.

## Fixture coverage

The new script asserts:
1. exact 24/24 layer-ID coverage and no missing/extra IDs;
2. every legacy pivot key still matches the original raster loader contract;
3. semantic mapping for shoulder/elbow/wrist joints;
4. pointing pose chain and legacy storage IDs;
5. unresolved pointing-hand wrist conflict remains visible;
6. actual point pose still raises the existing right-side motion channels, selects point-hand state, and does not blend open-hand state.

## Test status

The test file and package command are committed. **Execution has not been verified in this environment**: no Bun executable or repository dependency installation is available here, and the commit has no associated GitHub Actions workflow run. Therefore no test pass is claimed. Run `bun run validate:aidan-side-adapter` in the project environment before proceeding.

## Artwork / PSD gate

Do not start pixel separation, hidden-anatomy painting, 24 PNG export, pivot measurement or runtime manifest creation until the fixture command passes. Candidate B remains provisional; both canonical posters remain immutable co-equal references. No PSD or new artwork was created in this checkpoint. No SVG final artwork, paid dependency, deployment or merge to main.
