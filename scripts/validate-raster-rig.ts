import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PAK_GURU_AIDAN_LAYER_ORDER, PAK_GURU_AIDAN_LAYER_PIVOT_BINDING, validatePakGuruAidanRasterManifest } from '../src/animation/pakGuruAidanRasterRig';

assert.ok(PAK_GURU_AIDAN_LAYER_ORDER.indexOf('mouth') < PAK_GURU_AIDAN_LAYER_ORDER.indexOf('facial-hair'),
  'mouth visemes must composite beneath the moustache and beard where they overlap');

const [rigSpec, worksheet, layeringBrief] = await Promise.all([
  readFile('public/assets/characters/pak-guru-aidan/rig-spec.json', 'utf8'),
  readFile('public/assets/characters/pak-guru-aidan/authoring-layer-worksheet.json', 'utf8'),
  readFile('public/assets/characters/pak-guru-aidan/pointing-pose-layering-brief.json', 'utf8'),
]);
assert.deepEqual((JSON.parse(rigSpec) as { renderStackBackToFront?: unknown }).renderStackBackToFront,
  PAK_GURU_AIDAN_LAYER_ORDER,
  'authoring rig blueprint draw order must match the runtime raster layer order');

const worksheetLayers = (JSON.parse(worksheet) as {
  layer_entries: { id: string; proposed_stack_rank: number }[];
}).layer_entries;
assert.deepEqual([...worksheetLayers]
  .sort((a, b) => a.proposed_stack_rank - b.proposed_stack_rank)
  .map(layer => layer.id), PAK_GURU_AIDAN_LAYER_ORDER,
  'authoring worksheet layer ranks must match the runtime raster layer order');

const briefLayers = (JSON.parse(layeringBrief) as { parts: { id: string }[] }).parts;
assert.deepEqual(briefLayers.map(layer => layer.id), PAK_GURU_AIDAN_LAYER_ORDER,
  'pointing-pose layering brief must match the runtime raster layer order');

const acceptedJoints = {
  hip: { x: 410, y: 700 },
  neck: { x: 450, y: 260 },
  'shoulder-left': { x: 330, y: 340 },
  'elbow-left': { x: 280, y: 470 },
  'wrist-left': { x: 240, y: 560 },
  'shoulder-right': { x: 570, y: 340 },
  'elbow-right': { x: 620, y: 470 },
  'wrist-right': { x: 660, y: 560 },
};
const layers = Object.fromEntries(PAK_GURU_AIDAN_LAYER_ORDER.map((id, order) => {
  const pivotJointId = PAK_GURU_AIDAN_LAYER_PIVOT_BINDING[id];
  return [id, {
    path: `/assets/characters/pak-guru-aidan/${id}.png`,
    order,
    pivot: acceptedJoints[pivotJointId],
    pivotJointId,
    dependsOn: [],
  }];
}));

const validManifest = {
  schemaVersion: 3,
  characterId: 'pak-guru-aidan',
  canvas: { width: 900, height: 1200 },
  pivotAcceptance: {
    schemaVersion: 1,
    status: 'accepted',
    reportSha256: 'a'.repeat(64),
    sourcePsdSha256: 'b'.repeat(64),
    acceptedAt: '2026-11-30T10:30:00Z',
    reviewer: 'fixture reviewer',
    rootPivotJoint: 'hip',
    acceptedJoints,
  },
  layers,
};

assert.equal(validatePakGuruAidanRasterManifest(validManifest), true,
  'complete manifest with aligned PNG layers, pivots, order and dependencies is accepted');

const missingAcceptance = { ...validManifest, pivotAcceptance: undefined };
assert.equal(validatePakGuruAidanRasterManifest(missingAcceptance), false,
  'runtime manifest without accepted pivot provenance is rejected');

const mismatchedMeasuredPivot = {
  ...validManifest,
  layers: { ...layers, eyes: { ...layers.eyes, pivot: { x: 451, y: 260 } } },
};
assert.equal(validatePakGuruAidanRasterManifest(mismatchedMeasuredPivot), false,
  'every layer pivot must exactly match its attested measured joint coordinate');

const wrongPivotJoint = {
  ...validManifest,
  layers: { ...layers, eyes: { ...layers.eyes, pivotJointId: 'hip' } },
};
assert.equal(validatePakGuruAidanRasterManifest(wrongPivotJoint), false,
  'every layer must use the anatomically prescribed measured joint binding');

