import { getDesignRegistry, routeDesignTask } from '../server/ainunDesign/registry';
import { getLocalDesignBridgeStatus } from '../server/ainunDesign/localBridge';

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(`AINUN Design Registry check failed: ${message}`);
}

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

const bridge = getLocalDesignBridgeStatus();
assert(bridge.state === 'not_implemented', 'bridge must not claim to be installed before a companion exists');
assert(bridge.available === false && bridge.paired === false, 'bridge must remain unavailable until explicit pairing');
assert(bridge.executionEnabled === false, 'local execution must remain disabled before bridge implementation');
assert(bridge.safety.loopbackOnly === true, 'future bridge must be loopback-only');
assert(bridge.safety.explicitPairingRequired === true, 'future bridge must require explicit pairing');
assert(bridge.safety.perTaskApprovalRequired === true, 'future bridge must require approval for each task');
assert(bridge.safety.originalFilesReadOnlyByDefault === true, 'source assets must be read-only by default');
assert(bridge.safety.arbitraryCommandExecution === false, 'arbitrary command execution must remain prohibited');
assert(bridge.safety.automaticPortScanning === false, 'automatic port scanning must remain prohibited');
