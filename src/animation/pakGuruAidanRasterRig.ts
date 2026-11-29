/**
 * PNG-only layered raster loader for the approved Pak Guru Aidan artwork.
 * PSD is the editable source master; transparent PNG layers are the runtime assets.
 */
export type PakGuruRigLayerId =
  | 'leg-left' | 'leg-right' | 'torso' | 'shirt' | 'vest' | 'jacket-back'
  | 'arm-left-upper' | 'arm-right-upper' | 'arm-left-fore' | 'arm-right-fore'
  | 'hand-left' | 'hand-right' | 'hand-left-open' | 'hand-right-open' | 'hand-right-point'
  | 'neck' | 'head-base' | 'hair' | 'eyebrows' | 'eyes' | 'glasses' | 'nose' | 'mouth' | 'facial-hair';

export type PakGuruRigImages = Partial<Record<PakGuruRigLayerId, HTMLImageElement>>;

const LAYER_ORDER: PakGuruRigLayerId[] = [
  'leg-left', 'leg-right', 'torso', 'shirt', 'vest', 'jacket-back',
  'arm-left-upper', 'arm-right-upper', 'arm-left-fore', 'arm-right-fore',
  'hand-left', 'hand-right', 'hand-left-open', 'hand-right-open', 'hand-right-point',
  'neck', 'head-base', 'hair', 'eyebrows', 'eyes', 'glasses', 'nose', 'facial-hair', 'mouth',
];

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
    if (typeof path !== 'string' || !path.startsWith(RASTER_ASSET_ROOT)) return false;
    const filename = path.slice(RASTER_ASSET_ROOT.length);
    if (!/^[a-z0-9-]+[.]png$/.test(filename)) return false;
    paths.push(path);
  }
  return new Set(paths).size === LAYER_ORDER.length;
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
    const image = await imageFromRasterUrl(path);
    if (image.naturalWidth !== manifest.canvas.width || image.naturalHeight !== manifest.canvas.height) {
      throw new Error(`Pak Guru Aidan raster layer has incorrect dimensions: ${id}`);
    }
    images[id] = image;
  }));
  return images;
}

/** Missing/incomplete PSD-exported PNG artwork returns null; there is no SVG fallback. */
export async function loadPakGuruAidanRig(): Promise<PakGuruRigImages | null> {
  return loadPakGuruAidanRasterRig();
}
