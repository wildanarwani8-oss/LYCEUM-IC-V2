/**
 * Browser-side layered SVG loader for the approved Pak Guru Aidan V1 derivative.
 * Each named SVG group is rasterized independently while retaining shared defs.
 */
export type PakGuruRigLayerId =
  | 'leg-left' | 'leg-right' | 'torso' | 'shirt' | 'vest' | 'jacket-back'
  | 'arm-left-upper' | 'arm-right-upper' | 'arm-left-fore' | 'arm-right-fore'
  | 'hand-left' | 'hand-right' | 'hand-left-open' | 'hand-right-open' | 'hand-right-point' | 'neck' | 'head-base' | 'hair'
  | 'eyebrows' | 'eyes' | 'glasses' | 'nose' | 'mouth' | 'facial-hair';

export type PakGuruRigImages = Partial<Record<PakGuruRigLayerId, HTMLImageElement>>;

const LAYER_ORDER: PakGuruRigLayerId[] = [
  'leg-left', 'leg-right', 'torso', 'shirt', 'vest', 'jacket-back',
  'arm-left-upper', 'arm-right-upper', 'arm-left-fore', 'arm-right-fore',
  'hand-left', 'hand-right', 'hand-left-open', 'hand-right-open', 'hand-right-point', 'neck', 'head-base', 'hair',
  'eyebrows', 'eyes', 'glasses', 'nose', 'facial-hair', 'mouth',
];

function imageFromSvg(svgText: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const objectUrl = URL.createObjectURL(new Blob([svgText], { type: 'image/svg+xml' }));
    const cleanup = () => URL.revokeObjectURL(objectUrl);
    image.onload = () => {
      cleanup();
      resolve(image);
    };
    image.onerror = () => {
      cleanup();
      reject(new Error('Unable to rasterize a Pak Guru Aidan SVG layer.'));
    };
    image.src = objectUrl;
  });
}

export async function loadPakGuruAidanRig(): Promise<PakGuruRigImages> {
  const response = await fetch('/assets/characters/pak-guru-aidan/pak-guru-aidan-rig-ready.svg');
  if (!response.ok) throw new Error(`Pak Guru Aidan rig asset request failed (${response.status}).`);
  const source = await response.text();
  const parsed = new DOMParser().parseFromString(source, 'image/svg+xml');
  if (parsed.querySelector('parsererror')) throw new Error('Pak Guru Aidan rig SVG is not valid XML.');

  const root = parsed.documentElement;
  const defs = root.querySelector(':scope > defs');
  const serializer = new XMLSerializer();
  const entries = Array.from(root.children).filter(
    (node) => node.tagName.toLowerCase() === 'g' && node.id,
  );
  const images: PakGuruRigImages = {};

  await Promise.all(LAYER_ORDER.map(async (id) => {
    const group = entries.find((node) => node.id === id);
    if (!group) return;
    const isolated = parsed.createElementNS('http://www.w3.org/2000/svg', 'svg');
    isolated.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    isolated.setAttribute('width', root.getAttribute('width') || '900');
    isolated.setAttribute('height', root.getAttribute('height') || '1200');
    isolated.setAttribute('viewBox', root.getAttribute('viewBox') || '0 0 900 1200');
    if (defs) isolated.appendChild(defs.cloneNode(true));
    isolated.appendChild(group.cloneNode(true));
    images[id] = await imageFromSvg(serializer.serializeToString(isolated));
  }));

  const missingLayers = LAYER_ORDER.filter((id) => !images[id]);
  if (missingLayers.length > 0) {
    throw new Error(`Pak Guru Aidan rig is missing layers: ${missingLayers.join(', ')}`);
  }
  return images;
}
