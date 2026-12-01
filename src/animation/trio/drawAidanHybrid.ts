import { LandmarkCalibration, PresenterExpression } from '../../types/studio';
import { TrioPose, TrioReaction } from '../../types/trio';
import { EstimatedMouthState } from './lipSyncViseme';

export interface AidanRenderParams {
  ctx: CanvasRenderingContext2D;
  centerX: number;
  baseY: number; // ground feet Y coordinate (or stage baseline)
  scale: number; // height reference ~420px at scale=1
  timeSec: number;
  pose: TrioPose;
  expression: PresenterExpression;
  gestureIntensity: number;
  blinkRatePerMin: number;
  mouthState: EstimatedMouthState;
  isActiveSpeaker: boolean;
  reaction?: TrioReaction;
  portraitImg: HTMLImageElement | null;
  landmarkCal: LandmarkCalibration;
}

export interface AidanAnchors {
  shoulderRightX: number;
  shoulderRightY: number;
  shoulderLeftX: number;
  shoulderLeftY: number;
  headCenterX: number;
  headCenterY: number;
}

function drawSuitWatch(ctx: CanvasRenderingContext2D, wx: number, wy: number, angle: number) {
  ctx.save();
  ctx.translate(wx, wy);
  ctx.rotate(angle);
  // Leather/metal strap
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#090d16';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-12, -5, 24, 10, 3);
  ctx.fill();
  ctx.stroke();
  // Silver/navy dial
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(2.5, -2);
  ctx.moveTo(0, 0);
  ctx.lineTo(-1, 2.5);
  ctx.stroke();
  ctx.restore();
}

