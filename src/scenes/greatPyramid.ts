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

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  r: number;
}

interface GreatPyramidState {
  showStressLines: boolean;
  portcullisDropped: boolean;
  portcullisProgress: number; // 0 = raised, 1 = sealed
  starNightMode: boolean;
  nightBlend: number; // 0 = golden day, 1 = starry night
  workersHauling: boolean;
  sledgePhase: number; // 0..1 cycle along desert construction ramp
  dust: DustParticle[];
  people: Person[];
}

// Core Pyramid Geometry (2200 x 1250 world)
const GROUND_Y = 930;
const PYR_CX = 1120;
const BASE_HALF = 560; // Base spans x = 560..1680 (1120px)
const PEAK_Y = 218; // Height = 712px => slope = 712/560 = 1.2714 (~51.84 deg)
const PYR_SLOPE = (GROUND_Y - PEAK_Y) / BASE_HALF;

// Exact exterior face helpers
function leftFaceX(y: number): number {
  return PYR_CX - (y - PEAK_Y) / PYR_SLOPE;
}
function rightFaceX(y: number): number {
  return PYR_CX + (y - PEAK_Y) / PYR_SLOPE;
}

// Passage slope tan(26.3 deg) = 0.494
const PASSAGE_SLOPE = 0.494;

// Key interior coordinates (verified to lie inside the pyramid core)
const ENTRANCE = { x: Math.round(leftFaceX(835)), y: 835 }; // (635, 835)
const JUNCTION = { x: 706, y: 870 }; // Descending / Ascending fork
const GALLERY_BASE = { x: 862, y: 793 }; // Top of Ascending Passage / Base of Grand Gallery
const GALLERY_TOP = { x: 1060, y: 695 }; // Top of Grand Gallery
const SUB_END = { x: 1170, y: 1099 }; // Foot of Descending Passage in bedrock

// Chambers
const KINGS = { x: 1148, y: 625, w: 100, h: 70 };
const ANTE = { x: 1078, y: 633, w: 58, h: 62 };
const QUEENS = { x: 1038, y: 755, w: 92, h: 62 };
const SUBTERRANEAN = { x: 1205, y: 1072, w: 150, h: 68 };

// Desert construction ramp on left (north) approach
const RAMP_START = { x: 110, y: 930 };
const RAMP_END = { x: 520, y: 874 };

const CALLOUTS: Callout[] = [
  {
    id: 'gp-relieving',
    number: 1,
    title: '5 Weight-Relieving Chambers & Gabled Roof',
    subtitle: 'Granite beam tiers beneath a limestone chevron arch',
    category: 'Engineering',
    x: 1198,
    y: 495,
    tourZoom: 1.55,
    description:
      'Stacked directly above the King’s Chamber are five low stone compartments capped by massive paired limestone beams angled like an inverted V. Together they divert millions of tons of overhead masonry pressure outward into the pyramid core.',
    funFact:
      'Quarry marks painted in red ochre by Khufu’s work gangs were discovered inside the upper relieving chambers—which were sealed shut and never meant to be seen again.',
    engineeringNote:
      'Forty-three red Aswan granite beams (each 40–70 tons) span the 5.2 m chamber width across five stacked tiers, topped by 14-ton Tura limestone chevron rafters that convert vertical overburden into lateral compressive thrust at ~35°.',
  },
  {
    id: 'gp-kings',
    number: 2,
    title: 'Red Aswan Granite King’s Chamber',
    subtitle: 'Monolithic burial vault & hollowed granite sarcophagus',
    category: 'Structure',
    x: 1216,
    y: 660,
    tourZoom: 1.65,
    description:
      'Unlike the surrounding golden limestone core, the King’s Chamber is built entirely of polished rose-red granite floated 800 km down the Nile from Aswan. Inside stands Khufu’s lidless granite sarcophagus—wider than the doorway, proving it was placed before the roof was sealed.',
    funFact:
      'The chamber’s dimensions follow an exact 2:1 floor ratio (10 × 20 royal cubits, or 5.23 × 10.47 m) with walls five granite courses high.',
    engineeringNote:
      'Aswan granite has a compressive strength near 130–200 MPa (roughly 3–5× Giza nummulitic limestone), resisting tensile cracking under the 9-beam ceiling span.',
  },
  {
    id: 'gp-portcullis',
    number: 3,
    title: 'Granite Portcullis Security Slabs',
    subtitle: 'Rope-lowered vertical stone deadbolts in the Antechamber',
    category: 'Machinery',
    x: 1104,
    y: 654,
    tourZoom: 1.75,
    description:
      'Just outside the King’s Chamber, the narrow Antechamber walls are carved with three pairs of vertical slots. After the burial, workers released heavy hemp ropes to drop three giant granite slabs straight down like guillotine deadbolts, sealing the tomb.',
    funFact:
      'Above the granite grooves sit small cylindrical rock-cut bosses where braided ropes may have wrapped around wooden cross-beams to control the descent.',
    engineeringNote:
      'Each portcullis slab weighed ~2.5–3 tons and slid inside semi-cylindrical granite wainscot grooves; once dropped onto the passage floor, there was no clearance inside the 1.05 m corridor to lever them back up.',
  },
  {
    id: 'gp-gallery',
    number: 4,
    title: '46m Corbelled Grand Gallery',
    subtitle: 'Stepped limestone vault rising at 26° toward the heart',
    category: 'Structure',
    x: 960,
    y: 726,
    tourZoom: 1.5,
    description:
      'After crawling up the cramped 1-meter-high Ascending Passage, visitors burst into the soaring 8.6-meter-high Grand Gallery. Seven overlapping courses of polished limestone step inward overhead to form an acoustic, weight-bearing corbelled vault.',
    funFact:
      'The side ramps along the Gallery floor are cut with 27 pairs of rectangular sockets—likely used to cradle heavy timber cradles or store the granite plug blocks before sealing the Ascending Passage.',
    engineeringNote:
      'Each of the 7 corbelled tiers overhangs the course below by ~7.5 cm, narrowing the 2.09 m floor width to a 1.04 m ceiling gap so lateral masonry loads step down continuously into the side benches.',
  },
  {
    id: 'gp-shafts',
    number: 5,
    title: 'Diagonal Astronomical Star Shafts',
    subtitle: 'Twin narrow ducts aligned with Orion & the Pole Star',
    category: 'Secret',
    x: 1300,
    y: 594,
    tourZoom: 1.45,
    description:
      'Four tiny ~20 cm square tunnels pierce diagonally upward through dozens of stone courses from the King’s and Queen’s Chambers. Rather than simple air vents, their angles point toward circumpolar Thuban (north) and Orion’s Belt (south)—the soul’s celestial highway.',
    funFact:
      'The Queen’s Chamber shafts stop mysteriously inside the masonry behind miniature limestone doors fitted with two tiny copper pins.',
    engineeringNote:
      'Inclined at ~32.6° (King’s North), ~45° (King’s South), and ~39° (Queen’s shafts), the ducts were assembled course-by-course using U-shaped limestone channels capped by flat cover blocks.',
  },
  {
    id: 'gp-subterranean',
    number: 6,
    title: '26° Descending Passage & Subterranean Chamber',
    subtitle: 'Bedrock-carved tunnel & unfinished rough-hewn cavern',
    category: 'Engineering',
    x: 1278,
    y: 1106,
    tourZoom: 1.45,
    description:
      'From the north face entrance, a ruler-straight 105-meter shaft plunges downward at 26° through the core and deep into solid Giza limestone bedrock, ending in a cavernous, strangely unfinished chamber with a jagged vertical pit.',
    funFact:
      'Modern cosmic-ray muon tomography detected a large hidden void roughly 30 meters long directly above the Grand Gallery—still unexplored today!',
    engineeringNote:
      'Carved to within millimeters of a straight line over 105 m at 26°26′ (a 1:2 rise-over-run slope), likely surveyed with wooden A-frame plumb levels and water-trough horizons.',
  },
];

