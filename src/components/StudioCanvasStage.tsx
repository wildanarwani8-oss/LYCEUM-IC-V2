import React, { useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Pause, Play, ShieldCheck } from 'lucide-react';
import { TranslationBundle } from '../i18n/translations';
import { evaluateCharacterPose, expressionSmileAmount } from '../animation/characterMotion';
import { applyExpressionToViseme, estimateVisemeCuesFromText, sampleViseme } from '../animation/speechVisemes';
import { evaluateAsepPose, evaluateKristoperPose } from '../animation/trioCharacterMotion';
import { loadPakGuruAidanRig, PakGuruRigImages } from '../animation/pakGuruAidanRasterRig';
import { loadAsepRig, loadKristoperRig, CharacterLayerImages } from '../animation/trioCharacterSvgRig';
import {
  BackdropPreset,
  OFFICIAL_ASSETS,
  OFFICIAL_PERSONA,
  SegmentId,
  SubtitleCue,
  VideoProject,
  VideoSegment,
} from '../types/studio';

export interface StudioCanvasHandle {
  exportSegmentFrames: (
    segmentId: SegmentId,
    onProgress: (pct: number) => void,
  ) => Promise<{ batchId: string; fps: number }>;
  playSingleSegment: (segmentId: SegmentId) => void;
  playFullSequence: () => void;
  stopPlayback: () => void;
}

interface StudioCanvasStageProps {
  project: VideoProject;
  activeSegmentId: SegmentId;
  t: TranslationBundle;
  onActivePreviewSegmentChange?: (segId: SegmentId) => void;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
    img.src = src;
  });
}

