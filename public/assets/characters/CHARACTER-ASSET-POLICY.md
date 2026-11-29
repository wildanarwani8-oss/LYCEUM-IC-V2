# LYCEUM | IX — Permanent Character Asset Policy

Status: **LOCKED — CEO-approved**

## Official visual source of truth

`Lembar Karakter Kelas Santai.png` is the canonical, approved Master Character Sheet for Pak Guru Aidan, Kristoper Asnawi and Asep Sekelekton.

- Library file ID: `file_00000000729882118e52c75699eae2d2`
- Image dimensions: 1536 × 1024
- Color mode: RGBA
- SHA-256: `60db4ee0777f592727d30bbcc377638400a9041854763bb366117cb496f47f2d`
- Includes approved hero designs, turnarounds, facial expressions, action poses, color palettes and LYCEUM | IX identity lockup.

Do not redraw, replace, reinterpret, or change character identity, costume, proportions, palette, signature accessories or expression language without explicit CEO approval.

## Mandatory file formats

1. **Master:** layered PSD, editable and organized into clearly named character-part layers/groups.
2. **Runtime:** transparent RGBA PNG, exported separately for every independently animated part.
3. **Alignment:** all part PNGs for one character share the same canvas dimensions and origin; preserve transparent padding and pivot metadata.
4. **Manifest:** record layer order, file path, canvas dimensions, pivots and export provenance.

## Prohibited

SVG is permanently prohibited for character artwork: not a master, source, runtime asset, fallback, preview substitute, or delivery format. Do not recreate deleted SVG character assets or add new character SVG dependencies.

This prohibition applies to the entire trio: Pak Guru Aidan, Kristoper Asnawi and Asep Sekelekton. It does not automatically prohibit SVG for non-character presentation decorations such as backgrounds or UI props.

## Acceptance gate

Do not declare a character asset pack or rig complete until its layered PSD and all required transparent PNG parts exist, the assembled character has been visually checked against the locked official sheet, and runtime plus export QC passes.

Any proposed change to this policy or the canonical reference requires explicit CEO approval.
