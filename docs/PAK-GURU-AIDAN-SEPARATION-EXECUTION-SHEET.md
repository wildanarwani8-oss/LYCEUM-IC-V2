# Pak Guru Aidan — Separation Execution Sheet

Date: 2026-12-01
Branch: `ainun/phase-2-integration`
Canonical source: `public/assets/aistudio/Pak-Guru-Aidan-Pointing-Cutout-Cleaned_9b98c20d.png`
Source blob: `0f9336753b5c0b3938edfd0dd18923c9928d0d6a`
Canvas: 900×1200 RGBA

## Purpose and status

This is the active execution checklist for preparing the 24-part separation. It is a work specification, not a claim that masks, reconstructed pixels, or PSD layers already exist. The canonical PNG is the only source for this pointing-pose pass. Preserve it byte-for-byte.

## Source verification

- Retrieved from the working branch through the GitHub repository connector.
- Blob SHA matches the previously audited source.
- The displayed source is the full-body pointing pose in a black suit.
- Existing alpha QA reports 900×1200 RGBA, visible bounds [234, 40, 666, 1160], and genuine transparency.
- The alpha QA report explicitly says edge-fringe review and connected-component review remain outstanding.

## 24-layer grouping contract

The existing project contract specifies 24 content layers in five groups. The following list records the work areas to be traced; exact layer boundaries and final naming must be reconciled with the existing authoring worksheet before pixel masks are approved.

### Lower Body — 2
1. Lower-body garment / trouser region — trace both legs as one planned region unless the approved worksheet requires separate legs.
2. Footwear region — trace shoes with their visible sole and laces; preserve full-canvas alignment.

### Body Core — 3
3. Shirt / collar region.
4. Vest / waistcoat region.
5. Central torso and waist region beneath outer jacket overlaps.

### Jacket & Arms — 5
6. Jacket body / front panels.
7. Jacket shoulder and sleeve on pointing-arm side.
8. Pointing-arm upper sleeve / upper-arm region.
9. Jacket shoulder and sleeve on relaxed-arm side.
10. Relaxed-arm forearm sleeve and cuff region.

### Hands & Pose Variants — 5
11. Pointing hand silhouette.
12. Pointing wrist transition / compatibility adapter.
13. Relaxed hand.
14. Watch and wrist accessory region.
15. Hand-to-sleeve overlap / pose attachment region, subject to worksheet boundary confirmation.

### Head & Face — 9
16. Hair mass.
17. Face base / skin silhouette.
18. Left ear.
19. Right ear.
20. Eyebrows.
21. Eyes and glasses.
22. Nose.
23. Mouth, moustache and beard details.
24. Neck and visible jaw/cheek detail region, subject to worksheet boundary confirmation.

## Separation rules

- Do not use rectangular crops as layer masks.
- Do not copy the whole-character alpha into every layer.
- Trace semantic contours against the source at native resolution.
- Keep every export on the same 900×1200 canvas and origin.
- Where a foreground part occludes another, reconstruct the hidden continuation on the underlying layer; do not leave holes.
- Preserve anti-aliased edges and genuine source transparency. Do not run automatic background removal.
- Keep the pointing pose geometry. Do not substitute the arms-crossed pose.
- Measure pivots only after final artwork geometry is approved.
- Do not generate the runtime manifest until all 24 exports and pivots pass validation.

## Required QC before PSD is called final

- Visual edge review over both light and dark backgrounds.
- Connected-component review for stray pixels and detached details.
- Per-layer alpha and canvas-dimension validation.
- Occlusion review at hair/face, collar/neck, jacket/arms, wrist/hand, trouser/shoe intersections.
- PSD opens with five named groups and 24 meaningful editable layers.
- 24 aligned PNG exports match the PSD layers.
- Pivot measurements and runtime manifest agree with the final exports.

## Current progress

- [x] Canonical source located and retrieved from GitHub.
- [x] Source blob SHA verified.
- [x] 24-layer / five-group production contract recorded.
- [ ] Reconcile these work-area labels against the repository's authoritative 24-layer worksheet.
- [ ] Trace and review semantic pixel boundaries.
- [ ] Reconstruct hidden anatomy behind overlaps.
- [ ] Author editable 24-layer PSD.
- [ ] Export and validate 24 aligned RGBA PNGs.
- [ ] Measure pivots.
- [ ] Generate and validate runtime manifest.
- [ ] Final visual sign-off.

## Cleanup and governance

Keep the canonical source, approved references, specifications, validators, and historical audit evidence. Delete nothing during this separation-preparation pass. Remove only confirmed disposable duplicates after reference/dependency checks. FREE-FIRST / Rp0. Work only on this branch; no merge, deployment, release, or paid service activation without explicit approval.
