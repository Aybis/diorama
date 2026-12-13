import {
  INK,
  INK_SOFT,
  drawCalloutBadge,
  drawCloud,
  drawCutawayChamber,
  drawFlag,
  drawGear,
  drawPaperSky,
  drawPerson,
  drawWaterBand,
  drawWorldLabel,
} from '../engine/drawUtils';
import { soundEngine } from '../engine/sound';
import { Callout, Person, SceneDefinition } from '../engine/types';

interface SnowParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
}

interface AuroraRibbon {
  baseY: number;
  amp: number;
  freq: number;
  speed: number;
  colorTop: string;
  colorBottom: string;
}

interface HalleyViState {
  climbMode: boolean;
  towMode: boolean;
  blizzardMode: boolean;
  auroraMode: boolean;
  legExtension: number; // 0.12 (retracted on skis) .. 0.45 (normal) .. 1.0 (climbed high)
  towOffset: number; // negative X shift when tractor tows station inland (leftward)
  blizzardIntensity: number; // 0.18 .. 1.0
  auroraBlend: number; // 0.0 .. 1.0
  drillProgress: number; // cyclic core extraction animation
  gearAngle: number;
  snow: SnowParticle[];
  people: Person[];
}

const WORLD_W = 2200;
const WORLD_H = 1250;
const SNOW_Y = 718;
const SHELF_BOTTOM_Y = 1112;

const AURORA_RIBBONS: AuroraRibbon[] = [
  {
    baseY: 145,
    amp: 34,
    freq: 0.0042,
    speed: 0.7,
    colorTop: 'rgba(62, 232, 156, 0)',
    colorBottom: 'rgba(62, 232, 156, 0.34)',
  },
  {
    baseY: 205,
    amp: 42,
    freq: 0.0033,
    speed: -0.55,
    colorTop: 'rgba(136, 98, 232, 0)',
    colorBottom: 'rgba(120, 224, 180, 0.28)',
  },
  {
    baseY: 115,
    amp: 26,
    freq: 0.0055,
    speed: 0.9,
    colorTop: 'rgba(154, 102, 240, 0)',
    colorBottom: 'rgba(146, 94, 232, 0.24)',
  },
];

const CALLOUTS: Callout[] = [
  {
    id: 'hv-01',
    number: 1,
    title: 'Hydraulic Snow-Climbing Legs',
    subtitle: 'Self-jacking steel rams outpace 1.5 m/yr snow',
    category: 'Machinery',
    x: 1656,
    y: 672,
    tourZoom: 1.65,
    description:
      'Every Halley VI module stands on heavy-duty extendable hydraulic legs. Once a year, crews raise each leg one by one, pack snow underneath the skis, and jack the entire station higher so it is never buried.',
    funFact:
      'Earlier Halley stations (I through IV) had no climbing legs and were eventually crushed and buried beneath dozens of meters of Antarctic snow!',
    engineeringNote:
      'Double-acting hydraulic cylinders (3.5 m stroke, 210 bar operating pressure) inside RHS steel box sleeves lift 100-tonne modules in staggered 300 mm increments while keeping deck tilt within ±0.5°.',
  },
  {
    id: 'hv-02',
    number: 2,
    title: 'Giant Towable Steel Skis',
    subtitle: 'Upturned sled runners for whole-base relocation',
    category: 'Engineering',
    x: 495,
    y: 710,
    tourZoom: 1.55,
    description:
      'Instead of permanent concrete foundations, each hydraulic leg rests on an enormous upturned steel ski. When a chasm threatens the floating ice shelf, tractors hitch up and tow the entire station kilometers inland.',
    funFact:
      'In 2016–2017, British Antarctic Survey engineers uncoupled the modules and towed Halley VI 23 kilometers upstream away from a growing crack in the Brunt Ice Shelf!',
    engineeringNote:
      'Box-girder steel skis (7.2 m × 1.8 m bearing area) distribute ~250 kN per leg to keep ground bearing pressure below 20 kPa on low-density firn snow, preventing sinkage during tractor towing at 4–6 km/h.',
  },
  {
    id: 'hv-03',
    number: 3,
    title: 'Double-Height Red Social Hub & Hydroponics',
    subtitle: 'Dining hall, spiral stair, climbing wall & salad farm',
    category: 'Daily Life',
    x: 1440,
    y: 480,
    tourZoom: 1.5,
    description:
      'The bright red central module is the heart of winter life for up to 16 overwintering crew. A cedar-clad spiral staircase links the bustling galley and dining room below to a lounge, climbing wall, and glowing hydroponic garden above.',
    funFact:
      'During the 105-day polar night when no supply planes can land, the hydroponic farm grows fresh lettuce, basil, and cucumbers without soil—giving crew vital crisp greens and cheerful warm light!',
    engineeringNote:
      'Double-height braced steel portal frame (18 m × 10 m) integrates heat-recovery ventilation from the kitchen and CHP generators to maintain 21°C inside while ambient winter temperatures plunge to −55°C.',
  },
  {
    id: 'hv-04',
    number: 4,
    title: 'Aerodynamic GRP-Insulated Hulls',
    subtitle: 'Beveled composite shells & wind-scour underbelly',
    category: 'Structure',
    x: 605,
    y: 535,
    tourZoom: 1.5,
    description:
      'Modeled after aircraft fuselages, the blue science modules are wrapped in beveled fiberglass (GRP) sandwich panels stuffed with high-density foam. Their angled bellies accelerate polar gales underneath to scour snow clean away.',
    funFact:
      'Wind-tunnel testing showed that raising the beveled hulls above the snow makes blowing spindrift sweep right beneath the base instead of piling up against the walls.',
    engineeringNote:
      '180 mm closed-cell polyisocyanurate foam core bonded between glass-reinforced plastic skins achieves U-value ≈ 0.11 W/m²K, cutting heating fuel demand by ~40% in 80-knot katabatic winds.',
  },
  {
    id: 'hv-05',
    number: 5,
    title: 'Flexible Telescoping Walkway Bridges',
    subtitle: 'Accordion bellows absorbing differential shelf heave',
    category: 'Engineering',
    x: 1156,
    y: 530,
    tourZoom: 1.7,
    description:
      'All eight Halley VI modules are linked nose-to-tail by ribbed, insulated bellows walkways. Because each module sits on independent skis over shifting snow, the flexible bridges bend and telescope without snapping.',
    funFact:
      'Crew can walk between labs, bedrooms, and dinner in T-shirts during a −50°C blizzard—and detach any bridge in hours if a module needs to be towed.',
    engineeringNote:
      'Neoprene-coated insulated bellows mounted on sliding steel gimbal rings accommodate ±250 mm vertical jacking offset, ±150 mm axial expansion, and ±3° angular articulation between adjacent modules.',
  },
  {
    id: 'hv-06',
    number: 6,
    title: 'Deep Ice-Core Drilling Shaft',
    subtitle: 'Unlocking trapped prehistoric polar atmospheres',
    category: 'Secret',
    x: 975,
    y: 895,
    tourZoom: 1.55,
    description:
      'Directly beneath the science lab, an electromechanical ice-core drill bores deep through compressed annual snow strata into ancient blue glacial ice—bringing up translucent cylinders containing bubbles of Earth’s past atmosphere.',
    funFact:
      'Scientists measure tiny bubbles of ancient CO₂ and methane trapped inside Antarctic ice cores to reconstruct Earth’s climate history going back hundreds of thousands of years!',
    engineeringNote:
      'Electromechanical shallow-to-intermediate coring barrel (100 mm core diameter) cuts through −18°C firn transition zones (~65 m close-off depth) where porous snow seals into airtight glacial ice crystals.',
  },
];

