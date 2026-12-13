import { Callout, Person } from './types';

export const INK = '#33281f';
export const INK_SOFT = 'rgba(51, 40, 31, 0.55)';
export const INK_FAINT = 'rgba(51, 40, 31, 0.22)';
export const PARCHMENT = '#f2ead9';

let paperPatternCanvas: HTMLCanvasElement | null = null;

function getPaperPattern(ctx: CanvasRenderingContext2D): CanvasPattern | null {
  if (typeof document === 'undefined') return null;
  if (!paperPatternCanvas) {
    paperPatternCanvas = document.createElement('canvas');
    paperPatternCanvas.width = 180;
    paperPatternCanvas.height = 180;
    const pctx = paperPatternCanvas.getContext('2d');
    if (pctx) {
      pctx.fillStyle = 'rgba(242, 234, 217, 0)';
      pctx.fillRect(0, 0, 180, 180);
      // Subtle paper fibers and speckles
      for (let i = 0; i < 650; i++) {
        const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
        const y = (Math.sin(i * 78.233) * 43758.5453) % 1;
        const px = Math.abs(x) * 180;
        const py = Math.abs(y) * 180;
        pctx.fillStyle = i % 2 === 0 ? 'rgba(110, 88, 62, 0.035)' : 'rgba(255, 250, 240, 0.06)';
        pctx.fillRect(px, py, 1.5, 1.5);
      }
      for (let i = 0; i < 45; i++) {
        const px = (i * 47) % 180;
        const py = (i * 83) % 180;
        pctx.strokeStyle = 'rgba(120, 96, 70, 0.028)';
        pctx.lineWidth = 0.7;
        pctx.beginPath();
        pctx.moveTo(px, py);
        pctx.lineTo(px + 9, py + (i % 3) - 1);
        pctx.stroke();
      }
    }
  }
  return ctx.createPattern(paperPatternCanvas, 'repeat');
}

export function drawPaperSky(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  topColor = '#d8d9ce',
  midColor = '#e8e3d3',
  bottomColor = '#f2ead9'
) {
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, topColor);
  grad.addColorStop(0.55, midColor);
  grad.addColorStop(1, bottomColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const pat = getPaperPattern(ctx);
  if (pat) {
    ctx.fillStyle = pat;
    ctx.fillRect(0, 0, w, h);
  }
}

export function drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, alpha = 0.45) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = `rgba(252, 248, 238, ${alpha})`;
  ctx.beginPath();
  ctx.arc(0, 0, 32, 0, Math.PI * 2);
  ctx.arc(34, -10, 40, 0, Math.PI * 2);
  ctx.arc(76, -4, 34, 0, Math.PI * 2);
  ctx.arc(106, 6, 24, 0, Math.PI * 2);
  ctx.arc(-28, 8, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawMasonryRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  fill: string,
  rowHeight = 14,
  brickWidth = 28
) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);

  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  ctx.strokeStyle = 'rgba(51, 40, 31, 0.16)';
  ctx.lineWidth = 0.8;
  let row = 0;
  for (let yy = y + rowHeight; yy < y + h; yy += rowHeight) {
    ctx.beginPath();
    ctx.moveTo(x, yy);
    ctx.lineTo(x + w, yy);
    ctx.stroke();

    const offset = (row % 2) * (brickWidth * 0.5);
    for (let xx = x + offset; xx < x + w; xx += brickWidth) {
      ctx.beginPath();
      ctx.moveTo(xx, yy - rowHeight);
      ctx.lineTo(xx, yy);
      ctx.stroke();
    }
    row++;
  }
  ctx.restore();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.strokeRect(x, y, w, h);
}

export function drawCutawayChamber(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  wallColor = '#e9dec6',
  floorColor = '#a68c6d'
) {
  // Subtle recessed shadow
  ctx.fillStyle = wallColor;
  ctx.fillRect(x, y, w, h);

  // Inner top shadow for depth
  const shadow = ctx.createLinearGradient(0, y, 0, y + 18);
  shadow.addColorStop(0, 'rgba(43, 35, 28, 0.2)');
  shadow.addColorStop(1, 'rgba(43, 35, 28, 0)');
  ctx.fillStyle = shadow;
  ctx.fillRect(x, y, w, 18);

  // Floor plank strip
  ctx.fillStyle = floorColor;
  ctx.fillRect(x, y + h - 6, w, 6);

  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.strokeRect(x, y, w, h);
}

