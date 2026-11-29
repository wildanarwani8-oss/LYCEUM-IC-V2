import assert from 'node:assert/strict';
import { getStaticFallbackSegments, getUnanimatedRenderSegments, hasSegmentRenderInputsChanged, invalidateFullRenderAfterSegmentFailure, isCompleteFrameSequence } from '../server/videoEngine';
import type { VideoProject, VideoSegment } from '../src/types/studio';

const segment = {
  id: 'main',
  title: 'Materi Utama',
  script: 'Naskah awal',
  slideTitle: 'Judul',
  slideBullets: ['Satu'],
  masterBlueprintLocked: false,
  targetDurationSec: 30,
  paceRate: 1,
  voiceName: 'Charon',
  audioUrl: '/audio/main.wav',
  audioSource: 'gemini_tts',
  audioScriptHash: 'hash-awal',
  audioAnalysis: null,
  actualAudioDurationSec: 28,
  energyEnvelope: [0.1, 0.4, 0.2],
  lipSyncMethod: 'audio_energy_rms',
  subtitles: [],
  animation: { backdrop: 'sky_studio', expression: 'teaching', gestureIntensity: 0.8, blinkRatePerMin: 16, transitionIn: 'crossfade', showSlideCard: true, presenterPosition: 'left' },
  render: { mp4Url: null, threeGpUrl: null, mp4FileSizeBytes: 0, threeGpFileSizeBytes: 0, actualRenderedDurationSec: null, mp4Resolution: null, threeGpResolution: null, mp4Codec: null, threeGpCodec: null, audioCodec: null, renderedAt: null, renderMethod: null, verified: false },
} as unknown as VideoSegment;

const projectContext = {
  videoLanguage: 'id',
  subtitleLanguage: 'id',
  aspectRatio: '16:9',
  title: 'Project',
  subject: 'Science',
  gradeLevel: 'Grade 8',
  referencePortraitUrl: '/assets/pak-guru-aidan.png',
  referencePortraitHash: 'portrait-hash-1',
  landmarkCalibration: undefined,
} as Pick<VideoProject, 'videoLanguage' | 'subtitleLanguage' | 'aspectRatio' | 'title' | 'subject' | 'gradeLevel' | 'referencePortraitUrl' | 'referencePortraitHash' | 'landmarkCalibration'>;

assert.equal(hasSegmentRenderInputsChanged(segment, { ...segment }, projectContext, projectContext), false,
  'identical render inputs remain current');

const previouslyExportedProject = {
  fullRender: {
    mp4Url: '/full.mp4',
    threeGpUrl: '/full.3gp',
    verified: true,
    encodingStatus: 'verified',
  },
} as unknown as Pick<VideoProject, 'fullRender'>;
invalidateFullRenderAfterSegmentFailure(previouslyExportedProject);
assert.equal(previouslyExportedProject.fullRender.verified, false,
  'a failed segment render invalidates the previously verified Full Video');
assert.equal(previouslyExportedProject.fullRender.encodingStatus, 'stale',
  'an existing Full Video is explicitly marked stale after segment render failure');

const projectWithoutFullExport = {
  fullRender: { mp4Url: null, threeGpUrl: null, verified: true, encodingStatus: 'verified' },
} as unknown as Pick<VideoProject, 'fullRender'>;
invalidateFullRenderAfterSegmentFailure(projectWithoutFullExport);
assert.equal(projectWithoutFullExport.fullRender.encodingStatus, 'not_rendered',
  'a project without prior Full Video output remains not_rendered after invalidation');


const completeFrames = Array.from({ length: 24 }, (_, index) =>
  `frame_${String(index).padStart(5, '0')}.jpg`,
);
assert.equal(isCompleteFrameSequence(completeFrames, 1, 24), true,
  'a complete sequential browser frame batch is accepted');
assert.equal(isCompleteFrameSequence(completeFrames.slice(0, 10), 1, 24), false,
  'a truncated browser frame batch is rejected');
assert.equal(isCompleteFrameSequence(completeFrames.map((name, index) =>
  index === 5 ? 'frame_00006.jpg' : name), 1, 24), false,
  'a browser frame batch with a missing index is rejected');
assert.equal(isCompleteFrameSequence(completeFrames, Number.NaN, 24), false,
  'an invalid render duration cannot validate a browser frame batch');

