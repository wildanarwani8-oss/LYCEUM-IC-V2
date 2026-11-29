# Pak Guru Aidan — Character Asset Pack

Status: **Stage 2 / V1 selected by CEO — first Studio rig integration committed; QC pending**

The V1 front-view artwork is the selected visual foundation. Preserve its face, hair, glasses, costume, silhouette and approved 2D cartoon appearance. Do not replace it with the V2 likeness refinement or redraw the identity without explicit CEO approval. For fidelity-critical rigging, the authoritative working master must be layered raster artwork (PSD preferred, or transparent PNG per part); existing SVGs are retained as prototypes/legacy assets during migration.

## Canonical identity
- Short black hair, neatly combed to the side
- Dark rectangular glasses
- Thin moustache and light beard
- Gentle, approachable smile
- Black suit, black buttoned vest, white open-collar shirt
- Hybrid 2D vector cartoon: bold dark outline, bright solid fills, restrained soft gradients

## Files
- `pak-guru-aidan-front.svg` — transparent 900×1200 front-view layered vector master (V1)
- `manifest.json` — stable layer IDs, pivots, anchors and review status
- `rig-spec.json` — draft hierarchy, pivots, render stack, motion presets and animation gates


- `pak-guru-aidan-rig-ready.svg` — separate working derivative; original V1 path geometry retained, paired hands split, joined leg silhouette exposed through left/right clipping layers
- `rig-ready-manifest.json` — draft layer IDs, provisional pivots, preservation notes and validation status

## Rig-ready derivative status
The derivative is a working runtime asset, **not yet a production-validated rig**. Hand paths are independently addressable. The joined leg silhouette is duplicated and clipped into left/right halves to avoid redrawing the approved shape; inspect the center seam at x=450. Pivots remain provisional. XML parsing and layer rasterization are implemented in the browser loader; visual comparison, export inspection and build/typecheck remain outstanding.

## Layer contract
Named top-level groups are the stable source IDs. The V1 master remains a grouped vector source. The derivative exposes separate hand and leg layers and maps existing arm groups to runtime transforms; some joint geometry is still coupled and requires visual QC.

## Rigging sequence
1. Preserve and freeze the V1 visual master.
2. Split paired limbs/hands and verify pivots against the rendered artwork.
3. Validate back-to-front render ordering in the target renderer.
4. Create eye/eyelid and mouth/viseme assets without altering the base likeness.
5. Validate the transparent per-layer renderer and joint pivots in the browser.
6. Test idle, talking, explanation and welcome poses in preview and exported frames.

## Review gates
- CEO approval of the V1 visual identity remains the design gate.
- Rig blueprint and pivots require visual validation; values are initial estimates.
- Viseme artwork and Indonesian voice-to-viseme mapping are not implemented yet.
- The initial renderer is connected to preview and frame export on the feature branch; production rollout remains gated by animation QC and CEO approval.

## Important
Do not silently replace the approved portrait in the Studio. Do not merge this branch into `main` without explicit CEO approval.


## Runtime integration status

The Studio canvas loads `pak-guru-aidan-rig-ready.svg` as independently rasterized named layers through `src/animation/pakGuruAidanSvgRig.ts`. The same `renderStudioFrame` path is used by live preview and frame export, so both use the same deterministic layer transforms when the rig loads. Current motion mapping includes head sway/tilt, subtle alternating arm and forearm movement, hand follow-through, leg sway, blink overlay and audio-energy mouth opening.

If the rig asset cannot be fetched, parsed or rasterized, Studio falls back to the existing reference-portrait renderer. This integration is an initial runtime pass, not a claim of production validation: visual comparison at 16:9 and 9:16, browser testing, export-frame inspection, arm/leg pivot refinement and build/typecheck remain required. Portrait-calibrated blink and mouth overlays are now disabled on the SVG path to avoid duplicating the rig's own facial animation. The split-leg seam and provisional joint pivots remain known review points. The V1 master SVG and its manifest remain untouched.


## Automated validation

The feature branch now includes a GitHub Actions workflow at `.github/workflows/ci.yml`. It installs dependencies with Bun, runs the TypeScript check (`bun run lint`), executes deterministic character-motion assertions (`bun run validate:motion`), and runs the Vite production build (`bun run build`). The first workflow result is pending; this does not replace browser QC of preview/export parity or limb pivots.


## Raster-first production direction

- **Master:** layered PSD with separately named parts is preferred.
- **Alternative:** transparent PNG files per independently controlled part, with a manifest for dimensions, pivots, anchors and z-order.
- **Rigging:** animate the raster layers; preserve the approved illustration's original pixels and details. Do not use the current SVG derivative as a replacement for a raster master.
- **Legacy:** keep `pak-guru-aidan-front.svg` and `pak-guru-aidan-rig-ready.svg` intact for reference and fallback while the raster path is developed. Do not delete them during migration.
- **Final video:** MP4 H.264 preferred; H.265 or WebM may be supported after export validation.

**Migration status:** the approved Library source `Lembar Karakter Kelas Santai.png` has been located and inspected (1536 × 1024 px composite character sheet). It provides the official likeness, turnarounds, expressions and pose references, so it can now guide independent reconstruction without another upload. It is not a layered high-resolution master and does not contain clean isolated pixels for every body part. The repository still does not contain a layered PSD or complete transparent PNG-per-part master. The raster pipeline is prepared in code, but production artwork creation and visual approval remain outstanding.


## Official source reference located

The approved composite character sheet is available in the user's Library as `Lembar Karakter Kelas Santai.png`. Use its large Pak Guru Aidan hero artwork as the primary likeness reference and the turnaround, expression, action-pose and palette panels as supporting references. Do not treat small panel art as high-resolution source pixels or stretch the whole sheet into the character rig. Any reconstructed parts must preserve the approved face, glasses, hair, facial hair and black-suit/vest/white-shirt identity. Hidden anatomy and joint overlaps require deliberate reconstruction and visual review.
