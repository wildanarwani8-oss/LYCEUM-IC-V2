import { PresenterExpression } from '../../types/studio';
import { TrioPose, TrioReaction } from '../../types/trio';
import { EstimatedMouthState } from './lipSyncViseme';

export interface KristoperRenderParams {
  ctx: CanvasRenderingContext2D;
  centerX: number;
  baseY: number; // shoulder perch Y when perched, or stage floor Y when on stage
  scale: number;
  timeSec: number;
  pose: TrioPose;
  expression: PresenterExpression;
  gestureIntensity: number;
  blinkRatePerMin: number;
  mouthState: EstimatedMouthState;
  isActiveSpeaker: boolean;
  reaction?: TrioReaction;
  perchedOnShoulder: boolean;
}

/**
 * Renders Kristoper Asnawi ("Si Oren") as a bold-outlined 2D vector tiger cub:
 * - Orange coat with bold black tiger stripes, cream belly, cream cheeks & muzzle
 * - Baduy-inspired dark-blue headband (iket) with knotted ear ribbons & beaded gold necklace
 * - Independent tail swing, ear twitches, blinking eyes, multi-state speech mouth & playful jumps
 */
export function drawKristoperAsnawi2D(params: KristoperRenderParams): void {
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
    perchedOnShoulder,
  } = params;

  const g = Math.max(0.25, Math.min(1.25, gestureIntensity));
  const speakBoost = isActiveSpeaker ? 1.22 : 0.72;
  const jumpArc =
    pose === 'jumping' || reaction === 'cheering'
      ? Math.abs(Math.sin(timeSec * 5.2)) * (perchedOnShoulder ? 12 : 24) * g
      : 0;
  const idleBounce = Math.sin(timeSec * 3.2) * 3.2 * g * speakBoost;
  const bodyY = baseY - (idleBounce + jumpArc) * scale;

  ctx.save();
  ctx.translate(centerX, bodyY);
  ctx.scale(scale, scale);

  const outline = '#111827';
  const furOrange = '#f97316';
  const furHighlight = '#fb923c';
  const cream = '#fef3c7';
  const baduyBlue = '#1d4ed8';
  const baduyNavy = '#0f172a';
  const gold = '#f59e0b';

  if (!perchedOnShoulder) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 42, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // --- LAYER 1: SWINGING STRIPED TIGER TAIL ---
  ctx.save();
  const tailSwing = Math.sin(timeSec * 4.4) * (0.28 * g * speakBoost);
  ctx.translate(-22, perchedOnShoulder ? -18 : -44);
  ctx.rotate(tailSwing);
  ctx.strokeStyle = outline;
  ctx.lineWidth = 15;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-32, -8, -46, -42, -26, -62);
  ctx.stroke();

  ctx.strokeStyle = furOrange;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-32, -8, -46, -42, -26, -62);
  ctx.stroke();

  // Tail tiger stripes
  ctx.strokeStyle = outline;
  ctx.lineWidth = 3.5;
  [
    [-16, -6, -12, -14],
    [-31, -22, -23, -27],
    [-34, -44, -25, -45],
  ].forEach(([x1, y1, x2, y2]) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  });
  ctx.restore();

  // --- LAYER 2: TORSO, BADUY OUTFIT & CREAM BELLY ---
  const torsoTopY = perchedOnShoulder ? -72 : -118;
  const torsoBottomY = perchedOnShoulder ? -4 : -38;

  if (!perchedOnShoulder) {
    // Legs standing/walking/jumping
    const legSwing = pose === 'walking' ? Math.sin(timeSec * 7.5) * 9 : 0;
    const drawCubLeg = (lx: number, lift: number) => {
      ctx.save();
      ctx.translate(lx, -42);
      ctx.fillStyle = baduyNavy;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.roundRect(-12, 0, 24, 24, 6);
      ctx.fill();
      ctx.stroke();
      // Tiger paw foot
      ctx.fillStyle = furOrange;
      ctx.beginPath();
      ctx.ellipse(0, 32 + lift * 0.4, 14, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Leg tiger stripes
      ctx.fillStyle = outline;
      ctx.fillRect(-10, 26 + lift * 0.4, 6, 2.5);
      ctx.fillRect(4, 26 + lift * 0.4, 6, 2.5);
      ctx.fillStyle = cream;
      ctx.beginPath();
      ctx.ellipse(2, 34 + lift * 0.4, 7, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    drawCubLeg(-17, legSwing);
    drawCubLeg(17, -legSwing);
  }

  // Torso tunic (Baduy navy/blue motif)
  ctx.fillStyle = baduyNavy;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-30, torsoTopY, 60, torsoBottomY - torsoTopY, 18);
  ctx.fill();
  ctx.stroke();

  // Blue Baduy batik sash border
  ctx.fillStyle = baduyBlue;
  ctx.beginPath();
  ctx.roundRect(-29, torsoBottomY - 18, 58, 13, 5);
  ctx.fill();
  ctx.stroke();

  // Cream chest peek
  ctx.fillStyle = cream;
  ctx.beginPath();
  ctx.moveTo(-12, torsoTopY + 2);
  ctx.lineTo(12, torsoTopY + 2);
  ctx.lineTo(0, torsoTopY + 26);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Beaded necklace & gold Baduy medallion
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, torsoTopY + 10, 15, 0.2, Math.PI - 0.2);
  ctx.stroke();
  ctx.fillStyle = gold;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, torsoTopY + 26, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // --- LAYER 3: PAWS / ARMS (PERCHED OR PLAYFUL) ---
  const armWave = Math.sin(timeSec * 5.2) * 8 * g * speakBoost;
  const drawPawArm = (sx: number, sy: number, ex: number, ey: number, pawAngle: number) => {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 17;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    ctx.strokeStyle = furOrange;
    ctx.lineWidth = 11.5;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.stroke();

    // Tiger stripes along forearm
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.6;
    const mx = (sx + ex) * 0.5;
    const my = (sy + ey) * 0.5;
    const nx = -(ey - sy) / Math.max(1, Math.hypot(ex - sx, ey - sy));
    const ny = (ex - sx) / Math.max(1, Math.hypot(ex - sx, ey - sy));
    ctx.beginPath();
    ctx.moveTo(mx - nx * 4, my - ny * 4);
    ctx.lineTo(mx + nx * 4, my + ny * 4);
    ctx.stroke();

    // Cute cream paw with tiny claw outlines
    ctx.translate(ex, ey);
    ctx.rotate(pawAngle);
    ctx.fillStyle = cream;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };

  if (perchedOnShoulder) {
    // Perched gripping Aidan's shoulder cleanly with playful raised right paw
    drawPawArm(-25, torsoTopY + 18, -32, torsoBottomY - 2, 0.2);
    drawPawArm(
      26,
      torsoTopY + 18,
      38,
      pose === 'jumping' || isActiveSpeaker ? torsoTopY - 6 + armWave * 0.6 : torsoBottomY - 4,
      -0.3,
    );
  } else {
    drawPawArm(-26, torsoTopY + 18, -42, torsoTopY + 42 - armWave * 0.5, 0.3);
    drawPawArm(
      26,
      torsoTopY + 18,
      44,
      pose === 'pointing' || pose === 'jumping' || isActiveSpeaker
        ? torsoTopY - 4 + armWave * 0.7
        : torsoTopY + 38,
      -0.35,
    );
  }

  // --- LAYER 4: HEAD, TWITCHING EARS, BADUY IKET, EYES & SPEECH MOUTH ---
  const nodShiftY = reaction === 'nodding' ? Math.sin(timeSec * 5.8) * 3.5 : 0;
  const headCenterY = torsoTopY - 34 + nodShiftY;
  const headTilt =
    (expression === 'thinking' || reaction === 'thinking'
      ? 0.09
      : expression === 'humorous' || reaction === 'amused'
        ? -0.07
        : 0) +
    Math.sin(timeSec * 2.1) * 0.05 * g * speakBoost;

  ctx.save();
  ctx.translate(0, headCenterY);
  ctx.rotate(headTilt);

  // Ears with subtle twitch
  const earTwitch = Math.sin(timeSec * 6.5) * 0.07;
  const drawEar = (side: -1 | 1) => {
    ctx.save();
    ctx.translate(side * 33, -34);
    ctx.rotate(side * 0.38 + earTwitch * side);
    ctx.fillStyle = furOrange;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = cream;
    ctx.beginPath();
    ctx.ellipse(0, 2, 7.5, 8.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  drawEar(-1);
  drawEar(1);

  // Tiger cub head shape (wide cute cheeks)
  const headGrad = ctx.createRadialGradient(-8, -12, 8, 0, 0, 50);
  headGrad.addColorStop(0, furHighlight);
  headGrad.addColorStop(1, furOrange);
  ctx.fillStyle = headGrad;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.ellipse(0, 2, 44, 38, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cream cheeks & muzzle
  ctx.fillStyle = cream;
  ctx.beginPath();
  ctx.ellipse(-22, 13, 18, 14, 0, 0, Math.PI * 2);
  ctx.ellipse(22, 13, 18, 14, 0, 0, Math.PI * 2);
  ctx.ellipse(0, 17, 17, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Forehead & cheek bold black tiger stripes
  ctx.fillStyle = outline;
  const stripes = [
    [-4, -34, 4, -34, 0, -18],
    [-14, -31, -8, -33, -9, -20],
    [14, -31, 8, -33, 9, -20],
    [-42, 4, -40, -2, -29, 2],
    [-41, 13, -42, 7, -30, 10],
    [42, 4, 40, -2, 29, 2],
    [41, 13, 42, 7, 30, 10],
  ];
  stripes.forEach(([x1, y1, x2, y2, x3, y3]) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.closePath();
    ctx.fill();
  });

  // Baduy-inspired blue patterned headband (iket) + knot ribbons
  ctx.fillStyle = baduyBlue;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(0, -26, 40, 12, 0, Math.PI * 0.96, Math.PI * 2.04);
  ctx.quadraticCurveTo(0, -16, -40, -24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Gold batik accent dots on iket
  ctx.fillStyle = gold;
  [-20, -10, 0, 10, 20].forEach((dx) => {
    ctx.beginPath();
    ctx.arc(dx, -26 + Math.abs(dx) * 0.1, 2.2, 0, Math.PI * 2);
    ctx.fill();
  });

  // Cute top knot
  ctx.fillStyle = baduyBlue;
  ctx.beginPath();
  ctx.ellipse(-6, -41, 10, 6, -0.35, 0, Math.PI * 2);
  ctx.ellipse(7, -41, 10, 6, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Eyes (blinking + mischievous grin eyes when laughing)
  const blinkInterval = 60 / Math.max(8, blinkRatePerMin);
  const isBlinking = timeSec % blinkInterval < 0.13;
  const isHappySquint = expression === 'humorous' && mouthState.openness > 0.45;

  [-15, 15].forEach((ex, idx) => {
    if (isBlinking || isHappySquint) {
      ctx.strokeStyle = outline;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(ex, -1, 7, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(ex, -2, 8.5, 9.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Big amber/dark cub iris
      ctx.fillStyle = '#451a03';
      ctx.beginPath();
      ctx.arc(ex + (idx === 0 ? 1 : -1), -1, 5.5, 0, Math.PI * 2);
      ctx.fill();
      // Catchlight sparkle
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex + 2.5, -3.5, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // Pink triangular tiger nose
  ctx.fillStyle = '#fb7185';
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-6, 7);
  ctx.lineTo(6, 7);
  ctx.lineTo(0, 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Whiskers
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.6;
  [-1, 1].forEach((side) => {
    ctx.beginPath();
    ctx.moveTo(side * 19, 11);
    ctx.lineTo(side * 36, 8);
    ctx.moveTo(side * 19, 15);
    ctx.lineTo(side * 35, 17);
    ctx.stroke();
  });

  // Multi-state mouth
  const mouthY = 18;
  if (!mouthState.isSpeaking && mouthState.shape === 'closed') {
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(-4, mouthY, 4, 0.1, Math.PI - 0.1);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(4, mouthY, 4, 0.1, Math.PI - 0.1);
    ctx.stroke();
  } else {
    const mh = Math.max(4, mouthState.openness * 12);
    const mw = 10 * mouthState.widthFactor;
    ctx.fillStyle = '#991b1b';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, mouthY + 3, mw, mh, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Cute pink tongue
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.ellipse(0, mouthY + 3 + mh * 0.35, mw * 0.55, mh * 0.4, 0, 0, Math.PI);
    ctx.fill();
  }

  ctx.restore(); // head
  ctx.restore(); // root
}
