import assert from 'node:assert/strict';
import {
  PAK_GURU_AIDAN_LAYER_SEMANTICS,
  PAK_GURU_AIDAN_POINTING_CHAIN,
  PAK_GURU_AIDAN_SEMANTIC_JOINTS,
  resolvePakGuruAidanLayerSemantics,
  resolvePakGuruAidanPointingLayers,
} from '../src/animation/pakGuruAidanSideAdapter';
import { PAK_GURU_AIDAN_LAYER_ORDER, PAK_GURU_AIDAN_LAYER_PIVOT_BINDING } from '../src/animation/pakGuruAidanRasterRig';
import { evaluateCharacterPose } from '../src/animation/characterMotion';

assert.equal(Object.keys(PAK_GURU_AIDAN_LAYER_SEMANTICS).length, 24);
assert.deepEqual(Object.keys(PAK_GURU_AIDAN_LAYER_SEMANTICS).sort(), [...PAK_GURU_AIDAN_LAYER_ORDER].sort());
for (const id of PAK_GURU_AIDAN_LAYER_ORDER) {
  const semantic = resolvePakGuruAidanLayerSemantics(id);
  assert.equal(semantic.legacyId, id);
  assert.equal(semantic.legacyPivotJointId, PAK_GURU_AIDAN_LAYER_PIVOT_BINDING[id]);
  assert.ok(semantic.semanticRole.length > 0);
  assert.ok(semantic.semanticPivotJointId.length > 0);
}
assert.equal(PAK_GURU_AIDAN_SEMANTIC_JOINTS['shoulder-left'], 'character-right-shoulder');
assert.equal(PAK_GURU_AIDAN_SEMANTIC_JOINTS['elbow-left'], 'character-right-elbow');
assert.equal(PAK_GURU_AIDAN_SEMANTIC_JOINTS['wrist-left'], 'character-right-wrist');
assert.equal(PAK_GURU_AIDAN_SEMANTIC_JOINTS['shoulder-right'], 'character-left-shoulder');
assert.equal(PAK_GURU_AIDAN_SEMANTIC_JOINTS['elbow-right'], 'character-left-elbow');
assert.equal(PAK_GURU_AIDAN_SEMANTIC_JOINTS['wrist-right'], 'character-left-wrist');
assert.deepEqual(resolvePakGuruAidanPointingLayers(), ['arm-left-upper', 'arm-left-fore', 'hand-right-point']);
assert.deepEqual(PAK_GURU_AIDAN_POINTING_CHAIN.semanticPivotJoints,
  ['character-right-shoulder', 'character-right-elbow', 'character-right-wrist']);
assert.equal(PAK_GURU_AIDAN_LAYER_SEMANTICS['hand-right-point'].pivotSemanticConflict, false,
  'pointing-hand semantic wrist override resolves the legacy naming conflict');
assert.equal(PAK_GURU_AIDAN_LAYER_SEMANTICS['hand-right-point'].legacyPivotJointId, 'wrist-right',
  'legacy pivot key remains unchanged for backward compatibility');
assert.equal(PAK_GURU_AIDAN_LAYER_SEMANTICS['hand-right-point'].semanticPivotJointId, 'character-right-wrist',
  'pointing hand resolves to the character-right wrist');
assert.equal(PAK_GURU_AIDAN_LAYER_SEMANTICS['hand-right-point'].anatomicalSide, 'character-right');

const pose = evaluateCharacterPose({
  characterId: 'pak-guru-aidan', motion: 'point', expression: 'neutral', timeSeconds: 1, intensity: 1,
});
assert.ok(pose.armRightUpper < 0 && pose.armRightFore > 0);
assert.equal(pose.handPoint, 1);
assert.equal(pose.handOpen, 0);
assert.equal(pose.handRightRotation, -0.12);
assert.deepEqual(PAK_GURU_AIDAN_POINTING_CHAIN.legacyPoseChannels,
  ['armRightUpper', 'armRightFore', 'handPoint', 'handRightRotation']);

console.log('Pak Guru Aidan side adapter fixtures passed: 24/24 legacy layer IDs and pointing-chain semantics.');
