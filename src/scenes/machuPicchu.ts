import {
  INK,
  INK_SOFT,
  drawCalloutBadge,
  drawCloud,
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
  vx: number;
  vy: number;
  len: number;
}

interface MistPuff {
  x: number;
  y: number;
  scale: number;
  speed: number;
  alpha: number;
}

interface TerraceDef {
  id: number;
  leftX: number;
  topY: number;
  rightTopX: number;
  bottomY: number;
  batterOffset: number; // inward tilt: bottom of outer wall extends rightward by this much
  wallThickness: number;
  cropType: 'maize' | 'quinoa' | 'potato';
}

interface MachuPicchuState {
  stormMode: boolean;
  stormIntensity: number; // 0..1 smooth blend
  quakeMode: boolean;
  quakeIntensity: number; // 0..1 smooth blend
  fountainsFlowing: boolean;
  fountainFlow: number; // 0.08..1.0 smooth blend
  mistActive: boolean;
  mistIntensity: number; // 0.15..1.0 smooth blend
  rain: RainDrop[];
  mist: MistPuff[];
  people: Person[];
}

// Four stepped agricultural *andenes* terraces with cutaway 4-layer cross-sections
const TERRACES: TerraceDef[] = [
  {
    id: 1,
    leftX: 250,
    topY: 430,
    rightTopX: 645,
    bottomY: 590,
    batterOffset: 24,
    wallThickness: 36,
    cropType: 'quinoa',
  },
  {
    id: 2,
    leftX: 465,
    topY: 590,
    rightTopX: 880,
    bottomY: 750,
    batterOffset: 26,
    wallThickness: 38,
    cropType: 'maize',
  },
  {
    id: 3,
    leftX: 690,
    topY: 750,
    rightTopX: 1120,
    bottomY: 915,
    batterOffset: 28,
    wallThickness: 40,
    cropType: 'potato',
  },
  {
    id: 4,
    leftX: 915,
    topY: 915,
    rightTopX: 1350,
    bottomY: 1085,
    batterOffset: 30,
    wallThickness: 42,
    cropType: 'maize',
  },
];

// 16 stepped stone fountain basins (*pacchas*) descending beside the terraces
const FOUNTAIN_COUNT = 16;

function getFountainRect(index: number): { x: number; y: number; w: number; h: number } {
  const t = index / (FOUNTAIN_COUNT - 1);
  return {
    x: 1358 + t * 385,
    y: 378 + t * 620,
    w: 36,
    h: 18,
  };
}

const CALLOUTS: Callout[] = [
  {
    id: 'mp-01',
    number: 1,
    title: 'Basal Granite Rubble Gallery',
    subtitle: '60% of the engineering lies hidden underground',
    category: 'Secret',
    x: 785,
    y: 715,
    tourZoom: 1.55,
    description:
      'At the bottom of every terrace rests a deep bed of hand-packed, fist-to-boulder-sized granite rubble wedged against the mountain bedrock. This unseen void gallery lets torrential Andean rainwater drain horizontally in minutes rather than saturating the slope.',
    funFact:
      'Over 60% of the construction effort at Machu Picchu is buried beneath the surface—the visible stone walls are merely the final retaining skin!',
    engineeringNote:
      'Void ratios of 35–45% in the basal granite cobble layer provide hydraulic conductivity exceeding 10 cm/s, preventing hydrostatic pore-pressure buildup behind the retaining walls during 2,000 mm/yr cloud-forest monsoons.',
  },
  {
    id: 'mp-02',
    number: 2,
    title: 'Gravel & Coarse Sand Filter Matrix',
    subtitle: 'Graded 4-layer anti-clogging strata',
    category: 'Engineering',
    x: 970,
    y: 825,
    tourZoom: 1.65,
    description:
      'Directly above the large granite stones sit two carefully graded filter layers: medium crushed gravel topped by coarse Andean river sand. Together they strain out silt and clay so fine topsoil never washes down to choke the basal drainage stones.',
    funFact:
      'Modern geotechnical engineers use this exact principle—called an "inverted filter" or Terzaghi filter—under highways and earth dams 500 years later!',
    engineeringNote:
      'Each stratum satisfies piping stability criteria (D15_filter / D85_base < 5): topsoil (~0.05 mm) is retained by coarse sand (0.5–2 mm), held by crushed gravel (10–30 mm), bridging the 80–250 mm granite rubble.',
  },
  {
    id: 'mp-03',
    number: 3,
    title: 'Mortarless Inward-Battered Retaining Walls',
    subtitle: 'Seismic dry-stone masonry tilted into the slope',
    category: 'Structure',
    x: 892,
    y: 668,
    tourZoom: 1.55,
    description:
      'Each terrace face is built of interlocking polygonal granite blocks fitted with zero mortar and tilted inward at a subtle 5°–8° batter toward the mountain. During earthquakes, the stones flex, absorb energy, and settle back into tighter lock!',
    funFact:
      'Because Machu Picchu sits atop two active tectonic faults, mortared walls would snap and collapse—Inca dry-stone masonry simply "dances" and re-seats itself.',
    engineeringNote:
      'An inward batter of ~1:10 shifts the wall center of gravity toward the retained backfill, reducing overturning moment while dry-stone friction joints dissipate seismic shear waves via micro-slippage without brittle tensile fracture.',
  },
  {
    id: 'mp-04',
    number: 4,
    title: '16 Cascading Ceremonial Fountains',
    subtitle: 'Step-by-step gravity-fed granite pacchas',
    category: 'Machinery',
    x: 1555,
    y: 685,
    tourZoom: 1.35,
    description:
      'Clear groundwater from a 749-meter mountain canal enters a ceremonial stairway of 16 carved stone basins (pacchas). Each lip narrows the jet so water leaps cleanly into the basin below without splashing away a single drop.',
    funFact:
      'Inca hydraulic planners designed the water supply for a steady yield of ~20–120 liters per minute—enough for both ritual purification and drinking water for 1,000 residents.',
    engineeringNote:
      'The 749 m stone-lined supply canal drops at an average slope of 1.0%–4.8% to sustain subcritical open-channel flow (Froude number < 1), preventing erosion before entering the stepped fountain cascade.',
  },
  {
    id: 'mp-05',
    number: 5,
    title: 'Fertile Valley-Hauled Topsoil Crops',
    subtitle: 'Maize, quinoa & potatoes above the cloud line',
    category: 'Daily Life',
    x: 560,
    y: 575,
    tourZoom: 1.5,
    description:
      'High mountain granite ridges have almost no natural soil. Inca workers hauled baskets of rich dark loam all the way up from the Urubamba River valley below to fill the top layer of every terrace, creating warm microclimates for maize, quinoa, and potatoes.',
    funFact:
      'Dark granite retaining walls absorb intense Andean sunlight by day and radiate warmth at night, stretching the frost-free growing season!',
    engineeringNote:
      'Topsoil thickness averages 0.45–0.60 m—deep enough for root moisture retention while maintaining rapid vertical infiltration (~25–50 mm/hr) into the underlying sand-gravel filter matrix.',
  },
  {
    id: 'mp-06',
    number: 6,
    title: 'Drainage Weep Holes & Fault-Line Spring',
    subtitle: 'Hydrostatic pressure relief & tectonic water source',
    category: 'Engineering',
    x: 1125,
    y: 895,
    tourZoom: 1.6,
    description:
      'Square stone weep holes pierced near the base of every retaining wall discharge filtered rainwater harmlessly onto stone splash aprons below. Meanwhile, the mountain fault zone itself acts as a natural collector feeding the spring canal above.',
    funFact:
      'Without weep holes, trapped storm water could exert tons of hydraulic pressure—turning a terrace wall into a bursting dam during heavy rains.',
    engineeringNote:
      'Basal weep outlets aligned with the granite rubble gallery keep the phreatic surface near zero head at the wall heel, eliminating uplift and hydrostatic thrust across all terrace tiers.',
  },
];

