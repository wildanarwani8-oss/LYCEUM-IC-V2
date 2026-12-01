# Pak Guru Aidan — Candidate B Correction Specification (Draft / CEO Approval Required)

**Branch:** `ainun/phase-2-integration`  
**Status:** correction brief only; no pixel edits, no final-source promotion  
**Candidate:** `Pak Guru Aidan - Likeness Revision Provisional Master 1800x2400 2026-12-01.png`  
**Candidate SHA-256:** `7d92f87a69084990169015cf8e75fb77593badba77d0accf43f0a07b2f0fb5c9`

## 1. Visual authority

Use both unchanged owner-approved canonical posters as co-equal authority:

- Pointing poster: `public/assets/aistudio/Poster_Karakter_Kelas_Santai_Pak_Guru_Aidan_00ecfac2.png` (Git blob `a8032288b98c7193dfcf4de54c2152ba3f779fb3`; SHA-256 `00ecfac25e1b6180216b70c84eb7813fab548705679608c2d5f6f4123e706c75`).
- Arms-crossed poster / turnaround reference: `public/assets/aistudio/Poster_Karakter_Kelas_Santai_Pak_Guru_Aidan_1__ba2e47b2.png` (Git blob `6511b6ab434dfcfe7422a8983a3ba47438cac123`; SHA-256 `ba2e47b2a3cf399132f689cdd98af22a67e3a7a5bf711fec9a2b3587d843bfbc`).

Do not use the archived former model sheet as equal authority. Do not alter either canonical poster. The arms-crossed pose is a separate pose reference, not a source for grafting crossed arms into the pointing candidate.

## 2. Identity and design lock

Preserve the existing approved character: same face likeness, face shape, short side-combed black hair, dark rectangular glasses, thin moustache/light beard, expression language, black suit and buttoned vest, white open-collar shirt, body proportions, watch/accessory placement and established palette. No redesign, beautification, age shift, facial feature substitution, costume redesign or proportion change.

## 3. Correction checklist

### A. Face and head
- Compare forehead, hairline, temple, ear visibility, head width/height and jaw silhouette against the canonical face.
- Preserve exact eye spacing, eyebrow shape, nose width/bridge, mouth position and subtle smile.
- Check glasses frame thickness, corner shape, bridge and temple alignment relative to eyes; do not let the frame erase eye pixels.
- Match moustache and beard/goatee extent and density; do not add or remove facial hair.
- Retain the approved side-combed hair direction and contour. Do not invent a new hair volume to hide a matte defect.

### B. Costume and accessories
- Match lapel width and angle, jacket shoulder line, sleeve volume, vest neckline, button placement/count, shirt collar opening and visible placket.
- Preserve black-on-black value separation without changing the approved palette.
- Confirm watch is attached to the correct anatomical wrist using the canonical poster, not filename assumptions.
- Check cuffs and jacket/vest hems for silhouette and fold continuity.

### C. Pose and anatomy
- Use the pointing poster for pointing pose geometry. Keep the arms-crossed poster as an independent alternate-pose reference.
- Verify pointing arm, elbow bend, wrist angle, index finger direction, thumb and remaining finger silhouette at native scale.
- Resolve anatomical side using character-facing convention: the pointing arm is character-right (viewer-left in a frontal view) according to the current pose contract; the hanging/watch arm is character-left, subject to direct canonical pixel confirmation.
- Keep shoulder, elbow, wrist and hand aligned as one anatomical chain. Do not mirror the character or swap watch side to satisfy legacy layer names.
- Preserve shoulder width, torso axis, waist, hip, trouser fall and shoe proportions.

### D. Alpha, framing and edge quality
- Remove only demonstrable fringe/contamination; preserve original antialiasing and hair detail.
- Inspect composite over white, mid-grey, black and checkerboard backgrounds.
- No erosion, hard matte, halo, clipped hair, clipped shoes or isolated semi-transparent specks.
- Retain intentional motion-safe head/shoe margins; do not lock 1800×2400 solely because the provisional file already uses it.
- Record the exact corrected source hash and review evidence. Keep Candidate A and original Candidate B immutable.

## 4. Pose-specific construction notes

- The first 24-layer PSD pass targets the pointing pose.
- Pointing hand and forearm must remain a connected character-right chain.
- Hanging hand, forearm and watch remain on character-left.
- Alternate open-hand variants are separate visibility states, not simultaneous geometry.
- Do not derive a second arms-crossed rig by reusing pointing-arm cutouts.
- Do not invent hidden anatomy from poster layout. Reconstruct only the minimum occluded continuation needed for articulation, with source-supported shape and overlap reviewed against the approved character proportions.

## 5. Required correction evidence

1. Side-by-side face crop comparisons from both canonical posters and Candidate B.
2. Full-body overlays at matching scale with annotated differences, not destructive edits to source.
3. Watch/wrist and pointing-hand side confirmation.
4. Alpha edge contact sheet over light/dark/checkerboard backgrounds.
5. Full-body margin and silhouette report.
6. CEO review of corrected draft before it becomes the selected PSD source.

## 6. Explicit non-goals

This brief does not create or approve new pixels, a clean matte, hidden anatomy, a layered PSD, 24 PNG exports, pivots, or runtime manifest. Candidate B remains provisional. No SVG character artwork is permitted. No merge to `main`.
