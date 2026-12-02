# LYCEUM | IX — Character Asset Format Migration Plan

Status: **CEO-approved standard; migration pending per-character evidence**  
Decision date: 2026-11-30  
Scope: all existing and future LYCEUM | IX characters.

## Locked format contract

- **PSD:** editable layered raster master for anatomy, clothing, face, expressions and rig parts.
- **PNG:** transparent RGBA production/runtime exports, aligned to a shared canvas and origin per character.
- **CDR:** editable companion master for genuinely vector-native artwork (logos, ornaments, insignia and vector design elements). CDR complements PSD; it is not a raster-anatomy master or runtime format. Record CDR as not applicable when no separate vector-native artwork exists.
- **SVG:** prohibited for character artwork, including source, master, runtime, fallback, preview substitute, dependency and delivery. SVG remains permissible for unrelated non-character presentation decoration where the existing project policy allows it.

Do not auto-trace raster character art merely to manufacture a CDR file. Do not silently delete legacy SVGs or alter approved source files. Preserve provenance and version history.

## Current repository inventory — verified 2026-11-30

The live public/assets/characters directory contains three character folders:

| Character | Files currently present in its folder | Verified finding |
|---|---|---|
| Pak Guru Aidan | README and authoring/rig JSON specifications; no PSD, PNG-part export or CDR file in this folder | Production artwork is not present in this repository folder. The separately audited working PSD is flattened and is not an editable layered master. |
| Kristoper Asnawi | kristoper-asnawi-front.svg | Legacy SVG character prototype is present; no PSD, PNG-part export or CDR file is present in this folder. |
| Asep Sekelekton | asep-sekelekton-front.svg | Legacy SVG character prototype is present; no PSD, PNG-part export or CDR file is present in this folder. |

Exact legacy SVG paths:
- public/assets/characters/kristoper-asnawi/kristoper-asnawi-front.svg
- public/assets/characters/asep-sekelekton/asep-sekelekton-front.svg

This inventory is limited to the checked repository branch and these three folders. It does not claim there are no additional character sources in the user's Library or outside the repository. The SVG files are identified for migration; they have not been deleted or changed.

## Migration backlog

### P0 — Inventory and protect
- [ ] Inventory every character source, PSD, PNG, CDR and legacy SVG in the repository and approved asset package.
- [ ] Record source filename, SHA-256, dimensions, color mode, ownership/approval and reference hierarchy.
- [ ] Preserve originals unchanged; identify legacy SVGs without deleting them.

### P1 — Pak Guru Aidan production master
- [ ] Use the CEO-approved Lembar Karakter Pak Guru Aidan.png source recorded in source-artwork-audit.json; preserve its original bytes.
- [ ] Author and inspect a genuine editable PSD with the approved named artwork layers.
- [ ] Reconstruct only evidence-supported occluded anatomy; do not invent hidden anatomy.
- [ ] Export the required aligned transparent RGBA PNG parts.
- [ ] Measure pivots from final separated artwork and complete rotation/overlap/edge QC.
- [ ] Produce CDR companion artwork for vector-native elements if applicable; otherwise record not applicable.
- [ ] Generate/update runtime manifest only after every production acceptance gate passes.

### P2 — Kristoper Asnawi migration
- [ ] Audit current raster and legacy SVG prototypes against the approved references.
- [ ] Create an editable layered PSD without redesigning locked identity.
- [ ] Export aligned transparent PNG parts and verify tail, limbs, facial elements and accessories.
- [ ] Create CDR companion for vector-native elements if applicable; otherwise record not applicable.
- [ ] Measure pivots and pass rig, visual and export QC before retiring SVG use.

### P3 — Asep Sekelekton migration
- [ ] Audit current raster and legacy SVG prototypes against the approved references.
- [ ] Create an editable layered PSD preserving skull/jaw, skeleton anatomy, tuxedo and bow tie.
- [ ] Export aligned transparent PNG parts and verify jaw/limb articulation.
- [ ] Create CDR companion for vector-native elements if applicable; otherwise record not applicable.
- [ ] Measure pivots and pass rig, visual and export QC before retiring SVG use.

### P4 — Future character intake
- [ ] Require approved reference images and source provenance before authoring.
- [ ] Apply the same PSD + PNG + CDR-where-applicable contract from initial asset intake.
- [ ] Reject SVG character deliverables and require the same QC evidence before production acceptance.

## Definition of done per character

- PSD opens as a real layered editable document; binary layer inspection agrees with the authoring specification.
- Each required PNG is transparent RGBA, non-empty, uniquely named, canvas-aligned and visually reviewed.
- CDR is an editable vector companion for actual vector-native elements, or explicitly marked not applicable with rationale.
- Composite reconstruction matches the approved visual source; no guessed anatomy or pivot coordinates.
- Pivot/rotation tests, rig playback, 16:9 and 9:16 framing, edge and identity QC pass.
- Manifest records exact asset paths, dimensions, ordering, pivots, source provenance and evidence.
- Legacy SVG is no longer used by character source/runtime/delivery paths; historical copies remain preserved until a separately approved cleanup.

## Current status — do not overstate

The policy and manifest can record the approved format decision, but documentation updates do not create production artwork. Per-character PSD authoring, PNG export, CDR companion work, pivot measurement and QC remain pending until verified against actual source assets.
