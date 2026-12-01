/**
 * Backward-compatible semantic adapter for Pak Guru Aidan's legacy raster IDs.
 * Storage IDs, paths, render order, pivot keys and CharacterPose fields remain unchanged.
 * This adds character-anatomical interpretation only; no runtime transforms are changed.
 */
import type { PakGuruRigJointId, PakGuruRigLayerId } from './pakGuruAidanRasterRig';

export type AnatomicalSide = 'character-left' | 'character-right' | 'unresolved';
export type SemanticJointId =
  | 'character-left-shoulder' | 'character-left-elbow' | 'character-left-wrist'
  | 'character-right-shoulder' | 'character-right-elbow' | 'character-right-wrist'
  | 'root-hip' | 'head-neck';

export interface PakGuruLayerSemantics {
  legacyId: PakGuruRigLayerId;
  anatomicalSide: AnatomicalSide;
  semanticRole: string;
  legacyPivotJointId: PakGuruRigJointId;
  semanticPivotJointId: SemanticJointId;
  poseRole: 'pointing' | 'open-hand' | 'neutral' | 'body' | 'face' | 'unresolved';
}

export const PAK_GURU_AIDAN_LAYER_SEMANTICS: Record<PakGuruRigLayerId, PakGuruLayerSemantics> = {
  'leg-left': { legacyId: 'leg-left', anatomicalSide: 'unresolved', semanticRole: 'leg', legacyPivotJointId: 'hip', semanticPivotJointId: 'root-hip', poseRole: 'unresolved' },
  'leg-right': { legacyId: 'leg-right', anatomicalSide: 'unresolved', semanticRole: 'leg', legacyPivotJointId: 'hip', semanticPivotJointId: 'root-hip', poseRole: 'unresolved' },
  torso: { legacyId: 'torso', anatomicalSide: 'unresolved', semanticRole: 'torso', legacyPivotJointId: 'hip', semanticPivotJointId: 'root-hip', poseRole: 'body' },
  shirt: { legacyId: 'shirt', anatomicalSide: 'unresolved', semanticRole: 'shirt', legacyPivotJointId: 'hip', semanticPivotJointId: 'root-hip', poseRole: 'body' },
  vest: { legacyId: 'vest', anatomicalSide: 'unresolved', semanticRole: 'vest', legacyPivotJointId: 'hip', semanticPivotJointId: 'root-hip', poseRole: 'body' },
  'jacket-back': { legacyId: 'jacket-back', anatomicalSide: 'unresolved', semanticRole: 'jacket-back', legacyPivotJointId: 'hip', semanticPivotJointId: 'root-hip', poseRole: 'body' },
  'arm-left-upper': { legacyId: 'arm-left-upper', anatomicalSide: 'character-right', semanticRole: 'upper-arm', legacyPivotJointId: 'shoulder-left', semanticPivotJointId: 'character-right-shoulder', poseRole: 'pointing' },
  'arm-right-upper': { legacyId: 'arm-right-upper', anatomicalSide: 'character-left', semanticRole: 'upper-arm', legacyPivotJointId: 'shoulder-right', semanticPivotJointId: 'character-left-shoulder', poseRole: 'neutral' },
  'arm-left-fore': { legacyId: 'arm-left-fore', anatomicalSide: 'character-right', semanticRole: 'forearm', legacyPivotJointId: 'elbow-left', semanticPivotJointId: 'character-right-elbow', poseRole: 'pointing' },
  'arm-right-fore': { legacyId: 'arm-right-fore', anatomicalSide: 'character-left', semanticRole: 'forearm', legacyPivotJointId: 'elbow-right', semanticPivotJointId: 'character-left-elbow', poseRole: 'neutral' },
  'hand-left': { legacyId: 'hand-left', anatomicalSide: 'character-right', semanticRole: 'hand', legacyPivotJointId: 'wrist-left', semanticPivotJointId: 'character-right-wrist', poseRole: 'neutral' },
  'hand-right': { legacyId: 'hand-right', anatomicalSide: 'character-left', semanticRole: 'hand', legacyPivotJointId: 'wrist-right', semanticPivotJointId: 'character-left-wrist', poseRole: 'neutral' },
  'hand-left-open': { legacyId: 'hand-left-open', anatomicalSide: 'character-right', semanticRole: 'open-hand', legacyPivotJointId: 'wrist-left', semanticPivotJointId: 'character-right-wrist', poseRole: 'open-hand' },
  'hand-right-open': { legacyId: 'hand-right-open', anatomicalSide: 'character-left', semanticRole: 'open-hand', legacyPivotJointId: 'wrist-right', semanticPivotJointId: 'character-left-wrist', poseRole: 'open-hand' },
  'hand-right-point': { legacyId: 'hand-right-point', anatomicalSide: 'character-right', semanticRole: 'pointing-hand', legacyPivotJointId: 'wrist-right', semanticPivotJointId: 'character-right-wrist', poseRole: 'pointing' },
  neck: { legacyId: 'neck', anatomicalSide: 'unresolved', semanticRole: 'neck', legacyPivotJointId: 'neck', semanticPivotJointId: 'head-neck', poseRole: 'body' },
  'head-base': { legacyId: 'head-base', anatomicalSide: 'unresolved', semanticRole: 'head', legacyPivotJointId: 'neck', semanticPivotJointId: 'head-neck', poseRole: 'face' },
  hair: { legacyId: 'hair', anatomicalSide: 'unresolved', semanticRole: 'hair', legacyPivotJointId: 'neck', semanticPivotJointId: 'head-neck', poseRole: 'face' },
  eyebrows: { legacyId: 'eyebrows', anatomicalSide: 'unresolved', semanticRole: 'eyebrows', legacyPivotJointId: 'neck', semanticPivotJointId: 'head-neck', poseRole: 'face' },
  eyes: { legacyId: 'eyes', anatomicalSide: 'unresolved', semanticRole: 'eyes', legacyPivotJointId: 'neck', semanticPivotJointId: 'head-neck', poseRole: 'face' },
  glasses: { legacyId: 'glasses', anatomicalSide: 'unresolved', semanticRole: 'glasses', legacyPivotJointId: 'neck', semanticPivotJointId: 'head-neck', poseRole: 'face' },
  nose: { legacyId: 'nose', anatomicalSide: 'unresolved', semanticRole: 'nose', legacyPivotJointId: 'neck', semanticPivotJointId: 'head-neck', poseRole: 'face' },
  mouth: { legacyId: 'mouth', anatomicalSide: 'unresolved', semanticRole: 'mouth', legacyPivotJointId: 'neck', semanticPivotJointId: 'head-neck', poseRole: 'face' },
  'facial-hair': { legacyId: 'facial-hair', anatomicalSide: 'unresolved', semanticRole: 'facial-hair', legacyPivotJointId: 'neck', semanticPivotJointId: 'head-neck', poseRole: 'face' },
};

