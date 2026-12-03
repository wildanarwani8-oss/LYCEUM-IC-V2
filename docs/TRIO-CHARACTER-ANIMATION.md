# LYCEUM | IX — Trio Character Animation

## Scope

This branch introduces the first code foundation for **KELAS SANTAI PAK GURU AIDAN** using a Hybrid 2D style: clean 2D vector/cartoon forms with restrained soft gradients, dimensional shading and secondary motion.

This branch now includes first-pass front-view SVG artwork for Kristoper and Asep, browser SVG layer loaders, and basic deterministic companion motion in the shared Studio preview/export renderer. These are prototype rigs, not final approved multi-view production character packs.

## Character locks

- **Pak Guru Aidan:** the CEO-supplied portrait is the authoritative face reference. Preserve face shape, side-combed short black hair, dark rectangular glasses, thin moustache/beard and gentle smile. Default outfit: black suit, black vest and white open-collar shirt.

- **Kristoper Asnawi:** Siberian tiger cub, not a generic cat. Orange fur, visible dark stripes across head/body/limbs/tail, cream muzzle/belly, whiskers, ears and claws. Small woven iket/headband and simple bead necklace are restrained Baduy-inspired accents. Default staging: on Aidan's shoulder when composition permits.

- **Asep Sekelekton:** living, mobile skeleton in a tuxedo. Jaw and skull provide expressive comedy. No Baduy costume elements.

## Model-sheet deliverables

For each character, artwork must include front, three-quarter, side and back views; neutral, happy, laughing, thinking, surprised, confused and speaking expressions as applicable; and a consistent scale/anchor guide.

## Rigging contract

Layered transparent assets should separate the head, torso, limbs, hands/paws, eyes, eyelids, mouth and costume details. Character-specific parts include Aidan's glasses and mouth visemes, Kristoper's striped tail/ears/headband/beads, and Asep's jaw/skull/tuxedo.

Do not approximate missing artwork with unrelated stock images. Until approved layered artwork is available, use neutral placeholders and label previews as prototypes.

## Motion contract

- Preview/export baseline: 24 fps.

- Deterministic motion is evaluated from timeline time, not wall-clock randomness.

- Keep idle breathing, subtle head sway and timed blink restrained.

- Use gesture, point, wave, walk, hop, laugh and reaction primitives where supported.

- Audio RMS may drive provisional mouth openness. Phoneme/viseme lip sync remains a separate future milestone.

## Integration plan

1. Keep the current StudioCanvasStage renderer and video pipeline intact.

1. Adapt its frame renderer to consume the pure pose output from `src/animation/characterMotion.ts`.

1. Add layered sprite/rig asset loading only after approved transparent assets are available.

1. Add trio scene layout and dialogue/turn-taking controls.

1. Integrate per-character voice and viseme timing, then verify rendered MP4.

## QC checklist

- [ ] Face likeness approved against the CEO's reference portrait.

- [ ] Aidan glasses, hairstyle, facial hair and black outfit consistent across views.

- [ ] Kristoper tiger stripes visible in every view and pose.

- [ ] Asep remains a living skeleton and wears a tuxedo in every view.

- [ ] Front/three-quarter/side/back proportions match.

- [ ] No clipping at shoulder, elbow, wrist, hip, knee, jaw or tail pivots.

- [ ] Motion is deterministic at 24 fps and has no sudden position jumps.

- [ ] Audio, mouth motion and subtitles are measured against the same timeline.

- [ ] Exported MP4 decodes cleanly and duration/frame count are verified.

- [ ] Brand spelling is **LYCEUM | IX** in all new UI and artwork.

## Current prototype status and known limitations

Pak Guru Aidan has the approved V1 master plus a rig-ready derivative and renderer wiring. Kristoper and Asep now have first-pass front-view SVG layers and simple deterministic movement, but need three-quarter/side/back model sheets, refined pivots, richer facial controls, and browser visual QC. Existing audio-energy mouth motion is provisional and does not provide phoneme-level accuracy.

## Production migration checkpoint — 2026-12-03

- **Pak Guru Aidan:** provisional 24-layer PSD and 24 aligned 900×1200 RGBA runtime PNGs are present. Manifest, PNG/PSD binary checks, pivot evidence, dependency-cycle audit, side adapter, motion validation, lint and build have passed for the current provisional package. This is **technical validation passed**, not owner approval. Visual review by AINUN/owner remains pending; `productionReady` remains `false` and the release status remains `provisional-owner-review-pending`.
- **24 fps timeline:** deterministic frame sampling is covered by `scripts/validate-character-motion-24fps.ts`; the current test evaluates 240 frames per motion over 10 seconds at 24 fps, compares two identical evaluations, checks finite values and motion bounds, and rejects unexpected per-frame deltas. The result is pass for the tested Aidan motions.
- **Kristoper Asnawi:** migration to production PSD/PNG is blocked pending approval of the draft layer contract and an approved isolated artwork source. The legacy front-view SVG remains a prototype/reference and must not be treated as a production raster rig. Draft contracts are stored at `public/assets/characters/kristoper-asnawi/raster-layer-contract-draft.json` and `pivot-spec-draft.json`; pivot coordinates remain intentionally unmeasured.
- **Asep Sekelekton:** migration remains blocked for the same source-artwork and production-contract gates. The legacy front-view SVG is not a PSD master, transparent runtime pack, or accepted rig.
- No Kristoper or Asep production PSD/PNG, runtime manifest, accepted pivot evidence, or production-ready claim has been created in this checkpoint.