function createPeople(): Person[] {
  return [
    {
      id: 'mp-planner',
      name: 'Mayta Yupanqui',
      role: 'Inca Hydraulic Planner',
      location: '749m Spring Canal Ridge',
      thought: 'Keep the canal grade gentle—one to four percent—so the spring never erodes its stone bed.',
      x: 430,
      y: 340,
      facing: 1,
      walkPhase: 0.2,
      coatColor: '#9e4135',
      hatStyle: 'cap',
      hatColor: '#d4a64a',
      holdingProp: 'scroll',
    },
    {
      id: 'mp-mason',
      name: 'Kuntur Roca',
      role: 'Dry-Stone Mason',
      location: 'Terrace 2 Retaining Wall',
      thought: 'No mortar needed—tilt each granite block inward and wedge it tight to withstand the tremors.',
      x: 912,
      y: 748,
      facing: -1,
      walkPhase: 1.1,
      coatColor: '#7a634c',
      hatStyle: 'cap',
      hatColor: '#5c3c2e',
      holdingProp: 'wrench',
    },
    {
      id: 'mp-farmer',
      name: 'Mama Ocllo',
      role: 'Maize & Quinoa Farmer',
      location: 'Terrace 3 Crop Beds',
      thought: 'The dark valley soil drains fast yet holds warmth through the chill Andean night.',
      x: 825,
      y: 748,
      facing: 1,
      walkPhase: 0.7,
      coatColor: '#b34b3c',
      hatStyle: 'bonnet',
      hatColor: '#3a4a5c',
      holdingProp: 'shovel',
    },
    {
      id: 'mp-gatekeeper',
      name: 'Tupac Huallpa',
      role: 'Water-Gate Keeper',
      location: 'Paccha Fountain Head',
      thought: 'With the stone sluice raised, all sixteen ceremonial fountains sing down the ridge.',
      x: 1320,
      y: 368,
      facing: 1,
      walkPhase: 0.4,
      coatColor: '#486a73',
      hatStyle: 'cap',
      hatColor: '#c98e40',
    },
    {
      id: 'mp-wright',
      name: 'Kenneth Wright',
      role: 'Paleohydrologist',
      location: 'Lower Terrace Cutaway',
      thought: 'Remarkable! Coarse sand over gravel over granite rubble—sixty percent of the marvel is underground.',
      x: 1205,
      y: 913,
      facing: -1,
      walkPhase: 1.8,
      coatColor: '#5c6b57',
      hatStyle: 'cap',
      hatColor: '#9c8a6b',
      holdingProp: 'scroll',
    },
    {
      id: 'mp-herder',
      name: 'Chaska Quispe',
      role: 'Alpaca Herder',
      location: 'Upper Terrace Pasture',
      thought: 'Steady, little alpaca—fresh mountain mist is rolling across Huayna Picchu.',
      x: 345,
      y: 428,
      facing: 1,
      walkPhase: 2.3,
      coatColor: '#8c5a6c',
      hatStyle: 'bonnet',
      hatColor: '#b56c3b',
    },
  ];
}

function createRain(): RainDrop[] {
  const drops: RainDrop[] = [];
  for (let i = 0; i < 160; i++) {
    drops.push({
      x: Math.random() * 2200,
      y: Math.random() * 1250,
      vx: -95 - Math.random() * 35,
      vy: 420 + Math.random() * 160,
      len: 14 + Math.random() * 12,
    });
  }
  return drops;
}

function createMist(): MistPuff[] {
  return [
    { x: 180, y: 205, scale: 1.7, speed: 12, alpha: 0.36 },
    { x: 640, y: 175, scale: 2.1, speed: 9, alpha: 0.3 },
    { x: 1180, y: 215, scale: 1.85, speed: 14, alpha: 0.38 },
    { x: 1580, y: 155, scale: 2.25, speed: 11, alpha: 0.34 },
    { x: 1880, y: 265, scale: 1.9, speed: 15, alpha: 0.4 },
    { x: 1560, y: 520, scale: 1.45, speed: 13, alpha: 0.28 },
    { x: 1780, y: 840, scale: 1.75, speed: 10, alpha: 0.32 },
  ];
}

// Draw distant Andean mountain silhouettes & Huayna Picchu peak
function drawAndeanBackdrop(ctx: CanvasRenderingContext2D, stormIntensity: number) {
  ctx.save();

  // Far misty Cordillera ridge
  ctx.fillStyle = stormIntensity > 0.4 ? '#8a998e' : '#a8b7aa';
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.lineTo(240, 260);
  ctx.lineTo(520, 355);
  ctx.lineTo(840, 210);
  ctx.lineTo(1160, 330);
  ctx.lineTo(1480, 175);
  ctx.lineTo(1860, 315);
  ctx.lineTo(2200, 195);
  ctx.lineTo(2200, 1250);
  ctx.lineTo(0, 1250);
  ctx.closePath();
  ctx.fill();

  // Iconic Huayna Picchu granite spire rising behind the upper-right
  const hpGrad = ctx.createLinearGradient(1420, 80, 1960, 680);
  hpGrad.addColorStop(0, '#627c5c');
  hpGrad.addColorStop(0.55, '#728769');
  hpGrad.addColorStop(1, '#586c52');
  ctx.fillStyle = hpGrad;
  ctx.beginPath();
  ctx.moveTo(1260, 560);
  ctx.lineTo(1450, 340);
  ctx.lineTo(1575, 225);
  ctx.lineTo(1655, 102); // Huayna Picchu summit
  ctx.lineTo(1715, 128);
  ctx.lineTo(1795, 265);
  ctx.lineTo(1960, 415);
  ctx.lineTo(2200, 520);
  ctx.lineTo(2200, 1180);
  ctx.lineTo(1260, 1180);
  ctx.closePath();
  ctx.fill();

  // Granite cliff shading & vertical crags on Huayna Picchu
  ctx.strokeStyle = INK_SOFT;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(1450, 340);
  ctx.lineTo(1575, 225);
  ctx.lineTo(1655, 102);
  ctx.lineTo(1715, 128);
  ctx.lineTo(1795, 265);
  ctx.lineTo(1960, 415);
  ctx.lineTo(2200, 520);
  ctx.stroke();

  // Cliff face shadow & hatching lines
  ctx.fillStyle = 'rgba(46, 56, 44, 0.24)';
  ctx.beginPath();
  ctx.moveTo(1655, 102);
  ctx.lineTo(1715, 128);
  ctx.lineTo(1795, 265);
  ctx.lineTo(1910, 480);
  ctx.lineTo(1675, 490);
  ctx.lineTo(1635, 290);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(51, 40, 31, 0.22)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 8; i++) {
    const cx = 1585 + i * 32;
    const cy = 175 + Math.abs(i - 2) * 38;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx - 12, cy + 75);
    ctx.stroke();
  }

  // Tiny upper summit terraces on Huayna Picchu
  ctx.strokeStyle = 'rgba(51, 40, 31, 0.45)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 3; i++) {
    const ty = 148 + i * 15;
    ctx.beginPath();
    ctx.moveTo(1635 - i * 8, ty);
    ctx.lineTo(1692 + i * 6, ty);
    ctx.stroke();
  }

  ctx.restore();
}

