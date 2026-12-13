import {
  INK,
  INK_SOFT,
  drawCalloutBadge,
  drawCloud,
  drawCutawayChamber,
  drawGear,
  drawMasonryRect,
  drawPaperSky,
  drawPerson,
  drawWaterBand,
  drawWorldLabel,
} from '../engine/drawUtils';
import { soundEngine } from '../engine/sound';
import { Callout, Person, SceneDefinition } from '../engine/types';

interface WaterDrop {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
}

interface ChimneySmoke {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
}

interface KinderdijkState {
  galeMode: boolean;
  sailsSpread: boolean;
  brakeApplied: boolean;
  sunsetMode: boolean;

  windFactor: number; // smooth 1.0 .. 2.3
  sailCanvas: number; // smooth 0.22 .. 1.0
  brakeClamp: number; // smooth 0 .. 1
  sunsetFactor: number; // smooth 0 .. 1

  sailAngle: number;
  angularVel: number;
  screwAngle: number;
  boatX: number;

  drops: WaterDrop[];
  smoke: ChimneySmoke[];
  people: Person[];
}

// Key elevation constants (1 m = ~54 px; 0.0m NAP sea level datum at Y = 740)
const SEA_LEVEL_Y = 740;
const POLDER_GROUND_Y = 820;
const POLDER_WATER_Y = 846; // -2.0m NAP
const BOEZEM_WATER_Y = 712; // +0.5m NAP (higher than sea level & polder!)
const DIKE_CREST_Y = 720;

// Windmill center & structural coordinates
const MILL_CX = 1100;
const CAP_Y = 308;
const LOFT_Y = 456;
const QUARTERS_Y = 620;
const BASE_FLOOR_Y = 720;

// Sails & Windshaft
const HUB_X = 958;
const HUB_Y = 236;
const SAIL_RADIUS = 212;

// Archimedes screw endpoints (inclined ~24 deg uphill from polder sump to boezem)
const SCREW_X1 = 988;
const SCREW_Y1 = 874;
const SCREW_X2 = 1356;
const SCREW_Y2 = 706;

const CALLOUTS: Callout[] = [
  {
    id: 'kw-screw',
    number: 1,
    title: 'Inclined Archimedes Screw Pump',
    subtitle: 'Helical oak-and-iron lift inside a brick trough',
    category: 'Machinery',
    x: 1185,
    y: 785,
    tourZoom: 1.65,
    description:
      'Tilted at 24° beneath the mill, this giant wooden spiral rotates inside a tight semi-circular masonry trough. As each helical pocket turns, it scoops trapped wedges of low polder water and carries them steadily uphill into the elevated boezem canal.',
    funFact:
      'Originally Kinderdijk mills used vertical scoop wheels (schepraderen), which could only lift water about 1.5 meters. Replacing them with Archimedes screws in the 19th century allowed deeper drainage as the peat soil sank!',
    engineeringNote:
      'A 24° three-flight oak vijzel (~1.6 m diameter, 20–30 rpm) lifts 40–60 m³ of water per minute over a 2.5 m head while preventing backflow via an upper timber flap valve (terugslagklep).',
  },
  {
    id: 'kw-brake-wheel',
    number: 2,
    title: 'Oak Windshaft & Wooden Brake Wheel',
    subtitle: '15° tilted main axle and hinged vang brake',
    category: 'Machinery',
    x: 1068,
    y: 256,
    tourZoom: 1.7,
    description:
      'The massive octagonal oak windshaft slopes downward at 13–15° so the sails clear the tapering thatched tower and keep axial thrust seated on the rear tail-bearing. Its giant cogged brake wheel meshes directly with the horizontal wallower below.',
    funFact:
      'To stop the mill in a sudden storm, the miller hauls a heavy wooden beam called the vang—wrapped in a curved oak shoe around the brake wheel rim—friction-clamping the entire 3-ton rotor to a halt.',
    engineeringNote:
      'The 60-tooth bovenwiel (brake wheel, ~2.8 m diameter) engages the 31-tooth horizontal bonkelaar (wallower) at 90°, giving nearly a 2:1 speed increase down the vertical kingpost while curved ash-wood brake blocks dissipate kinetic energy.',
  },
  {
    id: 'kw-kingpost',
    number: 3,
    title: 'Vertical Kingpost & Crown Gear Reduction',
    subtitle: 'Full-height oak drive column through all stories',
    category: 'Engineering',
    x: 1100,
    y: 412,
    tourZoom: 1.5,
    description:
      'Running straight down the heart of the windmill, the single square-hewn oak kingpost (koningsspil) transfers wind torque from the rotating cap loft past the storage attic and living quarters down to the lower bevel drive.',
    funFact:
      'Millwrights greased wooden gear teeth with beeswax, tallow, and graphite—and made hornbeam or applewood cogs replaceable one by one with wooden wedges whenever a tooth wore down.',
    engineeringNote:
      'The vertical shaft decouples cap azimuth rotation from the stationary lower pump drive: because the wallower sits coaxially on the kingpost center, the cap can turn 360° on greased elm rollers to face any wind.',
  },
  {
    id: 'kw-sails',
    number: 4,
    title: 'Rotating Cap & Canvas-Reefed Lattice Sails',
    subtitle: '28-meter span catching steady North Sea winds',
    category: 'Structure',
    x: 882,
    y: 162,
    tourZoom: 1.25,
    description:
      'Four tapered timber stocks fitted with wooden lattice grids (hekwerk) sweep across the sky. By climbing the stopped sails to spread or reef white canvas sheets, the miller tunes power output from a gentle summer breeze to a howling North Sea gale.',
    funFact:
      'Before modern telegraphs, millers used the resting angles of the four sails as a coded neighborhood signal—announcing weddings, births, mourning, or long pauses in work across the flat polder!',
    engineeringNote:
      'Leading-edge windboards act as aerodynamic spoilers while twisted lattice bars (20° near hub to 4° at tip) maintain uniform angle of attack along the blade radius; external tail-poles (kruipalen) winch the cap into the wind.',
  },
  {
    id: 'kw-polder-boezem',
    number: 5,
    title: 'Below-Sea-Level Polder vs. Elevated Boezem',
    subtitle: 'Why Holland’s canals sit higher than its meadows',
    category: 'Secret',
    x: 1458,
    y: 758,
    tourZoom: 1.35,
    description:
      'Look closely at the datum line: the green cow pastures and tulip fields on the left sit two meters BELOW North Sea level (-2.0m NAP)! The windmill lifts surplus rainwater up into the stone-lined boezem canal (+0.5m NAP), which flows out to the sea at low tide.',
    funFact:
      'Because peat soil shrinks and compacts whenever it is drained, centuries of pumping slowly lowered Dutch polders even further—turning lakes into dry farms, and making the clay dikes utterly vital.',
    engineeringNote:
      'Kinderdijk operates as a multi-stage boezem storage basin (Alblasserwaard) buffering ~250 km² of polder runoff until tidal sluice gates at the River Lek can gravity-drain at ebb tide.',
  },
  {
    id: 'kw-quarters',
    number: 6,
    title: 'Miller’s Living Quarters Inside the Smock',
    subtitle: 'A cozy brick-and-Delftware home around a spinning shaft',
    category: 'Daily Life',
    x: 1038,
    y: 562,
    tourZoom: 1.75,
    description:
      'A polder miller had to stay on duty day and night whenever storms threatened flooding—so the family actually lived inside the octagonal tower! Beside the cased spinning kingpost sit a Delft-tiled hearth, kitchen table, and compact box-bed alcove (bedstede).',
    funFact:
      'People in the 18th century often slept half-sitting propped on pillows inside short box-beds (bedsteden), which kept warmth trapped inside thick wooden curtains on freezing winter nights.',
    engineeringNote:
      'Masonry flue channels hug the inner octagonal cant-posts (achtkantstijlen) to vent hearth smoke out through the lower skirt without intersecting the rotating upper thatch cap.',
  },
];

