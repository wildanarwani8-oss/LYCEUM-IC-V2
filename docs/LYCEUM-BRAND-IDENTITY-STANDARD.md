# LYCEUM | IX — Brand Identity Standard

**Status:** BRAND-01 baseline · **Master logo:** MASTER / LOCKED

## Canonical master asset

- Repository: `wildanarwani8-oss/LYCEUM-IC-V2`
- Path: `public/assets/lyceum-brand/official/lyceum-official-logo.jpeg`
- Runtime URL: `/assets/lyceum-brand/official/lyceum-official-logo.jpeg`
- The registered file is the single source of truth for LYCEUM identity.
- Do not redraw, reconstruct, recolor, crop, stretch, simplify, or overwrite the master file. Do not create competing master copies.

## Required palette

- **Primary:** Midnight Blue and Imperial Gold.
- **Supporting neutrals:** white and charcoal.
- **Secondary accent:** sky blue/cyan may be used for educational diagrams, science scenes, and interface feedback, but must not replace the primary brand palette.

## Usage rules

1. Use the canonical master logo for LYCEUM headers, app identity, favicon/social preview, presentations, posters, documents, and publication artwork.
2. Preserve original proportions, colors, symbol, and wording. Use `object-fit: contain` / equivalent containment; never stretch.
3. Maintain clear space and sufficient contrast. Do not place text or decorative elements over the logo.
4. AINUN CORE emblem is a separate internal identity and must not replace the LYCEUM logo.
5. Legacy Aquila/Legio IX files and references are historical/project assets only. Preserve them for provenance; do not delete or treat them as the current master logo.
6. Character artwork and character-production QC remain governed by their own manifests and are not approved by this brand-reference update.

## Runtime integration

The shared runtime logo constant is `OFFICIAL_ASSETS.aquilaLogo` in `src/types/studio.ts`; its legacy property name is retained for compatibility, but it now resolves to the canonical LYCEUM master asset. HTML favicon, Apple touch icon, and social preview use the same canonical asset.

## Scope and verification

BRAND-01 updates references and documentation only. It does not modify the master image bytes, delete legacy artwork, approve character assets, alter Production, merge, or deploy.
