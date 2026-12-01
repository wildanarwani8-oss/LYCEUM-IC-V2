import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { ASEP_ARTICULATION_LAYER_ORDER } from '../src/animation/trioCharacterSvgRig.ts';
import {
  ASEP_DRAFT_PIVOTS,
  drawAsepArticulationRig,
} from '../src/animation/trio/drawAsepArticulationRig.ts';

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
assert.equal(ASEP_ARTICULATION_LAYER_ORDER.length, 38, 'loader order must contain 38 groups');
assert.deepEqual([...ASEP_ARTICULATION_LAYER_ORDER].sort(), [...ids].sort(), 'loader and SVG IDs must match');
assert.match(loader, /loadAsepArticulationRig/);
assert.match(renderer, /NOT independently measured/);
assert.match(activeBridge, /drawAsepSekelektonSvgRig/);
assert.match(activeBridge, /drawAsepArticulationRig/);
assert.match(overlay, /Metadata saat ini/);
assert.match(overlay, /Kandidat dari geometri/);

for (const id of ids) {
  assert.ok(Object.hasOwn(ASEP_DRAFT_PIVOTS, id), `renderer pivot map missing ${id}`);
  assert.ok(overlay.includes(`pivot-meta-${id}`), `overlay missing metadata marker ${id}`);
}
for (const id of ['arm-left-upper','arm-right-upper','sleeve-left-upper','sleeve-right-upper','leg-left-upper','leg-right-upper']) {
  assert.ok(overlay.includes(`pivot-candidate-${id}`), `overlay missing correction candidate ${id}`);
}

// Runtime Canvas API smoke test: use a recording context and 38 uniquely tagged
// image stubs. This proves ordering and transform calls, not rendered pixels.
const drawOrder: string[] = [];
const rotationsSeen: number[] = [];
const translations: number[][] = [];
const layers = Object.fromEntries(ASEP_ARTICULATION_LAYER_ORDER.map((id) => [id, { id }])) as unknown as Record<string, HTMLImageElement>;
const fakeContext = {
  save() {},
  restore() {},
  translate(x: number, y: number) { translations.push([x, y]); },
  rotate(angle: number) { rotationsSeen.push(angle); },
  drawImage(image: { id: string }) { drawOrder.push(image.id); },
} as unknown as CanvasRenderingContext2D;
const rotations = {
  'arm-left-upper': Math.PI / 6,
  'arm-left-fore': -Math.PI / 7,
  'hand-left': Math.PI / 18,
  'arm-right-upper': -Math.PI / 6,
  'arm-right-fore': Math.PI / 7,
  'hand-right': -Math.PI / 18,
} as const;

drawAsepArticulationRig(fakeContext, layers, rotations);
assert.deepEqual(drawOrder, [...ASEP_ARTICULATION_LAYER_ORDER], 'renderer must draw all 38 layers in declared back-to-front order');
assert.equal(rotationsSeen.length, 6, 'renderer must issue all six requested joint rotations');
assert.ok(translations.some(([x,y]) => x === 190 && y === 330), 'left shoulder candidate pivot must be used');
assert.ok(translations.some(([x,y]) => x === 145 && y === 405), 'left elbow candidate pivot must be used');
assert.ok(translations.some(([x,y]) => x === 83 && y === 570), 'left wrist candidate pivot must be used');
assert.equal(drawOrder.length, 38, 'renderer must issue exactly 38 draw calls');

console.log('Asep renderer smoke test passed: 38 ordered draw calls and six requested joint transforms using candidate shoulder/elbow/wrist pivots.');
console.log('LIMITATION: recording-context smoke test does not rasterize pixels, inspect seams, or prove visual occlusion; pivot candidates remain unmeasured.');
