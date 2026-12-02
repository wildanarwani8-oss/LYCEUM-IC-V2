import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const mustExist = [
  'public/assets/presentation/backgrounds/science-lab.svg',
  'public/assets/presentation/backgrounds/history-gallery.svg',
  'public/assets/presentation/backgrounds/library-knowledge.svg',
  'public/assets/presentation/props/education-props-sprite.svg',
  'public/assets/characters/character-pack-manifest.json',
  'public/assets/presentation/scene-presets.json',
];
for (const rel of mustExist) {
  const full = path.join(root, rel);
  if (!fs.existsSync(full)) throw new Error(`Missing production asset: ${rel}`);
  if (rel.endsWith('.svg')) {
    const source = fs.readFileSync(full, 'utf8');
    if (!source.trimStart().startsWith('<svg') || !source.includes('</svg>')) {
      throw new Error(`Invalid SVG root structure: ${rel}`);
    }
  }
}
const scenes = JSON.parse(fs.readFileSync(path.join(root, 'public/assets/presentation/scene-presets.json'), 'utf8'));
for (const scene of scenes.scenePresets) {
  if (scene.backdrop.startsWith('/assets/')) {
    const rel = path.join('public', scene.backdrop.replace(/^\//, ''));
    if (!fs.existsSync(path.join(root, rel))) throw new Error(`Scene backdrop missing: ${scene.id}`);
  }
}
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'public/assets/characters/character-pack-manifest.json'), 'utf8'));
if (manifest.characters.length !== 3) throw new Error('Expected exactly three canonical characters');

function validateSvgLayers(rel: string, required: string[]) {
  const source = fs.readFileSync(path.join(root, rel), 'utf8');
  const ids = [...source.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  if (new Set(ids).size !== ids.length) throw new Error(`Duplicate SVG id in ${rel}`);
  for (const id of required) {
    if (!ids.includes(id)) throw new Error(`Missing SVG layer ${id} in ${rel}`);
  }
  if (!/<svg\b[^>]*viewBox=/i.test(source)) throw new Error(`SVG viewBox missing: ${rel}`);
}
validateSvgLayers('public/assets/presentation/props/education-props-sprite.svg',
  ['prop-whiteboard','prop-open-book','prop-lightbulb','prop-atom','prop-magnifier','prop-timeline','prop-speech-bubble','prop-map']);
const characterManifest = JSON.parse(fs.readFileSync(path.join(root, 'public/assets/characters/character-pack-manifest.json'), 'utf8'));
for (const character of characterManifest.characters) {
  if (character.sourceMasterFormat !== 'PSD' || character.runtimeAssetFormat !== 'PNG') {
    throw new Error(`Character must declare PSD source and PNG runtime formats: ${character.id}`);
  }
  if (character.frontViewAsset) {
    throw new Error(`Character manifest must not reference a legacy SVG/front-view asset: ${character.id}`);
  }
  if (character.id !== 'pak-guru-aidan' && character.artworkStatus !== 'legacy-svg-prototype-to-be-retired; PSD/PNG-production-pending') {
    throw new Error(`Secondary character must remain explicitly marked as pending PSD/PNG migration: ${character.id}`);
  }
}

console.log('Presentation asset validation passed: PSD/PNG declarations for all characters, no legacy character SVG manifest references, 3 presentation backgrounds and prop sprite.');
