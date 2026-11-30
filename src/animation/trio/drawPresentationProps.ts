import { PresentationPropItem, PresentationPropZone } from '../../types/trio';

export interface PropStageContext {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  timeSec: number;
  showCard: boolean;
  isVertical: boolean;
  aidanX: number;
  aidanHeadY: number;
}

export interface PropBounds {
  x: number;
  y: number;
  scale: number;
}

export function resolvePresentationPropBounds(
  zone: PresentationPropZone,
  ctxInfo: Pick<PropStageContext, 'width' | 'height' | 'showCard' | 'isVertical' | 'aidanX' | 'aidanHeadY'>,
): PropBounds {
  const { width, showCard, isVertical, aidanX, aidanHeadY } = ctxInfo;

  if (isVertical) {
    switch (zone) {
      case 'stage_upper_left':
        return { x: 185, y: 268, scale: 1.05 };
      case 'stage_upper_right':
        return { x: width - 195, y: 268, scale: 1.05 };
      case 'near_presenter':
        return { x: Math.min(width - 175, Math.max(210, aidanX + 245)), y: Math.max(230, aidanHeadY - 35), scale: 0.98 };
      case 'slide_corner':
        return { x: showCard ? width - 185 : width - 220, y: showCard ? 920 : 1140, scale: 0.96 };
      case 'center_callout':
        return { x: width * 0.5, y: 235, scale: 1.1 };
    }
  }

  // 16:9 Landscape (1280x720): stay cleanly above characters/shoulders or inside non-colliding zones
  switch (zone) {
    case 'stage_upper_left':
      return { x: 155, y: 174, scale: 0.88 };
    case 'stage_upper_right':
      return { x: showCard ? 1140 : 1090, y: showCard ? 100 : 185, scale: 0.88 };
    case 'near_presenter':
      return { x: Math.min(showCard ? 415 : 880, Math.max(220, aidanX + 125)), y: 175, scale: 0.84 };
    case 'slide_corner':
      return { x: showCard ? 1135 : 970, y: showCard ? 535 : 430, scale: 0.88 };
    case 'center_callout':
      return { x: showCard ? 415 : 640, y: 138, scale: 0.9 };
  }
}

function drawWhiteboardProp(ctx: CanvasRenderingContext2D, caption: string) {
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-84, -52, 168, 102, 10);
  ctx.fill();
  ctx.stroke();

  // Blue top frame bar
  ctx.fillStyle = '#0284c7';
  ctx.beginPath();
  ctx.roundRect(-84, -52, 168, 22, [10, 10, 0, 0]);
  ctx.fill();
  ctx.stroke();

  // Marker tray
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(-52, 46, 104, 8);
  ctx.strokeRect(-52, 46, 104, 8);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(-34, 42, 18, 4);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(-8, 42, 18, 4);

  // Caption & schematic chart lines
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 11px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(caption.slice(0, 22), 0, -37);
  ctx.textAlign = 'left';

  ctx.strokeStyle = '#0ea5e9';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-66, -12);
  ctx.lineTo(14, -12);
  ctx.moveTo(-66, 6);
  ctx.lineTo(-4, 6);
  ctx.moveTo(-66, 24);
  ctx.lineTo(26, 24);
  ctx.stroke();

  // Mini rising bar graph on whiteboard right side
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(34, 14, 10, 16);
  ctx.fillStyle = '#10b981';
  ctx.fillRect(48, 2, 10, 28);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(62, -10, 10, 40);
}

function drawBookProp(ctx: CanvasRenderingContext2D, caption: string, t: number) {
  const flutter = Math.sin(t * 3.5) * 2.5;
  // Back navy cover
  ctx.fillStyle = '#1e3a8a';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-64, -36, 128, 76, 8);
  ctx.fill();
  ctx.stroke();

  // Left cream page
  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.moveTo(-56, -30);
  ctx.quadraticCurveTo(-28, -36 - flutter, -2, -28);
  ctx.lineTo(-2, 34);
  ctx.quadraticCurveTo(-28, 28, -56, 34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Right cream page
  ctx.fillStyle = '#fffbeb';
  ctx.beginPath();
  ctx.moveTo(2, -28);
  ctx.quadraticCurveTo(28, -36 + flutter, 56, -30);
  ctx.lineTo(56, 34);
  ctx.quadraticCurveTo(28, 28, 2, 34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Text lines
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 1.8;
  [-16, -6, 4, 14].forEach((ly) => {
    ctx.beginPath();
    ctx.moveTo(-46, ly);
    ctx.lineTo(-10, ly);
    ctx.moveTo(10, ly);
    ctx.lineTo(46, ly);
    ctx.stroke();
  });

  // Red bookmark ribbon
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.moveTo(14, 30);
  ctx.lineTo(24, 30);
  ctx.lineTo(24, 52);
  ctx.lineTo(19, 46);
  ctx.lineTo(14, 52);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (caption) {
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-56, -56, 112, 18, 6);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(caption.slice(0, 20), 0, -44);
    ctx.textAlign = 'left';
  }
}