function createPeople(): Person[] {
  return [
    {
      id: 'hv-scientist-atmo',
      name: 'Dr. Priya Nair',
      role: 'Atmospheric Scientist',
      location: 'Module A · Ozone & Met Lab',
      thought: 'Dobson spectrophotometer readings look crisp—ozone column steady at 288 DU!',
      x: 590,
      y: 562,
      facing: 1,
      walkPhase: 0.4,
      coatColor: '#355e88',
      hatStyle: 'none',
    },
    {
      id: 'hv-glaciologist',
      name: 'Dr. Clara Vance',
      role: 'Glaciologist',
      location: 'Module B · Ice-Core Cold Lab',
      thought: 'Look at the volcanic ash band and trapped air bubbles in this 120m core!',
      x: 942,
      y: 562,
      facing: 1,
      walkPhase: 1.1,
      coatColor: '#2f6f8f',
      hatStyle: 'bonnet',
      hatColor: '#d96b38',
    },
    {
      id: 'hv-chef',
      name: 'Chef Henri Laurent',
      role: 'Base Chef',
      location: 'Red Social Hub · Lower Galley',
      thought: 'Hot spiced soup and fresh sourdough waiting for everyone off the ice!',
      x: 1295,
      y: 562,
      facing: 1,
      walkPhase: 0.2,
      coatColor: '#f2ede2',
      hatStyle: 'cap',
      hatColor: '#e6dfd0',
    },
    {
      id: 'hv-botanist',
      name: 'Mateo Silva',
      role: 'Hydroponics Botanist',
      location: 'Red Social Hub · Upper Farm',
      thought: 'Fresh basil and crisp butterhead lettuce thriving under the pink grow-LEDs!',
      x: 1455,
      y: 472,
      facing: -1,
      walkPhase: 0.8,
      coatColor: '#4c7c59',
      hatStyle: 'none',
    },
    {
      id: 'hv-mechanic',
      name: 'Callum MacLeod',
      role: 'Polar Hydraulic Mechanic',
      location: 'Module D · Hydraulic Ram Manifold',
      thought: 'Checking pressure gauges on Leg #7—zero leaks even at minus forty!',
      x: 1695,
      y: 716,
      facing: -1,
      walkPhase: 1.6,
      coatColor: '#d87028',
      hatStyle: 'helmet',
      hatColor: '#d87028',
      holdingProp: 'shovel',
    },
    {
      id: 'hv-driver',
      name: 'Soren Lindqvist',
      role: 'Snow-Tractor Driver',
      location: 'Brunt Ice Shelf · Tow Tractor',
      thought: 'Tracks gripping the wind-packed firn—ready to haul the station inland!',
      x: 285,
      y: 716,
      facing: 1,
      walkPhase: 2.1,
      coatColor: '#c84b31',
      hatStyle: 'cap',
      hatColor: '#2d3748',
    },
  ];
}

function getStationLift(legExtension: number): number {
  // legExtension 0.12 -> lift -36 (squatted onto skis); 0.45 -> 0 (baseline); 1.0 -> +60 (jacked high)
  return (legExtension - 0.45) * 108;
}

