import {
  INK,
  INK_SOFT,
  drawCalloutBadge,
  drawCloud,
  drawCutawayChamber,
  drawMasonryRect,
  drawPaperSky,
  drawPerson,
  drawWaterBand,
  drawWorldLabel,
} from '../engine/drawUtils';
import { soundEngine } from '../engine/sound';
import { Callout, Person, SceneDefinition } from '../engine/types';

interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
}

interface WaterDroplet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
}

interface SmokePuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
}

interface BorobudurState {
  monsoonActive: boolean;
  monsoonIntensity: number; // 0..1 smooth blend
  xrayHiddenBase: boolean;
  xrayBlend: number; // 0..1 smooth blend
  sunriseActive: boolean;
  sunriseBlend: number; // 0..1 smooth blend
  quakeTimer: number; // > 0 when seismic test is running
  rain: RainDrop[];
  droplets: WaterDroplet[];
  smoke: SmokePuff[];
  people: Person[];
}

const W = 2200;
const H = 1250;
const CX = 1100;
const GROUND_Y = 955;

const TIER_COUNT = 5;
const TIER_H = 70;
const BASE_TOP_Y = 835;

const CALLOUTS: Callout[] = [
  {
    id: 'bb-01',
    number: 1,
    title: 'Hidden Karmawibhangga Base & Retaining Wall',
    subtitle: '160 buried relief panels encased behind massive stone buttresses',
    category: 'Secret',
    x: 475,
    y: 895,
    tourZoom: 1.65,
    description:
      'Around the foot of Borobudur lies a complete carved gallery depicting the Buddhist law of karma—160 reliefs that were mysteriously sealed behind a massive outer stone encasement before construction even finished.',
    funFact:
      'Dutch chief engineer J.W. IJzerman rediscovered the hidden reliefs in 1885 while investigating drainage subsidence around the base.',
    engineeringNote:
      'Soil settlement along the steep clay slope likely threatened outward slippage of the lower walls. Builders added ~11,600 m³ of dry-laid outer stone buttressing (Kaki Tertutup) to supply passive lateral earth resistance.',
  },
  {
    id: 'bb-02',
    number: 2,
    title: 'Dry-Laid Volcanic Andesite Interlocking Blocks',
    subtitle: 'Mortarless mortise-and-tenon masonry built to flex',
    category: 'Structure',
    x: 785,
    y: 695,
    tourZoom: 1.6,
    description:
      'Over 2 million hand-cut dark volcanic andesite blocks stack together without a single drop of mortar. Dovetail grooves and stepped tongue-and-groove joints lock neighboring stones into a flexible stone skin.',
    funFact:
      'Because there is no brittle lime mortar, the monument has survived centuries of Central Javanese earthquakes and volcanic eruptions from Mt. Merapi.',
    engineeringNote:
      'Dry-stone friction joints act as natural seismic dampers: micro-slippage along keyed stone faces dissipates earthquake shear energy without propagating structural tensile cracks.',
  },
  {
    id: 'bb-03',
    number: 3,
    title: 'Subsurface Volcanic-Gravel Drainage Core',
    subtitle: 'Crushed pumice & andesite filter bed over a natural clay hill',
    category: 'Engineering',
    x: 1100,
    y: 660,
    tourZoom: 1.35,
    description:
      'Borobudur is not a solid pile of stone—its builders sculpted a natural volcanic hill and wrapped it in permeable layers of crushed volcanic gravel beneath the terraces to intercept tropical rain.',
    funFact:
      'During UNESCO restoration in the 1970s, engineers inserted reinforced concrete slabs and epoxy moisture barriers inside the hill core to stop acid-rain seepage.',
    engineeringNote:
      'Porous andesite blocks and open vertical joints allow rainwater to infiltrate rapidly into the high-permeability gravel blanket, preventing hydrostatic pore-pressure buildup inside the compacted clay core.',
  },
  {
    id: 'bb-04',
    number: 4,
    title: 'Sculpted Jaladwara Monsoon Spouts',
    subtitle: '100 carved makara gargoyles discharging terrace runoff',
    category: 'Machinery',
    x: 525,
    y: 712,
    tourZoom: 1.7,
    description:
      'Rainwater collected on the wide square galleries channels into open stone gutters and shoots clear of the temple walls through fierce dragon-like makara water spouts called jaladwara.',
    funFact:
      'Each terrace floor tilts subtly outward so water never pools against the delicate narrative stone reliefs.',
    engineeringNote:
      'The 100 projecting jaladwara conduits act as stepped hydraulic energy dissipators, throwing monsoon runoff clear of mortarless foundation joints to prevent undercutting erosion.',
  },
  {
    id: 'bb-05',
    number: 5,
    title: 'Rupadhatu Relief Galleries',
    subtitle: 'Five stepped terraces of open-air carved stone corridors',
    category: 'Daily Life',
    x: 1515,
    y: 605,
    tourZoom: 1.5,
    description:
      'Walking clockwise through the five square corridors, pilgrims read 1,460 narrative stone panels illustrating the life of the Buddha while high balustrades shield their view of the outside valley.',
    funFact:
      'If you laid every carved relief panel at Borobudur end to end, the stone storybook would stretch nearly 3 kilometers!',
    engineeringNote:
      'Recessed corridor walls reduce wind-driven rain exposure on the carvings while stepped terrace setbacks keep the overall center of gravity low on the hillside.',
  },
  {
    id: 'bb-06',
    number: 6,
    title: 'Arupyadhatu Perforated Lattice Stupas',
    subtitle: '72 hollow stone bells crowning three circular platforms',
    category: 'Structure',
    x: 1215,
    y: 392,
    tourZoom: 1.55,
    description:
      'Emerging from the walled square galleries onto open circular terraces, pilgrims encounter 72 diamond-latticed bell stupas—each sheltering a serene seated Buddha visible through the stone openings.',
    funFact:
      'The lower circular terraces feature diamond-shaped lattice holes, while the top circle uses square openings before culminating in the completely sealed Great Central Stupa.',
    engineeringNote:
      'Corbeled dry-stone ring courses form self-supporting domes whose perforated openings substantially lighten dead load atop the summit of the earthen hill.',
  },
];

