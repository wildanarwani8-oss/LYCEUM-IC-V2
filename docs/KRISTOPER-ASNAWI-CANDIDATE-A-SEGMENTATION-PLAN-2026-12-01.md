# Kristoper Asnawi — Candidate A segmentation plan

**Status:** visual segmentation planning only; not a mask set, layered PSD, or accepted production art.  
**Source:** `Kristoper-frontview-candidate-A.png`, 1024×1536 RGBA.  
**Direction:** Candidate A only. Candidate B is explicitly excluded.

## Source integrity and canvas

- Keep the source canvas at 1024×1536 for the first authoring pass; do not rescale or crop.
- Source SHA-256: `be62c903b74c779df1457799d613f7edb3a28d413aa2c79aa0007de625d16417`.
- Preserve source pixels as a locked reference layer in the authoring document.
- Existing alpha is not a body-part segmentation: 0–254 extrema, 255 alpha values, no fully opaque pixels, and nonzero alpha reaches the left canvas edge.
- Do not use a global threshold to manufacture body-part masks. Retain anti-aliased contour detail; separately inspect and repair the dark glow/background fringe.

## Visual map — approximate review zones, not cut paths

Coordinates below are rough bounding regions in source pixels (origin top-left). They are intended to guide manual tracing only. Do not use them as final masks or crop boxes.

| Zone | Approximate review region | Notes |
|---|---:|---|
| Head, ears and cheek silhouette | x=140–880, y=55–655 | Includes fur silhouette, both ears, cheeks and lower jaw |
| Headband and top knot | x=230–780, y=55–370 | Patterned blue band crosses forehead; knot and upright end overlap |
| Face features | x=285–745, y=290–625 | Eyes, brows, muzzle, nose, mouth and cheek stripes |
| Neck/necklace | x=375–650, y=635–855 | Beads and medallion lie over chest and collar |
| Torso and tunic | x=215–810, y=635–1160 | Sleeves, body panels, gold trim and patterned center panel |
| Arms and paws | x=135–885, y=745–1080 | Both arms extend outward; paws overlap sleeve ends |
| Sash/belt | x=300–725, y=875–1190 | Belt crosses tunic; hanging sash overlays front panels |
| Shorts/lower garment | x=260–775, y=1080–1340 | Two leg openings and trim; garment overlaps upper legs |
| Legs and feet | x=195–830, y=1260–1490 | Both lower legs and feet visible; feet touch lower region |
| Tail | x=690–980, y=1060–1260 | Emerges behind right hip/garment and curls to the right |

## Proposed 24 content layers

Layer names are stable IDs for authoring and rig mapping. Their exact pixel contents remain pending manual tracing and reconstruction.

