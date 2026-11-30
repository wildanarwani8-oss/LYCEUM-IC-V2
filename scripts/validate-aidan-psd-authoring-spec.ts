import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PAK_GURU_AIDAN_LAYER_ORDER } from '../src/animation/pakGuruAidanRasterRig';

const root = 'public/assets/characters/pak-guru-aidan';
async function readJson<T>(path: string): Promise<T> {
  return JSON.parse(await readFile(path, 'utf8')) as T;
}

const spec = await readJson<any>(`${root}/psd-master-authoring-spec.json`);
const worksheet = await readJson<any>(`${root}/authoring-layer-worksheet.json`);
const rig = await readJson<any>(`${root}/rig-spec.json`);
const brief = await readJson<any>(`${root}/pointing-pose-layering-brief.json`);

assert.equal(spec.character, 'Pak Guru Aidan');
assert.equal(spec.status, 'production_preparation_spec_only_not_artwork_or_psd');
assert.equal(spec.source_gate.image_generation_performed_in_this_checkpoint, false);
assert.equal(spec.layer_contract.exact_content_layer_count, 24);
assert.equal(spec.layer_contract.entries.length, 24);
assert.deepEqual(spec.layer_contract.entries.map((entry: any) => entry.id), PAK_GURU_AIDAN_LAYER_ORDER,
  'PSD authoring entries must follow the runtime back-to-front order');
assert.deepEqual(spec.layer_contract.entries.map((entry: any) => entry.stack_rank_back_to_front),
  Array.from({ length: 24 }, (_, index) => index + 1), 'layer ranks must be unique and contiguous');

for (const [index, entry] of spec.layer_contract.entries.entries()) {
  assert.equal(entry.psd_layer_name, entry.id, `${entry.id}: PSD layer name must be stable`);
  assert.equal(entry.runtime_export_filename, `${entry.id}.png`, `${entry.id}: runtime filename mismatch`);
  assert.equal(entry.required_state, 'pending_until_real_artwork_is_authored_and_reviewed');
  assert.equal(entry.pivot_px, null, `${entry.id}: pivots must not be guessed`);
  assert.equal(entry.alpha_mask, null, `${entry.id}: masks must not be fabricated`);
  assert.equal(entry.stack_rank_back_to_front, index + 1);
}

const worksheetEntries = [...worksheet.layer_entries]
  .sort((a: any, b: any) => a.proposed_stack_rank - b.proposed_stack_rank);
assert.equal(worksheet.status, 'authoring_plan_only_not_runtime_manifest');
assert.deepEqual(worksheetEntries.map((entry: any) => entry.id), PAK_GURU_AIDAN_LAYER_ORDER,
  'authoring worksheet must match runtime draw order');
assert.ok(worksheetEntries.every((entry: any) => entry.state === 'pending_artwork_separation'));

assert.deepEqual(rig.renderStackBackToFront, PAK_GURU_AIDAN_LAYER_ORDER,
  'rig blueprint draw order must match runtime draw order');
assert.equal(rig.status, 'raster-rig-blueprint_pending_measured_pivots');
assert.equal(rig.root.pivot, null, 'root pivot must remain unmeasured until artwork-based acceptance');
assert.ok(rig.joints.every((joint: any) => joint.pivot === null && joint.pivotStatus === 'not_measured'), 'all draft joint coordinates must remain unmeasured');
assert.equal(rig.pivotPolicy.guessedOrInterpolatedValuesAllowed, false);
assert.deepEqual([...rig.layerContract.layerIds].sort(), [...PAK_GURU_AIDAN_LAYER_ORDER].sort(),
  'rig blueprint layer ID set must match runtime layers');
assert.deepEqual(brief.parts.map((part: any) => part.id), PAK_GURU_AIDAN_LAYER_ORDER,
  'pointing-pose brief must describe layers in runtime draw order');

const groupMembers = spec.layer_contract.groups.flatMap((group: any) => group.members);
assert.equal(spec.layer_contract.groups.length, 5);
assert.equal(groupMembers.length, 24, 'PSD folders must cover all 24 content layers exactly once');
assert.deepEqual([...groupMembers].sort(), [...PAK_GURU_AIDAN_LAYER_ORDER].sort());

const folderByLayer = new Map(spec.layer_contract.groups.flatMap((group: any) =>
  group.members.map((id: string) => [id, group.id] as const)));
assert.equal(folderByLayer.size, 24, 'each content layer must belong to exactly one PSD folder');
for (const entry of spec.layer_contract.entries) {
  assert.equal(entry.psd_folder, folderByLayer.get(entry.id),
    `${entry.id}: explicit PSD folder mapping must match the five-folder contract`);
}
for (const entry of worksheet.layer_entries) {
  assert.equal(entry.psd_folder, folderByLayer.get(entry.id),
    `${entry.id}: worksheet PSD folder mapping must match the authoring specification`);
}
assert.equal(new Set(groupMembers).size, 24, 'a content layer cannot belong to multiple PSD folders');

const visibilitySets = spec.layer_contract.mutually_exclusive_visibility_sets;
assert.equal(visibilitySets.length, 2);
for (const set of visibilitySets) {
  assert.ok(set.members.length >= 2);
  assert.equal(new Set(set.members).size, set.members.length);
  for (const id of set.members) assert.ok(PAK_GURU_AIDAN_LAYER_ORDER.includes(id),
    `${set.id}: unknown hand-pose layer ${id}`);
}

assert.deepEqual(spec.document.proposed_master_canvas_px, [1800, 2400]);
assert.deepEqual(spec.document.runtime_export_canvas_px, [900, 1200]);
assert.deepEqual(spec.export_contract.dimensions_px, [900, 1200]);
assert.equal(spec.export_contract.count, 24);
assert.equal(spec.export_contract.color_mode, 'RGBA');
assert.equal(spec.pivot_contract.guessed_values_allowed, false);
assert.ok(spec.quality_gates.length >= 8);
assert.match(spec.release_rule, /Do not create or publish rig-raster-manifest\.json/);

console.log('Pak Guru Aidan PSD authoring contract passed: 24 ordered layers, 5 exclusive folders, hand variants, aligned export contract and cross-document draw-order checks. No artwork, PSD or runtime manifest is certified by this planning validator.');