function createPeople(): Person[] {
  return [
    {
      id: 'bb-architect',
      name: 'Guna Dharma',
      role: 'Master Sailendra Architect',
      location: 'Upper Rupadhatu Terrace',
      thought: 'Every stone locks dry by weight and key—let the hill carry our mountain!',
      x: 1365,
      y: 484,
      facing: -1,
      walkPhase: 0.4,
      coatColor: '#8d5b3e',
      hatStyle: 'laurel',
      holdingProp: 'scroll',
    },
    {
      id: 'bb-mason',
      name: 'Sena the Drainage Mason',
      role: 'Hydraulic Stoneworker',
      location: 'Lower Terrace Gravel Drain',
      thought: 'Packing crushed volcanic gravel behind the riser so monsoon rain clears fast.',
      x: 685,
      y: 834,
      facing: 1,
      walkPhase: 1.2,
      coatColor: '#6b756b',
      hatStyle: 'cap',
      hatColor: '#4a4339',
      holdingProp: 'shovel',
    },
    {
      id: 'bb-sculptor',
      name: 'Rakai Panangkaran',
      role: 'Relief Sculptor',
      location: 'Hidden Karmawibhangga Base',
      thought: 'Carving panel #112 behind the outer encasement—only the gods will see it!',
      x: 478,
      y: 944,
      facing: 1,
      walkPhase: 0.8,
      coatColor: '#a66b46',
      hatStyle: 'none',
    },
    {
      id: 'bb-pilgrim',
      name: 'Bhikkhu Dharmakirti',
      role: 'Ascending Pilgrim',
      location: 'Third Rupadhatu Gallery',
      thought: 'Walking clockwise past the Jataka tales toward the open circular terraces.',
      x: 1525,
      y: 624,
      facing: -1,
      walkPhase: 0,
      coatColor: '#c97b36',
      hatStyle: 'none',
    },
    {
      id: 'bb-ijzerman',
      name: 'J.W. IJzerman (1885)',
      role: 'Chief Engineer & Archaeologist',
      location: 'Excavated Base Trench',
      thought: 'Remarkable! A complete hidden gallery of 160 reliefs sealed beneath this retaining wall!',
      x: 1730,
      y: 954,
      facing: -1,
      walkPhase: 2.1,
      coatColor: '#dcd2be',
      hatStyle: 'tophat',
      hatColor: '#3f3830',
      holdingProp: 'scroll',
    },
    {
      id: 'bb-inspector',
      name: 'Kerti the Gutter Warden',
      role: 'Monsoon Drainage Inspector',
      location: 'Second Terrace Jaladwara',
      thought: 'All makara spouts are clear—ready for the Central Java rains.',
      x: 565,
      y: 764,
      facing: -1,
      walkPhase: 1.6,
      coatColor: '#56736a',
      hatStyle: 'sailor',
      holdingProp: 'umbrella',
    },
  ];
}

