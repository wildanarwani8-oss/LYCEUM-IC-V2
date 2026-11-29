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

export const PAK_GURU_AIDAN_LAYER_ORDER: PakGuruRigLayerId[] = [
  'leg-left', 'leg-right', 'torso', 'shirt', 'vest', 'jacket-back',
  'arm-left-upper', 'arm-right-upper', 'arm-left-fore', 'arm-right-fore',
  'hand-left', 'hand-right', 'hand-left-open', 'hand-right-open', 'hand-right-point',
  'neck', 'head-base', 'hair', 'eyebrows', 'eyes', 'glasses', 'nose', 'mouth', 'facial-hair',
];

export interface PakGuruAidanRasterLayer {
  path: string;
  order: number;
  pivot: { x: number; y: number };
  dependsOn: PakGuruRigLayerId[];
}

export interface PakGuruAidanRasterManifest {
  schemaVersion: 2;
  characterId: 'pak-guru-aidan';
  canvas: { width: number; height: number };
  layers: Record<PakGuruRigLayerId, PakGuruAidanRasterLayer>;
}

const RASTER_ASSET_ROOT = '/assets/characters/pak-guru-aidan/';

export function validatePakGuruAidanRasterManifest(value: unknown): value is PakGuruAidanRasterManifest {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const manifest = value as Record<string, unknown>;
  if (manifest.schemaVersion !== 2 || manifest.characterId !== 'pak-guru-aidan') return false;
  const canvas = manifest.canvas;
  if (!canvas || typeof canvas !== 'object' || Array.isArray(canvas)) return false;
  const dimensions = canvas as Record<string, unknown>;
  if (dimensions.width !== 900 || dimensions.height !== 1200) return false;
  const rawLayers = manifest.layers;
  if (!rawLayers || typeof rawLayers !== 'object' || Array.isArray(rawLayers)) return false;
  const layers = rawLayers as Record<string, unknown>;
  const paths: string[] = [];
  const orders: number[] = [];
  const dependencies = new Map<PakGuruRigLayerId, PakGuruRigLayerId[]>();
  for (const id of PAK_GURU_AIDAN_LAYER_ORDER) {
    const rawLayer = layers[id];
    if (!rawLayer || typeof rawLayer !== 'object' || Array.isArray(rawLayer)) return false;
    const layer = rawLayer as Record<string, unknown>;
    const path = layer.path;
    if (typeof path !== 'string' || !path.startsWith(RASTER_ASSET_ROOT)) return false;
    const filename = path.slice(RASTER_ASSET_ROOT.length);
    if (!/^[a-z0-9-]+[.]png$/.test(filename)) return false;
    if (!Number.isInteger(layer.order) || (layer.order as number) < 0) return false;
    const pivot = layer.pivot;
    if (!pivot || typeof pivot !== 'object' || Array.isArray(pivot)) return false;
    const point = pivot as Record<string, unknown>;
    if (typeof point.x !== 'number' || !Number.isFinite(point.x) || point.x < 0 || point.x > 900) return false;
    if (typeof point.y !== 'number' || !Number.isFinite(point.y) || point.y < 0 || point.y > 1200) return false;
    if (!Array.isArray(layer.dependsOn) || !layer.dependsOn.every(
      (dependency) => typeof dependency === 'string' && PAK_GURU_AIDAN_LAYER_ORDER.includes(dependency as PakGuruRigLayerId),
    )) return false;
    if (new Set(layer.dependsOn).size !== layer.dependsOn.length) return false;
    if (layer.dependsOn.includes(id)) return false;
    dependencies.set(id, layer.dependsOn as PakGuruRigLayerId[]);
    paths.push(path);
    orders.push(layer.order as number);
  }
  if (Object.keys(layers).length !== PAK_GURU_AIDAN_LAYER_ORDER.length) return false;

  // Dependency edges must form a DAG; cycles can deadlock layer preparation/order.
  const visiting = new Set<PakGuruRigLayerId>();
  const visited = new Set<PakGuruRigLayerId>();
  const hasCycle = (id: PakGuruRigLayerId): boolean => {
    if (visiting.has(id)) return true;
    if (visited.has(id)) return false;
    visiting.add(id);
    for (const dependency of dependencies.get(id) ?? []) {
      if (hasCycle(dependency)) return true;
    }
    visiting.delete(id);
    visited.add(id);
    return false;
  };
  if (PAK_GURU_AIDAN_LAYER_ORDER.some(hasCycle)) return false;

  return new Set(paths).size === PAK_GURU_AIDAN_LAYER_ORDER.length
    && new Set(orders).size === PAK_GURU_AIDAN_LAYER_ORDER.length;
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
  await Promise.all(PAK_GURU_AIDAN_LAYER_ORDER.map(async (id) => {
    const path = manifest.layers[id].path;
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
