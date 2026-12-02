import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
export const AINUN_3D_IMPORT_FORMATS = ['glb', 'gltf', 'obj', 'fbx'] as const;
export type Ainun3DImportFormat = (typeof AINUN_3D_IMPORT_FORMATS)[number];

export function getAinun3DImportFormat(filename: string): Ainun3DImportFormat | null {
  const extension = filename.split('.').pop()?.toLowerCase();
  return AINUN_3D_IMPORT_FORMATS.includes(extension as Ainun3DImportFormat)
    ? (extension as Ainun3DImportFormat)
    : null;
}

export interface Ainun3DAssetValidation {
  valid: boolean;
  format: Ainun3DImportFormat | null;
  sizeBytes: number;
  error: string | null;
}

/** Validate basic container signatures before an asset can enter the internal pipeline. */
export function validateAinun3DAsset(
  filename: string,
  bytes: Uint8Array,
  maxBytes = 100 * 1024 * 1024,
): Ainun3DAssetValidation {
  const format = getAinun3DImportFormat(filename);
  const fail = (error: string): Ainun3DAssetValidation => ({
    valid: false, format, sizeBytes: bytes.byteLength, error,
  });
  if (!format) return fail('Unsupported 3D asset extension. Accepted: GLB, glTF, OBJ, FBX.');
  if (bytes.byteLength === 0) return fail('3D asset is empty.');
  if (bytes.byteLength > maxBytes) return fail(`3D asset exceeds the ${maxBytes}-byte intake limit.`);

  const header = new TextDecoder().decode(bytes.slice(0, Math.min(bytes.byteLength, 64)));
  let signatureValid = false;
  if (format === 'glb') {
    if (bytes.byteLength >= 12 && header.slice(0, 4) === 'glTF') {
      const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
      signatureValid = view.getUint32(4, true) === 2 && view.getUint32(8, true) === bytes.byteLength;
    }
  } else if (format === 'gltf') {
    try {
      const doc = JSON.parse(new TextDecoder().decode(bytes)) as { asset?: { version?: string } };
      signatureValid = typeof doc.asset?.version === 'string' && doc.asset.version.startsWith('2.');
    } catch {
      signatureValid = false;
    }
  } else if (format === 'obj') {
    signatureValid = /^(v|vn|vt|f|o|g|mtllib)\s/m.test(new TextDecoder().decode(bytes.slice(0, 8192)));
  } else if (format === 'fbx') {
    signatureValid = header.startsWith('Kaydara FBX Binary') || header.startsWith('; FBX');
  }
  return signatureValid
    ? { valid: true, format, sizeBytes: bytes.byteLength, error: null }
    : fail(`File content does not match a valid ${format.toUpperCase()} header.`);
}

async function commandExists(command: string): Promise<boolean> {
  try {
    const locator = process.platform === 'win32' ? 'where.exe' : 'which';
    await execFileAsync(locator, [command]);
    return true;
  } catch {
    return false;
  }
}

/**
 * Internal capability probe only. This deliberately does not claim model generation,
 * auto-rigging, or production rendering unless a local engine is actually detected.
 */
export async function getAinun3DCapabilityStatus() {
  const [blenderAvailable, assimpAvailable] = await Promise.all([
    commandExists('blender'),
    commandExists('assimp'),
  ]);
  return {
    integrated: true,
    executionMode: blenderAvailable ? 'local_blender_available' : assimpAvailable ? 'local_assimp_available' : 'asset_intake_contract_only',
    engines: {
      blender: { available: blenderAvailable, role: 'local_scene_processing_and_rendering' },
      assimp: { available: assimpAvailable, role: 'local_asset_conversion_and_inspection' },
      meshyApi: { available: false, reason: 'Meshy Free does not provide production API access.' },
    },
    acceptedImportFormats: [...AINUN_3D_IMPORT_FORMATS],
    capabilities: {
      assetFormatRecognition: true,
      localSceneProcessing: blenderAvailable,
      localAssetConversion: assimpAvailable,
      textTo3DGeneration: false,
      automaticRigging: false,
      automaticAnimation: false,
    },
    policy: {
      freeFirst: true,
      paidProvidersEnabled: false,
      noExternalMeshyApiCalls: true,
    },
    note: 'This is an internal capability adapter and environment probe, not a claim that 3D generation or rigging is already operational.',
  };
}
