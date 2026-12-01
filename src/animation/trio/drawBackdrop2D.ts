import { BackdropPreset } from '../../types/studio';

export interface BackdropRenderParams {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  backdrop: BackdropPreset;
  timeSec: number;
  fallbackImg?: HTMLImageElement | null;
}

function drawRounded(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

/**
 * Renders the three official LYCEUM | IX 2D vector presentation backdrops:
 * - Science Lab (`science_lab`)
 * - History Gallery (`history_gallery`)
 * - Knowledge Library (`knowledge_library`)
 * Legacy raster backdrops (`sky_studio`, `navy_academic`, `frost_classroom`) remain supported seamlessly.
 */
export function drawBackdrop2D(params: BackdropRenderParams): void {
  const { ctx, width, height, backdrop, timeSec, fallbackImg } = params;
  const isVertical = height > width;

  if (
    (backdrop === 'sky_studio' || backdrop === 'navy_academic' || backdrop === 'frost_classroom') &&
    fallbackImg
  ) {
    const scale = Math.max(width / fallbackImg.width, height / fallbackImg.height);
    const dw = fallbackImg.width * scale;
    const dh = fallbackImg.height * scale;
    ctx.drawImage(fallbackImg, (width - dw) / 2, (height - dh) / 2, dw, dh);
    ctx.fillStyle = 'rgba(11, 24, 46, 0.2)';
    ctx.fillRect(0, 0, width, height);
    return;
  }

  if (backdrop === 'history_gallery' || backdrop === 'sky_studio') {
    // --- HISTORY GALLERY ---
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, '#1e293b');
    bgGrad.addColorStop(0.55, '#2b3952');
    bgGrad.addColorStop(1, '#1a2234');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Warm gallery ceiling spotlight cones
    const spotXs = isVertical ? [width * 0.28, width * 0.72] : [width * 0.22, width * 0.5, width * 0.8];
    spotXs.forEach((sx) => {
      const cone = ctx.createRadialGradient(sx, 30, 10, sx, height * 0.48, isVertical ? 480 : 420);
      cone.addColorStop(0, 'rgba(253, 230, 138, 0.19)');
      cone.addColorStop(0.5, 'rgba(253, 230, 138, 0.06)');
      cone.addColorStop(1, 'rgba(253, 230, 138, 0)');
      ctx.fillStyle = cone;
      ctx.fillRect(0, 0, width, height);
    });

    // Architectural wainscot & dado rail
    const wallLineY = isVertical ? height * 0.45 : height * 0.74;
    ctx.fillStyle = '#334155';
    ctx.fillRect(0, wallLineY, width, height - wallLineY);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(0, wallLineY - 6, width, 6);

    // Classical gallery columns
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.5;
    const cols = isVertical ? [40, width - 86] : [56, width - 104];
    cols.forEach((cx) => {
      ctx.fillStyle = '#475569';
      ctx.fillRect(cx, 0, 46, wallLineY - 6);
      ctx.strokeRect(cx, 0, 46, wallLineY - 6);
      // Column flutes
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)';
      ctx.beginPath();
      ctx.moveTo(cx + 15, 16);
      ctx.lineTo(cx + 15, wallLineY - 22);
      ctx.moveTo(cx + 31, 16);
      ctx.lineTo(cx + 31, wallLineY - 22);
      ctx.stroke();
      ctx.strokeStyle = '#0f172a';
    });

    // Framed archive artworks on gallery wall
    const frames = isVertical
      ? [
          { x: width * 0.14, y: 170, w: 220, h: 155, accent: '#f59e0b' },
          { x: width * 0.62, y: 170, w: 220, h: 155, accent: '#38bdf8' },
        ]
      : [
          { x: 160, y: 122, w: 195, h: 138, accent: '#f59e0b' },
          { x: width - 355, y: 122, w: 195, h: 138, accent: '#38bdf8' },
        ];

    frames.forEach((fr, idx) => {
      ctx.fillStyle = '#b45309';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.5;
      drawRounded(ctx, fr.x, fr.y, fr.w, fr.h, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(fr.x + 12, fr.y + 12, fr.w - 24, fr.h - 24);
      ctx.strokeRect(fr.x + 12, fr.y + 12, fr.w - 24, fr.h - 24);

      // Subtle vector silhouette inside gallery frame
      ctx.fillStyle = fr.accent;
      if (idx === 0) {
        // Compass/globe motif
        ctx.beginPath();
        ctx.arc(fr.x + fr.w / 2, fr.y + fr.h / 2, 28, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        // Historical scroll & pillars motif
        ctx.fillRect(fr.x + 42, fr.y + 42, fr.w - 84, 16);
        ctx.fillRect(fr.x + 42, fr.y + 70, fr.w - 104, 14);
        ctx.fillRect(fr.x + 42, fr.y + 94, fr.w - 92, 12);
      }
    });
    return;
  }

  if (backdrop === 'knowledge_library' || backdrop === 'navy_academic') {
    // --- KNOWLEDGE LIBRARY ---
    const libGrad = ctx.createLinearGradient(0, 0, 0, height);
    libGrad.addColorStop(0, '#0f1f3d');
    libGrad.addColorStop(0.65, '#172e56');
    libGrad.addColorStop(1, '#0b162c');
    ctx.fillStyle = libGrad;
    ctx.fillRect(0, 0, width, height);

    // Tall arched scholarly window letting daylight onto the studio floor
    const winW = isVertical ? 360 : 320;
    const winH = isVertical ? 360 : 320;
    const winX = (width - winW) / 2;
    const winY = isVertical ? 140 : 88;
    const winGrad = ctx.createLinearGradient(winX, winY, winX, winY + winH);
    winGrad.addColorStop(0, '#bae6fd');
    winGrad.addColorStop(1, '#e0f2fe');
    ctx.fillStyle = winGrad;
    ctx.strokeStyle = '#09111f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(winX + winW / 2, winY + winW / 2, winW / 2, Math.PI, 0);
    ctx.lineTo(winX + winW, winY + winH);
    ctx.lineTo(winX, winY + winH);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Window mullions
    ctx.strokeStyle = '#1e3a5f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(winX + winW / 2, winY);
    ctx.lineTo(winX + winW / 2, winY + winH);
    ctx.moveTo(winX, winY + winH * 0.56);
    ctx.lineTo(winX + winW, winY + winH * 0.56);
    ctx.stroke();

    // Left & right oak library bookcases
    const shelves = isVertical
      ? [
          { x: 24, y: 150, w: 280, h: 420 },
          { x: width - 304, y: 150, w: 280, h: 420 },
        ]
      : [
          { x: 26, y: 98, w: 290, h: 440 },
          { x: width - 316, y: 98, w: 290, h: 440 },
        ];
    const bookColors = ['#0284c7', '#f59e0b', '#dc2626', '#10b981', '#6366f1', '#38bdf8'];

    shelves.forEach((sh) => {
      ctx.fillStyle = '#422006';
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = 2.5;
      drawRounded(ctx, sh.x, sh.y, sh.w, sh.h, 8);
      ctx.fill();
      ctx.stroke();

      for (let row = 0; row < 4; row++) {
        const sy = sh.y + 18 + row * 102;
        ctx.fillStyle = '#291404';
        ctx.fillRect(sh.x + 12, sy, sh.w - 24, 82);
        // Book spines
        let bx = sh.x + 18;
        let bi = row * 3;
        while (bx < sh.x + sh.w - 38) {
          const bw = 18 + ((bi * 7) % 10);
          const bh = 56 + ((bi * 11) % 20);
          ctx.fillStyle = bookColors[bi % bookColors.length];
          ctx.fillRect(bx, sy + 82 - bh, bw, bh);
          ctx.strokeRect(bx, sy + 82 - bh, bw, bh);
          bx += bw + 4;
          bi++;
        }
        // Shelf plank
        ctx.fillStyle = '#78350f';
        ctx.fillRect(sh.x + 8, sy + 82, sh.w - 16, 10);
      }
    });

    // Subtle warm lamp ambient glow
    const lampGlow = ctx.createRadialGradient(width * 0.5, height * 0.45, 30, width * 0.5, height * 0.45, width * 0.52);
    lampGlow.addColorStop(0, 'rgba(56, 189, 248, 0.14)');
    lampGlow.addColorStop(1, 'rgba(15, 23, 42, 0.34)');
    ctx.fillStyle = lampGlow;
    ctx.fillRect(0, 0, width, height);
    return;
  }

  // --- SCIENCE LAB (Default / `science_lab` / `frost_classroom`) ---
  const labGrad = ctx.createLinearGradient(0, 0, 0, height);
  labGrad.addColorStop(0, '#dbeafe');
  labGrad.addColorStop(0.58, '#eff6ff');
  labGrad.addColorStop(1, '#cbd5e1');
  ctx.fillStyle = labGrad;
  ctx.fillRect(0, 0, width, height);

  // Clean lab tiled backsplash lines
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx < width; gx += 64) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, height * 0.78);
    ctx.stroke();
  }
  for (let gy = 0; gy < height * 0.78; gy += 64) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(width, gy);
    ctx.stroke();
  }

  // Lab formula chalkboard / glass display panel in background
  const boardW = isVertical ? width - 160 : 540;
  const boardH = isVertical ? 230 : 210;
  const boardX = isVertical ? 80 : 120;
  const boardY = isVertical ? 150 : 112;
  ctx.fillStyle = '#0f393b';
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 6;
  drawRounded(ctx, boardX, boardY, boardW, boardH, 12);
  ctx.fill();
  ctx.stroke();

  // Subtle chalk formula strokes on Science Lab board
  ctx.fillStyle = 'rgba(226, 232, 240, 0.36)';
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('E = mc²   ·   F = m · a   ·   H₂O', boardX + 26, boardY + 54);
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.38)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let wx = 0; wx < boardW - 60; wx += 8) {
    const wy = boardY + 132 + Math.sin(wx * 0.05 + timeSec * 1.4) * 18;
    if (wx === 0) ctx.moveTo(boardX + 30 + wx, wy);
    else ctx.lineTo(boardX + 30 + wx, wy);
  }
  ctx.stroke();

  // Lab glass flasks silhouette on side shelf
  const shelfX = isVertical ? width - 310 : width - 340;
  const shelfY = isVertical ? 430 : 136;
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(shelfX, shelfY + 72, 230, 10);
  const flasks = [
    { x: shelfX + 34, color: 'rgba(56, 189, 248, 0.72)' },
    { x: shelfX + 104, color: 'rgba(16, 185, 129, 0.72)' },
    { x: shelfX + 174, color: 'rgba(249, 115, 22, 0.72)' },
  ];
  flasks.forEach((fl, idx) => {
    ctx.fillStyle = fl.color;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(fl.x - 7, shelfY + 16);
    ctx.lineTo(fl.x + 7, shelfY + 16);
    ctx.lineTo(fl.x + 20, shelfY + 72);
    ctx.lineTo(fl.x - 20, shelfY + 72);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gentle animated bubble inside lab flask
    const bubbleY = shelfY + 58 - ((timeSec * 16 + idx * 14) % 24);
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath();
    ctx.arc(fl.x + (idx - 1) * 3, bubbleY, 2.5, 0, Math.PI * 2);
    ctx.fill();
  });
}
