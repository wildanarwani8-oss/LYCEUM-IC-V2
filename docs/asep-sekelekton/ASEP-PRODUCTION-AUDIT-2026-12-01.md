# Asep Sekelekton — Production Audit
Date: 2026-12-01
Project scope: Asep Sekelekton only. Pak Guru Aidan and Kristoper are explicitly out of scope.

## Repository baseline
- Repository: `wildanarwani8-oss/LYCEUM-IC-V2`
- Working branch: `ainun/phase-2-integration`
- Latest repository commit observed during this audit: `bfa39992aa716bca769d7059b05619193fe1e41c`
- Canonical source inspected: `public/assets/characters/asep-sekelekton/asep-sekelekton-front.svg`
- Source blob SHA: `d81c9801a2aa6401e4c6730bb41893431376df84`
- Source canvas: SVG viewBox `0 0 600 900`

## Verified baseline facts
The source SVG contains seven top-level semantic groups:
1. `legs`
2. `arms`
3. `ribcage`
4. `tuxedo`
5. `skull`
6. `jaw`
7. `bowtie`

The artwork depicts an ivory skeleton wearing a dark navy tuxedo, a light shirt front, and a red bowtie. The existing runtime loader expects the seven group IDs above. The existing motion code provides prototype bob/head-tilt/appendage-swing/jaw-open behavior.

## Production gate status
| Gate | Status | Evidence / reason |
|---|---|---|
| Source SVG baseline located | PASS | Exact repository path and blob SHA recorded above |
| Seven-group SVG structure | PASS | Source XML inspected; IDs listed above |
| Existing runtime loader compatibility | PASS (prototype only) | Loader expects the seven IDs |
| Independent anatomy layers | BLOCKED | Arms and legs are combined groups; no independent upper/lower segments, hands, feet, or articulated fingers |
| Hidden anatomy / occlusion reconstruction | NOT VERIFIED | Source is a single front-view composite; concealed bone/joint geometry is not established |
| Tuxedo garment separation | NOT VERIFIED | Tuxedo and ribcage overlap; garment panels/backing are not independently authored |
| Dual-measured pivots (<=1 px agreement) | NOT DONE | Existing renderer constants are provisional, not independent measurements |
| Animation stress tests at joint extremes | NOT DONE | Prototype motion helper is not proof of independently articulated geometry |
| PSD editable master | ABSENT / NOT VERIFIED | No accepted layered PSD was verified |
| AI editable master | ABSENT / NOT VERIFIED | No accepted Illustrator master was verified |
| CDR editable master | ABSENT / NOT VERIFIED | No accepted CorelDRAW master was verified |
| Transparent PNG part exports | NOT DONE | No production part-export set was verified |
| Full visual + technical QC | HOLD | Upstream anatomy, pivot, master, and export gates remain open |
| MASTER handoff | HOLD | Must remain on hold until all required gates pass |

## Production constraints
- PSD, AI, and CDR are the required editable production-master formats.
- PNG is only for transparent part exports and previews; it is not the editable master.
- Preserve the approved Asep identity, skeletal proportions, tuxedo, navy/ivory/red palette, and distinctive details.
- Do not alter Pak Guru Aidan or Kristoper.
- Do not mark QC accepted or hand off to MASTER until every required gate has evidence and passes.

## Next executable work
1. Establish and inspect the canonical full-resolution Asep reference(s) available in the repository before redrawing concealed geometry.
2. Author genuinely independent semantic parts: skull/cranium, jaw/teeth, neck, ribcage, pelvis, left/right upper arms, left/right forearms, left/right hands, tuxedo jacket fronts/back, shirt, bowtie, left/right upper legs, left/right lower legs, and left/right feet/shoes.
3. Reconstruct hidden anatomy behind garment and limb overlaps; do not crop the flattened composite into fake independent parts.
4. Establish pivot coordinates with two independent measurements and retain evidence; require <=1 px agreement.
5. Build PSD, AI, and CDR masters, then export transparent PNG parts/previews from those masters.
6. Validate alpha, canvas registration, layer semantics, pivots, occlusion, silhouette, clipping, joint extremes, and export/master parity.
7. Only after all gates pass, publish the verified asset set and handoff evidence to MASTER.

