import { PresenterExpression } from '../../types/studio';
import { TrioPose, TrioReaction } from '../../types/trio';
import { EstimatedMouthState } from './lipSyncViseme';
import type { CharacterLayerImages } from '../trioCharacterSvgRig';
import { drawAsepArticulationRig, type AsepRigRotations } from './drawAsepArticulationRig';

export interface AsepRenderParams {
  ctx: CanvasRenderingContext2D;
  centerX: number;
  baseY: number;
  scale: number;
  timeSec: number;
  pose: TrioPose;
  expression: PresenterExpression;
  gestureIntensity: number;
  blinkRatePerMin: number;
  mouthState: EstimatedMouthState;
  isActiveSpeaker: boolean;
  reaction?: TrioReaction;
  useSunglasses?: boolean;
  perchedOnShoulder?: boolean;
}

function drawSkeletonHand(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  mode: 'open' | 'point' | 'comedy',
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.2;

  // Carpal palm bone
  ctx.beginPath();
  ctx.roundRect(-8, -8, 16, 15, 5);
  ctx.fill();
  ctx.stroke();

  if (mode === 'point') {
    ctx.beginPath();
    ctx.roundRect(-2.5, -24, 5, 17, 2.5);
    ctx.fill();
    ctx.stroke();
  } else {
    // 3 articulated bone fingers
    [-5, 0, 5].forEach((fx, idx) => {
      const fh = idx === 1 ? 15 : 12;
      ctx.beginPath();
      ctx.roundRect(fx - 2, -8 - fh, 4, fh, 2);
      ctx.fill();
      ctx.stroke();
    });
  }
  ctx.restore();
}

/**
 * Renders Asep Sekelekton as a layered 2D Vector Skeleton Rig:
 * - Black formal tuxedo, crisp white shirt, black bowtie (NO Baduy outfit)
 * - Articulated upper skull + independently moving mandible jaw synchronized with voice/laughing
 * - Expressive eye sockets + optional comedy sunglasses, skeletal hands, walk & comedy motion
 */
