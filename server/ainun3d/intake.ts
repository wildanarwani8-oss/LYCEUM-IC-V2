import { getAinun3DImportFormat, validateAinun3DAsset, type Ainun3DImportFormat } from './capability.ts';

export const MAX_AINUN_3D_ASSET_BYTES = 40 * 1024 * 1024;

const ALLOWED_MIME_TYPES = new Set([
  'application/octet-stream',
  'application/json',
  'model/gltf-binary',
  'model/gltf+json',
  'text/plain',
]);

export interface DecodedAinun3DAsset {
  format: Ainun3DImportFormat;
  mimeType: string;
  bytes: Buffer;
}

/** Decode and validate a bounded base64 data URL; this does not unpack archives or resolve external references. */
export function decodeAinun3DDataUrl(filename: string, dataUrl: string): DecodedAinun3DAsset {
  const format = getAinun3DImportFormat(filename);
  if (!format) throw new Error('Unsupported 3D asset extension. Accepted: GLB, glTF, OBJ, FBX.');

  const match = /^data:([^;,]+);base64,([A-Za-z0-9+/]+={0,2})$/i.exec(dataUrl);
  if (!match) throw new Error('Invalid 3D asset payload. Expected a base64 data URL.');

  const mimeType = match[1].toLowerCase();
  if (!ALLOWED_MIME_TYPES.has(mimeType)) throw new Error('Unsupported 3D asset MIME type.');

  const encoded = match[2];
  if (encoded.length > Math.ceil(MAX_AINUN_3D_ASSET_BYTES / 3) * 4 + 4) {
    throw new Error(`3D asset exceeds the ${MAX_AINUN_3D_ASSET_BYTES}-byte intake limit.`);
  }
  const bytes = Buffer.from(encoded, 'base64');
  if (bytes.length === 0) throw new Error('3D asset is empty.');
  if (bytes.length > MAX_AINUN_3D_ASSET_BYTES) {
    throw new Error(`3D asset exceeds the ${MAX_AINUN_3D_ASSET_BYTES}-byte intake limit.`);
  }
  if (bytes.toString('base64').replace(/=+$/, '') !== encoded.replace(/=+$/, '')) {
    throw new Error('3D asset payload is not valid canonical base64.');
  }

  const mimeMatchesFormat =
    mimeType === 'application/octet-stream' ||
    (format === 'glb' && mimeType === 'model/gltf-binary') ||
    (format === 'gltf' && (mimeType === 'model/gltf+json' || mimeType === 'application/json')) ||
    ((format === 'obj' || format === 'fbx') && mimeType === 'text/plain');
  if (!mimeMatchesFormat) throw new Error(`MIME type does not match the ${format.toUpperCase()} file extension.`);

  const validation = validateAinun3DAsset(filename, bytes, MAX_AINUN_3D_ASSET_BYTES);
  if (!validation.valid) throw new Error(validation.error || '3D asset validation failed.');

  return { format, mimeType, bytes };
}