export const PAK_GURU_AIDAN_SEMANTIC_JOINTS: Record<PakGuruRigJointId, SemanticJointId> = {
  hip: 'root-hip',
  neck: 'head-neck',
  'shoulder-left': 'character-right-shoulder',
  'elbow-left': 'character-right-elbow',
  'wrist-left': 'character-right-wrist',
  'shoulder-right': 'character-left-shoulder',
  'elbow-right': 'character-left-elbow',
  'wrist-right': 'character-left-wrist',
};

export function resolvePakGuruAidanLayerSemantics(id: PakGuruRigLayerId): PakGuruLayerSemantics {
  return PAK_GURU_AIDAN_LAYER_SEMANTICS[id];
}

/** Point gesture channels are kept stable; this describes their anatomical chain. */
export const PAK_GURU_AIDAN_POINTING_CHAIN = {
  anatomicalSide: 'character-right',
  legacyPoseChannels: ['armRightUpper', 'armRightFore', 'handPoint', 'handRightRotation'] as const,
  legacyLayerIds: ['arm-left-upper', 'arm-left-fore', 'hand-right-point'] as const,
  semanticLayerIds: ['character-right-upper-arm', 'character-right-forearm', 'character-right-pointing-hand'] as const,
  legacyPivotKeys: ['shoulder-left', 'elbow-left', 'wrist-right'] as const,
  semanticPivotJoints: ['character-right-shoulder', 'character-right-elbow', 'character-right-wrist'] as const,
} as const;

export function resolvePakGuruAidanPointingLayers(): readonly PakGuruRigLayerId[] {
  return PAK_GURU_AIDAN_POINTING_CHAIN.legacyLayerIds;
}
