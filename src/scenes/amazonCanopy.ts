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

interface VaporPuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
}

interface RiverBubble {
  x: number;
  y: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
}

interface TunnelNode {
  x: number;
  y: number;
}

interface FungusChamber {
  x: number;
  y: number;
  rx: number;
  ry: number;
  label: string;
}

interface AmazonCanopyState {
  floodMode: boolean;
  xylemMode: boolean;
  antXrayMode: boolean;
  twilightMode: boolean;
  floodBlend: number; // 0..1 smooth river flood rise
  xylemIntensity: number; // 0.22..1.0 smooth xylem highlight
  antXrayIntensity: number; // 0.2..1.0 smooth subterranean ant X-ray
  twilightBlend: number; // 0..1 smooth golden-indigo dusk
  waterY: number;
  vapor: VaporPuff[];
  bubbles: RiverBubble[];
  people: Person[];
}

const WORLD_W = 2200;
const WORLD_H = 1250;
const FLOOR_Y = 800;
const KAPOK_X = 1030;
const BASE_WATER_Y = 838;
const FLOOD_RISE = 76;

const FUNGUS_CHAMBERS: FungusChamber[] = [
  { x: 255, y: 970, rx: 58, ry: 34, label: 'Nursery Garden' },
  { x: 405, y: 915, rx: 52, ry: 30, label: 'Upper Mulch Chamber' },
  { x: 485, y: 1045, rx: 76, ry: 42, label: 'Royal Fungus Vault' },
  { x: 645, y: 945, rx: 56, ry: 32, label: 'Compost Garden' },
  { x: 755, y: 1065, rx: 54, ry: 31, label: 'Refuse Sump' },
];

// Branching subterranean paths for animated leaf-carrying ants
const ANT_PATHS: TunnelNode[][] = [
  [
    { x: 165, y: FLOOR_Y - 2 },
    { x: 320, y: FLOOR_Y - 2 },
    { x: 372, y: FLOOR_Y - 12 },
    { x: 372, y: 865 },
    { x: 405, y: 915 },
    { x: 485, y: 1045 },
  ],
  [
    { x: 625, y: FLOOR_Y - 2 },
    { x: 525, y: FLOOR_Y - 2 },
    { x: 495, y: FLOOR_Y - 18 },
    { x: 495, y: 880 },
    { x: 645, y: 945 },
    { x: 755, y: 1065 },
  ],
  [
    { x: 495, y: 880 },
    { x: 350, y: 915 },
    { x: 255, y: 970 },
  ],
];

const CALLOUTS: Callout[] = [
  {
    id: 'ac-01',
    number: 1,
    title: '"Flying Rivers" Canopy Evapotranspiration',
    subtitle: 'Invisible aerial rivers feeding South American rain',
    category: 'Engineering',
    x: 1185,
    y: 155,
    tourZoom: 1.45,
    description:
      'Every day, the Amazon rainforest pumps billions of tonnes of water vapor into the atmosphere through microscopic leaf pores (stomata). Carried westward by trade winds and deflected south by the Andes, these "flying rivers" deliver more water than the Amazon River itself!',
    funFact:
      'A single mature canopy tree can transpire over 1,000 liters of water into the sky in a single sunny day—creating its own rainclouds overhead.',
    engineeringNote:
      'Canopy latent heat flux (~350–450 W/m²) drives deep convective cloud formation; aerosol biogenic volatile organic compounds (BVOCs) act as cloud condensation nuclei, recycling 50–75% of basin rainfall.',
  },
  {
    id: 'ac-02',
    number: 2,
    title: '50m Emergent Kapok & Xylem Pump',
    subtitle: 'Solar-powered capillary lift to 50 meters',
    category: 'Structure',
    x: 1030,
    y: 480,
    tourZoom: 1.45,
    description:
      'Towering above the main canopy roof, the giant kapok (Ceiba pentandra) lifts water 50 meters skyward with zero mechanical pumps. As water evaporates from sunlit crown leaves, molecular cohesion pulls continuous water threads up microscopic xylem pipes inside the trunk.',
    funFact:
      'At 50 meters tall, water inside a kapok’s xylem is actually under negative pressure—stretched like tight guitar strings without snapping!',
    engineeringNote:
      'Cohesion-tension theory sustains water potentials of -1.5 to -2.5 MPa across 50–100 µm lignified xylem vessels; pit membranes prevent air embolisms (cavitation) from spreading under tension.',
  },
  {
    id: 'ac-03',
    number: 3,
    title: 'Plank Buttress Roots (Shallow Soil Anchors)',
    subtitle: 'Architectural fins bracing giant trees in thin soil',
    category: 'Structure',
    x: 940,
    y: 745,
    tourZoom: 1.6,
    description:
      'Rainforest soil looks lush, yet nearly all nutrients sit in the top 20 centimeters! Instead of deep taproots, giant emergent trees grow sweeping triangular plank buttresses that act like structural steel gussets, anchoring the towering trunk against tropical storms.',
    funFact:
      'Mycorrhizal fungi woven around the shallow root mat recycle fallen leaves straight back into living roots within weeks.',
    engineeringNote:
      'Thin tension-compression flanges flare 4–6 m radially above shallow lateral roots (<0.5 m depth), increasing bending moment resistance by 3–5× with minimal woody biomass in nutrient-poor oxisol clay.',
  },
  {
    id: 'ac-04',
    number: 4,
    title: 'Leaf-Cutter Ant Fungus Metropolis',
    subtitle: 'Underground climate-controlled agriculture',
    category: 'Secret',
    x: 495,
    y: 985,
    tourZoom: 1.5,
    description:
      'Leaf-cutter ants (Atta) do not eat the leaves they harvest! Columns of workers carry fresh leaf discs down into ventilated underground vaults to feed a delicate white fungus (Leucoagaricus), which converts indigestible cellulose into nutritious fungal buds.',
    funFact:
      'A mature Atta colony moves up to 40 tonnes of soil and builds tall surface chimneys shaped to harness wind and convection for air conditioning.',
    engineeringNote:
      'Dual-chimney stack ventilation uses Venturi pressure differences across raised turrets (30–60 cm) to draw cool O₂-rich air into perimeter tunnels while exhausting metabolic CO₂ from central fungus chambers at ~25°C.',
  },
  {
    id: 'ac-05',
    number: 5,
    title: 'Submerged Várzea Root Nursery & Boto',
    subtitle: 'Seasonal floodplains where river dolphins hunt among trees',
    category: 'Daily Life',
    x: 1755,
    y: 935,
    tourZoom: 1.5,
    description:
      'Each wet season, Amazonian rivers swell by 8 to 12 meters, transforming dry forest into flooded várzea waterways. Pink boto river dolphins and fruit-eating tambaqui fish weave right between submerged tree trunks and tangled roots!',
    funFact:
      'Unlike ocean dolphins, the pink boto has unfused neck vertebrae so it can turn its head 90 degrees to maneuver around flooded forest branches.',
    engineeringNote:
      'Hydrological flood pulses (8–14 m annual amplitude) submerge >300,000 km² of floodplain; flood-adapted trees deploy lenticels and adventitious aquatic roots to sustain aerobic root respiration in hypoxic tannic water.',
  },
  {
    id: 'ac-06',
    number: 6,
    title: 'Understory Epiphyte & Bromeliad Pools',
    subtitle: 'Skyward ponds suspended high in the branches',
    category: 'Secret',
    x: 1275,
    y: 315,
    tourZoom: 1.65,
    description:
      'High above the river, overlapping rosette leaves of tank bromeliads catch rainwater to form miniature ponds in the treetops—entire self-contained ecosystems where poison-dart frog tadpoles, aquatic insects, and orchids thrive without ever touching the ground.',
    funFact:
      'A single giant canopy tree can host over 2,000 individual bromeliads and orchids, holding hundreds of liters of suspended sky-water.',
    engineeringNote:
      'Rosette phytotelmata ("plant-held waters") intercept 10–15% of canopy throughfall, creating micro-habitats with steep dissolved-oxygen gradients and specialized trichome scales that absorb dissolved nitrogen straight through leaves.',
  },
];

