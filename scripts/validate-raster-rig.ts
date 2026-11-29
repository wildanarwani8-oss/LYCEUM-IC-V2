import assert from 'node:assert/strict';
import { validatePakGuruAidanRasterManifest } from '../src/animation/pakGuruAidanRasterRig';

const layerIds = [
  'leg-left', 'leg-right', 'torso', 'shirt', 'vest', 'jacket-back',
  'arm-left-upper', 'arm-right-upper', 'arm-left-fore', 'arm-right-fore',
  'hand-left', 'hand-right', 'hand-left-open', 'hand-right-open', 'hand-right-point',
  'neck', 'head-base', 'hair', 'eyebrows', 'eyes', 'glasses', 'nose', 'mouth', 'facial-hair',
] as const;

const layers = Object.fromEntries(layerIds.map((id) => [
  id,
  `/assets/characters/pak-guru-aidan/${id}.png`,
]));

const validManifest = {
  schemaVersion: 1,
  characterId: 'pak-guru-aidan',
  canvas: { width: 900, height: 1200 },
  layers,
};

assert.equal(validatePakGuruAidanRasterManifest(validManifest), true,
  'complete raster manifest with same-origin PNG layers is accepted');

const missingLayer = { ...validManifest, layers: { ...layers, 'hand-right-point': undefined } };
assert.equal(validatePakGuruAidanRasterManifest(missingLayer), false,
  'manifest missing a required independently animated layer is rejected');

const wrongCanvas = { ...validManifest, canvas: { width: 1024, height: 1024 } };
assert.equal(validatePakGuruAidanRasterManifest(wrongCanvas), false,
  'manifest with dimensions incompatible with the current stage coordinate system is rejected');

const externalPath = {
  ...validManifest,
  layers: { ...layers, eyes: 'https://example.com/eyes.png' },
};
assert.equal(validatePakGuruAidanRasterManifest(externalPath), false,
  'external image URLs are rejected');

const traversalPath = {
  ...validManifest,
  layers: { ...layers, eyes: '/assets/characters/pak-guru-aidan/../eyes.png' },
};
assert.equal(validatePakGuruAidanRasterManifest(traversalPath), false,
  'path traversal is rejected');


const duplicateLayer = {
  ...validManifest,
  layers: { ...layers, eyes: layers.mouth },
};
assert.equal(validatePakGuruAidanRasterManifest(duplicateLayer), false,
  'independently animated layers cannot reuse the same PNG source');

const queryPath = {
  ...validManifest,
  layers: { ...layers, eyes: '/assets/characters/pak-guru-aidan/eyes.png?raw=1' },
};
assert.equal(validatePakGuruAidanRasterManifest(queryPath), false,
  'asset paths cannot contain query strings or alternate URL forms');

assert.equal(validatePakGuruAidanRasterManifest([]), false,
  'non-object manifest payloads are rejected');

console.log('Pak Guru Aidan raster rig manifest validation passed.');