function drawIdeaLampProp(ctx: CanvasRenderingContext2D, caption: string, t: number) {
  const pulse = 0.85 + Math.sin(t * 5.2) * 0.15;
  // Warm glow halo
  const glow = ctx.createRadialGradient(0, -10, 6, 0, -10, 56 * pulse);
  glow.addColorStop(0, 'rgba(250, 204, 21, 0.72)');
  glow.addColorStop(1, 'rgba(250, 204, 21, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, -10, 56 * pulse, 0, Math.PI * 2);
  ctx.fill();

  // Animated idea rays
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const ang = -Math.PI + (i / 6) * Math.PI;
    const r1 = 36;
    const r2 = 46 + Math.sin(t * 6 + i) * 4;
    ctx.beginPath();
    ctx.moveTo(Math.cos(ang) * r1, -10 + Math.sin(ang) * r1);
    ctx.lineTo(Math.cos(ang) * r2, -10 + Math.sin(ang) * r2);
    ctx.stroke();
  }

  // Bulb glass
  const bulbGrad = ctx.createRadialGradient(-6, -18, 4, 0, -10, 30);
  bulbGrad.addColorStop(0, '#fef9c3');
  bulbGrad.addColorStop(1, '#facc15');
  ctx.fillStyle = bulbGrad;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -12, 26, Math.PI * 0.78, Math.PI * 2.22);
  ctx.quadraticCurveTo(14, 12, 12, 20);
  ctx.lineTo(-12, 20);
  ctx.quadraticCurveTo(-14, 12, -20, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Filament
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-6, 12);
  ctx.lineTo(-6, -4);
  ctx.lineTo(0, -10);
  ctx.lineTo(6, -4);
  ctx.lineTo(6, 12);
  ctx.stroke();

  // Metal screw base
  ctx.fillStyle = '#94a3b8';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-12, 20, 24, 16, 4);
  ctx.fill();
  ctx.stroke();

  if (caption) {
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(-58, 40, 116, 19, 6);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(caption.slice(0, 20), 0, 53);
    ctx.textAlign = 'left';
  }
}

function drawAtomProp(ctx: CanvasRenderingContext2D, caption: string, t: number) {
  const rx = 46;
  const ry = 17;
  const angles = [0, Math.PI / 3, (Math.PI * 2) / 3];

  angles.forEach((ang, idx) => {
    ctx.save();
    ctx.rotate(ang);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = idx === 0 ? '#38bdf8' : idx === 1 ? '#f59e0b' : '#34d399';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Orbiting electron strictly locked to timeline timeSec
    const theta = t * (2.6 + idx * 0.45) + idx * 2.1;
    const ex = Math.cos(theta) * rx;
    const ey = Math.sin(theta) * ry;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ex, ey, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });

  // Nucleus cluster
  const nucGrad = ctx.createRadialGradient(-3, -3, 2, 0, 0, 13);
  nucGrad.addColorStop(0, '#7dd3fc');
  nucGrad.addColorStop(1, '#0284c7');
  ctx.fillStyle = nucGrad;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (caption) {
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(-58, 46, 116, 18, 6);
    ctx.fill();
    ctx.fillStyle = '#7dd3fc';
    ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(caption.slice(0, 20), 0, 58);
    ctx.textAlign = 'left';
  }
}

function drawMagnifyingGlassProp(ctx: CanvasRenderingContext2D, caption: string, t: number) {
  const sweepAngle = Math.sin(t * 2.4) * 0.14 - 0.35;
  ctx.save();
  ctx.rotate(sweepAngle);

  // Handle
  ctx.fillStyle = '#92400e';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-7, 24, 14, 42, 6);
  ctx.fill();
  ctx.stroke();

  // Rim
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.arc(0, -4, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Glass lens
  const glassGrad = ctx.createRadialGradient(-8, -12, 4, 0, -4, 27);
  glassGrad.addColorStop(0, '#ffffff');
  glassGrad.addColorStop(1, '#bae6fd');
  ctx.fillStyle = glassGrad;
  ctx.beginPath();
  ctx.arc(0, -4, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Specular highlight arc
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, -4, 17, Math.PI * 1.15, Math.PI * 1.55);
  ctx.stroke();
  ctx.restore();

  if (caption) {
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(-56, 56, 112, 18, 6);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(caption.slice(0, 20), 0, 68);
    ctx.textAlign = 'left';
  }
}

function drawTimelineProp(ctx: CanvasRenderingContext2D, caption: string, progress: number) {
  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
  ctx.strokeStyle = '#7dd3fc';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-92, -36, 184, 72, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fde68a';
  ctx.font = '700 10.5px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(caption.slice(0, 26), 0, -17);

  // Axis track
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-68, 8);
  ctx.lineTo(68, 8);
  ctx.stroke();

  // Active progress bar
  const fillW = Math.max(0, Math.min(1, progress)) * 136;
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-68, 8);
  ctx.lineTo(-68 + fillW, 8);
  ctx.stroke();

  // 3 Milestones
  const activeStep = progress < 0.34 ? 0 : progress < 0.68 ? 1 : 2;
  [-62, 0, 62].forEach((nx, idx) => {
    const lit = idx <= activeStep;
    ctx.fillStyle = lit ? '#f59e0b' : '#1e293b';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(nx, 8, idx === activeStep ? 8 : 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 9px "DM Sans", sans-serif';
    ctx.fillText(`0${idx + 1}`, nx, 27);
  });
  ctx.textAlign = 'left';
}

