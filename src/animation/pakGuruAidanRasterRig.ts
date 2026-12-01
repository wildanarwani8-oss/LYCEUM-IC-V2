/**
 * PNG-only layered raster loader for the approved Pak Guru Aidan artwork.
 * PSD is the editable source master; transparent PNG layers are the runtime assets.
 */
import { PAK_GURU_AIDAN_LAYER_SEMANTICS } from './pakGuruAidanSideAdapter';
import type { PakGuruLayerSemantics } from './pakGuruAidanSideAdapter';

export type PakGuruRigLayerId =
  | 'leg-left' | 'leg-right' | 'torso' | 'shirt' | 'vest' | 'jacket-back'
  | 'arm-left-upper' | 'arm-right-upper' | 'arm-left-fore' | 'arm-right-fore'
  | 'hand-left' | 'hand-right' | 'hand-left-open' | 'hand-right-open' | 'hand-right-point'
  | 'neck' | 'head-base' | 'hair' | 'eyebrows' | 'eyes' | 'glasses' | 'nose' | 'mouth' | 'facial-hair';

export type PakGuruRigJointId =
  | 'hip' | 'neck' | 'shoulder-left' | 'elbow-left' | 'wrist-left'
  | 'shoulder-right' | 'elbow-right' | 'wrist-right';

export interface PakGuruRigImages extends Partial<Record<PakGuruRigLayerId, HTMLImageElement>> {
  /** Accepted full-canvas pivots copied from the attested runtime manifest. */
  layerPivots: Record<PakGuruRigLayerId, { x: number; y: number }>;
  /** Additive anatomical metadata; legacy image keys and pivots remain unchanged. */
  layerSemantics: Record<PakGuruRigLayerId, PakGuruLayerSemantics>;
}

export const PAK_GURU_AIDAN_LAYER_ORDER: PakGuruRigLayerId[] = [
  'leg-left', 'leg-right', 'torso', 'shirt', 'vest', 'jacket-back',
  'arm-left-upper', 'arm-right-upper', 'arm-left-fore', 'arm-right-fore',
  'hand-left', 'hand-right', 'hand-left-open', 'hand-right-open', 'hand-right-point',
  'neck', 'head-base', 'hair', 'eyebrows', 'eyes', 'glasses', 'nose', 'mouth', 'facial-hair',
];

export const PAK_GURU_AIDAN_LAYER_PIVOT_BINDING: Record<PakGuruRigLayerId, PakGuruRigJointId> = {
  'leg-left': 'hip', 'leg-right': 'hip', torso: 'hip', shirt: 'hip', vest: 'hip', 'jacket-back': 'hip',
  'arm-left-upper': 'shoulder-left', 'arm-right-upper': 'shoulder-right',
  'arm-left-fore': 'elbow-left', 'arm-right-fore': 'elbow-right',
  'hand-left': 'wrist-left', 'hand-left-open': 'wrist-left',
  'hand-right': 'wrist-right', 'hand-right-open': 'wrist-right', 'hand-right-point': 'wrist-right',
  neck: 'neck', 'head-base': 'neck', hair: 'neck', eyebrows: 'neck', eyes: 'neck',
  glasses: 'neck', nose: 'neck', mouth: 'neck', 'facial-hair': 'neck',
};

export interface PakGuruAidanPivotAcceptance {
  schemaVersion: 1;
  status: 'accepted';
  reportSha256: string;
  sourcePsdSha256: string;
  acceptedAt: string;
  reviewer: string;
  rootPivotJoint: 'hip';
  acceptedJoints: Record<PakGuruRigJointId, { x: number; y: number }>;
}

export interface PakGuruAidanRasterLayer {
  path: string;
  order: number;
  pivot: { x: number; y: number };
  pivotJointId: PakGuruRigJointId;
  dependsOn: PakGuruRigLayerId[];
}

export interface PakGuruAidanRasterManifest {
  schemaVersion: 3;
  characterId: 'pak-guru-aidan';
  canvas: { width: number; height: number };
  pivotAcceptance: PakGuruAidanPivotAcceptance;
  layers: Record<PakGuruRigLayerId, PakGuruAidanRasterLayer>;
}

