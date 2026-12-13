import {
  INK,
  INK_SOFT,
  drawCalloutBadge,
  drawCloud,
  drawCutawayChamber,
  drawFlag,
  drawGear,
  drawMasonryRect,
  drawPaperSky,
  drawPerson,
  drawWaterBand,
  drawWorldLabel,
} from '../engine/drawUtils';
import { soundEngine } from '../engine/sound';
import { Callout, Person, SceneDefinition } from '../engine/types';

type LockPhase =
  | 'enter-lower'
  | 'close-gate-1'
  | 'fill-lower'
  | 'open-gate-2'
  | 'transit-upper'
  | 'close-gate-2'
  | 'fill-upper'
  | 'open-gate-3'
  | 'exit-lake'
  | 'reset-locks';

interface BubbleParticle {
  x: number;
  y: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
  chamber: 'lower' | 'upper';
}

interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
}

interface PanamaCanalState {
  phase: LockPhase;
  phaseTime: number;
  manualCycleActive: boolean;
  culvertXray: boolean;
  basinsActive: boolean;
  rainActive: boolean;

  // Ship & lock state
  shipX: number;
  shipY: number;
  lowerWaterY: number; // 760 (sea) .. 630 (mid)
  upperWaterY: number; // 630 (mid) .. 500 (lake)
  lakeWaterY: number; // 500 .. 490 during rain recharge
  gate1Open: number; // 0 = closed, 1 = open
  gate2Open: number;
  gate3Open: number;

  // Cylindrical culvert valves (0 = closed, 1 = open)
  valveIntakeOpen: number; // Lake -> Main Culvert / Upper
  valveMidOpen: number; // Upper <-> Lower equalization / feed
  valveDrainOpen: number; // Lower -> Sea drain
  valveBasinOpen: number; // 2016 Water-saving basin diversion

  // 2016 Water-saving basin fill levels (0..1)
  basinLevels: [number, number, number];

  // Electric towing mules (normalized track position along wall: 0..1)
  leadMuleX: number;
  sternMuleX: number;
  cablesAttached: boolean;
  gearAngle: number;

  bubbles: BubbleParticle[];
  rain: RainDrop[];
  people: Person[];
}

// World elevation constants
const SEA_Y = 760;
const MID_Y = 630;
const LAKE_Y = 500;

const LOWER_FLOOR_Y = 820;
const UPPER_FLOOR_Y = 690;

const LOWER_WALL_TOP_Y = 588;
const UPPER_WALL_TOP_Y = 458;

// Chamber X spans
const GATE_1_X = 480;
const LOWER_LEFT = 500;
const LOWER_RIGHT = 980;
const GATE_2_X = 1000;
const UPPER_LEFT = 1020;
const UPPER_RIGHT = 1500;
const GATE_3_X = 1520;

const PHASE_DURATIONS: Record<LockPhase, number> = {
  'enter-lower': 4.2,
  'close-gate-1': 1.8,
  'fill-lower': 5.2,
  'open-gate-2': 1.8,
  'transit-upper': 4.6,
  'close-gate-2': 1.8,
  'fill-upper': 5.2,
  'open-gate-3': 1.8,
  'exit-lake': 4.8,
  'reset-locks': 4.4,
};

const PHASE_ORDER: LockPhase[] = [
  'enter-lower',
  'close-gate-1',
  'fill-lower',
  'open-gate-2',
  'transit-upper',
  'close-gate-2',
  'fill-upper',
  'open-gate-3',
  'exit-lake',
  'reset-locks',
];

function lerp(a: number, b: number, t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return a + (b - a) * c;
}

function easeInOut(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}

/** Returns the Y elevation of the cog-rail track on the concrete lock wall at world X */
function getMuleTrackY(x: number): number {
  if (x <= 935) return LOWER_WALL_TOP_Y;
  if (x >= 1045) return UPPER_WALL_TOP_Y;
  const t = (x - 935) / (1045 - 935);
  return lerp(LOWER_WALL_TOP_Y, UPPER_WALL_TOP_Y, t);
}

/** Returns the inclination angle of the cog-rail track at world X */
function getMuleTrackAngle(x: number): number {
  if (x > 935 && x < 1045) {
    return Math.atan2(UPPER_WALL_TOP_Y - LOWER_WALL_TOP_Y, 1045 - 935);
  }
  return 0;
}

const CALLOUTS: Callout[] = [
  {
    id: 'pc-01',
    number: 1,
    title: 'Zero-Pump Gravity Main Culvert (5.5m)',
    subtitle: '5.5-meter concrete tunnel powered solely by gravity head',
    category: 'Engineering',
    x: 1120,
    y: 845,
    tourZoom: 1.5,
    description:
      'Running lengthwise inside the massive concrete lock walls and floor is a 5.5-meter horseshoe tunnel—large enough to drive a train through. Opening cylindrical valves lets Gatun Lake water plunge downhill by pure gravity, filling a chamber in just 8 minutes without a single pump.',
    funFact: 'Every single ship transit uses roughly 52 million gallons (200 million liters) of freshwater flowing entirely by gravity!',
    engineeringNote:
      'Driven by a 26 m hydrostatic head differential (ΔP ≈ 255 kPa), flow velocity inside the 5.5 m reinforced concrete main culvert exceeds 6 m/s—delivering up to 140 m³/s through cylindrical Stoney control valves.',
  },
  {
    id: 'pc-02',
    number: 2,
    title: 'Lateral Underfloor Diffusion Ports (~100 Vents)',
    subtitle: 'Gentle upward buoyancy from beneath the keel',
    category: 'Secret',
    x: 740,
    y: 816,
    tourZoom: 1.65,
    description:
      'Water never pours over the top like a waterfall—that would slam ships against the concrete walls. Instead, lateral culverts branch beneath the lock floor and feed roughly 100 circular ports, bubbling water upward evenly beneath the hull.',
    funFact: 'Even a 65,000-ton Panamax freighter rises 85 feet without rocking thanks to balanced underfloor diffusion!',
    engineeringNote:
      'Ten lateral transverse culverts (each 2.4 m wide) pierce the lock floor via staggered 1.2 m circular ports, dissipating kinetic jet energy beneath the ship keel to eliminate longitudinal surge forces.',
  },
  {
    id: 'pc-03',
    number: 3,
    title: 'Buoyant Hollow Miter Gates',
    subtitle: 'Watertight V-arch steel leaves with air chambers',
    category: 'Structure',
    x: 1000,
    y: 625,
    tourZoom: 1.55,
    description:
      'Each 2-meter-thick steel gate leaf weighs up to 730 tons, yet closes with a delicate 25-horsepower motor! The lower half contains sealed watertight air tanks that float the gate in water, taking nearly all weight off the hinge pins.',
    funFact: 'The twin leaves meet at an angle pointing upstream so water pressure actually squeezes them tighter shut—just like a stone arch.',
    engineeringNote:
      'Riveted cellular steel leaves (19.8 m wide × 25 m tall, 2.1 m thick) enclose lower buoyancy chambers reducing pintle bearing load by ~80%. Bull-wheel eccentric strut arms swing each leaf 70° into wall recesses.',
  },
  {
    id: 'pc-04',
    number: 4,
    title: 'Electric Cog-Rail "Mule" Locomotives',
    subtitle: 'Precision rack-and-pinion towing on 45° lock inclines',
    category: 'Machinery',
    x: 845,
    y: 562,
    tourZoom: 1.6,
    description:
      'Ships never steer through the locks under their own rudder alone. Powerful electric locomotives—nicknamed "mules"—climb steep 45-degree cog-rail inclines along the concrete walls, holding taut steel cables to keep vessels centered within inches of the masonry.',
    funFact: 'A large Panamax vessel requires up to eight mules—four on each wall—working in unison like a synchronized tug team.',
    engineeringNote:
      'Mitsubishi-built 50-ton electric towing locomotives engage a central toothed rack rail via geared pinions for 1:1 steep incline traction, regulating dual-drum hydraulic tension winches up to 310 kN per cable.',
  },
  {
    id: 'pc-05',
    number: 5,
    title: 'Gatun Lake (+26m Freshwater Supply)',
    subtitle: 'Man-made tropical reservoir feeding both oceans',
    category: 'Engineering',
    x: 1765,
    y: 495,
    tourZoom: 1.35,
    description:
      'To lift ships over the Continental Divide, engineers dammed the Chagres River to create Gatun Lake 26 meters above sea level. Tropical rainfall continually recharges the lake, supplying all gravity water for both Pacific and Atlantic lock stairs.',
    funFact: 'When completed in 1913, Gatun Lake was the largest artificial lake on Earth, covering 425 square kilometers of flooded jungle valley.',
    engineeringNote:
      'Impounded by the 2.3 km Gatun earthen dam and concrete ogee spillway, the 425 km² watershed stores ~5.2 billion m³ of freshwater to sustain ~36 daily gravity lockages.',
  },
  {
    id: 'pc-06',
    number: 6,
    title: 'Neopanamax Water-Saving Basins (2016)',
    subtitle: 'Three-tier side reservoirs recycling 60% of lock water',
    category: 'Engineering',
    x: 1845,
    y: 860,
    tourZoom: 1.45,
    description:
      'Opened in 2016 for giant Neopanamax ships, three stepped concrete basins sit alongside each lock chamber. When lowering a ship, the top 60% of water drains sideways into these holding ponds and is gravity-fed back to refill the next transit!',
    funFact: 'Although the 2016 locks are 60% larger than the 1914 chambers, the water-saving basins let them use 7% LESS freshwater per ship!',
    engineeringNote:
      'Three tiered lateral reservoirs (Upper, Middle, Lower WSB) sequentially capture 3 × 20% gravity strata during chamber dewatering and discharge them in reverse order during refilling, saving ~60% of Gatun Lake draw.',
  },
];