// Draw the Urubamba River Canyon far below at bottom-right
function drawUrubambaValley(ctx: CanvasRenderingContext2D, elapsed: number) {
  ctx.save();

  // Steep canyon valley wall framing the river
  ctx.fillStyle = '#53684c';
  ctx.beginPath();
  ctx.moveTo(1320, 1085);
  ctx.lineTo(1560, 960);
  ctx.lineTo(2200, 740);
  ctx.lineTo(2200, 1250);
  ctx.lineTo(1320, 1250);
  ctx.closePath();
  ctx.fill();

  // Canyon floor & river channel
  drawWaterBand(ctx, 1340, 1135, 860, 115, elapsed, '#84aab0', '#58828a');

  // Whitewater rapids lines
  ctx.strokeStyle = 'rgba(255, 252, 244, 0.58)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 12; i++) {
    const rx = 1400 + ((i * 85 + elapsed * 42) % 760);
    const ry = 1158 + (i % 4) * 18;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.quadraticCurveTo(rx + 18, ry - 4, rx + 36, ry + 1);
    ctx.stroke();
  }

  ctx.restore();
}

// Draw the main mountain granite bedrock supporting the terraces
function drawMountainBedrock(ctx: CanvasRenderingContext2D, quakeIntensity: number, elapsed: number) {
  ctx.save();

  // Main sloping granite mountain cross-section from upper-left to bottom-right
  const rockGrad = ctx.createLinearGradient(0, 220, 1400, 1200);
  rockGrad.addColorStop(0, '#9a9285');
  rockGrad.addColorStop(0.5, '#867e72');
  rockGrad.addColorStop(1, '#736c61');

  ctx.fillStyle = rockGrad;
  ctx.beginPath();
  ctx.moveTo(0, 215);
  ctx.lineTo(225, 215);
  ctx.lineTo(250, 340);
  ctx.lineTo(1345, 340);
  ctx.lineTo(1360, 385);
  ctx.lineTo(1755, 995);
  ctx.lineTo(1755, 1140);
  ctx.lineTo(1345, 1250);
  ctx.lineTo(0, 1250);
  ctx.closePath();
  ctx.fill();

  // Green mountain turf along upper left slope
  ctx.fillStyle = '#68875a';
  ctx.beginPath();
  ctx.moveTo(0, 212);
  ctx.lineTo(220, 212);
  ctx.lineTo(250, 340);
  ctx.lineTo(540, 340);
  ctx.lineTo(540, 354);
  ctx.lineTo(235, 354);
  ctx.lineTo(205, 228);
  ctx.lineTo(0, 228);
  ctx.closePath();
  ctx.fill();

  // Geological granite fracture lines & cross-hatching in cutaway bedrock
  ctx.strokeStyle = 'rgba(51, 40, 31, 0.24)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 18; i++) {
    const bx = 35 + i * 52;
    const by = 410 + (i % 5) * 145;
    if (by < 1210) {
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + 70, by + 48);
      ctx.lineTo(bx + 115, by + 62);
      ctx.stroke();
    }
  }

  // Fault-line water fissure on upper-left feeding the 749m spring
  ctx.strokeStyle = '#4888a4';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(45, 240);
  ctx.quadraticCurveTo(95, 290, 128, 336);
  ctx.stroke();

  // Seismic wave pulses in bedrock when Earthquake Flex mode is active
  if (quakeIntensity > 0.04) {
    ctx.strokeStyle = `rgba(196, 92, 46, ${quakeIntensity * 0.55})`;
    ctx.lineWidth = 2.2;
    for (let ring = 0; ring < 4; ring++) {
      const r = ((elapsed * 110 + ring * 95) % 380) + 25;
      const alpha = Math.max(0, 1 - r / 405) * quakeIntensity * 0.6;
      ctx.strokeStyle = `rgba(196, 92, 46, ${alpha})`;
      ctx.beginPath();
      ctx.arc(440, 960, r, -Math.PI * 0.65, 0.15);
      ctx.stroke();
    }
  }

  // Inca Citadel Silhouette (Temple & Watchtower) on upper ridge
  drawUpperIncaCitadel(ctx);

  ctx.restore();
}

