import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const svgPath = 'public/assets/characters/asep-sekelekton/asep-sekelekton-rig-draft.svg';
const loaderPath = 'src/animation/trioCharacterSvgRig.ts';
const svg = await readFile(svgPath, 'utf8');
const loader = await readFile(loaderPath, 'utf8');

const ids = [...svg.matchAll(/<g id="([^"]+)"/g)].map((match) => match[1]);
const unique = new Set(ids);
assert.equal(ids.length, 38, 'Asep draft must contain exactly 38 top-level semantic groups');
assert.equal(unique.size, ids.length, 'Asep group IDs must be unique');
assert.match(svg, /<svg[^>]*viewBox="0 0 600 900"/, 'Asep draft canvas must remain 600 × 900');
assert.equal((svg.match(/<g\b/g) || []).length, (svg.match(/<\/g>/g) || []).length,
  'Asep SVG group tags must be balanced');

const orderMatch = loader.match(/export const ASEP_ARTICULATION_LAYER_ORDER = \[([\s\S]*?)\] as const;/);
assert.ok(orderMatch, 'Expanded Asep layer order must be exported');
const order = [...orderMatch[1].matchAll(/'([^']+)'/g)].map((match) => match[1]);
assert.equal(order.length, 38, 'Layer order must list all 38 groups');
assert.equal(new Set(order).size, order.length, 'Layer order must not contain duplicates');
assert.deepEqual([...order].sort(), [...ids].sort(), 'Layer order and SVG groups must match exactly');
assert.match(loader, /loadAsepArticulationRig\(\): Promise<CharacterLayerImages>/);
assert.match(loader, /asep-sekelekton-rig-draft\.svg/);
assert.match(loader, /export function loadAsepRig\(/, 'Legacy Asep loader must remain available');

const index = (id: string) => order.indexOf(id);
const behind = (a: string, b: string, reason: string) =>
  assert.ok(index(a) < index(b), `${a} must be behind ${b}: ${reason}`);

// Static back-to-front compositing invariants. These do not replace rendered visual QC.
for (const bone of ['arm-left-upper', 'arm-right-upper', 'arm-left-fore', 'arm-right-fore']) {
  behind(bone, bone.includes('upper') ? (bone.includes('left') ? 'sleeve-left-upper' : 'sleeve-right-upper')
    : (bone.includes('left') ? 'sleeve-left-fore' : 'sleeve-right-fore'), 'sleeves cover arm bones');
}
for (const side of ['left', 'right']) {
  behind('jacket-back', `jacket-${side}-front`, 'front panels cover jacket backing');
  behind(`jacket-${side}-front`, `sleeve-${side}-upper`, 'sleeves sit above jacket fronts');
  behind(`sleeve-${side}-fore`, `cuff-${side}`, 'cuffs sit above fore-sleeves');
  behind(`cuff-${side}`, `finger-${side}-thumb`, 'digits sit above cuffs');
  behind(`hand-${side}`, `finger-${side}-thumb`, 'digits attach above palm');
}
behind('shirt-front', 'bowtie', 'bowtie overlays shirt');
behind('skull-cranium', 'jaw-lower', 'lower jaw overlays skull hinge');

const pivotGroups = [...svg.matchAll(/<g id="([^"]+)"[^>]*data-pivot="(-?\\d+(?:\\.\\d+)?),(-?\\d+(?:\\.\\d+)?)"/g)];
assert.ok(pivotGroups.length >= 30, 'Most articulated groups should declare provisional pivot metadata');
for (const [, id, xText, yText] of pivotGroups) {
  const x = Number(xText), y = Number(yText);
  assert.ok(Number.isFinite(x) && Number.isFinite(y), `${id}: pivot metadata must be numeric`);
  // Deterministic transform sweep sanity only; no claim of pixel collision or seam coverage.
  for (const degrees of [-45, -30, 0, 30, 45]) {
    const radians = degrees * Math.PI / 180;
    const px = x + Math.cos(radians) * 10 - Math.sin(radians) * 10;
    const py = y + Math.sin(radians) * 10 + Math.cos(radians) * 10;
    assert.ok(Number.isFinite(px) && Number.isFinite(py), `${id}: transform sweep must remain finite`);
  }
}

console.log('Asep SVG rig static validation passed: 38/38 group mapping, back-to-front occlusion invariants, legacy loader preservation, numeric provisional pivots, and finite ±45° transform sweep.');
console.log('LIMITATION: this is structural validation only; it does not prove browser rasterization, visual occlusion, seam integrity, or independently measured pivots.');
