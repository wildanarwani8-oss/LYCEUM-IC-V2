import assert from 'node:assert/strict';
import { drawPakGuruAidanHybrid } from '../src/animation/trio/drawAidanHybrid';
import { drawAsepSekelekton2D } from '../src/animation/trio/drawAsep';
import { drawBackdrop2D } from '../src/animation/trio/drawBackdrop2D';
import { drawKristoperAsnawi2D } from '../src/animation/trio/drawKristoper';
import { drawPresentationProps, resolvePresentationPropBounds } from '../src/animation/trio/drawPresentationProps';
import { estimateMouthState } from '../src/animation/trio/lipSyncViseme';
import { renderTrioSceneFrame, resolveActiveTrioTurn } from '../src/animation/trio/trioSceneRenderer';
import { BackdropPreset, PresenterExpression } from '../src/types/studio';
import {
  buildDefaultTrioScene,
  buildRecommendedPropsForBackdrop,
  PRESENTATION_PROP_CATALOG,
  PresentationPropType,
  PresentationPropZone,
  TRIO_CHARACTER_SPECS,
  TrioPose,
  TrioReaction,
} from '../src/types/trio';
import { buildInitialProject } from './storage';

function createMockCanvasCtx() {
  const drawCalls: string[] = [];
  const assertFinite = (vals: number[], op: string) => {
    for (const v of vals) {
      assert.ok(Number.isFinite(v), `Non-finite number in Canvas op ${op}: ${v}`);
    }
  };
  const gradStub = { addColorStop: () => {} };
  const ctx: Record<string, unknown> = {
    fillStyle: '#000',
    strokeStyle: '#000',
    lineWidth: 1,
    lineCap: 'butt',
    lineJoin: 'miter',
    font: '12px sans-serif',
    textAlign: 'left',
    direction: 'ltr',
    globalAlpha: 1,
    save: () => drawCalls.push('save'),
    restore: () => drawCalls.push('restore'),
    translate: (x: number, y: number) => assertFinite([x, y], 'translate'),
    rotate: (a: number) => assertFinite([a], 'rotate'),
    scale: (x: number, y: number) => assertFinite([x, y], 'scale'),
    beginPath: () => {},
    closePath: () => {},
    clip: () => {},
    fill: () => drawCalls.push('fill'),
    stroke: () => drawCalls.push('stroke'),
    setLineDash: () => {},
    clearRect: (x: number, y: number, w: number, h: number) => assertFinite([x, y, w, h], 'clearRect'),
    fillRect: (x: number, y: number, w: number, h: number) => assertFinite([x, y, w, h], 'fillRect'),
    strokeRect: (x: number, y: number, w: number, h: number) => assertFinite([x, y, w, h], 'strokeRect'),
    fillText: (_txt: string, x: number, y: number) => assertFinite([x, y], 'fillText'),
    moveTo: (x: number, y: number) => assertFinite([x, y], 'moveTo'),
    lineTo: (x: number, y: number) => assertFinite([x, y], 'lineTo'),
    quadraticCurveTo: (cx: number, cy: number, x: number, y: number) =>
      assertFinite([cx, cy, x, y], 'quadraticCurveTo'),
    bezierCurveTo: (c1x: number, c1y: number, c2x: number, c2y: number, x: number, y: number) =>
      assertFinite([c1x, c1y, c2x, c2y, x, y], 'bezierCurveTo'),
    arc: (x: number, y: number, r: number, s: number, e: number) =>
      assertFinite([x, y, r, s, e], 'arc'),
    ellipse: (x: number, y: number, rx: number, ry: number, rot: number, s: number, e: number) =>
      assertFinite([x, y, rx, ry, rot, s, e], 'ellipse'),
    roundRect: (x: number, y: number, w: number, h: number) =>
      assertFinite([x, y, w, h], 'roundRect'),
    drawImage: (_img: unknown, x: number, y: number, w: number, h: number) =>
      assertFinite([x, y, w, h], 'drawImage'),
    createLinearGradient: (x0: number, y0: number, x1: number, y1: number) => {
      assertFinite([x0, y0, x1, y1], 'createLinearGradient');
      return gradStub;
    },
    createRadialGradient: (x0: number, y0: number, r0: number, x1: number, y1: number, r1: number) => {
      assertFinite([x0, y0, r0, x1, y1, r1], 'createRadialGradient');
      return gradStub;
    },
  };
  return { ctx: ctx as unknown as CanvasRenderingContext2D, drawCalls };
}

