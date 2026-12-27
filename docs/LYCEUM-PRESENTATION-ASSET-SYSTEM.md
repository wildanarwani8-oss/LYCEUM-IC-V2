# LYCEUM | IX — Presentation Asset System

## Purpose

A reusable scene and prop system for the KELAS SANTAI PAK GURU AIDAN production pipeline. It covers 16:9 landscape lessons and 9:16 mobile lessons while keeping character identity and subtitle-safe areas consistent.

## Visual rules

- 2D cartoon vector / flat design with restrained soft 3D gradients.
- Bold dark outlines, clean silhouettes, bright harmonious solid fills, soft shadows.
- Primary brand palette: Midnight Blue and Imperial Gold.
- Supporting neutrals: white and restrained charcoal; sky blue/cyan may appear only as a secondary educational accent, never as the primary brand identity.
- Use the registered LYCEUM master logo at `public/assets/lyceum-brand/official/lyceum-official-logo.jpeg` for LYCEUM identity. Do not redraw, recolor, crop, stretch, or replace it with legacy project emblems.
- Legacy Aquila/Legio IX artwork may remain in historical/source materials, but must not be presented as the current official LYCEUM master logo.
- Educational Digital UI: transparent panels, books, stars, diagrams, timelines and interactive cards.
- Keep LYCEUM | IX spelling exact. Keep the official Aquila/Legio IX emblem intact.
- Keep faces, hands and subtitle areas clear; no decorative object may obscure essential information.

## Scene library

The machine-readable source of truth is `public/assets/presentation/scene-presets.json`.

Available existing backdrops:
- Sky studio
- Navy academic
- Frost classroom

Additional scene concepts:
- Interactive science lab
- History and civilization gallery
- Library of knowledge

Three additional original vector scene backgrounds have been created: science lab, history gallery and library of knowledge. They are first-pass backdrops and still need browser crop, contrast and export QC in both aspect ratios.

## Reusable prop families

1. Teaching: whiteboard, books, topic cards, chapter dividers, lower thirds.
2. Science: microscope, atom, molecule, telescope, gauges and lab accessories.
3. Research: magnifier, citation card, quotation panel, map and timeline.
4. Interaction: quiz panel, progress orbit, speech bubble, lightbulb, check and warning markers.
5. Brand: official LYCEUM master logo, gold title plaque, restrained academic ornaments.

Every prop should have a transparent SVG/PNG source, a manifest entry, safe-area metadata, light/dark contrast variants where needed, and a QC thumbnail. Never use unlicensed stock assets as final brand artwork.

## Character staging

- Pak Guru Aidan is the primary teacher/narrator.
- Kristoper Asnawi is a Siberian tiger cub with visible stripes and restrained Baduy-inspired accessories; stage on Aidan's shoulder when composition permits.
- Asep Sekelekton is a living skeleton in a tuxedo; use as a mobile comic partner. Do not transfer Kristoper's Baduy styling to Asep.

## Production gates

A character or prop is not production-ready merely because its metadata exists. Each character needs front, three-quarter, side and back model sheets, expression sheets, independent transparent rig layers, motion clips and a browser-rendered export test. Each background/prop needs visual review, responsive crop review, transparent edge review and export verification.

## Current scope truth

- Pak Guru Aidan: approved V1 master artwork preserved; rig-ready derivative and renderer wiring exist. Browser visual/export QC remains open.
- Kristoper Asnawi: first-pass front-view vector prototype exists; additional views, independent rig layers and runtime rig remain open.
- Asep Sekelekton: first-pass front-view vector prototype exists; additional views, independent rig layers and runtime rig remain open.
- Existing three studio backdrops are present in the application.
- Three additional scene concepts are catalogued; their artwork is not yet present.
- A reusable vector sprite sheet now contains core props (whiteboard, book, lightbulb, atom, magnifier, timeline, speech bubble and map). The larger prop catalogue still contains items that need individual production assets.