function createPeople(): Person[] {
  return [
    {
      id: 'ac-botanist',
      name: 'Dr. Clara Vasconcelos',
      role: 'Canopy Botanist',
      location: 'Upper Kapok Crown (42m)',
      thought: 'Measuring leaf stomatal conductance—this giant kapok is breathing a river into the sky!',
      x: 1152,
      y: 375,
      facing: -1,
      walkPhase: 0.3,
      coatColor: '#d98a3c',
      hatStyle: 'helmet',
      isSeated: true,
      holdingProp: 'scroll',
    },
    {
      id: 'ac-guardian',
      name: 'Kaua Tembé',
      role: 'Indigenous Forest Guardian',
      location: 'Kapok Buttress Trail',
      thought: 'The Samaúma tree connects sky, soil, and river—protecting its roots protects the rains.',
      x: 1268,
      y: FLOOR_Y - 2,
      facing: -1,
      walkPhase: 0.9,
      coatColor: '#8c4b32',
      hatStyle: 'laurel',
      holdingProp: 'none',
    },
    {
      id: 'ac-entomologist',
      name: 'Prof. Mateus Lima',
      role: 'Entomologist',
      location: 'Atta Ant Mound',
      thought: 'Remarkable chimney airflow! Fresh oxygen sinks down the outer tunnels to feed the fungus gardens.',
      x: 695,
      y: FLOOR_Y - 2,
      facing: -1,
      walkPhase: 0,
      coatColor: '#6f7d58',
      hatStyle: 'cap',
      hatColor: '#4c573c',
      isSeated: true,
      holdingProp: 'scroll',
    },
    {
      id: 'ac-hydrologist',
      name: 'Marina Albuquerque',
      role: 'River Hydrologist',
      location: 'Várzea Wooden Canoe',
      thought: 'Flood pulse rising smoothly—pink botos are already patrolling between the submerged roots.',
      x: 1935,
      y: BASE_WATER_Y - 4,
      facing: -1,
      walkPhase: 0.2,
      coatColor: '#4c7b88',
      hatStyle: 'sailor',
      isSeated: true,
      holdingProp: 'oar',
    },
    {
      id: 'ac-photographer',
      name: 'Rafael Nogueira',
      role: 'Wildlife Photographer',
      location: 'Understory Canopy Platform',
      thought: 'Holding steady for a clean frame of scarlet macaws gliding past the bromeliad gardens.',
      x: 618,
      y: 492,
      facing: 1,
      walkPhase: 0,
      coatColor: '#5c5243',
      hatStyle: 'cap',
      hatColor: '#3a342b',
      isSeated: true,
    },
    {
      id: 'ac-soil',
      name: 'Dr. Beatriz Ferreira',
      role: 'Soil Ecologist',
      location: 'Shallow Root Transect',
      thought: 'Almost zero deep humus—mycorrhizal fungi hand nutrients straight from fallen leaves into the roots!',
      x: 842,
      y: FLOOR_Y - 2,
      facing: 1,
      walkPhase: 1.5,
      coatColor: '#a66d4f',
      hatStyle: 'bonnet',
      hatColor: '#d8c7a8',
      holdingProp: 'shovel',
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
  return `#${((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1)}`;
}

function samplePath(nodes: TunnelNode[], u: number): { x: number; y: number; angle: number } {
  const segCount = nodes.length - 1;
  const clamped = Math.max(0, Math.min(0.9999, u));
  const scaled = clamped * segCount;
  const idx = Math.floor(scaled);
  const frac = scaled - idx;
  const a = nodes[idx];
  const b = nodes[idx + 1];
  return {
    x: lerp(a.x, b.x, frac),
    y: lerp(a.y, b.y, frac),
    angle: Math.atan2(b.y - a.y, b.x - a.x),
  };
}

function drawLeafDome(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  baseFill: string,
  highlightFill: string,
  scallops = 9
) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i <= scallops; i++) {
    const a0 = Math.PI + (i / scallops) * Math.PI;
    const aMid = Math.PI + ((i + 0.5) / scallops) * Math.PI;
    const px = cx + Math.cos(a0) * rx;
    const py = cy + Math.sin(a0) * ry;
    if (i === 0) ctx.moveTo(px, py);
    if (i < scallops) {
      const mx = cx + Math.cos(aMid) * (rx * 1.07);
      const my = cy + Math.sin(aMid) * (ry * 1.12);
      const a1 = Math.PI + ((i + 1) / scallops) * Math.PI;
      const nx = cx + Math.cos(a1) * rx;
      const ny = cy + Math.sin(a1) * ry;
      ctx.quadraticCurveTo(mx, my, nx, ny);
    }
  }
  ctx.quadraticCurveTo(cx, cy + ry * 0.25, cx - rx, cy);
  ctx.closePath();

  const grad = ctx.createLinearGradient(cx, cy - ry, cx, cy + ry * 0.35);
  grad.addColorStop(0, highlightFill);
  grad.addColorStop(1, baseFill);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.45;
  ctx.stroke();

  // Vintage botanical leaf hatch lines inside dome
  ctx.strokeStyle = 'rgba(51, 40, 31, 0.16)';
  ctx.lineWidth = 0.9;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.arc(cx + i * rx * 0.28, cy - ry * 0.12, rx * 0.16, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }
  ctx.restore();
}

