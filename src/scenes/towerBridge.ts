import {
  INK,
  INK_SOFT,
  drawCalloutBadge,
  drawCloud,
  drawCutawayChamber,
  drawFlag,
  drawGear,
  drawLatticeGirder,
  drawMasonryRect,
  drawPaperSky,
  drawPerson,
  drawWaterBand,
  drawWorldLabel,
} from '../engine/drawUtils';
import { soundEngine } from '../engine/sound';
import { Callout, Person, SceneDefinition } from '../engine/types';

interface Vehicle {
  id: string;
  x: number;
  dir: 1 | -1;
  speed: number;
  type: 'omnibus' | 'carriage' | 'cart';
  color: string;
}

interface Ship {
  id: string;
  x: number;
  y: number;
  dir: 1 | -1;
  speed: number;
  tall: boolean;
  name: string;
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

interface TowerBridgeState {
  bridgeOpen: number; // 0 = closed, 1 = fully raised
  manualOpen: boolean;
  autoShipCycle: boolean;
  nightMode: boolean;
  rushHour: boolean;
  liftNorthY: number; // 0 (bottom) to 1 (top)
  liftSouthY: number;
  gearAngle: number;
  accumulatorLevel: number;
  vehicles: Vehicle[];
  ships: Ship[];
  smoke: SmokePuff[];
  people: Person[];
  bellPulse: number;
}

const NORTH_X = 670;
const SOUTH_X = 1530;
const TOWER_W = 210;
const ROAD_Y = 855;
const WALKWAY_Y = 472;
const WATER_Y = 955;

const CALLOUTS: Callout[] = [
  {
    id: 'tb-48',
    number: 48,
    title: 'North Tower Roof & Winding Room',
    subtitle: 'Gothic cladding over a hidden steel skeleton',
    category: 'Structure',
    x: NORTH_X,
    y: 356,
    tourZoom: 1.45,
    description:
      'Although Tower Bridge looks like a medieval stone castle, its towers are actually built around a massive riveted steel frame clad in Cornish granite and Portland stone.',
    funFact: 'Architect Sir Horace Jones designed the Gothic stonework so the bridge would harmonize with the nearby Tower of London.',
  },
  {
    id: 'tb-39',
    number: 39,
    title: 'High-Level Walkways',
    subtitle: '140 feet above the River Thames',
    category: 'Daily Life',
    x: 1100,
    y: 512,
    tourZoom: 1.35,
    description:
      'Built so foot passengers could still cross the Thames even when the lower roadway was raised for tall ships. The twin iron lattice walkways also tie the two towers together against the pull of the suspension chains.',
    funFact: 'When the bridge opened in 1894, pedestrians could climb 300 steps or ride the hydraulic lifts up to the walkways.',
  },
  {
    id: 'tb-36',
    number: 36,
    title: 'Hydraulic Passenger Lifts',
    subtitle: 'Steam-pressurized vertical travel',
    category: 'Machinery',
    x: NORTH_X - 38,
    y: 676,
    tourZoom: 1.55,
    description:
      'Water pressurized to 750 psi by coal-fired steam engines on the South Bank powers these smooth Victorian lifts, carrying passengers between the roadway and the high-level walkways.',
    funFact: 'Each tower housed two lifts alongside a grand spiral staircase in the opposite shaft.',
  },
  {
    id: 'tb-56',
    number: 56,
    title: 'The Opening Bascule Span',
    subtitle: 'Two 1,100-ton balanced seesaws',
    category: 'Engineering',
    x: 1100,
    y: 745,
    tourZoom: 1.1,
    description:
      'The word "bascule" comes from the French for seesaw. Each road leaf pivots on a massive 21-inch solid steel axle, opening to 86 degrees in just 60 seconds to let tall masted ships pass.',
    funFact: 'Every year, Tower Bridge still opens around 800 times—and river vessels always have legal right of way over road traffic!',
  },
  {
    id: 'tb-13',
    number: 13,
    title: 'Bascule Counterweight Chamber',
    subtitle: 'Watertight pit beneath the Thames',
    category: 'Secret',
    x: NORTH_X + 54,
    y: 942,
    tourZoom: 1.65,
    description:
      'Hidden deep inside each granite pier below river level sits a vast waterproof chamber. When a bascule leaf swings upward, its 420-ton iron and lead counterweight swings down into this pit.',
    funFact: 'Because the leaves are so perfectly balanced, the hydraulic pinion gears need surprisingly little force to lift 1,100 tons of roadway.',
    engineeringNote: 'Each bascule leaf weighs ~1,100 tons; ~420 tons of iron and lead ballast sits at the short tail radius so the center of gravity aligns closely with the 21-inch solid steel trunnion axle.',
  },
  {
    id: 'tb-11',
    number: 11,
    title: 'Roadway & Traffic Barriers',
    subtitle: 'Omnibuses, hansom cabs & warning bells',
    category: 'Daily Life',
    x: 1100,
    y: 848,
    tourZoom: 1.4,
    description:
      'Before the bascules can rise, watchmen ring the brass warning bells and lower the red barrier gates, halting horse-drawn omnibuses and carts safely behind the piers.',
    funFact: 'In 1952, a double-decker London bus famously jumped a three-foot gap when the bridge began opening early!',
  },
  {
    id: 'tb-43',
    number: 43,
    title: 'Suspension Chains & Side Span',
    subtitle: 'Anchored into massive shore abutments',
    category: 'Engineering',
    x: 315,
    y: 668,
    tourZoom: 1.2,
    description:
      'Instead of wire cables, Tower Bridge uses gigantic riveted steel eyebar suspension chains that sweep down from the towers to hold up the two shoreward side spans.',
    funFact: 'The horizontal tension from both side spans cancels out across the top through tie-bars hidden inside the high-level walkways.',
  },
  {
    id: 'tb-24',
    number: 24,
    title: 'Hydraulic Accumulators & Valve Room',
    subtitle: 'Stored water pressure ready on demand',
    category: 'Machinery',
    x: SOUTH_X + 42,
    y: 710,
    tourZoom: 1.55,
    description:
      'Heavy weighted cylinders sit atop columns of high-pressure water. When the operator pulls the brass control levers, stored hydraulic energy surges straight to the pinion engines below.',
    funFact: 'The original Victorian steam-hydraulic system worked faithfully for 82 years until it was electrified in 1976.',
  },
];

function createInitialPeople(): Person[] {
  return [
    {
      id: 'p-walk-1',
      name: 'Clara Whitmore',
      role: 'Victorian Stroller',
      location: 'High-Level Walkway',
      thought: 'What a splendid view of the steamships below!',
      x: 860,
      y: WALKWAY_Y + 49,
      facing: 1,
      walkPhase: 0,
      coatColor: '#8d5364',
      hatStyle: 'bonnet',
      hatColor: '#5c3340',
      holdingProp: 'umbrella',
    },
    {
      id: 'p-walk-2',
      name: 'Arthur Pendelton',
      role: 'City Clerk',
      location: 'High-Level Walkway',
      thought: 'Taking the high walkway so I am not late for the Bank.',
      x: 1290,
      y: WALKWAY_Y + 49,
      facing: -1,
      walkPhase: 1.4,
      coatColor: '#3d464d',
      hatStyle: 'tophat',
    },
    {
      id: 'p-walk-3',
      name: 'Eleanor Finch',
      role: 'Sketch Artist',
      location: 'High-Level Walkway',
      thought: 'Drawing the iron lattice girders in my notebook.',
      x: 1050,
      y: WALKWAY_Y + 49,
      facing: 1,
      walkPhase: 2.8,
      coatColor: '#5a7065',
      hatStyle: 'bonnet',
      hatColor: '#3c4d44',
    },
    {
      id: 'p-lift-n',
      name: 'Thomas Briggs',
      role: 'North Lift Attendant',
      location: 'North Tower Lift',
      thought: 'Going up! Mind the brass gate, please.',
      x: NORTH_X - 42,
      y: 720,
      facing: 1,
      walkPhase: 0,
      coatColor: '#2d3f54',
      hatStyle: 'cap',
      hatColor: '#1f2d3d',
    },
    {
      id: 'p-lift-s',
      name: 'Henry Mercer',
      role: 'South Lift Attendant',
      location: 'South Tower Lift',
      thought: 'Hydraulic pressure holding steady at 750 pounds.',
      x: SOUTH_X - 42,
      y: 620,
      facing: -1,
      walkPhase: 0,
      coatColor: '#2d3f54',
      hatStyle: 'cap',
      hatColor: '#1f2d3d',
    },
    {
      id: 'p-eng-n',
      name: 'George Halloway',
      role: 'Chief Hydraulic Engineer',
      location: 'North Bascule Chamber',
      thought: 'Keep the pinion gears oiled—tall schooner approaching!',
      x: NORTH_X - 38,
      y: 942,
      facing: 1,
      walkPhase: 0.7,
      coatColor: '#5d4a3a',
      hatStyle: 'cap',
      hatColor: '#3a2d22',
    },
    {
      id: 'p-eng-s',
      name: 'Walter Bramwell',
      role: 'Valve Operator',
      location: 'South Accumulator Room',
      thought: 'Watching the accumulator gauge and waiting for the bell.',
      x: SOUTH_X + 25,
      y: 742,
      facing: -1,
      walkPhase: 1.9,
      coatColor: '#4c5b4f',
      hatStyle: 'cap',
      hatColor: '#303b32',
    },
    {
      id: 'p-watch-n',
      name: 'Constable Davies',
      role: 'Bridge Watchman',
      location: 'North Pier Gate',
      thought: 'Halt! Let the tall ship pass safely through.',
      x: NORTH_X + 115,
      y: ROAD_Y - 2,
      facing: 1,
      walkPhase: 0,
      coatColor: '#253242',
      hatStyle: 'tophat',
      hatColor: '#1b2430',
    },
    {
      id: 'p-watch-s',
      name: 'Samuel Reed',
      role: 'Tower Signalman',
      location: 'South Tower Upper Room',
      thought: 'Signaling the river tug with the red semaphore flag.',
      x: SOUTH_X + 35,
      y: 446,
      facing: -1,
      walkPhase: 0.5,
      coatColor: '#7a4534',
      hatStyle: 'cap',
      hatColor: '#4d291d',
    },
    {
      id: 'p-road-1',
      name: 'Oliver Vance',
      role: 'Newspaper Boy',
      location: 'North Side Span',
      thought: 'Extra! Extra! Read all about the new Tower Bridge!',
      x: 340,
      y: ROAD_Y - 2,
      facing: 1,
      walkPhase: 0.3,
      coatColor: '#8d6e4c',
      hatStyle: 'cap',
      hatColor: '#543f29',
    },
    {
      id: 'p-road-2',
      name: 'Beatrice Holloway',
      role: 'Botanist',
      location: 'South Side Span',
      thought: 'Hoping the bridge lowers before my tea gets cold.',
      x: 1850,
      y: ROAD_Y - 2,
      facing: -1,
      walkPhase: 2.1,
      coatColor: '#4e6c73',
      hatStyle: 'bonnet',
      hatColor: '#2f454a',
    },
  ];
}

function drawVehicle(ctx: CanvasRenderingContext2D, v: Vehicle, y: number, elapsed: number) {
  ctx.save();
  ctx.translate(v.x, y);
  if (v.dir === -1) ctx.scale(-1, 1);

  if (v.type === 'omnibus') {
    // Classic yellow Victorian double-decker horse omnibus (like the screenshot!)
    ctx.fillStyle = v.color;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.fillRect(-26, -34, 48, 24);
    ctx.strokeRect(-26, -34, 48, 24);
    // Upper deck railing
    ctx.fillStyle = '#c89b3c';
    ctx.fillRect(-24, -40, 44, 6);
    ctx.strokeRect(-24, -40, 44, 6);
    // Windows
    ctx.fillStyle = '#f5ecd8';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(-21 + i * 10.5, -30, 7.5, 9);
      ctx.strokeRect(-21 + i * 10.5, -30, 7.5, 9);
    }
    // Wheels
    const wheelAngle = elapsed * 4 * (v.speed > 1 ? 1 : 0);
    [-16, 12].forEach((wx) => {
      ctx.fillStyle = '#5c4632';
      ctx.beginPath();
      ctx.arc(wx, -7, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(wx + Math.cos(wheelAngle) * 6, -7 + Math.sin(wheelAngle) * 6);
      ctx.lineTo(wx - Math.cos(wheelAngle) * 6, -7 - Math.sin(wheelAngle) * 6);
      ctx.stroke();
    });
    // Horse
    ctx.fillStyle = '#6c513a';
    ctx.fillRect(28, -20, 15, 9);
    ctx.fillRect(40, -26, 6, 8);
    ctx.strokeRect(28, -20, 15, 9);
    ctx.beginPath();
    ctx.moveTo(30, -11);
    ctx.lineTo(30, 0);
    ctx.moveTo(41, -11);
    ctx.lineTo(41, 0);
    ctx.stroke();
  } else {
    // Black hansom cab / carriage
    ctx.fillStyle = v.color;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.fillRect(-16, -24, 28, 15);
    ctx.strokeRect(-16, -24, 28, 15);
    ctx.fillStyle = '#f5ecd8';
    ctx.fillRect(-10, -21, 10, 7);
    ctx.strokeRect(-10, -21, 10, 7);
    ctx.fillStyle = '#473628';
    ctx.beginPath();
    ctx.arc(-8, -6, 6, 0, Math.PI * 2);
    ctx.arc(7, -6, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Horse
    ctx.fillStyle = '#544030';
    ctx.fillRect(16, -18, 13, 8);
    ctx.fillRect(26, -23, 5, 7);
  }

  ctx.restore();
}

function drawShip(ctx: CanvasRenderingContext2D, ship: Ship, elapsed: number) {
  ctx.save();
  const bob = Math.sin(elapsed * 2.2 + ship.x * 0.01) * 2.2;
  ctx.translate(ship.x, ship.y + bob);
  if (ship.dir === -1) ctx.scale(-1, 1);

  if (ship.tall) {
    // Tall Victorian Steam-Schooner
    ctx.fillStyle = '#4f3d30';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-88, -12);
    ctx.lineTo(95, -14);
    ctx.lineTo(78, 12);
    ctx.lineTo(-74, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Red waterline stripe
    ctx.fillStyle = '#993d32';
    ctx.fillRect(-75, 4, 154, 6);

    // Deckhouse
    ctx.fillStyle = '#e7dcc5';
    ctx.fillRect(-26, -32, 54, 20);
    ctx.strokeRect(-26, -32, 54, 20);

    // Funnel
    ctx.fillStyle = '#2d2621';
    ctx.fillRect(-6, -68, 14, 38);
    ctx.strokeRect(-6, -68, 14, 38);
    ctx.fillStyle = '#b94834';
    ctx.fillRect(-6, -60, 14, 9);

    // Tall Masts (tall enough to require bridge opening!)
    ctx.strokeStyle = '#5d4734';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-45, -12);
    ctx.lineTo(-45, -188);
    ctx.moveTo(42, -12);
    ctx.lineTo(42, -172);
    ctx.stroke();

    // Rigging & furled yards
    ctx.strokeStyle = INK_SOFT;
    ctx.lineWidth = 1.1;
    [-45, 42].forEach((mx) => {
      ctx.beginPath();
      ctx.moveTo(mx - 22, -140);
      ctx.lineTo(mx + 22, -140);
      ctx.moveTo(mx - 28, -95);
      ctx.lineTo(mx + 28, -95);
      ctx.stroke();
    });

    // Billowing staysails
    ctx.fillStyle = 'rgba(248, 241, 224, 0.9)';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(44, -162);
    ctx.quadraticCurveTo(96, -110, 92, -16);
    ctx.lineTo(44, -36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-43, -176);
    ctx.quadraticCurveTo(8, -124, 28, -56);
    ctx.lineTo(-43, -64);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // Low Thames sailing barge (fits easily underneath!)
    ctx.fillStyle = '#6c543e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-36, -6);
    ctx.lineTo(40, -6);
    ctx.lineTo(32, 7);
    ctx.lineTo(-28, 7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Ochre Thames spritsail
    ctx.fillStyle = '#a8653c';
    ctx.beginPath();
    ctx.moveTo(-4, -6);
    ctx.lineTo(-4, -64);
    ctx.lineTo(24, -44);
    ctx.lineTo(18, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

function drawTower(
  ctx: CanvasRenderingContext2D,
  cx: number,
  side: 'north' | 'south',
  state: TowerBridgeState,
  elapsed: number
) {
  const left = cx - TOWER_W / 2;
  const right = cx + TOWER_W / 2;

  // === SUBTERRANEAN GRANITE PIER & WATERPROOF BASCULE CHAMBER ===
  const pierLeft = left - 26;
  const pierW = TOWER_W + 52;
  drawMasonryRect(ctx, pierLeft, ROAD_Y + 4, pierW, 290, '#b5a894', 18, 34);

  // Foundation footings into riverbed
  drawMasonryRect(ctx, pierLeft - 14, 1125, pierW + 28, 52, '#998d7b', 16, 30);

  // Cutaway Bascule Chamber inside pier
  const chamberX = left + 10;
  const chamberY = ROAD_Y + 26;
  const chamberW = TOWER_W - 20;
  const chamberH = 198;
  drawCutawayChamber(ctx, chamberX, chamberY, chamberW, chamberH, '#5b4b3e', '#3e332a');

  // Brick arch ceiling inside bascule chamber
  ctx.fillStyle = '#7c624d';
  ctx.fillRect(chamberX, chamberY, chamberW, 14);
  ctx.strokeStyle = INK;
  ctx.strokeRect(chamberX, chamberY, chamberW, 14);

  // Rotating Pinion Gears & Hydraulic Drive Engine inside chamber
  const pivotX = side === 'north' ? right + 4 : left - 4;
  const pivotY = ROAD_Y + 12;

  const gearX = side === 'north' ? chamberX + 52 : chamberX + chamberW - 52;
  const gearY = chamberY + 72;
  const dirMul = side === 'north' ? 1 : -1;
  drawGear(ctx, gearX, gearY, 24, 12, state.gearAngle * dirMul, '#9b8366');
  drawGear(ctx, gearX + dirMul * 36, gearY + 22, 16, 10, -state.gearAngle * 1.4 * dirMul, '#7a6955');

  // Steam / Hydraulic pipes in chamber
  ctx.strokeStyle = '#b48a53';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(gearX - dirMul * 30, chamberY + 16);
  ctx.lineTo(gearX - dirMul * 30, gearY);
  ctx.lineTo(gearX, gearY);
  ctx.stroke();

  // Giant Counterweight Quadrant swinging down into pit as bridge opens!
  ctx.save();
  ctx.translate(pivotX, pivotY);
  // As bridgeOpen goes 0 -> 1, North leaf rotates CCW (-angle), so counterweight inside tower swings DOWN!
  const angle = state.bridgeOpen * 1.15;
  ctx.rotate(side === 'north' ? -angle : angle);

  const cwDir = side === 'north' ? -1 : 1;
  ctx.fillStyle = '#5c4e43';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(cwDir * 112, -16);
  ctx.arc(0, 0, 114, side === 'north' ? Math.PI + 0.14 : -0.14, side === 'north' ? Math.PI - 0.52 : 0.52, side === 'north');
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Heavy lead counterweight blocks riveted on the tail
  ctx.fillStyle = '#3d352e';
  ctx.fillRect(cwDir > 0 ? 74 : -106, -12, 32, 42);
  ctx.strokeRect(cwDir > 0 ? 74 : -106, -12, 32, 42);

  // Toothed rack arc
  ctx.strokeStyle = '#c59c5b';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, 82, side === 'north' ? Math.PI - 0.45 : -0.1, side === 'north' ? Math.PI + 0.1 : 0.45);
  ctx.stroke();
  ctx.restore();

  // Pivot axle pin
  ctx.fillStyle = '#d3b277';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(pivotX, pivotY, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // === MAIN TOWER STONE SHELL ===
  drawMasonryRect(ctx, left, 345, TOWER_W, ROAD_Y - 345, '#d5c7ad', 16, 28);

  // Corner Gothic stone buttresses / turrets
  drawMasonryRect(ctx, left - 12, 330, 22, ROAD_Y - 330, '#cbbba0', 14, 18);
  drawMasonryRect(ctx, right - 10, 330, 22, ROAD_Y - 330, '#cbbba0', 14, 18);

  // === CUTAWAY INTERIOR FLOORS ===
  const innerX = left + 16;
  const innerW = TOWER_W - 32;

  // Floor 1: Upper Walkway Hall (y: 410..530)
  drawCutawayChamber(ctx, innerX, 410, innerW, 118, '#eee4ce', '#9d8263');
  // Floor 2: Mid Observation / Winding Level (y: 534..648)
  drawCutawayChamber(ctx, innerX, 534, innerW, 114, '#e9dec7', '#9d8263');
  // Floor 3: Hydraulic Accumulator & Valve Room (y: 652..758)
  drawCutawayChamber(ctx, innerX, 652, innerW, 106, '#e3d6bc', '#8f765a');
  // Floor 4: Roadway Portal Archway (y: 762..855)
  drawCutawayChamber(ctx, innerX, 762, innerW, 93, '#d7cbb4', '#7a6c5d');

  // === VERTICAL HYDRAULIC LIFT SHAFT (Left side of tower) ===
  const shaftX = innerX + 12;
  const shaftW = 46;
  ctx.fillStyle = 'rgba(51, 40, 31, 0.14)';
  ctx.fillRect(shaftX, 412, shaftW, 438);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.strokeRect(shaftX, 412, shaftW, 438);

  // Top winding sheave pulley
  const liftProgress = side === 'north' ? state.liftNorthY : state.liftSouthY;
  drawGear(ctx, shaftX + shaftW / 2, 428, 12, 8, liftProgress * Math.PI * 5, '#8c7252');

  // Lift cage Y
  const liftY = 804 - liftProgress * 318;
  // Cable
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(shaftX + shaftW / 2, 428);
  ctx.lineTo(shaftX + shaftW / 2, liftY);
  ctx.stroke();

  // Ornate Victorian Lift Cage
  ctx.fillStyle = '#8b5e3c';
  ctx.fillRect(shaftX + 5, liftY, shaftW - 10, 42);
  ctx.strokeRect(shaftX + 5, liftY, shaftW - 10, 42);
  ctx.fillStyle = state.nightMode ? '#f7d58b' : '#f7f0dd';
  ctx.fillRect(shaftX + 10, liftY + 6, shaftW - 20, 24);
  ctx.strokeRect(shaftX + 10, liftY + 6, shaftW - 20, 24);

  // === SPIRAL STAIRCASE (Middle column) ===
  const stairX = innerX + 68;
  const stairW = 44;
  ctx.fillStyle = 'rgba(72, 58, 44, 0.08)';
  ctx.fillRect(stairX, 414, stairW, 344);
  // Central pole
  ctx.strokeStyle = '#5e4b3a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(stairX + stairW / 2, 414);
  ctx.lineTo(stairX + stairW / 2, 758);
  ctx.stroke();
  // Diagonal stair flights
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  for (let sy = 428; sy < 746; sy += 24) {
    ctx.beginPath();
    ctx.moveTo(stairX + 4, sy);
    ctx.lineTo(stairX + stairW - 4, sy + 12);
    ctx.stroke();
  }

  // === HYDRAULIC ACCUMULATOR CYLINDER (Right side of Floor 3) ===
  const accX = innerX + 126;
  const accBaseY = 752;
  const accLift = state.accumulatorLevel * 38;
  // Cylinder base
  ctx.fillStyle = '#5c6b6d';
  ctx.fillRect(accX, accBaseY - 46, 36, 46);
  ctx.strokeRect(accX, accBaseY - 46, 36, 46);
  // Weighted sliding ram
  ctx.fillStyle = '#99533f';
  ctx.fillRect(accX + 4, accBaseY - 64 - accLift, 28, 34);
  ctx.strokeRect(accX + 4, accBaseY - 64 - accLift, 28, 34);
  // Brass pressure gauge
  ctx.fillStyle = '#f5ecd7';
  ctx.beginPath();
  ctx.arc(accX + 18, accBaseY - 22, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // === GOTHIC PEAKS & SLATE ROOF ===
  // Main mansard roof
  ctx.fillStyle = '#7e8987';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(left - 8, 345);
  ctx.lineTo(left + 32, 260);
  ctx.lineTo(right - 32, 260);
  ctx.lineTo(right + 8, 345);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Roof ridge cresting
  ctx.fillStyle = '#c4a46b';
  ctx.fillRect(left + 30, 255, right - left - 60, 6);
  ctx.strokeRect(left + 30, 255, right - left - 60, 6);

  // Corner spirelets
  [left - 2, right + 2].forEach((sx) => {
    ctx.fillStyle = '#6f7c7a';
    ctx.beginPath();
    ctx.moveTo(sx - 14, 330);
    ctx.lineTo(sx, 274);
    ctx.lineTo(sx + 14, 330);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  // Upper Gothic arched windows on roof gable
  [cx - 32, cx + 32].forEach((wx) => {
    ctx.fillStyle = state.nightMode ? '#f4cd78' : '#f2ead9';
    ctx.beginPath();
    ctx.moveTo(wx - 10, 396);
    ctx.lineTo(wx - 10, 370);
    ctx.arc(wx, 370, 10, Math.PI, 0);
    ctx.lineTo(wx + 10, 396);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  // Union Jack flag on top of tower
  drawFlag(ctx, cx, 218, 34, 20, elapsed, 'union');

  // Roadway warning barrier gate
  const gateX = side === 'north' ? right + 14 : left - 14;
  const gateAngle = state.bridgeOpen > 0.02 ? 0 : -Math.PI / 2.2;
  ctx.save();
  ctx.translate(gateX, ROAD_Y - 12);
  ctx.rotate(side === 'north' ? gateAngle : -gateAngle);
  ctx.strokeStyle = '#a8362c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(side === 'north' ? -36 : 36, 0);
  ctx.stroke();
  ctx.restore();
}

function drawSuspensionSideSpan(
  ctx: CanvasRenderingContext2D,
  startX: number,
  endX: number,
  towerAttachX: number,
  isLeft: boolean
) {
  // Sweeping catenary suspension chain
  const topY = 478;
  const lowY = ROAD_Y - 22;
  ctx.save();

  // Upper and lower chain eyebars (double riveted look)
  [0, 14].forEach((dy) => {
    ctx.strokeStyle = '#5c4e41';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(towerAttachX, topY + dy);
    const ctrlX = isLeft ? (startX + towerAttachX) * 0.56 : (endX + towerAttachX) * 0.44;
    const ctrlY = lowY - 28 + dy;
    ctx.quadraticCurveTo(ctrlX, ctrlY, isLeft ? startX : endX, lowY + dy);
    ctx.stroke();
  });

  // Vertical suspender rods from chain down to road deck
  const steps = 16;
  ctx.strokeStyle = INK_SOFT;
  ctx.lineWidth = 1.4;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const x0 = towerAttachX;
    const x2 = isLeft ? startX : endX;
    const cx = isLeft ? (startX + towerAttachX) * 0.56 : (endX + towerAttachX) * 0.44;
    const y0 = topY + 12;
    const cy = lowY - 16;
    const y2 = lowY + 12;

    const px = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * x2;
    const py = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * y2;

    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px, ROAD_Y);
    ctx.stroke();
  }

  // Road deck girder
  const rx = Math.min(startX, endX);
  const rw = Math.abs(endX - startX);
  ctx.fillStyle = '#736556';
  ctx.fillRect(rx, ROAD_Y, rw, 16);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(rx, ROAD_Y, rw, 16);

  // Decorative iron parapet railing
  ctx.strokeStyle = '#4e4135';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(rx, ROAD_Y - 8);
  ctx.lineTo(rx + rw, ROAD_Y - 8);
  ctx.stroke();
  for (let bx = rx; bx < rx + rw; bx += 14) {
    ctx.beginPath();
    ctx.moveTo(bx, ROAD_Y - 8);
    ctx.lineTo(bx, ROAD_Y);
    ctx.stroke();
  }

  ctx.restore();
}

export const towerBridgeScene: SceneDefinition = {
  id: 'tower-bridge',
  title: 'Tower Bridge',
  shortTitle: 'TOWER BRIDGE',
  continent: 'europe',
  country: 'United Kingdom',
  categories: ['Hydraulics', 'Architecture'],
  sortOrder: 1,
  emblemSvg: `<svg viewBox="0 0 180 90" width="100%" height="90" style="display:block"><rect x="0" y="72" width="180" height="18" fill="#a8bab4"/><line x1="0" y1="72" x2="180" y2="72" stroke="#33281f" stroke-width="1.2"/><path d="M0 64 Q22 58 46 34" fill="none" stroke="#5c4e41" stroke-width="2.2"/><path d="M180 64 Q158 58 134 34" fill="none" stroke="#5c4e41" stroke-width="2.2"/><rect x="58" y="34" width="64" height="8" fill="#d8cbb2" stroke="#33281f" stroke-width="1.2"/><line x1="60" y1="65" x2="84" y2="47" stroke="#6f5b48" stroke-width="3.5"/><line x1="120" y1="65" x2="96" y2="47" stroke="#6f5b48" stroke-width="3.5"/><rect x="44" y="24" width="18" height="58" fill="#d5c7ad" stroke="#33281f" stroke-width="1.4"/><polygon points="42,24 53,10 64,24" fill="#7c8785" stroke="#33281f" stroke-width="1.3"/><rect x="118" y="24" width="18" height="58" fill="#d5c7ad" stroke="#33281f" stroke-width="1.4"/><polygon points="116,24 127,10 138,24" fill="#7c8785" stroke="#33281f" stroke-width="1.3"/></svg>`,
  era: 'Victorian Era · 1894',
  location: 'River Thames, London',
  tagline: 'Steam-hydraulic bascules, high-level walkways, and hidden counterweight pits.',
  palette: ['#d8d9ce', '#c9b89b', '#6d8a87'],
  worldWidth: 2200,
  worldHeight: 1250,
  defaultFocus: { x: 1100, y: 660, zoom: 0.72 },
  callouts: CALLOUTS,
  actions: [
    {
      id: 'toggle-bridge',
      label: 'Raise / Lower Bascules',
      description: 'Engage the hydraulic pinions to swing open both 1,100-ton bridge leaves.',
      icon: 'bridge',
      isActive: (s) => Boolean((s as unknown as TowerBridgeState).manualOpen),
    },
    {
      id: 'dispatch-ship',
      label: 'Send Tall Steam-Schooner',
      description: 'Dispatch a masted vessel down the Thames to trigger a full opening sequence.',
      icon: 'ship',
    },
    {
      id: 'toggle-rush',
      label: 'Victorian Rush Hour',
      description: 'Increase horse-drawn omnibuses and pedestrian traffic across the bridge.',
      icon: 'traffic',
      isActive: (s) => Boolean((s as unknown as TowerBridgeState).rushHour),
    },
    {
      id: 'toggle-night',
      label: 'Dusk Gaslights',
      description: 'Switch to atmospheric London twilight with glowing gas lamps.',
      icon: 'lamp',
      isActive: (s) => Boolean((s as unknown as TowerBridgeState).nightMode),
    },
  ],
  createState: () => {
    const state: TowerBridgeState = {
      bridgeOpen: 0,
      manualOpen: false,
      autoShipCycle: true,
      nightMode: false,
      rushHour: false,
      liftNorthY: 0.2,
      liftSouthY: 0.75,
      gearAngle: 0,
      accumulatorLevel: 0.85,
      bellPulse: 0,
      vehicles: [
        { id: 'v1', x: 380, dir: 1, speed: 58, type: 'omnibus', color: '#d8b24c' },
        { id: 'v2', x: 1120, dir: -1, speed: 66, type: 'carriage', color: '#3b322b' },
        { id: 'v3', x: 1760, dir: -1, speed: 52, type: 'omnibus', color: '#a84737' },
        { id: 'v4', x: 120, dir: 1, speed: 62, type: 'carriage', color: '#34414a' },
      ],
      ships: [
        { id: 's-tall', x: 160, y: WATER_Y + 26, dir: 1, speed: 42, tall: true, name: 'SS Thames Monarch' },
        { id: 's-barge-1', x: 1450, y: WATER_Y + 42, dir: -1, speed: 24, tall: false, name: 'Coal Barge' },
        { id: 's-barge-2', x: 860, y: WATER_Y + 54, dir: 1, speed: 19, tall: false, name: 'Spritsail Barge' },
      ],
      smoke: [],
      people: createInitialPeople(),
    };
    return state as unknown as Record<string, unknown>;
  },
  triggerAction: (raw, actionId) => {
    const state = raw as unknown as TowerBridgeState;
    if (actionId === 'toggle-bridge') {
      state.manualOpen = !state.manualOpen;
      state.bellPulse = 1;
      soundEngine.playBell();
    } else if (actionId === 'dispatch-ship') {
      const tall = state.ships.find((s) => s.tall);
      if (tall) {
        tall.x = 240;
        tall.dir = 1;
      }
      soundEngine.playSteam();
    } else if (actionId === 'toggle-rush') {
      state.rushHour = !state.rushHour;
      soundEngine.playClick();
    } else if (actionId === 'toggle-night') {
      state.nightMode = !state.nightMode;
      soundEngine.playClick();
    }
  },
  getPeople: (raw) => (raw as unknown as TowerBridgeState).people,
  update: (raw, dt, elapsed) => {
    const state = raw as unknown as TowerBridgeState;

    // 1. Update ships
    let shipNeedsBridge = false;
    for (const ship of state.ships) {
      // Slow tall ship slightly if bridge isn't open yet and it's right before the span
      let moveSpeed = ship.speed;
      if (ship.tall) {
        const distToCenter = Math.abs(ship.x - 1100);
        if (distToCenter < 460) {
          shipNeedsBridge = true;
        }
        if (distToCenter < 290 && distToCenter > 180 && state.bridgeOpen < 0.72) {
          moveSpeed *= 0.2;
        }
        // Emit funnel smoke puffs
        if (Math.random() < dt * 7) {
          state.smoke.push({
            x: ship.x,
            y: ship.y - 68,
            vx: -ship.dir * 12 + (Math.random() - 0.5) * 8,
            vy: -20 - Math.random() * 14,
            r: 5 + Math.random() * 5,
            life: 0,
            maxLife: 2.2 + Math.random(),
          });
        }
      }
      ship.x += ship.dir * moveSpeed * dt;
      if (ship.x > 2350) ship.x = -160;
      if (ship.x < -170) ship.x = 2340;
    }

    // 2. Smoothly open / close bascules
    const shouldOpen = state.manualOpen || shipNeedsBridge;
    const targetOpen = shouldOpen ? 1 : 0;
    const prevOpen = state.bridgeOpen;
    const rate = 0.42;
    if (Math.abs(targetOpen - state.bridgeOpen) > 0.002) {
      const dir = Math.sign(targetOpen - state.bridgeOpen);
      state.bridgeOpen = Math.max(0, Math.min(1, state.bridgeOpen + dir * rate * dt));
      state.gearAngle += dir * 3.8 * dt;
      // Hydraulic accumulator drops slightly while working, refills when idle
      state.accumulatorLevel = Math.max(0.25, state.accumulatorLevel - 0.3 * dt);
    } else {
      state.accumulatorLevel = Math.min(0.92, state.accumulatorLevel + 0.14 * dt);
    }
    if (prevOpen < 0.02 && state.bridgeOpen >= 0.02) {
      state.bellPulse = 1;
    }
    state.bellPulse = Math.max(0, state.bellPulse - dt * 0.8);

    // 3. Hydraulic passenger lifts oscillating smoothly
    state.liftNorthY = (Math.sin(elapsed * 0.55) + 1) * 0.5;
    state.liftSouthY = (Math.sin(elapsed * 0.48 + Math.PI * 0.9) + 1) * 0.5;

    // 4. Update Victorian road traffic
    const bridgeBlocked = state.bridgeOpen > 0.02 || shouldOpen;
    const speedMult = state.rushHour ? 1.55 : 1;
    for (const v of state.vehicles) {
      let canMove = true;
      // Stop cleanly before barrier gates if bridge is open or opening
      if (bridgeBlocked) {
        if (v.dir === 1 && v.x > NORTH_X + 20 && v.x < NORTH_X + 100) canMove = false;
        if (v.dir === -1 && v.x < SOUTH_X - 20 && v.x > SOUTH_X - 100) canMove = false;
      }
      if (canMove) {
        v.x += v.dir * v.speed * speedMult * dt;
      }
      if (v.x > 2280) v.x = -80;
      if (v.x < -90) v.x = 2270;
    }

    // 5. Update smoke particles
    for (let i = state.smoke.length - 1; i >= 0; i--) {
      const p = state.smoke[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += dt * 7;
      if (p.life >= p.maxLife) state.smoke.splice(i, 1);
    }

    // 6. Update named animated people
    for (const p of state.people) {
      if (p.id.startsWith('p-walk-')) {
        const speed = p.id === 'p-walk-1' ? 22 : p.id === 'p-walk-2' ? 28 : 16;
        p.x += p.facing * speed * dt;
        p.walkPhase += dt * 6;
        if (p.x > SOUTH_X - 95) p.facing = -1;
        if (p.x < NORTH_X + 95) p.facing = 1;
      } else if (p.id === 'p-lift-n') {
        p.y = 804 - state.liftNorthY * 318 + 34;
        p.thought =
          state.liftNorthY > 0.5
            ? 'Approaching the High-Level Walkway—mind the step!'
            : 'Descending smoothly to the Thames roadway.';
      } else if (p.id === 'p-lift-s') {
        p.y = 804 - state.liftSouthY * 318 + 34;
      } else if (p.id === 'p-eng-n') {
        p.x = NORTH_X - 42 + Math.sin(elapsed * 0.9) * 26;
        p.facing = Math.cos(elapsed * 0.9) >= 0 ? 1 : -1;
        p.walkPhase += dt * 4.5;
        p.thought =
          state.bridgeOpen > 0.1
            ? 'Counterweights swinging clear into the pit! Steady pressure!'
            : 'Inspecting the brass pinion teeth before the next vessel.';
      } else if (p.id === 'p-eng-s') {
        p.x = SOUTH_X + 24 + Math.sin(elapsed * 0.7 + 1) * 18;
        p.facing = Math.cos(elapsed * 0.7 + 1) >= 0 ? 1 : -1;
        p.walkPhase += dt * 4;
      } else if (p.id === 'p-road-1') {
        p.x += p.facing * 24 * dt;
        p.walkPhase += dt * 6;
        if (p.x > NORTH_X - 110) p.facing = -1;
        if (p.x < 160) p.facing = 1;
      } else if (p.id === 'p-road-2') {
        p.x += p.facing * 20 * dt;
        p.walkPhase += dt * 5.5;
        if (p.x > 2060) p.facing = -1;
        if (p.x < SOUTH_X + 120) p.facing = 1;
      }
    }
  },
  draw: (ctx, raw, elapsed, options) => {
    const state = raw as unknown as TowerBridgeState;
    const W = 2200;
    const H = 1250;

    // 1. Parchment Sky
    if (state.nightMode) {
      drawPaperSky(ctx, W, H, '#3a4654', '#56626b', '#7b786c');
    } else {
      drawPaperSky(ctx, W, H, '#d7d8cd', '#e8e2d2', '#f2ead9');
    }

    // Soft drifting watercolor clouds
    drawCloud(ctx, ((260 + elapsed * 7) % 2400) - 150, 210, 1.4, state.nightMode ? 0.14 : 0.48);
    drawCloud(ctx, ((940 + elapsed * 5) % 2400) - 150, 175, 1.8, state.nightMode ? 0.12 : 0.42);
    drawCloud(ctx, ((1680 + elapsed * 6) % 2400) - 150, 230, 1.5, state.nightMode ? 0.14 : 0.45);

    // 2. Distant misty London skyline along the horizon
    ctx.save();
    ctx.fillStyle = state.nightMode ? 'rgba(42, 49, 58, 0.45)' : 'rgba(155, 146, 130, 0.25)';
    const buildings = [
      [80, 880, 90, 75],
      [190, 860, 70, 95],
      [300, 890, 110, 65],
      [880, 895, 85, 60],
      [1010, 875, 65, 80],
      [1180, 885, 120, 70],
      [1820, 870, 95, 85],
      [1960, 850, 80, 105],
    ];
    for (const [bx, by, bw, bh] of buildings) {
      ctx.fillRect(bx, by, bw, bh);
    }
    // Faint St. Paul's dome in distance
    ctx.beginPath();
    ctx.arc(1100, 880, 26, Math.PI, 0);
    ctx.fill();
    ctx.restore();

    // 3. River Thames & Riverbed Cross-Section
    drawWaterBand(
      ctx,
      0,
      WATER_Y,
      W,
      195,
      elapsed,
      state.nightMode ? '#4a5c63' : '#b7c4be',
      state.nightMode ? '#314046' : '#859c97'
    );

    // Riverbed sandy strata cutaway
    ctx.fillStyle = '#c8b897';
    ctx.fillRect(0, 1140, W, 110);
    ctx.fillStyle = '#b4a17e';
    ctx.fillRect(0, 1175, W, 75);
    ctx.strokeStyle = INK_SOFT;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, 1140);
    ctx.lineTo(W, 1140);
    ctx.stroke();

    // 4. Ships on the Thames (drawn behind towers/bascules when passing through!)
    for (const ship of state.ships) {
      drawShip(ctx, ship, elapsed);
    }

    // Smoke puffs from steam-schooner
    for (const p of state.smoke) {
      const alpha = (1 - p.life / p.maxLife) * 0.45;
      ctx.fillStyle = `rgba(244, 239, 228, ${alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Side Suspension Spans
    drawSuspensionSideSpan(ctx, 0, NORTH_X - TOWER_W / 2, NORTH_X - TOWER_W / 2, true);
    drawSuspensionSideSpan(ctx, SOUTH_X + TOWER_W / 2, W, SOUTH_X + TOWER_W / 2, false);

    // 6. High-Level Walkways (connecting North & South Towers!)
    const walkStart = NORTH_X + TOWER_W / 2 - 4;
    const walkW = SOUTH_X - TOWER_W / 2 - walkStart + 4;
    // Walkway floor & glass gallery back
    ctx.fillStyle = 'rgba(237, 229, 211, 0.72)';
    ctx.fillRect(walkStart, WALKWAY_Y + 6, walkW, 48);
    ctx.fillStyle = '#73614e';
    ctx.fillRect(walkStart, WALKWAY_Y + 50, walkW, 8);
    drawLatticeGirder(ctx, walkStart, WALKWAY_Y, walkW, 56, 18, '#5f5042');

    // 7. THE OPENING BASCULE LEAVES
    const leafLen = (SOUTH_X - NORTH_X - TOWER_W) / 2 - 2;
    const openAngle = state.bridgeOpen * 1.15;

    // North (Left) Bascule Leaf
    ctx.save();
    ctx.translate(NORTH_X + TOWER_W / 2 + 4, ROAD_Y + 12);
    ctx.rotate(-openAngle);
    ctx.fillStyle = '#786552';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(leafLen, -12);
    ctx.lineTo(leafLen, 2);
    ctx.quadraticCurveTo(leafLen * 0.45, 4, 0, 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Parapet rail on leaf
    ctx.strokeStyle = '#4e4135';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(leafLen, -20);
    ctx.stroke();
    ctx.restore();

    // South (Right) Bascule Leaf
    ctx.save();
    ctx.translate(SOUTH_X - TOWER_W / 2 - 4, ROAD_Y + 12);
    ctx.rotate(openAngle);
    ctx.fillStyle = '#786552';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(-leafLen, -12);
    ctx.lineTo(-leafLen, 2);
    ctx.quadraticCurveTo(-leafLen * 0.45, 4, 0, 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#4e4135';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(-leafLen, -20);
    ctx.stroke();
    ctx.restore();

    // 8. Victorian Vehicles (only draw over the center span when bridge is closed)
    for (const v of state.vehicles) {
      const onCenterSpan = v.x > NORTH_X + TOWER_W / 2 && v.x < SOUTH_X - TOWER_W / 2;
      if (onCenterSpan && state.bridgeOpen > 0.08) continue;
      drawVehicle(ctx, v, ROAD_Y, elapsed);
    }

    // 9. North & South Cutaway Towers
    drawTower(ctx, NORTH_X, 'north', state, elapsed);
    drawTower(ctx, SOUTH_X, 'south', state, elapsed);

    // Night gaslamp glow
    if (state.nightMode) {
      ctx.save();
      const lamps = [
        [NORTH_X, 490],
        [SOUTH_X, 490],
        [NORTH_X, 820],
        [SOUTH_X, 820],
        [1100, 498],
        [340, 840],
        [1860, 840],
      ];
      for (const [lx, ly] of lamps) {
        const g = ctx.createRadialGradient(lx, ly, 4, lx, ly, 65);
        g.addColorStop(0, 'rgba(255, 219, 130, 0.45)');
        g.addColorStop(1, 'rgba(255, 219, 130, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(lx, ly, 65, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 10. Animated People
    for (const p of state.people) {
      drawPerson(ctx, p, options.followedPersonId === p.id, options.hoveredPersonId === p.id);
    }

    // 11. World-space Illustrated Typography Labels (matching screenshot!)
    if (options.showLabels) {
      drawWorldLabel(ctx, 'NORTH TOWER', NORTH_X, 244, 15);
      drawWorldLabel(ctx, 'SOUTH TOWER', SOUTH_X, 244, 15);
      drawWorldLabel(ctx, 'HIGH-LEVEL WALKWAYS', 1100, 446, 15);
      drawWorldLabel(ctx, 'THE OPENING SPAN', 1100, 704, 15);
      drawWorldLabel(ctx, 'SIDE SPAN', 240, 616, 14);
      drawWorldLabel(ctx, 'BASCULE CHAMBERS', NORTH_X, 1112, 12);
      drawWorldLabel(ctx, 'BASCULE CHAMBERS', SOUTH_X, 1112, 12);

      // Numbered circular callout badges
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

export default towerBridgeScene;