const cases: Array<[string, VideoSegment, typeof projectContext]> = [
  ['script', { ...segment, script: 'Naskah baru' }, projectContext],
  ['dialogue-aligned viseme cues', { ...segment, visemeCues: [{ startSec: 0.2, endSec: 0.32, viseme: 'A' }] }, projectContext],
  ['slide title', { ...segment, slideTitle: 'Judul baru' }, projectContext],
  ['slide bullets', { ...segment, slideBullets: ['Satu', 'Dua'] }, projectContext],
  ['target duration', { ...segment, targetDurationSec: 35 }, projectContext],
  ['subtitle cues', { ...segment, subtitles: [{ id: 'sub-1', startSec: 0, endSec: 2, text: 'Halo' }] }, projectContext],
  ['animation configuration', { ...segment, animation: { ...segment.animation, expression: 'thinking' } }, projectContext],
  ['voice', { ...segment, voiceName: 'Kore' }, projectContext],
  ['pace', { ...segment, paceRate: 1.15 }, projectContext],
  ['audio URL', { ...segment, audioUrl: '/audio/main-new.wav' }, projectContext],
  ['audio source', { ...segment, audioSource: 'uploaded' }, projectContext],
  ['audio provenance hash', { ...segment, audioScriptHash: 'hash-baru' }, projectContext],
  ['audio duration', { ...segment, actualAudioDurationSec: 31 }, projectContext],
  ['speech energy envelope', { ...segment, energyEnvelope: [0.2, 0.7, 0.1] }, projectContext],
  ['lip sync method', { ...segment, lipSyncMethod: 'none' }, projectContext],
  ['video language', segment, { ...projectContext, videoLanguage: 'en' }],
  ['subtitle language', segment, { ...projectContext, subtitleLanguage: 'en' }],
  ['aspect ratio', segment, { ...projectContext, aspectRatio: '9:16' }],
  ['project title', segment, { ...projectContext, title: 'New title' }],
  ['project subject', segment, { ...projectContext, subject: 'History' }],
  ['grade level', segment, { ...projectContext, gradeLevel: 'Grade 9' }],
  ['reference portrait URL', segment, { ...projectContext, referencePortraitUrl: '/uploads/portrait-new.png' }],
  ['reference portrait content hash', segment, { ...projectContext, referencePortraitHash: 'portrait-hash-2' }],
  ['landmark calibration', segment, {
    ...projectContext,
    landmarkCalibration: { eyeYRatio: 0.4, eyeSpreadRatio: 0.3, mouthYRatio: 0.6 },
  }],
];

for (const [label, nextSegment, nextProject] of cases) {
  assert.equal(hasSegmentRenderInputsChanged(segment, nextSegment, projectContext, nextProject), true,
    `changing ${label} invalidates a previously rendered segment`);
}


const projectWithMixedRenderMethods = {
  segments: {
    opening: {
      ...segment,
      id: 'opening',
      render: { ...segment.render, mp4Url: '/opening.mp4', renderMethod: 'server_ffmpeg', verified: true },
    },
    main: {
      ...segment,
      id: 'main',
      render: { ...segment.render, mp4Url: '/main.mp4', renderMethod: 'browser_canvas_ffmpeg', verified: true },
    },
    closing: {
      ...segment,
      id: 'closing',
      render: { ...segment.render, mp4Url: null, renderMethod: null, verified: false },
    },
  },
} as unknown as Pick<VideoProject, 'segments'>;

assert.deepEqual(getStaticFallbackSegments(projectWithMixedRenderMethods), ['opening'],
  'QC identifies server-rendered still-portrait segments separately from animated canvas renders');
assert.deepEqual(getUnanimatedRenderSegments(projectWithMixedRenderMethods), ['opening'],
  'full-video merge rejects existing static fallback artifacts while accepting animated canvas renders and ignoring unrendered segments');

const projectWithLegacyRenderMethod = {
  segments: {
    opening: { ...segment, id: 'opening', render: { ...segment.render, mp4Url: '/opening.mp4', renderMethod: null, verified: true } },
    main: { ...segment, id: 'main', render: { ...segment.render, mp4Url: '/main.mp4', renderMethod: 'browser_canvas_ffmpeg', verified: true } },
    closing: { ...segment, id: 'closing', render: { ...segment.render, mp4Url: null, renderMethod: null, verified: false } },
  },
} as unknown as Pick<VideoProject, 'segments'>;
assert.deepEqual(getUnanimatedRenderSegments(projectWithLegacyRenderMethod), ['opening'],
  'legacy verified artifacts without an animated render method cannot enter the full-video merge');

console.log('Segment render invalidation checks passed.');