function lerpColor(hexA: string, hexB: string, t: number): string {
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  const r = Math.round(ar + (br - ar) * t);
  const g = Math.round(ag + (bg - ag) * t);
  const bl = Math.round(ab + (bb - ab) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

function getTierGeom(i: number) {
  const topY = BASE_TOP_Y - (i + 1) * TIER_H;
  const botY = BASE_TOP_Y - i * TIER_H;
  const outerHalfW = 640 - i * 70;
  const cutHalfW = 310 - i * 42;
  return { topY, botY, outerHalfW, cutHalfW };
}

function getSwayX(s: BorobudurState, elapsed: number, y: number): number {
  if (s.quakeTimer <= 0) return 0;
  const decay = Math.min(1, s.quakeTimer / 1.2);
  const heightFactor = Math.max(0, (GROUND_Y - y) / 680);
  return Math.sin(elapsed * 26) * (3.5 + heightFactor * 7.5) * decay;
}

function getSpoutPositions() {
  const spouts: Array<{ x: number; y: number; dir: -1 | 1; tier: number }> = [];
  for (let i = 0; i < TIER_COUNT; i++) {
    const g = getTierGeom(i);
    const sy = g.botY - 18;
    spouts.push({ x: CX - g.outerHalfW - 14, y: sy, dir: -1, tier: i });
    spouts.push({ x: CX + g.outerHalfW + 14, y: sy, dir: 1, tier: i });
  }
  return spouts;
}

function drawBackgroundSkyAndVolcano(
  ctx: CanvasRenderingContext2D,
  s: BorobudurState,
  elapsed: number
) {
  const tSun = s.sunriseBlend;
  const tRain = s.monsoonIntensity * 0.45;
  const topCol = lerpColor(lerpColor('#d2dbd2', '#d79e6a', tSun), '#9aa4a1', tRain);
  const midCol = lerpColor(lerpColor('#e4e3d4', '#eec893', tSun), '#bac1bd', tRain);
  const botCol = lerpColor(lerpColor('#f2ead9', '#f7dfb8', tSun), '#dad8cc', tRain);

  drawPaperSky(ctx, W, H, topCol, midCol, botCol);

  // Rising golden sun during Java Golden Sunrise
  if (tSun > 0.02) {
    ctx.save();
    const sunX = 1620;
    const sunY = 470 - tSun * 145;
    const glow = ctx.createRadialGradient(sunX, sunY, 18, sunX, sunY, 270);
    glow.addColorStop(0, `rgba(255, 232, 165, ${0.85 * tSun})`);
    glow.addColorStop(0.35, `rgba(244, 180, 96, ${0.42 * tSun})`);
    glow.addColorStop(1, 'rgba(244, 180, 96, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 270, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = `rgba(255, 240, 194, ${0.9 * tSun})`;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Drifting clouds (darker & thicker in monsoon)
  const cloudAlpha = 0.42 + s.monsoonIntensity * 0.28;
  drawCloud(ctx, ((260 + elapsed * (5 + s.monsoonIntensity * 14)) % 2500) - 150, 145, 1.55, cloudAlpha);
  drawCloud(ctx, ((1120 + elapsed * (3.8 + s.monsoonIntensity * 12)) % 2500) - 150, 185, 1.35, cloudAlpha * 0.9);
  drawCloud(ctx, ((1810 + elapsed * (4.4 + s.monsoonIntensity * 13)) % 2500) - 150, 130, 1.5, cloudAlpha);

  // Distant Menoreh Hills (left)
  ctx.save();
  ctx.fillStyle = lerpColor('#b9c4b8', '#c6aa8b', tSun * 0.45);
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  ctx.lineTo(0, 680);
  ctx.quadraticCurveTo(180, 610, 380, 675);
  ctx.quadraticCurveTo(560, 725, 760, 685);
  ctx.lineTo(860, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // Distant Mt. Merapi Volcano Silhouette (right)
  ctx.fillStyle = lerpColor('#adb8ae', '#ba9b7f', tSun * 0.5);
  ctx.beginPath();
  ctx.moveTo(1320, GROUND_Y);
  ctx.lineTo(1480, 740);
  ctx.quadraticCurveTo(1650, 595, 1765, 315);
  ctx.lineTo(1815, 315);
  ctx.quadraticCurveTo(1920, 580, 2120, 745);
  ctx.lineTo(2200, 780);
  ctx.lineTo(2200, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // Soft ink ridge stroke on Mt. Merapi
  ctx.strokeStyle = 'rgba(51, 40, 31, 0.24)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(1480, 740);
  ctx.quadraticCurveTo(1650, 595, 1765, 315);
  ctx.lineTo(1815, 315);
  ctx.quadraticCurveTo(1920, 580, 2120, 745);
  ctx.stroke();

  // Merapi smoke puffs
  for (const puff of s.smoke) {
    const alpha = (1 - puff.life / puff.maxLife) * 0.34;
    ctx.fillStyle = `rgba(244, 240, 232, ${alpha})`;
    ctx.beginPath();
    ctx.arc(puff.x, puff.y, puff.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Kedu Plain valley mist band
  const mistGrad = ctx.createLinearGradient(0, 720, 0, GROUND_Y);
  mistGrad.addColorStop(0, 'rgba(242, 234, 217, 0)');
  mistGrad.addColorStop(1, tSun > 0.3 ? 'rgba(247, 224, 182, 0.52)' : 'rgba(235, 237, 226, 0.55)');
  ctx.fillStyle = mistGrad;
  ctx.fillRect(0, 720, W, GROUND_Y - 720);

  // Tropical palms framing left & right edges
  drawTropicalPalm(ctx, 88, GROUND_Y, 175, -1, elapsed, s.monsoonIntensity);
  drawTropicalPalm(ctx, 185, GROUND_Y, 140, 1, elapsed + 0.8, s.monsoonIntensity);
  drawTropicalPalm(ctx, 2035, GROUND_Y, 155, -1, elapsed + 1.4, s.monsoonIntensity);
  drawTropicalPalm(ctx, 2120, GROUND_Y, 185, 1, elapsed + 0.3, s.monsoonIntensity);
  ctx.restore();
}

function drawTropicalPalm(
  ctx: CanvasRenderingContext2D,
  baseX: number,
  baseY: number,
  height: number,
  leanDir: -1 | 1,
  elapsed: number,
  windStrength: number
) {
  ctx.save();
  const sway = Math.sin(elapsed * (1.8 + windStrength * 2.5)) * (4 + windStrength * 10);
  const topX = baseX + leanDir * 24 + sway;
  const topY = baseY - height;

  // Curved trunk
  ctx.strokeStyle = '#5c4d3e';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(baseX, baseY);
  ctx.quadraticCurveTo(baseX + leanDir * 8, baseY - height * 0.5, topX, topY);
  ctx.stroke();

  // Palm fronds
  const leafColor = '#5e7865';
  ctx.strokeStyle = leafColor;
  ctx.fillStyle = 'rgba(94, 120, 101, 0.85)';
  for (let f = 0; f < 6; f++) {
    const angle = -Math.PI + (f / 5) * Math.PI + sway * 0.012;
    const len = 46 + (f % 2) * 14;
    const ex = topX + Math.cos(angle) * len;
    const ey = topY + Math.sin(angle) * len * 0.55 + 16;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo((topX + ex) * 0.5, topY - 14, ex, ey);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSubterraneanStrata(ctx: CanvasRenderingContext2D, elapsed: number, monsoon: number) {
  // Top volcanic topsoil & Kedu plain floor
  ctx.fillStyle = '#9a8266';
  ctx.fillRect(0, GROUND_Y, W, 115);
  ctx.fillStyle = '#7e664d';
  ctx.fillRect(0, GROUND_Y + 115, W, H - (GROUND_Y + 115));

  // Subtle sedimentary stipple & stone pebbles
  ctx.fillStyle = 'rgba(51, 40, 31, 0.14)';
  for (let i = 0; i < 110; i++) {
    const sx = (i * 197 + 41) % W;
    const sy = GROUND_Y + 18 + ((i * 73) % 245);
    ctx.beginPath();
    ctx.ellipse(sx, sy, 3 + (i % 4), 1.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Flanking stone courtyard aprons & rainwater catchment trenches
  drawMasonryRect(ctx, 210, GROUND_Y - 12, 145, 16, '#8f887f', 8, 28);
  drawMasonryRect(ctx, 1845, GROUND_Y - 12, 145, 16, '#8f887f', 8, 28);

  // Left & right stone rainwater catch basins (animated water band!)
  const basinTop = monsoon > 0.2 ? '#6fa9b3' : '#96b3af';
  const basinBot = monsoon > 0.2 ? '#457c87' : '#6f8d89';
  drawWaterBand(ctx, 240, GROUND_Y + 4, 102, 26, elapsed, basinTop, basinBot);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(240, GROUND_Y + 4, 102, 26);

  drawWaterBand(ctx, 1858, GROUND_Y + 4, 102, 26, elapsed, basinTop, basinBot);
  ctx.strokeRect(1858, GROUND_Y + 4, 102, 26);

  // Groundline ink stroke
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  ctx.lineTo(W, GROUND_Y);
  ctx.stroke();
}

function drawEarthenCoreAndDrainage(
  ctx: CanvasRenderingContext2D,
  s: BorobudurState,
  elapsed: number
) {
  const swayMid = getSwayX(s, elapsed, 680);

  ctx.save();
  ctx.translate(swayMid * 0.35, 0);

  // 1. Cutaway perimeter frame backing (crushed volcanic gravel filter mantle)
  ctx.fillStyle = '#a29b8e';
  ctx.beginPath();
  ctx.moveTo(CX - 335, GROUND_Y);
  for (let i = 0; i < TIER_COUNT; i++) {
    const g = getTierGeom(i);
    ctx.lineTo(CX - g.cutHalfW + 30, g.botY);
    ctx.lineTo(CX - g.cutHalfW + 30, g.topY);
  }
  ctx.lineTo(CX - 115, 485);
  ctx.lineTo(CX + 115, 485);
  for (let i = TIER_COUNT - 1; i >= 0; i--) {
    const g = getTierGeom(i);
    ctx.lineTo(CX + g.cutHalfW - 30, g.topY);
    ctx.lineTo(CX + g.cutHalfW - 30, g.botY);
  }
  ctx.lineTo(CX + 335, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Pebble stipple inside crushed volcanic gravel filter layer
  ctx.fillStyle = 'rgba(51, 40, 31, 0.24)';
  for (let i = 0; i < 160; i++) {
    const px = CX - 310 + ((i * 67) % 620);
    const py = 495 + ((i * 113) % 455);
    ctx.beginPath();
    ctx.arc(px, py, 1.5 + (i % 2) * 0.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Natural Earthen Hill Core inside the gravel filter
  const hillGrad = ctx.createLinearGradient(0, 515, 0, GROUND_Y);
  hillGrad.addColorStop(0, '#967b5e');
  hillGrad.addColorStop(0.5, '#8b7054');
  hillGrad.addColorStop(1, '#755c42');
  ctx.fillStyle = hillGrad;

  ctx.beginPath();
  ctx.moveTo(CX - 280, GROUND_Y);
  ctx.quadraticCurveTo(CX - 240, 740, CX - 165, 620);
  ctx.quadraticCurveTo(CX - 88, 518, CX, 515);
  ctx.quadraticCurveTo(CX + 88, 518, CX + 165, 620);
  ctx.quadraticCurveTo(CX + 240, 740, CX + 280, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = INK_SOFT;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Compacted clay & soil contour bands inside the earthen hill
  ctx.strokeStyle = 'rgba(51, 40, 31, 0.18)';
  ctx.lineWidth = 1.1;
  for (let band = 0; band < 5; band++) {
    const by = 605 + band * 72;
    const hw = 115 + band * 34;
    ctx.beginPath();
    ctx.moveTo(CX - hw, by + 22);
    ctx.quadraticCurveTo(CX, by - 18, CX + hw, by + 22);
    ctx.stroke();
  }

  // 3. Subsurface Gravel Drainage Flow Arrows (always gently visible, vivid during monsoon!)
  const flowAlpha = 0.24 + s.monsoonIntensity * 0.68;
  const flowSpeed = 32 + s.monsoonIntensity * 88;
  ctx.strokeStyle = `rgba(58, 146, 162, ${flowAlpha})`;
  ctx.lineWidth = 2.4 + s.monsoonIntensity * 1.4;
  ctx.lineCap = 'round';

  for (const side of [-1, 1] as const) {
    for (let k = 0; k < 5; k++) {
      const prog = ((elapsed * flowSpeed * 0.008 + k * 0.2) % 1);
      const fy = 515 + prog * 415;
      const fx = CX + side * (112 + prog * 198);
      ctx.beginPath();
      ctx.moveTo(fx - side * 8, fy - 12);
      ctx.lineTo(fx, fy);
      ctx.lineTo(fx - side * 7, fy - 2);
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx + side * 2, fy - 9);
      ctx.stroke();
    }

    // Horizontal gravel feeder drains exiting toward the terrace spouts
    for (let i = 1; i < TIER_COUNT; i++) {
      const g = getTierGeom(i);
      const dy = g.botY - 16;
      const startX = CX + side * (g.cutHalfW - 26);
      const endX = CX + side * (g.cutHalfW + 18);
      ctx.beginPath();
      ctx.moveTo(startX, dy);
      ctx.lineTo(endX, dy);
      ctx.stroke();
    }
  }

  ctx.restore();
}

function drawDryLaidSectionWall(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  quakeActive: boolean,
  elapsed: number
) {
  drawMasonryRect(ctx, x, y, w, h, '#878077', 14, 24);

  // Draw distinctive stepped mortise-and-tenon dry-laid stone joints
  ctx.strokeStyle = quakeActive ? 'rgba(218, 145, 58, 0.78)' : 'rgba(51, 40, 31, 0.35)';
  ctx.lineWidth = quakeActive ? 1.8 : 1.1;
  const rows = Math.floor(h / 14);
  for (let r = 1; r < rows; r++) {
    const jy = y + r * 14;
    const notchX = x + w * (r % 2 === 0 ? 0.38 : 0.62);
    const flex = quakeActive ? Math.sin(elapsed * 26 + r) * 1.2 : 0;
    ctx.beginPath();
    ctx.moveTo(x + 2, jy);
    ctx.lineTo(notchX + flex, jy);
    ctx.lineTo(notchX + flex, jy + 5);
    ctx.lineTo(x + w - 2, jy + 5);
    ctx.stroke();
  }
}

function drawTempleMasonryAndGalleries(
  ctx: CanvasRenderingContext2D,
  s: BorobudurState,
  elapsed: number
) {
  const quakeActive = s.quakeTimer > 0;

  // Base intact wings between outer encasement and central cutaway
  const baseSway = getSwayX(s, elapsed, BASE_TOP_Y + 60);
  ctx.save();
  ctx.translate(baseSway, 0);
  drawMasonryRect(ctx, 540, BASE_TOP_Y, 225, 120, '#7c766e', 15, 30);
  drawMasonryRect(ctx, 1435, BASE_TOP_Y, 225, 120, '#7c766e', 15, 30);
  drawDryLaidSectionWall(ctx, 765, BASE_TOP_Y, 40, 120, quakeActive, elapsed);
  drawDryLaidSectionWall(ctx, 1395, BASE_TOP_Y, 40, 120, quakeActive, elapsed);
  ctx.restore();

  // 5 Rupadhatu Square Galleries
  for (let i = 0; i < TIER_COUNT; i++) {
    const g = getTierGeom(i);
    const sway = getSwayX(s, elapsed, g.topY + 35);
    ctx.save();
    ctx.translate(sway, 0);

    const leftOuterX = CX - g.outerHalfW;
    const leftCutX = CX - g.cutHalfW;
    const leftWingW = leftCutX - leftOuterX;

    const rightCutX = CX + g.cutHalfW;
    const rightOuterX = CX + g.outerHalfW;
    const rightWingW = rightOuterX - rightCutX;

    // Main outer stone gallery wall
    const wallFill = i % 2 === 0 ? '#8c857c' : '#827b73';
    drawMasonryRect(ctx, leftOuterX, g.topY, leftWingW - 36, TIER_H, wallFill, 14, 28);
    drawMasonryRect(ctx, rightCutX + 36, g.topY, rightWingW - 36, TIER_H, wallFill, 14, 28);

    // Dry-laid interlocking cross-section stone edge facing the cutaway
    drawDryLaidSectionWall(ctx, leftCutX - 36, g.topY, 36, TIER_H, quakeActive, elapsed);
    drawDryLaidSectionWall(ctx, rightCutX, g.topY, 36, TIER_H, quakeActive, elapsed);

    // Carved Rupadhatu relief panels & miniature stupa balustrades along gallery flanks
    const drawGalleryReliefs = (startX: number, endX: number) => {
      for (let px = startX + 18; px < endX - 44; px += 46) {
        // Recessed relief frame
        drawCutawayChamber(ctx, px, g.topY + 18, 34, 34, '#9a9389', '#736c64');
        // Tiny carved figure silhouette inside panel
        ctx.fillStyle = 'rgba(51, 40, 31, 0.34)';
        ctx.beginPath();
        ctx.arc(px + 12, g.topY + 31, 3.5, 0, Math.PI * 2);
        ctx.fillRect(px + 9, g.topY + 35, 6, 11);
        ctx.arc(px + 23, g.topY + 33, 3, 0, Math.PI * 2);
        ctx.fillRect(px + 20.5, g.topY + 36, 5, 10);
        ctx.fill();

        // Balustrade ratna finial perched on terrace rim
        ctx.fillStyle = '#756f68';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(px + 11, g.topY);
        ctx.lineTo(px + 17, g.topY - 12);
        ctx.lineTo(px + 23, g.topY);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    };

    drawGalleryReliefs(leftOuterX, leftCutX - 38);
    drawGalleryReliefs(rightCutX + 38, rightOuterX);

    // Subtle Kala-Makara stepped axial stairway silhouette on right wing
    if (i < 4) {
      const stairX = CX + g.outerHalfW - 92;
      ctx.fillStyle = '#78716a';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.fillRect(stairX, g.topY - 8, 34, TIER_H + 8);
      ctx.strokeRect(stairX, g.topY - 8, 34, TIER_H + 8);
      for (let st = 0; st < 5; st++) {
        ctx.beginPath();
        ctx.moveTo(stairX + 4, g.topY + 8 + st * 12);
        ctx.lineTo(stairX + 30, g.topY + 8 + st * 12);
        ctx.stroke();
      }
    }

    ctx.restore();
  }
}

function drawHiddenKarmawibhanggaBase(
  ctx: CanvasRenderingContext2D,
  s: BorobudurState,
  elapsed: number
) {
  const sway = getSwayX(s, elapsed, BASE_TOP_Y + 60);
  const xray = s.xrayBlend;

  ctx.save();
  ctx.translate(sway, 0);

  const drawWing = (side: -1 | 1) => {
    const innerGalleryX = side === -1 ? 425 : 1675;
    const outerWallX = side === -1 ? 340 : 1660;
    const outerWallW = 200;

    // 1. Inner buried Karmawibhangga Relief Gallery (always drawn behind; illuminated in X-Ray!)
    const panelFill = xray > 0.1 ? lerpColor('#9c8d78', '#d7b26d', xray) : '#8e8271';
    drawMasonryRect(ctx, innerGalleryX, BASE_TOP_Y + 8, 105, 112, panelFill, 16, 26);

    // Carved Karmawibhangga relief panels (4 panels visible per cutaway side)
    for (let p = 0; p < 2; p++) {
      const rx = innerGalleryX + 12 + p * 44;
      const ry = BASE_TOP_Y + 24;
      ctx.fillStyle = xray > 0.2 ? '#e9cc8a' : '#a89c88';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.fillRect(rx, ry, 36, 46);
      ctx.strokeRect(rx, ry, 36, 46);

      // Tiny relief scene figures
      ctx.fillStyle = 'rgba(51, 40, 31, 0.5)';
      ctx.beginPath();
      ctx.arc(rx + 12, ry + 18, 3.5, 0, Math.PI * 2);
      ctx.fillRect(rx + 9, ry + 22, 6, 15);
      ctx.arc(rx + 25, ry + 20, 3.2, 0, Math.PI * 2);
      ctx.fillRect(rx + 22, ry + 24, 6, 13);
      ctx.fill();
    }

    // 2. Outer Retaining Encasement Wall (Kaki Tertutup)
    // Becomes translucent during X-ray mode to expose the hidden base!
    ctx.save();
    ctx.globalAlpha = 1 - xray * 0.72;
    drawMasonryRect(ctx, outerWallX, BASE_TOP_Y, outerWallW, 120, '#726c65', 15, 28);
    // Stepped outer buttress lip
    drawMasonryRect(
      ctx,
      side === -1 ? outerWallX - 18 : outerWallX + outerWallW - 22,
      BASE_TOP_Y + 48,
      40,
      72,
      '#68625c',
      14,
      20
    );
    ctx.restore();

    // Dashed X-Ray frame & Retaining Wall Force Arrows when X-Ray is active
    if (xray > 0.08) {
      ctx.save();
      ctx.globalAlpha = xray;
      ctx.strokeStyle = '#d48d2a';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(innerGalleryX - 4, BASE_TOP_Y + 4, 113, 114);
      ctx.setLineDash([]);

      // Lateral earth-pressure vs retaining-wall counterforce arrows
      const arrowY = BASE_TOP_Y + 86;
      const pushDir = side; // earth pushes outward
      const ax1 = side === -1 ? 560 : 1640;
      const ax2 = ax1 + pushDir * 44;
      ctx.strokeStyle = '#c85232';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(ax1, arrowY);
      ctx.lineTo(ax2, arrowY);
      ctx.lineTo(ax2 - pushDir * 9, arrowY - 6);
      ctx.moveTo(ax2, arrowY);
      ctx.lineTo(ax2 - pushDir * 9, arrowY + 6);
      ctx.stroke();

      // Passive resistance arrow from outer Kaki Tertutup stone mass
      const rx1 = side === -1 ? 355 : 1845;
      const rx2 = rx1 - pushDir * 42;
      ctx.strokeStyle = '#3b8291';
      ctx.beginPath();
      ctx.moveTo(rx1, arrowY + 18);
      ctx.lineTo(rx2, arrowY + 18);
      ctx.lineTo(rx2 + pushDir * 9, arrowY + 12);
      ctx.moveTo(rx2, arrowY + 18);
      ctx.lineTo(rx2 + pushDir * 9, arrowY + 24);
      ctx.stroke();
      ctx.restore();
    }
  };

  drawWing(-1);
  drawWing(1);
  ctx.restore();
}

function drawPerforatedBellStupa(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  scale: number,
  sunriseGlow: number
) {
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.scale(scale, scale);

  // Lotus plinth
  ctx.fillStyle = '#8b847b';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.fillRect(-19, -7, 38, 7);
  ctx.strokeRect(-19, -7, 38, 7);

  // Seated Buddha silhouette visible inside!
  ctx.fillStyle = sunriseGlow > 0.25 ? '#b38b52' : '#4a4036';
  ctx.beginPath();
  ctx.arc(0, -27, 4.2, 0, Math.PI * 2);
  ctx.moveTo(-7, -9);
  ctx.quadraticCurveTo(-8, -21, 0, -22);
  ctx.quadraticCurveTo(8, -21, 7, -9);
  ctx.closePath();
  ctx.fill();

  // Bell-shaped stone shell
  ctx.fillStyle = lerpColor('#968f86', '#bfa57d', sunriseGlow * 0.45);
  ctx.beginPath();
  ctx.moveTo(-16, -7);
  ctx.quadraticCurveTo(-15, -31, -6, -37);
  ctx.lineTo(6, -37);
  ctx.quadraticCurveTo(15, -31, 16, -7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Diamond lattice perforations (showing dark interior + seated Buddha)
  ctx.fillStyle = 'rgba(43, 35, 28, 0.58)';
  const holes: Array<[number, number]> = [
    [-7, -15],
    [0, -15],
    [7, -15],
    [-4, -24],
    [4, -24],
    [0, -31],
  ];
  for (const [hx, hy] of holes) {
    ctx.beginPath();
    ctx.moveTo(hx, hy - 3.2);
    ctx.lineTo(hx + 2.8, hy);
    ctx.lineTo(hx, hy + 3.2);
    ctx.lineTo(hx - 2.8, hy);
    ctx.closePath();
    ctx.fill();
  }

  // Harmika + finial spire
  ctx.fillStyle = '#7e776e';
  ctx.fillRect(-5, -42, 10, 5);
  ctx.strokeRect(-5, -42, 10, 5);
  ctx.beginPath();
  ctx.moveTo(-2.2, -42);
  ctx.lineTo(0, -53);
  ctx.lineTo(2.2, -42);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawArupyadhatuStupas(
  ctx: CanvasRenderingContext2D,
  s: BorobudurState,
  elapsed: number
) {
  const platforms = [
    { y: 449, h: 36, halfW: 295, stupaXs: [-245, -172, -102, 102, 172, 245] },
    { y: 413, h: 36, halfW: 235, stupaXs: [-185, -112, 112, 185] },
    { y: 377, h: 36, halfW: 175, stupaXs: [-122, 122] },
  ];

  for (const plat of platforms) {
    const sway = getSwayX(s, elapsed, plat.y);
    ctx.save();
    ctx.translate(sway, 0);

    // Circular terrace deck profile (rounded stone edges)
    const platColor = lerpColor('#968f85', '#baa382', s.sunriseBlend * 0.3);
    drawMasonryRect(ctx, CX - plat.halfW, plat.y, plat.halfW * 2, plat.h, platColor, 12, 32);

    // Perforated diamond-lattice bell stupas
    for (const dx of plat.stupaXs) {
      drawPerforatedBellStupa(ctx, CX + dx, plat.y, 1.0, s.sunriseBlend);
    }

    ctx.restore();
  }

  // Central Great Stupa (Stupa Induk)
  const apexSway = getSwayX(s, elapsed, 260);
  ctx.save();
  ctx.translate(CX + apexSway, 377);

  // Double lotus base plinth
  drawMasonryRect(ctx, -96, -26, 192, 26, '#878077', 13, 32);

  // Grand solid stone bell dome
  const domeFill = lerpColor('#948d83', '#c2a77f', s.sunriseBlend * 0.42);
  ctx.fillStyle = domeFill;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-78, -26);
  ctx.bezierCurveTo(-78, -96, -44, -124, -22, -134);
  ctx.lineTo(22, -134);
  ctx.bezierCurveTo(44, -124, 78, -96, 78, -26);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Subtle vertical masonry seams on the great dome
  ctx.strokeStyle = 'rgba(51, 40, 31, 0.16)';
  ctx.lineWidth = 1;
  for (let row = 1; row <= 5; row++) {
    const ry = -26 - row * 18;
    const rw = 74 - row * 8;
    ctx.beginPath();
    ctx.moveTo(-rw, ry);
    ctx.lineTo(rw, ry);
    ctx.stroke();
  }

  // Harmika box & monumental octagonal Yasti spire
  ctx.fillStyle = '#7e776f';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.fillRect(-26, -152, 52, 18);
  ctx.strokeRect(-26, -152, 52, 18);

  ctx.beginPath();
  ctx.moveTo(-11, -152);
  ctx.lineTo(-4, -214);
  ctx.lineTo(4, -214);
  ctx.lineTo(11, -152);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Spire ring bands
  for (let r = 0; r < 3; r++) {
    const ry = -168 - r * 14;
    ctx.fillRect(-13 + r * 2.5, ry, 26 - r * 5, 4);
  }

  ctx.restore();
}

function drawJaladwaraSpoutsAndRain(
  ctx: CanvasRenderingContext2D,
  s: BorobudurState,
  elapsed: number
) {
  const spouts = getSpoutPositions();
  const rainAmt = s.monsoonIntensity;

  for (const sp of spouts) {
    const sway = getSwayX(s, elapsed, sp.y);
    const sx = sp.x + sway;
    const sy = sp.y;

    // Carved Makara Dragon Stone Spout projecting from terrace edge
    ctx.save();
    ctx.translate(sx, sy);
    ctx.scale(sp.dir, 1);
    ctx.fillStyle = '#6f6962';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-16, -7);
    ctx.lineTo(12, -5);
    ctx.lineTo(15, -11); // snout horn
    ctx.lineTo(18, 2);
    ctx.lineTo(10, 7);
    ctx.lineTo(-16, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Animated parabolic water arc pouring from each Jaladwara spout!
    const arcReach = 18 + rainAmt * 38;
    const arcDrop = 46 + rainAmt * 22;
    const mouthX = sx + sp.dir * 16;
    const mouthY = sy + 2;

    ctx.save();
    ctx.strokeStyle = `rgba(92, 168, 182, ${0.42 + rainAmt * 0.48})`;
    ctx.lineWidth = 2.2 + rainAmt * 2.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(mouthX, mouthY);
    ctx.quadraticCurveTo(
      mouthX + sp.dir * arcReach * 0.72,
      mouthY + 4,
      mouthX + sp.dir * arcReach,
      mouthY + arcDrop
    );
    ctx.stroke();

    // Shimmering dash highlights along the arc
    ctx.strokeStyle = `rgba(244, 252, 255, ${0.4 + rainAmt * 0.45})`;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([7, 9]);
    ctx.lineDashOffset = -elapsed * (45 + rainAmt * 95);
    ctx.beginPath();
    ctx.moveTo(mouthX, mouthY);
    ctx.quadraticCurveTo(
      mouthX + sp.dir * arcReach * 0.72,
      mouthY + 4,
      mouthX + sp.dir * arcReach,
      mouthY + arcDrop
    );
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Splash droplets from spouts
  for (const d of s.droplets) {
    const alpha = (1 - d.life / d.maxLife) * (0.45 + rainAmt * 0.45);
    ctx.fillStyle = `rgba(148, 212, 224, ${alpha})`;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Diagonal tropical monsoon rain curtains
  if (rainAmt > 0.03) {
    ctx.save();
    ctx.strokeStyle = `rgba(195, 220, 224, ${0.42 * rainAmt})`;
    ctx.lineWidth = 1.3;
    ctx.lineCap = 'round';
    for (const r of s.rain) {
      ctx.beginPath();
      ctx.moveTo(r.x, r.y);
      ctx.lineTo(r.x - r.len * 0.28, r.y + r.len);
      ctx.stroke();
    }
    ctx.restore();
  }
}

export const borobudurScene: SceneDefinition = {
  id: 'borobudur',
  title: 'Borobudur Temple',
  shortTitle: 'BOROBUDUR TEMPLE',
  continent: 'asia',
  country: 'Indonesia',
  categories: ['Architecture', 'Hydraulics'],
  sortOrder: 10,
  emblemSvg: `<svg viewBox="0 0 180 90" width="100%" height="90" style="display:block"><path d="M105 74 L132 34 L144 34 L172 74 Z" fill="#adb8ae"/><rect x="0" y="74" width="180" height="16" fill="#9a8266"/><rect x="26" y="64" width="128" height="10" fill="#726c65" stroke="#33281f" stroke-width="1.1"/><rect x="38" y="55" width="104" height="9" fill="#827b73" stroke="#33281f" stroke-width="1.1"/><rect x="50" y="46" width="80" height="9" fill="#8c857c" stroke="#33281f" stroke-width="1.1"/><rect x="62" y="38" width="56" height="8" fill="#827b73" stroke="#33281f" stroke-width="1.1"/><path d="M68 74 Q90 42 112 74 Z" fill="#8b7054" stroke="#33281f" stroke-width="1"/><path d="M81 38 C81 24 99 24 99 38 Z" fill="#948d83" stroke="#33281f" stroke-width="1.2"/><line x1="90" y1="24" x2="90" y2="14" stroke="#33281f" stroke-width="1.6"/><circle cx="71" cy="35" r="3" fill="#968f86" stroke="#33281f" stroke-width="0.9"/><circle cx="109" cy="35" r="3" fill="#968f86" stroke="#33281f" stroke-width="0.9"/><path d="M36 62 Q28 65 26 74" fill="none" stroke="#4a9ca8" stroke-width="1.5"/></svg>`,
  era: 'Sailendra Dynasty · c. 800 AD',
  location: 'Magelang, Central Java, Indonesia',
  tagline:
    'Dry-laid volcanic andesite over an earthen hill, hidden Karmawibhangga base, and monsoon jaladwara drainage.',
  palette: ['#d6dcd1', '#8e867c', '#6a8b7d'],
  worldWidth: W,
  worldHeight: H,
  defaultFocus: { x: 1100, y: 640, zoom: 0.72 },
  callouts: CALLOUTS,
  actions: [
    {
      id: 'toggle-monsoon',
      label: 'Monsoon Downpour',
      description:
        'Unleash tropical Java rain to test the subsurface gravel filter bed and cascading jaladwara spouts.',
      icon: 'water',
      isActive: (s) => Boolean((s as unknown as BorobudurState).monsoonActive),
    },
    {
      id: 'toggle-xray',
      label: 'Reveal Hidden Base',
      description:
        'Turn the outer stone encasement translucent to expose the 160 buried Karmawibhangga reliefs and retaining forces.',
      icon: 'xray',
      isActive: (s) => Boolean((s as unknown as BorobudurState).xrayHiddenBase),
    },
    {
      id: 'trigger-quake',
      label: 'Volcanic Tremor Test',
      description:
        'Send a seismic tremor from Mt. Merapi to see the mortarless interlocking stones flex safely without cracking.',
      icon: 'quake',
      isActive: (s) => (s as unknown as BorobudurState).quakeTimer > 0,
    },
    {
      id: 'toggle-sunrise',
      label: 'Java Golden Sunrise',
      description:
        'Bathe Mt. Merapi and the perforated Arupyadhatu stupas in warm golden dawn light.',
      icon: 'sun',
      isActive: (s) => Boolean((s as unknown as BorobudurState).sunriseActive),
    },
  ],
  createState: () => {
    const rain: RainDrop[] = [];
    for (let i = 0; i < 160; i++) {
      rain.push({
        x: Math.random() * W,
        y: Math.random() * GROUND_Y,
        len: 16 + Math.random() * 18,
        speed: 520 + Math.random() * 260,
      });
    }
    const state: BorobudurState = {
      monsoonActive: false,
      monsoonIntensity: 0,
      xrayHiddenBase: false,
      xrayBlend: 0,
      sunriseActive: false,
      sunriseBlend: 0,
      quakeTimer: 0,
      rain,
      droplets: [],
      smoke: [],
      people: createPeople(),
    };
    return state as unknown as Record<string, unknown>;
  },
  triggerAction: (raw, actionId) => {
    const s = raw as unknown as BorobudurState;
    if (actionId === 'toggle-monsoon') {
      s.monsoonActive = !s.monsoonActive;
      soundEngine.playSteam();
    } else if (actionId === 'toggle-xray') {
      s.xrayHiddenBase = !s.xrayHiddenBase;
      soundEngine.playClick();
    } else if (actionId === 'trigger-quake') {
      s.quakeTimer = 3.6;
      soundEngine.playBoom();
    } else if (actionId === 'toggle-sunrise') {
      s.sunriseActive = !s.sunriseActive;
      soundEngine.playBell();
    }
  },
  getPeople: (raw) => (raw as unknown as BorobudurState).people,
  update: (raw, dt, elapsed) => {
    const s = raw as unknown as BorobudurState;

    // Smooth visual state transitions
    const targetMonsoon = s.monsoonActive ? 1 : 0;
    s.monsoonIntensity += (targetMonsoon - s.monsoonIntensity) * Math.min(1, dt * 2.8);

    const targetXray = s.xrayHiddenBase ? 1 : 0;
    s.xrayBlend += (targetXray - s.xrayBlend) * Math.min(1, dt * 4);

    const targetSun = s.sunriseActive ? 1 : 0;
    s.sunriseBlend += (targetSun - s.sunriseBlend) * Math.min(1, dt * 2.2);

    if (s.quakeTimer > 0) {
      s.quakeTimer = Math.max(0, s.quakeTimer - dt);
    }

    // Monsoon rain streaks
    if (s.monsoonIntensity > 0.02) {
      for (const r of s.rain) {
        r.x -= r.speed * 0.28 * dt;
        r.y += r.speed * dt;
        if (r.y > GROUND_Y) {
          r.y = -20;
          r.x = Math.random() * (W + 300);
        }
        if (r.x < -40) r.x += W + 80;
      }
    }

    // Jaladwara spout splash droplets
    const spouts = getSpoutPositions();
    const emitRate = 6 + s.monsoonIntensity * 28;
    if (Math.random() < dt * emitRate) {
      const sp = spouts[Math.floor(Math.random() * spouts.length)];
      const reach = 18 + s.monsoonIntensity * 38;
      s.droplets.push({
        x: sp.x + sp.dir * (16 + reach * 0.9),
        y: sp.y + 44 + s.monsoonIntensity * 18,
        vx: sp.dir * (12 + Math.random() * 24),
        vy: -12 - Math.random() * 18,
        r: 1.8 + Math.random() * 2.1,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.45,
      });
    }

    for (let i = s.droplets.length - 1; i >= 0; i--) {
      const d = s.droplets[i];
      d.life += dt;
      d.vy += 120 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.life >= d.maxLife) s.droplets.splice(i, 1);
    }

    // Mt. Merapi volcanic steam puffs
    const smokeRate = s.quakeTimer > 0 ? 12 : 3.2;
    if (Math.random() < dt * smokeRate) {
      s.smoke.push({
        x: 1790 + (Math.random() - 0.5) * 20,
        y: 312,
        vx: 10 + Math.random() * 14,
        vy: -18 - Math.random() * 16,
        r: 9 + Math.random() * 9,
        life: 0,
        maxLife: 3.4 + Math.random() * 1.4,
      });
    }
    for (let i = s.smoke.length - 1; i >= 0; i--) {
      const p = s.smoke[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += dt * 7;
      if (p.life >= p.maxLife) s.smoke.splice(i, 1);
    }

    // Animated people & context-aware thoughts
    for (const p of s.people) {
      if (p.id === 'bb-architect') {
        p.x = 1365 + Math.sin(elapsed * 0.45) * 42;
        p.facing = Math.cos(elapsed * 0.45) >= 0 ? 1 : -1;
        p.walkPhase += dt * 3.2;
        p.thought =
          s.quakeTimer > 0
            ? 'Feel the tremor! Our dry-laid interlocking blocks flex and settle without a single crack.'
            : s.sunriseActive
              ? 'Golden dawn over Kedu Plain—the summit stupas glow above the valley mist.'
              : 'Every stone locks dry by weight and key—let the hill carry our mountain!';
      } else if (p.id === 'bb-mason') {
        p.x = 685 + Math.sin(elapsed * 0.8 + 0.5) * 32;
        p.facing = Math.cos(elapsed * 0.8 + 0.5) >= 0 ? 1 : -1;
        p.walkPhase += dt * 4.1;
        p.thought = s.monsoonActive
          ? 'Watch the crushed gravel filter channel that monsoon torrent straight to the spouts!'
          : 'Packing crushed volcanic gravel behind the riser so monsoon rain clears fast.';
      } else if (p.id === 'bb-sculptor') {
        p.x = 478 + Math.sin(elapsed * 1.6) * 8;
        p.walkPhase += dt * 2.2;
        p.thought = s.xrayHiddenBase
          ? 'Exposed at last! 160 Karmawibhangga relief panels were sealed behind the outer encasement.'
          : 'Carving panel #112 behind the outer encasement—only the gods will see it!';
      } else if (p.id === 'bb-pilgrim') {
        p.x = 1515 + Math.sin(elapsed * 0.55) * 65;
        p.facing = Math.cos(elapsed * 0.55) >= 0 ? 1 : -1;
        p.walkPhase += dt * 4.4;
        p.thought = s.sunriseActive
          ? 'Ascending from the world of form toward the luminous dawn of Arupyadhatu.'
          : s.monsoonActive
            ? 'Even in heavy rain, the angled Rupadhatu pavement stays remarkably dry underfoot.'
            : 'Walking clockwise past the Jataka tales toward the open circular terraces.';
      } else if (p.id === 'bb-ijzerman') {
        p.x = 1730 + Math.sin(elapsed * 0.4 + 1.4) * 28;
        p.facing = Math.cos(elapsed * 0.4 + 1.4) >= 0 ? 1 : -1;
        p.walkPhase += dt * 3;
        p.thought = s.xrayHiddenBase
          ? 'Look at those retaining force vectors—they added the outer wall to keep the base from slipping!'
          : 'Remarkable! A complete hidden gallery of 160 reliefs sealed beneath this retaining wall!';
      } else if (p.id === 'bb-inspector') {
        p.x = 565 + Math.sin(elapsed * 0.65 + 2.0) * 36;
        p.facing = Math.cos(elapsed * 0.65 + 2.0) >= 0 ? 1 : -1;
        p.walkPhase += dt * 3.8;
        p.thought = s.monsoonActive
          ? 'Monsoon surge! All 100 makara jaladwara spouts are discharging water clear of the foundations!'
          : 'All makara spouts are clear—ready for the Central Java rains.';
      }
    }
  },
  draw: (ctx, raw, elapsed, options) => {
    const s = raw as unknown as BorobudurState;

    drawBackgroundSkyAndVolcano(ctx, s, elapsed);
    drawSubterraneanStrata(ctx, elapsed, s.monsoonIntensity);
    drawEarthenCoreAndDrainage(ctx, s, elapsed);
    drawTempleMasonryAndGalleries(ctx, s, elapsed);
    drawHiddenKarmawibhanggaBase(ctx, s, elapsed);
    drawArupyadhatuStupas(ctx, s, elapsed);
    drawJaladwaraSpoutsAndRain(ctx, s, elapsed);

    // Animated People
    for (const p of s.people) {
      drawPerson(ctx, p, options.followedPersonId === p.id, options.hoveredPersonId === p.id);
    }

    // World Labels & Callouts
    if (options.showLabels) {
      drawWorldLabel(ctx, 'MT. MERAPI', 1790, 288, 13);
      drawWorldLabel(ctx, 'ARUPYADHATU (CIRCULAR PLATFORMS)', CX, 146, 14);
      drawWorldLabel(ctx, 'RUPADHATU RELIEF GALLERIES', 1555, 535, 13);
      drawWorldLabel(ctx, 'NATURAL EARTHEN HILL CORE', CX, 785, 14);
      drawWorldLabel(ctx, 'SUBSURFACE GRAVEL DRAINAGE', CX, 560, 12);
      drawWorldLabel(
        ctx,
        s.xrayHiddenBase ? 'HIDDEN KARMAWIBHANGGA RELIEFS (EXPOSED)' : 'KAKI TERTUTUP RETAINING BASE',
        445,
        1015,
        12
      );
      drawWorldLabel(ctx, '1885 BASE EXCAVATION TRENCH', 1745, 1015, 12);

      for (const c of CALLOUTS) {
        drawCalloutBadge(
          ctx,
          c,
          options.selectedCalloutId === c.id,
          options.hoveredCalloutId === c.id,
          elapsed
        );
      }
    }
  },
};

export default borobudurScene;