function createPeople(): Person[] {
  return [
    {
      id: 'kw-miller',
      name: 'Pieter van der Meer',
      role: 'Master Miller',
      location: 'Upper Cap Brake Loft',
      thought: 'Steady westerly breeze—the screw is lifting cleanly into the boezem.',
      x: 1034,
      y: CAP_Y - 2,
      facing: 1,
      walkPhase: 0.2,
      coatColor: '#4c5c6b',
      hatStyle: 'cap',
      hatColor: '#2d353d',
    },
    {
      id: 'kw-carpenter',
      name: 'Hendrik de Vries',
      role: 'Millwright Carpenter',
      location: 'Storage & Gear Loft',
      thought: 'Applying fresh beeswax and tallow to the hornbeam gear cogs.',
      x: 1168,
      y: LOFT_Y - 2,
      facing: -1,
      walkPhase: 1.0,
      coatColor: '#8d6e4e',
      hatStyle: 'cap',
      hatColor: '#5c4632',
      holdingProp: 'wrench',
    },
    {
      id: 'kw-wife',
      name: 'Greetje van der Meer',
      role: 'Miller’s Wife',
      location: 'Smock Living Quarters',
      thought: 'Peat embers are glowing under the kettle while the windshaft hums overhead.',
      x: 1044,
      y: QUARTERS_Y - 2,
      facing: -1,
      walkPhase: 0.5,
      coatColor: '#a6574c',
      hatStyle: 'bonnet',
      hatColor: '#f5efe2',
    },
    {
      id: 'kw-warden',
      name: 'Cornelis Vermeulen',
      role: 'Dike Warden (Dijkgraaf)',
      location: 'Clay Dike Embankment',
      thought: 'Checking the clay dike crest and gauge board—no seepage through the sod.',
      x: 912,
      y: DIKE_CREST_Y,
      facing: -1,
      walkPhase: 0.8,
      coatColor: '#3d4f46',
      hatStyle: 'tricorne',
      hatColor: '#232a30',
      holdingProp: 'scroll',
    },
    {
      id: 'kw-farmer',
      name: 'Klaas Bakker',
      role: 'Polder Tulip Farmer',
      location: 'Low Polder (-2.0m NAP)',
      thought: 'Keeping the side drainage furrows clear so our tulip bulbs stay dry!',
      x: 268,
      y: POLDER_GROUND_Y,
      facing: 1,
      walkPhase: 0.4,
      coatColor: '#7a644b',
      hatStyle: 'cap',
      hatColor: '#46382b',
      holdingProp: 'shovel',
    },
    {
      id: 'kw-boatman',
      name: 'Jan Schipper',
      role: 'Canal Boatman',
      location: 'Elevated Boezem Canal',
      thought: 'Hauling fresh reed bundles for thatch repairs along the upper boezem.',
      x: 1735,
      y: BOEZEM_WATER_Y - 11,
      facing: -1,
      walkPhase: 0.1,
      coatColor: '#5b7285',
      hatStyle: 'sailor',
      hatColor: '#e8e0cf',
      holdingProp: 'oar',
    },
  ];
}

function lerpColor(hexA: string, hexB: string, t: number): string {
  const c = Math.max(0, Math.min(1, t));
  const pa = parseInt(hexA.slice(1), 16);
  const pb = parseInt(hexB.slice(1), 16);
  const r = Math.round(((pa >> 16) & 255) * (1 - c) + ((pb >> 16) & 255) * c);
  const g = Math.round(((pa >> 8) & 255) * (1 - c) + ((pb >> 8) & 255) * c);
  const b = Math.round((pa & 255) * (1 - c) + (pb & 255) * c);
  return `rgb(${r}, ${g}, ${b})`;
}

function drawDistantWindmill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  angle: number,
  alpha: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;

  // Tapered silhouette body
  ctx.fillStyle = '#73685a';
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.lineTo(-9, -46);
  ctx.lineTo(9, -46);
  ctx.lineTo(14, 0);
  ctx.closePath();
  ctx.fill();

  // Cap
  ctx.fillStyle = '#5a4e42';
  ctx.beginPath();
  ctx.arc(0, -46, 10, Math.PI, 0);
  ctx.fill();

  // Spinning distant blades
  ctx.translate(0, -48);
  ctx.rotate(angle);
  ctx.strokeStyle = '#5a4e42';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -34);
    ctx.stroke();
    ctx.fillStyle = 'rgba(245, 240, 228, 0.65)';
    ctx.fillRect(0, -32, 5, 22);
  }
  ctx.restore();
}

function drawCow(ctx: CanvasRenderingContext2D, x: number, y: number, facing: 1 | -1, elapsed: number, phase: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);

  // Legs
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-9, -9);
  ctx.lineTo(-9, 0);
  ctx.moveTo(-4, -9);
  ctx.lineTo(-4, 0);
  ctx.moveTo(5, -9);
  ctx.lineTo(5, 0);
  ctx.moveTo(10, -9);
  ctx.lineTo(10, 0);
  ctx.stroke();

  // Body (Friesian white + black patches)
  ctx.fillStyle = '#f5f0e6';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(-12, -20, 24, 12, 4);
  ctx.fill();
  ctx.stroke();

  // Patches
  ctx.fillStyle = '#2e2722';
  ctx.beginPath();
  ctx.ellipse(-4, -15, 5, 4, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(6, -13, 4, 3.5, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // Grazing head bob
  const graze = Math.sin(elapsed * 1.1 + phase) * 2.5;
  ctx.fillStyle = '#2e2722';
  ctx.beginPath();
  ctx.roundRect(10, -19 + graze, 7, 6, 2);
  ctx.fill();
  ctx.stroke();

  // Tail
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-12, -17);
  ctx.quadraticCurveTo(-15, -13, -14, -9);
  ctx.stroke();

  ctx.restore();
}