| # | Layer ID | Group | Production requirement |
|---:|---|---|---|
| 01 | `tail_base` | Rear anatomy | Reconstruct root behind hip; clean curved silhouette |
| 02 | `tail_stripes` | Rear anatomy | Separate stripe markings; preserve tail contour |
| 03 | `leg_rear_left` | Rear anatomy | Reconstruct thigh/leg hidden behind shorts; pivot at hip |
| 04 | `leg_rear_right` | Rear anatomy | Reconstruct thigh/leg hidden behind shorts; pivot at hip |
| 05 | `torso_fur_base` | Body | Continuous torso under clothing and arms |
| 06 | `belly_cream` | Body | Cream belly patch with hidden continuation beneath tunic |
| 07 | `arm_left_base` | Limbs | Full arm beneath sleeve and paw overlap |
| 08 | `arm_right_base` | Limbs | Full arm beneath sleeve and paw overlap |
| 09 | `paw_left` | Limbs | Independent hand/paw silhouette and knuckle details |
| 10 | `paw_right` | Limbs | Independent hand/paw silhouette and knuckle details |
| 11 | `outfit_tunic_base` | Costume | Navy tunic body and sleeves; maintain overlap order |
| 12 | `outfit_blue_pattern` | Costume | Blue woven pattern panels, clipped to garment shapes |
| 13 | `outfit_gold_trim` | Costume | Gold piping and borders as independent editable detail |
| 14 | `outfit_sash_panels` | Costume | Belt, knot and hanging sash panels; split only if rig needs it |
| 15 | `necklace_beads` | Accessories | Individual bead strand; reconstruct hidden bead/string portions |
| 16 | `necklace_medallion` | Accessories | Medallion and rim, independent rotation pivot |
| 17 | `head_base` | Head | Complete head/fur silhouette including hidden forehead/temple areas |
| 18 | `ears_pair` | Head | Both ears as independently movable subparts if required by rig |
| 19 | `head_stripes` | Head | Forehead, temple and cheek stripe markings |
| 20 | `headband_iket` | Accessories | Blue patterned headband, knot and upright fabric end |
| 21 | `eyes_pair` | Face | Separate left/right eye artwork; preserve highlights and pupils |
| 22 | `brows_eyelids` | Face | Brows and eyelids separated from head base |
| 23 | `muzzle_nose_whiskers` | Face | Muzzle pads, nose and whisker marks; reconstruct under overlap |
| 24 | `mouth_shapes` | Face | Mouth/smile shapes as replaceable expression artwork |

## Five authoring folders

1. `01_REAR_ANATOMY`: layers 01–04
2. `02_BODY_AND_LIMBS`: layers 05–10
3. `03_COSTUME`: layers 11–14
4. `04_HEAD_AND_FACE`: layers 17–19, 21–24
5. `05_ACCESSORIES`: layers 15–16, 20

Folder ordering in the PSD must be arranged by actual occlusion after reconstruction; this list is a logical organization, not a final z-order.

## Mandatory reconstruction and occlusion tasks

- Extend torso and belly behind tunic, necklace, arms and sash.
- Rebuild both upper arms beneath sleeves and paws; no transparent gaps at elbow/shoulder rotations.
- Reconstruct thighs and upper legs behind shorts and garment hems.
- Reconstruct tail root behind hip/shorts and preserve its curve through a small rotation test.
- Rebuild head fur beneath headband, knot, ears and cheek tufts.
- Continue muzzle/head base beneath stripes, eyes, nose and mouth so expressions can change without holes.
- Preserve independent fabric pattern, trim and base-color shapes; patterns must not float when the garment moves.
- Add sufficient hidden pixel padding around joints to prevent seams during rotation.

## Recommended authoring order

1. Duplicate source into a locked `SOURCE_REFERENCE` group; preserve its hash.
2. Create clean silhouette/contour pass on the original canvas; remove background/glow fringe without eroding fur tips.
3. Trace rear anatomy first (tail, legs, torso, arms), reconstructing occluded regions.
4. Trace costume and accessory overlays; test each against the reconstructed base.
5. Separate head base, ears, stripes and face features.
6. Build the 24 real pixel layers and five folders; no duplicated full-character layers.
7. Export aligned transparent PNGs with identical 1024×1536 canvas origin.
8. Validate alpha, bounds, layer count, names, registration and visual seams.
9. Measure pivots only from the accepted artwork; then run joint rotation tests.

## Acceptance gates

- PSD opens in a compatible editor and contains 24 meaningful editable content layers and five folders.
- Every exported PNG contains only its named component plus required hidden joint padding, is RGBA, and retains identical canvas registration.
- No source-background glow, black fringe, accidental holes, or contour clipping.
- Hidden anatomy is visibly present when foreground layers are toggled off.
- A reviewer can toggle each layer and understand its function.
- Pivot values are measured from the accepted artwork; none are guessed from the approximate review zones above.

**Current result:** Candidate A and canonical reference are recovered and visually inspected. This document is a tracing/reconstruction plan only. No production masks, editable PSD, 24-part PNG pack, CDR/AI, pivot report, or animation-ready claim is made.