function drawAuroraSky(ctx: CanvasRenderingContext2D, elapsed: number, blend: number) {
  if (blend <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = blend;

  // Deep polar winter gradient
  const grad = ctx.createLinearGradient(0, 0, 0, SNOW_Y);
  grad.addColorStop(0, '#0d1626');
  grad.addColorStop(0.55, '#192a42');
  grad.addColorStop(1, '#293e57');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, WORLD_W, SNOW_Y + 20);

  // Twinkling Antarctic stars
  for (let i = 0; i < 95; i++) {
    const sx = ((i * 227 + 61) % (WORLD_W - 40)) + 20;
    const sy = ((i * 131 + 29) % 410) + 18;
    const twinkle = 0.4 + 0.6 * Math.sin(elapsed * (1.5 + (i % 4) * 0.6) + i);
    ctx.fillStyle = `rgba(246, 248, 255, ${0.75 * twinkle})`;
    ctx.beginPath();
    ctx.arc(sx, sy, i % 5 === 0 ? 1.8 : 1.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Shimmering Aurora Australis curtains
  for (const r of AURORA_RIBBONS) {
    const bandTop = r.baseY - 75;
    const bandBot = r.baseY + 85;
    const aGrad = ctx.createLinearGradient(0, bandTop, 0, bandBot);
    aGrad.addColorStop(0, r.colorTop);
    aGrad.addColorStop(0.6, r.colorBottom);
    aGrad.addColorStop(1, 'rgba(20, 40, 60, 0)');
    ctx.fillStyle = aGrad;

    ctx.beginPath();
    ctx.moveTo(0, bandTop);
    for (let x = 0; x <= WORLD_W; x += 40) {
      const wave =
        Math.sin(x * r.freq + elapsed * r.speed) * r.amp +
        Math.cos(x * r.freq * 1.9 - elapsed * r.speed * 0.7) * (r.amp * 0.4);
      ctx.lineTo(x, r.baseY + wave);
    }
    ctx.lineTo(WORLD_W, bandBot);
    ctx.lineTo(0, bandBot);
    ctx.closePath();
    ctx.fill();

    // Vertical aurora shimmer rays
    ctx.strokeStyle = 'rgba(130, 255, 200, 0.14)';
    ctx.lineWidth = 2;
    for (let x = 35; x < WORLD_W; x += 58) {
      const wave = Math.sin(x * r.freq + elapsed * r.speed) * r.amp;
      const rayH = 55 + Math.sin(elapsed * 1.4 + x * 0.03) * 24;
      ctx.beginPath();
      ctx.moveTo(x, r.baseY + wave - rayH);
      ctx.lineTo(x + 4, r.baseY + wave + 25);
      ctx.stroke();
    }
  }

  ctx.restore();
}

function drawIceShelfCrossSection(
  ctx: CanvasRenderingContext2D,
  elapsed: number,
  auroraBlend: number
) {
  ctx.save();

  // Distant Antarctic icebergs & horizon ridges above snowline
  const ridgeColor = auroraBlend > 0.5 ? '#263a50' : '#c6d6df';
  const ridgeStroke = auroraBlend > 0.5 ? 'rgba(160, 200, 225, 0.25)' : 'rgba(51, 40, 31, 0.22)';
  ctx.fillStyle = ridgeColor;
  ctx.strokeStyle = ridgeStroke;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, SNOW_Y);
  ctx.lineTo(140, SNOW_Y - 26);
  ctx.lineTo(310, SNOW_Y - 10);
  ctx.lineTo(470, SNOW_Y - 34);
  ctx.lineTo(680, SNOW_Y - 8);
  ctx.lineTo(1480, SNOW_Y - 12);
  ctx.lineTo(1750, SNOW_Y - 30);
  ctx.lineTo(1920, SNOW_Y - 12);
  ctx.lineTo(WORLD_W, SNOW_Y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dark freezing Antarctic seawater beneath the floating 150m ice shelf
  drawWaterBand(ctx, 0, SHELF_BOTTOM_Y - 24, WORLD_W, WORLD_H - SHELF_BOTTOM_Y + 24, elapsed, '#27485e', '#142838');

  // Floating Brunt Ice Shelf cross-section body (with right-side chasm crack at x=1935..2010)
  const drawShelfPolygon = () => {
    ctx.beginPath();
    ctx.moveTo(0, SNOW_Y);
    // Gentle sastrugi snow surface ripples
    for (let x = 0; x <= 1930; x += 50) {
      const ripple = Math.sin(x * 0.018) * 3;
      ctx.lineTo(x, SNOW_Y + ripple);
    }
    // Chasm crack wall down into shelf
    ctx.lineTo(1955, SNOW_Y + 95);
    ctx.lineTo(1975, SNOW_Y + 215);
    ctx.lineTo(1988, SNOW_Y + 320);
    ctx.lineTo(2002, SNOW_Y + 185);
    ctx.lineTo(2015, SNOW_Y + 75);
    ctx.lineTo(2030, SNOW_Y + 2);
    ctx.lineTo(WORLD_W, SNOW_Y + 4);

    // Right edge down to ice keel
    ctx.lineTo(WORLD_W, SHELF_BOTTOM_Y);
    // Undulating submerged ice shelf keel
    for (let x = WORLD_W; x >= 0; x -= 80) {
      const keelWave = Math.sin(x * 0.007) * 14 + Math.cos(x * 0.019) * 6;
      ctx.lineTo(x, SHELF_BOTTOM_Y + keelWave);
    }
    ctx.closePath();
  };

  drawShelfPolygon();
  ctx.clip();

  // Strata 1: Fresh wind-packed surface snow (top 55px)
  ctx.fillStyle = auroraBlend > 0.5 ? '#8ca5b8' : '#edf3f5';
  ctx.fillRect(0, SNOW_Y - 10, WORLD_W, 64);

  // Strata 2: Annual compressed snow/firn layers (y = 770 .. 925)
  const firnGrad = ctx.createLinearGradient(0, SNOW_Y + 54, 0, 925);
  firnGrad.addColorStop(0, auroraBlend > 0.5 ? '#6d8ca1' : '#d8e6ec');
  firnGrad.addColorStop(1, auroraBlend > 0.5 ? '#4c708a' : '#b4cedb');
  ctx.fillStyle = firnGrad;
  ctx.fillRect(0, SNOW_Y + 54, WORLD_W, 160);

  // Annual firn compression lines (showing 1.5m/yr accumulation strata)
  ctx.strokeStyle = auroraBlend > 0.5 ? 'rgba(200, 230, 245, 0.22)' : 'rgba(56, 86, 108, 0.22)';
  ctx.lineWidth = 1.1;
  for (let ly = SNOW_Y + 22; ly < 925; ly += 18) {
    ctx.beginPath();
    for (let x = 0; x <= WORLD_W; x += 60) {
      const dy = Math.sin(x * 0.008 + ly * 0.1) * 3.5;
      if (x === 0) ctx.moveTo(x, ly + dy);
      else ctx.lineTo(x, ly + dy);
    }
    ctx.stroke();
  }

  // Strata 3: Deep dense blue glacial ice (y = 925 .. 1130)
  const iceGrad = ctx.createLinearGradient(0, 925, 0, SHELF_BOTTOM_Y + 20);
  iceGrad.addColorStop(0, auroraBlend > 0.5 ? '#3d637d' : '#96bdd1');
  iceGrad.addColorStop(1, auroraBlend > 0.5 ? '#26465c' : '#6e9cb5');
  ctx.fillStyle = iceGrad;
  ctx.fillRect(0, 925, WORLD_W, 220);

  // Glacial crystal veins & trapped ancient air bubbles
  ctx.fillStyle = 'rgba(242, 250, 255, 0.35)';
  for (let i = 0; i < 110; i++) {
    const bx = (i * 197 + 41) % WORLD_W;
    const by = 860 + ((i * 73) % 240);
    ctx.beginPath();
    ctx.arc(bx, by, i % 3 === 0 ? 2 : 1.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Brunt Chasm deep shadow wedge
  ctx.fillStyle = '#182c3a';
  ctx.beginPath();
  ctx.moveTo(1930, SNOW_Y);
  ctx.lineTo(1988, SNOW_Y + 325);
  ctx.lineTo(2030, SNOW_Y + 2);
  ctx.closePath();
  ctx.fill();

  ctx.restore();

  // Crisp ink outline along snow surface & chasm wall
  ctx.save();
  ctx.strokeStyle = auroraBlend > 0.5 ? '#7ea2b8' : INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, SNOW_Y);
  for (let x = 0; x <= 1930; x += 50) {
    ctx.lineTo(x, SNOW_Y + Math.sin(x * 0.018) * 3);
  }
  ctx.lineTo(1955, SNOW_Y + 95);
  ctx.lineTo(1975, SNOW_Y + 215);
  ctx.lineTo(1988, SNOW_Y + 320);
  ctx.lineTo(2002, SNOW_Y + 185);
  ctx.lineTo(2015, SNOW_Y + 75);
  ctx.lineTo(2030, SNOW_Y + 2);
  ctx.lineTo(WORLD_W, SNOW_Y + 4);
  ctx.stroke();

  // Shelf bottom ink stroke
  ctx.strokeStyle = 'rgba(22, 42, 56, 0.65)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let x = 0; x <= WORLD_W; x += 80) {
    const keelWave = Math.sin(x * 0.007) * 14 + Math.cos(x * 0.019) * 6;
    if (x === 0) ctx.moveTo(x, SHELF_BOTTOM_Y + keelWave);
    else ctx.lineTo(x, SHELF_BOTTOM_Y + keelWave);
  }
  ctx.stroke();
  ctx.restore();
}

function drawSkiAndLeg(
  ctx: CanvasRenderingContext2D,
  x: number,
  hullBottomY: number,
  skiY: number,
  legExtension: number,
  facingDir: 1 | -1
) {
  ctx.save();

  // Giant upturned steel ski resting on snow
  ctx.fillStyle = '#4c5761';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x - 42, skiY - 8);
  ctx.quadraticCurveTo(x - 54, skiY - 8, x - 58, skiY - 22);
  ctx.lineTo(x - 50, skiY - 22);
  ctx.quadraticCurveTo(x - 46, skiY - 12, x - 36, skiY - 12);
  ctx.lineTo(x + 36, skiY - 12);
  ctx.quadraticCurveTo(x + 46, skiY - 12, x + 50, skiY - 22);
  ctx.lineTo(x + 58, skiY - 22);
  ctx.quadraticCurveTo(x + 54, skiY - 8, x + 42, skiY - 8);
  ctx.lineTo(x + 42, skiY);
  ctx.lineTo(x - 42, skiY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Ski ankle pin bracket
  ctx.fillStyle = '#73808c';
  ctx.fillRect(x - 12, skiY - 18, 24, 10);
  ctx.strokeRect(x - 12, skiY - 18, 24, 10);

  // Lower chrome hydraulic piston ram
  const ramWidth = 14;
  ctx.fillStyle = '#c8d2d9';
  ctx.fillRect(x - ramWidth / 2, hullBottomY + 28, ramWidth, skiY - 18 - (hullBottomY + 28));
  ctx.strokeRect(x - ramWidth / 2, hullBottomY + 28, ramWidth, skiY - 18 - (hullBottomY + 28));

  // Upper outer hydraulic box sleeve attached to hull chassis
  const sleeveH = Math.min(72, Math.max(40, (skiY - 18 - hullBottomY) * 0.56));
  ctx.fillStyle = legExtension > 0.65 ? '#d47c34' : '#3a4856';
  ctx.fillRect(x - 13, hullBottomY, 26, sleeveH);
  ctx.strokeRect(x - 13, hullBottomY, 26, sleeveH);

  // Hydraulic fluid collar ring
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(x - 15, hullBottomY + sleeveH - 6, 30, 7);
  ctx.strokeRect(x - 15, hullBottomY + sleeveH - 6, 30, 7);

  // Diagonal stabilizer brace strut
  ctx.strokeStyle = '#3d4752';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, hullBottomY + sleeveH * 0.6);
  ctx.lineTo(x + facingDir * 24, hullBottomY);
  ctx.stroke();

  ctx.restore();
}

function drawBeveledHull(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  outerColor: string,
  innerWall: string,
  floorColor: string,
  auroraBlend: number
) {
  ctx.save();
  const bevel = 26;

  // Exterior aerodynamic beveled GRP composite shell
  ctx.fillStyle = outerColor;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + bevel, y);
  ctx.lineTo(x + w - bevel, y);
  ctx.lineTo(x + w, y + bevel);
  ctx.lineTo(x + w, y + h - bevel);
  ctx.lineTo(x + w - bevel, y + h);
  ctx.lineTo(x + bevel, y + h);
  ctx.lineTo(x, y + h - bevel);
  ctx.lineTo(x, y + bevel);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Insulated foam cross-section rim + cutaway interior box
  const pad = 12;
  ctx.fillStyle = '#d8cfb8'; // GRP foam insulation sandwich layer
  ctx.fillRect(x + pad, y + pad, w - pad * 2, h - pad * 2);
  ctx.strokeStyle = INK_SOFT;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + pad, y + pad, w - pad * 2, h - pad * 2);

  // Warm interior chamber
  const litWall = auroraBlend > 0.35 ? '#f5e4be' : innerWall;
  drawCutawayChamber(ctx, x + pad + 5, y + pad + 5, w - (pad + 5) * 2, h - (pad + 5) * 2, litWall, floorColor);

  // Braced steel frame ribs visible along ceiling
  ctx.strokeStyle = 'rgba(51, 40, 31, 0.25)';
  ctx.lineWidth = 1.5;
  for (let rx = x + 36; rx < x + w - 28; rx += 46) {
    ctx.beginPath();
    ctx.moveTo(rx, y + pad + 5);
    ctx.lineTo(rx, y + pad + 18);
    ctx.stroke();
  }

  // Warm light spill beneath module during Polar Night
  if (auroraBlend > 0.15) {
    const spill = ctx.createRadialGradient(
      x + w / 2,
      y + h,
      20,
      x + w / 2,
      SNOW_Y,
      w * 0.65
    );
    spill.addColorStop(0, `rgba(255, 210, 125, ${0.22 * auroraBlend})`);
    spill.addColorStop(1, 'rgba(255, 210, 125, 0)');
    ctx.fillStyle = spill;
    ctx.fillRect(x - 30, y + h, w + 60, SNOW_Y - (y + h) + 25);
  }

  ctx.restore();
}

