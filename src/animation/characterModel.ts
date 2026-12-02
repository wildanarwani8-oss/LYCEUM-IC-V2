/**
 * LYCEUM | IX — KELAS SANTAI PAK GURU AIDAN
 * Canonical character metadata for the Hybrid 2D animation pipeline.
 *
 * These are production constraints and rigging contracts, not replacement
 * artwork. Final layered artwork must be approved against the CEO's references.
 */

export type TrioCharacterId = 'pak-guru-aidan' | 'kristoper-asnawi' | 'asep-sekelekton';

export type CharacterView = 'front' | 'three-quarter' | 'side' | 'back';

export type CharacterExpression =
  | 'neutral'
  | 'happy'
  | 'laughing'
  | 'thinking'
  | 'surprised'
  | 'confused'
  | 'serious'
  | 'speaking';

export type CharacterMotion =
  | 'idle'
  | 'breathing'
  | 'blink'
  | 'talk'
  | 'gesture'
  | 'point'
  | 'wave'
  | 'walk'
  | 'hop'
  | 'laugh'
  | 'react';

export interface RigLayer {
  id: string;
  label: string;
  pivot: 'head' | 'neck' | 'shoulder-left' | 'shoulder-right' | 'elbow-left' |
    'elbow-right' | 'wrist-left' | 'wrist-right' | 'hip' | 'knee-left' |
    'knee-right' | 'tail' | 'jaw' | 'root';
  required: boolean;
  notes: string;
}

export interface CharacterDefinition {
  id: TrioCharacterId;
  displayName: string;
  role: string;
  visualStyle: 'hybrid-2d';
  referencePolicy: string[];
  signatureDetails: string[];
  expressions: CharacterExpression[];
  motions: CharacterMotion[];
  rigLayers: RigLayer[];
}

const sharedBodyLayers: RigLayer[] = [
  { id: 'torso', label: 'Torso', pivot: 'root', required: true, notes: 'Main body and costume silhouette.' },
  { id: 'head', label: 'Head', pivot: 'head', required: true, notes: 'Independent head rotation and subtle squash/stretch.' },
  { id: 'upper-arm-left', label: 'Left upper arm', pivot: 'shoulder-left', required: true, notes: 'Shoulder-driven gesture.' },
  { id: 'upper-arm-right', label: 'Right upper arm', pivot: 'shoulder-right', required: true, notes: 'Shoulder-driven gesture.' },
  { id: 'forearm-left', label: 'Left forearm', pivot: 'elbow-left', required: true, notes: 'Independent elbow bend.' },
  { id: 'forearm-right', label: 'Right forearm', pivot: 'elbow-right', required: true, notes: 'Independent elbow bend.' },
  { id: 'hand-left', label: 'Left hand', pivot: 'wrist-left', required: true, notes: 'Hand poses: open, point, fist, wave.' },
  { id: 'hand-right', label: 'Right hand', pivot: 'wrist-right', required: true, notes: 'Hand poses: open, point, fist, wave.' },
  { id: 'leg-left', label: 'Left leg', pivot: 'hip', required: true, notes: 'Separate leg for walk cycle.' },
  { id: 'leg-right', label: 'Right leg', pivot: 'hip', required: true, notes: 'Separate leg for walk cycle.' },
];

