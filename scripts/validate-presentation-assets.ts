import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const mustExist = [
  'public/assets/characters/pak-guru-aidan/pak-guru-aidan-front.svg',
  'public/assets/characters/pak-guru-aidan/pak-guru-aidan-rig-ready.svg',
  'public/assets/characters/kristoper-asnawi/kristoper-asnawi-front.svg',
  'public/assets/characters/asep-sekelekton/asep-sekelekton-front.svg',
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
console.log('Presentation asset validation passed: trio source files, 3 new backgrounds, prop sprite and scene manifest.');
