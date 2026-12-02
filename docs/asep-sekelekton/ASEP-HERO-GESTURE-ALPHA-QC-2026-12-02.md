# ASEP SEKELEKTON — Hero Gesture Alpha QC
Date: 2026-12-02
Branch: `ainun/phase-2-integration`
Base checkpoint: `c4389dce516f97fc06f3bcbf3eedcd8156403222`

## Result
**FAIL — do not promote or use as a production cutout. MASTER remains HOLD.**

The canonical Library source was rechecked locally:
- Source: `Lembar_Karakter_Kelas_Santai_9f4c7fc3.png`
- Dimensions: 1536 × 1024 RGBA
- Bytes: 3,662,557
- SHA-256: `2b3ff815f56628377316ed3fa7a81dc2bbf86db85b6e541bbc5202b9c204db0a`

The hero gesture ROI is `(1078,172)-(1238,516)`, 160 × 344 px. The existing hand-traced silhouette was reviewed against light and dark checkerboards. A selective cyan-fringe RGB decontamination pass was applied only to partial-alpha edge pixels; alpha geometry was intentionally unchanged.

## Pixel/alpha verification of review candidate
- Candidate: `asep_hero_gesture_refined.png` (local review artifact only; not committed)
- Dimensions/mode: 160 × 344, RGBA
- Alpha-zero pixels: 25,533
- Partial-alpha pixels: 2,873
- Opaque pixels: 26,634
- Nontransparent alpha bounds (exclusive): `[15,7,145,337]`
- Alpha geometry unchanged by fringe pass: true
- Candidate SHA-256: `3a239cffe5b88787c0bf22c732c01b9ce6e03d7a14dd9d6fab053aeb625a8f15`
- Light checker preview SHA-256: `4e8951aae067537235ac961d40beb7d694440c3ff609a0b21e3cc30ff12d97f2`
- Dark checker preview SHA-256: `3c367ebb5dbfc36b606a4472c39bbb0936ee852d09a31ef723dcbe30bc25ed9f`

## Blocking contour defect
Visual inspection shows the source hero pose is clipped at the bottom of its panel: both trouser legs terminate at a flat crop boundary without visible shoes/complete lower-leg contours. The transparent candidate therefore has an incomplete silhouette, even though its alpha channel is valid and the cyan edge was reduced. Reconstructing missing legs/shoes from guesswork would invent source artwork and is not accepted.

## Gate decision
- Alpha channel / dimensions / hash: PASS for review-candidate integrity only.
- Light and dark checkerboard inspection: completed.
- Full silhouette contour: **FAIL** (source panel truncation at lower legs).
- Production transparent hero: **NOT APPROVED**.
- Front / side / back: **NOT STARTED**; remain gated until hero source contour can pass or an authoritative complete hero source is located.
- PSD, semantic anatomy, pivots, animation, and runtime integration: NOT APPROVED / NOT STARTED.
- MASTER: **HOLD**.
- Aidan and Kristoper: untouched.

No failed mask or candidate PNG was added to the repository. This report records the QC failure so the incomplete candidate cannot be mistaken for a production asset.