## Status
**PROTOTYPE BASELINE VERIFIED — PRODUCTION ART NOT YET ACCEPTED — MASTER HANDOFF HOLD.**
This audit records the actual inspected state; it does not claim that production layers, editable masters, exports, or final QC have been completed.


## Follow-on construction work — 2026-12-01
A semantic SVG construction draft was added:
- Path: `public/assets/characters/asep-sekelekton/asep-sekelekton-rig-draft.svg`
- Commit: `96e162580135bb1bb8d3be797676a235c63ee9db`
- Blob SHA: `116519aefbe8104c1adcd8bdbeee4722c0b2cdaa`
- Canvas: 600 × 900.
- Contains 22 uniquely named top-level semantic groups: left/right upper legs, left/right lower legs, left/right feet, provisional hidden pelvis, ribcage core, neck, left/right upper arms, left/right forearms, left/right hands, jacket back, shirt front, left/right jacket fronts, bowtie, skull cranium, and lower jaw.
- Structural checks performed after fetching the committed file: 22 group IDs; 22 unique IDs; balanced group open/close tags; expected 600 × 900 viewBox; required semantic group IDs present.

### Draft limitations — do not promote to accepted master
- This is a vector construction draft derived from the one front-view prototype, not an approved final redraw.
- Hidden pelvis, joint overlaps, and extended bone geometry are provisional reconstruction, not verified against a second reference.
- Group structure was checked from fetched source text; native-app rendering, pixel-edge inspection, and visual sign-off have not been performed.
- Pivot values in data attributes are placeholders for rig planning, not measured production pivots.
- No PSD, AI, CDR, or transparent PNG production export has been created or verified.
- Animation stress tests and MASTER handoff remain HOLD.


## Follow-on articulation work — 2026-12-01 (second pass)
Updated semantic draft:
- Path: `public/assets/characters/asep-sekelekton/asep-sekelekton-rig-draft.svg`
- Commit: `20ae9823860642db3d16c2dededae242b52b2a19`
- Blob SHA: `7ff8208c5d336aad2549e277f1bd7292d71106ad`
- Group count increased from 22 to 38, all IDs unique.
- Added independent left/right upper and fore tuxedo sleeve panels; left/right white cuffs; left/right palms; ten individually addressable finger groups (thumb, index, middle, ring, little finger on each hand).
- Added a second narrow strut path to each forearm and lower leg as a provisional paired-bone visual cue.

### Post-commit source checks
The committed SVG was fetched back from the target branch. Checks passed for: root SVG and 600 × 900 viewBox, 38 group tags, 38 unique group IDs, balanced group open/close tags, all required sleeve/cuff/palm/finger IDs present, and no external HTTP(S) references.

### Remaining limitations
- These additions are construction geometry only. They have not been compared against a second canonical view, and finger proportions / phalange articulation / sleeve silhouettes remain provisional.
- The added sleeve groups and finger groups are not yet integrated into the runtime loader or animation controller; current loader still targets the original seven prototype groups.
- No native Illustrator/Inkscape rendering or pixel-level visual review was performed in this pass.
- No independent dual pivot measurement, PSD/AI/CDR master, transparent PNG export pack, animation stress-test evidence, or reviewer signoff exists yet.
- QC remains IN PROGRESS / NOT ACCEPTED; MASTER handoff remains HOLD.


