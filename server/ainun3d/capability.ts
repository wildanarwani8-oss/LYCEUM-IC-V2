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

async function commandExists(command: string): Promise<boolean> {
  try {
    await execFileAsync('which', [command]);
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