export function drawLatticeGirder(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  bays: number,
  color = '#635344'
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2;
  // Top and bottom chords
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.moveTo(x, y + h);
  ctx.lineTo(x + w, y + h);
  ctx.stroke();

  const bayW = w / bays;
  ctx.lineWidth = 1.3;
  for (let i = 0; i <= bays; i++) {
    const bx = x + i * bayW;
    ctx.beginPath();
    ctx.moveTo(bx, y);
    ctx.lineTo(bx, y + h);
    ctx.stroke();

    if (i < bays) {
      ctx.beginPath();
      ctx.moveTo(bx, y);
      ctx.lineTo(bx + bayW, y + h);
      ctx.moveTo(bx + bayW, y);
      ctx.lineTo(bx, y + h);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawGear(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  teeth: number,
  angle: number,
  fill = '#8d7963'
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.fillStyle = fill;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;

  const outerR = radius + Math.max(3, radius * 0.18);
  const innerR = radius * 0.88;
  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a1 = (i / teeth) * Math.PI * 2;
    const a2 = ((i + 0.25) / teeth) * Math.PI * 2;
    const a3 = ((i + 0.5) / teeth) * Math.PI * 2;
    const a4 = ((i + 0.75) / teeth) * Math.PI * 2;
    if (i === 0) ctx.moveTo(Math.cos(a1) * innerR, Math.sin(a1) * innerR);
    else ctx.lineTo(Math.cos(a1) * innerR, Math.sin(a1) * innerR);
    ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    ctx.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
    ctx.lineTo(Math.cos(a4) * innerR, Math.sin(a4) * innerR);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner hub & spokes
  ctx.fillStyle = '#e7dcc6';
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  for (let s = 0; s < 4; s++) {
    const sa = (s * Math.PI) / 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(sa) * -radius * 0.55, Math.sin(sa) * -radius * 0.55);
    ctx.lineTo(Math.cos(sa) * radius * 0.55, Math.sin(sa) * radius * 0.55);
    ctx.stroke();
  }

  ctx.fillStyle = '#4c3f34';
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(3, radius * 0.22), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawWaterBand(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  elapsed: number,
  topColor = '#b9c6c1',
  bottomColor = '#8aa09b'
) {
  const grad = ctx.createLinearGradient(0, y, 0, y + h);
  grad.addColorStop(0, topColor);
  grad.addColorStop(1, bottomColor);
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);

  // Shimmering illustrated ripple lines
  ctx.strokeStyle = 'rgba(255, 251, 240, 0.45)';
  ctx.lineWidth = 1.2;
  for (let row = 0; row < 6; row++) {
    const ry = y + 10 + row * ((h - 16) / 6);
    const speed = 14 + row * 4;
    for (let i = 0; i < 16; i++) {
      const rx = x + ((i * 170 + elapsed * speed + row * 60) % (w + 80)) - 40;
      const len = 22 + ((i * 19) % 30);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(rx + len * 0.5, ry - 2.2, rx + len, ry);
      ctx.stroke();
    }
  }

  // Waterline ink stroke
  ctx.strokeStyle = INK_SOFT;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w, y);
  ctx.stroke();
}

export function drawFlag(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  elapsed: number,
  variant: 'union' | 'roman' | 'ensign' = 'union'
) {
  ctx.save();
  // Flagpole
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x, y + 36);
  ctx.lineTo(x, y);
  ctx.stroke();

  const wave1 = Math.sin(elapsed * 4.5) * 2.5;
  const wave2 = Math.cos(elapsed * 4.5) * 2.5;

  ctx.beginPath();
  ctx.moveTo(x, y + 2);
  ctx.bezierCurveTo(x + w * 0.35, y + 2 + wave1, x + w * 0.7, y + 2 + wave2, x + w, y + 2 + wave1);
  ctx.lineTo(x + w, y + 2 + h + wave1);
  ctx.bezierCurveTo(x + w * 0.7, y + 2 + h + wave2, x + w * 0.35, y + 2 + h + wave1, x, y + 2 + h);
  ctx.closePath();

  if (variant === 'union') {
    ctx.fillStyle = '#f8f4ea';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.stroke();
    // St George Cross
    ctx.strokeStyle = '#a8362c';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(x, y + 2 + h / 2);
    ctx.lineTo(x + w, y + 2 + h / 2 + wave1 * 0.8);
    ctx.moveTo(x + w / 2, y + 2);
    ctx.lineTo(x + w / 2, y + 2 + h + wave2 * 0.3);
    ctx.stroke();
  } else if (variant === 'roman') {
    ctx.fillStyle = '#9e3329';
    ctx.fill();
    ctx.strokeStyle = '#d9b45a';
    ctx.lineWidth = 1.2;
    ctx.stroke();
  } else {
    ctx.fillStyle = '#f8f4ea';
    ctx.fill();
    ctx.strokeStyle = '#a8362c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y + 2 + h / 2);
    ctx.lineTo(x + w, y + 2 + h / 2 + wave1 * 0.7);
    ctx.moveTo(x + w * 0.45, y + 2);
    ctx.lineTo(x + w * 0.45, y + 2 + h);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y + 2, w * 0.35, h * 0.45);
  }
  ctx.restore();
}