function createInitialPeople(): Person[] {
  return [
    {
      id: 'pc-pilot',
      name: 'Capt. Mateo Herrera',
      role: 'Panama Canal Pilot',
      location: 'Panamax Bridge Wing',
      thought: 'Dead slow ahead—mules have the bow and stern lines taut!',
      x: 240,
      y: SEA_Y - 82,
      facing: 1,
      walkPhase: 0,
      coatColor: '#f3efe6',
      hatStyle: 'cap',
      hatColor: '#1f2d3f',
    },
    {
      id: 'pc-lockmaster',
      name: 'Elena Morales',
      role: 'Chief Lockmaster',
      location: 'Center Wall Control Tower',
      thought: 'Interlocks verified—opening the gravity culvert valves.',
      x: 1002,
      y: 416,
      facing: -1,
      walkPhase: 0.4,
      coatColor: '#36566a',
      hatStyle: 'cap',
      hatColor: '#233847',
    },
    {
      id: 'pc-mule-op',
      name: 'Carlos Mendoza',
      role: 'Mule Locomotive Operator',
      location: 'Lock Wall Cog-Rail Track',
      thought: 'Engaging the toothed rack pinion to climb the 45° incline!',
      x: 640,
      y: LOWER_WALL_TOP_Y - 4,
      facing: 1,
      walkPhase: 0.8,
      coatColor: '#b96c3b',
      hatStyle: 'helmet',
      hatColor: '#d9a441',
    },
    {
      id: 'pc-valve-tech',
      name: 'Roberto Silva',
      role: 'Culvert Valve Technician',
      location: 'Sub-Floor Valve Gallery',
      thought: 'Cylindrical Stoney valve rising smoothly—zero pump vibration.',
      x: 1455,
      y: 785,
      facing: 1,
      walkPhase: 1.2,
      coatColor: '#4c5f58',
      hatStyle: 'cap',
      hatColor: '#323f3a',
      holdingProp: 'wrench',
    },
    {
      id: 'pc-surveyor',
      name: 'Dr. Sofía Vargas',
      role: 'Marine Hydrologist',
      location: 'Upper Lock & Basin Gauge',
      thought: 'Monitoring Gatun Lake +26m head and 60% basin water recovery.',
      x: 1585,
      y: UPPER_WALL_TOP_Y - 2,
      facing: -1,
      walkPhase: 0.5,
      coatColor: '#6d7854',
      hatStyle: 'bonnet',
      hatColor: '#d9ccb2',
      holdingProp: 'scroll',
    },
    {
      id: 'pc-sailor',
      name: 'Javier Cruz',
      role: 'Foredeck Sailor',
      location: 'Cargo Ship Bow Chock',
      thought: 'Securing the steel towing hawser from the lead mule!',
      x: 340,
      y: SEA_Y - 26,
      facing: 1,
      walkPhase: 1.6,
      coatColor: '#374c63',
      hatStyle: 'sailor',
      hatColor: '#f2ede1',
    },
  ];
}

function createInitialRain(): RainDrop[] {
  const drops: RainDrop[] = [];
  for (let i = 0; i < 140; i++) {
    drops.push({
      x: (i * 197) % 2200,
      y: (i * 113) % 850,
      len: 14 + (i % 12),
      speed: 440 + (i % 5) * 45,
    });
  }
  return drops;
}

