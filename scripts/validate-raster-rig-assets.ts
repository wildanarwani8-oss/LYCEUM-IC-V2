import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import {
  PAK_GURU_AIDAN_LAYER_ORDER,
  validatePakGuruAidanRasterManifest,
} from '../src/animation/pakGuruAidanRasterRig';

const assetRoot = resolve('public/assets/characters/pak-guru-aidan');
const manifestPath = resolve(assetRoot, 'rig-raster-manifest.json');
const manifest = JSON.parse(await readFile(manifestPath, 'utf8')) as unknown;
assert.equal(validatePakGuruAidanRasterManifest(manifest), true,
  'runtime manifest must declare all 24 approved layers and measured pivots');

const layers = (manifest as { layers: Record<string, { path: string }> }).layers;
const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const seenPaths = new Set<string>();

for (const id of PAK_GURU_AIDAN_LAYER_ORDER) {
  const relativeUrl = layers[id].path;
  const relativePath = relativeUrl.startsWith('/') ? relativeUrl.slice(1) : relativeUrl;
  const filePath = resolve('public', relativePath);
  assert.ok(filePath.startsWith(resolve('public') + sep), `${id}: path must stay inside public assets`);
  assert.ok(!seenPaths.has(filePath), `${id}: PNG source must be unique`);
  seenPaths.add(filePath);

  const png = await readFile(filePath);
  assert.ok(png.length >= 57, `${id}: PNG file is truncated or empty`);
  assert.deepEqual(png.subarray(0, 8), signature, `${id}: invalid PNG signature`);

  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = -1;
  let hasImageData = false;
  let hasEnd = false;
  while (offset + 12 <= png.length) {
    const length = png.readUInt32BE(offset);
    const type = png.toString('ascii', offset + 4, offset + 8);
    const end = offset + 12 + length;
    assert.ok(end <= png.length, `${id}: malformed PNG chunk ${type}`);
    if (type === 'IHDR') {
      assert.equal(length, 13, `${id}: invalid IHDR length`);
      width = png.readUInt32BE(offset + 8);
      height = png.readUInt32BE(offset + 12);
      bitDepth = png[offset + 16];
      colorType = png[offset + 17];
    } else if (type === 'IDAT' && length > 0) {
      hasImageData = true;
    } else if (type === 'IEND') {
      hasEnd = true;
      break;
    }
    offset = end;
  }
  assert.equal(width, 900, `${id}: PNG width must be 900px`);
  assert.equal(height, 1200, `${id}: PNG height must be 1200px`);
  assert.equal(bitDepth, 8, `${id}: PNG must use 8-bit channels`);
  assert.equal(colorType, 6, `${id}: PNG must be RGBA with alpha`);
  assert.ok(hasImageData, `${id}: PNG has no image data`);
  assert.ok(hasEnd, `${id}: PNG is missing IEND`);
}

console.log(`Pak Guru Aidan production raster assets passed structural checks (${seenPaths.size} PNGs).`);