function drawTulipRow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  count: number,
  spacing: number,
  color: string,
  sway: number
) {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const tx = x + i * spacing;
    const tipX = tx + sway * (0.8 + (i % 3) * 0.15);
    ctx.strokeStyle = '#4e7340';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(tx, y);
    ctx.quadraticCurveTo(tx + sway * 0.4, y - 6, tipX, y - 12);
    ctx.stroke();

    // Tulip cup
    ctx.fillStyle = color;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(tipX - 3, y - 12);
    ctx.lineTo(tipX - 3.5, y - 17);
    ctx.lineTo(tipX - 1, y - 14.5);
    ctx.lineTo(tipX + 1, y - 17.5);
    ctx.lineTo(tipX + 3.5, y - 17);
    ctx.lineTo(tipX + 3, y - 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawArchimedesScrew(
  ctx: CanvasRenderingContext2D,
  screwAngle: number,
  elapsed: number,
  flowIntensity: number
) {
  const dx = SCREW_X2 - SCREW_X1;
  const dy = SCREW_Y2 - SCREW_Y1;
  const len = Math.hypot(dx, dy);
  const angle = Math.atan2(dy, dx);
  const radius = 34;

  ctx.save();
  ctx.translate(SCREW_X1, SCREW_Y1);
  ctx.rotate(angle);

  // Recessed stone/brick semi-circular trough behind screw
  ctx.fillStyle = '#484038';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-14, -radius - 8, len + 26, radius * 2 + 16, 8);
  ctx.fill();
  ctx.stroke();

  // Inner curved trough masonry ribs
  ctx.fillStyle = '#62564a';
  ctx.fillRect(-10, -radius - 3, len + 18, radius * 2 + 6);
  ctx.strokeStyle = 'rgba(51, 40, 31, 0.35)';
  ctx.lineWidth = 1;
  for (let rx = 8; rx < len; rx += 28) {
    ctx.beginPath();
    ctx.moveTo(rx, -radius - 3);
    ctx.lineTo(rx, radius + 3);
    ctx.stroke();
  }

  // Clip interior trough for rotating screw & trapped water pockets
  ctx.save();
  ctx.beginPath();
  ctx.rect(-8, -radius - 2, len + 14, radius * 2 + 4);
  ctx.clip();

  const turns = 5.5;
  const pitch = len / turns;
  const phaseShift = ((screwAngle / (Math.PI * 2)) % 1 + 1) % 1;

  // Back-half helical flights (darker oak)
  ctx.strokeStyle = '#5c442c';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  for (let k = -1; k <= turns + 1; k++) {
    const startX = (k + phaseShift) * pitch;
    ctx.beginPath();
    for (let s = 0; s <= 18; s++) {
      const t = s / 18;
      const px = startX + t * (pitch * 0.5);
      const py = -Math.sin(t * Math.PI) * radius;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  // Trapped glowing blue water pockets riding uphill along the bottom of each screw flight!
  for (let k = -1; k <= turns + 1; k++) {
    const pocketX = (k + phaseShift) * pitch + pitch * 0.16;
    const pocketGrad = ctx.createLinearGradient(0, 2, 0, radius);
    pocketGrad.addColorStop(0, '#8bc7cf');
    pocketGrad.addColorStop(1, '#4c8894');
    ctx.fillStyle = pocketGrad;
    ctx.strokeStyle = 'rgba(255, 252, 240, 0.65)';
    ctx.lineWidth = 1.2;

    ctx.beginPath();
    ctx.moveTo(pocketX - pitch * 0.28, radius - 2);
    ctx.quadraticCurveTo(pocketX, 2, pocketX + pitch * 0.28, radius - 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle specular shimmer inside each lifting pocket
    ctx.fillStyle = 'rgba(255, 253, 245, 0.45)';
    ctx.beginPath();
    ctx.ellipse(pocketX, radius * 0.56 + Math.sin(elapsed * 4 + k) * 1.2, pitch * 0.12, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Central oak & iron-banded shaft
  const shaftGrad = ctx.createLinearGradient(0, -10, 0, 10);
  shaftGrad.addColorStop(0, '#a68258');
  shaftGrad.addColorStop(0.5, '#7e5d3a');
  shaftGrad.addColorStop(1, '#583f25');
  ctx.fillStyle = shaftGrad;
  ctx.fillRect(-16, -9, len + 34, 18);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.strokeRect(-16, -9, len + 34, 18);

  // Iron reinforcing collars on central shaft
  ctx.fillStyle = '#47433f';
  for (let bx = 12; bx < len; bx += 54) {
    ctx.fillRect(bx, -10, 6, 20);
  }

  // Front-half helical oak blades (lit edge)
  for (let k = -1; k <= turns + 1; k++) {
    const startX = (k + phaseShift + 0.5) * pitch;
    ctx.strokeStyle = '#33281f';
    ctx.lineWidth = 10.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let s = 0; s <= 18; s++) {
      const t = s / 18;
      const px = startX + t * (pitch * 0.5);
      const py = Math.sin(t * Math.PI) * radius;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    ctx.strokeStyle = '#c49d6a';
    ctx.lineWidth = 7.2;
    ctx.beginPath();
    for (let s = 0; s <= 18; s++) {
      const t = s / 18;
      const px = startX + t * (pitch * 0.5);
      const py = Math.sin(t * Math.PI) * radius;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  ctx.restore();

  // Lower submerged bearing bracket & upper discharge bearing bracket
  ctx.fillStyle = '#4e4740';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.fillRect(-18, -14, 14, 28);
  ctx.strokeRect(-18, -14, 14, 28);
  ctx.fillRect(len + 2, -14, 14, 28);
  ctx.strokeRect(len + 2, -14, 14, 28);

  // One-way wooden flap check-valve at upper outfall (swings open with flow)
  const flapOpen = Math.min(0.85, flowIntensity * 0.72);
  ctx.save();
  ctx.translate(len + 16, -radius + 2);
  ctx.rotate(-flapOpen);
  ctx.fillStyle = '#7b5b3c';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.fillRect(-3, 0, 7, radius * 1.9);
  ctx.strokeRect(-3, 0, 7, radius * 1.9);
  ctx.restore();

  ctx.restore();
}

function drawWindmillSails(
  ctx: CanvasRenderingContext2D,
  sailAngle: number,
  sailCanvas: number,
  windFactor: number,
  elapsed: number
) {
  ctx.save();
  ctx.translate(HUB_X, HUB_Y);
  // Subtle 3/4 perspective tilt matching the 14 deg windshaft orientation
  ctx.scale(0.82, 1);
  ctx.rotate(sailAngle);

  for (let b = 0; b < 4; b++) {
    ctx.save();
    ctx.rotate((b * Math.PI) / 2);

    // Tapered wooden sail stock (roede)
    ctx.fillStyle = '#5c442d';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.lineTo(-2, -SAIL_RADIUS);
    ctx.lineTo(3, -SAIL_RADIUS);
    ctx.lineTo(4.5, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Leading-edge windboard (windbord)
    ctx.fillStyle = '#3f5a4b';
    ctx.fillRect(-8, -SAIL_RADIUS + 8, 5, SAIL_RADIUS - 36);
    ctx.strokeRect(-8, -SAIL_RADIUS + 8, 5, SAIL_RADIUS - 36);

    // Wooden lattice grid (hekwerk) on trailing side
    const gridTop = -SAIL_RADIUS + 8;
    const gridBot = -32;
    const gridW = 34;

    ctx.strokeStyle = '#6e5236';
    ctx.lineWidth = 1.1;
    // Longitudinal hemlock slats
    for (let lx = 10; lx <= gridW; lx += 8) {
      ctx.beginPath();
      ctx.moveTo(lx, gridTop);
      ctx.lineTo(lx, gridBot);
      ctx.stroke();
    }
    // Cross rungs
    for (let ly = gridTop; ly <= gridBot; ly += 12) {
      ctx.beginPath();
      ctx.moveTo(3, ly);
      ctx.lineTo(gridW, ly);
      ctx.stroke();
    }

    // Adjustable white canvas sail sheet (zeil) — unfurls or reefs cleanly
    const activeW = Math.max(6, gridW * sailCanvas);
    const flutter = Math.sin(elapsed * (3 + windFactor * 3) + b * 1.4) * (1.5 * windFactor * sailCanvas);
    ctx.fillStyle = sailCanvas > 0.4 ? 'rgba(248, 244, 232, 0.92)' : 'rgba(238, 230, 212, 0.95)';
    ctx.strokeStyle = INK_SOFT;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(3, gridTop + 2);
    ctx.quadraticCurveTo(3 + activeW * 0.55, gridTop + 2 + flutter, 3 + activeW, gridTop + 4);
    ctx.lineTo(3 + activeW, gridBot - 2);
    ctx.quadraticCurveTo(3 + activeW * 0.55, gridBot - 2 - flutter, 3, gridBot - 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Reefing tie lines across canvas
    ctx.strokeStyle = 'rgba(92, 68, 45, 0.45)';
    ctx.lineWidth = 0.8;
    for (let ly = gridTop + 24; ly < gridBot - 8; ly += 32) {
      ctx.beginPath();
      ctx.moveTo(4, ly);
      ctx.lineTo(3 + activeW, ly + flutter * 0.4);
      ctx.stroke();
    }

    ctx.restore();
  }

  // Iron-capped wooden windshaft nose (askop)
  ctx.fillStyle = '#3d3732';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#8b6c4a';
  ctx.beginPath();
  ctx.arc(0, 0, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export const kinderdijkWindmillScene: SceneDefinition = {
  id: 'kinderdijk-windmill',
  title: 'Kinderdijk Windmill',
  shortTitle: 'KINDERDIJK WINDMILL',
  continent: 'europe',
  country: 'Netherlands',
  categories: ['Wind Power', 'Hydraulics'],
  sortOrder: 17,
  emblemSvg: `<svg viewBox="0 0 180 90" width="100%" height="90" style="display:block"><rect x="0" y="66" width="84" height="24" fill="#6f8f5c"/><rect x="96" y="54" width="84" height="36" fill="#5b8a87"/><path d="M56 66 L74 52 L106 52 L114 66 Z" fill="#8f7254" stroke="#33281f" stroke-width="1.2"/><polygon points="72,54 78,24 102,24 108,54" fill="#9b825e" stroke="#33281f" stroke-width="1.3"/><path d="M77,24 Q90,11 103,24 Z" fill="#70593e" stroke="#33281f" stroke-width="1.2"/><line x1="82" y1="20" x2="54" y2="5" stroke="#33281f" stroke-width="2"/><line x1="82" y1="20" x2="110" y2="35" stroke="#33281f" stroke-width="2"/><line x1="82" y1="20" x2="67" y2="48" stroke="#33281f" stroke-width="2"/><line x1="82" y1="20" x2="97" y2="-8" stroke="#33281f" stroke-width="2"/><line x1="78" y1="68" x2="116" y2="55" stroke="#d6e0e0" stroke-width="3" stroke-dasharray="4 3"/></svg>`,
  era: 'Dutch Golden Hydraulics · 1740',
  location: 'Alblasserwaard, Netherlands',
  tagline: 'Wooden gears and a rotating cap driving an Archimedes screw that lifts polder water above sea level.',
  palette: ['#d6e0e0', '#8f7254', '#5b8a87'],
  worldWidth: 2200,
  worldHeight: 1250,
  defaultFocus: { x: 1100, y: 640, zoom: 0.72 },
  callouts: CALLOUTS,
  actions: [
    {
      id: 'toggle-gale',
      label: 'North Sea Gale Speed',
      description: 'Double wind speed to spin the sails, wooden gear train, and Archimedes screw at storm discharge.',
      icon: 'wind',
      isActive: (s) => Boolean((s as unknown as KinderdijkState).galeMode),
    },
    {
      id: 'toggle-sails',
      label: 'Spread / Reef Sail Canvas',
      description: 'Unfurl or reef the white canvas sheets along the wooden lattice sails to tune wind capture.',
      icon: 'sail',
      isActive: (s) => Boolean((s as unknown as KinderdijkState).sailsSpread),
    },
    {
      id: 'toggle-brake',
      label: 'Apply Wooden Brake',
      description: 'Clamp the heavy oak brake shoe (vang) onto the upper brake wheel to halt the mill safely.',
      icon: 'brake',
      isActive: (s) => Boolean((s as unknown as KinderdijkState).brakeApplied),
    },
    {
      id: 'toggle-sunset',
      label: 'Dutch Golden Sunset',
      description: 'Shift to a warm Vermeer dusk sky with glowing hearth embers and lantern inside the smock.',
      icon: 'sun',
      isActive: (s) => Boolean((s as unknown as KinderdijkState).sunsetMode),
    },
  ],
  createState: () => {
    const state: KinderdijkState = {
      galeMode: false,
      sailsSpread: true,
      brakeApplied: false,
      sunsetMode: false,
      windFactor: 1.0,
      sailCanvas: 0.92,
      brakeClamp: 0,
      sunsetFactor: 0,
      sailAngle: 0.4,
      angularVel: 0.95,
      screwAngle: 0,
      boatX: 1710,
      drops: [],
      smoke: [],
      people: createPeople(),
    };
    return state as unknown as Record<string, unknown>;
  },
  triggerAction: (raw, actionId) => {
    const s = raw as unknown as KinderdijkState;
    if (actionId === 'toggle-gale') {
      s.galeMode = !s.galeMode;
      soundEngine.playSteam();
    } else if (actionId === 'toggle-sails') {
      s.sailsSpread = !s.sailsSpread;
      soundEngine.playClick();
    } else if (actionId === 'toggle-brake') {
      s.brakeApplied = !s.brakeApplied;
      if (s.brakeApplied) {
        soundEngine.playBoom();
      } else {
        soundEngine.playClick();
      }
    } else if (actionId === 'toggle-sunset') {
      s.sunsetMode = !s.sunsetMode;
      soundEngine.playBell();
    }
  },
  getPeople: (raw) => (raw as unknown as KinderdijkState).people,
  update: (raw, dt, elapsed) => {
    const s = raw as unknown as KinderdijkState;

    const targetWind = s.galeMode ? 2.25 : 1.0;
    const targetCanvas = s.sailsSpread ? 0.95 : 0.22;
    const targetBrake = s.brakeApplied ? 1.0 : 0.0;
    const targetSunset = s.sunsetMode ? 1.0 : 0.0;

    s.windFactor += (targetWind - s.windFactor) * Math.min(1, dt * 2.2);
    s.sailCanvas += (targetCanvas - s.sailCanvas) * Math.min(1, dt * 3.0);
    s.brakeClamp += (targetBrake - s.brakeClamp) * Math.min(1, dt * 4.5);
    s.sunsetFactor += (targetSunset - s.sunsetFactor) * Math.min(1, dt * 1.8);

    // Target rotor angular velocity driven by wind + sail area, halted by wooden brake
    const driveTorque = s.windFactor * (0.35 + s.sailCanvas * 0.72);
    const targetVel = s.brakeApplied ? 0 : driveTorque * 0.92;
    const damping = s.brakeApplied ? 3.8 : 1.8;
    s.angularVel += (targetVel - s.angularVel) * Math.min(1, dt * damping);
    if (s.brakeApplied && s.angularVel < 0.008) s.angularVel = 0;

    s.sailAngle += s.angularVel * dt;
    // Archimedes screw rotates faster via the 1.9:1 crown gear reduction
    s.screwAngle += s.angularVel * 1.9 * dt;

    // Canal flatboat gliding gently along the elevated boezem canal
    const boatDrift = 14 + s.windFactor * 4;
    s.boatX += boatDrift * dt;
    if (s.boatX > 1955) s.boatX = 1485;

    // Discharge splash droplets at upper screw outfall into boezem
    const flowRate = s.angularVel;
    if (flowRate > 0.12 && Math.random() < dt * flowRate * 28) {
      s.drops.push({
        x: SCREW_X2 + 12 + Math.random() * 14,
        y: SCREW_Y2 - 4 + Math.random() * 12,
        vx: 22 + flowRate * 28 + Math.random() * 18,
        vy: -12 + Math.random() * 20,
        r: 2.2 + Math.random() * 2.8,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.35,
      });
    }
    for (let i = s.drops.length - 1; i >= 0; i--) {
      const d = s.drops[i];
      d.life += dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.vy += 120 * dt;
      if (d.life >= d.maxLife || d.y > BOEZEM_WATER_Y + 6) s.drops.splice(i, 1);
    }

    // Hearth chimney smoke puffing softly from smock wall flue
    if (Math.random() < dt * (4 + s.windFactor * 2)) {
      s.smoke.push({
        x: 998,
        y: 356,
        vx: 16 * s.windFactor + Math.random() * 10,
        vy: -18 - Math.random() * 10,
        r: 4 + Math.random() * 4,
        life: 0,
        maxLife: 2.2,
      });
    }
    for (let i = s.smoke.length - 1; i >= 0; i--) {
      const p = s.smoke[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += dt * 5;
      if (p.life >= p.maxLife) s.smoke.splice(i, 1);
    }

    // Animate people & contextual thoughts
    for (const p of s.people) {
      if (p.id === 'kw-miller') {
        p.x = 1034 + Math.sin(elapsed * 0.55) * 18;
        p.facing = 1;
        p.walkPhase += dt * 2.4;
        if (s.brakeApplied) {
          p.thought = 'Brake shoe clamped tight on the upper wheel—all gears halted safely!';
        } else if (s.galeMode) {
          p.thought = 'North Sea gale howling! Keeping a firm hand on the vang brake rope!';
        } else if (!s.sailsSpread) {
          p.thought = 'Canvas sails reefed down—only the wooden lattice catches the breeze.';
        } else {
          p.thought = 'Steady westerly breeze—the screw is lifting cleanly into the boezem.';
        }
      } else if (p.id === 'kw-carpenter') {
        p.x = 1166 + Math.sin(elapsed * 0.45 + 0.8) * 16;
        p.facing = -1;
        p.walkPhase += dt * 1.8;
        p.thought = s.brakeApplied
          ? 'Perfect pause to inspect the hornbeam cogs while the kingpost is still.'
          : 'Applying fresh beeswax and tallow to keep the wooden teeth running quiet.';
      } else if (p.id === 'kw-wife') {
        p.x = 1044 + Math.sin(elapsed * 0.6 + 1.5) * 16;
        p.facing = Math.cos(elapsed * 0.6 + 1.5) >= 0 ? 1 : -1;
        p.walkPhase += dt * 2.5;
        p.thought = s.sunsetMode
          ? 'Lantern lit and peat hearth glowing—warm dusk inside our thatched tower!'
          : 'Brewing tea beside the Delft tiles while the kingpost spins gently.';
      } else if (p.id === 'kw-warden') {
        p.x = 910 + Math.sin(elapsed * 0.4) * 28;
        p.facing = Math.cos(elapsed * 0.4) >= 0 ? 1 : -1;
        p.walkPhase += dt * 2.8;
        p.thought = s.galeMode
          ? 'Boezem level rising fast—glad all nineteen Kinderdijk mills are pumping!'
          : 'Polder sits 2 meters below sea level—our clay dike and screw keep it dry.';
      } else if (p.id === 'kw-farmer') {
        p.x = 268 + Math.sin(elapsed * 0.5 + 2.0) * 38;
        p.facing = Math.cos(elapsed * 0.5 + 2.0) >= 0 ? 1 : -1;
        p.walkPhase += dt * 3.0;
        p.thought = 'Keeping the polder drainage furrows clear so our tulip bulbs thrive!';
      } else if (p.id === 'kw-boatman') {
        p.x = s.boatX + 34;
        p.y = BOEZEM_WATER_Y - 12 + Math.sin(elapsed * 2.2) * 1.3;
        p.facing = -1;
        p.walkPhase = 0;
        p.thought = 'Gliding along the elevated boezem canal—higher than the cows below!';
      }
    }
  },
  draw: (ctx, raw, elapsed, options) => {
    const s = raw as unknown as KinderdijkState;
    const tSun = s.sunsetFactor;

    // 1. Sky backdrop (transitions smoothly to warm Dutch Golden Sunset)
    const skyTop = lerpColor('#cdd9da', '#5a5068', tSun);
    const skyMid = lerpColor('#e1e6de', '#c97e54', tSun);
    const skyBot = lerpColor('#f2ead9', '#f2be7c', tSun);
    drawPaperSky(ctx, 2200, 900, skyTop, skyMid, skyBot);

    // Setting sun glow in Golden Sunset mode
    if (tSun > 0.02) {
      ctx.save();
      const sunGrad = ctx.createRadialGradient(420, 560, 18, 420, 560, 320);
      sunGrad.addColorStop(0, `rgba(255, 224, 145, ${0.72 * tSun})`);
      sunGrad.addColorStop(0.45, `rgba(240, 152, 78, ${0.34 * tSun})`);
      sunGrad.addColorStop(1, 'rgba(240, 152, 78, 0)');
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 200, 900, 620);
      ctx.restore();
    }

    // Drifting North Sea clouds
    const cloudSpeed = 9 * s.windFactor;
    for (let i = 0; i < 6; i++) {
      const cx = ((i * 390 + elapsed * cloudSpeed + i * 70) % 2460) - 160;
      const cy = 92 + (i % 3) * 56;
      const cScale = 0.72 + (i % 3) * 0.22;
      drawCloud(ctx, cx, cy, cScale, 0.48 - tSun * 0.14);
    }

    // 2. Distant Kinderdijk horizon & sister windmills
    ctx.save();
    ctx.fillStyle = lerpColor('#c2cbb9', '#99826d', tSun);
    ctx.beginPath();
    ctx.moveTo(0, 695);
    ctx.quadraticCurveTo(320, 678, 680, 694);
    ctx.lineTo(1480, 692);
    ctx.quadraticCurveTo(1850, 678, 2200, 695);
    ctx.lineTo(2200, 860);
    ctx.lineTo(0, 860);
    ctx.closePath();
    ctx.fill();

    // Distant church spire on far left polder horizon
    ctx.fillStyle = '#756a5d';
    ctx.fillRect(58, 650, 14, 42);
    ctx.beginPath();
    ctx.moveTo(56, 650);
    ctx.lineTo(65, 620);
    ctx.lineTo(74, 650);
    ctx.closePath();
    ctx.fill();

    // Distant row of Kinderdijk windmills
    drawDistantWindmill(ctx, 185, 688, 0.85, s.sailAngle * 0.85 + 0.5, 0.55);
    drawDistantWindmill(ctx, 365, 692, 0.65, s.sailAngle * 0.9 + 1.2, 0.45);
    drawDistantWindmill(ctx, 515, 694, 0.48, s.sailAngle * 0.8 + 2.1, 0.36);
    drawDistantWindmill(ctx, 1895, 688, 0.72, s.sailAngle * 0.85 + 0.9, 0.48);
    ctx.restore();

    // 3. Geological Strata Cutaway (Peat, Clay & Dike Embankment)
    // Deep subsurface peat & glacial clay cutaway
    const subGrad = ctx.createLinearGradient(0, 820, 0, 1250);
    subGrad.addColorStop(0, '#6a5540');
    subGrad.addColorStop(0.45, '#524030');
    subGrad.addColorStop(1, '#3b2e22');
    ctx.fillStyle = subGrad;
    ctx.fillRect(0, 820, 2200, 430);

    // Subtle geological strata lines & pebbles
    ctx.save();
    ctx.strokeStyle = 'rgba(34, 25, 18, 0.28)';
    ctx.lineWidth = 1.4;
    for (let sy = 885; sy < 1220; sy += 64) {
      ctx.beginPath();
      for (let sx = 0; sx <= 2200; sx += 110) {
        const wy = sy + Math.sin(sx * 0.008 + sy) * 8;
        if (sx === 0) ctx.moveTo(sx, wy);
        else ctx.lineTo(sx, wy);
      }
      ctx.stroke();
    }
    ctx.restore();

    // Left Polder Meadow Surface (-2.0m NAP)
    const grassColor = lerpColor('#78985c', '#617a49', tSun);
    ctx.fillStyle = grassColor;
    ctx.fillRect(0, POLDER_GROUND_Y - 12, 575, 22);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, POLDER_GROUND_Y);
    ctx.lineTo(568, POLDER_GROUND_Y);
    ctx.stroke();

    // Swaying meadow grass blades & tulip beds on left polder
    const sway = Math.sin(elapsed * (2 + s.windFactor * 2.2)) * (1.8 * s.windFactor);
    drawTulipRow(ctx, 72, POLDER_GROUND_Y, 15, 15, '#c8453b', sway);
    drawTulipRow(ctx, 84, POLDER_GROUND_Y + 6, 14, 15, '#e0a938', sway * 0.9);
    drawTulipRow(ctx, 96, POLDER_GROUND_Y + 12, 13, 15, '#8a4c7a', sway * 1.1);

    // Grazing Friesian cows on left polder pasture
    drawCow(ctx, 412, POLDER_GROUND_Y, 1, elapsed, 0.2);
    drawCow(ctx, 488, POLDER_GROUND_Y + 2, -1, elapsed, 2.4);

    // Low Polder Drainage Ditch (-2.0m NAP) & Intake Sump Channel
    ctx.fillStyle = '#4e3d2d';
    ctx.beginPath();
    ctx.moveTo(560, POLDER_GROUND_Y);
    ctx.lineTo(585, 926);
    ctx.lineTo(995, 926);
    ctx.lineTo(995, 835);
    ctx.lineTo(860, 835);
    ctx.lineTo(845, POLDER_GROUND_Y);
    ctx.closePath();
    ctx.fill();

    // Polder Ditch Water (-2.0m NAP) flowing right toward the screw intake
    drawWaterBand(ctx, 574, POLDER_WATER_Y, 420, 78, elapsed, '#95b2af', '#628382');

    // Stone intake arch & wooden trash rack leading under dike into Archimedes screw sump
    drawMasonryRect(ctx, 855, 765, 105, 80, '#a8967c', 14, 24);
    ctx.fillStyle = '#383028';
    ctx.fillRect(885, 835, 65, 90);
    // Trash rack bars
    ctx.strokeStyle = '#5c4632';
    ctx.lineWidth = 2.4;
    for (let bx = 892; bx <= 942; bx += 10) {
      ctx.beginPath();
      ctx.moveTo(bx, 838);
      ctx.lineTo(bx - 6, 916);
      ctx.stroke();
    }

    // Center Earthen Clay Dike Embankment supporting the Windmill
    const dikeGrad = ctx.createLinearGradient(0, DIKE_CREST_Y, 0, 960);
    dikeGrad.addColorStop(0, '#967c5c');
    dikeGrad.addColorStop(1, '#705840');
    ctx.fillStyle = dikeGrad;
    ctx.beginPath();
    ctx.moveTo(790, POLDER_GROUND_Y);
    ctx.lineTo(885, DIKE_CREST_Y);
    ctx.lineTo(1365, DIKE_CREST_Y);
    ctx.lineTo(1365, 945);
    ctx.lineTo(790, 945);
    ctx.closePath();
    ctx.fill();

    // Grassy sod cap on dike slope & crest
    ctx.fillStyle = grassColor;
    ctx.beginPath();
    ctx.moveTo(786, POLDER_GROUND_Y + 4);
    ctx.lineTo(882, DIKE_CREST_Y - 2);
    ctx.lineTo(955, DIKE_CREST_Y - 2);
    ctx.lineTo(955, DIKE_CREST_Y + 12);
    ctx.lineTo(888, DIKE_CREST_Y + 12);
    ctx.lineTo(796, POLDER_GROUND_Y + 14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(790, POLDER_GROUND_Y);
    ctx.lineTo(885, DIKE_CREST_Y);
    ctx.lineTo(1360, DIKE_CREST_Y);
    ctx.stroke();

    // 4. Right Side: Elevated Boezem Discharge Canal (+0.5m NAP)
    // Clay embankment supporting the elevated stone-lined canal bed
    ctx.fillStyle = '#7e664b';
    ctx.fillRect(1360, 828, 675, 110);

    // Stone masonry bed & retaining walls of the elevated Boezem canal
    drawMasonryRect(ctx, 1345, 695, 28, 158, '#a69780', 14, 24); // Left retaining quay
    drawMasonryRect(ctx, 1365, 822, 665, 34, '#9a8b74', 14, 28); // Canal bed lining
    drawMasonryRect(ctx, 2015, 695, 28, 160, '#a69780', 14, 24); // Right retaining wall

    // Right outer dike berm & reeds
    ctx.fillStyle = '#8b7153';
    ctx.beginPath();
    ctx.moveTo(2038, 695);
    ctx.lineTo(2200, 725);
    ctx.lineTo(2200, 960);
    ctx.lineTo(2038, 960);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = grassColor;
    ctx.beginPath();
    ctx.moveTo(2038, 695);
    ctx.lineTo(2200, 725);
    ctx.lineTo(2200, 738);
    ctx.lineTo(2038, 709);
    ctx.closePath();
    ctx.fill();

    // Elevated Boezem Canal Water (+0.5m NAP — visibly higher than Polder!)
    drawWaterBand(ctx, 1372, BOEZEM_WATER_Y, 644, 110, elapsed, '#a3c4c4', '#5b8a87');

    // Sunset warm reflection shimmer on Boezem water
    if (tSun > 0.04) {
      ctx.save();
      ctx.fillStyle = `rgba(246, 178, 96, ${0.22 * tSun})`;
      ctx.fillRect(1372, BOEZEM_WATER_Y, 644, 24);
      ctx.restore();
    }

    // Wooden depth gauge board (peilschaal) in the Boezem canal
    ctx.fillStyle = '#f2ead9';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.fillRect(1972, 676, 12, 68);
    ctx.strokeRect(1972, 676, 12, 68);
    ctx.fillStyle = '#a63b2d';
    for (let gy = 682; gy < 738; gy += 12) {
      ctx.fillRect(1972, gy, 7, 5);
    }

    // Wooden Dutch Flatboat (Polderschuit) gliding along the elevated Boezem
    ctx.save();
    const bob = Math.sin(elapsed * 2.2) * 1.3;
    ctx.translate(s.boatX, BOEZEM_WATER_Y + bob);
    // Boat hull
    ctx.fillStyle = '#6b4d33';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-78, -8);
    ctx.lineTo(-60, 11);
    ctx.lineTo(66, 11);
    ctx.lineTo(86, -10);
    ctx.lineTo(54, -4);
    ctx.lineTo(-54, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Stacked reed bundles for thatch repair inside boat
    ctx.fillStyle = '#b49869';
    for (let rb = 0; rb < 3; rb++) {
      ctx.beginPath();
      ctx.ellipse(-22 + rb * 20, -8, 12, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Steering oar
    ctx.strokeStyle = '#5a4129';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(32, -8);
    ctx.lineTo(62, 16);
    ctx.stroke();
    ctx.restore();

    // 5. Cutaway Archimedes Screw Vault inside Dike Foundation
    // Brick & stone hydraulic tunnel housing the inclined screw
    drawMasonryRect(ctx, 960, 725, 385, 198, '#8a7a65', 14, 26);
    ctx.fillStyle = '#382f27';
    ctx.fillRect(974, 738, 358, 174);

    // Draw the animated inclined Archimedes screw & trapped lifting water pockets
    drawArchimedesScrew(ctx, s.screwAngle, elapsed, s.angularVel);

    // Discharge water droplets cascading into the elevated Boezem canal
    for (const d of s.drops) {
      const alpha = (1 - d.life / d.maxLife) * 0.85;
      ctx.fillStyle = `rgba(204, 232, 236, ${alpha})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 6. Sea Level 0.0m NAP Dashed Survey Datum Line
    ctx.save();
    ctx.strokeStyle = 'rgba(51, 40, 31, 0.42)';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(40, SEA_LEVEL_Y);
    ctx.lineTo(2160, SEA_LEVEL_Y);
    ctx.stroke();
    ctx.restore();

    // 7. Octagonal Thatched Smock Windmill Body & Interior Cutaway
    // Tail-pole & winding wheel (kruipalen / kruirad) behind the cap on right slope
    ctx.save();
    ctx.strokeStyle = '#5e452e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(1176, 294);
    ctx.lineTo(1292, DIKE_CREST_Y - 8);
    ctx.stroke();
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(1165, 294);
    ctx.lineTo(1258, 520);
    ctx.moveTo(1258, 520);
    ctx.lineTo(1292, DIKE_CREST_Y - 8);
    ctx.stroke();
    // Winding spoked wheel at tail-pole foot
    drawGear(ctx, 1292, DIKE_CREST_Y - 22, 16, 8, 0.4, '#8d6c49');
    ctx.restore();

    // Octagonal brick base plinth (Y = 665..720)
    drawMasonryRect(ctx, 952, 665, 296, 55, '#9e5c45', 11, 22);

    // Main tapering thatched smock shell (outer silhouette)
    ctx.save();
    ctx.fillStyle = '#977d59';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(962, 665);
    ctx.lineTo(1010, CAP_Y);
    ctx.lineTo(1190, CAP_Y);
    ctx.lineTo(1238, 665);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Left & right octagonal reed-thatch shaded facets
    ctx.fillStyle = '#826a48';
    ctx.beginPath();
    ctx.moveTo(962, 665);
    ctx.lineTo(1010, CAP_Y);
    ctx.lineTo(1026, CAP_Y);
    ctx.lineTo(986, 665);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#755e3e';
    ctx.beginPath();
    ctx.moveTo(1238, 665);
    ctx.lineTo(1190, CAP_Y);
    ctx.lineTo(1174, CAP_Y);
    ctx.lineTo(1214, 665);
    ctx.closePath();
    ctx.fill();

    // Thatch horizontal bundle lines
    ctx.strokeStyle = 'rgba(51, 40, 31, 0.2)';
    ctx.lineWidth = 1;
    for (let ty = CAP_Y + 18; ty < 660; ty += 18) {
      const f = (ty - CAP_Y) / (665 - CAP_Y);
      const lx = 1010 - f * 48;
      const rx = 1190 + f * 48;
      ctx.beginPath();
      ctx.moveTo(lx + 2, ty);
      ctx.lineTo(rx - 2, ty);
      ctx.stroke();
    }
    ctx.restore();

    // Cutaway Interior Stories inside the Smock
    // Story 1: Upper Storage & Gear Loft (CAP_Y..LOFT_Y)
    drawCutawayChamber(ctx, 1020, CAP_Y + 4, 160, LOFT_Y - CAP_Y - 4, '#ded1b8', '#8d6e4c');
    // Timber diagonal cant-post framing inside loft
    ctx.save();
    ctx.strokeStyle = '#6c5238';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(1024, LOFT_Y);
    ctx.lineTo(1038, CAP_Y + 6);
    ctx.moveTo(1176, LOFT_Y);
    ctx.lineTo(1162, CAP_Y + 6);
    ctx.stroke();
    ctx.restore();

    // Grain / flour / maintenance sacks & timber ladder in storage loft
    ctx.fillStyle = '#cab794';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(1034, LOFT_Y - 28, 22, 24, 5);
    ctx.roundRect(1058, LOFT_Y - 22, 20, 18, 4);
    ctx.fill();
    ctx.stroke();

    // Story 2: Cozy Miller's Living Quarters (LOFT_Y..QUARTERS_Y)
    const wallWarm = lerpColor('#eae0cb', '#e4caa0', tSun);
    drawCutawayChamber(ctx, 998, LOFT_Y + 4, 204, QUARTERS_Y - LOFT_Y - 4, wallWarm, '#826345');

    // Warm Golden Sunset Hearth & Lantern Glow inside Living Quarters
    if (tSun > 0.05) {
      ctx.save();
      const glow = ctx.createRadialGradient(1042, QUARTERS_Y - 38, 12, 1070, QUARTERS_Y - 56, 130);
      glow.addColorStop(0, `rgba(255, 190, 88, ${0.42 * tSun})`);
      glow.addColorStop(1, 'rgba(255, 190, 88, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(998, LOFT_Y + 4, 204, QUARTERS_Y - LOFT_Y - 4);
      ctx.restore();
    }

    // Delft blue-and-white tiled hearth & chimney flue on left wall of Living Quarters
    ctx.fillStyle = '#c8c0b2';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.fillRect(1002, QUARTERS_Y - 62, 34, 58);
    ctx.strokeRect(1002, QUARTERS_Y - 62, 34, 58);
    // Chimney flue rising along inner left wall up to thatch vent
    ctx.fillStyle = '#8b7968';
    ctx.fillRect(1004, 355, 12, LOFT_Y - 355 + 98);
    ctx.strokeRect(1004, 355, 12, LOFT_Y - 355 + 98);

    // Blue-and-white Delft tiles above fireplace
    for (let tx = 1005; tx < 1032; tx += 8) {
      for (let ty = QUARTERS_Y - 58; ty < QUARTERS_Y - 32; ty += 8) {
        ctx.fillStyle = '#f2efe6';
        ctx.fillRect(tx, ty, 7, 7);
        ctx.fillStyle = '#385d8a';
        ctx.fillRect(tx + 2, ty + 2, 3, 3);
      }
    }
    // Glowing hearth embers
    ctx.fillStyle = '#332419';
    ctx.fillRect(1007, QUARTERS_Y - 28, 22, 24);
    const emberFlicker = Math.sin(elapsed * 10) * 2;
    ctx.fillStyle = '#d95826';
    ctx.beginPath();
    ctx.moveTo(1009, QUARTERS_Y - 4);
    ctx.quadraticCurveTo(1018, QUARTERS_Y - 24 - emberFlicker, 1027, QUARTERS_Y - 4);
    ctx.fill();
    ctx.fillStyle = '#f4b446';
    ctx.beginPath();
    ctx.moveTo(1012, QUARTERS_Y - 4);
    ctx.quadraticCurveTo(1018, QUARTERS_Y - 17 - emberFlicker * 0.5, 1024, QUARTERS_Y - 4);
    ctx.fill();

    // Delftware plate shelf above wooden kitchen table
    ctx.fillStyle = '#6c4f33';
    ctx.fillRect(1045, QUARTERS_Y - 76, 42, 4);
    for (let dp = 0; dp < 3; dp++) {
      ctx.fillStyle = '#f5f2ea';
      ctx.strokeStyle = '#345c8a';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(1053 + dp * 13, QUARTERS_Y - 82, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Wooden kitchen table & chairs
    ctx.fillStyle = '#755638';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.1;
    ctx.fillRect(1046, QUARTERS_Y - 22, 36, 4);
    ctx.fillRect(1050, QUARTERS_Y - 18, 4, 14);
    ctx.fillRect(1074, QUARTERS_Y - 18, 4, 14);

    // Compact Dutch sleeping box-bed alcove (bedstede) on right side
    ctx.fillStyle = '#6a4c32';
    ctx.fillRect(1126, QUARTERS_Y - 68, 70, 64);
    ctx.strokeRect(1126, QUARTERS_Y - 68, 70, 64);
    ctx.fillStyle = '#32261c';
    ctx.fillRect(1132, QUARTERS_Y - 58, 56, 36);
    // Quilt & pillow
    ctx.fillStyle = '#9c4b41';
    ctx.fillRect(1134, QUARTERS_Y - 36, 52, 14);
    ctx.fillStyle = '#efe7d6';
    ctx.fillRect(1170, QUARTERS_Y - 42, 14, 8);
    // Hanging brass lantern
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(1152, LOFT_Y + 4);
    ctx.lineTo(1152, LOFT_Y + 26);
    ctx.stroke();
    ctx.fillStyle = tSun > 0.2 ? '#ffcf6b' : '#d6b46c';
    ctx.beginPath();
    ctx.arc(1152, LOFT_Y + 30, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Leaded window in right living quarters wall overlooking Boezem canal
    ctx.fillStyle = tSun > 0.2 ? '#f4c878' : '#b7cad0';
    ctx.fillRect(1174, QUARTERS_Y - 110, 18, 28);
    ctx.strokeRect(1174, QUARTERS_Y - 110, 18, 28);

    // Story 3: Lower Ground Drive Chamber inside Brick Plinth (QUARTERS_Y..BASE_FLOOR_Y)
    drawCutawayChamber(ctx, 976, QUARTERS_Y + 4, 248, BASE_FLOOR_Y - QUARTERS_Y - 4, '#cbbba0', '#705840');

    // Vertical Oak Kingpost Shaft (koningsspil) running straight down center (X = MILL_CX)
    ctx.save();
    ctx.fillStyle = '#8b6a44';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.fillRect(MILL_CX - 8, 282, 16, 495);
    ctx.strokeRect(MILL_CX - 8, 282, 16, 495);

    // Animated vertical timber grain stripe showing shaft rotation!
    const spinOffset = Math.sin(s.screwAngle) * 5;
    ctx.strokeStyle = '#5c4226';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(MILL_CX + spinOffset, 286);
    ctx.lineTo(MILL_CX + spinOffset, 770);
    ctx.stroke();
    ctx.restore();

    // Lower Bevel Gear Pair driving the Archimedes Screw at X = MILL_CX
    drawGear(ctx, MILL_CX, 766, 26, 14, s.screwAngle * 0.85, '#8c6b47');
    drawGear(ctx, MILL_CX + 8, 816, 22, 12, -s.screwAngle, '#785a3a');

    // 8. Rotating Thatch Cap & Upper Brake Wheel Loft (Y = 188..312)
    // Greased wooden curb ring between fixed smock & rotating cap
    ctx.fillStyle = '#634a31';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.fillRect(1002, CAP_Y - 8, 196, 12);
    ctx.strokeRect(1002, CAP_Y - 8, 196, 12);

    // Boat-shaped thatched cap dome outline
    ctx.save();
    ctx.fillStyle = '#7c6445';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(975, CAP_Y - 6);
    ctx.quadraticCurveTo(990, 192, 1088, 188);
    ctx.quadraticCurveTo(1188, 192, 1212, CAP_Y - 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cap cutaway interior
    ctx.fillStyle = '#3f3329';
    ctx.beginPath();
    ctx.moveTo(1002, CAP_Y - 8);
    ctx.quadraticCurveTo(1012, 206, 1088, 204);
    ctx.quadraticCurveTo(1166, 206, 1184, CAP_Y - 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Tilted 14 deg Oak Windshaft inside Cap Loft
    ctx.save();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.fillStyle = '#8b6a46';
    ctx.beginPath();
    ctx.moveTo(HUB_X, HUB_Y - 7);
    ctx.lineTo(1172, 286 - 6);
    ctx.lineTo(1172, 286 + 6);
    ctx.lineTo(HUB_X, HUB_Y + 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Rear tail-bearing block inside cap
    ctx.fillStyle = '#5c4b3c';
    ctx.fillRect(1162, 276, 16, 20);

    // Massive Wooden Brake Wheel (bovenwiel) mounted on windshaft
    drawGear(ctx, 1068, 260, 38, 20, s.sailAngle, '#8f6b43');

    // Horizontal Wallower Crown Gear (bonkelaar) meshing at top of Kingpost
    drawGear(ctx, MILL_CX, 294, 24, 14, -s.screwAngle, '#a07c53');

    // Curved Wooden Brake Shoe (vang) clamping top of Brake Wheel
    ctx.save();
    const clampDrop = s.brakeClamp * 7;
    ctx.translate(1068, 218 + clampDrop);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.fillStyle = s.brakeApplied ? '#a64d3b' : '#735437';
    ctx.beginPath();
    ctx.arc(0, 42, 46, Math.PI * 1.18, Math.PI * 1.82);
    ctx.arc(0, 42, 39, Math.PI * 1.82, Math.PI * 1.18, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Brake lever arm & taut rope down to miller
    ctx.strokeStyle = '#543c26';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-36, 14);
    ctx.lineTo(38, 12);
    ctx.stroke();
    ctx.strokeStyle = '#c8b490';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-34, 15);
    ctx.lineTo(-34, 72 - clampDrop);
    ctx.stroke();
    ctx.restore();

    // Dutch Tricolor Flag flying proudly from cap finial
    ctx.save();
    const flagWave = Math.sin(elapsed * (3.8 + s.windFactor * 3)) * 2.5;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(1148, 198);
    ctx.lineTo(1148, 160);
    ctx.stroke();
    const fx = 1148;
    const fy = 161;
    const fw = 28;
    const fh = 16;
    // Red-White-Blue Dutch horizontal stripes
    const stripes = ['#ae362b', '#f6f2e8', '#2c548a'];
    for (let st = 0; st < 3; st++) {
      const sy = fy + st * (fh / 3);
      ctx.fillStyle = stripes[st];
      ctx.beginPath();
      ctx.moveTo(fx, sy);
      ctx.quadraticCurveTo(fx + fw * 0.5, sy + flagWave, fx + fw, sy + flagWave * 0.6);
      ctx.lineTo(fx + fw, sy + fh / 3 + flagWave * 0.6);
      ctx.quadraticCurveTo(fx + fw * 0.5, sy + fh / 3 + flagWave, fx, sy + fh / 3);
      ctx.closePath();
      ctx.fill();
    }
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.quadraticCurveTo(fx + fw * 0.5, fy + flagWave, fx + fw, fy + flagWave * 0.6);
    ctx.lineTo(fx + fw, fy + fh + flagWave * 0.6);
    ctx.quadraticCurveTo(fx + fw * 0.5, fy + fh + flagWave, fx, fy + fh);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    // Hearth chimney smoke particles
    for (const p of s.smoke) {
      const alpha = (1 - p.life / p.maxLife) * 0.42;
      ctx.fillStyle = `rgba(242, 236, 224, ${alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Giant 4-Blade Lattice Sails in front of cap nose
    drawWindmillSails(ctx, s.sailAngle, s.sailCanvas, s.windFactor, elapsed);

    // 9. Animated People
    for (const p of s.people) {
      drawPerson(ctx, p, options.followedPersonId === p.id, options.hoveredPersonId === p.id);
    }

    // 10. World Labels & Callout Badges
    if (options.showLabels) {
      drawWorldLabel(ctx, 'LOW POLDER (-2.0M NAP)', 285, 782, 14);
      drawWorldLabel(ctx, 'DRAINAGE DITCH', 715, 890, 12);
      drawWorldLabel(ctx, 'CLAY DIKE', 895, 700, 12);
      drawWorldLabel(ctx, 'SEA LEVEL · 0.0M NAP', 1760, SEA_LEVEL_Y - 12, 12);
      drawWorldLabel(ctx, 'ELEVATED BOEZEM CANAL (+0.5M NAP)', 1690, 670, 14);
      drawWorldLabel(ctx, 'ARCHIMEDES SCREW (VIJZEL)', 1168, 944, 13);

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

export default kinderdijkWindmillScene;