function getEffectiveDuration(seg: VideoSegment): number {
  return Math.max(seg.targetDurationSec, seg.actualAudioDurationSec ?? 0, 1);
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

export function renderStudioFrame(params: {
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
  rigLayers?: PakGuruRigImages | null;
  propSpriteImg?: HTMLImageElement | null;
  kristoperRig?: CharacterLayerImages | null;
  asepRig?: CharacterLayerImages | null;
}) {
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
    rigLayers,
    propSpriteImg,
    kristoperRig,
    asepRig,
  } = params;

  const isVertical = height > width;
  ctx.clearRect(0, 0, width, height);

  // 1. Studio Backdrop
  if (backdropImg) {
    const scale = Math.max(width / backdropImg.width, height / backdropImg.height);
    const dw = backdropImg.width * scale;
    const dh = backdropImg.height * scale;
    ctx.drawImage(backdropImg, (width - dw) / 2, (height - dh) / 2, dw, dh);
    ctx.fillStyle = 'rgba(11, 24, 46, 0.22)';
    ctx.fillRect(0, 0, width, height);
  } else {
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#e0f2fe');
    grad.addColorStop(1, '#f8fafc');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
  }

  // Scene-specific educational prop accent from the reusable transparent sprite sheet.
  if (propSpriteImg) {
    const propCrop: Record<BackdropPreset, [number, number, number, number]> = {
      sky_studio: [45, 40, 300, 228],
      navy_academic: [820, 390, 300, 150],
      frost_classroom: [430, 45, 350, 200],
      science_lab: [55, 355, 265, 220],
      history_gallery: [820, 390, 300, 150],
      library_knowledge: [430, 45, 350, 200],
    };
    const [sx, sy, sw, sh] = propCrop[segment.animation.backdrop];
    const propW = isVertical ? 104 : 112;
    const propH = propW * (sh / sw);
    ctx.save();
    ctx.globalAlpha = 0.82;
    ctx.drawImage(propSpriteImg, sx, sy, sw, sh, width - propW - (isVertical ? 42 : 52), isVertical ? 104 : 34, propW, propH);
    ctx.restore();
  }

  // Entry transition progress (0..1 in first 0.45s)
  const transT = Math.min(1, Math.max(0, timeSec / 0.45));
  const easeOut = 1 - Math.pow(1 - transT, 3);
  let slideOffsetX = 0;
  if (segment.animation.transitionIn === 'slide' && transT < 1) {
    slideOffsetX = (1 - easeOut) * 60;
  }

  // 2. LYCEUM | IX Aquila Header Crest + Official Slogan
  ctx.save();
  ctx.translate(isVertical ? 48 : 44, isVertical ? 42 : 28);
  const badgeW = isVertical ? 540 : 430;
  const badgeH = isVertical ? 68 : 56;
  drawRoundedRect(ctx, 0, 0, badgeW, badgeH, isVertical ? 14 : 10);
  ctx.fillStyle = 'rgba(11, 23, 42, 0.9)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.78)';
  ctx.lineWidth = isVertical ? 2 : 1.5;
  ctx.stroke();

  const logoSize = isVertical ? 52 : 44;
  if (aquilaImg) {
    ctx.drawImage(aquilaImg, 10, (badgeH - logoSize) / 2, logoSize, logoSize);
  } else {
    ctx.fillStyle = '#38bdf8';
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

  // 3. Pak Guru Aidan Animated Presenter
  const fps = 24;
  const frameIndex = Math.min(
    Math.max(0, Math.floor(timeSec * fps)),
    Math.max(0, segment.energyEnvelope.length - 1),
  );
  const envelopeEnergy = segment.energyEnvelope[frameIndex] ?? 0;
  const mouthEnergy = liveEnergy !== undefined ? liveEnergy : envelopeEnergy;
  // Prefer supplied dialogue-aligned cues; otherwise estimate Indonesian grapheme timing
  // across the segment clock. This is a text heuristic, not acoustic phoneme alignment.
  const visemeCues = segment.visemeCues?.length
    ? segment.visemeCues
    : estimateVisemeCuesFromText(segment.script, segment.actualAudioDurationSec ?? durationSec);
  const sampledMouthPose = sampleViseme(timeSec, visemeCues, mouthEnergy);

  const expr = segment.animation.expression;
  const characterExpression =
    expr === 'thinking'
      ? 'thinking'
      : expr === 'surprised'
        ? 'surprised'
        : expr === 'humorous'
          ? 'laughing'
          : expr === 'authoritative'
            ? 'serious'
            : expr === 'welcoming' || expr === 'encouraging'
              ? 'happy'
              : 'neutral';
  const mouthPose = applyExpressionToViseme(sampledMouthPose, characterExpression, mouthEnergy);
  // Deterministic acting beats: speech remains independently driven by the audio clock,
  // while body/arm motion changes with the selected teaching expression.
  const isSpeaking = mouthEnergy > 0.06;
  const isTeachingExpression =
    expr === 'teaching' || expr === 'authoritative' ||
    expr === 'welcoming' || expr === 'encouraging';
  const actingMotion = !isSpeaking
    ? 'idle'
    : expr === 'humorous'
      ? 'laugh'
      : expr === 'surprised'
        ? 'react'
        : isTeachingExpression && Math.sin(timeSec * 1.25) > 0.12
          ? 'gesture'
          : 'talk';
  const characterPose = evaluateCharacterPose({
    characterId: 'pak-guru-aidan',
    motion: actingMotion,
    expression: characterExpression,
    timeSeconds: timeSec,
    intensity: segment.animation.gestureIntensity,
    audioEnergy: mouthEnergy,
  });
  const gestureAmp =
    segment.animation.gestureIntensity *
    (expr === 'humorous' ? 1.28 : expr === 'surprised' ? 1.15 : 1.0);
  const armGesture =
    Math.sin(timeSec * 2.8) * gestureAmp * (isSpeaking ? 0.42 : 0.24) +
    characterPose.gesture * 0.58;

  const laughBounce =
    expr === 'humorous' ? Math.abs(Math.sin(timeSec * 8.2)) * 4.5 * gestureAmp : 0;
  const breathY =
    Math.sin(timeSec * 2.1) * 3.5 * gestureAmp -
    laughBounce + characterPose.translateY;
  const exprTiltOffset =
    expr === 'welcoming'
      ? -0.006
      : expr === 'authoritative'
        ? 0.004
        : expr === 'thinking'
          ? 0.022
          : expr === 'humorous'
            ? -0.012
            : 0;
  const headSwayAngle = Math.sin(timeSec * 1.45) * 0.018 * gestureAmp + exprTiltOffset;
  const lateralGesture = Math.sin(timeSec * 0.95) * 4 * gestureAmp;
  const surprisePop = expr === 'surprised' ? 1.025 + Math.sin(timeSec * 3.5) * 0.008 : 1;
  const cameraBreathScale = surprisePop * (1 + Math.sin(timeSec * 0.7) * 0.008 * gestureAmp);

  const pWidth = isVertical ? 580 : 376;
  const pHeight = isVertical ? 760 : 500;
  const pX =
    (isVertical
      ? (width - pWidth) / 2
      : segment.animation.presenterPosition === 'center'
        ? (width - pWidth) / 2
        : 58) +
    lateralGesture +
    (segment.animation.transitionIn === 'slide' ? -slideOffsetX * 0.5 : 0);
  const pY = (isVertical ? 142 : 122) + breathY;

  ctx.save();
  if (segment.animation.transitionIn === 'crossfade') {
    ctx.globalAlpha = easeOut;
  }

  // Presenter soft studio frame card
  ctx.save();
  ctx.translate(pX + pWidth / 2, pY + pHeight * 0.65);
  ctx.rotate(headSwayAngle);
  ctx.scale(cameraBreathScale, cameraBreathScale);
  ctx.translate(-(pX + pWidth / 2), -(pY + pHeight * 0.65));

  drawRoundedRect(ctx, pX, pY, pWidth, pHeight, isVertical ? 26 : 20);
  ctx.save();
  ctx.clip();

  const hasRig = Boolean(rigLayers?.torso && rigLayers?.['head-base']);
  if (hasRig && rigLayers) {
    const sx = pWidth / 900;
    const sy = pHeight / 1200;
    const drawRigLayer = (id: keyof PakGuruRigImages, _legacyPivotX = 450, _legacyPivotY = 600, angle = 0, offsetX = 0, offsetY = 0) => {
      const layer = rigLayers[id];
      // The manifest's evidence-backed joint coordinate is the sole runtime pivot source.
      // Legacy call-site coordinates are intentionally ignored; missing metadata fails closed.
      const pivot = rigLayers.layerPivots[id];
      if (!layer || !pivot) return;
      const px = pX + pivot.x * sx;
      const py = pY + pivot.y * sy;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(angle);
      ctx.translate(-px, -py);
      ctx.drawImage(layer, pX + offsetX, pY + offsetY, pWidth, pHeight);
      ctx.restore();
    };
    drawRigLayer('leg-left', 385, 930, Math.sin(timeSec * 2.2) * 0.012 * gestureAmp);
    drawRigLayer('leg-right', 515, 930, -Math.sin(timeSec * 2.2) * 0.012 * gestureAmp);
    drawRigLayer('torso', 450, 700, 0);
    drawRigLayer('shirt', 450, 700, 0);
    drawRigLayer('vest', 450, 700, 0);
    drawRigLayer('jacket-back', 450, 700, 0);
    drawRigLayer('arm-left-upper', 290, 510, -armGesture * 0.10 + characterPose.armLeftUpper);
    drawRigLayer('arm-right-upper', 610, 510, armGesture * 0.10 + characterPose.armRightUpper);
    drawRigLayer('arm-left-fore', 210, 760, -armGesture * 0.14 + characterPose.armLeftFore);
    drawRigLayer('arm-right-fore', 690, 760, armGesture * 0.14 + characterPose.armRightFore);
    // Blend neutral, open-palm and pointing variants around the same wrist pivot.
    // The pointing pose is reserved for the right hand's explicit point motion.
    const pointBlend = characterPose.handPoint;
    const openBlend = characterPose.handOpen * (1 - pointBlend);
    const neutralBlend = 1 - openBlend - pointBlend;
    ctx.save();
    ctx.globalAlpha = neutralBlend;
    drawRigLayer('hand-left', 230, 935, -armGesture * 0.08 + characterPose.handLeftRotation);
    drawRigLayer('hand-right', 670, 935, armGesture * 0.08 + characterPose.handRightRotation);
    ctx.restore();
    if (openBlend > 0) {
      ctx.save();
      ctx.globalAlpha = openBlend;
      drawRigLayer('hand-left-open', 230, 935, -armGesture * 0.08 + characterPose.handLeftRotation);
      drawRigLayer('hand-right-open', 670, 935, armGesture * 0.08 + characterPose.handRightRotation);
      ctx.restore();
    }
    if (pointBlend > 0) {
      ctx.save();
      ctx.globalAlpha = pointBlend;
      drawRigLayer('hand-right-point', 670, 935, armGesture * 0.08 + characterPose.handRightRotation);
      ctx.restore();
    }
    drawRigLayer('neck', 450, 455, 0);
    const headAngle = exprTiltOffset + characterPose.rotationRadians * 0.35;
    drawRigLayer('head-base', 450, 405, headAngle);
    drawRigLayer('hair', 450, 405, headAngle);
    drawRigLayer('eyebrows', 450, 405, headAngle);
    // Expression acting overlay: subtle brow articulation layered over the approved
    // V1 artwork, without replacing its facial identity or glasses silhouette.
    const expressionBrowLift = expr === 'surprised' ? -7 : expr === 'thinking' ? -3 : 0;
    const speechBrowLift = -characterPose.speechEmphasis * (isVertical ? 5.5 : 3.8);
    const browLift = expressionBrowLift + speechBrowLift;
    const browPress = expr === 'authoritative' ? 5 : expr === 'humorous' ? -1.5 : 0;
    const browStroke = expr === 'authoritative' ? '#34231f' : '#3b2925';
    ctx.save();
    ctx.strokeStyle = browStroke;
    ctx.lineWidth = Math.max(2.2, pWidth * 0.006);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const browY = pY + pHeight * (276 / 1200) + browLift + browPress;
    const browSpan = pWidth * (48 / 900);
    ctx.beginPath();
    ctx.moveTo(pX + pWidth * (390 / 900) - browSpan / 2, browY + (expr === 'thinking' ? 1 : 0));
    ctx.quadraticCurveTo(
      pX + pWidth * (390 / 900),
      browY - (expr === 'surprised' ? 7 : expr === 'welcoming' || expr === 'encouraging' ? 3 : 1),
      pX + pWidth * (390 / 900) + browSpan / 2,
      browY + (expr === 'authoritative' ? 3 : 0),
    );
    ctx.moveTo(pX + pWidth * (510 / 900) - browSpan / 2, browY + (expr === 'authoritative' ? 3 : 0));
    ctx.quadraticCurveTo(
      pX + pWidth * (510 / 900),
      browY - (expr === 'surprised' ? 7 : expr === 'thinking' ? 2 : 1),
      pX + pWidth * (510 / 900) + browSpan / 2,
      browY + (expr === 'thinking' ? -2 : 0),
    );
    ctx.stroke();
    ctx.restore();
    const smileAmount = expressionSmileAmount(characterExpression);
    drawRigLayer('eyes', 450, 405, headAngle, characterPose.gazeX, characterPose.gazeY);
    drawRigLayer('nose', 450, 405, headAngle);
    drawRigLayer('facial-hair', 450, 405, headAngle);
    // Mouth artwork is rendered by the timed viseme painter below. Do not draw
    // the static SVG mouth underneath it or the two silhouettes will double.
    // A restrained cheek lift and soft eye-smile reinforce happy/laughing poses.
    // These overlays sit beneath the glasses and preserve the approved V1 eye silhouette.
    if (smileAmount > 0) {
      const unitX = pWidth / 900;
      const unitY = pHeight / 1200;
      ctx.save();
      ctx.globalAlpha = 0.12 * smileAmount;
      ctx.fillStyle = '#d86f72';
      for (const cheekX of [344, 556]) {
        ctx.beginPath();
        ctx.ellipse(
          pX + pWidth * (cheekX / 900),
          pY + pHeight * (326 / 1200),
          13 * unitX,
          6 * unitY,
          0,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      }
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = '#68443d';
      ctx.globalAlpha = 0.28 * smileAmount;
      ctx.lineWidth = Math.max(1.2, 2.2 * unitX);
      ctx.lineCap = 'round';
      for (const eyeX of [390, 510]) {
        const cx = pX + pWidth * (eyeX / 900);
        const cy = pY + pHeight * (294 / 1200);
        ctx.beginPath();
        ctx.moveTo(cx - 13 * unitX, cy + 1.5 * unitY);
        ctx.quadraticCurveTo(cx, cy + 5.2 * unitY, cx + 13 * unitX, cy + 1.5 * unitY);
        ctx.stroke();
      }
      ctx.restore();
    }
    // Close each eye independently, then redraw the glasses above the eyelids.
    if (characterPose.blinkLeft > 0.08 || characterPose.blinkRight > 0.08) {
      ctx.fillStyle = 'rgba(226, 183, 158, 0.98)';
      const eyeY = pY + pHeight * (294 / 1200);
      const eyeRx = pWidth * (19 / 900);
      const drawEyelid = (centerX: number, amount: number) => {
        if (amount <= 0.08) return;
        const eyeRy = pHeight * (18 / 1200) * Math.min(1, amount);
        ctx.beginPath();
        ctx.ellipse(centerX, eyeY, eyeRx, Math.max(1.2, eyeRy), 0, 0, Math.PI * 2);
        ctx.fill();
      };
      drawEyelid(pX + pWidth * (390 / 900), characterPose.blinkLeft);
      drawEyelid(pX + pWidth * (510 / 900), characterPose.blinkRight);
    }
    drawRigLayer('glasses', 450, 405, headAngle);
    // Speech visemes reshape the mouth silhouette, not just its vertical opening.
    // Coordinates stay anchored to the approved V1 mouth landmark and scale with the rig.
    {
      const mouthX = pX + pWidth * 0.5;
      const mouthY = pY + pHeight * 0.329;
      const unitX = pWidth / 900;
      const unitY = pHeight / 1200;
      const viseme = mouthPose.viseme;
      const isClosedLip = viseme === 'MBP' || mouthPose.openness <= 0.055;
      const smile = smileAmount > 0;
      const smileLift = smileAmount * 2.1 * unitY;
      const smileDepth = smileAmount * 2.8 * unitY;
      const widthFactor = viseme === 'O' || viseme === 'U' || viseme === 'WQ'
        ? 0.72 + mouthPose.width * 0.34
        : 0.72 + mouthPose.width * 0.58;
      const rx = Math.max(2.8 * unitX, 10.5 * unitX * widthFactor);
      const ry = Math.max(0.8 * unitY, mouthPose.openness * 17 * unitY);
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (isClosedLip) {
        ctx.strokeStyle = '#713a38';
        ctx.lineWidth = Math.max(1.8, 4.2 * unitX);
        ctx.beginPath();
        ctx.moveTo(mouthX - rx, mouthY - smileLift);
        ctx.quadraticCurveTo(mouthX, mouthY + (smile ? smileDepth : 0.8 * unitY), mouthX + rx, mouthY - smileLift);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#482126';
        ctx.strokeStyle = '#713a38';
        ctx.lineWidth = Math.max(1.4, 2.8 * unitX);
        ctx.beginPath();
        if (mouthPose.roundness > 0.72) {
          const roundRx = rx * (viseme === 'O' ? 0.78 : 0.64);
          ctx.ellipse(mouthX, mouthY, roundRx, Math.max(2.2 * unitY, ry), 0, 0, Math.PI * 2);
        } else {
          const topDip = viseme === 'A' ? 1.2 : 0.2;
          ctx.moveTo(mouthX - rx, mouthY - smileLift);
          ctx.quadraticCurveTo(mouthX - rx * 0.55, mouthY - ry * 0.72 - smileLift * 0.35, mouthX, mouthY - topDip * unitY);
          ctx.quadraticCurveTo(mouthX + rx * 0.55, mouthY - ry * 0.72 - smileLift * 0.35, mouthX + rx, mouthY - smileLift);
          ctx.quadraticCurveTo(mouthX + rx * 0.62, mouthY + ry, mouthX, mouthY + ry * (viseme === 'A' ? 1.08 : 0.62));
          ctx.quadraticCurveTo(mouthX - rx * 0.62, mouthY + ry, mouthX - rx, mouthY - smileLift);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // A restrained upper-teeth highlight makes E/I articulation legible.
        if ((viseme === 'E' || viseme === 'I' || viseme === 'L') && mouthPose.openness > 0.22) {
          ctx.fillStyle = 'rgba(255, 239, 224, 0.88)';
          ctx.beginPath();
          ctx.ellipse(mouthX, mouthY - ry * 0.34, rx * 0.48, Math.max(0.7, ry * 0.2), 0, Math.PI, Math.PI * 2);
          ctx.fill();
        }
        if ((viseme === 'A' || viseme === 'O') && mouthPose.openness > 0.58) {
          ctx.fillStyle = 'rgba(174, 75, 83, 0.62)';
          ctx.beginPath();
          ctx.ellipse(mouthX, mouthY + ry * 0.48, rx * 0.34, Math.max(0.7, ry * 0.2), 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
  } else if (portraitImg) {
    const scale = Math.max(pWidth / portraitImg.width, pHeight / portraitImg.height);
    const dw = portraitImg.width * scale;
    const dh = portraitImg.height * scale;
    ctx.drawImage(portraitImg, pX + (pWidth - dw) / 2, pY + (pHeight - dh) * 0.2, dw, dh);
  } else {
    ctx.fillStyle = '#dbeafe';
    ctx.fillRect(pX, pY, pWidth, pHeight);
  }

  // Kristoper Asnawi: independent vector layers with tail follow-through and head tilt.
  if (kristoperRig) {
    const companionPose = evaluateKristoperPose(timeSec, isVertical);
    const bob = companionPose.bob;
    const companionW = pWidth * 0.36;
    const companionH = companionW * (700 / 600);
    const cx = pX + pWidth * 0.70 - companionW * 0.5;
    const cy = pY + pHeight * 0.43 - companionH * 0.62 + bob;
    const headAngle = companionPose.headTilt;
    const drawLayer = (id: string, pivotX: number, pivotY: number, angle = 0) => {
      const layer = kristoperRig[id];
      if (!layer) return;
      const px = cx + (pivotX / 600) * companionW;
      const py = cy + (pivotY / 700) * companionH;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(angle);
      ctx.translate(-px, -py);
      ctx.drawImage(layer, cx, cy, companionW, companionH);
      ctx.restore();
    };
    drawLayer('tail', 405, 470, companionPose.appendageSwing);
    drawLayer('body', 300, 470);
    drawLayer('hind-paws', 300, 600);
    drawLayer('head', 300, 365, headAngle);
    drawLayer('stripes', 300, 365, headAngle);
    drawLayer('face', 300, 365, headAngle);
    drawLayer('headband', 300, 365, headAngle);
    drawLayer('beads', 300, 450);
  }

  // Expression subtle studio lighting overlay
  const exprAlpha =
    expr === 'encouraging' || expr === 'humorous'
      ? 0.07
      : expr === 'authoritative' || expr === 'thinking'
        ? 0.05
        : 0.025;
  ctx.fillStyle =
    expr === 'authoritative' || expr === 'thinking'
      ? `rgba(15, 23, 42, ${exprAlpha})`
      : expr === 'humorous'
        ? `rgba(251, 146, 60, ${exprAlpha})`
        : `rgba(56, 189, 248, ${exprAlpha})`;
  ctx.fillRect(pX, pY, pWidth, pHeight);

  const cal = project.landmarkCalibration ?? {
    eyeYRatio: 0.248,
    eyeSpreadRatio: 0.068,
    mouthYRatio: 0.356,
  };

  // Natural Blinking Simulation (aligned to calibrated portrait eye landmarks)
  const blinkInterval = 60 / Math.max(8, segment.animation.blinkRatePerMin);
  const phaseInBlink = timeSec % blinkInterval;
  const isBlinking = phaseInBlink < 0.14;
  if (isBlinking && portraitImg && !hasRig) {
    const blinkProgress = Math.sin((phaseInBlink / 0.14) * Math.PI);
    ctx.fillStyle = `rgba(218, 174, 146, ${0.82 * blinkProgress})`;
    const eyeY = pY + pHeight * cal.eyeYRatio;
    const leftEyeX = pX + pWidth * (0.5 - cal.eyeSpreadRatio);
    const rightEyeX = pX + pWidth * (0.5 + cal.eyeSpreadRatio);
    const eyeRx = isVertical ? 18 : 13;
    const eyeRy = (isVertical ? 9 : 6.5) * blinkProgress;
    ctx.beginPath();
    ctx.ellipse(leftEyeX, eyeY, eyeRx, eyeRy, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(rightEyeX, eyeY, eyeRx, eyeRy, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Audio-Energy Mouth Motion Simulation (RMS envelope, calibrated landmark)
  const exprMouthBoost = expr === 'humorous' ? 1.22 : expr === 'surprised' ? 1.25 : 1.0;
  if (mouthPose.openness > 0.055 && portraitImg && !hasRig) {
    const openH = Math.min(
      isVertical ? 13 : 8.5,
      mouthPose.openness * (isVertical ? 13.5 : 8.5) * exprMouthBoost,
    );
    const mouthCx = pX + pWidth * 0.5;
    const mouthCy = pY + pHeight * cal.mouthYRatio;
    const expressionWidth =
      expr === 'welcoming' || expr === 'encouraging' || expr === 'humorous'
        ? isVertical ? 18.5 : 12.5
        : isVertical ? 15 : 10.5;
    const visemeWidth = expressionWidth * (0.72 + mouthPose.width * 0.48);
    ctx.fillStyle = `rgba(68, 28, 28, ${Math.min(0.78, 0.28 + mouthPose.openness * 0.5)})`;
    ctx.beginPath();
    ctx.ellipse(mouthCx, mouthCy, visemeWidth, Math.max(1.5, openH), 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // Presenter border & official Master Blueprint lower-third nameplate
  drawRoundedRect(ctx, pX, pY, pWidth, pHeight, isVertical ? 26 : 20);
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.9)';
  ctx.lineWidth = isVertical ? 3 : 2.5;
  ctx.stroke();

  const tagH = isVertical ? 54 : 38;
  drawRoundedRect(ctx, pX + 12, pY + pHeight - (tagH + 12), pWidth - 24, tagH, 10);
  ctx.fillStyle = 'rgba(15, 27, 46, 0.88)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = `700 ${isVertical ? 17 : 12.5}px "Plus Jakarta Sans", sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(OFFICIAL_PERSONA.lowerThird, pX + pWidth / 2, pY + pHeight - (isVertical ? 32 : 26));
  ctx.textAlign = 'left';

  ctx.restore();

  // 4. Educational LILE Slide Card (Vertical 9:16 stacked below presenter OR 16:9 side-by-side)
  const shouldRenderCard =
    segment.animation.showSlideCard &&
    (isVertical || segment.animation.presenterPosition === 'left');

  if (shouldRenderCard) {
    const cardX = isVertical ? 64 + slideOffsetX * 0.6 : 486 + slideOffsetX;
    const cardY = isVertical ? 948 : 122;
    const cardW = isVertical ? width - 128 : 736;
    const cardH = isVertical ? 520 : 442;
    const cardRadius = isVertical ? 24 : 18;
    const headerH = isVertical ? 88 : 74;

    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, cardRadius);
    ctx.fillStyle = 'rgba(248, 251, 255, 0.95)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.95)';
    ctx.lineWidth = isVertical ? 3 : 2;
    ctx.stroke();

    // Header band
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

    // Bullet points with progressive highlight + LILE animated arrow marker
    const bullets = segment.slideBullets.slice(0, 4);
    const activeBulletIdx =
      bullets.length > 0 ? Math.min(bullets.length - 1, Math.floor((timeSec / durationSec) * bullets.length)) : 0;

    bullets.forEach((bullet, idx) => {
      const stepY = isVertical ? 84 : 68;
      const by = cardY + (isVertical ? 148 : 124) + idx * stepY;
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

    // Card footer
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
    const boxY = height - (isVertical ? 120 : 46) - boxH;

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

  // Asep Sekelekton: independent tuxedo, skull, jaw, limbs and deterministic comic motion.
  if (asepRig) {
    const asepPose = evaluateAsepPose(timeSec, isVertical, mouthEnergy);
    const bob = asepPose.bob;
    const asepW = isVertical ? 164 : 132;
    const asepH = asepW * (900 / 600);
    const ax = width - asepW - (isVertical ? 46 : 34);
    const ay = height - asepH - (isVertical ? 58 : 28) + bob;
    const headAngle = asepPose.headTilt;
    const armSwing = asepPose.appendageSwing;
    const drawLayer = (id: string, pivotX: number, pivotY: number, angle = 0) => {
      const layer = asepRig[id];
      if (!layer) return;
      const px = ax + (pivotX / 600) * asepW;
      const py = ay + (pivotY / 900) * asepH;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(angle);
      ctx.translate(-px, -py);
      ctx.drawImage(layer, ax, ay, asepW, asepH);
      ctx.restore();
    };
    drawLayer('legs', 300, 650, Math.sin(timeSec * 2.2) * 0.025);
    drawLayer('arms', 300, 360, armSwing);
    drawLayer('ribcage', 300, 500);
    drawLayer('tuxedo', 300, 500);
    drawLayer('skull', 300, 190, headAngle);
    drawLayer('jaw', 300, 300, asepPose.jawOpen);
    drawLayer('bowtie', 300, 370, headAngle * 0.25);
  }

  // 6. Optional Broadcast Safe Area Overlay (90% Action / Title Safe)
  if (showSafeArea) {
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
    ctx.setLineDash([8, 6]);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(width * 0.05, height * 0.05, width * 0.9, height * 0.9);
    ctx.setLineDash([]);
  }

  ctx.restore();
}

export const StudioCanvasStage = React.forwardRef<StudioCanvasHandle, StudioCanvasStageProps>(
  ({ project, activeSegmentId, t, onActivePreviewSegmentChange }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const audioCtxRef = useRef<AudioContext | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const sourceNodeRef = useRef<MediaElementAudioSourceNode | null>(null);
    const rafRef = useRef<number | null>(null);

    const [isPlaying, setIsPlaying] = useState(false);
    const [playMode, setPlayMode] = useState<'segment' | 'full'>('segment');
    const [currentTime, setCurrentTime] = useState(0);
    const [showSafeArea, setShowSafeArea] = useState(false);
    const [loadedImages, setLoadedImages] = useState<{
      portrait: HTMLImageElement | null;
      rig: PakGuruRigImages | null;
      props: HTMLImageElement | null;
      kristoperRig: CharacterLayerImages | null;
      asepRig: CharacterLayerImages | null;
      aquila: HTMLImageElement | null;
      backdrops: Record<string, HTMLImageElement>;
    }>({ portrait: null, rig: null, props: null, kristoperRig: null, asepRig: null, aquila: null, backdrops: {} });

    const isVertical = (project.aspectRatio ?? '16:9') === '9:16';
    const canvasW = isVertical ? 1080 : 1280;
    const canvasH = isVertical ? 1920 : 720;

    const activeSegment = project.segments[activeSegmentId];
    const activeDuration = getEffectiveDuration(activeSegment);

    // Preload official assets whenever portrait/project updates
    useEffect(() => {
      let cancelled = false;
      (async () => {
        try {
          const [portrait, rig, props, kristoperRig, asepRig, aquila, sky, navy, frost, science, history, library] = await Promise.all([
            loadImage(project.referencePortraitUrl).catch(() => null),
            loadPakGuruAidanRig().catch(() => null),
            loadImage('/assets/presentation/props/education-props-sprite.svg').catch(() => null),
            loadKristoperRig().catch(() => null),
            loadAsepRig().catch(() => null),
            loadImage(OFFICIAL_ASSETS.aquilaLogo).catch(() => null),
            loadImage(OFFICIAL_ASSETS.backdrops.sky_studio).catch(() => null),
            loadImage(OFFICIAL_ASSETS.backdrops.navy_academic).catch(() => null),
            loadImage(OFFICIAL_ASSETS.backdrops.frost_classroom).catch(() => null),
            loadImage(OFFICIAL_ASSETS.backdrops.science_lab).catch(() => null),
            loadImage(OFFICIAL_ASSETS.backdrops.history_gallery).catch(() => null),
            loadImage(OFFICIAL_ASSETS.backdrops.library_knowledge).catch(() => null),
          ]);
          if (cancelled) return;
          const backdrops: Record<string, HTMLImageElement> = {};
          if (sky) backdrops.sky_studio = sky;
          if (navy) backdrops.navy_academic = navy;
          if (frost) backdrops.frost_classroom = frost;
          if (science) backdrops.science_lab = science;
          if (history) backdrops.history_gallery = history;
          if (library) backdrops.library_knowledge = library;
          setLoadedImages({ portrait, rig, props, kristoperRig, asepRig, aquila, backdrops });
        } catch {
          // Safe fallback handled in canvas renderer
        }
      })();
      return () => {
        cancelled = true;
      };
    }, [project.referencePortraitUrl]);

    const drawStaticOrTime = (seg: VideoSegment, timeSec: number, liveEnergy?: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      renderStudioFrame({
        ctx,
        width: canvasW,
        height: canvasH,
        project,
        segment: seg,
        timeSec,
        durationSec: getEffectiveDuration(seg),
        backdropImg: loadedImages.backdrops[seg.animation.backdrop] ?? null,
        portraitImg: loadedImages.portrait,
        rigLayers: loadedImages.rig,
        propSpriteImg: loadedImages.props,
        kristoperRig: loadedImages.kristoperRig,
        asepRig: loadedImages.asepRig,
        aquilaImg: loadedImages.aquila,
        liveEnergy,
        showSafeArea,
      });
    };

    // Redraw whenever parameters change while paused
    useEffect(() => {
      if (!isPlaying) {
        drawStaticOrTime(activeSegment, currentTime);
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [project, activeSegmentId, currentTime, loadedImages, showSafeArea, isPlaying, canvasW, canvasH]);

    const stopPlayback = () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.onended = null;
        audioRef.current.onerror = null;
      }
      setIsPlaying(false);
    };

    // Stop playback cleanly if project changes or component unmounts
    useEffect(() => {
      return () => stopPlayback();
    }, [project.id]);

    const startSegmentPlayback = (segId: SegmentId, mode: 'segment' | 'full', chainNext?: () => void) => {
      stopPlayback();
      const seg = project.segments[segId];
      const dur = getEffectiveDuration(seg);
      setPlayMode(mode);
      onActivePreviewSegmentChange?.(segId);

      const audio = audioRef.current;
      let startPerf = performance.now();
      let audioEnded = false;
      let audioStarted = false;

      if (audio && seg.audioUrl) {
        audio.pause();
        audio.src = seg.audioUrl;
        audio.currentTime = 0;
        audio.load();

        try {
          if (!audioCtxRef.current) {
            audioCtxRef.current = new AudioContext();
          }
          if (audioCtxRef.current.state === 'suspended') {
            audioCtxRef.current.resume().catch(() => {});
          }
          if (!sourceNodeRef.current) {
            sourceNodeRef.current = audioCtxRef.current.createMediaElementSource(audio);
            analyserRef.current = audioCtxRef.current.createAnalyser();
            analyserRef.current.fftSize = 256;
            sourceNodeRef.current.connect(analyserRef.current);
            analyserRef.current.connect(audioCtxRef.current.destination);
          }
        } catch {
          // Fallback to energyEnvelope if Web Audio node already bound
        }

        const beginPlay = () => {
          audio.play().then(() => {
            audioStarted = true;
            startPerf = performance.now();
          }).catch(() => {});
        };

        if (audio.readyState >= 2) {
          beginPlay();
        } else {
          const onCanPlay = () => {
            audio.removeEventListener('canplay', onCanPlay);
            beginPlay();
          };
          audio.addEventListener('canplay', onCanPlay);
        }

        audio.onended = () => {
          audioEnded = true;
          const actualPlayed = seg.actualAudioDurationSec ?? audio.duration ?? dur;
          // If visual duration intentionally extends past speech, keep rendering outro cleanly
          if (actualPlayed >= dur - 0.15) {
            if (chainNext) {
              chainNext();
            } else {
              setIsPlaying(false);
              setCurrentTime(0);
            }
          }
        };
      } else {
        startPerf = performance.now();
      }

      setIsPlaying(true);
      const dataArray = new Uint8Array(128);

      const tick = () => {
        let elapsed = 0;
        if (audio && seg.audioUrl && !audio.paused && !audioEnded) {
          elapsed = audio.currentTime;
        } else if (audioEnded) {
          const baseAudioDur = seg.actualAudioDurationSec ?? (Number.isFinite(audio?.duration) ? audio!.duration : dur);
          elapsed = baseAudioDur + Math.max(0, (performance.now() - startPerf) / 1000 - baseAudioDur);
        } else if (!audioStarted && seg.audioUrl) {
          elapsed = 0;
        } else {
          elapsed = (performance.now() - startPerf) / 1000;
        }

        let liveEnergy: number | undefined;
        if (analyserRef.current && audio && seg.audioUrl && !audio.paused && !audioEnded) {
          analyserRef.current.getByteTimeDomainData(dataArray);
          let sum = 0;
          for (let i = 0; i < dataArray.length; i++) {
            const v = (dataArray[i] - 128) / 128;
            sum += v * v;
          }
          liveEnergy = Math.min(1, Math.sqrt(sum / dataArray.length) * 3.8);
        }

        if ((!seg.audioUrl || audioEnded) && elapsed >= dur) {
          if (chainNext) {
            chainNext();
            return;
          }
          setIsPlaying(false);
          setCurrentTime(0);
          return;
        }

        setCurrentTime(Math.min(elapsed, dur));
        drawStaticOrTime(seg, Math.min(elapsed, dur), liveEnergy);
        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    };

    const playSingleSegment = (segId: SegmentId) => {
      startSegmentPlayback(segId, 'segment');
    };

    const playFullSequence = () => {
      startSegmentPlayback('opening', 'full', () => {
        startSegmentPlayback('main', 'full', () => {
          startSegmentPlayback('closing', 'full');
        });
      });
    };

    useImperativeHandle(ref, () => ({
      playSingleSegment,
      playFullSequence,
      stopPlayback,
      exportSegmentFrames: async (segmentId: SegmentId, onProgress: (pct: number) => void) => {
        if (typeof document !== 'undefined' && document.fonts?.ready) {
          await document.fonts.ready;
        }
        // Never label a still-portrait fallback as an animated canvas export.
        // The preview may render a safe portrait fallback while assets load, but
        // production frame export must have the independently animated character rig.
        if (!loadedImages.rig) {
          throw new Error(
            'Rig animasi Pak Guru Aidan belum siap atau gagal dimuat. Tunggu hingga karakter tampil lengkap di preview, lalu coba render kembali.',
          );
        }
        const seg = project.segments[segmentId];
        const dur = getEffectiveDuration(seg);
        const fps = 24;
        const totalFrames = Math.max(24, Math.ceil(dur * fps));
        const offscreen = document.createElement('canvas');
        offscreen.width = canvasW;
        offscreen.height = canvasH;
        const ctx = offscreen.getContext('2d');
        if (!ctx) throw new Error('Unable to create offscreen canvas for frame export.');

        const batchId = `b${Date.now()}`;
        const chunkSize = 24;
        let batch: { index: number; dataUrl: string }[] = [];

        for (let f = 0; f < totalFrames; f++) {
          const tSec = f / fps;
          renderStudioFrame({
            ctx,
            width: canvasW,
            height: canvasH,
            project,
            segment: seg,
            timeSec: tSec,
            durationSec: dur,
            backdropImg: loadedImages.backdrops[seg.animation.backdrop] ?? null,
            portraitImg: loadedImages.portrait,
            rigLayers: loadedImages.rig,
            propSpriteImg: loadedImages.props,
            kristoperRig: loadedImages.kristoperRig,
            asepRig: loadedImages.asepRig,
            aquilaImg: loadedImages.aquila,
            showSafeArea: false,
          });
          batch.push({
            index: f,
            dataUrl: offscreen.toDataURL('image/jpeg', 0.86),
          });

          if (f % 8 === 0) {
            await new Promise<void>((resolve) => setTimeout(resolve, 0));
          }

          if (batch.length >= chunkSize || f === totalFrames - 1) {
            const resp = await fetch(`/api/projects/${project.id}/segments/${segmentId}/frames`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                batchId,
                reset: f < chunkSize,
                frames: batch,
              }),
            });
            if (!resp.ok) {
              const errData = await resp.json().catch(() => ({}));
              throw new Error(errData.error || 'Failed to upload rendered video frames.');
            }
            batch = [];
            onProgress(Math.round(((f + 1) / totalFrames) * 70));
          }
        }
        return { batchId, fps };
      },
    }));

    return (
      <div className="rounded-xl border border-[#d6e6f5] dark:border-[#1f3659] bg-white dark:bg-[#0d1b31] overflow-hidden">
        <div className="w-full bg-[#081121] flex items-center justify-center">
          <div
            className={
              isVertical
                ? 'relative aspect-[9/16] h-[520px] max-w-full bg-[#081121]'
                : 'relative aspect-video w-full bg-[#081121]'
            }
          >
            <canvas
              ref={canvasRef}
              width={canvasW}
              height={canvasH}
              className="w-full h-full object-contain block"
            />
            <audio ref={audioRef} className="hidden" />
          </div>
        </div>

        {/* Clean transport & scrub bar */}
        <div className="px-4 py-3 border-t border-[#d6e6f5] dark:border-[#1f3659] flex flex-wrap items-center justify-between gap-3 bg-[#f5f9fe] dark:bg-[#0b172a]">
          <div className="flex items-center gap-2">
            {isPlaying ? (
              <button
                type="button"
                onClick={stopPlayback}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold bg-sky-600 text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0"
              >
                <Pause className="w-3.5 h-3.5" />
                {t.pausePreviewBtn}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => playSingleSegment(activeSegmentId)}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold bg-sky-600 text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0"
                >
                  <Play className="w-3.5 h-3.5" />
                  {t.previewSegmentBtn}
                </button>
                <button
                  type="button"
                  onClick={playFullSequence}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium border border-[#c2daf0] dark:border-[#264168] bg-white dark:bg-[#142642] text-slate-800 dark:text-slate-100 hover:bg-sky-50 dark:hover:bg-[#1b3254] transition-colors whitespace-nowrap shrink-0"
                >
                  <Play className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                  {t.previewFullBtn}
                </button>
              </>
            )}
          </div>

          <div className="flex items-center gap-4 flex-1 min-w-[200px] max-w-md">
            <input
              type="range"
              min={0}
              max={activeDuration}
              step={0.05}
              value={Math.min(currentTime, activeDuration)}
              onChange={(e) => {
                stopPlayback();
                setCurrentTime(Number(e.target.value));
              }}
              aria-label="Preview scrubber"
              className="w-full accent-sky-600 cursor-pointer"
            />
            <span className="font-mono-num text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
              {currentTime.toFixed(1)}s / {activeDuration.toFixed(1)}s
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowSafeArea((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
              showSafeArea
                ? 'border-sky-500 bg-sky-50 dark:bg-sky-900/40 text-sky-700 dark:text-sky-300'
                : 'border-[#d6e6f5] dark:border-[#1f3659] text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-[#142642]'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            {t.safeAreaToggleLabel}
          </button>
        </div>

        {/* Honest disclosure note */}
        <div className="px-4 py-2 border-t border-[#d6e6f5] dark:border-[#1f3659] text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between gap-2">
          <span>{t.lipSyncDisclosure}</span>
          <span className="font-mono-num whitespace-nowrap">
            {playMode === 'full' ? 'Opening + Materi Utama + Closing' : t.segmentNames[activeSegmentId]}
          </span>
        </div>
      </div>
    );
  },
);
StudioCanvasStage.displayName = 'StudioCanvasStage';
