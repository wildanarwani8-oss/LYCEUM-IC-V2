import { isMeteredGeminiTtsExplicitlyApproved } from '../server/ainunVoice/providerRegistry.ts';
import { AINUN_3D_IMPORT_FORMATS, getAinun3DImportFormat } from '../server/ainun3d/capability.ts';

const original = process.env.AINUN_ALLOW_METERED_GEMINI_TTS;
try {
  delete process.env.AINUN_ALLOW_METERED_GEMINI_TTS;
  if (isMeteredGeminiTtsExplicitlyApproved()) throw new Error('Metered Gemini TTS must be disabled by default.');
  process.env.AINUN_ALLOW_METERED_GEMINI_TTS = 'false';
  if (isMeteredGeminiTtsExplicitlyApproved()) throw new Error('Only literal true may opt in to metered Gemini TTS.');
  process.env.AINUN_ALLOW_METERED_GEMINI_TTS = 'true';
  if (!isMeteredGeminiTtsExplicitlyApproved()) throw new Error('Explicit metered-provider opt-in was not recognized.');
} finally {
  if (original === undefined) delete process.env.AINUN_ALLOW_METERED_GEMINI_TTS;
  else process.env.AINUN_ALLOW_METERED_GEMINI_TTS = original;
}

for (const ext of AINUN_3D_IMPORT_FORMATS) {
  if (getAinun3DImportFormat(`character.${ext}`) !== ext) throw new Error(`3D format ${ext} was not recognized.`);
}
if (getAinun3DImportFormat('character.psd') !== null) throw new Error('2D PSD must not be treated as a 3D model.');
if (getAinun3DImportFormat('character.exe') !== null) throw new Error('Unsupported executable was accepted.');

console.log('AINUN production guards passed: metered TTS is opt-in; 3D format recognition is bounded.');