## Loader integration and occlusion pass — 2026-12-01 (third pass)
- Added `ASEP_ARTICULATION_LAYER_ORDER` with 38 explicit top-level semantic groups, ordered back-to-front for Canvas compositing.
- Added `loadAsepArticulationRig()` targeting `asep-sekelekton-rig-draft.svg`.
- Preserved the existing `ASEP_LAYER_ORDER` and `loadAsepRig()` seven-group prototype contract. This avoids silently changing current renderer consumers before the expanded rig is reviewed and migrated.
- Loader fetches each named root group independently, cloning SVG defs into each isolated SVG image.
- Structural cross-check after fetching both files from GitHub: 38 loader entries; 38 SVG groups; every loader ID exists; every SVG group is covered; no duplicate order entries; legacy loader remains present; new loader points to the draft SVG.

### Occlusion / compositing review (source-structure only)
Intended stack order is: lower limbs and pelvis; ribcage/neck; arm bones and palms; jacket back and shirt; jacket fronts; sleeve segments; cuffs; fingers; bowtie; cranium and jaw. This makes garment panels cover concealed torso/limb construction, sleeves cover arm bones, and cuffs/fingers sit above sleeve ends. This is a reasoned ordering from SVG group geometry, not a pixel-level rendered occlusion signoff. In particular, palm and finger overlap, jacket/upper-leg seam coverage, and rotated elbow/wrist seams still require visual render review.

### Dual pivot preparation
- Added `docs/asep-sekelekton/ASEP-PIVOT-REGISTER-2026-12-01.md`.
- Register lists candidate joint anchors for shoulders, elbows, wrists, hips, knees, ankles, jaw hinges, and neck.
- Each production pivot requires two independent passes with <=1.0 SVG-unit agreement and evidence metadata.
- Candidate coordinates are geometry-derived draft anchors only. Existing `data-pivot` values are not approved and some do not coincide with candidate geometry anchors. They must not be consumed as runtime pivot truth.

### Current gate status
- Loader source integration: PASS (structural checks only; no browser runtime execution yet).
- Layer-order mapping completeness: PASS (38/38 IDs mapped).
- Occlusion: PROVISIONAL / VISUAL REVIEW REQUIRED.
- Dual pivot measurements: PREPARED / NOT MEASURED.
- Animation motion tests, native editable masters, transparent exports, full QC, and MASTER handoff: HOLD.


## Static validation and pivot discrepancy pass — 2026-12-01 (fourth pass)
- Added `scripts/validate-asep-svg-rig.ts` and package command `bun run validate:asep-svg-rig`.
- The script checks 38 unique SVG group IDs, 600 × 900 viewBox, balanced group tags, exact 38/38 loader-to-SVG ID mapping, preservation of the seven-group legacy loader, required back-to-front ordering constraints for jacket/sleeves/cuffs/fingers/bowtie/jaw, numeric provisional pivot metadata, and finite coordinate transforms over a ±45° sanity sweep.
- This is a static source validator. It is not a browser run, rasterized visual review, actual collision/occlusion simulation, or animation stress test. The command has been committed but has not been executed in this environment; do not report it as passing.

### Pivot metadata discrepancy findings
A source-coordinate comparison of `data-pivot` metadata with nearby geometry landmarks found material discrepancies:
- Left shoulder/upper arm: metadata (190,350), bone start (190,330), delta 20.0.
- Right shoulder/upper arm: metadata (410,350), bone start (410,330), delta 20.0.
- Left upper-leg/hip: metadata (300,635), bone start (245,625), delta 55.9.
- Right upper-leg/hip: metadata (355,635), bone start (355,625), delta 10.0.
- Both upper sleeves: metadata y=350 while sleeve geometry begins at y=330, delta 20.0.
- Jaw hinge midpoint: metadata (300,282), hinge-marker midpoint (300,280), delta 2.0.

These are metadata-vs-vector-geometry discrepancies, not independent canonical-reference measurements. No runtime pivots were changed. The left upper-leg mismatch is a blocking issue requiring anatomical anchor review before any motion integration.

