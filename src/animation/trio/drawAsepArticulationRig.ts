import {
  ASEP_ARTICULATION_LAYER_ORDER,
  type CharacterLayerImages,
} from '../trioCharacterSvgRig';

/**
 * Candidate hinge locations derived from this draft's path geometry.
 * NOT independently measured, visually approved, or production pivot truth.
 * Update only after two independent reference-based passes agree within 1 SVG unit.
 */
export const ASEP_DRAFT_PIVOTS: Readonly<Record<string, readonly [number, number]>> = {
  "leg-left-upper": [
    245,
    625
  ],
  "leg-right-upper": [
    355,
    625
  ],
  "leg-left-lower": [
    232,
    710
  ],
  "leg-right-lower": [
    368,
    710
  ],
  "foot-left": [
    225,
    790
  ],
  "foot-right": [
    375,
    790
  ],
  "pelvis-hidden": [
    300,
    625
  ],
  "ribcage-core": [
    300,
    500
  ],
  "neck": [
    300,
    330
  ],
  "arm-left-upper": [
    190,
    330
  ],
  "arm-right-upper": [
    410,
    330
  ],
  "arm-left-fore": [
    145,
    405
  ],
  "arm-right-fore": [
    455,
    405
  ],
  "hand-left": [
    83,
    570
  ],
  "hand-right": [
    517,
    570
  ],
  "jacket-back": [
    300,
    500
  ],
  "shirt-front": [
    300,
    370
  ],
  "jacket-left-front": [
    240,
    315
  ],
  "jacket-right-front": [
    360,
    315
  ],
  "sleeve-left-upper": [
    190,
    330
  ],
  "sleeve-right-upper": [
    410,
    330
  ],
  "sleeve-left-fore": [
    145,
    405
  ],
  "sleeve-right-fore": [
    455,
    405
  ],
  "cuff-left": [
    90,
    560
  ],
  "cuff-right": [
    510,
    560
  ],
  "finger-left-thumb": [
    75,
    581
  ],
  "finger-left-index": [
    79,
    589
  ],
  "finger-left-middle": [
    85,
    592
  ],
  "finger-left-ring": [
    91,
    589
  ],
  "finger-left-pinky": [
    96,
    584
  ],
  "finger-right-thumb": [
    525,
    581
  ],
  "finger-right-index": [
    521,
    589
  ],
  "finger-right-middle": [
    515,
    592
  ],
  "finger-right-ring": [
    509,
    589
  ],
  "finger-right-pinky": [
    504,
    584
  ],
  "bowtie": [
    300,
    375
  ],
  "skull-cranium": [
    300,
    190
  ],
  "jaw-lower": [
    300,
    282
  ]
} as const;

export type AsepRigRotations = Partial<Record<(typeof ASEP_ARTICULATION_LAYER_ORDER)[number], number>>;

/**
 * Isolated Canvas renderer for the 38-group Asep draft.
 * It intentionally does not replace drawAsepSekelekton2D or alter other trio renderers.
 * Rotation values are radians; unspecified groups render in their source pose.
 */
export function drawAsepArticulationRig(
  ctx: CanvasRenderingContext2D,
  layers: CharacterLayerImages,
  rotations: AsepRigRotations = {},
): void {
  ctx.save();
  for (const id of ASEP_ARTICULATION_LAYER_ORDER) {
    const image = layers[id];
    if (!image) throw new Error(`Asep articulation rig is missing loaded layer: ${id}`);
    const [pivotX, pivotY] = ASEP_DRAFT_PIVOTS[id];
    const angle = rotations[id] ?? 0;
    ctx.save();
    if (angle !== 0) {
      ctx.translate(pivotX, pivotY);
      ctx.rotate(angle);
      ctx.translate(-pivotX, -pivotY);
    }
    ctx.drawImage(image, 0, 0, 600, 900);
    ctx.restore();
  }
  ctx.restore();
}
