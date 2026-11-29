# LYCEUM | IX — Permanent Character Asset Policy

Status: **LOCKED — CEO-approved — Reference Package v2026-11-30**

## Official visual source of truth

Five CEO-uploaded images are registered in `character-pack-manifest.json` under `approvedReferenceSet.referencePackage`, including exact Library file IDs, SHA-256 checksums and dimensions.

Authority order:
1. **Canonical model sheet:** `Lembar Karakter Kelas Santai(2).png` — primary authority for character identity, proportions, costumes, turnarounds, expressions, poses, palette and LYCEUM | IX identity.
2. **Supporting model sheet:** `Lembar Karakter Trio Kelas Santai(1).png`.
3. **Hero poster:** `Poster Karakter Kelas Santai Pak Guru Aidan(1)(1).png`.
4. **Trio master poster:** `Lembar Karakter Master Kelas Santai(1).png`.
5. **Trio promo poster:** `Poster Karakter Kelas Santai Pak Guru Aidan(2).png`.

The canonical model sheet wins if a secondary poster differs in anatomy, costume or character details. Posters are supporting references for composition, approved poses, expressions and presentation; they do not authorize redesign.

Do not redraw, replace, reinterpret, or change character identity, costume, proportions, palette, signature accessories or expression language without explicit CEO approval.

## Mandatory file formats — permanent

1. **Master: PSD only.** Editable layered PSD with clearly named groups and layers for independently animated parts.
2. **Runtime/export: PNG only.** Transparent RGBA PNG, one export per independently animated part.
3. **Alignment:** all part PNGs for a character share the same canvas dimensions and origin; preserve transparent padding and pivot metadata.
4. **Manifest:** record paths, layer order, dimensions, pivots and export provenance.
5. **No alternate character format:** do not introduce another character master or runtime format.

## Prohibited

**SVG is permanently prohibited for all character artwork**: not a master, source, runtime asset, fallback, preview substitute, dependency, or delivery format. Legacy SVG character prototypes must be retired and replaced by PSD masters and transparent PNG exports before acceptance.

This rule applies to the entire trio: Pak Guru Aidan, Kristoper Asnawi and Asep Sekelekton. It does not automatically prohibit SVG for non-character presentation decorations such as backgrounds or UI props.

## Acceptance gate

Do not declare a character asset pack or rig complete until its layered PSD and all required transparent PNG parts exist, the assembled character has been visually checked against the locked official reference package, and runtime plus export QC passes.

Any proposed change to this policy or the canonical reference hierarchy requires explicit CEO approval.
