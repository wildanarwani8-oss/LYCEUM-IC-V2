/**
 * Layered SVG loaders for Kristoper Asnawi and Asep Sekelekton.
 * Each top-level named group is rasterized independently for Canvas animation.
 */
export type CharacterLayerImages = Record<string, HTMLImageElement>;

function imageFromSvg(svgText: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const objectUrl = URL.createObjectURL(new Blob([svgText], { type: 'image/svg+xml' }));
    const cleanup = () => URL.revokeObjectURL(objectUrl);
    image.onload = () => { cleanup(); resolve(image); };
    image.onerror = () => { cleanup(); reject(new Error('Unable to rasterize a trio character SVG layer.')); };
    image.src = objectUrl;
  });
}

async function loadLayers(
  path: string,
  expected: string[],
  label: string,
): Promise<CharacterLayerImages> {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`${label} SVG request failed (${response.status}).`);
  const source = await response.text();
  const parsed = new DOMParser().parseFromString(source, 'image/svg+xml');
  if (parsed.querySelector('parsererror')) throw new Error(`${label} SVG is not valid XML.`);

  const root = parsed.documentElement;
  const defs = root.querySelector(':scope > defs');
  const serializer = new XMLSerializer();
  const entries = Array.from(root.children).filter(
    (node) => node.tagName.toLowerCase() === 'g' && node.id,
  );
  const images: CharacterLayerImages = {};

  await Promise.all(expected.map(async (id) => {
    const group = entries.find((node) => node.id === id);
    if (!group) throw new Error(`${label} rig is missing layer: ${id}`);
    const isolated = parsed.createElementNS('http://www.w3.org/2000/svg', 'svg');
    isolated.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    isolated.setAttribute('width', root.getAttribute('width') || '600');
    isolated.setAttribute('height', root.getAttribute('height') || '900');
    isolated.setAttribute('viewBox', root.getAttribute('viewBox') || '0 0 600 900');
    if (defs) isolated.appendChild(defs.cloneNode(true));
    isolated.appendChild(group.cloneNode(true));
    images[id] = await imageFromSvg(serializer.serializeToString(isolated));
  }));
  return images;
}

export const KRISTOPER_LAYER_ORDER = [
  'tail', 'body', 'hind-paws', 'head', 'stripes', 'face', 'headband', 'beads',
] as const;
export const ASEP_LAYER_ORDER = [
  'legs', 'arms', 'ribcage', 'tuxedo', 'skull', 'jaw', 'bowtie',
] as const;

export function loadKristoperRig(): Promise<CharacterLayerImages> {
  return loadLayers(
    '/assets/characters/kristoper-asnawi/kristoper-asnawi-front.svg',
    [...KRISTOPER_LAYER_ORDER],
    'Kristoper Asnawi',
  );
}


/**
 * Asep's expanded construction rig is deliberately exposed as a separate loader.
 * Keep loadAsepRig() on the seven-group canonical prototype until the expanded
 * artwork passes visual/occlusion review and its consumers are migrated.
 *
 * Order is back-to-front for Canvas compositing. Every entry is a top-level
 * semantic group in asep-sekelekton-rig-draft.svg.
 */
export const ASEP_ARTICULATION_LAYER_ORDER = [
  'leg-left-upper', 'leg-right-upper',
  'leg-left-lower', 'leg-right-lower',
  'foot-left', 'foot-right', 'pelvis-hidden',
  'ribcage-core', 'neck',
  'arm-left-upper', 'arm-right-upper',
  'arm-left-fore', 'arm-right-fore',
  'hand-left', 'hand-right',
  'jacket-back', 'shirt-front',
  'jacket-left-front', 'jacket-right-front',
  'sleeve-left-upper', 'sleeve-right-upper',
  'sleeve-left-fore', 'sleeve-right-fore',
  'cuff-left', 'cuff-right',
  'finger-left-thumb', 'finger-left-index', 'finger-left-middle',
  'finger-left-ring', 'finger-left-pinky',
  'finger-right-thumb', 'finger-right-index', 'finger-right-middle',
  'finger-right-ring', 'finger-right-pinky',
  'bowtie', 'skull-cranium', 'jaw-lower',
] as const;

/** Loads the 38-group Asep construction rig without changing the legacy renderer contract. */
export function loadAsepArticulationRig(): Promise<CharacterLayerImages> {
  return loadLayers(
    '/assets/characters/asep-sekelekton/asep-sekelekton-rig-draft.svg',
    [...ASEP_ARTICULATION_LAYER_ORDER],
    'Asep Sekelekton articulation',
  );
}

export function loadAsepRig(): Promise<CharacterLayerImages> {
  return loadLayers(
    '/assets/characters/asep-sekelekton/asep-sekelekton-front.svg',
    [...ASEP_LAYER_ORDER],
    'Asep Sekelekton',
  );
}
