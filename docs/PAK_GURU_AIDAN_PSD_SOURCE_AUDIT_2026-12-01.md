# Pak Guru Aidan — PSD Source Intake Audit

**Audit date:** 2026-12-01  
**Scope:** Four PSD files found in the account Library and inspected from byte-for-byte materialized copies.  
**Method:** Read-only binary inspection of PSD v1 header, top-level section lengths, layer-info count, layer record metadata, channel lengths, and channel compression markers. Original Library files were not modified.

## Findings

| Library file | Canvas | SHA-256 | Actual layer records | Result |
|---|---:|---|---:|---|
| `Pak-Guru-Aidan-Working-Master.psd` | 1536×1024 | `7eff8512438d1c8438bd7004156faa2f0805489c312c72ff4dc27ee9c98e7d7d` | 1 | **Reject for production intake:** layer-and-mask section is one byte short for the declared layer-info plus required global-mask length field |
| `Pak-Guru-Aidan-Provisional-2Layer-PSD.psd` | 900×1200 | `cbb4f1da7d0e67847651c5905d7baf18ec77f2c7edcbc0266ac41313b89de93a` | 1 | Structurally bounded; not a 2-layer file |
| `Pak-Guru-Aidan-Pointing-Pose-PSD-Draft.psd` | 900×1200 | `ea3eea5b633bd28d8ebaa09d3391101def0c132732cc556ae25c66b71ebd1150` | 1 | Structurally bounded; one flattened/reference layer |
| `Pak-Guru-Aidan-Pointing-Cleaned-PSD-Draft.psd` | 900×1200 | `f0c8e51a227aaaea59cac8ff27e5d83ce605ca35b10b909bada8b0cd895633b8` | 1 | Structurally bounded; one flattened/reference layer |

## Layer-record details

- Working Master: `PAK GURU AIDAN - FRONT TURNAROUND EXTRACTION - PROVISIONAL`; bounds 1536×1024; normal blend; 4 channel records (RGB plus transparency); channel compression markers are ZIP.
- Provisional 2Layer: `01 - CANONICAL REFERENCE (LOCKED)`; bounds 900×1200; normal blend; 4 channel records; ZIP compression.
- Pointing Pose Draft: `01 - OFFICIAL REFERENCE (REFERENCE ONLY)`; bounds 900×1200; normal blend; 4 channel records; ZIP compression.
- Pointing Cleaned Draft: `01 - OFFICIAL MODEL SHEET - REFERENCE ONLY`; bounds 900×1200; normal blend; 4 channel records; ZIP compression.

The first file's layer-info ends with only three bytes remaining in its enclosing layer-and-mask section, where the PSD structure requires a four-byte global layer-mask length field. Its channel payloads also end one byte before the declared layer-info boundary. Do not repair or overwrite this source automatically; retain it as an intake candidate and investigate with a native PSD editor on a copy.

## Production conclusion

**None of these four files is the required editable 24-content-layer / five-group production master.** The filename `Provisional-2Layer` is not evidence of two actual layers. No file contains 24 independent body-part layers, five group folders, verified hidden-anatomy reconstruction, or accepted production pivots.

This audit does not inspect or decode layer pixels, verify visual likeness, prove editable round-trip behavior, or approve any source for animation. It is a structural metadata audit only.

## Required next gate

1. Keep all four source files immutable in the Library; do not silently replace them.
2. Use the canonical reference artwork to prepare the artist/editor brief and the 24-layer/five-group naming map.
3. Rebuild the genuine PSD on a new copy using a native editor or verified PSD authoring workflow.
4. Validate the resulting file's true layer count, group hierarchy, channel bounds, masks, and Unicode names.
5. Export 24 aligned transparent PNG parts and perform hidden-anatomy, edge, canvas-registration, and visual QC.
6. Measure pivots only after the artwork and PNG exports pass acceptance.

## Change control

- FREE-FIRST; no paid services or runtime model downloads.
- Preserve source files; new revisions use new filenames.
- Continue on a feature branch and review through PR.
- No merge to `main` without explicit CEO approval.