const malformedAttestation = {
  ...validManifest,
  pivotAcceptance: { ...validManifest.pivotAcceptance, reportSha256: 'not-a-sha256' },
};
assert.equal(validatePakGuruAidanRasterManifest(malformedAttestation), false,
  'pivot acceptance must bind a valid measurement-report SHA-256');

const missingLayer = { ...validManifest, layers: { ...layers, 'hand-right-point': undefined } };
assert.equal(validatePakGuruAidanRasterManifest(missingLayer), false,
  'manifest missing an independently animated layer is rejected');

const wrongCanvas = { ...validManifest, canvas: { width: 1024, height: 1024 } };
assert.equal(validatePakGuruAidanRasterManifest(wrongCanvas), false,
  'manifest with dimensions incompatible with the stage coordinate system is rejected');

const externalPath = {
  ...validManifest,
  layers: { ...layers, eyes: { ...layers.eyes, path: 'https://example.com/eyes.png' } },
};
assert.equal(validatePakGuruAidanRasterManifest(externalPath), false,
  'external image URLs are rejected');

const traversalPath = {
  ...validManifest,
  layers: { ...layers, eyes: { ...layers.eyes, path: '/assets/characters/pak-guru-aidan/../eyes.png' } },
};
assert.equal(validatePakGuruAidanRasterManifest(traversalPath), false,
  'path traversal is rejected');

const duplicateLayer = {
  ...validManifest,
  layers: { ...layers, eyes: { ...layers.eyes, path: layers.mouth.path } },
};
assert.equal(validatePakGuruAidanRasterManifest(duplicateLayer), false,
  'independently animated layers cannot reuse the same PNG source');

const duplicateOrder = {
  ...validManifest,
  layers: { ...layers, eyes: { ...layers.eyes, order: layers.mouth.order } },
};
assert.equal(validatePakGuruAidanRasterManifest(duplicateOrder), false,
  'every layer must have a unique compositing order');

const missingPivot = {
  ...validManifest,
  layers: { ...layers, eyes: { ...layers.eyes, pivot: undefined } },
};
assert.equal(validatePakGuruAidanRasterManifest(missingPivot), false,
  'layers without pivot metadata are rejected');

const outOfBoundsPivot = {
  ...validManifest,
  layers: { ...layers, eyes: { ...layers.eyes, pivot: { x: 901, y: 600 } } },
};
assert.equal(validatePakGuruAidanRasterManifest(outOfBoundsPivot), false,
  'pivot coordinates outside the shared canvas are rejected');

const invalidDependency = {
  ...validManifest,
  layers: { ...layers, eyes: { ...layers.eyes, dependsOn: ['unknown-layer'] } },
};
assert.equal(validatePakGuruAidanRasterManifest(invalidDependency), false,
  'dependencies must reference known rig layer IDs');

const selfDependency = {
  ...validManifest,
  layers: { ...layers, eyes: { ...layers.eyes, dependsOn: ['eyes'] } },
};
assert.equal(validatePakGuruAidanRasterManifest(selfDependency), false,
  'a layer cannot depend on itself');

const duplicateDependency = {
  ...validManifest,
  layers: { ...layers, eyes: { ...layers.eyes, dependsOn: ['hair', 'hair'] } },
};
assert.equal(validatePakGuruAidanRasterManifest(duplicateDependency), false,
  'duplicate dependency edges are rejected');

const cyclicDependencies = {
  ...validManifest,
  layers: {
    ...layers,
    eyes: { ...layers.eyes, dependsOn: ['hair'] },
    hair: { ...layers.hair, dependsOn: ['eyes'] },
  },
};
assert.equal(validatePakGuruAidanRasterManifest(cyclicDependencies), false,
  'cyclic layer dependencies are rejected');

const queryPath = {
  ...validManifest,
  layers: { ...layers, eyes: { ...layers.eyes, path: '/assets/characters/pak-guru-aidan/eyes.png?raw=1' } },
};
assert.equal(validatePakGuruAidanRasterManifest(queryPath), false,
  'asset paths cannot contain query strings or alternate URL forms');

assert.equal(validatePakGuruAidanRasterManifest([]), false,
  'non-object manifest payloads are rejected');

console.log('Pak Guru Aidan raster rig manifest validation passed.');