function drawHand(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  style: 'open' | 'point' | 'fist' | 'thumb' | 'chin',
  flipX = 1,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flipX, 1);
  ctx.rotate(angle);

  ctx.fillStyle = '#ecc09f';
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 2.4;

  if (style === 'point') {
    // Palm + pointing index finger
    ctx.beginPath();
    ctx.roundRect(-9, -10, 18, 19, 6);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-3, -27, 7, 19, 3.5);
    ctx.fill();
    ctx.stroke();
    // Thumb
    ctx.beginPath();
    ctx.roundRect(7, -6, 8, 6, 3);
    ctx.fill();
    ctx.stroke();
  } else if (style === 'thumb') {
    ctx.beginPath();
    ctx.roundRect(-10, -8, 20, 18, 6);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-5, -24, 8, 17, 4);
    ctx.fill();
    ctx.stroke();
  } else if (style === 'open') {
    ctx.beginPath();
    ctx.roundRect(-10, -14, 21, 22, 8);
    ctx.fill();
    ctx.stroke();
    // Fingers hint
    ctx.beginPath();
    ctx.moveTo(-4, -13);
    ctx.lineTo(-4, -4);
    ctx.moveTo(2, -14);
    ctx.lineTo(2, -4);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.roundRect(-9, -9, 18, 17, 6);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Renders Pak Guru Aidan as a Hybrid 2D Rig:
 * - Preserves official facial identity via portrait photo anchor + calibrated blink & mouth overlay
 * - Renders bold-outlined 2D cartoon vector suit, waistcoat, open white collar, wristwatch on left wrist,
 *   and articulated arms/legs matching Lembar Karakter Pak Guru Aidan.
 */
export function drawPakGuruAidanHybrid(params: AidanRenderParams): AidanAnchors {
  const {
    ctx,
    centerX,
    baseY,
    scale,
    timeSec,
    pose,
    expression,
    gestureIntensity,
    blinkRatePerMin,
    mouthState,
    isActiveSpeaker,
    reaction,
    portraitImg,
    landmarkCal,
  } = params;

  const g = Math.max(0.2, Math.min(1.2, gestureIntensity));
  const speakingBoost = isActiveSpeaker ? 1.15 : 0.65;
  const laughBounce =
    expression === 'humorous' || pose === 'laughing'
      ? Math.abs(Math.sin(timeSec * 8.4)) * 5 * g
      : 0;
  const nodOffset =
    reaction === 'nodding' ? Math.sin(timeSec * 5.4) * 3.5 : 0;
  const breathY = (Math.sin(timeSec * 2.2) * 3.5 * g - laughBounce) * scale;
  const walkPhase = pose === 'walking' ? Math.sin(timeSec * 7.2) : 0;
  const walkBob = pose === 'walking' ? Math.abs(Math.cos(timeSec * 7.2)) * 5 * scale : 0;

  const swayX = Math.sin(timeSec * 1.1) * 3 * g * speakingBoost * scale;
  const rootX = centerX + swayX;
  const rootY = baseY + breathY - walkBob;

  ctx.save();
  ctx.translate(rootX, rootY);
  ctx.scale(scale, scale);

  // Subtle floor shadow
  ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
  ctx.beginPath();
  ctx.ellipse(0, 4, 62, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  const outlineColor = '#0f172a';
  const suitDark = '#181c26';
  const suitMid = '#242b38';
  const vestColor = '#11151d';

  // --- LAYER 1: LEGS & DRESS SHOES ---
  const drawLeg = (hipX: number, swing: number) => {
    ctx.save();
    ctx.translate(hipX, -152);
    ctx.rotate(swing * 0.22);
    // Black trousers
    ctx.fillStyle = suitDark;
    ctx.strokeStyle = outlineColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-17, 0);
    ctx.lineTo(17, 0);
    ctx.lineTo(14, 134);
    ctx.lineTo(-14, 134);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Shoe
    ctx.fillStyle = '#090d14';
    ctx.beginPath();
    ctx.ellipse(3, 142, 21, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Shoe sheen
    ctx.fillStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.beginPath();
    ctx.ellipse(7, 139, 9, 2.5, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawLeg(-22, walkPhase);
  drawLeg(22, -walkPhase);

  // --- LAYER 2: TORSO (BLACK SUIT JACKET, WAISTCOAT, OPEN WHITE COLLAR) ---
  ctx.save();
  // Jacket body silhouette
  const torsoGrad = ctx.createLinearGradient(-56, -280, 56, -145);
  torsoGrad.addColorStop(0, suitMid);
  torsoGrad.addColorStop(1, suitDark);
  ctx.fillStyle = torsoGrad;
  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = 3.2;

  ctx.beginPath();
  ctx.moveTo(-54, -276);
  ctx.quadraticCurveTo(-60, -210, -49, -146);
  ctx.lineTo(49, -146);
  ctx.quadraticCurveTo(60, -210, 54, -276);
  ctx.quadraticCurveTo(0, -292, -54, -276);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner black waistcoat V-cut & white dress shirt (open collar)
  ctx.fillStyle = vestColor;
  ctx.beginPath();
  ctx.moveTo(-25, -280);
  ctx.lineTo(25, -280);
  ctx.lineTo(20, -155);
  ctx.lineTo(-20, -155);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Open collar white shirt V
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(-22, -283);
  ctx.lineTo(22, -283);
  ctx.lineTo(0, -225);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Crisp shirt collar wings
  ctx.beginPath();
  ctx.moveTo(-22, -283);
  ctx.lineTo(-6, -258);
  ctx.lineTo(-14, -248);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(22, -283);
  ctx.lineTo(6, -258);
  ctx.lineTo(14, -248);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Suit lapels
  ctx.fillStyle = '#2b3445';
  ctx.beginPath();
  ctx.moveTo(-26, -281);
  ctx.lineTo(-42, -256);
  ctx.lineTo(-18, -206);
  ctx.lineTo(-14, -240);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(26, -281);
  ctx.lineTo(42, -256);
  ctx.lineTo(18, -206);
  ctx.lineTo(14, -240);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Waistcoat buttons
  ctx.fillStyle = '#334155';
  [-208, -187, -166].forEach((by) => {
    ctx.beginPath();
    ctx.arc(0, by, 3, 0, Math.PI * 2);
    ctx.fill();
  });

  // Belt buckle hint
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-36, -152, 72, 9);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(-6, -152, 12, 9);
  ctx.restore();

  // --- LAYER 3: ARMS & WRISTWATCH ON LEFT WRIST ---
  const drawArm = (
    shoulderX: number,
    shoulderY: number,
    elbowX: number,
    elbowY: number,
    wristX: number,
    wristY: number,
    withWatch: boolean,
    handStyle: 'open' | 'point' | 'fist' | 'thumb' | 'chin',
    handAngle: number,
    flipHand = 1,
  ) => {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // Bold black outline sleeve
    ctx.strokeStyle = outlineColor;
    ctx.lineWidth = 28;
    ctx.beginPath();
    ctx.moveTo(shoulderX, shoulderY);
    ctx.lineTo(elbowX, elbowY);
    ctx.lineTo(wristX, wristY);
    ctx.stroke();

    // Dark suit sleeve fill
    ctx.strokeStyle = suitMid;
    ctx.lineWidth = 21.5;
    ctx.beginPath();
    ctx.moveTo(shoulderX, shoulderY);
    ctx.lineTo(elbowX, elbowY);
    ctx.lineTo(wristX, wristY);
    ctx.stroke();

    // White shirt cuff peek
    const dx = wristX - elbowX;
    const dy = wristY - elbowY;
    const len = Math.max(1, Math.hypot(dx, dy));
    const ux = dx / len;
    const uy = dy / len;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = outlineColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(wristX, wristY, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (withWatch) {
      drawSuitWatch(ctx, wristX - ux * 6, wristY - uy * 6, Math.atan2(uy, ux) + Math.PI / 2);
    }

    drawHand(ctx, wristX + ux * 11, wristY + uy * 11, handAngle, handStyle, flipHand);
    ctx.restore();
  };

  const gestOsc = Math.sin(timeSec * 3.1) * 7 * g * speakingBoost;

  // Viewer's RIGHT arm is Aidan's LEFT arm (wears official wristwatch!)
  // Viewer's LEFT arm is Aidan's RIGHT arm (gestures/points/holds book)
  if (pose === 'crossed_arms') {
    // Classic confident crossed arms + watch visible on left forearm
    drawArm(-50, -264, -56, -214, 14, -206, false, 'fist', 0.2, 1);
    drawArm(50, -264, 56, -214, -16, -214, true, 'open', -0.2, -1);
  } else if (pose === 'pointing') {
    drawArm(-50, -264, -64, -220, -48, -172, false, 'open', 0.2, 1);
    drawArm(50, -264, 72, -238, 92, -266 + gestOsc * 0.7, true, 'point', -0.45, 1);
  } else if (pose === 'teaching' || pose === 'reading') {
    // Left arm holds open book; right arm gestures open palm
    drawArm(-50, -264, -76, -226, -86, -258 + gestOsc, false, 'open', -0.35, -1);
    drawArm(50, -264, 62, -214, 30, -206, true, 'open', -0.2, 1);
    // Draw blue textbook
    ctx.save();
    ctx.translate(16, -212);
    ctx.rotate(-0.15);
    ctx.fillStyle = '#0284c7';
    ctx.strokeStyle = outlineColor;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(-24, -18, 48, 34, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-19, -14, 38, 8);
    ctx.restore();
  } else if (pose === 'thinking') {
    drawArm(-50, -264, -60, -212, -32, -190, false, 'fist', 0.2, 1);
    drawArm(50, -264, 60, -218, 12, -278, true, 'chin', -0.4, 1);
  } else if (pose === 'surprised' || pose === 'laughing') {
    drawArm(-50, -264, -78, -232, -88, -268 - gestOsc, false, 'open', -0.4, -1);
    drawArm(50, -264, 78, -232, 88, -268 + gestOsc, true, 'open', 0.4, 1);
  } else {
    // Idle / Walking / Comedy
    drawArm(-50, -264, -64 + walkPhase * 10, -215, -62 + walkPhase * 16, -168, false, 'open', 0.1, 1);
    drawArm(50, -264, 64 - walkPhase * 10, -215, 62 - walkPhase * 16, -168, true, 'thumb', -0.1, 1);
  }

  // --- LAYER 4: NECK & PHOTO-ANCHORED OFFICIAL HEAD ---
  // Neck
  ctx.fillStyle = '#e5b694';
  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(-14, -304, 28, 28, 8);
  ctx.fill();
  ctx.stroke();

  const headTilt =
    (expression === 'thinking' ? 0.04 : expression === 'humorous' ? -0.025 : 0) +
    Math.sin(timeSec * 1.4) * 0.024 * g * speakingBoost;
  const headY = -346 + nodOffset;

  ctx.save();
  ctx.translate(0, headY);
  ctx.rotate(headTilt);

  const headRx = 46;
  const headRy = 55;

  // Crisp 2D cartoon vector outline halo framing Pak Guru Aidan's official portrait face
  ctx.fillStyle = '#e5b694';
  ctx.strokeStyle = outlineColor;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.ellipse(0, 0, headRx, headRy, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, headRx - 1.5, headRy - 1.5, 0, 0, Math.PI * 2);
  ctx.clip();

  const isSquare = portraitImg
    ? Math.abs(portraitImg.width - portraitImg.height) < portraitImg.width * 0.15
    : true;
  const drawW = isSquare ? 280 : 240;
  const drawH = isSquare ? 280 : 320;
  const drawY = isSquare ? -68.5 : -74;

  if (portraitImg) {
    // Frame official headshot cleanly inside head oval (hair ~-53 to chin ~+51)
    ctx.drawImage(portraitImg, -drawW / 2, drawY, drawW, drawH);
  } else {
    // Fallback vector face only if photo not loaded yet
    ctx.fillStyle = '#ecc09f';
    ctx.fillRect(-headRx, -headRy, headRx * 2, headRy * 2);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-headRx, -headRy, headRx * 2, 34);
  }

  // Calibrated blinking eyelids aligned directly to portrait eye landmarks
  const blinkInterval = 60 / Math.max(8, blinkRatePerMin);
  const phaseInBlink = timeSec % blinkInterval;
  if (phaseInBlink < 0.14 && portraitImg) {
    const bp = Math.sin((phaseInBlink / 0.14) * Math.PI);
    const eyeOffsetY = drawY + drawH * landmarkCal.eyeYRatio;
    const eyeHalfSpan = drawW * landmarkCal.eyeSpreadRatio * 0.752;
    ctx.fillStyle = `rgba(218, 174, 146, ${0.86 * bp})`;
    ctx.beginPath();
    ctx.ellipse(-eyeHalfSpan, eyeOffsetY, 9.5, 4.5 * bp, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(eyeHalfSpan, eyeOffsetY, 9.5, 4.5 * bp, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Multi-state mouth articulation overlay aligned directly to calibrated mouth landmark
  if (mouthState.openness > 0.05 && portraitImg) {
    const mouthOffsetY = drawY + drawH * landmarkCal.mouthYRatio;
    const mh = Math.max(2, mouthState.openness * 7);
    const mw = 9.5 * mouthState.widthFactor;

    ctx.fillStyle = 'rgba(68, 22, 22, 0.78)';
    ctx.beginPath();
    if (mouthState.shape === 'round' || mouthState.shape === 'surprised') {
      ctx.ellipse(0, mouthOffsetY, mw * 0.65, mh * 1.15, 0, 0, Math.PI * 2);
    } else if (mouthState.shape === 'smile') {
      ctx.ellipse(0, mouthOffsetY, mw * 1.15, mh * 0.85, 0, 0, Math.PI * 2);
    } else {
      ctx.ellipse(0, mouthOffsetY, mw, mh, 0, 0, Math.PI * 2);
    }
    ctx.fill();

    // Subtle upper teeth highlight on wide/smile speech frames
    if (mouthState.openness > 0.28 && (mouthState.shape === 'wide' || mouthState.shape === 'smile')) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fillRect(-mw * 0.55, mouthOffsetY - mh * 0.6, mw * 1.1, Math.max(1.5, mh * 0.32));
    }
  }

  ctx.restore(); // end head oval clip
  ctx.restore(); // end head rotation

  ctx.restore(); // end character root transform

  return {
    shoulderRightX: rootX - 54 * scale,
    shoulderRightY: rootY - 274 * scale,
    shoulderLeftX: rootX + 54 * scale,
    shoulderLeftY: rootY - 274 * scale,
    headCenterX: rootX,
    headCenterY: rootY + headY * scale,
  };
}