function drawUpperIncaCitadel(ctx: CanvasRenderingContext2D) {
  ctx.save();

  // Base stone platform
  ctx.fillStyle = '#aba08e';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.fillRect(140, 295, 240, 45);
  ctx.strokeRect(140, 295, 240, 45);

  // Two Inca stone buildings with characteristic trapezoidal doorways & thatched roofs
  const buildings = [
    { x: 155, y: 235, w: 96, h: 60 },
    { x: 268, y: 245, w: 95, h: 50 },
  ];

  for (const b of buildings) {
    // Dry-stone wall
    ctx.fillStyle = '#bdb19c';
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.strokeRect(b.x, b.y, b.w, b.h);

    // Ashlar stone joint lines
    ctx.strokeStyle = 'rgba(51, 40, 31, 0.25)';
    ctx.lineWidth = 0.9;
    for (let ry = b.y + 12; ry < b.y + b.h; ry += 12) {
      ctx.beginPath();
      ctx.moveTo(b.x, ry);
      ctx.lineTo(b.x + b.w, ry);
      ctx.stroke();
    }

    // Trapezoidal Inca doorway
    ctx.fillStyle = '#3d3228';
    ctx.beginPath();
    ctx.moveTo(b.x + b.w * 0.36, b.y + b.h);
    ctx.lineTo(b.x + b.w * 0.4, b.y + b.h * 0.38);
    ctx.lineTo(b.x + b.w * 0.6, b.y + b.h * 0.38);
    ctx.lineTo(b.x + b.w * 0.64, b.y + b.h);
    ctx.closePath();
    ctx.fill();

    // Thatched ichu-grass gable roof
    ctx.fillStyle = '#b79763';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(b.x - 8, b.y + 2);
    ctx.lineTo(b.x + b.w / 2, b.y - 32);
    ctx.lineTo(b.x + b.w + 8, b.y + 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

// Draw a tiny illustrated alpaca beside the herder on Terrace 1
function drawAlpaca(ctx: CanvasRenderingContext2D, x: number, y: number, elapsed: number) {
  ctx.save();
  ctx.translate(x, y);
  const nod = Math.sin(elapsed * 2.1) * 1.4;

  // Shadow
  ctx.fillStyle = 'rgba(43, 35, 28, 0.22)';
  ctx.beginPath();
  ctx.ellipse(0, 1, 11, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-6, -8);
  ctx.lineTo(-6, 0);
  ctx.moveTo(-2, -8);
  ctx.lineTo(-2, 0);
  ctx.moveTo(4, -8);
  ctx.lineTo(4, 0);
  ctx.moveTo(8, -8);
  ctx.lineTo(8, 0);
  ctx.stroke();

  // Woolly cream/tan body
  ctx.fillStyle = '#ece2cc';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.roundRect(-9, -18, 20, 11, 5);
  ctx.fill();
  ctx.stroke();

  // Long neck & head
  ctx.beginPath();
  ctx.moveTo(6, -15);
  ctx.lineTo(9, -28 + nod);
  ctx.lineTo(15, -27 + nod);
  ctx.lineTo(14, -22 + nod);
  ctx.lineTo(10, -14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Ears
  ctx.beginPath();
  ctx.moveTo(9, -28 + nod);
  ctx.lineTo(8, -32 + nod);
  ctx.lineTo(11, -28 + nod);
  ctx.stroke();

  ctx.restore();
}

// Draw the 4 engineered subsurface layers + battered mortarless dry-stone retaining wall + crops + weep hole
function drawTerraceCutaway(
  ctx: CanvasRenderingContext2D,
  t: TerraceDef,
  elapsed: number,
  stormIntensity: number,
  quakeIntensity: number
) {
  ctx.save();

  const h = t.bottomY - t.topY;
  // Layer heights from top to bottom:
  // Topsoil (22%), Coarse Sand (16%), Crushed Gravel (20%), Basal Granite Rubble (42%)
  const topsoilH = h * 0.22;
  const sandH = h * 0.16;
  const gravelH = h * 0.2;
  const rubbleH = h - topsoilH - sandH - gravelH;

  const y1 = t.topY;
  const y2 = y1 + topsoilH;
  const y3 = y2 + sandH;
  const y4 = y3 + gravelH;
  const y5 = t.bottomY;

  // Inner wall back edge tilts outward at bottom matching outer wall batter
  const wallInnerTopX = t.rightTopX - t.wallThickness;
  const wallInnerBotX = t.rightTopX + t.batterOffset - t.wallThickness;

  // Helper to compute inner-wall X at any depth Y
  const innerXAt = (y: number) => {
    const frac = (y - y1) / h;
    return wallInnerTopX + frac * (wallInnerBotX - wallInnerTopX);
  };

  // Helper to draw a horizontal stratum polygon bounded on left by leftX and right by battered wall
  const fillStratum = (topY: number, botY: number, fill: string) => {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(t.leftX, topY);
    ctx.lineTo(innerXAt(topY), topY);
    ctx.lineTo(innerXAt(botY), botY);
    ctx.lineTo(t.leftX, botY);
    ctx.closePath();
    ctx.fill();
  };

  // 1. Basal Granite Rubble Gallery (#8b8479)
  fillStratum(y4, y5, '#8b8479');

  // 2. Medium Crushed Gravel (#a39988)
  fillStratum(y3, y4, '#a39988');

  // 3. Coarse Sand Sub-Filter (#cdb992)
  fillStratum(y2, y3, '#cdb992');

  // 4. Rich Agricultural Topsoil (#5c4734)
  fillStratum(y1, y2, '#5c4734');

  // Clip textures cleanly inside the 4-layer cutaway polygon
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(t.leftX, y1);
  ctx.lineTo(wallInnerTopX, y1);
  ctx.lineTo(wallInnerBotX, y5);
  ctx.lineTo(t.leftX, y5);
  ctx.closePath();
  ctx.clip();

  // Texture Layer 1: Large angular granite boulders in basal rubble gallery
  ctx.strokeStyle = 'rgba(51, 40, 31, 0.55)';
  ctx.lineWidth = 1.2;
  const rubbleCols = Math.floor((wallInnerBotX - t.leftX) / 30);
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col <= rubbleCols; col++) {
      const seed = t.id * 100 + row * 31 + col * 17;
      const bx = t.leftX + 12 + col * 29 + (row % 2) * 13 + Math.sin(seed) * 4;
      const by = y4 + 13 + row * (rubbleH / 3.1) + Math.cos(seed) * 3;
      const rx = 11 + (seed % 6);
      const ry = 8 + (seed % 4);
      ctx.fillStyle = (row + col) % 2 === 0 ? '#787166' : '#9c9487';
      ctx.beginPath();
      ctx.moveTo(bx - rx, by + 2);
      ctx.lineTo(bx - rx * 0.4, by - ry);
      ctx.lineTo(bx + rx * 0.7, by - ry * 0.8);
      ctx.lineTo(bx + rx, by + ry * 0.4);
      ctx.lineTo(bx + rx * 0.2, by + ry);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  // Texture Layer 2: Medium crushed gravel pebbles
  for (let i = 0; i < 65; i++) {
    const seed = t.id * 211 + i * 37;
    const gx = t.leftX + 8 + ((seed * 43) % Math.max(10, Math.floor(wallInnerBotX - t.leftX - 16)));
    const gy = y3 + 4 + ((seed * 19) % Math.max(6, Math.floor(gravelH - 8)));
    ctx.fillStyle = i % 2 === 0 ? '#7c7467' : '#bcb3a3';
    ctx.beginPath();
    ctx.ellipse(gx, gy, 4 + (i % 3), 2.8 + (i % 2), (seed % 6) * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Texture Layer 3: Coarse sand grains
  for (let i = 0; i < 110; i++) {
    const seed = t.id * 313 + i * 29;
    const sx = t.leftX + 6 + ((seed * 53) % Math.max(10, Math.floor(wallInnerBotX - t.leftX - 12)));
    const sy = y2 + 3 + ((seed * 23) % Math.max(5, Math.floor(sandH - 6)));
    ctx.fillStyle = i % 3 === 0 ? '#9c8662' : '#e0cfad';
    ctx.fillRect(sx, sy, 2, 2);
  }

  // Texture Layer 4: Organic root fibers & soil clods in topsoil
  ctx.strokeStyle = 'rgba(130, 155, 86, 0.35)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 18; i++) {
    const rx = t.leftX + 18 + i * 20;
    ctx.beginPath();
    ctx.moveTo(rx, y1 + 2);
    ctx.quadraticCurveTo(rx + (i % 2 === 0 ? 4 : -4), y1 + 14, rx + 1, y1 + 22);
    ctx.stroke();
  }

  // Layer boundary ink strokes
  ctx.strokeStyle = INK_SOFT;
  ctx.lineWidth = 1.2;
  for (const ly of [y2, y3, y4]) {
    ctx.beginPath();
    ctx.moveTo(t.leftX, ly);
    ctx.lineTo(innerXAt(ly), ly);
    ctx.stroke();
  }

  // Animated Percolation Droplets & Blue Arrows flowing Topsoil -> Sand -> Gravel -> Rubble -> Weep Hole!
  const percAlpha = 0.2 + stormIntensity * 0.72;
  const speed = 28 + stormIntensity * 68;
  const colSpan = wallInnerTopX - t.leftX - 45;
  const arrowCount = 6;
  for (let i = 0; i < arrowCount; i++) {
    const px = t.leftX + 34 + (i / (arrowCount - 1)) * colSpan;
    const cycle = (elapsed * speed + i * 32 + t.id * 25) % (h + 40);

    if (cycle < h - 22) {
      // Vertical percolation downward through the 4 layers
      const py = y1 + 6 + cycle;
      ctx.fillStyle = `rgba(62, 148, 204, ${percAlpha})`;
      ctx.strokeStyle = `rgba(218, 242, 255, ${percAlpha * 0.9})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(px, py, 3 + stormIntensity * 2, 0, Math.PI * 2);
      ctx.fill();

      // Downward hydraulic arrow when storm drainage is active
      if (stormIntensity > 0.15) {
        ctx.strokeStyle = `rgba(68, 165, 224, ${stormIntensity * 0.85})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px, py - 14);
        ctx.lineTo(px, py);
        ctx.lineTo(px - 4, py - 5);
        ctx.moveTo(px, py);
        ctx.lineTo(px + 4, py - 5);
        ctx.stroke();
      }
    } else {
      // Horizontal drainage along the basal granite rubble gallery toward the weep hole!
      const hFrac = (cycle - (h - 22)) / 62;
      const hx = px + hFrac * (wallInnerBotX - px);
      const hy = y5 - 16 + Math.sin(hx * 0.08) * 3;
      ctx.fillStyle = `rgba(68, 165, 224, ${percAlpha})`;
      ctx.beginPath();
      ctx.arc(hx, hy, 3 + stormIntensity * 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore(); // end stratum clip

  // Cutaway border outline around subsurface strata
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(t.leftX, y1);
  ctx.lineTo(wallInnerTopX, y1);
  ctx.lineTo(wallInnerBotX, y5);
  ctx.lineTo(t.leftX, y5);
  ctx.closePath();
  ctx.stroke();

  // Green turf strip & crops on top surface
  ctx.fillStyle = '#6b8d56';
  ctx.fillRect(t.leftX, y1 - 6, wallInnerTopX - t.leftX, 7);
  drawTerraceCrops(ctx, t.leftX + 14, wallInnerTopX - 10, y1 - 4, t.cropType, elapsed, stormIntensity);

  // Mortarless Inward-Battered Dry-Stone Retaining Wall (with Earthquake Flex!)
  drawDryStoneWall(
    ctx,
    wallInnerTopX,
    y1 - 4,
    t.rightTopX,
    y1 - 4,
    wallInnerBotX,
    y5,
    t.rightTopX + t.batterOffset,
    y5,
    quakeIntensity,
    elapsed,
    t.id
  );

  // Main Drainage Weep Hole near the base of the retaining wall
  const weepX = t.rightTopX + t.batterOffset - 9;
  const weepY = y5 - 24;
  ctx.fillStyle = '#261e18';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.fillRect(weepX - 5, weepY - 4, 11, 9);
  ctx.strokeRect(weepX - 5, weepY - 4, 11, 9);

  // Animated filtered water jetting cleanly out of the weep hole!
  const jetStrength = 0.25 + stormIntensity * 0.95;
  ctx.strokeStyle = `rgba(74, 158, 206, ${0.45 + stormIntensity * 0.45})`;
  ctx.lineWidth = 2 + stormIntensity * 2.5;
  ctx.lineCap = 'round';
  const jetDist = 18 + jetStrength * 34;
  ctx.beginPath();
  ctx.moveTo(weepX + 4, weepY);
  ctx.quadraticCurveTo(weepX + 4 + jetDist * 0.65, weepY + 2, weepX + 4 + jetDist, weepY + 22);
  ctx.stroke();

  // Water droplets splashing out of weep hole
  for (let d = 0; d < 3; d++) {
    const df = ((elapsed * (1.8 + stormIntensity * 1.4) + d * 0.33 + t.id * 0.2) % 1);
    const dx = weepX + 4 + df * jetDist;
    const dy = weepY + df * df * 22;
    ctx.fillStyle = `rgba(195, 236, 255, ${(1 - df) * (0.4 + stormIntensity * 0.5)})`;
    ctx.beginPath();
    ctx.arc(dx, dy, 1.8 + stormIntensity * 1.3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawDryStoneWall(
  ctx: CanvasRenderingContext2D,
  inTopX: number,
  topY: number,
  outTopX: number,
  _outTopY: number,
  inBotX: number,
  botY: number,
  outBotX: number,
  _outBotY: number,
  quakeIntensity: number,
  elapsed: number,
  terraceId: number
) {
  ctx.save();

  const courses = 8;
  const h = botY - topY;
  const courseH = h / courses;

  for (let c = 0; c < courses; c++) {
    const fTop = c / courses;
    const fBot = (c + 1) / courses;
    const cyTop = topY + fTop * h;
    const cyBot = topY + fBot * h;

    const lTop = inTopX + fTop * (inBotX - inTopX);
    const rTop = outTopX + fTop * (outBotX - outTopX);
    const lBot = inTopX + fBot * (inBotX - inTopX);
    const rBot = outTopX + fBot * (outBotX - outTopX);

    // Subtle mortarless dry-stone seismic flex: courses oscillate slightly and resettle cleanly!
    const quakeShift =
      quakeIntensity * Math.sin(elapsed * 22 + c * 1.15 + terraceId * 0.9) * (2.6 - fTop * 1.1);
    const quakeTilt = quakeIntensity * Math.cos(elapsed * 19 + c * 1.4) * 0.025;

    ctx.save();
    const midX = (lTop + rTop) * 0.5;
    const midY = (cyTop + cyBot) * 0.5;
    ctx.translate(midX + quakeShift, midY);
    ctx.rotate(quakeTilt);
    ctx.translate(-midX, -midY);

    // Two interlocking polygonal granite blocks per course
    const splitTop = lTop + (rTop - lTop) * (c % 2 === 0 ? 0.58 : 0.42);
    const splitBot = lBot + (rBot - lBot) * (c % 2 === 0 ? 0.48 : 0.52);

    const blocks = [
      {
        pts: [
          [lTop, cyTop],
          [splitTop, cyTop],
          [splitBot, cyBot],
          [lBot, cyBot],
        ],
        fill: c % 2 === 0 ? '#a9a091' : '#968e80',
      },
      {
        pts: [
          [splitTop, cyTop],
          [rTop, cyTop],
          [rBot, cyBot],
          [splitBot, cyBot],
        ],
        fill: c % 2 === 0 ? '#968e80' : '#b2a898',
      },
    ];

    for (const blk of blocks) {
      ctx.fillStyle = blk.fill;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(blk.pts[0][0], blk.pts[0][1]);
      for (let k = 1; k < blk.pts.length; k++) {
        ctx.lineTo(blk.pts[k][0], blk.pts[k][1]);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
  }

  ctx.restore();
}

function drawTerraceCrops(
  ctx: CanvasRenderingContext2D,
  startX: number,
  endX: number,
  groundY: number,
  cropType: 'maize' | 'quinoa' | 'potato',
  elapsed: number,
  stormIntensity: number
) {
  ctx.save();
  const swayScale = 1 + stormIntensity * 1.4;
  const step = cropType === 'maize' ? 24 : 18;

  for (let x = startX; x < endX; x += step) {
    const sway = Math.sin(elapsed * 2.4 + x * 0.07) * 2.2 * swayScale;
    if (cropType === 'maize') {
      // Tall maize stalks with golden tassels
      ctx.strokeStyle = '#4e753b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, groundY);
      ctx.quadraticCurveTo(x + sway * 0.5, groundY - 14, x + sway, groundY - 27);
      ctx.stroke();

      // Leaves
      ctx.strokeStyle = '#68934b';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x + sway * 0.4, groundY - 11);
      ctx.lineTo(x + sway * 0.4 - 7, groundY - 15);
      ctx.moveTo(x + sway * 0.6, groundY - 17);
      ctx.lineTo(x + sway * 0.6 + 7, groundY - 21);
      ctx.stroke();

      // Golden corn tassel
      ctx.fillStyle = '#d6a944';
      ctx.beginPath();
      ctx.arc(x + sway, groundY - 28, 2.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (cropType === 'quinoa') {
      // Quinoa stalks with crimson & gold seed panicles
      ctx.strokeStyle = '#587d44';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x, groundY);
      ctx.lineTo(x + sway, groundY - 18);
      ctx.stroke();

      ctx.fillStyle = Math.floor(x) % 2 === 0 ? '#b8493c' : '#d49a3a';
      ctx.beginPath();
      ctx.ellipse(x + sway, groundY - 20, 3.2, 5.2, 0.15, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Bushy green Andean potato mounds
      ctx.fillStyle = '#537a40';
      ctx.strokeStyle = INK_SOFT;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.arc(x + sway * 0.3, groundY - 6, 7.5, Math.PI, 0);
      ctx.fill();
      ctx.stroke();

      // Tiny white/violet potato blossoms
      ctx.fillStyle = '#e7d8ee';
      ctx.beginPath();
      ctx.arc(x + sway * 0.3, groundY - 11, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// Draw the 749m stone canal along the upper ridge + stone sluice + 16 cascading ceremonial fountains!
function drawCanalAnd16Fountains(
  ctx: CanvasRenderingContext2D,
  elapsed: number,
  fountainFlow: number,
  fountainsFlowing: boolean,
  stormIntensity: number
) {
  ctx.save();

  // 1. Stone-lined 749m Mountain Spring Canal along upper ridge (x=115..1358, y=322..380)
  const canalStartX = 115;
  const canalStartY = 332;
  const canalEndX = 1362;
  const canalEndY = 380;

  // Stone canal trough
  ctx.strokeStyle = '#8b8173';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(canalStartX, canalStartY);
  ctx.lineTo(canalEndX, canalEndY);
  ctx.stroke();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(canalStartX, canalStartY - 7);
  ctx.lineTo(canalEndX, canalEndY - 7);
  ctx.moveTo(canalStartX, canalStartY + 7);
  ctx.lineTo(canalEndX, canalEndY + 7);
  ctx.stroke();

  // Spring catchment basin at left fault line
  ctx.fillStyle = '#6da7be';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(115, 334, 24, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Flowing water ribbon inside the 749m canal
  const canalWaterAlpha = 0.35 + fountainFlow * 0.55;
  ctx.strokeStyle = `rgba(88, 168, 206, ${canalWaterAlpha})`;
  ctx.lineWidth = 5 + fountainFlow * 3;
  ctx.beginPath();
  ctx.moveTo(canalStartX + 10, canalStartY);
  ctx.lineTo(canalEndX, canalEndY);
  ctx.stroke();

  // Animated flow dashes along the 749m canal
  if (fountainFlow > 0.15) {
    ctx.strokeStyle = 'rgba(225, 246, 255, 0.78)';
    ctx.lineWidth = 1.8;
    for (let i = 0; i < 14; i++) {
      const frac = ((i / 14) + elapsed * 0.16 * fountainFlow) % 1;
      const fx = canalStartX + frac * (canalEndX - canalStartX - 24);
      const fy = canalStartY + frac * (canalEndY - canalStartY);
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx + 18, fy + 0.7);
      ctx.stroke();
    }
  }

  // Stone Water-Gate Sluice at x=1332
  const sluiceDrop = fountainsFlowing ? -11 : 2;
  ctx.fillStyle = '#5c4d40';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.fillRect(1328, 355 + sluiceDrop, 9, 24);
  ctx.strokeRect(1328, 355 + sluiceDrop, 9, 24);

  // 2. Stepped Granite Stairway & 16 Cascading Ceremonial Fountains (*Pacchas*)
  for (let i = 0; i < FOUNTAIN_COUNT; i++) {
    const b = getFountainRect(i);

    // Granite step pedestal
    ctx.fillStyle = i % 2 === 0 ? '#a79d8d' : '#9c9283';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.fillRect(b.x, b.y, b.w, b.h + 12);
    ctx.strokeRect(b.x, b.y, b.w, b.h + 12);

    // Carved paccha basin pool
    ctx.fillStyle = fountainFlow > 0.2 ? '#599db8' : '#7a9aa6';
    ctx.fillRect(b.x + 4, b.y + 3, b.w - 8, 7);

    // Animated water cascade arc from basin i to basin i+1 (or final runoff drain)
    const spoutX = b.x + b.w - 2;
    const spoutY = b.y + 5;
    const next = i < FOUNTAIN_COUNT - 1 ? getFountainRect(i + 1) : { x: b.x + 42, y: b.y + 58, w: 30, h: 16 };
    const targetX = next.x + 11;
    const targetY = next.y + 4;

    if (fountainFlow > 0.12) {
      const flowWidth = (2.2 + fountainFlow * 2.8) * (1 + stormIntensity * 0.25);
      ctx.strokeStyle = `rgba(88, 174, 214, ${0.45 + fountainFlow * 0.45})`;
      ctx.lineWidth = flowWidth;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(spoutX, spoutY);
      ctx.quadraticCurveTo(spoutX + 12, spoutY - 2, targetX, targetY);
      ctx.stroke();

      // Whitewater foam droplet sliding down the fountain arc
      const dropFrac = ((elapsed * (2.2 + fountainFlow) + i * 0.27) % 1);
      const t1 = 1 - dropFrac;
      const cx = spoutX + 12;
      const cy = spoutY - 2;
      const dx = t1 * t1 * spoutX + 2 * t1 * dropFrac * cx + dropFrac * dropFrac * targetX;
      const dy = t1 * t1 * spoutY + 2 * t1 * dropFrac * cy + dropFrac * dropFrac * targetY;
      ctx.fillStyle = 'rgba(240, 250, 255, 0.85)';
      ctx.beginPath();
      ctx.arc(dx, dy, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

export const machuPicchuScene: SceneDefinition = {
  id: 'machu-picchu',
  title: 'Machu Picchu Terraces',
  shortTitle: 'MACHU PICCHU',
  continent: 'south-america',
  country: 'Peru',
  categories: ['Hydraulics', 'Architecture'],
  sortOrder: 40,
  emblemSvg: `<svg viewBox="0 0 180 90" width="100%" height="90" style="display:block"><rect x="0" y="0" width="180" height="90" fill="#e8ece4"/><path d="M98 90 L132 32 L144 14 L154 22 L168 48 L180 62 L180 90 Z" fill="#64855d" stroke="#33281f" stroke-width="1.2"/><rect x="14" y="42" width="52" height="12" fill="#5c4734" stroke="#33281f" stroke-width="1.1"/><rect x="34" y="54" width="56" height="10" fill="#cdb992" stroke="#33281f" stroke-width="1.1"/><rect x="52" y="64" width="60" height="10" fill="#a39988" stroke="#33281f" stroke-width="1.1"/><rect x="68" y="74" width="66" height="16" fill="#8b8479" stroke="#33281f" stroke-width="1.1"/><path d="M10 38 L128 38 L138 52 L148 66 L158 80" fill="none" stroke="#58a6cc" stroke-width="2.6" stroke-linecap="round"/><line x1="14" y1="40" x2="64" y2="40" stroke="#64855d" stroke-width="3"/></svg>`,
  era: 'Inca Empire · c. 1450',
  location: 'Cusco Region, Peru (2,430m)',
  tagline:
    'Four-layer subsurface stone-gravel-sand drainage terraces, mortarless dry-stone walls, and 16 cascading spring fountains.',
  palette: ['#d6dfd7', '#9c8c72', '#64855d'],
  worldWidth: 2200,
  worldHeight: 1250,
  defaultFocus: { x: 1100, y: 640, zoom: 0.72 },
  callouts: CALLOUTS,
  actions: [
    {
      id: 'toggle-storm',
      label: 'Andean Storm Drainage',
      description:
        'Unleash heavy mountain rain to reveal water percolating through topsoil, sand, gravel, and granite rubble to the weep holes.',
      icon: 'water',
      isActive: (s) => Boolean((s as unknown as MachuPicchuState).stormMode),
    },
    {
      id: 'toggle-quake',
      label: 'Earthquake Dry-Stone Flex',
      description:
        'Trigger a seismic tremor showing mortarless inward-battered stones flexing safely and resettling without cracking.',
      icon: 'quake',
      isActive: (s) => Boolean((s as unknown as MachuPicchuState).quakeMode),
    },
    {
      id: 'toggle-fountains',
      label: '16 Spring Fountains Flow',
      description:
        'Open or close the upper stone water-gate feeding the 749m mountain canal and 16 cascading ceremonial pacchas.',
      icon: 'water',
      isActive: (s) => Boolean((s as unknown as MachuPicchuState).fountainsFlowing),
    },
    {
      id: 'toggle-mist',
      label: 'Cloud Forest Mist',
      description:
        'Sweep drifting high-altitude Andean cloud-forest mist bands around Huayna Picchu and the upper citadel.',
      icon: 'cloud',
      isActive: (s) => Boolean((s as unknown as MachuPicchuState).mistActive),
    },
  ],
  createState: () => {
    const state: MachuPicchuState = {
      stormMode: false,
      stormIntensity: 0,
      quakeMode: false,
      quakeIntensity: 0,
      fountainsFlowing: true,
      fountainFlow: 1,
      mistActive: true,
      mistIntensity: 0.85,
      rain: createRain(),
      mist: createMist(),
      people: createPeople(),
    };
    return state as unknown as Record<string, unknown>;
  },
  triggerAction: (raw, actionId) => {
    const s = raw as unknown as MachuPicchuState;
    if (actionId === 'toggle-storm') {
      s.stormMode = !s.stormMode;
      soundEngine.playSteam();
    } else if (actionId === 'toggle-quake') {
      s.quakeMode = !s.quakeMode;
      if (s.quakeMode) soundEngine.playBoom();
      else soundEngine.playClick();
    } else if (actionId === 'toggle-fountains') {
      s.fountainsFlowing = !s.fountainsFlowing;
      soundEngine.playBell();
    } else if (actionId === 'toggle-mist') {
      s.mistActive = !s.mistActive;
      soundEngine.playClick();
    }
  },
  getPeople: (raw) => (raw as unknown as MachuPicchuState).people,
  update: (raw, dt, elapsed) => {
    const s = raw as unknown as MachuPicchuState;

    const targetStorm = s.stormMode ? 1 : 0;
    s.stormIntensity += (targetStorm - s.stormIntensity) * Math.min(1, dt * 2.2);

    const targetQuake = s.quakeMode ? 1 : 0;
    s.quakeIntensity += (targetQuake - s.quakeIntensity) * Math.min(1, dt * 3.0);

    const targetFountain = s.fountainsFlowing ? 1 : 0.08;
    s.fountainFlow += (targetFountain - s.fountainFlow) * Math.min(1, dt * 2.4);

    const targetMist = s.mistActive ? 1 : 0.12;
    s.mistIntensity += (targetMist - s.mistIntensity) * Math.min(1, dt * 1.5);

    // Update Andean rain streaks
    if (s.stormIntensity > 0.02) {
      for (const drop of s.rain) {
        drop.x += drop.vx * dt;
        drop.y += drop.vy * dt;
        if (drop.y > 1250 || drop.x < -30) {
          drop.x = Math.random() * 2350;
          drop.y = -20 - Math.random() * 80;
        }
      }
    }

    // Drift cloud-forest mist bands
    for (const puff of s.mist) {
      puff.x += puff.speed * dt;
      if (puff.x > 2380) {
        puff.x = -220;
      }
    }

    // Subtle idle/patrol animation on people
    const planner = s.people.find((p) => p.id === 'mp-planner');
    if (planner) {
      planner.x = 430 + Math.sin(elapsed * 0.45) * 42;
      planner.facing = Math.cos(elapsed * 0.45) >= 0 ? 1 : -1;
      planner.walkPhase = elapsed * 2.2;
      planner.thought = s.fountainsFlowing
        ? 'Keep the canal grade gentle—one to four percent—so the spring never erodes its stone bed.'
        : 'With the sluice closed for maintenance, the stone bed stays dry and easy to inspect.';
    }

    const mason = s.people.find((p) => p.id === 'mp-mason');
    if (mason) {
      mason.thought = s.quakeMode
        ? 'Feel the mountain tremble! Look how our mortarless stones flex and re-lock without cracking!'
        : 'No mortar needed—tilt each granite block inward and wedge it tight to withstand the tremors.';
    }

    const farmer = s.people.find((p) => p.id === 'mp-farmer');
    if (farmer) {
      farmer.x = 825 + Math.sin(elapsed * 0.35 + 1.2) * 35;
      farmer.facing = Math.cos(elapsed * 0.35 + 1.2) >= 0 ? 1 : -1;
      farmer.walkPhase = elapsed * 1.8;
      farmer.thought = s.stormMode
        ? 'Even in a downpour, not a puddle forms—the sand and gravel below drink the storm away!'
        : 'The dark valley soil drains fast yet holds warmth through the chill Andean night.';
    }

    const gatekeeper = s.people.find((p) => p.id === 'mp-gatekeeper');
    if (gatekeeper) {
      gatekeeper.thought = s.fountainsFlowing
        ? 'With the stone sluice raised, all sixteen ceremonial fountains sing down the ridge.'
        : 'The stone water-gate is lowered—the sixteen ceremonial pacchas rest quietly.';
    }

    const herder = s.people.find((p) => p.id === 'mp-herder');
    if (herder) {
      herder.thought = s.mistActive
        ? 'Steady, little alpaca—fresh mountain mist is rolling across Huayna Picchu.'
        : 'Clear skies over the Urubamba canyon today!';
    }
  },
  draw: (ctx, raw, elapsed, options) => {
    const s = raw as unknown as MachuPicchuState;

    ctx.save();
    // Subtle camera-space micro-vibration during Earthquake Flex mode
    if (s.quakeIntensity > 0.04) {
      const shakeX = Math.sin(elapsed * 37) * 2.1 * s.quakeIntensity;
      const shakeY = Math.cos(elapsed * 43) * 1.4 * s.quakeIntensity;
      ctx.translate(shakeX, shakeY);
    }

    // 1. Sky Wash (slightly cooler slate during storm)
    if (s.stormIntensity > 0.35) {
      drawPaperSky(ctx, 2200, 1250, '#b5c1bd', '#cfd7d0', '#e5e2d5');
    } else {
      drawPaperSky(ctx, 2200, 1250, '#cedad1', '#e2e6dc', '#f1ead9');
    }

    // 2. Andean Peaks & Huayna Picchu
    drawAndeanBackdrop(ctx, s.stormIntensity);

    // 3. Background Cloud-Forest Mist behind peaks
    for (let i = 0; i < 3; i++) {
      const puff = s.mist[i];
      drawCloud(ctx, puff.x, puff.y, puff.scale, puff.alpha * s.mistIntensity);
    }

    // 4. Urubamba River Canyon far below
    drawUrubambaValley(ctx, elapsed);

    // 5. Mountain Granite Bedrock & Upper Citadel
    drawMountainBedrock(ctx, s.quakeIntensity, elapsed);

    // 6. 749m Mountain Spring Canal & 16 Cascading Ceremonial Fountains
    drawCanalAnd16Fountains(ctx, elapsed, s.fountainFlow, s.fountainsFlowing, s.stormIntensity);

    // 7. Four Stepped *Andenes* Terrace Cross-Sections (4 Engineered Layers!)
    for (const terrace of TERRACES) {
      drawTerraceCutaway(ctx, terrace, elapsed, s.stormIntensity, s.quakeIntensity);
    }

    // 8. Alpaca companion beside the Herder on Terrace 1
    drawAlpaca(ctx, 382, 428, elapsed);

    // 9. Foreground Drifting Cloud-Forest Mist Ribbons
    for (let i = 3; i < s.mist.length; i++) {
      const puff = s.mist[i];
      drawCloud(ctx, puff.x, puff.y, puff.scale, puff.alpha * s.mistIntensity);
    }
    if (s.mistIntensity > 0.25) {
      ctx.save();
      const mistBandAlpha = 0.14 * s.mistIntensity;
      ctx.fillStyle = `rgba(246, 248, 244, ${mistBandAlpha})`;
      const bandX = ((elapsed * 18) % 500) - 250;
      ctx.beginPath();
      ctx.ellipse(1580 + bandX * 0.2, 460, 420, 42, -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(1850 - bandX * 0.25, 760, 380, 48, 0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 10. Andean Storm Rain Streaks
    if (s.stormIntensity > 0.04) {
      ctx.save();
      ctx.strokeStyle = `rgba(115, 165, 198, ${s.stormIntensity * 0.52})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (const drop of s.rain) {
        ctx.moveTo(drop.x, drop.y);
        ctx.lineTo(drop.x + drop.vx * 0.035, drop.y + drop.len);
      }
      ctx.stroke();
      ctx.restore();
    }

    // 11. Animated People
    for (const p of s.people) {
      drawPerson(ctx, p, options.followedPersonId === p.id, options.hoveredPersonId === p.id);
    }

    // 12. World Labels & Callouts
    if (options.showLabels) {
      drawWorldLabel(ctx, 'HUAYNA PICCHU (2,693M)', 1665, 80, 14);
      drawWorldLabel(ctx, 'INCA CITADEL & 749M SPRING CANAL', 560, 295, 13);
      drawWorldLabel(ctx, 'TOPSOIL (CROPS)', 455, 452, 11);
      drawWorldLabel(ctx, 'COARSE SAND FILTER', 455, 480, 11);
      drawWorldLabel(ctx, 'CRUSHED GRAVEL', 455, 510, 11);
      drawWorldLabel(ctx, 'BASAL GRANITE RUBBLE', 455, 554, 12);
      drawWorldLabel(ctx, '16 CASCADING FOUNTAINS (PACCHAS)', 1620, 560, 13);
      drawWorldLabel(ctx, 'URUBAMBA RIVER VALLEY', 1840, 1190, 14);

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

    ctx.restore();
  },
};

export default machuPicchuScene;