const RASTER_ASSET_ROOT = '/assets/characters/pak-guru-aidan/';
const REQUIRED_JOINTS: PakGuruRigJointId[] = [
  'hip', 'neck', 'shoulder-left', 'elbow-left', 'wrist-left',
  'shoulder-right', 'elbow-right', 'wrist-right',
];
const SHA256_PATTERN = /^[a-f0-9]{64}$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function isPoint(value: unknown): value is { x: number; y: number } {
  if (!isRecord(value)) return false;
  return typeof value.x === 'number' && Number.isFinite(value.x) && value.x >= 0 && value.x <= 899
    && typeof value.y === 'number' && Number.isFinite(value.y) && value.y >= 0 && value.y <= 1199;
}

function samePoint(a: { x: number; y: number }, b: { x: number; y: number }): boolean {
  return a.x === b.x && a.y === b.y;
}

export function validatePakGuruAidanRasterManifest(value: unknown): value is PakGuruAidanRasterManifest {
  if (!isRecord(value) || value.schemaVersion !== 3 || value.characterId !== 'pak-guru-aidan') return false;
  if (!isRecord(value.canvas) || value.canvas.width !== 900 || value.canvas.height !== 1200) return false;

  // A runtime manifest is not allowed to carry freehand pivots. It must include
  // a complete acceptance attestation tied to the measured report and source PSD.
  const acceptance = value.pivotAcceptance;
  if (!isRecord(acceptance) || acceptance.schemaVersion !== 1 || acceptance.status !== 'accepted'
    || !SHA256_PATTERN.test(String(acceptance.reportSha256 ?? ''))
    || !SHA256_PATTERN.test(String(acceptance.sourcePsdSha256 ?? ''))
    || typeof acceptance.acceptedAt !== 'string' || !Number.isFinite(Date.parse(acceptance.acceptedAt))
    || typeof acceptance.reviewer !== 'string' || !acceptance.reviewer.trim()
    || acceptance.rootPivotJoint !== 'hip' || !isRecord(acceptance.acceptedJoints)) return false;

  const acceptedJoints = acceptance.acceptedJoints;
  if (Object.keys(acceptedJoints).length !== REQUIRED_JOINTS.length
    || REQUIRED_JOINTS.some((joint) => !isPoint(acceptedJoints[joint]))) return false;

  const rawLayers = value.layers;
  if (!isRecord(rawLayers)) return false;
  const paths: string[] = [];
  const orders: number[] = [];
  const dependencies = new Map<PakGuruRigLayerId, PakGuruRigLayerId[]>();

  for (const id of PAK_GURU_AIDAN_LAYER_ORDER) {
    const rawLayer = rawLayers[id];
    if (!isRecord(rawLayer)) return false;
    const path = rawLayer.path;
    if (typeof path !== 'string' || !path.startsWith(RASTER_ASSET_ROOT)) return false;
    const filename = path.slice(RASTER_ASSET_ROOT.length);
    if (!/^[a-z0-9-]+[.]png$/.test(filename)) return false;
    if (!Number.isInteger(rawLayer.order) || (rawLayer.order as number) < 0) return false;
    if (!isPoint(rawLayer.pivot)) return false;

    const expectedJoint = PAK_GURU_AIDAN_LAYER_PIVOT_BINDING[id];
    if (rawLayer.pivotJointId !== expectedJoint
      || !samePoint(rawLayer.pivot, acceptedJoints[expectedJoint] as { x: number; y: number })) return false;

    if (!Array.isArray(rawLayer.dependsOn) || !rawLayer.dependsOn.every(
      (dependency) => typeof dependency === 'string' && PAK_GURU_AIDAN_LAYER_ORDER.includes(dependency as PakGuruRigLayerId),
    )) return false;
    if (new Set(rawLayer.dependsOn).size !== rawLayer.dependsOn.length) return false;
    if (rawLayer.dependsOn.includes(id)) return false;
    dependencies.set(id, rawLayer.dependsOn as PakGuruRigLayerId[]);
    paths.push(path);
    orders.push(rawLayer.order as number);
  }
  if (Object.keys(rawLayers).length !== PAK_GURU_AIDAN_LAYER_ORDER.length) return false;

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
    throw new Error('Pak Guru Aidan raster manifest is invalid, lacks accepted pivot provenance, or is incomplete.');
  }
  const layerPivots = Object.fromEntries(
    PAK_GURU_AIDAN_LAYER_ORDER.map((id) => [id, manifest.layers[id].pivot]),
  ) as Record<PakGuruRigLayerId, { x: number; y: number }>;
  const images: PakGuruRigImages = { layerPivots, layerSemantics: PAK_GURU_AIDAN_LAYER_SEMANTICS };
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
