import { getDesignRegistry, routeDesignTask } from '../server/ainunDesign/registry';

const assert = (condition: unknown, message: string): asserts condition => {
  if (!condition) throw new Error(`AINUN Design Registry check failed: ${message}`);
};

const registry = getDesignRegistry();
assert(registry.totalCandidates === 30, `expected 30 candidates, received ${registry.totalCandidates}`);
assert(registry.engines.length === 30, 'registry engine list must contain 30 entries');
assert(registry.connected === 0, 'catalogue candidates must not be reported as connected');
assert(registry.cataloguedNotConnected === 30, 'all unconfigured candidates must remain marked as not connected');
assert(registry.freeFirst === true, 'FREE-FIRST policy must be enabled');
assert(registry.paidEnginesEnabled === false, 'paid engines must remain disabled');
assert(routeDesignTask('unsupported_task') === null, 'unsupported task kinds must be rejected');

const supportedTasks = [
  'image_generation',
  'image_editing',
  'reference_matching',
  'background_removal',
  'upscaling',
  'face_restoration',
  'vector_art',
  'pose_estimation',
  'character_rigging',
  '2d_animation',
  'compositing',
  'character_creation',
] as const;

for (const task of supportedTasks) {
  const matches = routeDesignTask(task);
  assert(Array.isArray(matches) && matches.length > 0, `task router returned no candidates for ${task}`);
}

console.log('AINUN Design Registry checks passed: 30 candidates, FREE-FIRST, no false connected states, supported task routing.');