function drawBellowsBridge(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number
) {
  ctx.save();
  const h = 44;
  const ribs = 6;
  const span = x2 - x1;

  // Outer ribbed neoprene bellows
  for (let i = 0; i < ribs; i++) {
    const t0 = i / ribs;
    const t1 = (i + 1) / ribs;
    const rx0 = x1 + span * t0;
    const rx1 = x1 + span * t1;
    const ry0 = y1 + (y2 - y1) * t0;
    const ry1 = y1 + (y2 - y1) * t1;

    ctx.fillStyle = i % 2 === 0 ? '#3b424c' : '#535c68';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(rx0, ry0);
    ctx.lineTo(rx1, ry1);
    ctx.lineTo(rx1, ry1 + h);
    ctx.lineTo(rx0, ry0 + h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Cutaway bright interior walkway corridor
  ctx.fillStyle = '#ece3ce';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(x1, y1 + 10);
  ctx.lineTo(x2, y2 + 10);
  ctx.lineTo(x2, y2 + h - 8);
  ctx.lineTo(x1, y1 + h - 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawSnowTractor(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  towMode: boolean,
  towCableTargetX: number,
  towCableTargetY: number,
  elapsed: number
) {
  ctx.save();

  // Heavy tensioned steel tow cable & bridle when towing
  if (towMode) {
    ctx.strokeStyle = '#33281f';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 128, y - 16);
    ctx.quadraticCurveTo((x + 128 + towCableTargetX) * 0.5, y - 10, towCableTargetX, towCableTargetY);
    ctx.stroke();

    // Red safety marker flags on tow hawser
    const mx = (x + 128 + towCableTargetX) * 0.5;
    const my = y - 12;
    ctx.fillStyle = '#c24334';
    ctx.fillRect(mx - 4, my - 10, 8, 10);
  }

  // Caterpillar tracked chassis
  ctx.fillStyle = '#2d3136';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(x, y - 24, 134, 24, 11);
  ctx.fill();
  ctx.stroke();

  // Animated track cleats & bogie wheels
  for (let i = 0; i < 5; i++) {
    const wx = x + 18 + i * 24;
    const wy = y - 12;
    ctx.fillStyle = '#6c757d';
    ctx.beginPath();
    ctx.arc(wx, wy, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  const cleatShift = towMode ? (elapsed * 32) % 16 : 0;
  ctx.strokeStyle = '#9aa5b1';
  ctx.lineWidth = 2;
  for (let cx = x + 12 + cleatShift; cx < x + 126; cx += 16) {
    ctx.beginPath();
    ctx.moveTo(cx, y - 25);
    ctx.lineTo(cx, y - 21);
    ctx.stroke();
  }

  // Bright Antarctic Orange Tractor Body & Cab
  ctx.fillStyle = '#df6826';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(x + 16, y - 56, 98, 34, 5);
  ctx.fill();
  ctx.stroke();

  // High-visibility cab
  ctx.fillStyle = '#e57635';
  ctx.beginPath();
  ctx.moveTo(x + 42, y - 56);
  ctx.lineTo(x + 52, y - 84);
  ctx.lineTo(x + 98, y - 84);
  ctx.lineTo(x + 106, y - 56);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cab window
  ctx.fillStyle = '#cfe5ee';
  ctx.fillRect(x + 56, y - 78, 38, 18);
  ctx.strokeRect(x + 56, y - 78, 38, 18);

  // Front plow blade
  ctx.fillStyle = '#5c6670';
  ctx.beginPath();
  ctx.moveTo(x - 14, y - 2);
  ctx.quadraticCurveTo(x - 22, y - 22, x - 8, y - 34);
  ctx.lineTo(x + 4, y - 30);
  ctx.lineTo(x + 4, y - 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Exhaust stack & puff when pulling
  ctx.fillStyle = '#3c4045';
  ctx.fillRect(x + 28, y - 76, 6, 20);
  ctx.strokeRect(x + 28, y - 76, 6, 20);

  if (towMode) {
    for (let p = 0; p < 3; p++) {
      const puffT = ((elapsed * 1.4 + p * 0.33) % 1);
      ctx.fillStyle = `rgba(220, 224, 228, ${(1 - puffT) * 0.5})`;
      ctx.beginPath();
      ctx.arc(x + 31 + puffT * 24, y - 80 - puffT * 26, 4 + puffT * 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Amber beacon on cab roof
  const beaconGlow = towMode ? 0.55 + 0.45 * Math.sin(elapsed * 8) : 0.35;
  ctx.fillStyle = `rgba(245, 185, 45, ${beaconGlow})`;
  ctx.beginPath();
  ctx.arc(x + 75, y - 88, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.restore();
}

function drawDeepIceCoreRig(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  moduleFloorY: number,
  drillProgress: number,
  elapsed: number
) {
  ctx.save();

  // Drill collar housing through snow surface
  ctx.fillStyle = '#4e5d6c';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.fillRect(centerX - 18, SNOW_Y - 12, 36, 20);
  ctx.strokeRect(centerX - 18, SNOW_Y - 12, 36, 20);

  // Borehole casing descending deep into the Brunt Ice Shelf
  const shaftBottom = 1045;
  ctx.fillStyle = '#243a4d';
  ctx.fillRect(centerX - 11, SNOW_Y + 8, 22, shaftBottom - SNOW_Y - 8);
  ctx.strokeStyle = '#6da0b8';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(centerX - 11, SNOW_Y + 8, 22, shaftBottom - SNOW_Y - 8);

  // Steel drill pipe running from Module B floor down into borehole
  ctx.strokeStyle = '#c8d1d8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(centerX, moduleFloorY - 24);
  ctx.lineTo(centerX, shaftBottom - 10);
  ctx.stroke();

  // Rising & glowing translucent ice-core cylinder with trapped air bubbles
  const cycle = (Math.sin(drillProgress) + 1) * 0.5; // 0..1 smooth oscillation
  const coreY = SNOW_Y + 45 + cycle * 215;
  const coreH = 54;

  const glow = ctx.createRadialGradient(centerX, coreY + coreH / 2, 4, centerX, coreY + coreH / 2, 36);
  glow.addColorStop(0, 'rgba(130, 232, 255, 0.55)');
  glow.addColorStop(1, 'rgba(130, 232, 255, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(centerX - 36, coreY - 12, 72, coreH + 24);

  ctx.fillStyle = '#a7e8f7';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.4;
  ctx.fillRect(centerX - 7, coreY, 14, coreH);
  ctx.strokeRect(centerX - 7, coreY, 14, coreH);

  // Prehistoric air bubbles inside the extracted ice core
  ctx.fillStyle = '#ffffff';
  for (let b = 0; b < 7; b++) {
    const by = coreY + 7 + b * 6.5;
    const bx = centerX + Math.sin(b * 2.3 + elapsed * 0.5) * 3.5;
    ctx.beginPath();
    ctx.arc(bx, by, 1.3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawWindScourArrows(
  ctx: CanvasRenderingContext2D,
  baseX: number,
  hullBottomY: number,
  elapsed: number,
  intensity: number
) {
  ctx.save();
  const alpha = 0.25 + intensity * 0.55;
  ctx.strokeStyle = `rgba(92, 168, 205, ${alpha})`;
  ctx.lineWidth = 2.4 + intensity * 1.2;
  ctx.lineCap = 'round';

  const gapMidY = (hullBottomY + SNOW_Y) * 0.5 + 4;

  for (let i = 0; i < 9; i++) {
    const speed = 150 + intensity * 240;
    const ax = baseX + ((elapsed * speed + i * 165) % 1460);
    const ay = gapMidY + Math.sin(ax * 0.015 + i) * 7;

    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(ax + 44, ay);
    ctx.lineTo(ax + 34, ay - 6);
    ctx.moveTo(ax + 44, ay);
    ctx.lineTo(ax + 34, ay + 6);
    ctx.stroke();
  }
  ctx.restore();
}

export const halleyViScene: SceneDefinition = {
  id: 'halley-vi',
  title: 'Halley VI Polar Station',
  shortTitle: 'HALLEY VI ANTARCTICA',
  continent: 'antarctica',
  country: 'Antarctica (Brunt Ice Shelf)',
  categories: ['Extreme Engineering', 'Science'],
  sortOrder: 60,
  emblemSvg: `<svg viewBox="0 0 180 90" width="100%" height="90" style="display:block"><rect x="0" y="0" width="180" height="62" fill="#d8e2e6"/><rect x="0" y="62" width="180" height="28" fill="#9ec2d4"/><line x1="0" y1="62" x2="180" y2="62" stroke="#33281f" stroke-width="1.4"/><polygon points="22,30 62,30 68,37 68,47 62,52 22,52 16,47 16,37" fill="#3a6289" stroke="#33281f" stroke-width="1.3"/><polygon points="78,20 124,20 130,27 130,47 124,52 78,52 72,47 72,27" fill="#c24334" stroke="#33281f" stroke-width="1.4"/><polygon points="140,30 164,30 169,37 169,47 164,52 140,52 135,47 135,37" fill="#3a6289" stroke="#33281f" stroke-width="1.3"/><rect x="68" y="38" width="4" height="10" fill="#444b54"/><rect x="130" y="38" width="5" height="10" fill="#444b54"/><line x1="28" y1="52" x2="28" y2="61" stroke="#33281f" stroke-width="2"/><line x1="56" y1="52" x2="56" y2="61" stroke="#33281f" stroke-width="2"/><line x1="84" y1="52" x2="84" y2="61" stroke="#33281f" stroke-width="2"/><line x1="118" y1="52" x2="118" y2="61" stroke="#33281f" stroke-width="2"/><line x1="148" y1="52" x2="148" y2="61" stroke="#33281f" stroke-width="2"/><line x1="20" y1="61" x2="36" y2="61" stroke="#33281f" stroke-width="2"/><line x1="48" y1="61" x2="64" y2="61" stroke="#33281f" stroke-width="2"/><line x1="76" y1="61" x2="92" y2="61" stroke="#33281f" stroke-width="2"/><line x1="110" y1="61" x2="126" y2="61" stroke="#33281f" stroke-width="2"/><line x1="140" y1="61" x2="156" y2="61" stroke="#33281f" stroke-width="2"/></svg>`,
  era: 'Polar Engineering · 2013',
  location: 'Brunt Ice Shelf, Antarctica (75°S)',
  tagline:
    'Relocatable aerodynamic modules on hydraulic climbing legs and steel skis, elevated above 1.5m/yr Antarctic snow.',
  palette: ['#d8e2e6', '#3a6289', '#c24334'],
  worldWidth: WORLD_W,
  worldHeight: WORLD_H,
  defaultFocus: { x: 1100, y: 640, zoom: 0.72 },
  callouts: CALLOUTS,
  actions: [
    {
      id: 'toggle-climb',
      label: 'Climb Hydraulic Legs',
      description: 'Extend the hydraulic rams to jack all modules higher above rising Antarctic snow.',
      icon: 'lift',
      isActive: (s) => Boolean((s as unknown as HalleyViState).climbMode),
    },
    {
      id: 'toggle-tow',
      label: 'Lower Onto Skis & Tow',
      description: 'Retract legs onto the giant steel skis and hitch the snow tractor to tow away from the chasm.',
      icon: 'ship',
      isActive: (s) => Boolean((s as unknown as HalleyViState).towMode),
    },
    {
      id: 'toggle-blizzard',
      label: 'Blizzard Wind-Scour',
      description: 'Unleash a 60-knot polar gale showing under-hull wind-scour airflow keeping snow clear.',
      icon: 'sail',
      isActive: (s) => Boolean((s as unknown as HalleyViState).blizzardMode),
    },
    {
      id: 'toggle-aurora',
      label: 'Polar Night & Aurora',
      description: 'Switch to 24-hour polar night with shimmering Aurora Australis and glowing warm interiors.',
      icon: 'lamp',
      isActive: (s) => Boolean((s as unknown as HalleyViState).auroraMode),
    },
  ],
  createState: () => {
    const snow: SnowParticle[] = [];
    for (let i = 0; i < 140; i++) {
      snow.push({
        x: Math.random() * WORLD_W,
        y: Math.random() * SNOW_Y,
        vx: 45 + Math.random() * 65,
        vy: 14 + Math.random() * 20,
        r: 1.2 + Math.random() * 2.2,
        alpha: 0.25 + Math.random() * 0.5,
      });
    }
    const state: HalleyViState = {
      climbMode: false,
      towMode: false,
      blizzardMode: false,
      auroraMode: false,
      legExtension: 0.45,
      towOffset: 0,
      blizzardIntensity: 0.22,
      auroraBlend: 0,
      drillProgress: 0,
      gearAngle: 0,
      snow,
      people: createPeople(),
    };
    return state as unknown as Record<string, unknown>;
  },
  triggerAction: (raw, actionId) => {
    const s = raw as unknown as HalleyViState;
    if (actionId === 'toggle-climb') {
      s.climbMode = !s.climbMode;
      if (s.climbMode) s.towMode = false;
      soundEngine.playSteam();
    } else if (actionId === 'toggle-tow') {
      s.towMode = !s.towMode;
      if (s.towMode) s.climbMode = false;
      soundEngine.playBoom();
    } else if (actionId === 'toggle-blizzard') {
      s.blizzardMode = !s.blizzardMode;
      soundEngine.playSteam();
    } else if (actionId === 'toggle-aurora') {
      s.auroraMode = !s.auroraMode;
      soundEngine.playBell();
    }
  },
  getPeople: (raw) => (raw as unknown as HalleyViState).people,
  update: (raw, dt, elapsed) => {
    const s = raw as unknown as HalleyViState;

    // Smoothly animate hydraulic leg extension
    const targetExt = s.climbMode ? 1.0 : s.towMode ? 0.12 : 0.45;
    s.legExtension += (targetExt - s.legExtension) * Math.min(1, dt * 2.2);

    // Smoothly animate tractor tow translation away from the right-side chasm
    const targetTow = s.towMode ? -58 + Math.sin(elapsed * 0.9) * 14 : 0;
    s.towOffset += (targetTow - s.towOffset) * Math.min(1, dt * 1.8);

    // Smooth blizzard & aurora transitions
    const targetBlizz = s.blizzardMode ? 1.0 : 0.2;
    s.blizzardIntensity += (targetBlizz - s.blizzardIntensity) * Math.min(1, dt * 2.0);

    const targetAurora = s.auroraMode ? 1.0 : 0.0;
    s.auroraBlend += (targetAurora - s.auroraBlend) * Math.min(1, dt * 1.8);

    // Hydraulic pump gear rotation & ice-core drill cycle
    const pumpSpeed = Math.abs(targetExt - s.legExtension) > 0.02 ? 4.2 : 0.65;
    s.gearAngle += dt * pumpSpeed;
    s.drillProgress += dt * 0.85;

    // Blowing Antarctic spindrift snow particles
    const windMult = 0.7 + s.blizzardIntensity * 3.8;
    for (const sp of s.snow) {
      sp.x += sp.vx * windMult * dt;
      sp.y += (sp.vy + Math.sin(elapsed * 2 + sp.x * 0.01) * 12) * dt;
      if (sp.x > WORLD_W + 20) sp.x = -20;
      if (sp.y > SNOW_Y + 6) {
        sp.y = -10;
        sp.x = Math.random() * WORLD_W;
      }
    }

    // Keep characters pinned cleanly to their moving decks / snow shelf
    const lift = getStationLift(s.legExtension);
    const tx = s.towOffset;
    const deckLowerY = 582 - lift;
    const deckUpperY = 486 - lift;

    for (const p of s.people) {
      if (p.id === 'hv-scientist-atmo') {
        p.x = 590 + tx + Math.sin(elapsed * 0.6) * 45;
        p.y = deckLowerY;
        p.facing = Math.cos(elapsed * 0.6) >= 0 ? 1 : -1;
        p.walkPhase += dt * 3.2;
      } else if (p.id === 'hv-glaciologist') {
        p.x = 942 + tx + Math.sin(elapsed * 0.45 + 0.8) * 26;
        p.y = deckLowerY;
        p.facing = 1;
        p.walkPhase += dt * 2.2;
      } else if (p.id === 'hv-chef') {
        p.x = 1295 + tx + Math.sin(elapsed * 0.75 + 0.3) * 38;
        p.y = deckLowerY;
        p.facing = Math.cos(elapsed * 0.75 + 0.3) >= 0 ? 1 : -1;
        p.walkPhase += dt * 3.5;
      } else if (p.id === 'hv-botanist') {
        p.x = 1455 + tx + Math.sin(elapsed * 0.55 + 1.5) * 30;
        p.y = deckUpperY;
        p.facing = Math.cos(elapsed * 0.55 + 1.5) >= 0 ? 1 : -1;
        p.walkPhase += dt * 2.8;
      } else if (p.id === 'hv-mechanic') {
        p.x = 1695 + tx + Math.sin(elapsed * 0.5) * 22;
        p.y = SNOW_Y - 2;
        p.facing = -1;
        p.walkPhase += dt * 2.0;
      } else if (p.id === 'hv-driver') {
        p.x = 285 + tx * 0.9 + Math.sin(elapsed * 0.4 + 2.0) * 18;
        p.y = SNOW_Y - 2;
        p.facing = 1;
        p.walkPhase += dt * (s.towMode ? 4.0 : 1.5);
      }
    }
  },
  draw: (ctx, raw, elapsed, options) => {
    const s = raw as unknown as HalleyViState;

    // 1. Crisp Antarctic Sky + Polar Night Aurora Australis overlay
    drawPaperSky(ctx, WORLD_W, SNOW_Y + 40, '#bfd3df', '#dce7ec', '#f0ece1');
    if (s.auroraBlend < 0.95) {
      drawCloud(ctx, ((260 + elapsed * 7) % 2450) - 130, 145, 1.5, 0.42 * (1 - s.auroraBlend));
      drawCloud(ctx, ((1380 + elapsed * 5) % 2450) - 130, 190, 1.4, 0.36 * (1 - s.auroraBlend));
    }
    drawAuroraSky(ctx, elapsed, s.auroraBlend);

    // 2. Floating 150m Brunt Ice Shelf cross-section & dark Antarctic seawater
    drawIceShelfCrossSection(ctx, elapsed, s.auroraBlend);

    // Compute dynamic vertical lift & horizontal tow offset
    const lift = getStationLift(s.legExtension);
    const tx = s.towOffset;

    const modHullBottomY = 602 - lift;
    const blueTopY = 472 - lift;
    const redTopY = 392 - lift; // double-height central red hub

    // Module horizontal spans
    const modA = { x: 455 + tx, w: 305, y: blueTopY, h: 130 };
    const modB = { x: 815 + tx, w: 315, y: blueTopY, h: 130 };
    const modC = { x: 1185 + tx, w: 360, y: redTopY, h: 210 };
    const modD = { x: 1600 + tx, w: 270, y: blueTopY, h: 130 };

    // 3. Deep Ice-Core Drilling Shaft beneath Module B (drawn before legs/modules for clean layering)
    drawDeepIceCoreRig(ctx, modB.x + 160, modHullBottomY, s.drillProgress, elapsed);

    // 4. Wind-Scour Airflow Arrows sweeping beneath the beveled hulls
    drawWindScourArrows(ctx, modA.x - 20, modHullBottomY, elapsed, s.blizzardIntensity);

    // 5. Hydraulic Climbing Legs & Giant Steel Skis under all 4 modules
    const legs: Array<{ x: number; dir: 1 | -1 }> = [
      { x: modA.x + 62, dir: 1 },
      { x: modA.x + modA.w - 62, dir: -1 },
      { x: modB.x + 62, dir: 1 },
      { x: modB.x + modB.w - 62, dir: -1 },
      { x: modC.x + 74, dir: 1 },
      { x: modC.x + modC.w - 74, dir: -1 },
      { x: modD.x + 56, dir: 1 },
      { x: modD.x + modD.w - 56, dir: -1 },
    ];
    for (const lg of legs) {
      drawSkiAndLeg(ctx, lg.x, modHullBottomY, SNOW_Y, s.legExtension, lg.dir);
    }

    // 6. Tracked Orange Antarctic Snow Tractor on the left snow shelf
    drawSnowTractor(
      ctx,
      155 + tx * 0.9,
      SNOW_Y,
      s.towMode,
      modA.x + 12,
      SNOW_Y - 14,
      elapsed
    );

    // 7. Flexible Telescoping Walkway Bridges (Bellows Links)
    drawBellowsBridge(ctx, modA.x + modA.w, blueTopY + 52, modB.x, blueTopY + 52);
    drawBellowsBridge(ctx, modB.x + modB.w, blueTopY + 52, modC.x, blueTopY + 54);
    drawBellowsBridge(ctx, modC.x + modC.w, blueTopY + 54, modD.x, blueTopY + 52);

    // 8. Linked Aerodynamic Elevated Modules (Cutaway!)
    // === MODULE A: Atmospheric & Meteorological Science Lab ===
    drawBeveledHull(ctx, modA.x, modA.y, modA.w, modA.h, '#3a6289', '#efe7d5', '#877661', s.auroraBlend);
    // Roof Meteorological Mast, Dobson Dome & Flag
    ctx.save();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(modA.x + 85, modA.y);
    ctx.lineTo(modA.x + 85, modA.y - 52);
    ctx.stroke();
    // Anemometer spinning cups
    const cupSpin = Math.sin(elapsed * (3 + s.blizzardIntensity * 9)) * 12;
    ctx.beginPath();
    ctx.moveTo(modA.x + 85 - cupSpin, modA.y - 48);
    ctx.lineTo(modA.x + 85 + cupSpin, modA.y - 48);
    ctx.stroke();
    // Dobson Ozone Dome
    ctx.fillStyle = '#d6e3ea';
    ctx.beginPath();
    ctx.arc(modA.x + 195, modA.y + 1, 22, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Atmospheric telemetry consoles inside Module A
    ctx.fillStyle = '#4e5d6c';
    ctx.fillRect(modA.x + 42, modA.y + 52, 46, 54);
    ctx.strokeRect(modA.x + 42, modA.y + 52, 46, 54);
    ctx.fillStyle = '#7cd4b0';
    ctx.fillRect(modA.x + 48, modA.y + 59, 34, 18);
    // Desk & monitor
    ctx.fillStyle = '#a8835b';
    ctx.fillRect(modA.x + 150, modA.y + 82, 82, 8);
    ctx.fillStyle = '#2d3f50';
    ctx.fillRect(modA.x + 178, modA.y + 62, 26, 20);
    ctx.restore();
    drawFlag(ctx, modA.x + 255, modA.y - 36, 28, 17, elapsed, 'union');

    // === MODULE B: Crew Quarters & Ice-Core Cold Lab ===
    drawBeveledHull(ctx, modB.x, modB.y, modB.w, modB.h, '#3a6289', '#ebe3d0', '#877661', s.auroraBlend);
    ctx.save();
    // Partition wall separating bunks from cold lab
    ctx.fillStyle = '#b9ab92';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.fillRect(modB.x + 112, modB.y + 18, 8, 92);
    ctx.strokeRect(modB.x + 112, modB.y + 18, 8, 92);
    // Double bunk beds on left side
    ctx.fillStyle = '#8b6848';
    ctx.fillRect(modB.x + 32, modB.y + 55, 66, 6);
    ctx.fillRect(modB.x + 32, modB.y + 92, 66, 6);
    ctx.fillStyle = '#c24334';
    ctx.fillRect(modB.x + 34, modB.y + 49, 48, 6);
    ctx.fillStyle = '#3a6289';
    ctx.fillRect(modB.x + 34, modB.y + 86, 48, 6);
    // Ice-core drilling hoist frame inside right bay
    ctx.strokeStyle = '#3f4b57';
    ctx.lineWidth = 2.4;
    ctx.strokeRect(modB.x + 146, modB.y + 24, 28, 84);
    // Glowing ice-core sample on lab bench
    ctx.fillStyle = '#a7e8f7';
    ctx.fillRect(modB.x + 206, modB.y + 80, 52, 10);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.strokeRect(modB.x + 206, modB.y + 80, 52, 10);
    ctx.fillStyle = '#9a7a56';
    ctx.fillRect(modB.x + 196, modB.y + 90, 74, 18);
    ctx.restore();

    // === MODULE C: Double-Height Red Central Social Hub ===
    drawBeveledHull(ctx, modC.x, modC.y, modC.w, modC.h, '#c24334', '#f4ebd7', '#947452', s.auroraBlend);
    ctx.save();
    // Mezzanine upper floor deck
    const mezzY = modC.y + 98;
    ctx.fillStyle = '#8c6945';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.fillRect(modC.x + 18, mezzY, modC.w - 36, 9);
    ctx.strokeRect(modC.x + 18, mezzY, modC.w - 36, 9);

    // Lower Level Left: Mess Dining Table & Galley Counter
    ctx.fillStyle = '#b48a5a';
    ctx.fillRect(modC.x + 36, modC.y + 174, 96, 8);
    ctx.strokeRect(modC.x + 36, modC.y + 174, 96, 8);
    // Galley stove & soup pot
    ctx.fillStyle = '#6c757d';
    ctx.fillRect(modC.x + 146, modC.y + 162, 42, 30);
    ctx.strokeRect(modC.x + 146, modC.y + 162, 42, 30);

    // Center: Cedar-slat Spiral Staircase linking decks
    ctx.strokeStyle = '#5c4128';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(modC.x + 225, modC.y + 192);
    ctx.lineTo(modC.x + 225, modC.y + 42);
    ctx.stroke();
    for (let st = 0; st < 8; st++) {
      const sy = modC.y + 184 - st * 12;
      const sx = modC.x + 225 + Math.sin(st * 0.9) * 18;
      ctx.fillStyle = '#c49660';
      ctx.fillRect(Math.min(modC.x + 225, sx), sy, Math.abs(sx - (modC.x + 225)) + 14, 4);
    }

    // Upper Level Left: Indoor Climbing Wall with colorful holds
    ctx.fillStyle = '#d4c3a3';
    ctx.fillRect(modC.x + 30, modC.y + 22, 72, 74);
    ctx.strokeRect(modC.x + 30, modC.y + 22, 72, 74);
    const holdColors = ['#c24334', '#3a6289', '#e2a336', '#4c9f58'];
    for (let h = 0; h < 10; h++) {
      ctx.fillStyle = holdColors[h % holdColors.length];
      ctx.beginPath();
      ctx.arc(modC.x + 40 + ((h * 19) % 52), modC.y + 30 + ((h * 23) % 58), 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Upper Level Right: Glowing Hydroponic Salad Farm
    const hydroX = modC.x + 255;
    const hydroY = modC.y + 26;
    const ledGlow = ctx.createRadialGradient(hydroX + 38, hydroY + 34, 6, hydroX + 38, hydroY + 34, 56);
    ledGlow.addColorStop(0, 'rgba(244, 146, 224, 0.45)');
    ledGlow.addColorStop(1, 'rgba(244, 146, 224, 0)');
    ctx.fillStyle = ledGlow;
    ctx.fillRect(hydroX - 18, hydroY - 10, 112, 85);

    ctx.strokeStyle = '#4e5964';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(hydroX, hydroY, 76, 68);
    // 2 hydroponic nutrient trays with fresh green lettuce leaves
    for (let tray = 0; tray < 2; tray++) {
      const ty = hydroY + 26 + tray * 30;
      ctx.fillStyle = '#e7edf2';
      ctx.fillRect(hydroX + 4, ty, 68, 7);
      ctx.strokeRect(hydroX + 4, ty, 68, 7);
      // Pink/warm-white LED bar above tray
      ctx.fillStyle = '#f8a8e8';
      ctx.fillRect(hydroX + 6, ty - 20, 64, 3.5);
      // Lush green crops
      ctx.fillStyle = '#5bb354';
      for (let c = 0; c < 5; c++) {
        ctx.beginPath();
        ctx.arc(hydroX + 12 + c * 13, ty - 3, 5.5, Math.PI, 0);
        ctx.fill();
      }
    }

    // Panoramic Observation Skylight dome on top of Red Hub
    ctx.fillStyle = s.auroraBlend > 0.4 ? '#35516d' : '#cfe3ec';
    ctx.beginPath();
    ctx.roundRect(modC.x + 125, modC.y - 12, 110, 16, 6);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // === MODULE D: Power, CHP Generators & Hydraulic Manifold ===
    drawBeveledHull(ctx, modD.x, modD.y, modD.w, modD.h, '#3a6289', '#e8e0ce', '#7c6e5c', s.auroraBlend);
    ctx.save();
    // Twin CHP Diesel-Electric Generator housings
    ctx.fillStyle = '#606d7a';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.fillRect(modD.x + 34, modD.y + 48, 86, 58);
    ctx.strokeRect(modD.x + 34, modD.y + 48, 86, 58);
    // Hydraulic pump manifold tank
    ctx.fillStyle = '#d47c34';
    ctx.fillRect(modD.x + 178, modD.y + 58, 54, 48);
    ctx.strokeRect(modD.x + 178, modD.y + 58, 54, 48);
    // Exhaust stack on roof
    ctx.fillStyle = '#474e57';
    ctx.fillRect(modD.x + 68, modD.y - 26, 12, 26);
    ctx.strokeRect(modD.x + 68, modD.y - 26, 12, 26);
    ctx.restore();
    // Rotating Hydraulic Flywheel Gears inside Module D
    drawGear(ctx, modD.x + 150, modD.y + 78, 16, 10, s.gearAngle, '#a6895a');
    drawGear(ctx, modD.x + 174, modD.y + 62, 11, 8, -s.gearAngle * 1.4, '#8d7963');

    // 9. Animated People
    for (const p of s.people) {
      drawPerson(ctx, p, options.followedPersonId === p.id, options.hoveredPersonId === p.id);
    }

    // 10. Blowing Antarctic Spindrift Snow Particles
    ctx.save();
    for (const sp of s.snow) {
      ctx.fillStyle = `rgba(250, 252, 255, ${Math.min(0.92, sp.alpha * (0.65 + s.blizzardIntensity))})`;
      ctx.beginPath();
      if (s.blizzardIntensity > 0.45) {
        // Wind-streaked spindrift flakes
        ctx.ellipse(sp.x, sp.y, sp.r * (1.5 + s.blizzardIntensity * 2.2), sp.r * 0.75, 0.14, 0, Math.PI * 2);
      } else {
        ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
      }
      ctx.fill();
    }
    ctx.restore();

    // 11. World Labels & Numbered Callouts
    if (options.showLabels) {
      drawWorldLabel(ctx, 'MODULE A · ATMOSPHERIC LAB', modA.x + modA.w / 2, modA.y - 54, 12);
      drawWorldLabel(ctx, 'MODULE B · CREW & ICE-CORE LAB', modB.x + modB.w / 2, modB.y - 22, 12);
      drawWorldLabel(ctx, 'CENTRAL RED SOCIAL HUB & HYDROPONICS', modC.x + modC.w / 2, modC.y - 32, 13);
      drawWorldLabel(ctx, 'MODULE D · CHP POWER & HYDRAULICS', modD.x + modD.w / 2, modD.y - 42, 12);
      drawWorldLabel(ctx, 'SNOW TRACTOR', 222 + tx * 0.9, SNOW_Y - 104, 12);
      drawWorldLabel(ctx, '150M FLOATING BRUNT ICE SHELF (ANNUAL FIRN STRATA)', 1100, 815, 13);
      drawWorldLabel(ctx, 'DEEP GLACIAL ICE', 520, 1020, 12);
      drawWorldLabel(ctx, 'FREEZING ANTARCTIC SEAWATER', 1100, 1185, 13);
      drawWorldLabel(ctx, 'ICE-SHELF CHASM', 1985, 690, 12);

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

export default halleyViScene;
