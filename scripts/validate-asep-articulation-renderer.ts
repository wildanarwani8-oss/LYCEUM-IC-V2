import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = 'public/assets/characters/asep-sekelekton/';
const svg = await readFile(root + 'asep-sekelekton-rig-draft.svg', 'utf8');
const loader = await readFile('src/animation/trioCharacterSvgRig.ts', 'utf8');
const renderer = await readFile('src/animation/trio/drawAsepArticulationRig.ts', 'utf8');
const overlay = await readFile(root + 'asep-pivot-coordinate-overlay.svg', 'utf8');
const activeBridge = await readFile('src/animation/trio/drawAsep.ts', 'utf8');
const groups = [...svg.matchAll(/<g id="([^"]+)"[^>]*data-pivot="([^"]+)"/g)];
const ids = groups.map((m) => m[1]);
assert.equal(groups.length, 38, 'SVG must declare 38 pivot metadata entries');
assert.equal(new Set(ids).size, 38, 'SVG pivot group IDs must be unique');
assert.match(loader, /loadAsepArticulationRig/);
assert.match(renderer, /ASEP_ARTICULATION_LAYER_ORDER/);
assert.match(activeBridge, /drawAsepSekelektonSvgRig/);
assert.match(activeBridge, /drawAsepArticulationRig/);
assert.match(renderer, /ctx\.rotate\(angle\)/);
assert.match(renderer, /NOT independently measured/);
assert.match(renderer, /if \(angle !== 0\)/);
assert.match(overlay, /Metadata saat ini/);
assert.match(overlay, /Kandidat dari geometri/);
for (const id of ids) {
  assert.ok(renderer.includes(`"${id}"`), `renderer pivot map missing ${id}`);
  assert.ok(overlay.includes(`pivot-meta-${id}`), `overlay missing metadata marker ${id}`);
}
for (const id of ['arm-left-upper','arm-right-upper','sleeve-left-upper','sleeve-right-upper','leg-left-upper','leg-right-upper']) {
  assert.ok(overlay.includes(`pivot-candidate-${id}`), `overlay missing correction candidate ${id}`);
}
assert.ok(renderer.includes('drawImage(image, 0, 0, 600, 900)'), 'renderer must preserve shared canvas origin');
console.log('Asep isolated renderer/overlay static checks passed: 38 pivot records, 38 metadata overlay markers, six candidate correction markers, shared canvas origin, and opt-in joint rotation.');
console.log('This validator does not execute Canvas rendering or establish visual QC or independent pivot measurements.');