function drawMacaw(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  flap: number,
  facing: 1 | -1
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);

  const wingY = Math.sin(flap) * 10;

  // Tail streamer
  ctx.strokeStyle = '#c83e2b';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-8, 1);
  ctx.quadraticCurveTo(-22, 4 + wingY * 0.2, -32, 7);
  ctx.stroke();
  ctx.strokeStyle = '#336b9c';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-10, 2);
  ctx.lineTo(-27, 8);
  ctx.stroke();

  // Back wing
  ctx.fillStyle = '#3870a3';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-2, -1);
  ctx.quadraticCurveTo(-8, -14 + wingY, 8, -10 + wingY);
  ctx.lineTo(3, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Scarlet body
  ctx.fillStyle = '#d1432e';
  ctx.beginPath();
  ctx.ellipse(0, 0, 10, 4.5, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Front wing tip
  ctx.fillStyle = '#e0af38';
  ctx.beginPath();
  ctx.moveTo(-3, 0);
  ctx.quadraticCurveTo(3, -12 + wingY * 0.85, 11, -7 + wingY * 0.85);
  ctx.lineTo(5, 1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cream face & hooked beak
  ctx.fillStyle = '#f5ead6';
  ctx.beginPath();
  ctx.arc(8.5, -1.5, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2d241c';
  ctx.beginPath();
  ctx.moveTo(11, -2.5);
  ctx.quadraticCurveTo(15, -1.5, 12.5, 2);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawBromeliad(ctx: CanvasRenderingContext2D, x: number, y: number, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Rosette leaves
  const leaves = [-0.95, -0.55, -0.15, 0.25, 0.65, 1.0];
  for (const ang of leaves) {
    ctx.save();
    ctx.rotate(ang);
    ctx.fillStyle = '#6f9c54';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-4, -14, 0, -24);
    ctx.quadraticCurveTo(4, -14, 0, 0);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Tiny cyan rainwater pool inside rosette cup
  ctx.fillStyle = '#7fc7cd';
  ctx.beginPath();
  ctx.ellipse(0, -5, 5.5, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // Crimson central bract spike
  ctx.fillStyle = '#c84b3a';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-2, -6);
  ctx.lineTo(0, -18);
  ctx.lineTo(2, -6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawFlyingRivers(
  ctx: CanvasRenderingContext2D,
  elapsed: number,
  xylemIntensity: number,
  twilightBlend: number,
  vapor: VaporPuff[]
) {
  ctx.save();

  // Rising moisture vapor puffs from canopy
  for (const p of vapor) {
    const progress = p.life / p.maxLife;
    const fade = Math.sin(progress * Math.PI);
    const alpha = fade * (0.16 + xylemIntensity * 0.24) * (1 - twilightBlend * 0.35);
    ctx.fillStyle = xylemIntensity > 0.6 ? `rgba(182, 232, 238, ${alpha})` : `rgba(248, 246, 238, ${alpha})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sweeping Aerial "Flying River" streamlines curving over the canopy into rainclouds
  const riverAlpha = 0.14 + xylemIntensity * 0.44;
  ctx.strokeStyle = `rgba(104, 184, 198, ${riverAlpha})`;
  ctx.lineWidth = 2.2 + xylemIntensity * 1.4;
  ctx.lineCap = 'round';

  for (let band = 0; band < 4; band++) {
    const startX = 680 + band * 165;
    const baseY = 215 - band * 16;
    ctx.beginPath();
    ctx.moveTo(startX, baseY + 35);
    ctx.bezierCurveTo(
      startX + 90,
      baseY - 40,
      startX + 260,
      baseY - 75,
      startX + 540,
      baseY - 85 + Math.sin(elapsed * 0.8 + band) * 8
    );
    ctx.stroke();

    // Animated flowing chevron pulses along the aerial river arc
    const t = ((elapsed * 0.28 + band * 0.27) % 1);
    const px = lerp(startX, startX + 540, t);
    const py = lerp(baseY + 35, baseY - 85, Math.pow(t, 0.65)) - Math.sin(t * Math.PI) * 28;
    ctx.fillStyle = `rgba(128, 214, 226, ${riverAlpha + 0.15})`;
    ctx.beginPath();
    ctx.arc(px, py, 3.2 + xylemIntensity * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawSunShafts(ctx: CanvasRenderingContext2D, elapsed: number, twilightBlend: number) {
  ctx.save();
  const shaftAlpha = lerp(0.11, 0.05, twilightBlend);
  const topCol = twilightBlend > 0.5 ? `rgba(245, 178, 92, ${shaftAlpha})` : `rgba(255, 246, 205, ${shaftAlpha})`;
  const botCol = 'rgba(255, 246, 205, 0)';

  const shafts = [
    { x: 420, w: 95, lean: 140 },
    { x: 760, w: 120, lean: 165 },
    { x: 1180, w: 110, lean: 150 },
    { x: 1480, w: 90, lean: 130 },
  ];

  for (let i = 0; i < shafts.length; i++) {
    const s = shafts[i];
    const sway = Math.sin(elapsed * 0.4 + i) * 14;
    const grad = ctx.createLinearGradient(s.x, 260, s.x + s.lean, FLOOR_Y);
    grad.addColorStop(0, topCol);
    grad.addColorStop(1, botCol);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(s.x + sway, 260);
    ctx.lineTo(s.x + s.w + sway, 260);
    ctx.lineTo(s.x + s.w + s.lean + sway, FLOOR_Y);
    ctx.lineTo(s.x + s.lean + sway, FLOOR_Y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawCompanionForest(ctx: CanvasRenderingContext2D, elapsed: number, twilightBlend: number) {
  ctx.save();

  const bark = lerpHex('#6f5a47', '#4a3c34', twilightBlend);
  const darkLeaf = lerpHex('#40663d', '#233b2c', twilightBlend);
  const midLeaf = lerpHex('#557f4d', '#2f5039', twilightBlend);
  const lightLeaf = lerpHex('#6f995f', '#3d6346', twilightBlend);

  // Background distant canopy silhouette layer for rich rainforest depth
  const bgDomes = [
    [130, 470, 175, 95],
    [390, 440, 210, 110],
    [660, 475, 190, 95],
    [1410, 465, 205, 105],
    [1720, 455, 210, 110],
    [2010, 490, 185, 95],
  ];
  ctx.fillStyle = lerpHex('#97b090', '#405850', twilightBlend);
  for (const [bx, by, brx, bry] of bgDomes) {
    ctx.beginPath();
    ctx.ellipse(bx, by, brx, bry, 0, Math.PI, 0);
    ctx.fill();
  }

  // Left & Right understory/canopy companion trunks
  const trunks = [
    { x: 185, topY: 420, w: 42, botY: FLOOR_Y },
    { x: 455, topY: 450, w: 34, botY: FLOOR_Y },
    { x: 1470, topY: 440, w: 38, botY: FLOOR_Y + 25 },
    { x: 1750, topY: 490, w: 32, botY: FLOOR_Y + 90 },
  ];
  for (const tr of trunks) {
    ctx.fillStyle = bark;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(tr.x - tr.w * 0.42, tr.topY);
    ctx.lineTo(tr.x + tr.w * 0.42, tr.topY);
    ctx.quadraticCurveTo(tr.x + tr.w * 0.52, (tr.topY + tr.botY) * 0.5, tr.x + tr.w * 0.72, tr.botY);
    ctx.lineTo(tr.x - tr.w * 0.72, tr.botY);
    ctx.quadraticCurveTo(tr.x - tr.w * 0.52, (tr.topY + tr.botY) * 0.5, tr.x - tr.w * 0.42, tr.topY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Understory canopy domes
  drawLeafDome(ctx, 195, 435, 165, 95, darkLeaf, midLeaf, 8);
  drawLeafDome(ctx, 465, 455, 180, 92, darkLeaf, lightLeaf, 8);
  drawLeafDome(ctx, 1485, 445, 175, 92, darkLeaf, midLeaf, 8);
  drawLeafDome(ctx, 1760, 490, 160, 86, darkLeaf, lightLeaf, 7);

  // Wooden observation platform for Wildlife Photographer (x=575..660, y=492)
  ctx.fillStyle = '#8b6848';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.fillRect(572, 492, 92, 10);
  ctx.strokeRect(572, 492, 92, 10);
  // Support braces
  ctx.beginPath();
  ctx.moveTo(582, 502);
  ctx.lineTo(475, 555);
  ctx.moveTo(652, 502);
  ctx.lineTo(745, 540);
  ctx.stroke();

  // Swaying hanging lianas (woody jungle vines)
  const lianas = [
    { x: 315, topY: 430, len: 310, phase: 0.4 },
    { x: 525, topY: 445, len: 295, phase: 1.5 },
    { x: 840, topY: 365, len: 365, phase: 2.2 },
    { x: 1320, topY: 385, len: 345, phase: 0.9 },
    { x: 1585, topY: 440, len: 295, phase: 2.8 },
  ];
  ctx.strokeStyle = lerpHex('#5a4b38', '#393028', twilightBlend);
  ctx.lineWidth = 2.6;
  for (const l of lianas) {
    const sway = Math.sin(elapsed * 0.9 + l.phase) * 9;
    ctx.beginPath();
    ctx.moveTo(l.x, l.topY);
    ctx.bezierCurveTo(
      l.x - 14 + sway * 0.4,
      l.topY + l.len * 0.35,
      l.x + 16 + sway * 0.8,
      l.topY + l.len * 0.7,
      l.x + sway,
      l.topY + l.len
    );
    ctx.stroke();

    // Small vine leaves
    ctx.fillStyle = midLeaf;
    for (let k = 1; k <= 4; k++) {
      const ly = l.topY + k * (l.len * 0.21);
      const lx = l.x + Math.sin(k * 1.4) * 5 + sway * (k * 0.2);
      ctx.beginPath();
      ctx.ellipse(lx + (k % 2 === 0 ? 5 : -5), ly, 5, 2.5, k % 2 === 0 ? 0.5 : -0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Forest floor understory ferns & giant Monstera / palm fronds
  const ferns = [110, 290, 745, 1345, 1415];
  for (const fx of ferns) {
    for (let f = -2; f <= 2; f++) {
      ctx.save();
      ctx.translate(fx, FLOOR_Y);
      ctx.rotate(f * 0.36);
      ctx.fillStyle = midLeaf;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-5, -26, 0, -44);
      ctx.quadraticCurveTo(5, -26, 0, 0);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  ctx.restore();
}

function drawKapokCanopy(ctx: CanvasRenderingContext2D, elapsed: number, twilightBlend: number) {
  ctx.save();

  const trunkColor = lerpHex('#9c866e', '#5d5044', twilightBlend);
  const trunkShadow = lerpHex('#7d6954', '#493e34', twilightBlend);
  const darkLeaf = lerpHex('#3d683b', '#223d2a', twilightBlend);
  const midLeaf = lerpHex('#56854d', '#31543a', twilightBlend);
  const brightLeaf = lerpHex('#77a663', '#426b4a', twilightBlend);

  // 1. Towering Central Giant Kapok (Ceiba) Trunk (x=1030, y=245..800)
  const trunkGrad = ctx.createLinearGradient(KAPOK_X - 42, 0, KAPOK_X + 42, 0);
  trunkGrad.addColorStop(0, trunkShadow);
  trunkGrad.addColorStop(0.45, trunkColor);
  trunkGrad.addColorStop(1, trunkShadow);

  ctx.fillStyle = trunkGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(KAPOK_X - 24, 248);
  ctx.lineTo(KAPOK_X + 24, 248);
  ctx.quadraticCurveTo(KAPOK_X + 34, 540, KAPOK_X + 52, FLOOR_Y);
  ctx.lineTo(KAPOK_X - 52, FLOOR_Y);
  ctx.quadraticCurveTo(KAPOK_X - 34, 540, KAPOK_X - 24, 248);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Subtle vertical bark fissures
  ctx.strokeStyle = 'rgba(51, 40, 31, 0.25)';
  ctx.lineWidth = 1;
  for (let bx = -20; bx <= 20; bx += 10) {
    ctx.beginPath();
    ctx.moveTo(KAPOK_X + bx, 280);
    ctx.lineTo(KAPOK_X + bx * 1.4, FLOOR_Y - 35);
    ctx.stroke();
  }

  // 2. Sweeping Emergent Kapok Boughs
  const boughs = [
    { x1: KAPOK_X - 18, y1: 315, cx: 880, cy: 295, x2: 715, y2: 275, w: 18 },
    { x1: KAPOK_X + 18, y1: 300, cx: 1180, cy: 280, x2: 1355, y2: 268, w: 18 },
    { x1: KAPOK_X - 22, y1: 425, cx: 885, cy: 435, x2: 735, y2: 445, w: 14 },
    { x1: KAPOK_X + 22, y1: 390, cx: 1150, cy: 365, x2: 1295, y2: 345, w: 14 },
  ];
  for (const b of boughs) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = b.w + 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(b.x1, b.y1);
    ctx.quadraticCurveTo(b.cx, b.cy, b.x2, b.y2);
    ctx.stroke();

    ctx.strokeStyle = trunkColor;
    ctx.lineWidth = b.w - 1;
    ctx.beginPath();
    ctx.moveTo(b.x1, b.y1);
    ctx.quadraticCurveTo(b.cx, b.cy, b.x2, b.y2);
    ctx.stroke();
  }

  // 3. Plank Buttress Roots (Thin triangular architectural fins at base!)
  const buttresses = [
    { topY: 665, footX: KAPOK_X - 185, innerX: KAPOK_X - 40, side: -1 },
    { topY: 705, footX: KAPOK_X - 115, innerX: KAPOK_X - 18, side: -1 },
    { topY: 655, footX: KAPOK_X + 195, innerX: KAPOK_X + 42, side: 1 },
    { topY: 700, footX: KAPOK_X + 118, innerX: KAPOK_X + 18, side: 1 },
  ];
  for (const bt of buttresses) {
    ctx.fillStyle = bt.side === -1 ? trunkColor : trunkShadow;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(bt.innerX, bt.topY);
    ctx.quadraticCurveTo(
      lerp(bt.innerX, bt.footX, 0.55),
      lerp(bt.topY, FLOOR_Y, 0.72),
      bt.footX,
      FLOOR_Y + 4
    );
    ctx.lineTo(bt.innerX, FLOOR_Y + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // 4. Layered Emergent Kapok Foliage Crown (50m)
  drawLeafDome(ctx, 770, 270, 165, 86, darkLeaf, midLeaf, 8);
  drawLeafDome(ctx, 1285, 265, 170, 88, darkLeaf, midLeaf, 8);
  drawLeafDome(ctx, 900, 240, 185, 96, midLeaf, brightLeaf, 9);
  drawLeafDome(ctx, 1155, 238, 185, 96, midLeaf, brightLeaf, 9);
  drawLeafDome(ctx, 1030, 210, 210, 108, midLeaf, brightLeaf, 10);

  // Mid-canopy sloth clinging upside-down beneath left bough (x=765, y=446)
  ctx.save();
  ctx.translate(768, 446 + Math.sin(elapsed * 0.7) * 1.2);
  ctx.fillStyle = '#8b7e6b';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  // Curved sloth body hanging under branch
  ctx.beginPath();
  ctx.ellipse(0, 11, 13, 7, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Clinging arms
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-7, 7);
  ctx.lineTo(-9, -3);
  ctx.moveTo(7, 7);
  ctx.lineTo(8, -3);
  ctx.stroke();
  // Sleepy face
  ctx.fillStyle = '#ded2be';
  ctx.beginPath();
  ctx.arc(10, 10, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Mid-canopy monkey silhouette perched on right bough (x=1260, y=342)
  ctx.save();
  const monkeyBob = Math.sin(elapsed * 2.2) * 2;
  ctx.translate(1258, 341 + monkeyBob);
  ctx.fillStyle = '#5c4632';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1;
  // Prehensile curling tail
  ctx.beginPath();
  ctx.moveTo(6, -4);
  ctx.bezierCurveTo(18, -14, 22, -26, 12, -28);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, -6, 6, 8, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-2, -16, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // High-branch Tank Bromeliads & Epiphytes
  drawBromeliad(ctx, 845, 290, 1.05);
  drawBromeliad(ctx, 1185, 272, 1.1);
  drawBromeliad(ctx, 1268, 342, 1.25);
  drawBromeliad(ctx, 915, 428, 0.95);

  // Gliding Scarlet Macaws above and beside the emergent crown
  const m1x = 610 + Math.sin(elapsed * 0.45) * 145;
  const m1y = 205 + Math.cos(elapsed * 0.9) * 18;
  drawMacaw(ctx, m1x, m1y, elapsed * 7.5, Math.cos(elapsed * 0.45) >= 0 ? 1 : -1);

  const m2x = 1435 + Math.cos(elapsed * 0.38) * 130;
  const m2y = 192 + Math.sin(elapsed * 0.85) * 16;
  drawMacaw(ctx, m2x, m2y, elapsed * 7.8 + 1.4, -Math.sin(elapsed * 0.38) >= 0 ? 1 : -1);

  ctx.restore();
}

function drawXylemOverlay(ctx: CanvasRenderingContext2D, elapsed: number, xylemIntensity: number) {
  ctx.save();

  const alpha = 0.2 + xylemIntensity * 0.72;

  // Translucent cutaway xylem conduit inside Kapok trunk
  ctx.fillStyle = `rgba(74, 168, 186, ${0.12 + xylemIntensity * 0.22})`;
  ctx.strokeStyle = `rgba(56, 148, 168, ${alpha})`;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(KAPOK_X - 15, 255, 30, FLOOR_Y - 245, 10);
  ctx.fill();
  ctx.stroke();

  // Vertical xylem vessel tubes
  const vesselOffsets = [-9, 0, 9];
  ctx.strokeStyle = `rgba(110, 224, 240, ${alpha * 0.8})`;
  ctx.lineWidth = 1.6;
  for (const vx of vesselOffsets) {
    ctx.beginPath();
    ctx.moveTo(KAPOK_X + vx, FLOOR_Y + 45);
    ctx.lineTo(KAPOK_X + vx, 250);
    ctx.stroke();
  }

  // Animated glowing cyan water droplets ascending roots -> trunk -> crown branches -> leaves!
  const dropCount = 18;
  for (let i = 0; i < dropCount; i++) {
    const lane = i % 3;
    const progress = ((elapsed * (0.28 + xylemIntensity * 0.24) + i / dropCount) % 1);
    let dx = KAPOK_X + vesselOffsets[lane];
    let dy = lerp(FLOOR_Y + 55, 200, progress);

    // Pull in from lateral roots at bottom
    if (progress < 0.14) {
      const rt = progress / 0.14;
      const rootSpread = (lane - 1) * 130;
      dx = lerp(KAPOK_X + rootSpread, KAPOK_X + vesselOffsets[lane], rt);
    } else if (progress > 0.78) {
      // Fan out into crown branches & transpire through leaves
      const bt = (progress - 0.78) / 0.22;
      const crownSpread = (lane - 1) * 185;
      dx = lerp(KAPOK_X + vesselOffsets[lane], KAPOK_X + crownSpread, bt);
      dy -= bt * 24;
    }

    ctx.fillStyle = `rgba(128, 245, 255, ${alpha})`;
    ctx.beginPath();
    ctx.arc(dx, dy, 2.8 + xylemIntensity * 2.1, 0, Math.PI * 2);
    ctx.fill();

    // Subtle droplet tail
    ctx.strokeStyle = `rgba(170, 250, 255, ${alpha * 0.65})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(dx, dy);
    ctx.lineTo(dx, dy + 11);
    ctx.stroke();
  }

  ctx.restore();
}

function drawSoilAndAntMetropolis(
  ctx: CanvasRenderingContext2D,
  elapsed: number,
  antXrayIntensity: number,
  twilightBlend: number
) {
  ctx.save();

  // 1. Stratified Earth Cutaway (Left/Center x=0..1580, sloping down into river bank)
  // Deep laterite clay layer (y: 1085..1250)
  ctx.fillStyle = lerpHex('#75533e', '#4c362a', twilightBlend);
  ctx.fillRect(0, 1085, WORLD_W, WORLD_H - 1085);

  // Main Amazonian Oxisol Red-Ochre Soil (y: 836..1085)
  const oxisolGrad = ctx.createLinearGradient(0, 836, 0, 1085);
  oxisolGrad.addColorStop(0, lerpHex('#a8724c', '#6e4a34', twilightBlend));
  oxisolGrad.addColorStop(1, lerpHex('#875b3f', '#573b2b', twilightBlend));
  ctx.fillStyle = oxisolGrad;
  ctx.beginPath();
  ctx.moveTo(0, 836);
  ctx.lineTo(1450, 836);
  ctx.quadraticCurveTo(1640, 910, 1840, 1045);
  ctx.lineTo(WORLD_W, 1085);
  ctx.lineTo(WORLD_W, 1110);
  ctx.lineTo(0, 1110);
  ctx.closePath();
  ctx.fill();

  // Thin dark humus topsoil band (y: 798..836)
  ctx.fillStyle = lerpHex('#4d3927', '#2f2318', twilightBlend);
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y);
  ctx.lineTo(1400, FLOOR_Y);
  ctx.quadraticCurveTo(1560, 835, 1740, 965);
  ctx.lineTo(1740, 1002);
  ctx.quadraticCurveTo(1545, 868, 1395, 836);
  ctx.lineTo(0, 836);
  ctx.closePath();
  ctx.fill();

  // Surface ink line along forest floor & sloping riverbank
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y);
  ctx.lineTo(1400, FLOOR_Y);
  ctx.quadraticCurveTo(1560, 835, 1740, 965);
  ctx.quadraticCurveTo(1920, 1065, WORLD_W, 1085);
  ctx.stroke();

  // 2. Shallow Fibrous Feeder Root Mat & Mycorrhizal Fungal Web (x=760..1360, y=804..878)
  ctx.strokeStyle = lerpHex('#73583c', '#4b3928', twilightBlend);
  ctx.lineWidth = 2.2;
  for (let r = -6; r <= 6; r++) {
    const startX = KAPOK_X + r * 26;
    const endX = KAPOK_X + r * 55;
    ctx.beginPath();
    ctx.moveTo(startX, FLOOR_Y + 2);
    ctx.quadraticCurveTo(
      lerp(startX, endX, 0.5),
      FLOOR_Y + 34 + Math.abs(r) * 2.5,
      endX,
      FLOOR_Y + 46 + (Math.abs(r) % 3) * 11
    );
    ctx.stroke();
  }
  // Mycorrhizal cream-white threads (glowing cyan-green at twilight!)
  ctx.strokeStyle =
    twilightBlend > 0.35
      ? `rgba(118, 240, 200, ${0.28 + twilightBlend * 0.55})`
      : 'rgba(235, 224, 196, 0.48)';
  ctx.lineWidth = 1;
  for (let m = 0; m < 16; m++) {
    const mx = 790 + m * 34;
    const my = FLOOR_Y + 22 + (m % 4) * 11;
    ctx.beginPath();
    ctx.moveTo(mx, my);
    ctx.bezierCurveTo(mx + 14, my + 8, mx + 22, my - 5, mx + 36, my + 6);
    ctx.stroke();
  }

  // 3. Leaf-Cutter Ant (*Atta*) Mound Chimneys & Subterranean Metropolis (x=190..820)
  // Surface ventilation turrets / soil mounds
  const turrets = [
    { x: 372, h: 24, w: 38 },
    { x: 495, h: 36, w: 48 },
    { x: 615, h: 22, w: 34 },
  ];
  for (const t of turrets) {
    ctx.fillStyle = lerpHex('#9c6946', '#67452e', twilightBlend);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(t.x - t.w * 0.5, FLOOR_Y);
    ctx.lineTo(t.x - 9, FLOOR_Y - t.h);
    ctx.lineTo(t.x + 9, FLOOR_Y - t.h);
    ctx.lineTo(t.x + t.w * 0.5, FLOOR_Y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Subterranean Tunnel Network
  const tunnelFill = lerpHex('#3d2b1f', '#241912', twilightBlend);
  const tunnelRim = `rgba(232, 182, 108, ${0.15 + antXrayIntensity * 0.65})`;

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const path of ANT_PATHS) {
    // Outer X-ray glow when toggled
    if (antXrayIntensity > 0.35) {
      ctx.strokeStyle = tunnelRim;
      ctx.lineWidth = 22;
      ctx.beginPath();
      path.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
      ctx.stroke();
    }
    // Excavated dark soil tunnel core
    ctx.strokeStyle = tunnelFill;
    ctx.lineWidth = 15;
    ctx.beginPath();
    path.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
    ctx.stroke();
  }

  // Vaulted Fungus-Farming Chambers
  for (const ch of FUNGUS_CHAMBERS) {
    if (antXrayIntensity > 0.35) {
      ctx.fillStyle = `rgba(240, 198, 122, ${0.16 + antXrayIntensity * 0.25})`;
      ctx.beginPath();
      ctx.ellipse(ch.x, ch.y, ch.rx + 8, ch.ry + 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = tunnelFill;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(ch.x, ch.y, ch.rx, ch.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Spongy White *Leucoagaricus* Fungus Garden inside chamber!
    const glowBoost = twilightBlend * 0.35 + antXrayIntensity * 0.35;
    ctx.fillStyle =
      twilightBlend > 0.45
        ? `rgba(176, 245, 220, ${0.75 + glowBoost * 0.25})`
        : `rgba(244, 236, 214, ${0.86 + glowBoost * 0.14})`;
    ctx.beginPath();
    for (let b = -3; b <= 3; b++) {
      const bx = ch.x + b * (ch.rx * 0.2);
      const by = ch.y + 4 - Math.abs(b % 2) * 5;
      ctx.arc(bx, by, ch.ry * 0.38, 0, Math.PI * 2);
    }
    ctx.fill();

    // Porous coral texture dots on fungal comb
    ctx.fillStyle = 'rgba(130, 112, 86, 0.35)';
    for (let d = -4; d <= 4; d++) {
      ctx.beginPath();
      ctx.arc(ch.x + d * (ch.rx * 0.14), ch.y + (d % 2) * 5, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Animated Ventilation Airflow Currents (when Ant Colony Cam X-Ray is bright!)
  if (antXrayIntensity > 0.35) {
    const airAlpha = antXrayIntensity * 0.72;
    // Cool O2 sinking down left & right outer chimneys
    ctx.strokeStyle = `rgba(116, 206, 218, ${airAlpha})`;
    ctx.lineWidth = 2;
    for (const ax of [372, 615]) {
      const dropY = 785 + ((elapsed * 55 + ax) % 145);
      ctx.beginPath();
      ctx.moveTo(ax, dropY - 18);
      ctx.lineTo(ax, dropY);
      ctx.lineTo(ax - 5, dropY - 6);
      ctx.moveTo(ax, dropY);
      ctx.lineTo(ax + 5, dropY - 6);
      ctx.stroke();
    }
    // Warm CO2 rising up central tall turret (x=495)
    ctx.strokeStyle = `rgba(235, 146, 72, ${airAlpha})`;
    for (let k = 0; k < 2; k++) {
      const riseY = 1015 - ((elapsed * 60 + k * 120) % 275);
      ctx.beginPath();
      ctx.moveTo(495, riseY + 18);
      ctx.lineTo(495, riseY);
      ctx.lineTo(490, riseY + 6);
      ctx.moveTo(495, riseY);
      ctx.lineTo(500, riseY + 6);
      ctx.stroke();
    }
  }

  // Marching Leaf-Cutter Worker Ants carrying green leaf fragments!
  for (let pIdx = 0; pIdx < ANT_PATHS.length; pIdx++) {
    const path = ANT_PATHS[pIdx];
    const antCount = pIdx === 2 ? 4 : 7;
    for (let a = 0; a < antCount; a++) {
      const u = ((elapsed * 0.11 + a / antCount + pIdx * 0.19) % 1);
      const pos = samplePath(path, u);
      ctx.save();
      ctx.translate(pos.x, pos.y);
      ctx.rotate(pos.angle);
      // Tiny rust-red ant body
      ctx.fillStyle = '#9c3b24';
      ctx.beginPath();
      ctx.ellipse(-2.5, 0, 2.2, 1.3, 0, 0, Math.PI * 2);
      ctx.ellipse(1.5, 0, 1.8, 1.2, 0, 0, Math.PI * 2);
      ctx.fill();
      // Bright green leaf sail held overhead!
      ctx.fillStyle = '#6da649';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.ellipse(0, -4.5, 4.2, 2.6, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  // Bioluminescent Forest-Floor & Soil Fungi during Tropical Twilight
  if (twilightBlend > 0.15) {
    const bioAlpha = twilightBlend * (0.72 + Math.sin(elapsed * 3.1) * 0.18);
    const bioClusters = [
      { x: 235, y: FLOOR_Y - 2 },
      { x: 895, y: FLOOR_Y + 26 },
      { x: 1145, y: FLOOR_Y + 32 },
      { x: 1350, y: FLOOR_Y - 2 },
    ];
    for (const bc of bioClusters) {
      ctx.fillStyle = `rgba(98, 245, 206, ${bioAlpha * 0.28})`;
      ctx.beginPath();
      ctx.arc(bc.x, bc.y - 6, 18, 0, Math.PI * 2);
      ctx.fill();
      for (let m = -1; m <= 1; m++) {
        ctx.fillStyle = `rgba(136, 255, 224, ${bioAlpha})`;
        ctx.beginPath();
        ctx.arc(bc.x + m * 6, bc.y - 6 - Math.abs(m), 3.4, Math.PI, 0);
        ctx.fill();
      }
    }
  }

  ctx.restore();
}

function drawVarzeaRiverbed(
  ctx: CanvasRenderingContext2D,
  elapsed: number,
  waterY: number,
  floodBlend: number,
  twilightBlend: number,
  bubbles: RiverBubble[]
) {
  ctx.save();

  const riverX = 1435;
  const riverW = WORLD_W - riverX;

  // Clip water neatly above the sloping riverbank & riverbed
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(1400, FLOOR_Y);
  ctx.quadraticCurveTo(1560, 835, 1740, 965);
  ctx.quadraticCurveTo(1920, 1065, WORLD_W, 1085);
  ctx.lineTo(WORLD_W, 700);
  ctx.lineTo(1400, 700);
  ctx.closePath();
  ctx.clip();

  const topWater = lerpHex('#8cb5ad', '#48686a', twilightBlend);
  const botWater = lerpHex('#5b7c74', '#2d4547', twilightBlend);
  drawWaterBand(ctx, riverX, waterY, riverW, 1110 - waterY, elapsed, topWater, botWater);
  ctx.restore();

  // Submerged & Flooded *Várzea* Trees and Tangled Root Nursery (x=1510..1860)
  const treeSpecs = [
    { x: 1555, baseY: 855, topY: 575, w: 22 },
    { x: 1715, baseY: 945, topY: 615, w: 26 },
  ];
  for (const vt of treeSpecs) {
    ctx.fillStyle = lerpHex('#6f5843', '#493a2d', twilightBlend);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(vt.x - vt.w * 0.4, vt.topY);
    ctx.lineTo(vt.x + vt.w * 0.4, vt.topY);
    ctx.lineTo(vt.x + vt.w * 0.75, vt.baseY);
    ctx.lineTo(vt.x - vt.w * 0.75, vt.baseY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tangled stilt & aerial roots weaving into the river water
    ctx.strokeStyle = lerpHex('#5a4635', '#3c2e24', twilightBlend);
    ctx.lineWidth = 2.6;
    for (let r = -3; r <= 3; r++) {
      ctx.beginPath();
      ctx.moveTo(vt.x + r * 4, vt.baseY - 68);
      ctx.bezierCurveTo(
        vt.x + r * 20,
        vt.baseY - 22,
        vt.x + r * 14,
        vt.baseY + 26,
        vt.x + r * 26,
        vt.baseY + 66
      );
      ctx.stroke();
    }

    drawLeafDome(
      ctx,
      vt.x,
      vt.topY + 12,
      105,
      58,
      lerpHex('#436d40', '#253f2c', twilightBlend),
      lerpHex('#628f56', '#36583e', twilightBlend),
      6
    );
  }

  // Swimming Pink *Boto* Amazon River Dolphin weaving among submerged roots!
  const botoX = 1835 + Math.sin(elapsed * 0.52) * 145;
  const botoY = Math.max(waterY + 42, 925) + Math.sin(elapsed * 1.04) * 24;
  const botoDir = Math.cos(elapsed * 0.52) >= 0 ? 1 : -1;
  const botoPitch = Math.cos(elapsed * 1.04) * 0.16 * botoDir;

  ctx.save();
  ctx.translate(botoX, botoY);
  ctx.scale(botoDir, 1);
  ctx.rotate(botoPitch);

  // Pink river dolphin body
  ctx.fillStyle = '#e7a9ad';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(32, 0); // Long slender snout tip
  ctx.quadraticCurveTo(18, -3, 12, -9); // Bulbous melon forehead
  ctx.bezierCurveTo(-2, -14, -22, -10, -38, -2); // Back & low dorsal ridge
  ctx.lineTo(-50, -9); // Tail fluke top
  ctx.lineTo(-46, 0);
  ctx.lineTo(-50, 9); // Tail fluke bottom
  ctx.lineTo(-38, 3);
  ctx.bezierCurveTo(-18, 12, 8, 9, 20, 3);
  ctx.lineTo(32, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Pectoral flipper
  ctx.fillStyle = '#dca0a4';
  ctx.beginPath();
  ctx.moveTo(4, 3);
  ctx.quadraticCurveTo(-2, 16, -12, 11);
  ctx.lineTo(-4, 3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Eye
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(13, -3, 1.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Weaving schools of silver-gold Tambaqui & Tetra fish
  for (let f = 0; f < 7; f++) {
    const fx = 1615 + ((elapsed * (26 + f * 4) + f * 75) % 480);
    const fy = Math.max(waterY + 26, 895) + (f % 3) * 28 + Math.sin(elapsed * 2.2 + f) * 6;
    ctx.save();
    ctx.translate(fx, fy);
    ctx.fillStyle = f % 2 === 0 ? '#cad4c2' : '#d8b66c';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-7, 0);
    ctx.lineTo(-12, -3.5);
    ctx.lineTo(-12, 3.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Rising underwater river bubbles
  for (const b of bubbles) {
    if (b.y > waterY + 4) {
      const alpha = (1 - b.life / b.maxLife) * 0.55;
      ctx.strokeStyle = `rgba(235, 250, 248, ${alpha})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Carved Wooden Amazonian Canoe floating at waterY (x ~ 1935)
  const canoeBob = Math.sin(elapsed * 1.8) * 2.2;
  ctx.save();
  ctx.translate(1935, waterY + canoeBob);
  ctx.fillStyle = '#8b6343';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-58, -5);
  ctx.quadraticCurveTo(0, 14, 58, -5);
  ctx.lineTo(48, 8);
  ctx.quadraticCurveTo(0, 18, -48, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hydrologist depth-sounding plumb line dangling into the flooded channel
  ctx.strokeStyle = 'rgba(240, 232, 210, 0.75)';
  ctx.lineWidth = 1;
  ctx.setLineDash([3, 3]);
  ctx.beginPath();
  ctx.moveTo(-32, 2);
  ctx.lineTo(-32, 65 + floodBlend * 35);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  ctx.restore();
}

function drawPeopleDetails(ctx: CanvasRenderingContext2D, s: AmazonCanopyState, elapsed: number) {
  ctx.save();

  const botanist = s.people.find((p) => p.id === 'ac-botanist');
  if (botanist) {
    // Climbing harness rope from upper Kapok branch (x=1152, y=282)
    ctx.strokeStyle = '#c49d56';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(1152, 284);
    ctx.lineTo(botanist.x, botanist.y - 20);
    ctx.stroke();
    // Safety belay loop at waist
    ctx.strokeStyle = '#d45c3c';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(botanist.x - 4, botanist.y - 10);
    ctx.lineTo(botanist.x + 4, botanist.y - 10);
    ctx.stroke();
  }

  const photog = s.people.find((p) => p.id === 'ac-photographer');
  if (photog) {
    // Telephoto camera on wooden tripod aiming up toward macaws
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(photog.x + 12, photog.y - 14);
    ctx.lineTo(photog.x + 7, photog.y);
    ctx.moveTo(photog.x + 12, photog.y - 14);
    ctx.lineTo(photog.x + 18, photog.y);
    ctx.stroke();
    ctx.fillStyle = '#332c26';
    ctx.save();
    ctx.translate(photog.x + 12, photog.y - 15);
    ctx.rotate(-0.42);
    ctx.fillRect(-3, -3, 12, 5);
    ctx.restore();
  }

  const ento = s.people.find((p) => p.id === 'ac-entomologist');
  if (ento) {
    // Field sketchpad & magnifying glass by the ant mound
    ctx.fillStyle = '#f5eedc';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.fillRect(ento.x - 16, ento.y - 10, 10, 7);
    ctx.strokeRect(ento.x - 16, ento.y - 10, 10, 7);
  }

  const guardian = s.people.find((p) => p.id === 'ac-guardian');
  if (guardian) {
    // Tall carved wooden walking staff
    ctx.strokeStyle = '#5c422c';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(guardian.x + guardian.facing * 7, guardian.y);
    ctx.lineTo(guardian.x + guardian.facing * 6, guardian.y - 26);
    ctx.stroke();
  }

  // Subtle ambient breath / insect pulse on twilight fireflies
  if (s.twilightBlend > 0.1) {
    for (let i = 0; i < 24; i++) {
      const fx = 220 + ((i * 197 + Math.sin(elapsed * 0.6 + i) * 65) % 1750);
      const fy = 260 + ((i * 131 + Math.cos(elapsed * 0.8 + i * 1.3) * 45) % 520);
      const pulse = (0.4 + 0.6 * Math.abs(Math.sin(elapsed * 2.5 + i * 1.7))) * s.twilightBlend;
      ctx.fillStyle = `rgba(244, 232, 118, ${pulse * 0.25})`;
      ctx.beginPath();
      ctx.arc(fx, fy, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(252, 246, 156, ${pulse})`;
      ctx.beginPath();
      ctx.arc(fx, fy, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

export const amazonCanopyScene: SceneDefinition = {
  id: 'amazon-canopy',
  title: 'Amazon Vertical Canopy',
  shortTitle: 'AMAZON CANOPY',
  continent: 'south-america',
  country: 'Brazil',
  categories: ['Ecology', 'Earth Science'],
  sortOrder: 41,
  emblemSvg: `<svg viewBox="0 0 180 90" width="100%" height="90" style="display:block"><rect width="180" height="90" fill="#d2dfd1"/><path d="M90 22 L90 66" stroke="#6f5a47" stroke-width="8"/><path d="M90 54 L68 66 L90 66 M90 54 L112 66 L90 66" fill="#7d6954" stroke="#33281f" stroke-width="1"/><ellipse cx="90" cy="24" rx="44" ry="15" fill="#4d7349" stroke="#33281f" stroke-width="1.2"/><ellipse cx="64" cy="28" rx="22" ry="10" fill="#638c5b" stroke="#33281f" stroke-width="1"/><ellipse cx="116" cy="28" rx="22" ry="10" fill="#638c5b" stroke="#33281f" stroke-width="1"/><rect x="0" y="66" width="122" height="24" fill="#875b3f"/><ellipse cx="44" cy="79" rx="18" ry="7" fill="#f0e7d0" stroke="#33281f" stroke-width="1"/><path d="M122 66 L180 66 L180 90 L122 90 Z" fill="#6d9891"/><path d="M144 77 Q156 71 168 77 Q156 82 144 77 Z" fill="#e7a9ad" stroke="#33281f" stroke-width="0.9"/><path d="M100 13 Q125 6 154 9" fill="none" stroke="#8cbec8" stroke-width="2" stroke-dasharray="4 3"/></svg>`,
  era: 'Living Ecosystem · Present',
  location: 'Amazon Basin, Brazil',
  tagline:
    'From submerged river roots and underground leaf-cutter ant farms to 50m emergent kapok trees powering aerial flying rivers.',
  palette: ['#d2dfd1', '#4d7349', '#6d9891'],
  worldWidth: WORLD_W,
  worldHeight: WORLD_H,
  defaultFocus: { x: 1100, y: 640, zoom: 0.72 },
  callouts: CALLOUTS,
  actions: [
    {
      id: 'toggle-flood',
      label: 'Seasonal Flood Pulse',
      description: 'Smoothly raise the Amazon river várzea water level into the lower forest floor & roots.',
      icon: 'water',
      isActive: (s) => Boolean((s as unknown as AmazonCanopyState).floodMode),
    },
    {
      id: 'toggle-xylem',
      label: 'Xylem & Flying-River Cycle',
      description: 'Illuminate upward tree water transport and aerial moisture plumes rising into clouds.',
      icon: 'wind',
      isActive: (s) => Boolean((s as unknown as AmazonCanopyState).xylemMode),
    },
    {
      id: 'toggle-ants',
      label: 'Ant Colony Cam X-Ray',
      description: 'Highlight subterranean ant tunnels, air-ventilation currents & glowing fungus chambers.',
      icon: 'heat',
      isActive: (s) => Boolean((s as unknown as AmazonCanopyState).antXrayMode),
    },
    {
      id: 'toggle-twilight',
      label: 'Tropical Twilight Canopy',
      description: 'Shift into golden-indigo dusk with glowing fireflies & bioluminescent fungi underground.',
      icon: 'moon',
      isActive: (s) => Boolean((s as unknown as AmazonCanopyState).twilightMode),
    },
  ],
  createState: () => {
    const state: AmazonCanopyState = {
      floodMode: false,
      xylemMode: true,
      antXrayMode: true,
      twilightMode: false,
      floodBlend: 0,
      xylemIntensity: 1,
      antXrayIntensity: 1,
      twilightBlend: 0,
      waterY: BASE_WATER_Y,
      vapor: [],
      bubbles: [],
      people: createPeople(),
    };
    return state as unknown as Record<string, unknown>;
  },
  triggerAction: (raw, actionId) => {
    const s = raw as unknown as AmazonCanopyState;
    if (actionId === 'toggle-flood') {
      s.floodMode = !s.floodMode;
      soundEngine.playSteam();
    } else if (actionId === 'toggle-xylem') {
      s.xylemMode = !s.xylemMode;
      soundEngine.playClick();
    } else if (actionId === 'toggle-ants') {
      s.antXrayMode = !s.antXrayMode;
      soundEngine.playClick();
    } else if (actionId === 'toggle-twilight') {
      s.twilightMode = !s.twilightMode;
      soundEngine.playBell();
    }
  },
  getPeople: (raw) => (raw as unknown as AmazonCanopyState).people,
  update: (raw, dt, elapsed) => {
    const s = raw as unknown as AmazonCanopyState;

    s.floodBlend += ((s.floodMode ? 1 : 0) - s.floodBlend) * Math.min(1, dt * 1.4);
    s.xylemIntensity += ((s.xylemMode ? 1 : 0.22) - s.xylemIntensity) * Math.min(1, dt * 2.4);
    s.antXrayIntensity += ((s.antXrayMode ? 1 : 0.2) - s.antXrayIntensity) * Math.min(1, dt * 2.4);
    s.twilightBlend += ((s.twilightMode ? 1 : 0) - s.twilightBlend) * Math.min(1, dt * 1.5);
    s.waterY = BASE_WATER_Y - s.floodBlend * FLOOD_RISE;

    // Emit transpiration vapor plumes rising off the emergent canopy into clouds
    if (s.vapor.length < 48 && Math.random() < dt * (7 + s.xylemIntensity * 9)) {
      s.vapor.push({
        x: 730 + Math.random() * 600,
        y: 195 + Math.random() * 90,
        vx: 16 + Math.random() * 14,
        vy: -22 - Math.random() * 16,
        r: 8 + Math.random() * 10,
        life: 0,
        maxLife: 3.1 + Math.random() * 1.2,
      });
    }
    for (let i = s.vapor.length - 1; i >= 0; i--) {
      const p = s.vapor[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += dt * 5.5;
      if (p.life >= p.maxLife) s.vapor.splice(i, 1);
    }

    // Emit subtle underwater bubbles around submerged roots & pink boto
    if (s.bubbles.length < 24 && Math.random() < dt * 5) {
      s.bubbles.push({
        x: 1580 + Math.random() * 440,
        y: Math.max(s.waterY + 60, 965),
        vy: -24 - Math.random() * 16,
        r: 2 + Math.random() * 2.8,
        life: 0,
        maxLife: 2.2 + Math.random(),
      });
    }
    for (let i = s.bubbles.length - 1; i >= 0; i--) {
      const b = s.bubbles[i];
      b.life += dt;
      b.y += b.vy * dt;
      b.x += Math.sin(elapsed * 4 + i) * 6 * dt;
      if (b.life >= b.maxLife) s.bubbles.splice(i, 1);
    }

    // Animate people smoothly in their ecological stations
    for (const p of s.people) {
      if (p.id === 'ac-botanist') {
        p.y = 375 + Math.sin(elapsed * 0.55) * 28;
      } else if (p.id === 'ac-guardian') {
        p.x = 1272 + Math.sin(elapsed * 0.45) * 48;
        p.facing = Math.cos(elapsed * 0.45) >= 0 ? 1 : -1;
        p.walkPhase += dt * 4.2;
      } else if (p.id === 'ac-soil') {
        p.x = 842 + Math.sin(elapsed * 0.4 + 1.2) * 32;
        p.facing = Math.cos(elapsed * 0.4 + 1.2) >= 0 ? 1 : -1;
        p.walkPhase += dt * 3.8;
      } else if (p.id === 'ac-hydrologist') {
        p.y = s.waterY - 2 + Math.sin(elapsed * 1.8) * 2.2;
      }
    }
  },
  draw: (ctx, raw, elapsed, options) => {
    const s = raw as unknown as AmazonCanopyState;

    // 1. Humid Parchment Sky (blending smoothly into golden-indigo tropical twilight)
    const skyTop = lerpHex('#c4d9d2', '#26304a', s.twilightBlend);
    const skyMid = lerpHex('#dde5d5', '#6e4e5c', s.twilightBlend);
    const skyBot = lerpHex('#efe8d6', '#c68c64', s.twilightBlend);
    drawPaperSky(ctx, WORLD_W, WORLD_H, skyTop, skyMid, skyBot);

    // Cumulus clouds fed by the canopy flying rivers
    const cloudAlpha = lerp(0.52, 0.28, s.twilightBlend);
    drawCloud(ctx, ((280 + elapsed * 4.2) % 2450) - 140, 105, 1.55, cloudAlpha);
    drawCloud(ctx, ((1120 + elapsed * 3.6) % 2450) - 140, 88, 1.85, cloudAlpha + 0.08);
    drawCloud(ctx, ((1740 + elapsed * 4.8) % 2450) - 140, 122, 1.45, cloudAlpha);

    // 2. Aerial Flying Rivers & Transpiration Vapor Plumes
    drawFlyingRivers(ctx, elapsed, s.xylemIntensity, s.twilightBlend, s.vapor);

    // 3. Companion Forest, Understory Lianas, Platform & Sun Shafts
    drawCompanionForest(ctx, elapsed, s.twilightBlend);
    drawSunShafts(ctx, elapsed, s.twilightBlend);

    // 4. Emergent 50m Kapok Canopy, Plank Buttresses, Macaws & Bromeliads
    drawKapokCanopy(ctx, elapsed, s.twilightBlend);

    // 5. Subterranean Cutaway: Soil Strata, Shallow Roots & Atta Ant Metropolis
    drawSoilAndAntMetropolis(ctx, elapsed, s.antXrayIntensity, s.twilightBlend);

    // 6. Xylem Water-Pump Cutaway Overlay inside Kapok Trunk & Roots
    drawXylemOverlay(ctx, elapsed, s.xylemIntensity);

    // 7. Flooded Várzea Riverbed Cutaway, Tangled Roots, Pink Boto & Canoe
    drawVarzeaRiverbed(ctx, elapsed, s.waterY, s.floodBlend, s.twilightBlend, s.bubbles);

    // 8. People & Station Props / Twilight Fireflies
    for (const p of s.people) {
      drawPerson(ctx, p, options.followedPersonId === p.id, options.hoveredPersonId === p.id);
    }
    drawPeopleDetails(ctx, s, elapsed);

    // 9. World Labels & Callout Badges
    if (options.showLabels) {
      drawWorldLabel(ctx, 'AERIAL "FLYING RIVERS" MOISTURE PLUME', 1435, 62, 14);
      drawWorldLabel(ctx, '50M EMERGENT KAPOK (CEIBA)', 1030, 100, 14);
      drawWorldLabel(ctx, 'UNDERSTORY & LIANAS', 340, 585, 13);
      drawWorldLabel(ctx, 'PLANK BUTTRESS ROOTS', 915, 665, 13);
      drawWorldLabel(ctx, 'LEAF-CUTTER ANT (ATTA) METROPOLIS', 495, 1142, 14);
      drawWorldLabel(ctx, 'FLOODED VÁRZEA RIVERBED & BOTO', 1845, 1142, 14);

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

export default amazonCanopyScene;