function run() {
  // 1. Character Identity & Costume Rules
  assert.ok(
    TRIO_CHARACTER_SPECS.aidan.costumeRules.some((r) => r.toLowerCase().includes('jam tangan')),
    'Pak Guru Aidan must retain left wristwatch rule',
  );
  assert.ok(
    TRIO_CHARACTER_SPECS.kristoper.costumeRules.some((r) => r.toLowerCase().includes('baduy')),
    'Kristoper Asnawi must retain Baduy-inspired outfit rule',
  );
  assert.ok(
    TRIO_CHARACTER_SPECS.asep.costumeRules.some((r) => r.toLowerCase().includes('tuksedo')) &&
      TRIO_CHARACTER_SPECS.asep.costumeRules.some((r) => r.toLowerCase().includes('tidak')),
    'Asep Sekelekton must wear tuxedo and NO Baduy outfit',
  );

  // 2. All 8 Presentation Props & 3 Official Backdrops Catalog
  const propTypes: PresentationPropType[] = [
    'whiteboard',
    'book',
    'idea_lamp',
    'atom',
    'magnifying_glass',
    'timeline',
    'speech_bubble',
    'map',
  ];
  for (const pt of propTypes) {
    assert.ok(PRESENTATION_PROP_CATALOG[pt], `Missing catalog entry for prop: ${pt}`);
  }

  const backdrops: BackdropPreset[] = ['science_lab', 'history_gallery', 'knowledge_library'];
  for (const bd of backdrops) {
    const rec = buildRecommendedPropsForBackdrop(bd, 'Hukum Newton', 30);
    assert.ok(rec.length >= 3, `Expected >=3 recommended props for ${bd}`);
  }

  // 3. Lip-sync Smoothing & Silence vs Active Speech
  const silentMouth = estimateMouthState({
    timeSec: 1.0,
    energyEnvelope: new Array(100).fill(0),
    expression: 'teaching',
    isActiveSpeaker: true,
  });
  assert.equal(silentMouth.shape, 'closed');
  assert.equal(silentMouth.isSpeaking, false);

  const activeMouth = estimateMouthState({
    timeSec: 1.0,
    energyEnvelope: new Array(100).fill(0.75),
    expression: 'humorous',
    isActiveSpeaker: true,
  });
  assert.equal(activeMouth.isSpeaking, true);
  assert.ok(activeMouth.openness > 0.35 && activeMouth.jawDrop > 0.35);

  // 4. Rig Geometry, Pivots, Shoulder Anchors & All Poses/Expressions/Reactions
  const { ctx } = createMockCanvasCtx();
  const poses: TrioPose[] = [
    'idle',
    'teaching',
    'pointing',
    'reading',
    'crossed_arms',
    'walking',
    'jumping',
    'laughing',
    'surprised',
    'thinking',
    'comedy',
  ];
  const expressions: PresenterExpression[] = [
    'welcoming',
    'teaching',
    'authoritative',
    'encouraging',
    'humorous',
    'surprised',
    'thinking',
  ];
  const reactions: TrioReaction[] = ['listening', 'nodding', 'amused', 'surprised', 'thinking', 'cheering'];

  for (const pose of poses) {
    const expr = expressions[poses.indexOf(pose) % expressions.length];
    const react = reactions[poses.indexOf(pose) % reactions.length];

    const anchors = drawPakGuruAidanHybrid({
      ctx,
      centerX: 400,
      baseY: 636,
      scale: 1.06,
      timeSec: 3.2,
      pose,
      expression: expr,
      gestureIntensity: 0.8,
      blinkRatePerMin: 16,
      mouthState: activeMouth,
      isActiveSpeaker: true,
      reaction: react,
      portraitImg: null,
      landmarkCal: { eyeYRatio: 0.248, eyeSpreadRatio: 0.068, mouthYRatio: 0.356 },
    });

    assert.ok(anchors.shoulderRightX < anchors.headCenterX, 'Right shoulder must sit left of head center');
    assert.ok(anchors.shoulderLeftX > anchors.headCenterX, 'Left shoulder must sit right of head center');
    assert.ok(anchors.shoulderRightY > anchors.headCenterY, 'Shoulders must sit below head center');

    // Kristoper perched & stage
    drawKristoperAsnawi2D({
      ctx,
      centerX: anchors.shoulderRightX - 10,
      baseY: anchors.shoulderRightY + 8,
      scale: 0.7,
      timeSec: 3.2,
      pose,
      expression: expr,
      gestureIntensity: 0.8,
      blinkRatePerMin: 18,
      mouthState: activeMouth,
      isActiveSpeaker: false,
      reaction: react,
      perchedOnShoulder: true,
    });
    drawKristoperAsnawi2D({
      ctx,
      centerX: 120,
      baseY: 636,
      scale: 0.92,
      timeSec: 3.2,
      pose,
      expression: expr,
      gestureIntensity: 0.8,
      blinkRatePerMin: 18,
      mouthState: silentMouth,
      isActiveSpeaker: false,
      reaction: react,
      perchedOnShoulder: false,
    });

    // Asep perched & stage
    drawAsepSekelekton2D({
      ctx,
      centerX: anchors.shoulderLeftX + 12,
      baseY: anchors.shoulderLeftY + 6,
      scale: 0.42,
      timeSec: 3.2,
      pose,
      expression: expr,
      gestureIntensity: 0.75,
      blinkRatePerMin: 14,
      mouthState: activeMouth,
      isActiveSpeaker: false,
      reaction: react,
      useSunglasses: pose === 'comedy',
      perchedOnShoulder: true,
    });
    drawAsepSekelekton2D({
      ctx,
      centerX: 520,
      baseY: 636,
      scale: 0.96,
      timeSec: 3.2,
      pose,
      expression: expr,
      gestureIntensity: 0.75,
      blinkRatePerMin: 14,
      mouthState: activeMouth,
      isActiveSpeaker: true,
      reaction: react,
      useSunglasses: pose === 'laughing',
      perchedOnShoulder: false,
    });
  }

  // 5. All 3 Backdrops + All 8 Props + Full Trio Scene Render in 16:9 & 9:16
  for (const aspect of ['16:9', '9:16'] as const) {
    const w = aspect === '9:16' ? 1080 : 1280;
    const h = aspect === '9:16' ? 1920 : 720;
    const proj = buildInitialProject({
      id: `test-${aspect}`,
      title: 'Test Trio & Props',
      subject: 'Hukum Newton',
      gradeLevel: 'SMP',
      aspectRatio: aspect,
      videoLanguage: 'id',
    });

    // Verify all 8 prop types render cleanly inside safe canvas bounds
    const zones: PresentationPropZone[] = [
      'stage_upper_left',
      'stage_upper_right',
      'near_presenter',
      'slide_corner',
      'center_callout',
    ];
    for (let i = 0; i < propTypes.length; i++) {
      const zone = zones[i % zones.length];
      const bounds = resolvePresentationPropBounds(zone, {
        width: w,
        height: h,
        showCard: true,
        isVertical: aspect === '9:16',
        aidanX: aspect === '9:16' ? 540 : 278,
        aidanHeadY: aspect === '9:16' ? 400 : 300,
      });
      assert.ok(bounds.x > 60 && bounds.x < w - 60, `${aspect} prop X out of safe bounds: ${bounds.x}`);
      assert.ok(bounds.y > 70 && bounds.y < h - 120, `${aspect} prop Y out of safe bounds: ${bounds.y}`);
    }

    drawPresentationProps(
      propTypes.map((pt, idx) => ({
        id: `p-${pt}`,
        type: pt,
        label: PRESENTATION_PROP_CATALOG[pt].name,
        caption: PRESENTATION_PROP_CATALOG[pt].defaultCaption,
        startSec: 0,
        endSec: 30,
        zone: zones[idx % zones.length],
        scale: 0.95,
        animationStyle: PRESENTATION_PROP_CATALOG[pt].defaultAnim,
        enabled: true,
      })),
      {
        ctx,
        width: w,
        height: h,
        timeSec: 4.5,
        showCard: true,
        isVertical: aspect === '9:16',
        aidanX: aspect === '9:16' ? 540 : 278,
        aidanHeadY: aspect === '9:16' ? 400 : 300,
      },
    );

    // Render full scene across all 3 backdrops & both shoulder/stage compositions
    for (const bd of backdrops) {
      drawBackdrop2D({ ctx, width: w, height: h, backdrop: bd, timeSec: 2.0 });
      proj.segments.main.animation.backdrop = bd;
      proj.segments.main.trioScene = buildDefaultTrioScene('main', proj.subject, 'id', 30, bd);
      // Also test dual shoulder composition!
      proj.segments.main.trioScene.characters.asep.anchorMode =
        bd === 'history_gallery' ? 'aidan_shoulder' : 'stage';

      for (const tSec of [0.2, 5.0, 12.0, 18.5, 26.0]) {
        const turnInfo = resolveActiveTrioTurn(proj.segments.main.trioScene, tSec);
        assert.ok(['aidan', 'kristoper', 'asep'].includes(turnInfo.activeSpeaker));
        renderTrioSceneFrame({
          ctx,
          width: w,
          height: h,
          project: proj,
          segment: proj.segments.main,
          timeSec: tSec,
          durationSec: 30,
          backdropImg: null,
          portraitImg: null,
          aquilaImg: null,
          showSafeArea: true,
        });
      }
    }
  }

  console.log(
    'TRIO_ANIMATION_TEST_PASS: 3 characters, 11 poses, 7 expressions, 6 reactions, 3 backdrops, 8 presentation props, dual shoulder anchors, and 16:9 + 9:16 timeline renders verified cleanly.',
  );
}

run();