function createPeople(): Person[] {
  return [
    {
      id: 'gp-hemiunu',
      name: 'Hemiunu',
      role: 'Royal Vizier & Architect',
      location: 'North Construction Apron',
      thought: 'Keep the gabled relieving beams aligned—48 meters of limestone still press above!',
      x: 515,
      y: GROUND_Y - 2,
      facing: 1,
      walkPhase: 0.2,
      coatColor: '#f3ece0',
      hatStyle: 'none',
      holdingProp: 'scroll',
    },
    {
      id: 'gp-mason',
      name: 'Khaefre-ankh',
      role: 'Master Granite Mason',
      location: "King's Chamber",
      thought: 'Copper saws and quartz sand polished these Aswan granite joints to a hair’s breadth.',
      x: 1185,
      y: KINGS.y + KINGS.h - 2,
      facing: 1,
      walkPhase: 1.1,
      coatColor: '#c9885b',
      hatStyle: 'none',
      holdingProp: 'wrench',
    },
    {
      id: 'gp-scribe',
      name: 'Merer the Scribe',
      role: 'Royal Quarry Tallyman',
      location: 'Tura Limestone Ramp',
      thought: 'Forty boats of white Tura casing stone arrived from the Nile canal this morning.',
      x: 455,
      y: GROUND_Y - 2,
      facing: -1,
      walkPhase: 0.7,
      coatColor: '#e9dfc7',
      hatStyle: 'none',
      holdingProp: 'scroll',
    },
    {
      id: 'gp-pourer',
      name: 'Nefer-hotep',
      role: 'Sand-Wetting Water Pourer',
      location: 'Sledge Haulage Ramp',
      thought: 'Just the right splash of Nile water stiffens the sand and cuts sledge friction in half!',
      x: 342,
      y: 904,
      facing: -1,
      walkPhase: 0.4,
      coatColor: '#6f96a6',
      hatStyle: 'none',
    },
    {
      id: 'gp-hauler',
      name: 'Djed-khonsu',
      role: 'Sledge Haul Crew Leader',
      location: 'Sledge Haulage Ramp',
      thought: 'Heave together on the drumbeat—this 2.5-ton block glides smoothly over wet sand!',
      x: 392,
      y: 896,
      facing: 1,
      walkPhase: 1.8,
      coatColor: '#b57b52',
      hatStyle: 'none',
    },
    {
      id: 'gp-explorer',
      name: 'Flinders Petrie',
      role: '19th-Century Surveyor',
      location: 'Corbelled Grand Gallery',
      thought: 'Seven corbelled courses above—and the granite plug blocks still choke the passage below.',
      x: 960,
      y: 744,
      facing: 1,
      walkPhase: 2.2,
      coatColor: '#7a6852',
      hatStyle: 'cap',
      hatColor: '#5c4b39',
      holdingProp: 'torch',
    },
    {
      id: 'gp-muon',
      name: 'Dr. Nadia Mansour',
      role: 'Muon-Scan Researcher',
      location: 'North Entrance Platform',
      thought: 'Cosmic-ray emulsion plates confirm a 30-meter Big Void right above the Grand Gallery!',
      x: 590,
      y: GROUND_Y - 2,
      facing: 1,
      walkPhase: 0.9,
      coatColor: '#4a6875',
      hatStyle: 'cap',
      hatColor: '#2f454f',
    },
  ];
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpHex(hexA: string, hexB: string, t: number): string {
  const c = Math.max(0, Math.min(1, t));
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const r = Math.round(lerp((a >> 16) & 255, (b >> 16) & 255, c));
  const g = Math.round(lerp((a >> 8) & 255, (b >> 8) & 255, c));
  const bl = Math.round(lerp(a & 255, b & 255, c));
  return `rgb(${r}, ${g}, ${bl})`;
}

function drawPalmTree(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, night: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  ctx.strokeStyle = night > 0.5 ? '#2b241d' : '#6c5239';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(5, -24, 2, -48);
  ctx.stroke();

  const frondColor = lerpHex('#697c4c', '#293529', night);
  ctx.fillStyle = frondColor;
  ctx.strokeStyle = INK_SOFT;
  ctx.lineWidth = 0.9;
  for (let i = 0; i < 6; i++) {
    const ang = -Math.PI + (i / 5) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(2, -48);
    ctx.quadraticCurveTo(
      2 + Math.cos(ang) * 16,
      -55 + Math.sin(ang) * 8,
      2 + Math.cos(ang) * 26,
      -44 + Math.sin(ang) * 14
    );
    ctx.quadraticCurveTo(2 + Math.cos(ang) * 14, -46, 2, -48);
    ctx.fill();
  }
  ctx.restore();
}

function drawQueenPyramid(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  halfW: number,
  height: number,
  night: number
) {
  ctx.save();
  const topY = baseY - height;
  // Sunlit left slope
  ctx.fillStyle = lerpHex('#ded0b2', '#4c5366', night);
  ctx.beginPath();
  ctx.moveTo(cx - halfW, baseY);
  ctx.lineTo(cx, topY);
  ctx.lineTo(cx + halfW * 0.25, baseY);
  ctx.closePath();
  ctx.fill();

  // Shaded right slope
  ctx.fillStyle = lerpHex('#c4b18b', '#363d4d', night);
  ctx.beginPath();
  ctx.moveTo(cx, topY);
  ctx.lineTo(cx + halfW, baseY);
  ctx.lineTo(cx + halfW * 0.25, baseY);
  ctx.closePath();
  ctx.fill();

  // Horizontal stepped stone lines
  ctx.strokeStyle = 'rgba(51, 40, 31, 0.22)';
  ctx.lineWidth = 0.8;
  for (let sy = topY + 14; sy < baseY; sy += 12) {
    const t = (sy - topY) / height;
    ctx.beginPath();
    ctx.moveTo(cx - halfW * t, sy);
    ctx.lineTo(cx + halfW * t, sy);
    ctx.stroke();
  }

  ctx.strokeStyle = INK_SOFT;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(cx - halfW, baseY);
  ctx.lineTo(cx, topY);
  ctx.lineTo(cx + halfW, baseY);
  ctx.stroke();
  ctx.restore();
}

function drawStarryBackdrop(ctx: CanvasRenderingContext2D, W: number, night: number, elapsed: number) {
  if (night <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = night;

  // Deterministic field of desert stars
  for (let i = 0; i < 110; i++) {
    const sx = ((i * 397.3) % 2160) + 20;
    const sy = ((i * 173.7) % 660) + 24;
    const twinkle = 0.55 + 0.45 * Math.sin(elapsed * (1.8 + (i % 5) * 0.4) + i);
    const r = i % 9 === 0 ? 2.1 : 1.25;
    ctx.fillStyle = `rgba(255, 246, 214, ${twinkle * 0.85})`;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Named Alignment Stars: Thuban (North Pole star c. 2560 BC) & Alnitak (Orion's Belt)
  const thuban = { x: 640, y: 120 };
  const orion = { x: 1680, y: 210 };

  for (const [star, label] of [
    [thuban, 'THUBAN (NORTH POLE STAR)'],
    [orion, 'ALNITAK (ORION’S BELT)'],
  ] as const) {
    const glow = ctx.createRadialGradient(star.x, star.y, 2, star.x, star.y, 24);
    glow.addColorStop(0, 'rgba(255, 245, 196, 0.95)');
    glow.addColorStop(0.4, 'rgba(164, 218, 255, 0.45)');
    glow.addColorStop(1, 'rgba(164, 218, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(star.x, star.y, 24, 0, Math.PI * 2);
    ctx.fill();

    // Four-point star sparkle
    ctx.fillStyle = '#fff9df';
    ctx.beginPath();
    ctx.moveTo(star.x, star.y - 9);
    ctx.lineTo(star.x + 2.2, star.y - 2.2);
    ctx.lineTo(star.x + 9, star.y);
    ctx.lineTo(star.x + 2.2, star.y + 2.2);
    ctx.lineTo(star.x, star.y + 9);
    ctx.lineTo(star.x - 2.2, star.y + 2.2);
    ctx.lineTo(star.x - 9, star.y);
    ctx.lineTo(star.x - 2.2, star.y - 2.2);
    ctx.closePath();
    ctx.fill();

    ctx.font = '600 11px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(244, 236, 214, 0.88)';
    ctx.fillText(label, star.x, star.y - 16);
  }

  // Secondary stars of Orion's Belt next to Alnitak
  for (const [ox, oy] of [
    [1705, 194],
    [1730, 178],
  ]) {
    ctx.fillStyle = 'rgba(240, 245, 255, 0.8)';
    ctx.beginPath();
    ctx.arc(ox, oy, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Subtle horizon glow
  const hGlow = ctx.createLinearGradient(0, GROUND_Y - 120, 0, GROUND_Y);
  hGlow.addColorStop(0, 'rgba(28, 39, 64, 0)');
  hGlow.addColorStop(1, 'rgba(65, 72, 92, 0.35)');
  ctx.fillStyle = hGlow;
  ctx.fillRect(0, GROUND_Y - 120, W, 120);

  ctx.restore();
}

function drawCorridorPolygon(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  halfThick: number,
  fill: string
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * halfThick;
  const ny = (dx / len) * halfThick;

  ctx.fillStyle = fill;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x1 + nx, y1 + ny);
  ctx.lineTo(x2 + nx, y2 + ny);
  ctx.lineTo(x2 - nx, y2 - ny);
  ctx.lineTo(x1 - nx, y1 - ny);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function drawGrandGallery(ctx: CanvasRenderingContext2D) {
  // Floor line from GALLERY_BASE to GALLERY_TOP, height rises perpendicular/vertical ~66px
  const x1 = GALLERY_BASE.x;
  const y1 = GALLERY_BASE.y;
  const x2 = GALLERY_TOP.x;
  const y2 = GALLERY_TOP.y;
  const h = 68;

  // Back recessed gallery limestone wall
  ctx.save();
  ctx.fillStyle = '#d7c39c';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(x1, y1 + 10);
  ctx.lineTo(x2, y2 + 10);
  ctx.lineTo(x2, y2 - h);
  ctx.lineTo(x1, y1 - h);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Clip interior for stepped corbelled vaulting & side bench ramp
  ctx.beginPath();
  ctx.moveTo(x1, y1 + 10);
  ctx.lineTo(x2, y2 + 10);
  ctx.lineTo(x2, y2 - h);
  ctx.lineTo(x1, y1 - h);
  ctx.closePath();
  ctx.clip();

  // 7 overlapping corbelled ceiling tiers sloping parallel to the floor
  for (let tier = 0; tier < 7; tier++) {
    const offsetTop = -h + tier * 5.2;
    ctx.fillStyle = tier % 2 === 0 ? '#9c8360' : '#b29973';
    ctx.strokeStyle = 'rgba(51, 40, 31, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x1 - 4, y1 + offsetTop);
    ctx.lineTo(x2 + 4, y2 + offsetTop);
    ctx.lineTo(x2 + 4, y2 + offsetTop + 5.2);
    ctx.lineTo(x1 - 4, y1 + offsetTop + 5.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Vertical masonry ashlar lines along the back wall
  ctx.strokeStyle = 'rgba(51, 40, 31, 0.18)';
  ctx.lineWidth = 0.9;
  for (let vx = x1 + 18; vx < x2; vx += 22) {
    const t = (vx - x1) / (x2 - x1);
    const vy = lerp(y1, y2, t);
    ctx.beginPath();
    ctx.moveTo(vx, vy + 10);
    ctx.lineTo(vx, vy - h + 34);
    ctx.stroke();
  }

  // Lower side ramp bench with socket notches
  ctx.fillStyle = '#a8906c';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x1, y1 + 10);
  ctx.lineTo(x2, y2 + 10);
  ctx.lineTo(x2, y2 - 6);
  ctx.lineTo(x1, y1 - 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 27-socket slots represented along the side ramp
  ctx.fillStyle = '#534131';
  for (let i = 0; i < 12; i++) {
    const t = (i + 0.5) / 12;
    const sx = lerp(x1 + 8, x2 - 8, t);
    const sy = lerp(y1, y2, t) + 1;
    ctx.fillRect(sx - 2, sy - 2, 4, 4);
  }

  ctx.restore();
}

function drawRelievingChambersAndGable(ctx: CanvasRenderingContext2D) {
  const x = KINGS.x;
  const w = KINGS.w;
  const topOfKings = KINGS.y; // 625

  // 5 stacked weight-relieving chambers (Davidson's -> Campbell's)
  const tierH = 22;
  const beamH = 6;
  const totalTier = tierH + beamH; // 28px per tier => 5 tiers = 140px => top at y = 485

  for (let i = 0; i < 5; i++) {
    const floorY = topOfKings - i * totalTier;
    const beamY = floorY - beamH;
    const chamberY = beamY - tierH;

    // Massive horizontal red Aswan granite ceiling monolith
    drawMasonryRect(ctx, x - 6, beamY, w + 12, beamH + 2, '#a85f4b', 8, 22);

    // Relieving void chamber above beam
    drawCutawayChamber(ctx, x, chamberY, w, tierH, '#4f3f33', '#3b2e24');

    // Rough-dressed upper stone bumps (authentic unfinished tops of granite beams)
    ctx.fillStyle = '#8b4e3e';
    for (let bx = x + 6; bx < x + w - 8; bx += 16) {
      ctx.fillRect(bx, beamY - 2.5, 9, 2.5);
    }
  }

  const gableBaseY = topOfKings - 5 * totalTier; // 485
  const apexX = x + w * 0.5;
  const apexY = gableBaseY - 46; // 439

  // Inner triangular void under the gabled limestone beams
  ctx.fillStyle = '#47392e';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x - 4, gableBaseY);
  ctx.lineTo(apexX, apexY + 12);
  ctx.lineTo(x + w + 4, gableBaseY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Giant paired gabled (inverted-V) Tura limestone chevron rafters (two stacked courses!)
  for (let layer = 0; layer < 2; layer++) {
    const dy = -layer * 14;
    ctx.fillStyle = layer === 0 ? '#e6d9be' : '#dfd0b1';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;

    // Left chevron beam
    ctx.beginPath();
    ctx.moveTo(x - 18, gableBaseY + 6 + dy);
    ctx.lineTo(apexX, apexY + 10 + dy);
    ctx.lineTo(apexX, apexY - 4 + dy);
    ctx.lineTo(x - 22, gableBaseY - 8 + dy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Right chevron beam
    ctx.beginPath();
    ctx.moveTo(x + w + 18, gableBaseY + 6 + dy);
    ctx.lineTo(apexX, apexY + 10 + dy);
    ctx.lineTo(apexX, apexY - 4 + dy);
    ctx.lineTo(x + w + 22, gableBaseY - 8 + dy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
}

function drawLoadStressOverlay(ctx: CanvasRenderingContext2D, elapsed: number) {
  ctx.save();
  const apexX = KINGS.x + KINGS.w * 0.5;
  const gableApexY = 439;

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Faint compressive glow over the chevron roof
  const glow = ctx.createRadialGradient(apexX, gableApexY + 10, 10, apexX, gableApexY + 35, 175);
  glow.addColorStop(0, 'rgba(219, 108, 42, 0.22)');
  glow.addColorStop(1, 'rgba(219, 108, 42, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(apexX, gableApexY + 35, 175, 0, Math.PI * 2);
  ctx.fill();

  // 1. Vertical downward overburden arrows from upper pyramid peak -> gable apex
  for (let i = 0; i < 3; i++) {
    const xOff = (i - 1) * 26;
    const progress = (elapsed * 0.55 + i * 0.33) % 1;
    const yStart = 285;
    const yEnd = 415;
    const ay = lerp(yStart, yEnd, progress);
    const alpha = Math.sin(progress * Math.PI) * 0.85;

    ctx.strokeStyle = `rgba(214, 82, 34, ${alpha})`;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(apexX + xOff, ay - 22);
    ctx.lineTo(apexX + xOff, ay);
    ctx.lineTo(apexX + xOff - 5, ay - 7);
    ctx.moveTo(apexX + xOff, ay);
    ctx.lineTo(apexX + xOff + 5, ay - 7);
    ctx.stroke();
  }

  // 2. Deflected stress paths splitting along the chevron beams & routing cleanly around King's Chamber!
  for (const dir of [-1, 1] as const) {
    // Dashed guide trajectory around the relieving stack and King's Chamber
    ctx.strokeStyle = 'rgba(214, 82, 34, 0.28)';
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.moveTo(apexX + dir * 6, 428);
    ctx.quadraticCurveTo(apexX + dir * 72, 468, apexX + dir * 92, 540);
    ctx.quadraticCurveTo(apexX + dir * 102, 635, apexX + dir * 108, 720);
    ctx.stroke();
    ctx.setLineDash([]);

    // Moving animated force pulses along each side arc
    for (let k = 0; k < 3; k++) {
      const t = (elapsed * 0.52 + k * 0.33) % 1;
      const alpha = Math.sin(t * Math.PI) * 0.92;
      // Piecewise parametric curve around the chamber
      let px = apexX;
      let py = 428;
      let dx = dir * 1;
      let dy = 0.6;
      if (t < 0.35) {
        const u = t / 0.35;
        px = lerp(apexX + dir * 6, apexX + dir * 82, u);
        py = lerp(428, 495, u);
        dx = dir * 76;
        dy = 67;
      } else {
        const u = (t - 0.35) / 0.65;
        px = lerp(apexX + dir * 82, apexX + dir * 106, u);
        py = lerp(495, 718, u);
        dx = dir * 24;
        dy = 223;
      }
      const len = Math.hypot(dx, dy) || 1;
      const ux = dx / len;
      const uy = dy / len;
      const nx = -uy;
      const ny = ux;

      ctx.strokeStyle = `rgba(222, 86, 36, ${alpha})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px - ux * 20, py - uy * 20);
      ctx.lineTo(px, py);
      ctx.lineTo(px - ux * 8 + nx * 5.5, py - uy * 8 + ny * 5.5);
      ctx.moveTo(px, py);
      ctx.lineTo(px - ux * 8 - nx * 5.5, py - uy * 8 - ny * 5.5);
      ctx.stroke();
    }
  }

  // Calm load-free shield indicator inside King's Chamber ceiling
  ctx.fillStyle = 'rgba(92, 152, 118, 0.14)';
  ctx.fillRect(KINGS.x + 6, KINGS.y + 6, KINGS.w - 12, KINGS.h - 12);

  ctx.restore();
}

function drawStarShaftsAndBeams(
  ctx: CanvasRenderingContext2D,
  night: number,
  elapsed: number
) {
  // King's North Shaft (to Thuban) & South Shaft (to Orion)
  const kNorthStart = { x: KINGS.x + 14, y: KINGS.y + 38 };
  const kNorthEnd = { x: 896, y: 503 }; // Pierces north face
  const kSouthStart = { x: KINGS.x + KINGS.w - 14, y: KINGS.y + 38 };
  const kSouthEnd = { x: 1365, y: 530 }; // Pierces south face

  // Queen's Shafts (stop mysteriously short of outer faces!)
  const qNorthStart = { x: QUEENS.x + 14, y: QUEENS.y + 30 };
  const qNorthEnd = { x: 856, y: 620 };
  const qSouthStart = { x: QUEENS.x + QUEENS.w - 14, y: QUEENS.y + 30 };
  const qSouthEnd = { x: 1358, y: 585 };

  // Draw the stone cutaway ducts
  drawCorridorPolygon(ctx, kNorthStart.x, kNorthStart.y, kNorthEnd.x, kNorthEnd.y, 4, '#3d3026');
  drawCorridorPolygon(ctx, kSouthStart.x, kSouthStart.y, kSouthEnd.x, kSouthEnd.y, 4, '#3d3026');
  drawCorridorPolygon(ctx, qNorthStart.x, qNorthStart.y, qNorthEnd.x, qNorthEnd.y, 3.5, '#46382d');
  drawCorridorPolygon(ctx, qSouthStart.x, qSouthStart.y, qSouthEnd.x, qSouthEnd.y, 3.5, '#46382d');

  // Tiny Gantenbrink limestone door markers at ends of Queen's shafts
  ctx.fillStyle = '#e8dcc3';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1;
  ctx.fillRect(qNorthEnd.x - 3, qNorthEnd.y - 4, 6, 8);
  ctx.strokeRect(qNorthEnd.x - 3, qNorthEnd.y - 4, 6, 8);
  ctx.fillRect(qSouthEnd.x - 3, qSouthEnd.y - 4, 6, 8);
  ctx.strokeRect(qSouthEnd.x - 3, qSouthEnd.y - 4, 6, 8);

  // Starlight Beams when Star-Shaft Night Alignment is active!
  if (night > 0.04) {
    ctx.save();
    ctx.globalAlpha = night;
    const pulse = 0.78 + 0.22 * Math.sin(elapsed * 2.5);

    for (const [start, end, skyPt] of [
      [kNorthStart, kNorthEnd, { x: 640, y: 120 }],
      [kSouthStart, kSouthEnd, { x: 1680, y: 210 }],
    ] as const) {
      // Celestial beam from star in sky down to shaft opening
      const beamGrad = ctx.createLinearGradient(skyPt.x, skyPt.y, end.x, end.y);
      beamGrad.addColorStop(0, 'rgba(182, 224, 255, 0.52)');
      beamGrad.addColorStop(1, 'rgba(255, 234, 165, 0.72)');

      ctx.strokeStyle = beamGrad;
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(skyPt.x, skyPt.y);
      ctx.lineTo(end.x, end.y);
      ctx.stroke();

      // Inner bright core ray all the way down the shaft into King's Chamber
      ctx.strokeStyle = `rgba(255, 246, 198, ${0.86 * pulse})`;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(skyPt.x, skyPt.y);
      ctx.lineTo(end.x, end.y);
      ctx.lineTo(start.x, start.y);
      ctx.stroke();

      // Traveling starlight motes down the shaft
      for (let m = 0; m < 4; m++) {
        const t = (elapsed * 0.45 + m * 0.25) % 1;
        const mx = lerp(end.x, start.x, t);
        const my = lerp(end.y, start.y, t);
        ctx.fillStyle = '#fff9da';
        ctx.beginPath();
        ctx.arc(mx, my, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Soft golden starlight pool inside the King's Chamber
    const kGlow = ctx.createRadialGradient(
      KINGS.x + KINGS.w * 0.5,
      KINGS.y + KINGS.h * 0.5,
      4,
      KINGS.x + KINGS.w * 0.5,
      KINGS.y + KINGS.h * 0.5,
      58
    );
    kGlow.addColorStop(0, `rgba(255, 239, 175, ${0.42 * pulse})`);
    kGlow.addColorStop(1, 'rgba(255, 239, 175, 0)');
    ctx.fillStyle = kGlow;
    ctx.fillRect(KINGS.x, KINGS.y, KINGS.w, KINGS.h);

    ctx.restore();
  }
}

function drawAntechamberPortcullis(ctx: CanvasRenderingContext2D, progress: number) {
  // Three red granite portcullis slabs inside vertical slots in Antechamber
  const floorY = ANTE.y + ANTE.h - 4; // 691
  const slabW = 10;
  const slabH = 26;
  const slotX = [ANTE.x + 10, ANTE.x + 25, ANTE.x + 40];

  for (const sx of slotX) {
    // Carved vertical granite guide groove
    ctx.fillStyle = '#5a3b2e';
    ctx.fillRect(sx - 1.5, ANTE.y + 4, slabW + 3, ANTE.h - 8);

    // Raised y = ANTE.y + 8 (leaves corridor open underneath); Dropped y = floorY - slabH
    const raisedY = ANTE.y + 8;
    const droppedY = floorY - slabH;
    const sy = lerp(raisedY, droppedY, progress);

    // Lowering hemp ropes from upper roller bosses
    ctx.strokeStyle = '#c8aa74';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(sx + 2, ANTE.y + 4);
    ctx.lineTo(sx + 2, sy);
    ctx.moveTo(sx + slabW - 2, ANTE.y + 4);
    ctx.lineTo(sx + slabW - 2, sy);
    ctx.stroke();

    // Red granite portcullis slab
    ctx.fillStyle = '#9e5342';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.fillRect(sx, sy, slabW, slabH);
    ctx.strokeRect(sx, sy, slabW, slabH);

    // Granite speckle highlight
    ctx.fillStyle = 'rgba(235, 195, 175, 0.32)';
    ctx.fillRect(sx + 2, sy + 3, 2, slabH - 6);
  }
}

function drawConstructionRampAndSledge(
  ctx: CanvasRenderingContext2D,
  sledgePhase: number,
  hauling: boolean,
  elapsed: number,
  night: number
) {
  ctx.save();

  // Nile desert mudbrick & limestone haulage ramp on north approach
  ctx.fillStyle = lerpHex('#cfb68a', '#595046', night);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(RAMP_START.x, RAMP_START.y);
  ctx.lineTo(RAMP_END.x, RAMP_END.y);
  ctx.lineTo(RAMP_END.x, GROUND_Y);
  ctx.lineTo(RAMP_START.x, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Horizontal mudbrick courses on ramp cutaway face
  ctx.strokeStyle = 'rgba(51, 40, 31, 0.2)';
  ctx.lineWidth = 0.8;
  for (let ry = GROUND_Y - 12; ry > RAMP_END.y + 6; ry -= 12) {
    const t = (GROUND_Y - ry) / (GROUND_Y - RAMP_END.y);
    const sx = lerp(RAMP_START.x, RAMP_END.x, t);
    ctx.beginPath();
    ctx.moveTo(sx, ry);
    ctx.lineTo(RAMP_END.x, ry);
    ctx.stroke();
  }

  // Sledge position along the ramp (ping-pong or smooth loop up the ramp)
  const rampT = 0.22 + 0.56 * sledgePhase;
  const sx = lerp(RAMP_START.x, RAMP_END.x, rampT);
  const sy = lerp(RAMP_START.y, RAMP_END.y, rampT);
  const rampAngle = Math.atan2(RAMP_END.y - RAMP_START.y, RAMP_END.x - RAMP_START.x);

  // Darkened wet-sand slick strip directly ahead of the sledge runners!
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(rampAngle);
  ctx.fillStyle = lerpHex('#8f6e47', '#352b22', night);
  ctx.beginPath();
  ctx.ellipse(38, 1, 34, 3.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wooden cedar sledge runners + crossbars
  ctx.fillStyle = '#755032';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-24, -1);
  ctx.lineTo(26, -1);
  ctx.quadraticCurveTo(33, -2, 35, -7);
  ctx.lineTo(31, -8);
  ctx.quadraticCurveTo(29, -4, 24, -4);
  ctx.lineTo(-24, -4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Heavy 2.5-ton dressed limestone block strapped onto sledge
  drawMasonryRect(ctx, -18, -32, 38, 28, lerpHex('#e7dcc3', '#7e796f', night), 14, 19);

  // Rope lashing around the stone block + haul rope extending ahead
  ctx.strokeStyle = '#9c7c4e';
  ctx.lineWidth = 1.8;
  ctx.strokeRect(-14, -32, 30, 28);
  ctx.beginPath();
  ctx.moveTo(31, -5);
  ctx.lineTo(95, -9);
  ctx.stroke();
  ctx.restore();

  // Water splash arc from the water-pourer when actively wetting sand
  if (hauling) {
    const pourX = sx + 56;
    const pourY = sy - 14;
    ctx.strokeStyle = 'rgba(116, 179, 194, 0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pourX, pourY);
    ctx.quadraticCurveTo(pourX - 10, pourY + 4, pourX - 16, sy - 1 + Math.sin(elapsed * 12) * 1.5);
    ctx.stroke();
  }

  ctx.restore();
}

export const greatPyramidScene: SceneDefinition = {
  id: 'great-pyramid',
  title: 'Great Pyramid of Giza',
  shortTitle: 'GREAT PYRAMID',
  continent: 'africa',
  country: 'Egypt',
  categories: ['Architecture', 'Structure'],
  sortOrder: 20,
  emblemSvg: `<svg viewBox="0 0 180 90" width="100%" height="90" style="display:block"><rect x="0" y="74" width="180" height="16" fill="#9c7e59"/><polygon points="24,74 90,12 156,74" fill="#d9c69e" stroke="#33281f" stroke-width="1.4"/><polygon points="75,26 90,12 105,26" fill="#f3ede0" stroke="#33281f" stroke-width="1"/><polygon points="84,18 90,12 96,18" fill="#d9aa42" stroke="#33281f" stroke-width="0.9"/><line x1="42" y1="62" x2="72" y2="54" stroke="#33281f" stroke-width="2.6"/><line x1="68" y1="56" x2="86" y2="46" stroke="#33281f" stroke-width="4.2"/><rect x="88" y="42" width="16" height="10" fill="#a35b49" stroke="#33281f" stroke-width="1"/><polyline points="86,38 96,30 106,38" fill="none" stroke="#33281f" stroke-width="1.5"/></svg>`,
  era: 'Old Kingdom · c. 2560 BC',
  location: 'Giza Plateau, Egypt',
  tagline: 'Corbelled Grand Gallery, granite portcullis seals, and five weight-relieving chambers.',
  palette: ['#e8dec4', '#cfa972', '#8f6944'],
  worldWidth: 2200,
  worldHeight: 1250,
  defaultFocus: { x: 1100, y: 640, zoom: 0.72 },
  callouts: CALLOUTS,
  actions: [
    {
      id: 'toggle-stress',
      label: 'Load-Diversion Stress Lines',
      description: 'Animate overhead stone weight splitting at the gabled roof around the King’s Chamber.',
      icon: 'heat',
      isActive: (s) => Boolean((s as unknown as GreatPyramidState).showStressLines),
    },
    {
      id: 'toggle-portcullis',
      label: 'Drop Portcullis Deadbolts',
      description: 'Slide the three giant red granite slabs down on ropes to seal the King’s Chamber.',
      icon: 'anchor',
      isActive: (s) => Boolean((s as unknown as GreatPyramidState).portcullisDropped),
    },
    {
      id: 'toggle-stars',
      label: 'Star-Shaft Night Alignment',
      description: 'Switch to desert night sky showing Orion & Thuban starlight beaming down the shafts.',
      icon: 'lamp',
      isActive: (s) => Boolean((s as unknown as GreatPyramidState).starNightMode),
    },
    {
      id: 'toggle-workers',
      label: 'Wet-Sand Sledge Haulers',
      description: 'Animate builders wetting desert sand ahead of wooden runners to halve haul friction.',
      icon: 'lift',
      isActive: (s) => Boolean((s as unknown as GreatPyramidState).workersHauling),
    },
  ],
  createState: () => {
    const state: GreatPyramidState = {
      showStressLines: true,
      portcullisDropped: false,
      portcullisProgress: 0,
      starNightMode: false,
      nightBlend: 0,
      workersHauling: true,
      sledgePhase: 0.35,
      dust: [],
      people: createPeople(),
    };
    return state as unknown as Record<string, unknown>;
  },
  triggerAction: (raw, actionId) => {
    const s = raw as unknown as GreatPyramidState;
    if (actionId === 'toggle-stress') {
      s.showStressLines = !s.showStressLines;
      soundEngine.playClick();
    } else if (actionId === 'toggle-portcullis') {
      s.portcullisDropped = !s.portcullisDropped;
      if (s.portcullisDropped) soundEngine.playBoom();
      else soundEngine.playClick();
    } else if (actionId === 'toggle-stars') {
      s.starNightMode = !s.starNightMode;
      if (s.starNightMode) soundEngine.playBell();
      else soundEngine.playClick();
    } else if (actionId === 'toggle-workers') {
      s.workersHauling = !s.workersHauling;
      if (s.workersHauling) soundEngine.playSteam();
      else soundEngine.playClick();
    }
  },
  getPeople: (raw) => (raw as unknown as GreatPyramidState).people,
  update: (raw, dt, elapsed) => {
    const s = raw as unknown as GreatPyramidState;

    // Smooth portcullis granite slab animation
    const targetPort = s.portcullisDropped ? 1 : 0;
    s.portcullisProgress += (targetPort - s.portcullisProgress) * Math.min(1, dt * 3.5);

    // Smooth day/night starlight transition
    const targetNight = s.starNightMode ? 1 : 0;
    s.nightBlend += (targetNight - s.nightBlend) * Math.min(1, dt * 2.8);

    // Sledge haulers along the desert ramp
    if (s.workersHauling) {
      s.sledgePhase = (s.sledgePhase + dt * 0.085) % 1;
      if (Math.random() < dt * 7) {
        const rampT = 0.22 + 0.56 * s.sledgePhase;
        const sx = lerp(RAMP_START.x, RAMP_END.x, rampT);
        const sy = lerp(RAMP_START.y, RAMP_END.y, rampT);
        s.dust.push({
          x: sx - 12 + Math.random() * 20,
          y: sy - 2,
          vx: -14 - Math.random() * 14,
          vy: -8 - Math.random() * 10,
          life: 0,
          maxLife: 1.4 + Math.random() * 0.6,
          r: 3 + Math.random() * 4,
        });
      }
    }

    for (let i = s.dust.length - 1; i >= 0; i--) {
      const d = s.dust[i];
      d.life += dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.r += dt * 4;
      if (d.life >= d.maxLife) s.dust.splice(i, 1);
    }

    // Update animated people positions & thoughts
    const rampT = 0.22 + 0.56 * s.sledgePhase;
    const sledgeX = lerp(RAMP_START.x, RAMP_END.x, rampT);
    const sledgeY = lerp(RAMP_START.y, RAMP_END.y, rampT);

    for (const p of s.people) {
      if (p.id === 'gp-pourer') {
        p.x = sledgeX + 58;
        p.y = sledgeY - 6;
        p.walkPhase += s.workersHauling ? dt * 4.2 : 0;
        p.thought = s.workersHauling
          ? 'Just the right splash of Nile water stiffens the sand and cuts sledge friction in half!'
          : 'Pausing for fresh water jars from the Nile canal crew.';
      } else if (p.id === 'gp-hauler') {
        p.x = sledgeX + 94;
        p.y = sledgeY - 12;
        p.walkPhase += s.workersHauling ? dt * 5.2 : 0;
        p.thought = s.workersHauling
          ? 'Heave together on the drumbeat—this 2.5-ton block glides smoothly over wet sand!'
          : 'Catching our breath on the limestone ramp before the next pull.';
      } else if (p.id === 'gp-explorer') {
        const galT = 0.5 + 0.35 * Math.sin(elapsed * 0.35);
        p.x = lerp(GALLERY_BASE.x + 15, GALLERY_TOP.x - 15, galT);
        p.y = lerp(GALLERY_BASE.y, GALLERY_TOP.y, galT) - 2;
        p.facing = Math.cos(elapsed * 0.35) >= 0 ? 1 : -1;
        p.walkPhase += dt * 3.2;
        p.thought = s.starNightMode
          ? 'Starlight from Orion and Thuban shines straight through the shaft ducts tonight!'
          : 'Seven corbelled courses above—and the granite plug blocks still choke the passage below.';
      } else if (p.id === 'gp-mason') {
        p.x = KINGS.x + 48 + Math.sin(elapsed * 0.5) * 18;
        p.facing = Math.cos(elapsed * 0.5) >= 0 ? 1 : -1;
        p.walkPhase += dt * 2.6;
        p.thought = s.portcullisDropped
          ? 'All three red granite portcullis deadbolts are dropped—the King’s Chamber is sealed!'
          : 'Copper saws and quartz sand polished these Aswan granite joints to a hair’s breadth.';
      } else if (p.id === 'gp-hemiunu') {
        p.x = 515 + Math.sin(elapsed * 0.4) * 10;
        p.walkPhase += dt * 1.8;
        p.thought = s.showStressLines
          ? 'Watch how the gabled limestone rafters divert overhead weight cleanly around the chamber!'
          : 'Keep the gabled relieving beams aligned—48 meters of limestone still press above!';
      }
    }
  },
  draw: (ctx, raw, elapsed, options) => {
    const s = raw as unknown as GreatPyramidState;
    const W = 2200;
    const H = 1250;
    const night = s.nightBlend;

    // 1. Blended Desert Parchment Day -> Starry Night Sky
    drawPaperSky(
      ctx,
      W,
      H,
      lerpHex('#d9d1bc', '#161f32', night),
      lerpHex('#eae0c6', '#222d44', night),
      lerpHex('#f2ead7', '#354156', night)
    );
    drawStarryBackdrop(ctx, W, night, elapsed);

    if (night < 0.85) {
      const cloudAlpha = 0.42 * (1 - night);
      drawCloud(ctx, ((260 + elapsed * 3.8) % 2450) - 120, 155, 1.5, cloudAlpha);
      drawCloud(ctx, ((1560 + elapsed * 3.2) % 2450) - 120, 195, 1.4, cloudAlpha * 0.9);
    }

    // Distant Nile Valley ribbon & desert horizon behind right side
    ctx.fillStyle = lerpHex('#dccaa6', '#4a4741', night);
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    ctx.quadraticCurveTo(300, GROUND_Y - 26, 620, GROUND_Y);
    ctx.lineTo(1680, GROUND_Y);
    ctx.quadraticCurveTo(1920, GROUND_Y - 22, W, GROUND_Y - 6);
    ctx.lineTo(W, GROUND_Y);
    ctx.closePath();
    ctx.fill();

    // Soft Nile water strip on far right horizon
    drawWaterBand(
      ctx,
      1935,
      GROUND_Y - 12,
      265,
      12,
      elapsed,
      lerpHex('#87aeb3', '#2d4757', night),
      lerpHex('#658d94', '#1d3240', night)
    );

    // Flanking Queen Pyramids (G1-a, G1-b) on the south (right) plateau
    drawQueenPyramid(ctx, 1825, GROUND_Y, 108, 128, night);
    drawQueenPyramid(ctx, 2005, GROUND_Y, 84, 98, night);
    drawPalmTree(ctx, 1958, GROUND_Y, 0.95, night);
    drawPalmTree(ctx, 2118, GROUND_Y, 1.1, night);
    drawPalmTree(ctx, 64, GROUND_Y, 0.85, night);

    // 2. Giza Limestone Bedrock Cutaway Strata beneath the pyramid base
    ctx.fillStyle = lerpHex('#b49b76', '#4c4134', night);
    ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);
    ctx.fillStyle = lerpHex('#9c825d', '#3e3429', night);
    ctx.fillRect(0, GROUND_Y + 95, W, H - (GROUND_Y + 95));
    ctx.fillStyle = lerpHex('#826a4a', '#312920', night);
    ctx.fillRect(0, GROUND_Y + 210, W, H - (GROUND_Y + 210));

    // Geological strata ink lines
    ctx.strokeStyle = 'rgba(51, 40, 31, 0.22)';
    ctx.lineWidth = 1.1;
    for (let sy = GROUND_Y + 32; sy < H; sy += 34) {
      ctx.beginPath();
      ctx.moveTo(0, sy);
      for (let sx = 120; sx <= W; sx += 120) {
        ctx.lineTo(sx, sy + Math.sin(sx * 0.012 + sy) * 3.5);
      }
      ctx.stroke();
    }

    // 3. Main Great Pyramid Silhouette & Layered Limestone Core Masonry
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(PYR_CX - BASE_HALF, GROUND_Y);
    ctx.lineTo(PYR_CX, PEAK_Y);
    ctx.lineTo(PYR_CX + BASE_HALF, GROUND_Y);
    ctx.closePath();
    ctx.fillStyle = lerpHex('#decba3', '#6e665a', night);
    ctx.fill();
    ctx.clip();

    // Horizontal limestone masonry courses + vertical stone joints
    const courseH = 16;
    ctx.strokeStyle = 'rgba(51, 40, 31, 0.17)';
    ctx.lineWidth = 0.9;
    let row = 0;
    for (let y = PEAK_Y + 18; y < GROUND_Y; y += courseH) {
      // Subtle tonal variation per course
      if (row % 3 === 0) {
        ctx.fillStyle = night > 0.5 ? 'rgba(20, 22, 28, 0.12)' : 'rgba(145, 112, 68, 0.08)';
        ctx.fillRect(PYR_CX - BASE_HALF, y, BASE_HALF * 2, courseH);
      }
      ctx.beginPath();
      ctx.moveTo(PYR_CX - BASE_HALF, y);
      ctx.lineTo(PYR_CX + BASE_HALF, y);
      ctx.stroke();

      const lx = leftFaceX(y);
      const rx = rightFaceX(y);
      const offset = (row % 2) * 14;
      for (let bx = Math.floor(lx / 28) * 28 + offset; bx < rx; bx += 28) {
        ctx.beginPath();
        ctx.moveTo(bx, y);
        ctx.lineTo(bx, y + courseH);
        ctx.stroke();
      }
      row++;
    }

    // White Tura Limestone Casing Remnant near the summit (y = 218..342)
    ctx.fillStyle = lerpHex('#f3ede0', '#969696', night);
    ctx.beginPath();
    ctx.moveTo(PYR_CX, PEAK_Y);
    ctx.lineTo(rightFaceX(342), 342);
    ctx.lineTo(PYR_CX + 26, 336);
    ctx.lineTo(PYR_CX - 18, 344);
    ctx.lineTo(leftFaceX(332), 332);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK_SOFT;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Golden Electrum Pyramidion Capstone at the apex (y = 218..258)
    const capGrad = ctx.createLinearGradient(PYR_CX - 30, PEAK_Y, PYR_CX + 30, 258);
    capGrad.addColorStop(0, lerpHex('#f4d274', '#b89b4d', night));
    capGrad.addColorStop(1, lerpHex('#c49031', '#7d5f26', night));
    ctx.fillStyle = capGrad;
    ctx.beginPath();
    ctx.moveTo(PYR_CX, PEAK_Y);
    ctx.lineTo(rightFaceX(258), 258);
    ctx.lineTo(leftFaceX(258), 258);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.stroke();

    // Intact lower Tura limestone casing wedge blocks along base left & right slopes
    ctx.fillStyle = lerpHex('#f1ead9', '#8a8984', night);
    for (const [bx, dir] of [
      [PYR_CX - BASE_HALF, 1],
      [PYR_CX + BASE_HALF, -1],
    ] as const) {
      ctx.beginPath();
      ctx.moveTo(bx, GROUND_Y);
      ctx.lineTo(bx + dir * 42, GROUND_Y);
      ctx.lineTo(bx + dir * 42, GROUND_Y - 30);
      ctx.lineTo(bx + dir * 24, GROUND_Y - 30);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();

    // Outer Pyramid Contour Outline (stepped silhouette feel + crisp border)
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(PYR_CX - BASE_HALF, GROUND_Y);
    ctx.lineTo(PYR_CX, PEAK_Y);
    ctx.lineTo(PYR_CX + BASE_HALF, GROUND_Y);
    ctx.closePath();
    ctx.stroke();

    // 4. Internal Cutaway Architecture!
    // 4a. Descending Passage from North Entrance -> Bedrock -> Subterranean Chamber
    drawCorridorPolygon(ctx, ENTRANCE.x - 4, ENTRANCE.y, SUB_END.x, SUB_END.y, 11, '#584638');
    drawCorridorPolygon(ctx, SUB_END.x - 4, SUB_END.y, SUBTERRANEAN.x + 4, SUB_END.y, 11, '#584638');

    // Unfinished Subterranean Chamber in solid Giza bedrock
    drawCutawayChamber(
      ctx,
      SUBTERRANEAN.x,
      SUBTERRANEAN.y,
      SUBTERRANEAN.w,
      SUBTERRANEAN.h,
      '#47382d',
      '#35281f'
    );
    // Rough-hewn jagged pit & unfinished bedrock floor
    ctx.fillStyle = '#2d221b';
    ctx.beginPath();
    ctx.moveTo(SUBTERRANEAN.x + 28, SUBTERRANEAN.y + SUBTERRANEAN.h - 4);
    ctx.lineTo(SUBTERRANEAN.x + 38, SUBTERRANEAN.y + SUBTERRANEAN.h + 18);
    ctx.lineTo(SUBTERRANEAN.x + 68, SUBTERRANEAN.y + SUBTERRANEAN.h + 20);
    ctx.lineTo(SUBTERRANEAN.x + 76, SUBTERRANEAN.y + SUBTERRANEAN.h - 4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.stroke();

    // Original Entrance gabled limestone lintels on the north slope
    ctx.fillStyle = lerpHex('#ece2cc', '#8b8375', night);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(ENTRANCE.x - 18, ENTRANCE.y - 4);
    ctx.lineTo(ENTRANCE.x - 2, ENTRANCE.y - 26);
    ctx.lineTo(ENTRANCE.x + 14, ENTRANCE.y - 10);
    ctx.lineTo(ENTRANCE.x - 18, ENTRANCE.y - 4);
    ctx.fill();
    ctx.stroke();

    // 4b. Escape / Well Shaft descending steeply from Grand Gallery base to lower Descending Passage
    ctx.strokeStyle = '#4c3c2f';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(GALLERY_BASE.x - 6, GALLERY_BASE.y + 8);
    ctx.bezierCurveTo(910, 910, 1015, 980, 1110, 1070);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(GALLERY_BASE.x - 10, GALLERY_BASE.y + 8);
    ctx.bezierCurveTo(906, 910, 1011, 980, 1106, 1070);
    ctx.stroke();

    // 4c. 26° Ascending Passage + 3 Red Aswan Granite Plug Stones
    drawCorridorPolygon(ctx, JUNCTION.x, JUNCTION.y, GALLERY_BASE.x, GALLERY_BASE.y, 11, '#5d4b3c');
    for (let p = 0; p < 3; p++) {
      const t1 = 0.08 + p * 0.14;
      const t2 = t1 + 0.12;
      const px1 = lerp(JUNCTION.x, GALLERY_BASE.x, t1);
      const py1 = lerp(JUNCTION.y, GALLERY_BASE.y, t1);
      const px2 = lerp(JUNCTION.x, GALLERY_BASE.x, t2);
      const py2 = lerp(JUNCTION.y, GALLERY_BASE.y, t2);
      drawCorridorPolygon(ctx, px1, py1, px2, py2, 9.5, '#a15643');
    }

    // 4d. Horizontal Tunnel & Gabled Queen's Chamber
    drawCorridorPolygon(ctx, GALLERY_BASE.x, GALLERY_BASE.y, QUEENS.x + 4, GALLERY_BASE.y, 9, '#624e3e');
    // Gabled Queen's Chamber roof
    ctx.fillStyle = '#d7c5a1';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(QUEENS.x, QUEENS.y);
    ctx.lineTo(QUEENS.x + QUEENS.w * 0.5, QUEENS.y - 24);
    ctx.lineTo(QUEENS.x + QUEENS.w, QUEENS.y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawCutawayChamber(ctx, QUEENS.x, QUEENS.y, QUEENS.w, QUEENS.h, '#dfd0b0', '#967c5c');
    // Corbelled eastern niche on right wall of Queen's Chamber
    ctx.fillStyle = '#6f5945';
    ctx.fillRect(QUEENS.x + QUEENS.w - 14, QUEENS.y + 18, 12, 36);
    ctx.strokeRect(QUEENS.x + QUEENS.w - 14, QUEENS.y + 18, 12, 36);

    // 4e. The Corbelled Grand Gallery
    drawGrandGallery(ctx);

    // 4f. Short passage -> Antechamber & 3 Granite Portcullis Slabs -> King's Chamber
    drawCorridorPolygon(ctx, GALLERY_TOP.x - 4, GALLERY_TOP.y - 4, ANTE.x + 4, GALLERY_TOP.y - 4, 9, '#5e4b3c');
    drawCutawayChamber(ctx, ANTE.x, ANTE.y, ANTE.w, ANTE.h, '#9b634e', '#6f4c3c');
    drawAntechamberPortcullis(ctx, s.portcullisProgress);

    // Short connecting duct Antechamber -> King's Chamber
    drawCorridorPolygon(ctx, ANTE.x + ANTE.w - 2, GALLERY_TOP.y - 4, KINGS.x + 4, GALLERY_TOP.y - 4, 9, '#684437');

    // 4g. Red Aswan Granite King's Chamber + Sarcophagus
    drawMasonryRect(ctx, KINGS.x - 6, KINGS.y - 6, KINGS.w + 12, KINGS.h + 12, '#995341', 14, 24);
    drawCutawayChamber(ctx, KINGS.x, KINGS.y, KINGS.w, KINGS.h, '#b46954', '#724638');
    // Aswan granite ashlar seams inside King's Chamber back wall
    ctx.strokeStyle = 'rgba(51, 40, 31, 0.25)';
    ctx.lineWidth = 1;
    for (let ky = KINGS.y + 14; ky < KINGS.y + KINGS.h - 6; ky += 14) {
      ctx.beginPath();
      ctx.moveTo(KINGS.x, ky);
      ctx.lineTo(KINGS.x + KINGS.w, ky);
      ctx.stroke();
    }
    // Red granite sarcophagus (coffer)
    ctx.fillStyle = '#7e3e30';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.fillRect(KINGS.x + KINGS.w - 34, KINGS.y + KINGS.h - 22, 26, 16);
    ctx.strokeRect(KINGS.x + KINGS.w - 34, KINGS.y + KINGS.h - 22, 26, 16);
    ctx.fillStyle = '#4a251c';
    ctx.fillRect(KINGS.x + KINGS.w - 31, KINGS.y + KINGS.h - 22, 20, 4);

    // 4h. Five Stacked Weight-Relieving Chambers & Giant Gabled Limestone Roof
    drawRelievingChambersAndGable(ctx);

    // 4i. Diagonal Astronomical Star Shafts & Starlight Beams
    drawStarShaftsAndBeams(ctx, night, elapsed);

    // 4j. Animated Load-Diversion Stress Lines
    if (s.showStressLines) {
      drawLoadStressOverlay(ctx, elapsed);
    }

    // 5. Desert Construction Ramp & Wet-Sand Sledge Haulers
    drawConstructionRampAndSledge(ctx, s.sledgePhase, s.workersHauling, elapsed, night);

    // Sand dust puffs from hauling
    for (const d of s.dust) {
      const alpha = (1 - d.life / d.maxLife) * 0.4;
      ctx.fillStyle = `rgba(225, 206, 168, ${alpha})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Muon-scan cosmic-ray detector tripod next to Dr. Nadia Mansour
    ctx.save();
    ctx.strokeStyle = '#33444d';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(602, GROUND_Y);
    ctx.lineTo(608, GROUND_Y - 18);
    ctx.lineTo(614, GROUND_Y);
    ctx.stroke();
    ctx.fillStyle = '#587b8a';
    ctx.fillRect(602, GROUND_Y - 24, 12, 8);
    ctx.strokeRect(602, GROUND_Y - 24, 12, 8);
    ctx.restore();

    // 6. Animated People + bespoke subtle props (water jar, torch glow, scroll)
    for (const p of s.people) {
      drawPerson(ctx, p, options.followedPersonId === p.id, options.hoveredPersonId === p.id);

      if (p.id === 'gp-pourer') {
        // Terracotta Nile water jar in hands
        ctx.fillStyle = '#b46244';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(p.x - 5, p.y - 11, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (p.id === 'gp-explorer') {
        // Warm survey lantern glow inside Grand Gallery
        const lGlow = ctx.createRadialGradient(p.x + p.facing * 6, p.y - 14, 1, p.x + p.facing * 6, p.y - 14, 16);
        lGlow.addColorStop(0, 'rgba(255, 214, 120, 0.72)');
        lGlow.addColorStop(1, 'rgba(255, 214, 120, 0)');
        ctx.fillStyle = lGlow;
        ctx.beginPath();
        ctx.arc(p.x + p.facing * 6, p.y - 14, 16, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 7. World Labels & Numbered Callout Badges
    if (options.showLabels) {
      // In night mode, draw soft parchment label pills behind sky labels for crisp legibility
      const drawSkyLabel = (text: string, x: number, y: number, size = 13) => {
        if (night > 0.25) {
          ctx.save();
          ctx.fillStyle = `rgba(242, 234, 217, ${0.82 * night})`;
          const w = text.length * size * 0.66 + 18;
          ctx.beginPath();
          ctx.roundRect(x - w * 0.5, y - 10, w, 20, 5);
          ctx.fill();
          ctx.restore();
        }
        drawWorldLabel(ctx, text, x, y, size);
      };

      drawSkyLabel('GOLDEN PYRAMIDION & TURA CASING', PYR_CX, 194, 13);
      drawSkyLabel('5 WEIGHT-RELIEVING CHAMBERS', 1395, 465, 12);
      drawSkyLabel('GABLED CHEVRON ROOF', 1355, 428, 12);
      drawWorldLabel(ctx, "KING'S CHAMBER (GRANITE)", 1345, 668, 12);
      drawWorldLabel(ctx, 'PORTCULLIS', 1020, 622, 11);
      drawWorldLabel(ctx, 'GRAND GALLERY', 918, 694, 12);
      drawWorldLabel(ctx, "QUEEN'S CHAMBER", 1185, 792, 11);
      drawWorldLabel(ctx, '26° ASCENDING PASSAGE', 755, 770, 11);
      drawWorldLabel(ctx, '26° DESCENDING PASSAGE', 895, 1015, 12);
      drawWorldLabel(ctx, 'SUBTERRANEAN CHAMBER (BEDROCK)', 1300, 1172, 12);
      drawSkyLabel('WET-SAND SLEDGE RAMP', 300, 845, 12);
      drawSkyLabel('QUEEN PYRAMIDS (G1-A & G1-B)', 1915, 780, 12);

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

export default greatPyramidScene;