### Visual and motion validation attempt
The connected GitHub file reader can inspect source text but does not provide a local raster/browser execution environment in this session. A direct local fetch/render attempt was unavailable. Therefore no visual proof image, browser rasterization, alpha/seam inspection, or joint-extreme render was produced. Keep these gates explicitly NOT RUN / HOLD rather than infer them from source order.

### Current gate status (fourth pass)
- Source structure and loader mapping: READY FOR STATIC VALIDATOR; not runtime-tested.
- Static occlusion invariants: encoded in validator; not executed.
- Visual occlusion and rotated joint seam review: NOT RUN / HOLD.
- Dual independent pivot measurements: NOT DONE / HOLD; only metadata discrepancy audit completed.
- PSD/AI/CDR masters, transparent production PNGs, full motion stress tests, production QC, and MASTER handoff: HOLD.


## Pivot overlay and isolated renderer bridge — 2026-12-01 (fifth pass)
### Artifacts added
- `public/assets/characters/asep-sekelekton/asep-pivot-coordinate-overlay.svg`: transparent overlay with amber markers for all 38 current metadata pivots and cyan markers for six provisional geometry-origin candidates (both shoulders, both upper sleeves, both upper-leg/hip anchors).
- `src/animation/trio/drawAsepArticulationRig.ts`: separate Canvas renderer for the 38-group rig. It draws full-canvas layer images back-to-front and applies optional per-layer radian rotations about a candidate pivot map.
- `src/animation/trio/drawAsep.ts`: exports `drawAsepSekelektonSvgRig()` as an isolated bridge to the new renderer. The existing `drawAsepSekelekton2D()` path and all existing callers remain unchanged; no automatic switch-over has occurred.
- `scripts/validate-asep-articulation-renderer.ts` and package command `bun run validate:asep-articulation-renderer`: static checks for all 38 pivot entries, overlay markers, candidate correction markers, shared canvas origin, rotation plumbing, and bridge export.

### Pivot follow-up
The isolated renderer uses candidate corrections for the left/right shoulder and upper-leg anchors (and corresponding upper sleeves) rather than the known-discrepant metadata values. All remain draft-only. No SVG `data-pivot` attribute was rewritten, and no Pass A / Pass B evidence exists. The renderer's candidate map is not a production manifest.

### Integration and validation boundary
- The new renderer is exposed through the existing Asep renderer module but is opt-in; current call sites are intentionally not migrated until QC passes.
- A source-level validation script is committed but was not executed in this environment.
- The coordinate overlay has been authored and committed, but no browser-rendered composite screenshot or pixel inspection was possible here.
- No actual Canvas/browser raster test, rotated seam/occlusion proof, alpha inspection, or independent two-pass pivot measurement was completed.
- MASTER remains HOLD. Existing Pak Guru Aidan and Kristoper files were not modified by this pass.

### Gate status after fifth pass
- 38-layer source/loader mapping: previously structurally verified.
- Pivot discrepancy overlay: CREATED; visual review PENDING.
- Candidate pivot corrections: wired only into isolated draft renderer; NOT APPROVED.
- Isolated renderer bridge: COMMITTED; call-site migration NOT PERFORMED.
- Runtime Canvas/rotation test: NOT RUN.
- Visual occlusion and seam QC: NOT RUN.
- Independent dual pivot measurement: NOT DONE.
- PSD/AI/CDR masters and production exports: NOT CREATED / HOLD.
- MASTER handoff: HOLD.


### Renderer smoke-test enhancement — 2026-12-01
The articulation validator now imports the isolated renderer and executes it against a recording Canvas context with 38 tagged image stubs. When run, it checks the exact 38-layer draw order and that six requested rotations (left/right shoulder, elbow, wrist) invoke the expected transform path and candidate pivot translations. This is a Canvas API call smoke test only: it does not rasterize, sample alpha, or assess pixel occlusion. The script remains unexecuted in this session.