export const TRIO_CHARACTER_MODELS: Record<TrioCharacterId, CharacterDefinition> = {
  'pak-guru-aidan': {
    id: 'pak-guru-aidan',
    displayName: 'Pak Guru Aidan',
    role: 'Teacher and narrator',
    visualStyle: 'hybrid-2d',
    referencePolicy: [
      'Use the CEO-supplied portrait as the authoritative facial reference.',
      'Preserve recognizable face shape, hairstyle, rectangular dark glasses, thin moustache and beard, and gentle smile.',
      'Keep the black suit, black vest, and white open-collar shirt as the default costume.',
      'Do not invent a new face or silently replace the approved portrait.',
    ],
    signatureDetails: ['side-combed short black hair', 'dark rectangular glasses', 'thin moustache and beard', 'black suit and vest', 'white open-collar shirt'],
    expressions: ['neutral', 'happy', 'laughing', 'thinking', 'surprised', 'confused', 'serious', 'speaking'],
    motions: ['idle', 'breathing', 'blink', 'talk', 'gesture', 'point', 'wave', 'walk', 'laugh', 'react'],
    rigLayers: [...sharedBodyLayers, 
      { id: 'eyebrows', label: 'Eyebrows', pivot: 'head', required: true, notes: 'Independent expression control.' },
      { id: 'eyes', label: 'Eyes and eyelids', pivot: 'head', required: true, notes: 'Blink and gaze direction.' },
      { id: 'mouth', label: 'Mouth shapes', pivot: 'head', required: true, notes: 'Neutral, open, closed, smile and phoneme visemes.' },
      { id: 'glasses', label: 'Glasses', pivot: 'head', required: true, notes: 'Keep aligned to the approved facial reference.' },
    ],
  },
  'kristoper-asnawi': {
    id: 'kristoper-asnawi',
    displayName: 'Kristoper Asnawi',
    role: 'Curious, mischievous companion',
    visualStyle: 'hybrid-2d',
    referencePolicy: [
      'Must read clearly as a Siberian tiger cub, not a generic house cat.',
      'Keep orange fur and visible dark tiger stripes on the forehead, cheeks, body, limbs and tail.',
      'Keep cream muzzle and belly, whiskers, ears, claws and a striped tail.',
      'Use Baduy-inspired accents sparingly: a small woven iket/headband and simple bead necklace; do not imply a full traditional outfit.',
      'Default staging places Kristoper on Pak Guru Aidan’s shoulder when composition allows.',
    ],
    signatureDetails: ['orange Siberian tiger cub', 'clearly visible dark stripes', 'cream cheeks and belly', 'small woven headband', 'simple bead necklace', 'striped tail'],
    expressions: ['neutral', 'happy', 'laughing', 'thinking', 'surprised', 'confused', 'speaking'],
    motions: ['idle', 'breathing', 'blink', 'talk', 'gesture', 'wave', 'hop', 'laugh', 'react'],
    rigLayers: [
      { id: 'body', label: 'Body', pivot: 'root', required: true, notes: 'Compact cub proportions.' },
      { id: 'head', label: 'Head', pivot: 'head', required: true, notes: 'Independent head tilt and squash.' },
      { id: 'ears', label: 'Ears', pivot: 'head', required: true, notes: 'Independent perk and twitch.' },
      { id: 'eyes', label: 'Eyes and eyelids', pivot: 'head', required: true, notes: 'Blink and expressive gaze.' },
      { id: 'mouth', label: 'Muzzle and mouth', pivot: 'head', required: true, notes: 'Speech and reaction shapes.' },
      { id: 'front-paws', label: 'Front paws', pivot: 'shoulder-left', required: true, notes: 'Wave, point and hold gestures.' },
      { id: 'hind-paws', label: 'Hind paws', pivot: 'hip', required: true, notes: 'Hop and landing poses.' },
      { id: 'tail', label: 'Striped tail', pivot: 'tail', required: true, notes: 'Secondary follow-through; stripes remain visible.' },
      { id: 'headband', label: 'Woven headband', pivot: 'head', required: false, notes: 'Small culturally inspired accent.' },
      { id: 'beads', label: 'Bead necklace', pivot: 'neck', required: false, notes: 'Simple secondary motion.' },
    ],
  },
  'asep-sekelekton': {
    id: 'asep-sekelekton',
    displayName: 'Asep Sekelekton',
    role: 'Comic surprise and expressive foil',
    visualStyle: 'hybrid-2d',
    referencePolicy: [
      'A living, mobile skeleton with readable human-like body proportions.',
      'Keep the tuxedo as the defining costume.',
      'Use expressive jaw, eye sockets and head poses for comedy.',
      'Do not add Baduy clothing or accessories; that visual accent belongs to Kristoper.',
    ],
    signatureDetails: ['living skeleton', 'clear bone silhouette', 'black tuxedo', 'expressive jaw and skull'],
    expressions: ['neutral', 'happy', 'laughing', 'thinking', 'surprised', 'confused', 'speaking'],
    motions: ['idle', 'blink', 'talk', 'gesture', 'point', 'wave', 'walk', 'laugh', 'react'],
    rigLayers: [
      { id: 'pelvis', label: 'Pelvis', pivot: 'root', required: true, notes: 'Central body anchor.' },
      { id: 'ribcage', label: 'Ribcage and tuxedo torso', pivot: 'root', required: true, notes: 'Preserve readable skeleton silhouette under tuxedo.' },
      { id: 'skull', label: 'Skull', pivot: 'head', required: true, notes: 'Head rotation and comedic tilt.' },
      { id: 'jaw', label: 'Jaw', pivot: 'jaw', required: true, notes: 'Independent open-close for speech and laughter.' },
      { id: 'eye-sockets', label: 'Eye sockets', pivot: 'head', required: true, notes: 'Expression through eyelid/eyebrow shapes where available.' },
      { id: 'arms', label: 'Arms and hands', pivot: 'shoulder-left', required: true, notes: 'Separate upper arms, forearms and hands.' },
      { id: 'legs', label: 'Legs and feet', pivot: 'hip', required: true, notes: 'Walk and dance cycles.' },
      { id: 'tuxedo', label: 'Tuxedo details', pivot: 'root', required: true, notes: 'Jacket, lapels, shirt and bow tie.' },
    ],
  },
};

export const TRIO_ANIMATION_DEFAULTS = {
  frameRate: 24,
  style: 'hybrid-2d' as const,
  idle: { breathingAmplitude: 0.012, headSwayRadians: 0.018, blinkIntervalSeconds: 3.8 },
  motionSafety: { maxRotationRadians: 0.55, maxScaleDelta: 0.08 },
  lipSync: { method: 'audio-energy-rms' as const, phonemeVisemesReady: false },
} as const;