function drawSpeechBubbleProp(ctx: CanvasRenderingContext2D, caption: string) {
  const txt = (caption || 'Bisa teu? Bissalah!').trim();
  const lines = txt.length > 20 ? [txt.slice(0, 20), txt.slice(20, 40)] : [txt];
  const bw = 172;
  const bh = lines.length > 1 ? 68 : 54;

  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 16);
  ctx.fill();
  ctx.stroke();

  // Tail pointing toward presenter
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(-26, bh / 2 - 2);
  ctx.lineTo(-42, bh / 2 + 16);
  ctx.lineTo(-8, bh / 2 - 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cover tail seam
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-27, bh / 2 - 4, 21, 5);

  ctx.fillStyle = '#0f172a';
  ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  lines.forEach((line, idx) => {
    ctx.fillText(line, 0, (lines.length === 1 ? 4 : -4) + idx * 16);
  });
  ctx.textAlign = 'left';
}

function drawMapProp(ctx: CanvasRenderingContext2D, caption: string, t: number) {
  // Unrolled parchment map
  ctx.fillStyle = '#fef3c7';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-78, -46, 156, 92, 8);
  ctx.fill();
  ctx.stroke();

  // Map ocean tint
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(-68, -36, 136, 72);

  // Stylized landmass silhouettes
  ctx.fillStyle = '#86efac';
  ctx.strokeStyle = '#15803d';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(-28, -4, 24, 14, -0.25, 0, Math.PI * 2);
  ctx.ellipse(26, 6, 26, 16, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Dashed route arc
  ctx.setLineDash([4, 4]);
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-30, -4);
  ctx.quadraticCurveTo(0, -28, 28, 4);
  ctx.stroke();
  ctx.setLineDash([]);

  // Animated bouncing red map pin
  const pinBounce = Math.abs(Math.sin(t * 3.6)) * 4;
  ctx.fillStyle = '#ef4444';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(28, -6 - pinBounce, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (caption) {
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(-58, 38, 116, 18, 6);
    ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.font = '700 10px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(caption.slice(0, 20), 0, 50);
    ctx.textAlign = 'left';
  }
}

/**
 * Draws timeline-activated 2D cartoon vector presentation props without colliding with
 * the Trio characters, Slide Card, or Broadcast Safe subtitles.
 */
export function drawPresentationProps(
  props: PresentationPropItem[] | undefined,
  stage: PropStageContext,
): void {
  if (!props || props.length === 0) return;
  const { ctx, timeSec } = stage;

  for (const prop of props) {
    if (!prop.enabled) continue;
    if (timeSec < prop.startSec || timeSec > prop.endSec) continue;

    const span = Math.max(0.5, prop.endSec - prop.startSec);
    const localT = timeSec - prop.startSec;
    const progress = localT / span;
    const enterAlpha = Math.min(1, localT / 0.32);
    const exitAlpha = Math.min(1, (prop.endSec - timeSec) / 0.25);
    const alpha = Math.max(0, Math.min(1, Math.min(enterAlpha, exitAlpha)));
    const popEase = 1 - Math.pow(1 - Math.min(1, localT / 0.35), 3);

    const bounds = resolvePresentationPropBounds(prop.zone, stage);
    const floatY =
      prop.animationStyle === 'float'
        ? Math.sin(timeSec * 2.4) * 5
        : prop.animationStyle === 'pulse'
          ? Math.sin(timeSec * 3.8) * 2
          : 0;
    const animScale =
      prop.animationStyle === 'pop'
        ? 0.78 + 0.22 * popEase
        : prop.animationStyle === 'pulse'
          ? 1 + Math.sin(timeSec * 4.2) * 0.035
          : 1;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(bounds.x, bounds.y + floatY);
    const s = bounds.scale * prop.scale * animScale;
    ctx.scale(s, s);

    // Subtle soft backing pill shadow behind floating prop so it stays legible over any backdrop
    ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
    ctx.beginPath();
    ctx.ellipse(0, 44, 52, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    const caption = prop.caption ?? prop.label;
    switch (prop.type) {
      case 'whiteboard':
        drawWhiteboardProp(ctx, caption);
        break;
      case 'book':
        drawBookProp(ctx, caption, timeSec);
        break;
      case 'idea_lamp':
        drawIdeaLampProp(ctx, caption, timeSec);
        break;
      case 'atom':
        drawAtomProp(ctx, caption, timeSec);
        break;
      case 'magnifying_glass':
        drawMagnifyingGlassProp(ctx, caption, timeSec);
        break;
      case 'timeline':
        drawTimelineProp(ctx, caption, progress);
        break;
      case 'speech_bubble':
        drawSpeechBubbleProp(ctx, caption);
        break;
      case 'map':
        drawMapProp(ctx, caption, timeSec);
        break;
    }

    ctx.restore();
  }
}
