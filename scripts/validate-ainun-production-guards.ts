import { isMeteredGeminiTtsExplicitlyApproved } from '../server/ainunVoice/providerRegistry.ts';
import { evaluateAinunTtsDispatch } from '../server/ainunTtsDispatch.ts';
import { AINUN_3D_IMPORT_FORMATS, getAinun3DImportFormat, validateAinun3DAsset } from '../server/ainun3d/capability.ts';
import { decodeAinun3DDataUrl } from '../server/ainun3d/intake.ts';

const original = process.env.AINUN_ALLOW_METERED_GEMINI_TTS;
try {
  delete process.env.AINUN_ALLOW_METERED_GEMINI_TTS;
  if (isMeteredGeminiTtsExplicitlyApproved()) throw new Error('Metered Gemini TTS must be disabled by default.');
  process.env.AINUN_ALLOW_METERED_GEMINI_TTS = 'false';
  if (isMeteredGeminiTtsExplicitlyApproved()) throw new Error('Only literal true may opt in to metered Gemini TTS.');
  process.env.AINUN_ALLOW_METERED_GEMINI_TTS = 'true';
  if (!isMeteredGeminiTtsExplicitlyApproved()) throw new Error('Explicit metered-provider opt-in was not recognized.');
  const geminiGate = evaluateAinunTtsDispatch({
    providerId: 'gemini', language: 'id', voiceId: 'Kore', monetizedJob: true,
  });
  if (geminiGate.allowed) throw new Error('Metered opt-in must not bypass the exact-manifest License Gate.');
} finally {
  if (original === undefined) delete process.env.AINUN_ALLOW_METERED_GEMINI_TTS;
  else process.env.AINUN_ALLOW_METERED_GEMINI_TTS = original;
}

for (const ext of AINUN_3D_IMPORT_FORMATS) {
  if (getAinun3DImportFormat(`character.${ext}`) !== ext) throw new Error(`3D format ${ext} was not recognized.`);
}
if (getAinun3DImportFormat('character.psd') !== null) throw new Error('2D PSD must not be treated as a 3D model.');
if (getAinun3DImportFormat('character.exe') !== null) throw new Error('Unsupported executable was accepted.');
const utf8 = (value: string) => new TextEncoder().encode(value);
const glb = new Uint8Array(12);
glb.set(utf8('glTF'), 0);
new DataView(glb.buffer).setUint32(4, 2, true);
new DataView(glb.buffer).setUint32(8, 12, true);
if (!validateAinun3DAsset('model.glb', glb).valid) throw new Error('Valid GLB header was rejected.');
const wrongLengthGlb = glb.slice();
new DataView(wrongLengthGlb.buffer).setUint32(8, 99, true);
if (validateAinun3DAsset('model.glb', wrongLengthGlb).valid) throw new Error('GLB with mismatched declared length was accepted.');
if (!validateAinun3DAsset('model.gltf', utf8('{"asset":{"version":"2.0"}}')).valid) throw new Error('Valid glTF JSON was rejected.');
if (!validateAinun3DAsset('model.obj', utf8('v 0 0 0\nf 1 1 1\n')).valid) throw new Error('Valid OBJ header was rejected.');
if (!validateAinun3DAsset('model.fbx', utf8('Kaydara FBX Binary')).valid) throw new Error('Valid FBX header was rejected.');
if (validateAinun3DAsset('model.glb', utf8('not a GLB')).valid) throw new Error('Invalid GLB signature was accepted.');
if (validateAinun3DAsset('model.obj', new Uint8Array(0)).valid) throw new Error('Empty 3D asset was accepted.');
if (validateAinun3DAsset('model.obj', new Uint8Array(16), 8).valid) throw new Error('Oversized 3D asset was accepted.');

const validGlbDataUrl = `data:model/gltf-binary;base64,${Buffer.from(glb).toString('base64')}`;
const decodedGlb = decodeAinun3DDataUrl('model.glb', validGlbDataUrl);
if (decodedGlb.format !== 'glb' || decodedGlb.bytes.byteLength !== glb.byteLength) {
  throw new Error('Valid GLB data URL was not decoded correctly.');
}
for (const [filename, dataUrl] of [
  ['model.exe', validGlbDataUrl],
  ['model.glb', 'data:text/html;base64,PHNjcmlwdD4='],
  ['model.glb', 'data:model/gltf-binary;base64,not-valid-base64!'],
  ['model.obj', validGlbDataUrl],
] as const) {
  let rejected = false;
  try { decodeAinun3DDataUrl(filename, dataUrl); } catch { rejected = true; }
  if (!rejected) throw new Error(`Unsafe 3D intake payload was accepted: ${filename}`);
}



console.log('AINUN production guards passed: metered TTS is opt-in; 3D format recognition is bounded.');
