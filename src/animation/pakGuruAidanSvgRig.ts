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

async function loadPakGuruAidanSvgRig(): Promise<PakGuruRigImages> {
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


/**
 * Raster-first source contract. The manifest is intentionally separate from the
 * SVG prototype so a future approved PSD/PNG extraction can be enabled without
 * changing the canvas animation API.
 */
export interface PakGuruAidanRasterManifest {
  schemaVersion: 1;
  characterId: 'pak-guru-aidan';
  canvas: { width: number; height: number };
  layers: Record<PakGuruRigLayerId, string>;
}

const RASTER_ASSET_ROOT = '/assets/characters/pak-guru-aidan/';

export function validatePakGuruAidanRasterManifest(value: unknown): value is PakGuruAidanRasterManifest {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const manifest = value as Record<string, unknown>;
  if (manifest.schemaVersion !== 1 || manifest.characterId !== 'pak-guru-aidan') return false;

  const canvas = manifest.canvas;
  if (!canvas || typeof canvas !== 'object' || Array.isArray(canvas)) return false;
  const dimensions = canvas as Record<string, unknown>;
  if (dimensions.width !== 900 || dimensions.height !== 1200) return false;

  const rawLayers = manifest.layers;
  if (!rawLayers || typeof rawLayers !== 'object' || Array.isArray(rawLayers)) return false;
  const layers = rawLayers as Record<string, unknown>;
  const paths: string[] = [];

  for (const id of LAYER_ORDER) {
    const path = layers[id];
    if (
      typeof path !== 'string' ||
      !path.startsWith(RASTER_ASSET_ROOT) ||
      !/^\\/assets\\/characters\\/pak-guru-aidan\\/[a-z0-9-]+\\.png$/.test(path)
    ) return false;
    paths.push(path);
  }

  // Every independently animated part must have its own source image.
  return new Set(paths).size === LAYER_ORDER.length;
}**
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

async function loadPakGuruAidanSvgRig(): Promise<PakGuruRigImages> {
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


/**
 * Raster-first source contract. The manifest is intentionally separate from the
 * SVG prototype so a future approved PSD/PNG extraction can be enabled without
 * changing the canvas animation API.
 */
export interface PakGuruAidanRasterManifest {
  schemaVersion: 1;
  characterId: 'pak-guru-aidan';
  canvas: { width: number; height: number };
  layers: Record<PakGuruRigLayerId, string>;
}

const RASTER_ASSET_ROOT = '/assets/characters/pak-guru-aidan/';

export function validatePakGuruAidanRasterManifest(value: unknown): value is PakGuruAidanRasterManifest {
  if (!value || typeof value !== 'object') return false;
  const manifest = value as Partial<PakGuruAidanRasterManifest>;
  if (manifest.schemaVersion !== 1 || manifest.characterId !== 'pak-guru-aidan') return false;
  if (!manifest.canvas || !Number.isInteger(manifest.canvas.width) || !Number.isInteger(manifest.canvas.height)) return false;
  if (manifest.canvas.width !== 900 || manifest.canvas.height !== 1200 || !manifest.layers) return false;
  return LAYER_ORDER.every((id) => {
    const path = manifest.layers?.[id];
    return typeof path === 'string' &&
      path.startsWith(RASTER_ASSET_ROOT) &&
      path.endsWith('.png') &&
      !path.includes('..');
  });
}

function imageFromRasterUrl(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Unable to load Pak Guru Aidan raster layer: ${src}`));
    image.src = src;
  });
}

async function loadPakGuruAidanRasterRig(): Promise<PakGuruRigImages | null> {
  const response = await fetch(`${RASTER_ASSET_ROOT}rig-raster-manifest.json`);
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`Pak Guru Aidan raster manifest request failed (${response.status}).`);
  const manifest: unknown = await response.json();
  if (!validatePakGuruAidanRasterManifest(manifest)) {
    throw new Error('Pak Guru Aidan raster manifest is invalid or incomplete.');
  }
  const images: PakGuruRigImages = {};
  await Promise.all(LAYER_ORDER.map(async (id) => {
    const path = manifest.layers[id];
    if (path) {
      const image = await imageFromRasterUrl(path);
      if (image.naturalWidth !== manifest.canvas.width || image.naturalHeight !== manifest.canvas.height) {
        throw new Error(`Pak Guru Aidan raster layer has incorrect dimensions: ${id}`);
      }
      images[id] = image;
    }
  }));
  return images;
}

/**
 * Prefer approved transparent PNG layers when a complete raster manifest exists.
 * Until the CEO-approved raster source is supplied, retain the SVG prototype as
 * a reversible fallback so existing preview/export flows remain usable.
 */
export async function loadPakGuruAidanRig(): Promise<PakGuruRigImages> {
  const rasterRig = await loadPakGuruAidanRasterRig();
  return rasterRig ?? loadPakGuruAidanSvgRig();
}