export function drawAsepSekelekton2D(params: AsepRenderParams): void {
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
    useSunglasses,
    perchedOnShoulder,
  } = params;

  const g = Math.max(0.25, Math.min(1.25, gestureIntensity));
  const speakBoost = isActiveSpeaker ? 1.22 : 0.72;
  const laughShake =
    pose === 'laughing' || expression === 'humorous' || reaction === 'amused'
      ? Math.sin(timeSec * 13.5) * 2.5 * g
      : 0;
  const walkPhase = pose === 'walking' && !perchedOnShoulder ? Math.sin(timeSec * 7.6) : 0;
  const walkBob = pose === 'walking' && !perchedOnShoulder ? Math.abs(Math.cos(timeSec * 7.6)) * 6 * scale : 0;
  const cheerBounce = reaction === 'cheering' || pose === 'jumping' ? Math.abs(Math.sin(timeSec * 5.2)) * 9 * g : 0;
  const idleBob = Math.sin(timeSec * 2.5 + 1.1) * 3.8 * g * speakBoost - cheerBounce;

  ctx.save();
  ctx.translate(centerX + laughShake * scale, baseY + idleBob * scale - walkBob);
  ctx.scale(scale, scale);

  const outline = '#0f172a';
  const tuxBlack = '#141821';
  const tuxHighlight = '#252d3d';
  const boneWhite = '#f8fafc';
  const boneShadow = '#e2e8f0';

  if (!perchedOnShoulder) {
    // Stage shadow
    ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 52, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // --- LAYER 1: LEGS & SHOES ---
    const drawLeg = (lx: number, swing: number) => {
      ctx.save();
      ctx.translate(lx, -142);
      ctx.rotate(swing * 0.28);
      ctx.fillStyle = tuxBlack;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.roundRect(-13, 0, 26, 126, 6);
      ctx.fill();
      ctx.stroke();

      // Dress shoes
      ctx.fillStyle = '#090d14';
      ctx.beginPath();
      ctx.ellipse(2, 134, 18, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };
    drawLeg(-18, walkPhase);
    drawLeg(18, -walkPhase);
  } else {
    // Seated miniature dangling tuxedo legs gripping Pak Guru Aidan's shoulder
    ctx.save();
    ctx.translate(0, 136);
    [-16, 16].forEach((lx) => {
      ctx.fillStyle = tuxBlack;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(lx - 10, -142, 20, 32, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#090d14';
      ctx.beginPath();
      ctx.ellipse(lx + 2, -108, 12, 6.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    ctx.restore();
  }

  if (perchedOnShoulder) {
    ctx.translate(0, 136);
  }

  // --- LAYER 2: TUXEDO TORSO, WHITE SHIRT & BLACK BOWTIE (NO BADUY CLOTHES) ---
  const tuxGrad = ctx.createLinearGradient(-46, -264, 46, -138);
  tuxGrad.addColorStop(0, tuxHighlight);
  tuxGrad.addColorStop(1, tuxBlack);
  ctx.fillStyle = tuxGrad;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-45, -260);
  ctx.quadraticCurveTo(-48, -200, -40, -138);
  ctx.lineTo(40, -138);
  ctx.quadraticCurveTo(48, -200, 45, -260);
  ctx.quadraticCurveTo(0, -274, -45, -260);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // White tuxedo shirt front
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(-18, -264);
  ctx.lineTo(18, -264);
  ctx.lineTo(12, -168);
  ctx.lineTo(-12, -168);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Black satin lapels
  ctx.fillStyle = '#2d3748';
  ctx.beginPath();
  ctx.moveTo(-18, -264);
  ctx.lineTo(-34, -242);
  ctx.lineTo(-12, -182);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(18, -264);
  ctx.lineTo(34, -242);
  ctx.lineTo(12, -182);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Pocket square accent (sky/red crisp detail)
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.moveTo(18, -218);
  ctx.lineTo(31, -225);
  ctx.lineTo(28, -214);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Black bowtie
  ctx.fillStyle = '#090d16';
  ctx.beginPath();
  ctx.moveTo(0, -254);
  ctx.lineTo(-14, -261);
  ctx.lineTo(-14, -247);
  ctx.closePath();
  ctx.moveTo(0, -254);
  ctx.lineTo(14, -261);
  ctx.lineTo(14, -247);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -254, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // --- LAYER 3: TUXEDO ARMS & SKELETAL HANDS ---
  const gestOsc = Math.sin(timeSec * 3.8 + 0.6) * 10 * g * speakBoost;
  const drawTuxArm = (
    sx: number,
    sy: number,
    ex: number,
    ey: number,
    wx: number,
    wy: number,
    handMode: 'open' | 'point' | 'comedy',
    handAngle: number,
  ) => {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 23;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.lineTo(wx, wy);
    ctx.stroke();

    ctx.strokeStyle = tuxHighlight;
    ctx.lineWidth = 17.5;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.lineTo(wx, wy);
    ctx.stroke();

    // White cuff
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(wx, wy, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const ux = (wx - ex) / Math.max(1, Math.hypot(wx - ex, wy - ey));
    const uy = (wy - ey) / Math.max(1, Math.hypot(wx - ex, wy - ey));
    drawSkeletonHand(ctx, wx + ux * 10, wy + uy * 10, handAngle, handMode);
    ctx.restore();
  };

  if (pose === 'comedy' || pose === 'laughing') {
    // Expressive comedy shrug / jazz gesture
    drawTuxArm(-42, -250, -68, -222, -78, -258 + gestOsc * 0.7, 'comedy', -0.45);
    drawTuxArm(42, -250, 68, -222, 78, -258 - gestOsc * 0.7, 'comedy', 0.45);
  } else if (pose === 'pointing') {
    drawTuxArm(-42, -250, -64, -226, -86, -264 + gestOsc * 0.5, 'point', -0.55);
    drawTuxArm(42, -250, 56, -206, 48, -168, 'open', 0.15);
  } else if (pose === 'thinking') {
    drawTuxArm(-42, -250, -56, -206, -42, -168, 'open', 0);
    drawTuxArm(42, -250, 54, -214, 12, -264, 'comedy', -0.4);
  } else if (pose === 'surprised') {
    drawTuxArm(-42, -250, -64, -242, -38, -286, 'open', 0.25);
    drawTuxArm(42, -250, 64, -242, 38, -286, 'open', -0.25);
  } else {
    drawTuxArm(-42, -250, -56 + walkPhase * 10, -206, -54 + walkPhase * 16, -166, 'open', 0.1);
    drawTuxArm(42, -250, 56 - walkPhase * 10, -206, 54 - walkPhase * 16, -166, 'open', -0.1);
  }

  // --- LAYER 4: NECK VERTEBRAE & ARTICULATED SKULL + JAW ---
  ctx.fillStyle = boneWhite;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-10, -286, 20, 24, 6);
  ctx.fill();
  ctx.stroke();

  const headTilt =
    (expression === 'thinking' ? -0.07 : expression === 'humorous' ? 0.05 : 0) +
    Math.sin(timeSec * 1.9 + 0.5) * 0.045 * g * speakBoost;

  ctx.save();
  ctx.translate(0, -326);
  ctx.rotate(headTilt);

  // Articulated lower mandible (jaw) drops independently with voice / laugh / surprise
  const jawDropPx = mouthState.jawDrop * 13 + (expression === 'surprised' ? 4 : 0);
  ctx.save();
  ctx.translate(0, jawDropPx);
  ctx.rotate(mouthState.isSpeaking ? Math.sin(timeSec * 12) * 0.04 : 0);
  ctx.fillStyle = boneShadow;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-24, 14, 48, 28, 12);
  ctx.fill();
  ctx.stroke();
  // Dark mouth interior behind teeth
  ctx.fillStyle = '#090d16';
  ctx.beginPath();
  ctx.roundRect(-19, 12, 38, 16, 6);
  ctx.fill();
  // Lower teeth row
  ctx.fillStyle = boneWhite;
  [-12, -4, 4, 12].forEach((tx) => {
    ctx.beginPath();
    ctx.roundRect(tx - 3.5, 19, 7, 7, 2);
    ctx.fill();
    ctx.stroke();
  });
  ctx.restore();

  // Cranium + cheekbones
  const skullGrad = ctx.createRadialGradient(-10, -16, 8, 0, -4, 52);
  skullGrad.addColorStop(0, boneWhite);
  skullGrad.addColorStop(1, boneShadow);
  ctx.fillStyle = skullGrad;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(0, -10, 42, Math.PI * 0.85, Math.PI * 2.15);
  ctx.quadraticCurveTo(36, 18, 22, 22);
  ctx.lineTo(-22, 22);
  ctx.quadraticCurveTo(-36, 18, -42, -10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Upper teeth row
  ctx.fillStyle = boneWhite;
  ctx.lineWidth = 2;
  [-13, -4.5, 4.5, 13].forEach((tx) => {
    ctx.beginPath();
    ctx.roundRect(tx - 3.5, 14, 7, 9, 2);
    ctx.fill();
    ctx.stroke();
  });

  // Triangular skull nasal cavity
  ctx.fillStyle = '#090d16';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-5.5, 9);
  ctx.lineTo(5.5, 9);
  ctx.closePath();
  ctx.fill();

  // Eye sockets / Sunglasses / Expressive Cartoon Squints
  const blinkInterval = 60 / Math.max(8, blinkRatePerMin);
  const isBlinking = timeSec % blinkInterval < 0.12;
  const isLaughingEyes = pose === 'laughing' || (expression === 'humorous' && mouthState.openness > 0.52);

  if (useSunglasses) {
    // Cool black sunglasses from Master Character Sheet
    ctx.fillStyle = '#090d16';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-34, -22, 30, 21, 7);
    ctx.roundRect(4, -22, 30, 21, 7);
    ctx.fill();
    ctx.stroke();
    // Nose bridge
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-4, -14);
    ctx.lineTo(4, -14);
    ctx.stroke();
    // Specular shine
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-28, -17);
    ctx.lineTo(-20, -7);
    ctx.moveTo(10, -17);
    ctx.lineTo(18, -7);
    ctx.stroke();
  } else {
    [-16, 16].forEach((ex) => {
      if (isBlinking || isLaughingEyes) {
        ctx.strokeStyle = '#090d16';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.arc(ex, -10, 9, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#090d16';
        ctx.beginPath();
        ctx.ellipse(ex, -11, 11.5, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        // Lively white cartoon pupil pinpoints so Asep looks alive & comedic!
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex + 2, -13, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    });
  }

  ctx.restore(); // head
  ctx.restore(); // root
}


// Isolated bridge for the expanded 38-group SVG rig. Existing callers of
// drawAsepSekelekton2D remain unchanged until the new artwork passes visual QC.

export function drawAsepSekelektonSvgRig(
  ctx: CanvasRenderingContext2D,
  layers: CharacterLayerImages,
  rotations: AsepRigRotations = {},
): void {
  drawAsepArticulationRig(ctx, layers, rotations);
}