function drawPalmTree(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, sway: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Curved trunk
  ctx.strokeStyle = '#5e4b39';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(6 + sway * 2, -28, 12 + sway * 4, -58);
  ctx.stroke();

  // Fronds
  const topX = 12 + sway * 4;
  const topY = -58;
  const angles = [-2.6, -1.9, -1.1, -0.35, 0.35, 1.05];
  for (const a of angles) {
    ctx.strokeStyle = '#4e6c4d';
    ctx.fillStyle = 'rgba(92, 124, 83, 0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    const fx = topX + Math.cos(a) * 26;
    const fy = topY + Math.sin(a) * 18 + 6;
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(topX + Math.cos(a) * 14, topY + Math.sin(a) * 8 - 8, fx, fy);
    ctx.quadraticCurveTo(topX + Math.cos(a) * 13, topY + Math.sin(a) * 8 + 4, topX, topY);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawShip(
  ctx: CanvasRenderingContext2D,
  x: number,
  waterY: number,
  elapsed: number,
  cablesAttached: boolean,
  leadMuleX: number,
  sternMuleX: number
) {
  ctx.save();
  const bob = Math.sin(elapsed * 1.9 + x * 0.01) * 1.6;
  const sy = waterY + bob;

  // Hull (Panamax container ship: ~300px long)
  ctx.save();
  ctx.translate(x, sy);

  // Submerged lower red anti-fouling hull
  ctx.fillStyle = '#974437';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-132, 0);
  ctx.lineTo(140, 0);
  ctx.lineTo(126, 30);
  ctx.lineTo(-124, 30);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Upper dark steel hull
  ctx.fillStyle = '#313d48';
  ctx.beginPath();
  ctx.moveTo(-140, -24);
  ctx.lineTo(154, -28);
  ctx.lineTo(140, 2);
  ctx.lineTo(-132, 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // White deck trim & name plaque
  ctx.strokeStyle = '#efe7d5';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-136, -21);
  ctx.lineTo(148, -24);
  ctx.stroke();

  // Plimsoll waterline stripe
  ctx.fillStyle = '#ece2cd';
  ctx.fillRect(-132, -1, 272, 3);

  // Stacked Cargo Containers (vintage muted maritime palette)
  const containerColors = ['#b85e46', '#4a6e75', '#c59246', '#5e7855', '#8a5248', '#44586a'];
  const cols = 6;
  for (let c = 0; c < cols; c++) {
    const cx = -72 + c * 32;
    const stackH = c === 2 || c === 4 ? 3 : 2;
    for (let r = 0; r < stackH; r++) {
      const cy = -38 - r * 14;
      ctx.fillStyle = containerColors[(c * 3 + r) % containerColors.length];
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.1;
      ctx.fillRect(cx, cy, 29, 13);
      ctx.strokeRect(cx, cy, 29, 13);
      // Corrugation lines
      ctx.strokeStyle = 'rgba(51, 40, 31, 0.25)';
      ctx.lineWidth = 0.7;
      for (let gx = cx + 6; gx < cx + 27; gx += 6) {
        ctx.beginPath();
        ctx.moveTo(gx, cy + 1);
        ctx.lineTo(gx, cy + 12);
        ctx.stroke();
      }
    }
  }

  // Stern Navigation Superstructure / Bridge
  ctx.fillStyle = '#f2ead9';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.fillRect(-124, -76, 42, 52);
  ctx.strokeRect(-124, -76, 42, 52);

  // Bridge wings & windows
  ctx.fillStyle = '#ebe0ca';
  ctx.fillRect(-128, -90, 50, 14);
  ctx.strokeRect(-128, -90, 50, 14);
  ctx.fillStyle = '#3b525e';
  for (let wx = -123; wx <= -87; wx += 9) {
    ctx.fillRect(wx, -87, 6, 6);
  }

  // Radar mast
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-103, -90);
  ctx.lineTo(-103, -112);
  ctx.moveTo(-113, -104);
  ctx.lineTo(-93, -104);
  ctx.stroke();

  // Funnel behind bridge
  ctx.fillStyle = '#b44f38';
  ctx.fillRect(-118, -104, 12, 14);
  ctx.strokeRect(-118, -104, 12, 14);
  ctx.fillStyle = '#2d2722';
  ctx.fillRect(-118, -108, 12, 5);

  // Subtle funnel exhaust wisp
  const wisp = (elapsed * 18) % 24;
  ctx.fillStyle = 'rgba(246, 240, 228, 0.45)';
  ctx.beginPath();
  ctx.arc(-114 - wisp * 0.4, -114 - wisp * 0.6, 4 + wisp * 0.15, 0, Math.PI * 2);
  ctx.fill();

  // Bow Anchor & Chock
  ctx.fillStyle = '#47433e';
  ctx.beginPath();
  ctx.arc(135, -14, 3.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Taut Steel Towing Cables connecting Electric Mules on wall to Ship Bow & Stern!
  if (cablesAttached) {
    const bowX = x + 132;
    const bowY = sy - 22;
    const sternX = x - 122;
    const sternY = sy - 22;

    const leadY = getMuleTrackY(leadMuleX) - 14;
    const sternYWall = getMuleTrackY(sternMuleX) - 14;

    ctx.save();
    ctx.strokeStyle = '#3d332a';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([5, 2]);
    ctx.beginPath();
    ctx.moveTo(leadMuleX - 10, leadY);
    ctx.lineTo(bowX, bowY);
    ctx.moveTo(sternMuleX + 10, sternYWall);
    ctx.lineTo(sternX, sternY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Cable tension glow dots
    ctx.fillStyle = '#d99e44';
    ctx.beginPath();
    ctx.arc(bowX, bowY, 3, 0, Math.PI * 2);
    ctx.arc(sternX, sternY, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawElectricMule(ctx: CanvasRenderingContext2D, x: number, elapsed: number, isMoving: boolean) {
  const y = getMuleTrackY(x);
  const angle = getMuleTrackAngle(x);

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Chassis & bogie wheels gripping cog rail
  ctx.fillStyle = '#49423a';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.fillRect(-20, -9, 40, 7);
  ctx.strokeRect(-20, -9, 40, 7);

  // 2 toothed pinion wheels + 2 traction wheels
  [-13, 13].forEach((wx) => {
    ctx.fillStyle = '#2d2823';
    ctx.beginPath();
    ctx.arc(wx, -3, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });
  // Center cog pinion
  drawGear(ctx, 0, -2, 5, 8, isMoving ? elapsed * 6 : 0, '#a67f48');

  // Industrial ochre/cream locomotive body with twin cabs
  ctx.fillStyle = '#c8833c';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(-18, -24, 36, 16, 3);
  ctx.fill();
  ctx.stroke();

  // Cab windows
  ctx.fillStyle = '#d9e4e2';
  ctx.fillRect(-14, -21, 9, 7);
  ctx.strokeRect(-14, -21, 9, 7);
  ctx.fillRect(5, -21, 9, 7);
  ctx.strokeRect(5, -21, 9, 7);

  // Center cable winch drum
  ctx.fillStyle = '#6f6254';
  ctx.fillRect(-4, -28, 8, 5);
  ctx.strokeRect(-4, -28, 8, 5);

  // Amber beacon light
  ctx.fillStyle = isMoving ? '#f2b844' : '#9c7838';
  ctx.beginPath();
  ctx.arc(0, -30, 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawMiterGate(
  ctx: CanvasRenderingContext2D,
  x: number,
  topY: number,
  bottomY: number,
  openAmount: number,
  label: string
) {
  const height = bottomY - topY;
  ctx.save();

  // Concrete gate sill & wall recess shadow
  ctx.fillStyle = 'rgba(43, 35, 28, 0.22)';
  ctx.fillRect(x - 16, topY, 32, height);

  // Hydraulic Bull-Wheel & Strut Arm at top of concrete pier
  const bullWheelY = topY + 14;
  drawGear(ctx, x - 20, bullWheelY, 11, 10, openAmount * 2.1, '#7c6b57');

  // Strut arm linking bull-wheel to gate leaf
  ctx.strokeStyle = '#534538';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 20, bullWheelY);
  ctx.lineTo(x - openAmount * 14, bullWheelY + 6);
  ctx.stroke();

  // Two V-mitered steel leaves (foreshortened cleanly as they swing into wall recesses)
  // When closed (openAmount = 0): full vertical span centered across x, showing hollow buoyant chamber cutaway!
  // When open (openAmount = 1): leaves swing back into side recesses so ship sails cleanly past!
  const visualScale = 1 - openAmount * 0.78;
  const leafOffset = openAmount * 16;

  if (openAmount < 0.94) {
    ctx.save();
    ctx.globalAlpha = 1 - openAmount * 0.75;

    // Outer steel gate leaf frame
    const gw = 22 * visualScale;
    ctx.fillStyle = '#5c6b70';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.fillRect(x - gw / 2 - leafOffset * 0.5, topY + 4, gw, height - 4);
    ctx.strokeRect(x - gw / 2 - leafOffset * 0.5, topY + 4, gw, height - 4);

    // Miter V-ridge line (pointing right toward Gatun Lake upstream pressure)
    ctx.strokeStyle = '#a8b7b8';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x + gw * 0.2 - leafOffset * 0.5, topY + 6);
    ctx.lineTo(x + gw * 0.2 - leafOffset * 0.5, bottomY - 4);
    ctx.stroke();

    // CUTAWAY: Hollow Buoyant Air Chambers in the lower 55% of the gate!
    if (visualScale > 0.45) {
      const airTop = topY + height * 0.42;
      const airH = height * 0.52;
      ctx.fillStyle = '#e7decb';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.1;
      ctx.fillRect(x - gw * 0.34, airTop, gw * 0.68, airH);
      ctx.strokeRect(x - gw * 0.34, airTop, gw * 0.68, airH);

      // Horizontal steel stiffening ribs inside hollow buoyant chamber
      ctx.strokeStyle = '#736555';
      ctx.lineWidth = 1.1;
      for (let ry = airTop + 18; ry < airTop + airH - 6; ry += 18) {
        ctx.beginPath();
        ctx.moveTo(x - gw * 0.34, ry);
        ctx.lineTo(x + gw * 0.34, ry);
        ctx.stroke();
      }
    }
    ctx.restore();
  } else {
    // Open indicator: leaves tucked neatly into concrete wall recesses
    ctx.fillStyle = '#5c6b70';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.fillRect(x - 16, topY + 4, 6, height - 4);
    ctx.strokeRect(x - 16, topY + 4, 6, height - 4);
    ctx.fillRect(x + 10, topY + 4, 6, height - 4);
    ctx.strokeRect(x + 10, topY + 4, 6, height - 4);
  }

  // Small brass status lamp on pier
  ctx.fillStyle = openAmount > 0.7 ? '#6ea66c' : '#c9563e';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(x, topY - 6, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  void label;
  ctx.restore();
}

function drawCylindricalValve(
  ctx: CanvasRenderingContext2D,
  x: number,
  shaftTopY: number,
  culvertY: number,
  openAmount: number,
  elapsed: number,
  xray: boolean
) {
  ctx.save();
  // Vertical cutaway valve shaft
  ctx.fillStyle = '#dad0bc';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.fillRect(x - 14, shaftTopY, 28, culvertY - shaftTopY + 26);
  ctx.strokeRect(x - 14, shaftTopY, 28, culvertY - shaftTopY + 26);

  // Hydraulic drive wheel at top of shaft
  drawGear(ctx, x, shaftTopY - 8, 9, 8, openAmount * 3.5 + (openAmount > 0.1 && openAmount < 0.9 ? elapsed * 4 : 0), '#8f7556');

  // Rising cylindrical Stoney plug inside shaft
  const liftOffset = openAmount * 30;
  const plugY = culvertY - 12 - liftOffset;

  // Valve stem rod
  ctx.strokeStyle = '#534538';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(x, shaftTopY - 6);
  ctx.lineTo(x, plugY);
  ctx.stroke();

  // Cylindrical plug
  ctx.fillStyle = openAmount > 0.35 ? '#759692' : '#945343';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.fillRect(x - 10, plugY, 20, 32);
  ctx.strokeRect(x - 10, plugY, 20, 32);

  if (xray && openAmount > 0.2) {
    ctx.fillStyle = 'rgba(72, 202, 228, 0.35)';
    ctx.fillRect(x - 12, culvertY - 8, 24, 28);
  }

  ctx.restore();
}

function drawFlowArrows(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  elapsed: number,
  active: boolean,
  xray: boolean,
  speed = 85,
  count = 4,
  color = '#2cb7cc'
) {
  if (!active) return;
  ctx.save();
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 1) {
    ctx.restore();
    return;
  }
  const ux = dx / len;
  const uy = dy / len;
  const px = -uy;
  const py = ux;

  ctx.strokeStyle = xray ? color : 'rgba(92, 168, 178, 0.72)';
  ctx.lineWidth = xray ? 3.2 : 2.1;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (let i = 0; i < count; i++) {
    const progress = ((elapsed * speed) / len + i / count) % 1;
    const cx = x1 + dx * progress;
    const cy = y1 + dy * progress;
    const tailX = cx - ux * 16;
    const tailY = cy - uy * 16;
    const headX = cx + ux * 6;
    const headY = cy + uy * 6;

    ctx.beginPath();
    ctx.moveTo(tailX, tailY);
    ctx.lineTo(headX, headY);
    ctx.lineTo(headX - ux * 7 + px * 5, headY - uy * 7 + py * 5);
    ctx.moveTo(headX, headY);
    ctx.lineTo(headX - ux * 7 - px * 5, headY - uy * 7 - py * 5);
    ctx.stroke();
  }
  ctx.restore();
}

export const panamaCanalScene: SceneDefinition = {
  id: 'panama-canal',
  title: 'Panama Canal Locks',
  shortTitle: 'PANAMA CANAL',
  continent: 'north-america',
  country: 'Panama',
  categories: ['Hydraulics', 'Maritime'],
  sortOrder: 30,
  emblemSvg: `<svg viewBox="0 0 180 90" width="100%" height="90" style="display:block"><rect x="0" y="64" width="52" height="26" fill="#8aa8a6"/><rect x="52" y="48" width="52" height="42" fill="#9fb9b4"/><rect x="104" y="34" width="76" height="56" fill="#7c9e9c"/><line x1="0" y1="64" x2="52" y2="64" stroke="#33281f" stroke-width="1.2"/><line x1="52" y1="48" x2="104" y2="48" stroke="#33281f" stroke-width="1.2"/><line x1="104" y1="34" x2="180" y2="34" stroke="#33281f" stroke-width="1.2"/><rect x="48" y="36" width="8" height="54" fill="#d2c3a8" stroke="#33281f" stroke-width="1.3"/><rect x="100" y="22" width="8" height="68" fill="#d2c3a8" stroke="#33281f" stroke-width="1.3"/><path d="M58 46 L94 46 L90 52 L62 52 Z" fill="#313d48" stroke="#33281f" stroke-width="1.1"/><rect x="65" y="37" width="18" height="9" fill="#b8764a" stroke="#33281f" stroke-width="1"/><rect x="60" y="32" width="7" height="14" fill="#f2ead9" stroke="#33281f" stroke-width="1"/></svg>`,
  era: 'Modern Engineering · 1914 / 2016',
  location: 'Miraflores & Gatun, Panama',
  tagline: 'Zero-pump gravity culverts, buoyant V-shaped miter gates, and electric towing mules lifting ships 26 meters.',
  palette: ['#d2dfd9', '#8aa8a6', '#b8764a'],
  worldWidth: 2200,
  worldHeight: 1250,
  defaultFocus: { x: 1100, y: 640, zoom: 0.72 },
  callouts: CALLOUTS,
  actions: [
    {
      id: 'cycle-lock',
      label: 'Run Gravity Lock Cycle',
      description: 'Begin an active ship-raising transit using pure Gatun Lake gravity head—zero pumps!',
      icon: 'ship',
      isActive: (s) => Boolean((s as unknown as PanamaCanalState).manualCycleActive),
    },
    {
      id: 'toggle-culvert',
      label: 'Culvert Flow X-Ray',
      description: 'Reveal cyan gravity water currents rushing inside the 5.5m tunnels and underfloor ports.',
      icon: 'water',
      isActive: (s) => Boolean((s as unknown as PanamaCanalState).culvertXray),
    },
    {
      id: 'toggle-basins',
      label: '2016 Water-Saving Basins',
      description: 'Activate the three-tier Neopanamax side basins recycling 60% of lock water.',
      icon: 'recycle',
      isActive: (s) => Boolean((s as unknown as PanamaCanalState).basinsActive),
    },
    {
      id: 'toggle-rain',
      label: 'Tropical Lake Recharge',
      description: 'Summon a Panamanian rainforest downpour replenishing Gatun Lake (+26m).',
      icon: 'rain',
      isActive: (s) => Boolean((s as unknown as PanamaCanalState).rainActive),
    },
  ],
  createState: () => {
    const state: PanamaCanalState = {
      phase: 'fill-lower',
      phaseTime: 1.5,
      manualCycleActive: true,
      culvertXray: true,
      basinsActive: true,
      rainActive: false,

      shipX: 740,
      shipY: 715,
      lowerWaterY: 715,
      upperWaterY: MID_Y,
      lakeWaterY: LAKE_Y,
      gate1Open: 0,
      gate2Open: 0,
      gate3Open: 0,

      valveIntakeOpen: 1,
      valveMidOpen: 1,
      valveDrainOpen: 0,
      valveBasinOpen: 0.6,
      basinLevels: [0.25, 0.55, 0.85],

      leadMuleX: 870,
      sternMuleX: 615,
      cablesAttached: true,
      gearAngle: 0,

      bubbles: [],
      rain: createInitialRain(),
      people: createInitialPeople(),
    };
    return state as unknown as Record<string, unknown>;
  },
  triggerAction: (raw, actionId) => {
    const state = raw as unknown as PanamaCanalState;
    if (actionId === 'cycle-lock') {
      soundEngine.playBell();
      soundEngine.playSteam();
      state.phase = 'enter-lower';
      state.phaseTime = 0;
      state.manualCycleActive = true;
      state.shipX = 160;
      state.shipY = SEA_Y;
      state.lowerWaterY = SEA_Y;
      state.upperWaterY = MID_Y;
      state.gate1Open = 1;
      state.gate2Open = 0;
      state.gate3Open = 0;
    } else if (actionId === 'toggle-culvert') {
      soundEngine.playClick();
      state.culvertXray = !state.culvertXray;
    } else if (actionId === 'toggle-basins') {
      soundEngine.playSteam();
      state.basinsActive = !state.basinsActive;
    } else if (actionId === 'toggle-rain') {
      soundEngine.playSteam();
      state.rainActive = !state.rainActive;
    }
  },
  getPeople: (raw) => (raw as unknown as PanamaCanalState).people,
  update: (raw, dt, elapsed) => {
    const state = raw as unknown as PanamaCanalState;
    state.phaseTime += dt;
    state.gearAngle += dt * 1.4;

    // Advance phase state machine
    const dur = PHASE_DURATIONS[state.phase];
    if (state.phaseTime >= dur) {
      state.phaseTime = 0;
      const idx = PHASE_ORDER.indexOf(state.phase);
      const nextPhase = PHASE_ORDER[(idx + 1) % PHASE_ORDER.length];
      state.phase = nextPhase;
      if (nextPhase === 'fill-lower' || nextPhase === 'fill-upper') {
        soundEngine.playSteam();
      } else if (nextPhase === 'open-gate-2' || nextPhase === 'open-gate-3') {
        soundEngine.playBell();
      }
    }

    const t = easeInOut(state.phaseTime / PHASE_DURATIONS[state.phase]);

    // Default valve states
    state.valveIntakeOpen = 0;
    state.valveMidOpen = 0;
    state.valveDrainOpen = 0;
    state.valveBasinOpen = 0;

    switch (state.phase) {
      case 'enter-lower':
        state.shipX = lerp(160, 740, t);
        state.lowerWaterY = SEA_Y;
        state.upperWaterY = MID_Y;
        state.shipY = SEA_Y;
        state.gate1Open = 1;
        state.gate2Open = 0;
        state.gate3Open = 0;
        state.cablesAttached = state.shipX > 420;
        state.leadMuleX = Math.max(545, state.shipX + 130);
        state.sternMuleX = Math.max(515, state.shipX - 125);
        break;

      case 'close-gate-1':
        state.shipX = 740;
        state.lowerWaterY = SEA_Y;
        state.upperWaterY = MID_Y;
        state.shipY = SEA_Y;
        state.gate1Open = 1 - t;
        state.gate2Open = 0;
        state.gate3Open = 0;
        state.cablesAttached = true;
        state.leadMuleX = 870;
        state.sternMuleX = 615;
        break;

      case 'fill-lower':
        state.shipX = 740;
        state.lowerWaterY = lerp(SEA_Y, MID_Y, t);
        state.upperWaterY = MID_Y;
        state.shipY = state.lowerWaterY;
        state.gate1Open = 0;
        state.gate2Open = 0;
        state.gate3Open = 0;
        state.valveIntakeOpen = 1;
        state.valveMidOpen = 1;
        state.cablesAttached = true;
        state.leadMuleX = 870;
        state.sternMuleX = 615;
        break;

      case 'open-gate-2':
        state.shipX = 740;
        state.lowerWaterY = MID_Y;
        state.upperWaterY = MID_Y;
        state.shipY = MID_Y;
        state.gate1Open = 0;
        state.gate2Open = t;
        state.gate3Open = 0;
        state.cablesAttached = true;
        state.leadMuleX = 870;
        state.sternMuleX = 615;
        break;

      case 'transit-upper':
        state.shipX = lerp(740, 1260, t);
        state.lowerWaterY = MID_Y;
        state.upperWaterY = MID_Y;
        state.shipY = MID_Y;
        state.gate1Open = 0;
        state.gate2Open = 1;
        state.gate3Open = 0;
        state.cablesAttached = true;
        state.leadMuleX = state.shipX + 130;
        state.sternMuleX = state.shipX - 125;
        break;

      case 'close-gate-2':
        state.shipX = 1260;
        state.lowerWaterY = MID_Y;
        state.upperWaterY = MID_Y;
        state.shipY = MID_Y;
        state.gate1Open = 0;
        state.gate2Open = 1 - t;
        state.gate3Open = 0;
        state.cablesAttached = true;
        state.leadMuleX = 1390;
        state.sternMuleX = 1135;
        break;

      case 'fill-upper':
        state.shipX = 1260;
        state.lowerWaterY = MID_Y;
        state.upperWaterY = lerp(MID_Y, state.lakeWaterY, t);
        state.shipY = state.upperWaterY;
        state.gate1Open = 0;
        state.gate2Open = 0;
        state.gate3Open = 0;
        state.valveIntakeOpen = 1;
        state.valveBasinOpen = state.basinsActive ? 1 : 0;
        if (state.basinsActive) {
          // 60% recycled water flows out of basins into upper chamber
          state.basinLevels = [
            lerp(0.85, 0.25, t),
            lerp(0.85, 0.25, Math.max(0, t - 0.15) / 0.85),
            lerp(0.85, 0.25, Math.max(0, t - 0.3) / 0.7),
          ];
        }
        state.cablesAttached = true;
        state.leadMuleX = 1390;
        state.sternMuleX = 1135;
        break;

      case 'open-gate-3':
        state.shipX = 1260;
        state.lowerWaterY = MID_Y;
        state.upperWaterY = state.lakeWaterY;
        state.shipY = state.lakeWaterY;
        state.gate1Open = 0;
        state.gate2Open = 0;
        state.gate3Open = t;
        state.cablesAttached = true;
        state.leadMuleX = 1390;
        state.sternMuleX = 1135;
        break;

      case 'exit-lake':
        state.shipX = lerp(1260, 1960, t);
        state.lowerWaterY = MID_Y;
        state.upperWaterY = state.lakeWaterY;
        state.shipY = state.lakeWaterY;
        state.gate1Open = 0;
        state.gate2Open = 0;
        state.gate3Open = 1;
        state.cablesAttached = state.shipX < 1540;
        state.leadMuleX = lerp(1390, 870, Math.max(0, (t - 0.35) / 0.65));
        state.sternMuleX = lerp(1135, 615, Math.max(0, (t - 0.35) / 0.65));
        break;

      case 'reset-locks':
        state.shipX = lerp(-180, 160, t);
        state.shipY = SEA_Y;
        state.gate3Open = Math.max(0, 1 - t * 2.5);
        state.gate2Open = 0;
        state.gate1Open = Math.min(1, t * 1.4);
        state.upperWaterY = lerp(state.lakeWaterY, MID_Y, t);
        state.lowerWaterY = lerp(MID_Y, SEA_Y, t);
        state.valveDrainOpen = 1;
        state.valveMidOpen = 0.8;
        state.valveBasinOpen = state.basinsActive ? 1 : 0;
        if (state.basinsActive) {
          // Capturing 60% of upper water into side reservoirs instead of wasting to sea!
          state.basinLevels = [
            lerp(0.25, 0.85, t),
            lerp(0.25, 0.85, Math.max(0, t - 0.1) / 0.9),
            lerp(0.25, 0.85, Math.max(0, t - 0.2) / 0.8),
          ];
        }
        state.cablesAttached = false;
        state.leadMuleX = 870;
        state.sternMuleX = 615;
        break;
    }

    // Gatun Lake tropical rain recharge
    const targetLakeY = state.rainActive ? LAKE_Y - 12 : LAKE_Y;
    state.lakeWaterY += (targetLakeY - state.lakeWaterY) * Math.min(1, dt * 1.6);

    if (state.rainActive) {
      for (const d of state.rain) {
        d.x -= d.speed * 0.22 * dt;
        d.y += d.speed * dt;
        if (d.y > 820) {
          d.y = -20;
          d.x = (d.x + 2400) % 2200;
        }
      }
    }

    // Spawn rising effervescent bubbles through underfloor diffusion ports during filling
    if (state.phase === 'fill-lower' && Math.random() < dt * 28) {
      const portIdx = Math.floor(Math.random() * 10);
      state.bubbles.push({
        x: LOWER_LEFT + 34 + portIdx * 45 + (Math.random() - 0.5) * 10,
        y: LOWER_FLOOR_Y - 4,
        vy: -55 - Math.random() * 45,
        r: 2.2 + Math.random() * 2.5,
        life: 0,
        maxLife: 1.6 + Math.random() * 0.8,
        chamber: 'lower',
      });
    }
    if (state.phase === 'fill-upper' && Math.random() < dt * 28) {
      const portIdx = Math.floor(Math.random() * 10);
      state.bubbles.push({
        x: UPPER_LEFT + 34 + portIdx * 45 + (Math.random() - 0.5) * 10,
        y: UPPER_FLOOR_Y - 4,
        vy: -55 - Math.random() * 45,
        r: 2.2 + Math.random() * 2.5,
        life: 0,
        maxLife: 1.5 + Math.random() * 0.8,
        chamber: 'upper',
      });
    }

    for (let i = state.bubbles.length - 1; i >= 0; i--) {
      const b = state.bubbles[i];
      b.life += dt;
      b.y += b.vy * dt;
      const surfaceY = b.chamber === 'lower' ? state.lowerWaterY : state.upperWaterY;
      if (b.life >= b.maxLife || b.y <= surfaceY + 4) {
        state.bubbles.splice(i, 1);
      }
    }

    // Update animated people positions & dynamic thoughts
    for (const p of state.people) {
      if (p.id === 'pc-pilot') {
        p.x = state.shipX - 96;
        p.y = state.shipY - 92;
        p.thought =
          state.phase === 'fill-lower' || state.phase === 'fill-upper'
            ? 'Rising smoothly on gravity buoyancy—steady as a cathedral!'
            : state.phase === 'exit-lake'
              ? 'Cleared Gate 3! Setting course across Gatun Lake (+26m).'
              : 'Aligning the 65,000-ton hull between the lock walls.';
      } else if (p.id === 'pc-sailor') {
        p.x = state.shipX + 124;
        p.y = state.shipY - 27;
        p.walkPhase += dt * (state.cablesAttached ? 3.5 : 1.5);
        p.thought = state.cablesAttached
          ? 'Towing hawsers taut! The electric mules keep us dead center.'
          : 'Standing by at the bow chock to heave the steel lines.';
      } else if (p.id === 'pc-mule-op') {
        const mx = state.leadMuleX - 24;
        p.x = mx;
        p.y = getMuleTrackY(mx) - 2;
        p.walkPhase += dt * 4;
        p.thought =
          mx > 935 && mx < 1045
            ? 'Climbing the 45° cog-rail incline with 300 kN on the winches!'
            : 'Pacing alongside the Panamax bow along the concrete wall.';
      } else if (p.id === 'pc-lockmaster') {
        p.x = 1002 + Math.sin(elapsed * 0.8) * 10;
        p.facing = Math.cos(elapsed * 0.8) >= 0 ? 1 : -1;
        p.walkPhase += dt * 3.2;
        p.thought =
          state.valveIntakeOpen > 0.2
            ? 'Gatun Lake gravity head pouring 140 m³/s through the main culvert!'
            : 'Checking hollow miter gate seals before equalizing the step.';
      } else if (p.id === 'pc-valve-tech') {
        p.x = 1455 + Math.sin(elapsed * 0.65) * 20;
        p.facing = Math.cos(elapsed * 0.65) >= 0 ? 1 : -1;
        p.walkPhase += dt * 3.8;
        p.thought =
          state.valveIntakeOpen > 0.2
            ? 'Cylindrical valve raised—feel that 5.5m tunnel roar by pure gravity!'
            : 'Inspecting the Stoney gate valve seals inside the sub-floor gallery.';
      } else if (p.id === 'pc-surveyor') {
        p.x = 1585 + Math.sin(elapsed * 0.55 + 1.2) * 14;
        p.facing = Math.cos(elapsed * 0.55 + 1.2) >= 0 ? 1 : -1;
        p.walkPhase += dt * 3;
        p.thought = state.basinsActive
          ? '2016 Water-Saving Basins active—recovering 60% of every lockage!'
          : state.rainActive
            ? 'Heavy Chagres watershed downpour recharging Gatun Lake!'
            : 'Measuring Gatun Lake elevation at +26 meters above sea level.';
      }
    }
  },
  draw: (ctx, raw, elapsed, options) => {
    const state = raw as unknown as PanamaCanalState;
    const W = 2200;
    const H = 1250;

    // 1. Tropical Parchment Sky
    if (state.rainActive) {
      drawPaperSky(ctx, W, H, '#a9bcc0', '#c9d7d4', '#e5e2d4');
    } else {
      drawPaperSky(ctx, W, H, '#d2dfd9', '#e3ebe4', '#f2ead9');
    }

    // Tropical drifting clouds
    const cloudAlpha = state.rainActive ? 0.55 : 0.48;
    drawCloud(ctx, ((220 + elapsed * 8) % 2450) - 180, 155, 1.5, cloudAlpha);
    drawCloud(ctx, ((880 + elapsed * 6) % 2450) - 180, 125, 1.9, cloudAlpha);
    drawCloud(ctx, ((1560 + elapsed * 7) % 2450) - 180, 165, 1.6, cloudAlpha);

    // 2. Lush Stepped Panamanian Rainforest Hills (Ancon & Gatun Ridge)
    // Far misty ridge
    ctx.save();
    ctx.fillStyle = '#a7baa9';
    ctx.beginPath();
    ctx.moveTo(0, 620);
    ctx.quadraticCurveTo(320, 410, 680, 470);
    ctx.quadraticCurveTo(1060, 320, 1450, 390);
    ctx.quadraticCurveTo(1820, 260, 2200, 350);
    ctx.lineTo(2200, 740);
    ctx.lineTo(0, 740);
    ctx.closePath();
    ctx.fill();

    // Closer lush emerald-sage jungle hills
    ctx.fillStyle = '#87a184';
    ctx.strokeStyle = INK_SOFT;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, 690);
    ctx.quadraticCurveTo(260, 520, 560, 565);
    ctx.quadraticCurveTo(910, 430, 1240, 465);
    ctx.quadraticCurveTo(1620, 345, 2200, 415);
    ctx.lineTo(2200, 760);
    ctx.lineTo(0, 760);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Jungle canopy clusters & tropical palm trees along ridge
    const sway = Math.sin(elapsed * 1.4) * 0.6;
    drawPalmTree(ctx, 195, 575, 1.05, sway);
    drawPalmTree(ctx, 330, 558, 0.95, sway + 0.2);
    drawPalmTree(ctx, 1650, 412, 1.1, sway - 0.1);
    drawPalmTree(ctx, 1795, 398, 1.25, sway + 0.15);
    drawPalmTree(ctx, 1970, 392, 1.15, sway);
    drawPalmTree(ctx, 2105, 410, 1.0, sway - 0.2);

    // Rain-fed mountain waterfall / runoff streams into Gatun Lake when raining
    if (state.rainActive) {
      ctx.strokeStyle = 'rgba(130, 200, 215, 0.75)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(1855, 395);
      ctx.quadraticCurveTo(1875, 445, 1890, state.lakeWaterY + 8);
      ctx.moveTo(2035, 398);
      ctx.quadraticCurveTo(2050, 450, 2060, state.lakeWaterY + 8);
      ctx.stroke();
    }
    ctx.restore();

    // 3. Sub-Terrain Bedrock & Earth Cross-Section Base
    ctx.save();
    const earthGrad = ctx.createLinearGradient(0, 760, 0, H);
    earthGrad.addColorStop(0, '#9d856b');
    earthGrad.addColorStop(0.45, '#7e6852');
    earthGrad.addColorStop(1, '#5e4c3b');
    ctx.fillStyle = earthGrad;
    ctx.beginPath();
    ctx.moveTo(0, 825);
    ctx.lineTo(440, 825);
    ctx.lineTo(440, 1080);
    ctx.lineTo(1560, 1080);
    ctx.lineTo(1560, 710);
    ctx.lineTo(2200, 710);
    ctx.lineTo(2200, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    // Subtle strata hatch lines in cutaway earth
    ctx.strokeStyle = 'rgba(51, 40, 31, 0.16)';
    ctx.lineWidth = 1;
    for (let sx = 40; sx < W; sx += 55) {
      ctx.beginPath();
      ctx.moveTo(sx, 860);
      ctx.lineTo(sx - 28, 1220);
      ctx.stroke();
    }
    ctx.restore();

    // 4. Concrete Lock Back Wall (Behind Water & Ship)
    // Lower Lock Back Wall (x: 460 .. 1000, top: LOWER_WALL_TOP_Y .. LOWER_FLOOR_Y)
    drawMasonryRect(ctx, 460, LOWER_WALL_TOP_Y, 540, LOWER_FLOOR_Y - LOWER_WALL_TOP_Y, '#cbbda4', 20, 42);
    // Upper Lock Back Wall (x: 980 .. 1540, top: UPPER_WALL_TOP_Y .. UPPER_FLOOR_Y)
    drawMasonryRect(ctx, 980, UPPER_WALL_TOP_Y, 560, UPPER_FLOOR_Y - UPPER_WALL_TOP_Y, '#d5c7af', 20, 42);

    // Concrete wall vertical expansion joints & recessed tie-rod panels
    ctx.save();
    ctx.strokeStyle = 'rgba(51, 40, 31, 0.25)';
    ctx.lineWidth = 2;
    for (let jx = 540; jx <= 940; jx += 80) {
      ctx.beginPath();
      ctx.moveTo(jx, LOWER_WALL_TOP_Y + 12);
      ctx.lineTo(jx, LOWER_FLOOR_Y - 8);
      ctx.stroke();
    }
    for (let jx = 1060; jx <= 1480; jx += 80) {
      ctx.beginPath();
      ctx.moveTo(jx, UPPER_WALL_TOP_Y + 12);
      ctx.lineTo(jx, UPPER_FLOOR_Y - 8);
      ctx.stroke();
    }
    ctx.restore();

    // Stepped 45° Concrete Ramp between Lower & Upper Wall Crest
    ctx.save();
    ctx.fillStyle = '#d0c2aa';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(935, LOWER_WALL_TOP_Y);
    ctx.lineTo(1045, UPPER_WALL_TOP_Y);
    ctx.lineTo(1045, LOWER_WALL_TOP_Y + 10);
    ctx.lineTo(935, LOWER_WALL_TOP_Y + 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cog-Rail Steel Track & Toothed Center Rack along the wall crest (x: 460 -> 1560)
    ctx.strokeStyle = '#473d34';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(465, LOWER_WALL_TOP_Y);
    ctx.lineTo(935, LOWER_WALL_TOP_Y);
    ctx.lineTo(1045, UPPER_WALL_TOP_Y);
    ctx.lineTo(1560, UPPER_WALL_TOP_Y);
    ctx.stroke();

    // Cog-rail rack teeth ticks
    ctx.strokeStyle = '#8b6f47';
    ctx.lineWidth = 2;
    for (let tx = 472; tx < 1555; tx += 10) {
      const ty = getMuleTrackY(tx);
      ctx.beginPath();
      ctx.moveTo(tx, ty - 3.5);
      ctx.lineTo(tx, ty + 1);
      ctx.stroke();
    }
    ctx.restore();

    // 5. Center Wall Lockmaster Control Tower (at x = 968 .. 1036, y = 345 .. 458)
    drawMasonryRect(ctx, 974, 385, 56, 73, '#dfd3bc', 12, 24);
    drawCutawayChamber(ctx, 980, 392, 44, 42, '#f1e8d4', '#8f775d');
    // Control console & lever bank inside tower
    ctx.fillStyle = '#4e5f5d';
    ctx.fillRect(986, 422, 32, 10);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.strokeRect(986, 422, 32, 10);
    // Pagoda-style tropical concrete roof
    ctx.fillStyle = '#8a5946';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(966, 385);
    ctx.lineTo(1002, 360);
    ctx.lineTo(1038, 385);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawFlag(ctx, 1002, 324, 24, 15, elapsed, 'ensign');

    // 6. Water Volumes (Sea Level, Lower Chamber, Upper Chamber, Gatun Lake)
    // Sea Level Approach (Left, x: 0 .. 480)
    drawWaterBand(ctx, 0, SEA_Y, GATE_1_X + 4, LOWER_FLOOR_Y - SEA_Y + 6, elapsed, '#9ebdb8', '#759692');

    // Lower Lock Chamber Water (x: 480 .. 1000)
    drawWaterBand(
      ctx,
      GATE_1_X - 4,
      state.lowerWaterY,
      GATE_2_X - GATE_1_X + 8,
      LOWER_FLOOR_Y - state.lowerWaterY + 2,
      elapsed,
      '#9bc1bc',
      '#6d9490'
    );

    // Upper Lock Chamber Water (x: 1000 .. 1520)
    drawWaterBand(
      ctx,
      GATE_2_X - 4,
      state.upperWaterY,
      GATE_3_X - GATE_2_X + 8,
      UPPER_FLOOR_Y - state.upperWaterY + 2,
      elapsed,
      '#8fbab5',
      '#638c88'
    );

    // Gatun Lake (+26m Freshwater Supply, Right, x: 1520 .. 2200)
    drawWaterBand(
      ctx,
      GATE_3_X - 4,
      state.lakeWaterY,
      W - GATE_3_X + 4,
      UPPER_FLOOR_Y - state.lakeWaterY + 12,
      elapsed,
      '#82b2ad',
      '#5b8480'
    );

    // Rising Effervescent Bubbles from underfloor diffusion ports
    ctx.save();
    for (const b of state.bubbles) {
      const alpha = (1 - b.life / b.maxLife) * 0.75;
      ctx.fillStyle = `rgba(232, 250, 252, ${alpha})`;
      ctx.strokeStyle = `rgba(72, 178, 198, ${alpha})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    // 7. Panamax Container Ship & Electric Mule Towing Locomotives
    drawShip(
      ctx,
      state.shipX,
      state.shipY,
      elapsed,
      state.cablesAttached,
      state.leadMuleX,
      state.sternMuleX
    );

    const mulesMoving =
      state.phase === 'enter-lower' ||
      state.phase === 'transit-upper' ||
      state.phase === 'exit-lake';
    drawElectricMule(ctx, state.leadMuleX, elapsed, mulesMoving);
    drawElectricMule(ctx, state.sternMuleX, elapsed, mulesMoving);

    // 8. Hollow Buoyant Miter Gates (Dividing Sea <-> Lower <-> Upper <-> Lake)
    drawMiterGate(ctx, GATE_1_X, LOWER_WALL_TOP_Y, LOWER_FLOOR_Y, state.gate1Open, 'GATE 1');
    drawMiterGate(ctx, GATE_2_X, UPPER_WALL_TOP_Y, LOWER_FLOOR_Y, state.gate2Open, 'GATE 2');
    drawMiterGate(ctx, GATE_3_X, UPPER_WALL_TOP_Y, UPPER_FLOOR_Y, state.gate3Open, 'GATE 3');

    // 9. CONCRETE SUB-FLOOR & GRAVITY CULVERT CUTAWAY (The Hydraulic Secret!)
    // Concrete structural slab under Lower & Upper Locks
    drawMasonryRect(ctx, 430, LOWER_FLOOR_Y, 590, 240, '#c6b8a0', 22, 46);
    drawMasonryRect(ctx, 990, UPPER_FLOOR_Y, 560, 370, '#cfc2aa', 22, 46);

    // Cutaway inspection gallery inside upper foundation
    drawCutawayChamber(ctx, 1410, 725, 92, 62, '#ebe2cf', '#988065');

    // === MAIN LONGITUDINAL GRAVITY CULVERT (5.5m Concrete Tunnel) ===
    const UPPER_CULVERT_Y = 810;
    const LOWER_CULVERT_Y = 935;
    const CULVERT_H = 38;

    ctx.save();
    // Tunnel dark recessed concrete interior
    ctx.fillStyle = state.culvertXray ? '#244650' : '#3d3934';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;

    // Intake drop shaft from Gatun Lake bed (x = 1620, y = 690 -> 810)
    ctx.beginPath();
    ctx.moveTo(1600, UPPER_FLOOR_Y - 12);
    ctx.lineTo(1642, UPPER_FLOOR_Y - 12);
    ctx.lineTo(1642, UPPER_CULVERT_Y + CULVERT_H);
    ctx.lineTo(1015, UPPER_CULVERT_Y + CULVERT_H);
    // Step down shaft at x = 1000..1038
    ctx.lineTo(1015, LOWER_CULVERT_Y + CULVERT_H);
    // Outflow to sea at x = 350
    ctx.lineTo(350, LOWER_CULVERT_Y + CULVERT_H);
    ctx.lineTo(350, LOWER_CULVERT_Y);
    ctx.lineTo(975, LOWER_CULVERT_Y);
    ctx.lineTo(975, UPPER_CULVERT_Y);
    ctx.lineTo(1600, UPPER_CULVERT_Y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Lake intake trash-rack grille
    ctx.strokeStyle = '#6f6254';
    ctx.lineWidth = 2;
    for (let gx = 1605; gx <= 1637; gx += 8) {
      ctx.beginPath();
      ctx.moveTo(gx, UPPER_FLOOR_Y - 10);
      ctx.lineTo(gx, UPPER_FLOOR_Y + 8);
      ctx.stroke();
    }

    // === LATERAL UNDERFLOOR CULVERTS & ~100 DIFFUSION FLOOR PORTS ===
    // 10 visible cutaway risers in Lower Chamber (x = 534..939)
    for (let i = 0; i < 10; i++) {
      const px = LOWER_LEFT + 34 + i * 45;
      ctx.fillStyle = state.culvertXray ? '#295763' : '#433e38';
      ctx.fillRect(px - 6, LOWER_FLOOR_Y, 12, LOWER_CULVERT_Y - LOWER_FLOOR_Y);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.1;
      ctx.strokeRect(px - 6, LOWER_FLOOR_Y, 12, LOWER_CULVERT_Y - LOWER_FLOOR_Y);

      // Floor diffusion vent nozzle rim
      ctx.fillStyle = state.phase === 'fill-lower' ? '#63c6d6' : '#857766';
      ctx.fillRect(px - 9, LOWER_FLOOR_Y - 4, 18, 6);
      ctx.strokeRect(px - 9, LOWER_FLOOR_Y - 4, 18, 6);
    }

    // 10 visible cutaway risers in Upper Chamber (x = 1054..1459)
    for (let i = 0; i < 10; i++) {
      const px = UPPER_LEFT + 34 + i * 45;
      ctx.fillStyle = state.culvertXray ? '#295763' : '#433e38';
      ctx.fillRect(px - 6, UPPER_FLOOR_Y, 12, UPPER_CULVERT_Y - UPPER_FLOOR_Y);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.1;
      ctx.strokeRect(px - 6, UPPER_FLOOR_Y, 12, UPPER_CULVERT_Y - UPPER_FLOOR_Y);

      ctx.fillStyle = state.phase === 'fill-upper' ? '#63c6d6' : '#857766';
      ctx.fillRect(px - 9, UPPER_FLOOR_Y - 4, 18, 6);
      ctx.strokeRect(px - 9, UPPER_FLOOR_Y - 4, 18, 6);
    }
    ctx.restore();

    // Cylindrical Stoney Gate Control Valves
    drawCylindricalValve(ctx, 1520, UPPER_WALL_TOP_Y + 40, UPPER_CULVERT_Y, state.valveIntakeOpen, elapsed, state.culvertXray);
    drawCylindricalValve(ctx, 1000, UPPER_WALL_TOP_Y + 40, LOWER_CULVERT_Y, state.valveMidOpen, elapsed, state.culvertXray);
    drawCylindricalValve(ctx, 480, LOWER_WALL_TOP_Y + 40, LOWER_CULVERT_Y, state.valveDrainOpen, elapsed, state.culvertXray);

    // Animated Gravity Water Flow Currents in Culverts & Floor Ports!
    const fillingLower = state.phase === 'fill-lower';
    const fillingUpper = state.phase === 'fill-upper';
    const draining = state.phase === 'reset-locks';
    const showXray = state.culvertXray;

    // Intake drop shaft flow
    drawFlowArrows(
      ctx,
      1621,
      UPPER_FLOOR_Y + 6,
      1621,
      UPPER_CULVERT_Y + 18,
      elapsed,
      fillingLower || fillingUpper,
      showXray,
      90,
      3
    );
    // Upper culvert horizontal flow (Lake -> Upper Ports / Step Shaft)
    drawFlowArrows(
      ctx,
      1600,
      UPPER_CULVERT_Y + 19,
      1020,
      UPPER_CULVERT_Y + 19,
      elapsed,
      fillingLower || fillingUpper,
      showXray,
      120,
      6
    );
    // Step down shaft to lower culvert
    drawFlowArrows(
      ctx,
      995,
      UPPER_CULVERT_Y + 20,
      995,
      LOWER_CULVERT_Y + 20,
      elapsed,
      fillingLower || draining,
      showXray,
      95,
      3
    );
    // Lower culvert horizontal flow (during fill-lower)
    drawFlowArrows(
      ctx,
      970,
      LOWER_CULVERT_Y + 19,
      510,
      LOWER_CULVERT_Y + 19,
      elapsed,
      fillingLower,
      showXray,
      120,
      5
    );
    // Sea drain outflow during lock reset
    drawFlowArrows(
      ctx,
      940,
      LOWER_CULVERT_Y + 19,
      360,
      LOWER_CULVERT_Y + 19,
      elapsed,
      draining,
      showXray,
      135,
      6,
      '#4db6ac'
    );

    // Upward flow arrows inside floor diffusion risers when filling!
    if (fillingLower) {
      for (let i = 0; i < 10; i += 2) {
        const px = LOWER_LEFT + 34 + i * 45;
        drawFlowArrows(ctx, px, LOWER_CULVERT_Y - 4, px, LOWER_FLOOR_Y - 8, elapsed, true, showXray, 75, 2, '#62e0ee');
      }
    }
    if (fillingUpper) {
      for (let i = 0; i < 10; i += 2) {
        const px = UPPER_LEFT + 34 + i * 45;
        drawFlowArrows(ctx, px, UPPER_CULVERT_Y - 4, px, UPPER_FLOOR_Y - 8, elapsed, true, showXray, 75, 2, '#62e0ee');
      }
    }

    // 10. 2016 NEOPANAMAX WATER-SAVING BASINS (Side-Terraced Recycling Cutaway)
    ctx.save();
    const basinFrameAlpha = state.basinsActive ? 1 : 0.48;
    ctx.globalAlpha = basinFrameAlpha;

    // Concrete terrace housing at x = 1600 .. 2110, y = 735 .. 1045
    drawMasonryRect(ctx, 1600, 735, 510, 310, '#d6cab3', 18, 38);

    // Side recycling culvert connecting Upper Chamber (1500, 770) to Water-Saving Basins (1600, 825)
    ctx.fillStyle = state.basinsActive ? '#2b5961' : '#4a433c';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.fillRect(1485, 764, 125, 22);
    ctx.strokeRect(1485, 764, 125, 22);

    // Three stepped holding basins (Upper, Middle, Lower WSB)
    const basinSpecs = [
      { x: 1625, y: 760, w: 140, h: 74, level: state.basinLevels[0], label: 'BASIN A (20%)' },
      { x: 1785, y: 815, w: 140, h: 74, level: state.basinLevels[1], label: 'BASIN B (20%)' },
      { x: 1945, y: 870, w: 140, h: 74, level: state.basinLevels[2], label: 'BASIN C (20%)' },
    ];

    for (const b of basinSpecs) {
      drawCutawayChamber(ctx, b.x, b.y, b.w, b.h, '#e6decb', '#8e7861');
      const waterH = (b.h - 10) * b.level;
      if (waterH > 2) {
        drawWaterBand(ctx, b.x + 2, b.y + b.h - waterH - 4, b.w - 4, waterH, elapsed, '#77b6b4', '#4e8a88');
      }
      ctx.fillStyle = INK;
      ctx.font = '600 10.5px "Inter", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(b.label, b.x + b.w / 2, b.y + 15);
    }

    // Inter-basin manifold pipe
    ctx.fillStyle = state.basinsActive ? '#2b5961' : '#4a433c';
    ctx.fillRect(1625, 962, 460, 18);
    ctx.strokeRect(1625, 962, 460, 18);

    // Animated recycling arrows when basins are active
    if (state.basinsActive) {
      if (state.phase === 'reset-locks') {
        // Capturing water from Upper Lock into Basins
        drawFlowArrows(ctx, 1495, 775, 1625, 775, elapsed, true, true, 85, 3, '#4ce0c9');
        drawFlowArrows(ctx, 1640, 971, 2060, 971, elapsed, true, true, 90, 5, '#4ce0c9');
      } else if (state.phase === 'fill-upper') {
        // Returning saved 60% water back into Upper Lock!
        drawFlowArrows(ctx, 2060, 971, 1640, 971, elapsed, true, true, 90, 5, '#4ce0c9');
        drawFlowArrows(ctx, 1625, 775, 1495, 775, elapsed, true, true, 85, 3, '#4ce0c9');
      }
    }
    ctx.restore();

    // 11. Elevation Gauge Markers (+0m, +13m, +26m)
    ctx.save();
    ctx.strokeStyle = INK_SOFT;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(75, SEA_Y);
    ctx.lineTo(440, SEA_Y);
    ctx.moveTo(1560, state.lakeWaterY);
    ctx.lineTo(2130, state.lakeWaterY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 12. Tropical Rainfall Overlay (when active)
    if (state.rainActive) {
      ctx.save();
      ctx.strokeStyle = 'rgba(195, 224, 232, 0.55)';
      ctx.lineWidth = 1.4;
      for (const d of state.rain) {
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - d.len * 0.22, d.y + d.len);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 13. Named Animated People
    for (const p of state.people) {
      drawPerson(ctx, p, options.followedPersonId === p.id, options.hoveredPersonId === p.id);
    }

    // 14. World Labels & Callout Badges
    if (options.showLabels) {
      drawWorldLabel(ctx, 'SEA LEVEL APPROACH (0M)', 240, 725, 13);
      drawWorldLabel(ctx, 'LOWER LOCK CHAMBER (+13M)', 740, 520, 14);
      drawWorldLabel(ctx, 'UPPER LOCK CHAMBER (+26M)', 1260, 392, 14);
      drawWorldLabel(ctx, 'GATUN LAKE (+26M FRESHWATER)', 1860, 445, 14);
      drawWorldLabel(ctx, 'MAIN GRAVITY CULVERT (5.5M TUNNEL)', 740, 995, 13);
      drawWorldLabel(
        ctx,
        state.basinsActive ? '2016 WATER-SAVING BASINS (60% RECYCLED)' : '2016 WATER-SAVING BASINS (STANDBY)',
        1855,
        1018,
        13
      );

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

export default panamaCanalScene;
