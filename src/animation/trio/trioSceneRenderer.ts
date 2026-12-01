import { buildDefaultTrioScene, TrioCharacterId, TrioDialogueTurn, TrioSceneConfig } from '../../types/trio';
import {
  LandmarkCalibration,
  OFFICIAL_PERSONA,
  SubtitleCue,
  VideoProject,
  VideoSegment,
} from '../../types/studio';
import { drawAsepSekelekton2D } from './drawAsep';
import { drawPakGuruAidanHybrid } from './drawAidanHybrid';
import { drawBackdrop2D } from './drawBackdrop2D';
import { drawKristoperAsnawi2D } from './drawKristoper';
import { drawPresentationProps } from './drawPresentationProps';
import { estimateMouthState } from './lipSyncViseme';

export interface TrioRenderParams {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  project: VideoProject;
  segment: VideoSegment;
  timeSec: number;
  durationSec: number;
  backdropImg: HTMLImageElement | null;
  portraitImg: HTMLImageElement | null;
  aquilaImg?: HTMLImageElement | null;
  liveEnergy?: number;
  showSafeArea?: boolean;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export interface ActiveTurnResolution {
  activeTurn: TrioDialogueTurn | null;
  localTurnTimeSec: number;
  activeSpeaker: TrioCharacterId;
}

export function resolveActiveTrioTurn(
  scene: TrioSceneConfig,
  timeSec: number,
): ActiveTurnResolution {
  const turns = scene.dialogueTurns ?? [];
  if (turns.length === 0) {
    return {
      activeTurn: null,
      localTurnTimeSec: timeSec,
      activeSpeaker: 'aidan',
    };
  }

  let cursor = 0;
  const pauseBetweenTurns = 0.18;
  for (let i = 0; i < turns.length; i++) {
    const turn = turns[i];
    const span = Math.max(1.2, turn.actualAudioDurationSec ?? turn.durationSec ?? 4);
    const end = cursor + span + (i < turns.length - 1 ? pauseBetweenTurns : 0);
    if (timeSec <= end || i === turns.length - 1) {
      return {
        activeTurn: turn,
        localTurnTimeSec: Math.max(0, timeSec - cursor),
        activeSpeaker: turn.speaker,
      };
    }
    cursor = end;
  }

  const last = turns[turns.length - 1];
  return {
    activeTurn: last,
    localTurnTimeSec: Math.max(0, timeSec),
    activeSpeaker: last.speaker,
  };
}

function getEffectiveScene(project: VideoProject, segment: VideoSegment, durationSec: number): TrioSceneConfig {
  if (segment.trioScene) return segment.trioScene;
  return buildDefaultTrioScene(segment.id, project.subject, project.videoLanguage, durationSec);
}

/**
 * Orchestrates the complete LYCEUM | IX Trio Character Animation stage:
 * - Studio backdrop & Aquila crest header
 * - Pak Guru Aidan (Hybrid Photo + 2D Suit Rig + Left Wristwatch)
 * - Kristoper Asnawi "Si Oren" (2D Striped Tiger Cub + Baduy Iket & Necklace, shoulder or stage)
 * - Asep Sekelekton (2D Living Skeleton + Articulated Jaw + Black Tuxedo & Bowtie)
 * - Active Dialogue Turn sequencing, listener reactions, LILE slide card & subtitles
 */
export function renderTrioSceneFrame(params: TrioRenderParams): void {
  const {
    ctx,
    width,
    height,
    project,
    segment,
    timeSec,
    durationSec,
    backdropImg,
    portraitImg,
    aquilaImg,
    liveEnergy,
    showSafeArea,
  } = params;

  const isVertical = height > width;
  const scene = getEffectiveScene(project, segment, durationSec);
  const landmarkCal: LandmarkCalibration = project.landmarkCalibration ?? {
    eyeYRatio: 0.248,
    eyeSpreadRatio: 0.068,
    mouthYRatio: 0.356,
  };

  ctx.clearRect(0, 0, width, height);

  // 1. Presentation Backdrop (Science Lab, History Gallery, Knowledge Library, or legacy)
  drawBackdrop2D({
    ctx,
    width,
    height,
    backdrop: segment.animation.backdrop,
    timeSec,
    fallbackImg: backdropImg,
  });

  // Subtle floor stage strip for grounded 2D characters
  const floorY = isVertical
    ? segment.animation.showSlideCard
      ? 895
      : 1440
    : 636;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
  ctx.fillRect(0, floorY - 6, width, 12);

  // Entry transition
  const transT = Math.min(1, Math.max(0, timeSec / 0.45));
  const easeOut = 1 - Math.pow(1 - transT, 3);
  const slideOffsetX = segment.animation.transitionIn === 'slide' && transT < 1 ? (1 - easeOut) * 60 : 0;

  // 2. LYCEUM | IX Aquila Header Crest + Slogan
  ctx.save();
  ctx.translate(isVertical ? 48 : 44, isVertical ? 42 : 28);
  const badgeW = isVertical ? 560 : 450;
  const badgeH = isVertical ? 68 : 56;
  drawRoundedRect(ctx, 0, 0, badgeW, badgeH, isVertical ? 14 : 10);
  ctx.fillStyle = 'rgba(11, 23, 42, 0.92)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.8)';
  ctx.lineWidth = isVertical ? 2 : 1.5;
  ctx.stroke();

  const logoSize = isVertical ? 52 : 44;
  if (aquilaImg) {
    ctx.drawImage(aquilaImg, 10, (badgeH - logoSize) / 2, logoSize, logoSize);
  } else {
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(16, 17);
    ctx.lineTo(29, 23);
    ctx.lineTo(42, 17);
    ctx.lineTo(37, 29);
    ctx.lineTo(29, 26);
    ctx.lineTo(21, 29);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = '#f8fafc';
  ctx.font = `700 ${isVertical ? 21 : 17}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillText('LYCEUM | IX · Pak Guru Aidan', logoSize + 20, isVertical ? 33 : 27);
  ctx.fillStyle = '#7dd3fc';
  ctx.font = `500 ${isVertical ? 14 : 12}px "DM Sans", sans-serif`;
  ctx.fillText(OFFICIAL_PERSONA.slogan, logoSize + 20, isVertical ? 55 : 45);
  ctx.restore();

  // 3. Resolve Active Speaker & Turn Expressions/Poses
  const turnInfo = resolveActiveTrioTurn(scene, timeSec);
  const activeSpeaker = turnInfo.activeSpeaker;
  const activeTurn = turnInfo.activeTurn;

  const aidanCfg = scene.characters.aidan;
  const kristoperCfg = scene.characters.kristoper;
  const asepCfg = scene.characters.asep;

  const isSoloLayout =
    !scene.enabled ||
    scene.layoutPreset === 'solo_aidan' ||
    (!kristoperCfg.enabled && !asepCfg.enabled);
  const showKristoper = scene.enabled && kristoperCfg.enabled && scene.layoutPreset !== 'solo_aidan';
  const showAsep =
    scene.enabled && asepCfg.enabled && scene.layoutPreset === 'trio_classroom';

  const getCharAudioState = (charId: TrioCharacterId, fallbackExpr: VideoSegment['animation']['expression']) => {
    const isSpeaker = activeSpeaker === charId;
    const expr =
      isSpeaker && activeTurn
        ? activeTurn.expression
        : charId === 'aidan'
          ? segment.animation.expression
          : fallbackExpr;

    // Use turn-level energy envelope if turn audio exists, else segment-level envelope
    const turnEnvelope = activeTurn?.energyEnvelope && activeTurn.energyEnvelope.length > 0
      ? activeTurn.energyEnvelope
      : segment.energyEnvelope;
    const sampleTime = activeTurn?.energyEnvelope && activeTurn.energyEnvelope.length > 0
      ? turnInfo.localTurnTimeSec
      : timeSec;

    return estimateMouthState({
      timeSec: sampleTime,
      energyEnvelope: turnEnvelope,
      expression: expr,
      liveEnergy: isSpeaker ? liveEnergy : undefined,
      isActiveSpeaker: isSpeaker,
    });
  };

  // Compute Trio stage positions
  const showCard =
    segment.animation.showSlideCard &&
    (isVertical || segment.animation.presenterPosition === 'left');

  const asepOnStage = showAsep && asepCfg.anchorMode !== 'aidan_shoulder';
  const asepOnShoulder = showAsep && asepCfg.anchorMode === 'aidan_shoulder';

  let aidanX = width * 0.5;
  let aidanScale = 1.05;
  let asepX = width * 0.72;
  let asepScale = 0.96;

  if (isVertical) {
    aidanScale = showCard ? 1.46 : 1.88;
    asepScale = showCard ? 1.32 : 1.66;
    if (asepOnStage) {
      aidanX = 430 + aidanCfg.offsetX * 260;
      asepX = 770 + asepCfg.offsetX * 260;
    } else if (showKristoper && kristoperCfg.anchorMode === 'stage') {
      aidanX = 590 + aidanCfg.offsetX * 260;
    } else {
      aidanX = 540 + aidanCfg.offsetX * 260;
    }
  } else {
    // 16:9 Landscape
    if (showCard) {
      aidanScale = isSoloLayout ? 1.18 : 1.06;
      asepScale = 0.96;
      if (asepOnStage) {
        aidanX = 248 + aidanCfg.offsetX * 220;
        asepX = 414 + asepCfg.offsetX * 220;
      } else {
        aidanX = 278 + aidanCfg.offsetX * 220;
      }
    } else {
      aidanScale = 1.28;
      asepScale = 1.15;
      if (asepOnStage) {
        aidanX = 595 + aidanCfg.offsetX * 320;
        asepX = 835 + asepCfg.offsetX * 320;
      } else {
        aidanX = 640 + aidanCfg.offsetX * 320;
      }
    }
  }

  ctx.save();
  if (segment.animation.transitionIn === 'crossfade') {
    ctx.globalAlpha = easeOut;
  }

  // Highlight floor spotlight ring under active speaker
  const highlightX =
    activeSpeaker === 'asep' && asepOnStage
      ? asepX
      : activeSpeaker === 'kristoper' && showKristoper && kristoperCfg.anchorMode === 'stage'
        ? aidanX - (isVertical ? 235 : 155)
        : aidanX;
  const spotGrad = ctx.createRadialGradient(highlightX, floorY, 12, highlightX, floorY, isVertical ? 140 : 100);
  spotGrad.addColorStop(0, 'rgba(56, 189, 248, 0.34)');
  spotGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = spotGrad;
  ctx.beginPath();
  ctx.ellipse(highlightX, floorY, isVertical ? 140 : 100, isVertical ? 22 : 16, 0, 0, Math.PI * 2);
  ctx.fill();

  // --- DRAW CHARACTER 1: PAK GURU AIDAN ---
  const aidanExpr =
    activeSpeaker === 'aidan' && activeTurn
      ? activeTurn.expression
      : segment.animation.expression;
  const aidanPose =
    activeSpeaker === 'aidan' && activeTurn
      ? activeTurn.action
      : aidanCfg.pose;
  const aidanReaction =
    activeSpeaker !== 'aidan' ? activeTurn?.listenerReactions?.aidan : undefined;
  const aidanMouth = getCharAudioState('aidan', segment.animation.expression);

  const aidanAnchors = drawPakGuruAidanHybrid({
    ctx,
    centerX: aidanX - slideOffsetX * 0.4,
    baseY: floorY + aidanCfg.offsetY * 140,
    scale: aidanScale * aidanCfg.scale,
    timeSec,
    pose: aidanPose,
    expression: aidanExpr,
    gestureIntensity: aidanCfg.gestureIntensity,
    blinkRatePerMin: aidanCfg.blinkRatePerMin,
    mouthState: aidanMouth,
    isActiveSpeaker: activeSpeaker === 'aidan',
    reaction: aidanReaction,
    portraitImg,
    landmarkCal,
  });

  // --- DRAW CHARACTER 2: KRISTOPER ASNAWI ("SI OREN") ---
  if (showKristoper) {
    const kExpr =
      activeSpeaker === 'kristoper' && activeTurn
        ? activeTurn.expression
        : kristoperCfg.expression;
    const kPose =
      activeSpeaker === 'kristoper' && activeTurn
        ? activeTurn.action
        : kristoperCfg.pose;
    const kReaction =
      activeSpeaker !== 'kristoper' ? activeTurn?.listenerReactions?.kristoper : undefined;
    const kMouth = getCharAudioState('kristoper', kristoperCfg.expression);
    const perched = kristoperCfg.anchorMode === 'aidan_shoulder';

    const kX = perched
      ? aidanAnchors.shoulderRightX - (isVertical ? 14 : 10) + kristoperCfg.offsetX * 140
      : (showCard && !isVertical ? 96 : isVertical ? 220 : 385) + kristoperCfg.offsetX * 200;
    const kY = perched
      ? aidanAnchors.shoulderRightY + (isVertical ? 14 : 8) + kristoperCfg.offsetY * 90
      : floorY + kristoperCfg.offsetY * 140;
    const kScale = perched
      ? (isVertical ? 0.96 : 0.7) * kristoperCfg.scale
      : (isVertical ? 1.24 : 0.92) * kristoperCfg.scale;

    drawKristoperAsnawi2D({
      ctx,
      centerX: kX,
      baseY: kY,
      scale: kScale,
      timeSec,
      pose: kPose,
      expression: kExpr,
      gestureIntensity: kristoperCfg.gestureIntensity,
      blinkRatePerMin: kristoperCfg.blinkRatePerMin,
      mouthState: kMouth,
      isActiveSpeaker: activeSpeaker === 'kristoper',
      reaction: kReaction,
      perchedOnShoulder: perched,
    });
  }

  // --- DRAW CHARACTER 3: ASEP SEKELEKTON (BLACK TUXEDO, NO BADUY CLOTHES) ---
  if (showAsep) {
    const aExpr =
      activeSpeaker === 'asep' && activeTurn
        ? activeTurn.expression
        : asepCfg.expression;
    const aPose =
      activeSpeaker === 'asep' && activeTurn
        ? activeTurn.action
        : asepCfg.pose;
    const aReaction =
      activeSpeaker !== 'asep' ? activeTurn?.listenerReactions?.asep : undefined;
    const aMouth = getCharAudioState('asep', asepCfg.expression);

    const aRenderX = asepOnShoulder
      ? aidanAnchors.shoulderLeftX + (isVertical ? 16 : 12) + asepCfg.offsetX * 140
      : asepX - slideOffsetX * 0.3;
    const aRenderY = asepOnShoulder
      ? aidanAnchors.shoulderLeftY + (isVertical ? 10 : 6) + asepCfg.offsetY * 90
      : floorY + asepCfg.offsetY * 140;
    const aRenderScale = asepOnShoulder
      ? (isVertical ? 0.56 : 0.42) * asepCfg.scale
      : asepScale * asepCfg.scale;

    drawAsepSekelekton2D({
      ctx,
      centerX: aRenderX,
      baseY: aRenderY,
      scale: aRenderScale,
      timeSec,
      pose: aPose,
      expression: aExpr,
      gestureIntensity: asepCfg.gestureIntensity,
      blinkRatePerMin: asepCfg.blinkRatePerMin,
      mouthState: aMouth,
      isActiveSpeaker: activeSpeaker === 'asep',
      reaction: aReaction,
      useSunglasses: asepCfg.useSunglasses,
      perchedOnShoulder: asepOnShoulder,
    });
  }

  // Active Speaker / Trio Lower-Third Nameplate Banner
  const speakerTitle =
    activeSpeaker === 'kristoper' && showKristoper
      ? 'Kristoper Asnawi · Si Oren (Pendamping Kelas Santai)'
      : activeSpeaker === 'asep' && showAsep
        ? 'Asep Sekelekton · Si Tengkorak Humoris'
        : OFFICIAL_PERSONA.lowerThird;

  const nameplateW = isVertical ? 660 : showCard ? 440 : 620;
  const nameplateH = isVertical ? 50 : 38;
  const nameplateX = isVertical
    ? (width - nameplateW) / 2
    : showCard
      ? 42
      : (width - nameplateW) / 2;
  const nameplateY = floorY + (isVertical ? 14 : 12);

  drawRoundedRect(ctx, nameplateX, nameplateY, nameplateW, nameplateH, 10);
  ctx.fillStyle = 'rgba(11, 23, 42, 0.9)';
  ctx.fill();
  ctx.strokeStyle =
    activeSpeaker === 'kristoper'
      ? '#fb923c'
      : activeSpeaker === 'asep'
        ? '#e2e8f0'
        : 'rgba(56, 189, 248, 0.85)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = `700 ${isVertical ? 17 : 13}px "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(speakerTitle, nameplateX + nameplateW / 2, nameplateY + (isVertical ? 31 : 24));
  ctx.textAlign = 'left';

  ctx.restore();

  // 4. Educational LILE Slide Card
  if (showCard) {
    const cardX = isVertical ? 64 + slideOffsetX * 0.6 : 514 + slideOffsetX;
    const cardY = isVertical ? 964 : 122;
    const cardW = isVertical ? width - 128 : 716;
    const cardH = isVertical ? 506 : 442;
    const cardRadius = isVertical ? 24 : 18;
    const headerH = isVertical ? 88 : 74;

    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, cardRadius);
    ctx.fillStyle = 'rgba(248, 251, 255, 0.95)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.95)';
    ctx.lineWidth = isVertical ? 3 : 2;
    ctx.stroke();

    ctx.save();
    drawRoundedRect(ctx, cardX, cardY, cardW, headerH, cardRadius);
    ctx.clip();
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(cardX, cardY, cardW, headerH);
    ctx.restore();
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(cardX, cardY + headerH - 22, cardW, 22);

    ctx.fillStyle = '#ffffff';
    ctx.font = `700 ${isVertical ? 29 : 24}px "Plus Jakarta Sans", "Noto Sans Arabic", "Noto Sans JP", "Noto Sans KR", sans-serif`;
    ctx.fillText(
      segment.slideTitle.slice(0, isVertical ? 38 : 48),
      cardX + 30,
      cardY + (isVertical ? 56 : 46),
    );

    const bullets = segment.slideBullets.slice(0, 4);
    const activeBulletIdx =
      bullets.length > 0 ? Math.min(bullets.length - 1, Math.floor((timeSec / durationSec) * bullets.length)) : 0;

    bullets.forEach((bullet, idx) => {
      const stepY = isVertical ? 82 : 68;
      const by = cardY + (isVertical ? 146 : 124) + idx * stepY;
      const isCurrent = idx === activeBulletIdx;
      if (isCurrent) {
        drawRoundedRect(ctx, cardX + 20, by - (isVertical ? 32 : 26), cardW - 40, isVertical ? 58 : 48, 12);
        ctx.fillStyle = 'rgba(224, 242, 254, 0.96)';
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(cardX + 44, by - 2, isVertical ? 7 : 5.5, 0, Math.PI * 2);
      ctx.fillStyle = isCurrent ? '#f97316' : '#94a3b8';
      ctx.fill();

      ctx.fillStyle = isCurrent ? '#0f172a' : '#334155';
      ctx.font = `${isCurrent ? '600' : '500'} ${isVertical ? 25 : 20}px "DM Sans", "Noto Sans Arabic", "Noto Sans JP", "Noto Sans KR", sans-serif`;
      ctx.fillText(bullet.slice(0, isVertical ? 44 : 56), cardX + 66, by + 6);
    });

    ctx.strokeStyle = '#bae6fd';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cardX + 24, cardY + cardH - 54);
    ctx.lineTo(cardX + cardW - 24, cardY + cardH - 54);
    ctx.stroke();

    ctx.fillStyle = '#0369a1';
    ctx.font = `600 ${isVertical ? 17 : 14}px "DM Sans", sans-serif`;
    ctx.fillText(
      `${project.title} · ${project.gradeLevel}`.slice(0, isVertical ? 54 : 68),
      cardX + 28,
      cardY + cardH - 22,
    );
  }

  // 4B. Timeline-Activated 2D Vector Presentation Props (8 Official Props)
  drawPresentationProps(scene.presentationProps, {
    ctx,
    width,
    height,
    timeSec,
    showCard,
    isVertical,
    aidanX,
    aidanHeadY: aidanAnchors.headCenterY,
  });

  // 5. Subtitle Rendering inside Broadcast Safe Area
  const activeCue: SubtitleCue | undefined = segment.subtitles.find(
    (c) => timeSec >= c.startSec && timeSec <= c.endSec,
  );
  if (activeCue && activeCue.text.trim()) {
    const lines = activeCue.text.split('\n').slice(0, 2);
    const boxW = Math.min(isVertical ? 960 : 1080, width - (isVertical ? 120 : 160));
    const lineH = isVertical ? 44 : 34;
    const boxH = lines.length * lineH + (isVertical ? 32 : 22);
    const boxX = (width - boxW) / 2;
    const boxY = height - (isVertical ? 120 : 34) - boxH;

    drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 12);
    ctx.fillStyle = 'rgba(8, 17, 33, 0.88)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = `600 ${isVertical ? 30 : 24}px "DM Sans", "Noto Sans Arabic", "Noto Sans JP", "Noto Sans KR", sans-serif`;
    ctx.textAlign = 'center';
    ctx.direction = project.subtitleLanguage === 'ar' ? 'rtl' : 'ltr';
    lines.forEach((line, idx) => {
      ctx.fillText(line, width / 2, boxY + (isVertical ? 44 : 34) + idx * lineH);
    });
    ctx.textAlign = 'left';
    ctx.direction = 'ltr';
  }

  // 6. Optional Broadcast Safe Area Overlay (90% Action / Title Safe)
  if (showSafeArea) {
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
    ctx.setLineDash([8, 6]);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(width * 0.05, height * 0.05, width * 0.9, height * 0.9);
    ctx.setLineDash([]);
  }
}
