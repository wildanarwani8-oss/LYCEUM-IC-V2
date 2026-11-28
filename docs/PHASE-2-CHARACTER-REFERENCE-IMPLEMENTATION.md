# Phase 2 — Approved Character Reference Audit and Implementation Plan

**Repository:** `wildanarwani8-oss/LYCEUM-IC-V2`  
**Working branch:** `ainun/phase-2-integration`  
**Scope:** KELAS SANTAI PAK GURU AIDAN trio animation  
**Status:** Reference audit completed; asset adaptation and browser/export QC pending.

## 1. Phase relationship

Phase 1 is the approved visual-design foundation. Phase 2 is its direct production continuation: adapt the approved designs into layered, riggable SVG assets, build expressive character acting and dialogue-aware animation, then validate the result in the video studio. Phase 2 must not restart the character design or silently replace approved identities.

## 2. Official references located

The following CEO-approved Phase 1 files were found in the user's ChatGPT Library and inspected:

- `Poster Karakter Kelas Santai Pak Guru Aidan(1).png`
- `Lembar Karakter Kelas Santai.png`

The master sheet visibly includes:
- Pak Guru Aidan front/side/back/three-quarter views and a set of distinct facial expressions and teaching poses.
- Kristoper Asnawi turnarounds, joyful/winking/surprised/angry/sleepy expressions, blue patterned headband, dark blue traditional-style outfit with gold accents, and beaded medallion necklace.
- Asep Sekelekton turnarounds, grin/laugh/shock/cool/thinking expressions, and black tuxedo acting poses.

These references are currently in Library, not repository-local files. Do not claim they are committed to GitHub.

## 3. Repository asset audit

### Pak Guru Aidan
Existing assets:
- `pak-guru-aidan-front.svg` — preserved V1 master.
- `pak-guru-aidan-rig-ready.svg` — working derivative with independent named layers.
- `rig-ready-manifest.json` — provisional pivots and validation notes.

Current state: the V1 face/costume geometry is preserved, and the rig derivative exposes facial and limb groups. However, expression artwork/variants and phoneme visemes are not yet complete. Pivots, seams, preview/export parity, and browser QC remain pending.

Implementation direction: preserve face, hair, glasses, facial hair, suit, vest and shirt exactly; add expression/viseme controls as overlays or independently addressable assets without replacing the master geometry.

### Kristoper Asnawi
Existing asset:
- `kristoper-asnawi-front.svg` — layered front-view prototype.

Current state: layer groups exist for tail, body, paws, head, stripes, face, headband and beads; current motion is deterministic secondary motion, not a full expressive rig.

Reference mismatch to resolve:
- Current SVG does not yet reproduce the approved dark navy/blue patterned traditional-style outfit with gold accents.
- Current headband and necklace do not yet match the approved blue patterned headband and prominent beaded medallion necklace.
- Facial artwork is grouped and does not yet provide the full expression set independently.

Implementation direction: adapt the existing prototype to the approved costume/accessories and create separately controllable eyes/eyelids, brows, mouth shapes and expressive poses. Preserve tiger identity, stripes, muzzle, proportions and tail.

### Asep Sekelekton
Existing asset:
- `asep-sekelekton-front.svg` — layered front-view prototype.

Current state: layer groups exist for legs, arms, ribcage, tuxedo, skull, jaw and bow tie. Current motion is a basic deterministic preview, not a complete acting rig.

Implementation direction: preserve the black tuxedo, bow tie and skull silhouette; separate jaw states and facial/emotive overlays; add head, arm, hand and full-body comic acting. No Baduy styling.

## 4. Required Phase 2 animation quality

The target is expressive, anime-influenced character acting—not merely a bobbing SVG puppet.

- Eyes: independent gaze direction, blink/eyelid states and emotional eye shapes.
- Brows: emotion-driven shapes and timing.
- Mouth: speaking visemes plus smile, laugh, surprise, concern and other emotional shapes.
- Head: turns, tilts, anticipation and follow-through.
- Body: torso shifts, breathing, weight changes and readable poses.
- Arms/hands: pointing, presenting, waving, teaching and character-specific gestures.
- Secondary motion: Kristoper's ears/tail/accessories and Asep's jaw/limbs, with controlled follow-through.
- Acting: dialogue- and emotion-aware timing, pauses, reactions and transitions; deterministic and reproducible for export.

## 5. Work sequence

1. Keep the approved references as the visual authority and retain the original master assets.
2. Compare each current SVG render against the official model sheet and record concrete mismatches.
3. Adapt Pak Guru Aidan's rig while preserving the V1 master.
4. Bring Kristoper's costume/accessories and facial controls into alignment with the model sheet.
5. Bring Asep's jaw/face and full-body acting into alignment with the model sheet.
6. Implement per-character acting clips and dialogue/viseme hooks.
7. Validate transparent layer isolation, pivots, overlap/seams and renderer ordering.
8. Run browser preview and exported-frame comparisons in both 16:9 and 9:16.
9. Only mark visual QC complete after actual visual inspection and successful automated checks.

## 6. Guardrails

- Work only on `ainun/phase-2-integration`.
- Do not merge to `main`, deploy, publish, delete approved source assets, or activate paid services without separate CEO approval.
- Do not describe a prototype, manifest entry or deterministic motion helper as production-ready animation.
- Keep original masters intact; use reversible derivatives and explicit manifests.
- Report CI/browser/export status from actual results only.