export function drawWorldLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  size = 13,
  align: CanvasTextAlign = 'center'
) {
  ctx.save();
  ctx.font = `600 ${size}px "Cormorant Garamond", Georgia, serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(51, 40, 31, 0.62)';
  // Tracked letters
  const tracked = text.toUpperCase().split('').join('\u200A');
  ctx.fillText(tracked, x, y);
  ctx.restore();
}

export function drawPerson(
  ctx: CanvasRenderingContext2D,
  p: Person,
  isFollowed: boolean,
  isHovered: boolean
) {
  const s = p.scale ?? 1;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(s, s);

  // Selection / hover halo
  if (isFollowed || isHovered) {
    ctx.save();
    ctx.strokeStyle = isFollowed ? '#c67d28' : 'rgba(51, 40, 31, 0.55)';
    ctx.fillStyle = isFollowed ? 'rgba(217, 155, 67, 0.22)' : 'rgba(251, 247, 238, 0.35)';
    ctx.lineWidth = isFollowed ? 2.2 : 1.5;
    ctx.beginPath();
    ctx.arc(0, -10, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Ground shadow
  ctx.fillStyle = 'rgba(43, 35, 28, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 1, 5.5, 2, 0, 0, Math.PI * 2);
  ctx.fill();

  const stride = p.isSeated ? 0 : Math.sin(p.walkPhase) * 3.2;

  // Legs
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-1.5, -7);
  ctx.lineTo(-1.5 - stride, 0);
  ctx.moveTo(1.5, -7);
  ctx.lineTo(1.5 + stride, 0);
  ctx.stroke();

  // Torso / Coat / Tunic
  ctx.fillStyle = p.coatColor;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(-4.2, -16, 8.4, 10, 2.5);
  ctx.fill();
  ctx.stroke();

  // Swinging arm
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(p.facing * 4.5 + stride * 0.5, -9);
  ctx.stroke();

  // Optional tiny prop
  if (p.holdingProp && p.holdingProp !== 'none') {
    ctx.save();
    ctx.translate(p.facing * 5, -10);
    if (p.holdingProp === 'sword') {
      ctx.strokeStyle = '#6c747a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(p.facing * 7, -6);
      ctx.stroke();
    } else if (p.holdingProp === 'shield') {
      ctx.fillStyle = '#b44233';
      ctx.strokeStyle = '#d9b45a';
      ctx.lineWidth = 1.2;
      ctx.fillRect(-2, -5, 5, 9);
      ctx.strokeRect(-2, -5, 5, 9);
    } else if (p.holdingProp === 'shovel') {
      ctx.strokeStyle = '#5c4632';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.lineTo(p.facing * 9, 4);
      ctx.stroke();
    } else if (p.holdingProp === 'umbrella') {
      ctx.strokeStyle = '#5b3a4a';
      ctx.fillStyle = '#8b5a6b';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -11);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -11, 7, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // Head
  ctx.fillStyle = '#efd2b5';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(0, -19.5, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hats
  const hc = p.hatColor || '#2f2722';
  if (p.hatStyle === 'tophat') {
    ctx.fillStyle = hc;
    ctx.fillRect(-4.5, -23, 9, 1.5);
    ctx.fillRect(-3, -27.5, 6, 5);
  } else if (p.hatStyle === 'bonnet') {
    ctx.fillStyle = hc;
    ctx.beginPath();
    ctx.arc(0, -20.5, 4.2, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
  } else if (p.hatStyle === 'cap') {
    ctx.fillStyle = hc;
    ctx.beginPath();
    ctx.arc(0, -21, 3.6, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(0, -21.5, p.facing * 5, 1.4);
  } else if (p.hatStyle === 'helmet') {
    ctx.fillStyle = '#c49d4a';
    ctx.beginPath();
    ctx.arc(0, -20.5, 3.9, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#a8362c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -21.5, 5.2, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else if (p.hatStyle === 'tricorne') {
    ctx.fillStyle = '#242b38';
    ctx.beginPath();
    ctx.moveTo(-5.5, -21.5);
    ctx.lineTo(0, -25.5);
    ctx.lineTo(5.5, -21.5);
    ctx.closePath();
    ctx.fill();
  } else if (p.hatStyle === 'sailor') {
    ctx.fillStyle = '#f2ede1';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.9;
    ctx.fillRect(-4.2, -23.5, 8.4, 2.2);
    ctx.strokeRect(-4.2, -23.5, 8.4, 2.2);
  } else if (p.hatStyle === 'laurel') {
    ctx.strokeStyle = '#5f7d47';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, -20.5, 3.8, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawCalloutBadge(
  ctx: CanvasRenderingContext2D,
  c: Callout,
  isSelected: boolean,
  isHovered: boolean,
  elapsed: number
) {
  ctx.save();
  ctx.translate(c.x, c.y);

  const pulse = isSelected ? 1 + Math.sin(elapsed * 4) * 0.08 : isHovered ? 1.12 : 1;
  ctx.scale(pulse, pulse);

  // Subtle drop shadow
  ctx.fillStyle = 'rgba(43, 35, 28, 0.22)';
  ctx.beginPath();
  ctx.arc(0, 2, 13, 0, Math.PI * 2);
  ctx.fill();

  // Badge circle
  ctx.fillStyle = isSelected ? '#33281f' : '#fbf7ee';
  ctx.strokeStyle = isSelected ? '#d49a45' : '#33281f';
  ctx.lineWidth = isSelected ? 2.2 : 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, 12.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Number text
  ctx.fillStyle = isSelected ? '#fbf7ee' : '#2b231c';
  ctx.font = '600 11.5px "Inter", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(c.number), 0, 0.5);

  ctx.restore();
}
