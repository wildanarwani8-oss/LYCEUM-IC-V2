# LYCEUM | IX — Permanent Character Asset Policy

Status: **LOCKED — CEO-approved — Reference Package v2026-11-30**

## Scope

This policy applies to every LYCEUM | IX character, existing and new. The repository currently inventories Pak Guru Aidan, Kristoper Asnawi and Asep Sekelekton. Adding a character does not require a policy change; the same format and quality gates apply.

## Official visual source of truth

The five CEO-uploaded images registered in character-pack-manifest.json remain the locked trio reference package, including exact Library file IDs, SHA-256 checksums and dimensions.

Authority order for the trio:
1. **Canonical model sheet:** Lembar Karakter Kelas Santai(2).png — primary authority for trio identity, proportions, costumes, turnarounds, expressions, poses, palette and LYCEUM | IX identity.
2. **Supporting model sheet:** Lembar Karakter Trio Kelas Santai(1).png.
3. **Hero poster:** Poster Karakter Kelas Santai Pak Guru Aidan(1)(1).png.
4. **Trio master poster:** Lembar Karakter Master Kelas Santai(1).png.
5. **Trio promo poster:** Poster Karakter Kelas Santai Pak Guru Aidan(2).png.

The canonical model sheet wins if a secondary poster differs in anatomy, costume or character details. Posters are supporting references for composition, approved poses, expressions and presentation; they do not authorize redesign.

For Pak Guru Aidan's rig construction, the separately CEO-approved Lembar Karakter Pak Guru Aidan.png is the primary source for his production artwork as recorded in his source-artwork audit. This does not replace the locked trio reference package for Kristoper Asnawi and Asep Sekelekton.

Do not redraw, replace, reinterpret, or change character identity, costume, proportions, palette, signature accessories or expression language without explicit CEO approval.

## Mandatory file formats — permanent

1. **PSD — editable raster character master.** Each character's PSD is the editable source of truth for raster anatomy, clothing, face, expressions and independently animated parts. Use clearly named groups and layers; preserve the original approved source unchanged.
2. **PNG — production/runtime exports.** Export transparent RGBA PNGs for independently animated parts, poses and expressions as required by the rig. All parts in one character set share identical canvas dimensions and origin; preserve transparent padding and record measured pivot metadata.
3. **CDR — editable vector companion master.** Maintain CorelDRAW source for genuinely vector-native character elements and supporting vector artwork (for example, logos, ornaments, insignia or clean vector design elements). Keep objects editable and organized. CDR complements PSD; it does not replace raster anatomy layers, PNG runtime exports, or the PSD rig master. Do not auto-trace raster character art merely to create a CDR.
4. **Manifest and provenance.** Record each source file, format role, path, dimensions, color mode, layer/export inventory, version, provenance and acceptance evidence. Record pivots only after measurement from final separated artwork.
5. **No SVG character artwork.** SVG is not an allowed character master, source, runtime asset, fallback, preview substitute, dependency or delivery format. SVG may still be used for non-character presentation decorations where appropriate, such as backgrounds or UI props.

The standard package is therefore **PSD + transparent PNG + CDR companion where vector-native artwork exists**. CDR is not a forced duplicate of raster artwork and is never a runtime substitute.

## Prohibited

Legacy SVG character prototypes must be audited and retired from character source/runtime use. Replace their approved visual content through a reviewed PSD master and aligned PNG exports; recreate vector-native elements in editable CDR only where appropriate. Preserve legacy files in version history until migration is verified; do not silently delete source assets.

This rule applies to all LYCEUM | IX characters, including Pak Guru Aidan, Kristoper Asnawi and Asep Sekelekton. It also applies to future characters.

## Acceptance gate

Do not declare a character asset pack or rig complete until:
- its editable layered PSD exists and passes a binary/layer inspection;
- required transparent PNG parts exist, are aligned, non-empty and visually verified;
- CDR companion files for vector-native elements are present where such elements are part of the approved design, or the character record explicitly states that no separate CDR artwork is applicable;
- the assembled character matches its locked approved reference;
- measured pivots, runtime integration, visual QC and export QC pass; and
- all source files and transformations have traceable provenance.

Any proposed change to this policy or the canonical reference hierarchy requires explicit CEO approval.
