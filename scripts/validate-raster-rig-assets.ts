import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { inflateSync } from 'node:zlib';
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
import { validatePng } from '../src/animation/pngIntegrity';

for (const id of PAK_GURU_AIDAN_LAYER_ORDER) {
  const relativeUrl = layers[id].path;
  const relativePath = relativeUrl.startsWith('/') ? relativeUrl.slice(1) : relativeUrl;
  const filePath = resolve('public', relativePath);
  assert.ok(filePath.startsWith(resolve('public') + sep), `${id}: path must stay inside public assets`);
  assert.ok(!seenPaths.has(filePath), `${id}: PNG source must be unique`);
  seenPaths.add(filePath);
  validatePng(await readFile(filePath), id);
}

console.log(`Pak Guru Aidan production raster assets passed integrity and alpha checks (${seenPaths.size} PNGs).`);
