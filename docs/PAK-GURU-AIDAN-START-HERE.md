# Pak Guru Aidan — Single Source of Truth

Updated: 2026-12-01
Repository: `wildanarwani8-oss/LYCEUM-IC-V2`
Working branch: `ainun/phase-2-integration`

## Use this file first

This page is the only resume entry point for Pak Guru Aidan artwork work. Do not ask the CEO to identify, re-upload, or choose between candidate images. Do not resume from a recent chat attachment.

## Canonical working source

Use exactly this existing GitHub file as the current source image:

- `public/assets/aistudio/Pak-Guru-Aidan-Pointing-Cutout-Cleaned_9b98c20d.png`
- Branch: `ainun/phase-2-integration`
- Git blob SHA: `0f9336753b5c0b3938edfd0dd18923c9928d0d6a`
- Canvas: 900×1200, RGBA
- [Open the source image](https://github.com/wildanarwani8-oss/LYCEUM-IC-V2/blob/ainun/phase-2-integration/public/assets/aistudio/Pak-Guru-Aidan-Pointing-Cutout-Cleaned_9b98c20d.png)

This is the older previously audited pointing-pose cutout. It is a flattened whole-character image, NOT a separated rig. Preserve it unchanged as the source of truth for the current separation pass.

## Explicitly out of scope

- Ignore the most recently uploaded WebP from the chat.
- Ignore all Candidate A / Candidate B files, comparisons, and selection language. Do not ask the CEO to choose a candidate.
- Do not use alternate pose artwork or arms-crossed references as substitutes for the pointing pose.
- Do not treat any PSD draft, crop, planning map, worksheet, or QA report as final production artwork.
- Do not delete the canonical source, approved reference posters, production specifications, validators, or audit evidence.

## Recovered canonical references — 2026-12-01

The original Library copies of both co-equal poster references were located and visually inspected without asking for a re-upload. Their SHA-256 values match the archived `SHA256SUMS.txt` inventory:

- Pointing-pose poster: `Poster Karakter Kelas Santai Pak Guru Aidan.png`, 1672×941 RGBA, SHA-256 `c895004a77048e734ecef6e5b622ba9727cb49106b7f8c03f6e597f573ccbebf`.
- Co-equal identity/turnaround poster: `Poster Karakter Kelas Santai Pak Guru Aidan(1).png`, 1672×941 RGBA, SHA-256 `de18ba83c72d6aa9d99fe5f6ec9b1c9adbb76e5a1b4ebfd1f8b24124687e7178`.
- Supporting character sheet: `Lembar Karakter Pak Guru Aidan.png`, 1536×1024 RGBA, SHA-256 `fb16a597207ded368688579f18be884cca3209f454cd7927ee8b1e189e603967`. It includes separate visual examples of facial features, hands/arms and clothing, but is reference material only.

The branch's poster PNG fetch still returns empty base64 through the connector; the Library originals are byte-verified against the archived checksum inventory. Continue using the older transparent 900×1200 pointing cutout above for exact alignment. The estimated-box 24-zone review map and gray-background v6 review image are not production masks or substitute sources.

## Latest checkpoint — 2026-12-01

- Latest CI: [run 46583926752](https://github.com/wildanarwani8-oss/LYCEUM-IC-V2/actions/runs/46583926752) completed successfully for commit `75b25ebf151fcbb8b10448190fbeb6d3b8e6f295`.
- The subsequent documentation-only checkpoint records the exact artwork gate: the old selected pointing cutout remains the sole alignment source, but its raw bytes could not be materialized into the image-processing workspace in this run. No new masks or exports were produced.
- Do not treat CI success as proof of artwork completion. The alpha diagnostic is read-only and does not create semantic masks.
- Active visual authority remains the two immutable co-equal posters; the former character sheet is supporting/archived only.

## Verified facts

The source alpha was inspected and reported in `docs/PAK-GURU-AIDAN-ALPHA-QA-RESULT-AND-PARALLEL-SEPARATION-2026-12-01.md`:

- Canvas: 900×1200.
- Transparent pixels: 841,831 (77.9473%).
- Partially transparent pixels: 103,487.
- Fully opaque pixels: 134,682.
- Visible alpha bounds: [234, 40, 666, 1160].
- Outer canvas border is fully transparent.

These checks confirm the source has genuine transparency. They do NOT prove edge-fringe QC, semantic part masks, reconstructed hidden anatomy, or rig readiness.

## Production status — NOT COMPLETE

The 24-layer authoring worksheet is a planning contract only. Its 24 entries remain pending artwork separation; pivots and alpha masks are null. There is no verified production 24-layer PSD, no complete set of 24 independently usable aligned RGBA PNGs, no measured pivot report, and no production runtime manifest.

Never claim the 24-part rig is finished until the real files exist and pass visual and technical QC.

## Active separation work sheet

Use `docs/PAK-GURU-AIDAN-SEPARATION-EXECUTION-SHEET.md` as the current 24-layer preparation checklist. Its layer work-area labels are provisional until reconciled against the authoritative authoring worksheet; it does not claim pixel masks or final artwork exist.

## Next actions — execute in this order

1. Retrieve the exact bytes of the existing transparent pointing cutout from the repository into the image-authoring workspace; do not use the latest chat WebP or substitute review previews.
2. Use the recovered co-equal posters and character sheet only as supporting visual references for contour/identity checks.
3. Inspect the pointing source on light and dark backgrounds and review edge fringe and connected components.
4. Create semantic masks for the 24 planned parts. Do not duplicate the whole-character alpha or make arbitrary crops.
5. Reconstruct occluded anatomy behind overlapping body parts.
6. Build the editable layered PSD with the approved five groups and 24 meaningful layers.
7. Export 24 same-canvas, same-origin transparent 900×1200 RGBA PNGs.
8. Measure pivots from the actual final artwork.
9. Generate the runtime manifest only after all exports and pivots are verified.
10. Run the existing Aidan validators and record exact results.
11. Update this page with the final deliverable paths and commit. Future sessions resume from this page and its recorded final package only.

## Cleanup rule

Old candidate experiments and draft variants are superseded and must not be used for production. Keep historical audit evidence, the canonical source, reference artwork, technical specifications, and validators intact. Remove only clearly disposable duplicate candidate exports after verifying they are not referenced by code, documentation, tests, or the approved source set. Never delete the canonical source or the only copy of evidence.

## Governance

FREE-FIRST / target Rp0. Preserve original artwork. Work only on the working branch. No merge to main, deployment, release, or paid service activation without explicit CEO approval.
