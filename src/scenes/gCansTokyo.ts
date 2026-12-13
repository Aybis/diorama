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

interface RainDrop {
  x: number;
  y: number;
  len: number;
  speed: number;
}

interface WaterParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
  kind: 'splash' | 'discharge' | 'petal';
}

interface GCansState {
  typhoonActive: boolean;
  turbinesActive: boolean;
  xrayActive: boolean;
  lightsActive: boolean;
  floodLevel: number; // 0.12 (calm) -> 1.0 (typhoon surge)
  turbineSpeed: number; // 0.08 (idle) -> 1.0 (full 14,000 hp)
  lightIntensity: number; // 0.15 -> 1.0
  turbineAngle: number;
  skatePos: number;
  rain: RainDrop[];
  particles: WaterParticle[];
  people: Person[];
}

const SURFACE_Y = 330;
const SILO_LEFT = 350;
const SILO_RIGHT = 520;
const SILO_TOP = 325;
const SILO_BOTTOM = 1065;
const PARTHENON_LEFT = 825;
const PARTHENON_RIGHT = 1620;
const PARTHENON_TOP = 605;
const PARTHENON_FLOOR = 1010;

const CALLOUTS: Callout[] = [
  {
    id: 'gc-silo',
    number: 1,
    title: '70m Silo #1 Containment Shaft',
    subtitle: '31.6m wide · Statue of Liberty scale',
    category: 'Structure',
    x: 435,
    y: 635,
    tourZoom: 1.35,
    description:
      'One of five colossal vertical concrete shafts spaced along Tokyo’s northern flood plain. Measuring 70 meters deep and 31.6 meters across—large enough to enclose the Statue of Liberty—Silo #1 acts as the final vertical drop shaft before floodwaters enter the surge cathedral.',
    funFact:
      'A spiral steel staircase winds down the concrete wall for maintenance crews; walking from top to bottom takes nearly 300 steps.',
    engineeringNote:
      'Constructed with 1.5m-thick reinforced diaphragm caisson walls sunk through saturated Kanto alluvial clay to resist extreme hydrostatic uplift pressure.',
  },
  {
    id: 'gc-tunnel',
    number: 2,
    title: '6.3 km Shield-Bored Deep Tunnel',
    subtitle: '10.6m-diameter concrete conduit 50m underground',
    category: 'Engineering',
    x: 675,
    y: 970,
    tourZoom: 1.5,
    description:
      'Carved 50 meters beneath suburban streets using massive cylindrical shield-tunneling machines, this 6.3-kilometer subterranean expressway links four smaller river catchment silos directly into Silo #1 and the Underground Parthenon.',
    funFact:
      'Because the tunnel runs 50m below ground, it avoids subway lines, gas mains, and building foundations across Kasukabe.',
    engineeringNote:
      'Lined with bolted precast reinforced-concrete ring segments (10.6m inner diameter) engineered for pressurized transient flow at velocities exceeding 5 m/s.',
  },
  {
    id: 'gc-parthenon',
    number: 3,
    title: '"Underground Parthenon" Surge Tank',
    subtitle: '59 towering 18m concrete pillars absorbing hydraulic hammer',
    category: 'Structure',
    x: 1215,
    y: 775,
    tourZoom: 1.25,
    description:
      'Officially the Pressure-Adjusting Water Tank, this cavernous hall spans 177 meters long, 78 meters wide, and 25 meters tall beneath a public sports park. Its forest of 59 monumental concrete columns slows rushing tunnel water and stabilizes pump intake pressure.',
    funFact:
      'Each of the 59 pillars weighs 500 metric tons—roughly as much as a fully loaded Boeing 747—to prevent the empty cavern from floating upward in groundwater like a submarine.',
    engineeringNote:
      'Hydraulic surge attenuation reduces water-hammer pressure spikes before the suction manifold, while the deadweight of the 59 pillars (7m × 2m × 18m) counteracts buoyancy uplift.',
  },
  {
    id: 'gc-turbines',
    number: 4,
    title: '14,000-hp Gas-Turbine Pump Hall',
    subtitle: '4 aircraft-derived turbines blasting 200 m³/s',
    category: 'Machinery',
    x: 1755,
    y: 705,
    tourZoom: 1.45,
    description:
      'Four colossal vertical volute pumps—each driven by a 14,000-horsepower gas turbine adapted from commercial jet-engine technology—lift floodwater 50 meters upward and blast 200 tons per second out of the cavern.',
    funFact:
      'At full throttle, the four pumps can drain an entire Olympic-sized swimming pool in just 12.5 seconds!',
    engineeringNote:
      'Four 10.3 MW (14,000 hp) aeroderivative gas turbines drive vertical mixed-flow impeller pumps through epicyclic reduction gearboxes, delivering 50 m³/s per unit (200 m³/s total).',
  },
  {
    id: 'gc-weir',
    number: 5,
    title: 'Surface Nakagawa Intake Weir',
    subtitle: 'Automatic spillway capturing overflowing floodwaters',
    category: 'Engineering',
    x: 310,
    y: 305,
    tourZoom: 1.55,
    description:
      'When typhoons swell the low-lying Nakagawa and Kuramatsu rivers past danger marks, excess water automatically spills over concrete intake weirs and plunges 70 meters down into the underground containment shafts before streets flood.',
    funFact:
      'This passive gravity overflow ensures the system starts capturing dangerous flood crests even before pump operators throw a single switch.',
    engineeringNote:
      'Fixed-crest overflow weir calibrated to the river’s design flood hydrograph; radial gates regulate emergency isolation during inspection.',
  },
  {
    id: 'gc-outlet',
    number: 6,
    title: 'Edo River High-Capacity Discharge Outlet',
    subtitle: 'Elevated concrete apron above levee height',
    category: 'Engineering',
    x: 1945,
    y: 295,
    tourZoom: 1.5,
    description:
      'Because Kasukabe sits lower than the mighty Edo River levee during typhoons, floodwater cannot drain naturally. The turbine pumps shoot the captured river water upward through vertical risers and out into the much wider Edo River toward Tokyo Bay.',
    funFact:
      'Since opening in 2006, G-Cans has saved Greater Tokyo neighborhoods from severe flood damage roughly seven times every year.',
    engineeringNote:
      'Four high-velocity concrete discharge culverts with flap/miter non-return gates prevent Edo River backflow when pumps shut down.',
  },
];

function createPeople(): Person[] {
  return [
    {
      id: 'gc-chief',
      name: 'Kenji Takahashi',
      role: 'Pump Control Chief',
      location: 'Turbine Control Gallery',
      thought: 'Monitoring Edo River tide gauges and standby turbine pressure.',
      x: 1690,
      y: 625,
      facing: 1,
      walkPhase: 0.2,
      coatColor: '#3f5a68',
      hatStyle: 'helmet',
      hatColor: '#f0efe9',
      holdingProp: 'scroll',
    },
    {
      id: 'gc-inspector',
      name: 'Haruka Sato',
      role: 'Silo Catwalk Inspector',
      location: 'Silo #1 Spiral Stairs',
      thought: 'Checking concrete caisson joints 40 meters below Kasukabe.',
      x: 492,
      y: 542,
      facing: -1,
      walkPhase: 0.8,
      coatColor: '#d18b3d',
      hatStyle: 'helmet',
      hatColor: '#e8c44d',
      holdingProp: 'torch',
    },
    {
      id: 'gc-hydrologist',
      name: 'Dr. Hiroshi Watanabe',
      role: 'Civil Hydrologist',
      location: 'Underground Parthenon Floor',
      thought: '59 pillars standing firm—ready to absorb any hydraulic surge.',
      x: 1110,
      y: PARTHENON_FLOOR - 2,
      facing: 1,
      walkPhase: 1.2,
      coatColor: '#4e6772',
      hatStyle: 'cap',
      hatColor: '#2d3b42',
      holdingProp: 'scroll',
    },
    {
      id: 'gc-mechanic',
      name: 'Daichi Morita',
      role: 'Turbine Mechanic',
      location: 'Impeller Volute Deck',
      thought: 'Inspecting the 14,000-hp reduction gear couplings before storm season.',
      x: 1795,
      y: 830,
      facing: -1,
      walkPhase: 0.5,
      coatColor: '#56646e',
      hatStyle: 'cap',
      hatColor: '#c95c38',
      holdingProp: 'wrench',
    },
    {
      id: 'gc-skater',
      name: 'Ren Kobayashi',
      role: 'Park Skateboarder',
      location: 'Showa Sports Park (Surface)',
      thought: 'Hard to believe a 25m-tall concrete cathedral is right under my wheels!',
      x: 1245,
      y: SURFACE_Y - 2,
      facing: 1,
      walkPhase: 0,
      coatColor: '#c75948',
      hatStyle: 'cap',
      hatColor: '#2f3e46',
      holdingProp: 'none',
    },
    {
      id: 'gc-diver',
      name: 'Yuki Nakamura',
      role: 'Maintenance Diver',
      location: 'Parthenon Sump Channel',
      thought: 'Clearing sediment sensors along the tunnel mouth.',
      x: 1475,
      y: PARTHENON_FLOOR - 2,
      facing: -1,
      walkPhase: 2.1,
      coatColor: '#374852',
      hatStyle: 'helmet',
      hatColor: '#e08938',
      holdingProp: 'torch',
    },
  ];
}

function createInitialRain(): RainDrop[] {
  const drops: RainDrop[] = [];
  for (let i = 0; i < 140; i++) {
    drops.push({
      x: (i * 73) % 2200,
      y: (i * 41) % 360,
      len: 14 + (i % 12),
      speed: 520 + (i % 5) * 65,
    });
  }
  return drops;
}

function drawJapaneseHouse(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  wallColor: string,
  roofColor: string
) {
  ctx.save();
  // Main wall
  ctx.fillStyle = wallColor;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.fillRect(x, y - h, w, h);
  ctx.strokeRect(x, y - h, w, h);

  // Shoji / windows
  ctx.fillStyle = '#e7decb';
  const winW = Math.max(10, w * 0.24);
  ctx.fillRect(x + w * 0.16, y - h * 0.66, winW, h * 0.36);
  ctx.strokeRect(x + w * 0.16, y - h * 0.66, winW, h * 0.36);
  ctx.fillRect(x + w * 0.6, y - h * 0.66, winW, h * 0.36);
  ctx.strokeRect(x + w * 0.6, y - h * 0.66, winW, h * 0.36);

  // Kawara pitched roof
  ctx.fillStyle = roofColor;
  ctx.beginPath();
  ctx.moveTo(x - 8, y - h + 2);
  ctx.lineTo(x + w * 0.5, y - h - 22);
  ctx.lineTo(x + w + 8, y - h + 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Roof ridge cap
  ctx.strokeStyle = INK_SOFT;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x + w * 0.28, y - h - 10);
  ctx.lineTo(x + w * 0.72, y - h - 10);
  ctx.stroke();
  ctx.restore();
}

function drawCherryTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  sway: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Trunk
  ctx.strokeStyle = '#534136';
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(sway * 0.3, -18, sway * 0.5, -34);
  ctx.stroke();

  // Branches
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(sway * 0.3, -22);
  ctx.lineTo(-14 + sway * 0.6, -34);
  ctx.moveTo(sway * 0.4, -24);
  ctx.lineTo(14 + sway * 0.7, -36);
  ctx.stroke();

  // Sakura blossom canopy
  const blobs = [
    { cx: sway * 0.6, cy: -42, r: 17, col: '#dfabb0' },
    { cx: -14 + sway * 0.6, cy: -34, r: 13, col: '#e8bec2' },
    { cx: 14 + sway * 0.7, cy: -35, r: 14, col: '#d89da3' },
    { cx: 2 + sway * 0.7, cy: -52, r: 12, col: '#edd0d3' },
  ];
  for (const b of blobs) {
    ctx.fillStyle = b.col;
    ctx.beginPath();
    ctx.arc(b.cx, b.cy, b.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(51, 40, 31, 0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.restore();
}

function drawSurfaceAndSky(
  ctx: CanvasRenderingContext2D,
  s: GCansState,
  elapsed: number
) {
  const typhoon = s.floodLevel; // 0.12 to 1.0
  const stormBlend = Math.max(0, (typhoon - 0.25) / 0.75);

  // 1. Vintage parchment sky (shifts to storm slate during Typhoon Flood Surge)
  if (stormBlend > 0.3) {
    drawPaperSky(ctx, 2200, SURFACE_Y + 10, '#788891', '#9aa6ab', '#c4cac7');
  } else {
    drawPaperSky(ctx, 2200, SURFACE_Y + 10, '#cad7d7', '#e0e5df', '#f2ead9');
  }

  // Subtle distant Mt. Fuji & Kasukabe horizon silhouette
  ctx.save();
  ctx.fillStyle = stormBlend > 0.3 ? 'rgba(92, 106, 114, 0.26)' : 'rgba(130, 146, 150, 0.22)';
  ctx.beginPath();
  ctx.moveTo(0, SURFACE_Y);
  ctx.lineTo(150, 295);
  ctx.lineTo(270, 240);
  ctx.lineTo(315, 240);
  ctx.lineTo(440, 298);
  ctx.lineTo(820, 305);
  ctx.lineTo(1250, 290);
  ctx.lineTo(1680, 304);
  ctx.lineTo(2200, 310);
  ctx.lineTo(2200, SURFACE_Y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Drifting clouds
  const cloudAlpha = 0.42 + stormBlend * 0.28;
  drawCloud(ctx, 210 + Math.sin(elapsed * 0.08) * 30, 82, 1.15, cloudAlpha);
  drawCloud(ctx, 640 + Math.cos(elapsed * 0.06) * 40, 68, 1.35, cloudAlpha);
  drawCloud(ctx, 1180 + Math.sin(elapsed * 0.07) * 35, 92, 1.45, cloudAlpha);
  drawCloud(ctx, 1740 + Math.cos(elapsed * 0.05) * 28, 75, 1.25, cloudAlpha);

  // Dark storm underbellies in typhoon mode
  if (stormBlend > 0.15) {
    ctx.save();
    ctx.fillStyle = `rgba(68, 82, 92, ${stormBlend * 0.32})`;
    for (let cx = 180; cx < 2100; cx += 420) {
      ctx.beginPath();
      ctx.ellipse(cx, 112, 170, 30, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 2. Nakagawa River (Left, x=0..335) — water rises & overflows weir in typhoon!
  const riverTopY = 308 - s.floodLevel * 28;
  drawWaterBand(ctx, 0, riverTopY, 338, SURFACE_Y - riverTopY + 12, elapsed, '#6f99a3', '#4e7985');

  // Concrete Intake Weir Crest (x=305..355)
  drawMasonryRect(ctx, 305, 294, 48, 42, '#a7a39b', 12, 24);
  // Overflow weir lip spilling into Silo #1 when floodLevel rises
  if (s.floodLevel > 0.22) {
    ctx.save();
    const spillAlpha = Math.min(0.92, 0.35 + s.floodLevel * 0.6);
    ctx.fillStyle = `rgba(111, 165, 178, ${spillAlpha})`;
    ctx.beginPath();
    ctx.moveTo(304, riverTopY);
    ctx.quadraticCurveTo(352, riverTopY - 2, 368, 326);
    ctx.lineTo(352, 334);
    ctx.quadraticCurveTo(334, riverTopY + 8, 304, riverTopY + 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // 3. Suburban Kasukabe Houses & Cherry Trees (x=545..760)
  ctx.save();
  ctx.fillStyle = '#9aa88c';
  ctx.fillRect(520, SURFACE_Y - 6, 1340, 12);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(520, SURFACE_Y - 6);
  ctx.lineTo(1860, SURFACE_Y - 6);
  ctx.stroke();
  ctx.restore();

  const sway = Math.sin(elapsed * (s.typhoonActive ? 6.5 : 1.8)) * (s.typhoonActive ? 6 : 1.5);
  drawJapaneseHouse(ctx, 560, SURFACE_Y - 6, 56, 36, '#e5dccb', '#5b6770');
  drawJapaneseHouse(ctx, 632, SURFACE_Y - 6, 62, 42, '#ded4c1', '#6e5c52');
  drawCherryTree(ctx, 542, SURFACE_Y - 6, 0.95, sway);
  drawCherryTree(ctx, 718, SURFACE_Y - 6, 1.05, sway);

  // 4. Ryukyukan Visitor Museum Pavilion (x=760..940)
  ctx.save();
  ctx.fillStyle = '#d8d5cc';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.fillRect(765, SURFACE_Y - 58, 175, 52);
  ctx.strokeRect(765, SURFACE_Y - 58, 175, 52);
  // Sloped glass atrium wing
  ctx.fillStyle = '#9cb7bd';
  ctx.beginPath();
  ctx.moveTo(765, SURFACE_Y - 58);
  ctx.lineTo(940, SURFACE_Y - 70);
  ctx.lineTo(940, SURFACE_Y - 58);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Curtain wall windows
  ctx.fillStyle = '#739199';
  for (let wx = 782; wx < 925; wx += 26) {
    ctx.fillRect(wx, SURFACE_Y - 46, 18, 28);
    ctx.strokeRect(wx, SURFACE_Y - 46, 18, 28);
  }
  ctx.restore();

  // 5. Showa Sports Park: Soccer Pitch & Skate Ramp directly above the Underground Parthenon!
  ctx.save();
  // Turf strip
  ctx.fillStyle = '#7b9972';
  ctx.fillRect(965, SURFACE_Y - 10, 560, 8);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(965, SURFACE_Y - 10, 560, 8);
  // Left & Right Soccer Goalposts
  ctx.strokeStyle = '#f5f0e4';
  ctx.lineWidth = 2;
  ctx.strokeRect(990, SURFACE_Y - 32, 16, 22);
  ctx.strokeRect(1170, SURFACE_Y - 32, 16, 22);
  // Skate half-pipe / quarter ramp
  ctx.fillStyle = '#b8b2a6';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(1215, SURFACE_Y - 8);
  ctx.quadraticCurveTo(1238, SURFACE_Y - 12, 1245, SURFACE_Y - 32);
  ctx.lineTo(1258, SURFACE_Y - 32);
  ctx.lineTo(1258, SURFACE_Y - 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(1380, SURFACE_Y - 8);
  ctx.quadraticCurveTo(1355, SURFACE_Y - 12, 1348, SURFACE_Y - 30);
  ctx.lineTo(1336, SURFACE_Y - 30);
  ctx.lineTo(1336, SURFACE_Y - 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Skater's animated skateboard under Ren Kobayashi (at x = s.skatePos)
  ctx.fillStyle = '#d48238';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.fillRect(s.skatePos - 10, SURFACE_Y - 5, 20, 3);
  ctx.fillStyle = '#2d2620';
  ctx.beginPath();
  ctx.arc(s.skatePos - 6, SURFACE_Y - 1.5, 2, 0, Math.PI * 2);
  ctx.arc(s.skatePos + 6, SURFACE_Y - 1.5, 2, 0, Math.PI * 2);
  ctx.fill();

  drawCherryTree(ctx, 1455, SURFACE_Y - 8, 1.0, sway);
  drawCherryTree(ctx, 1520, SURFACE_Y - 8, 0.85, sway);
  ctx.restore();

  // 6. Pump Control Surface Building (x=1590..1830)
  ctx.save();
  drawMasonryRect(ctx, 1595, SURFACE_Y - 96, 235, 90, '#c6c3ba', 18, 36);
  // Roof equipment & exhaust stacks
  ctx.fillStyle = '#7d7a74';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  for (let sx = 1625; sx <= 1775; sx += 50) {
    ctx.fillRect(sx, SURFACE_Y - 126, 22, 30);
    ctx.strokeRect(sx, SURFACE_Y - 126, 22, 30);
  }
  // Japanese / Station Hinomaru Flag on roof
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(1608, SURFACE_Y - 96);
  ctx.lineTo(1608, SURFACE_Y - 144);
  ctx.stroke();
  const wave = Math.sin(elapsed * 4.5) * 2.2;
  ctx.fillStyle = '#f8f4ea';
  ctx.beginPath();
  ctx.moveTo(1608, SURFACE_Y - 142);
  ctx.quadraticCurveTo(1624, SURFACE_Y - 142 + wave, 1640, SURFACE_Y - 142 - wave);
  ctx.lineTo(1640, SURFACE_Y - 122 - wave);
  ctx.quadraticCurveTo(1624, SURFACE_Y - 122 + wave, 1608, SURFACE_Y - 122);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#bc3632';
  ctx.beginPath();
  ctx.arc(1624, SURFACE_Y - 132 + wave * 0.3, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 7. Elevated Edo River Embankment & Discharge Channel (Right, x=1840..2200)
  ctx.save();
  // Concrete levee wall rising higher than town!
  ctx.fillStyle = '#9b968d';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(1830, SURFACE_Y);
  ctx.lineTo(1885, 252);
  ctx.lineTo(1925, 252);
  ctx.lineTo(1935, SURFACE_Y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Elevated Edo River water level (higher than Kasukabe ground level!)
  const edoWaterY = 266 - s.floodLevel * 12;
  drawWaterBand(ctx, 1925, edoWaterY, 275, SURFACE_Y - edoWaterY + 12, elapsed, '#5f8b96', '#406a75');

  // Heavy rain streaks when Typhoon Flood Surge is active
  if (s.typhoonActive || stormBlend > 0.35) {
    ctx.save();
    ctx.strokeStyle = `rgba(218, 232, 238, ${0.38 + stormBlend * 0.35})`;
    ctx.lineWidth = 1.3;
    for (const d of s.rain) {
      ctx.beginPath();
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x - 5, d.y + d.len);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawGeologicalStrata(ctx: CanvasRenderingContext2D) {
  ctx.save();
  // Layered earth cross-section below SURFACE_Y
  const layers = [
    { y: SURFACE_Y, h: 95, col: '#9e8e74' }, // Alluvial topsoil & Kanto loam
    { y: SURFACE_Y + 95, h: 225, col: '#877863' }, // Soft silty clay
    { y: SURFACE_Y + 320, h: 300, col: '#726554' }, // Consolidated Pleistocene sand/clay
    { y: SURFACE_Y + 620, h: 310, col: '#5c5244' }, // Deep Kasukabe gravel bed
  ];
  for (const l of layers) {
    ctx.fillStyle = l.col;
    ctx.fillRect(0, l.y, 2200, l.h);
    ctx.strokeStyle = 'rgba(51, 40, 31, 0.25)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, l.y);
    ctx.lineTo(2200, l.y);
    ctx.stroke();
  }

  // Hand-drawn vintage strata stipples and pebbles
  ctx.fillStyle = 'rgba(43, 35, 28, 0.14)';
  for (let i = 0; i < 480; i++) {
    const px = (i * 197 + 31) % 2180;
    const py = SURFACE_Y + 18 + ((i * 89) % 880);
    const r = 1 + (i % 3) * 0.9;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Depth scale ruler on left margin (0m down to -70m)
  const scaleX = 115;
  ctx.strokeStyle = 'rgba(242, 234, 217, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(scaleX, SILO_TOP);
  ctx.lineTo(scaleX, SILO_BOTTOM);
  ctx.stroke();

  const depths = [
    { label: '0m SURFACE', y: SILO_TOP },
    { label: '-20m CLAY', y: SILO_TOP + 210 },
    { label: '-40m SILT', y: SILO_TOP + 420 },
    { label: '-50m TUNNEL', y: SILO_TOP + 528 },
    { label: '-70m BASE', y: SILO_BOTTOM },
  ];
  ctx.font = '600 11px "Inter", sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (const d of depths) {
    ctx.beginPath();
    ctx.moveTo(scaleX - 8, d.y);
    ctx.lineTo(scaleX + 8, d.y);
    ctx.stroke();
    ctx.fillStyle = 'rgba(245, 238, 224, 0.82)';
    ctx.fillText(d.label, scaleX - 12, d.y);
  }
  ctx.restore();
}

function drawStatueOfLibertyScale(ctx: CanvasRenderingContext2D) {
  // Subtle dashed engineering scale comparison inside Silo #1 (70m deep vs 46m statue + pedestal)
  ctx.save();
  const cx = 435;
  const baseY = SILO_BOTTOM - 22;
  ctx.strokeStyle = 'rgba(242, 234, 217, 0.34)';
  ctx.fillStyle = 'rgba(210, 224, 220, 0.11)';
  ctx.lineWidth = 1.4;
  ctx.setLineDash([5, 4]);

  // Pedestal (lower) + Lady Liberty figure up to raised torch (~540px inside 740px 70m shaft)
  ctx.beginPath();
  // Pedestal base
  ctx.moveTo(cx - 26, baseY);
  ctx.lineTo(cx - 22, baseY - 125);
  ctx.lineTo(cx + 22, baseY - 125);
  ctx.lineTo(cx + 26, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Robed body + raised torch arm
  ctx.beginPath();
  ctx.moveTo(cx - 20, baseY - 125);
  ctx.lineTo(cx - 14, baseY - 285);
  ctx.lineTo(cx - 22, baseY - 335); // tablet arm
  ctx.lineTo(cx - 10, baseY - 365); // crown left
  ctx.lineTo(cx, baseY - 388); // crown peak
  ctx.lineTo(cx + 10, baseY - 365);
  ctx.lineTo(cx + 18, baseY - 445); // raised arm to torch
  ctx.lineTo(cx + 24, baseY - 462); // torch flame tip
  ctx.lineTo(cx + 12, baseY - 445);
  ctx.lineTo(cx + 10, baseY - 345);
  ctx.lineTo(cx + 18, baseY - 125);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Crown rays
  for (let a = -2; a <= 2; a++) {
    ctx.beginPath();
    ctx.moveTo(cx + a * 3, baseY - 374);
    ctx.lineTo(cx + a * 8, baseY - 392);
    ctx.stroke();
  }

  // Scale caption
  ctx.setLineDash([]);
  ctx.fillStyle = 'rgba(242, 234, 217, 0.48)';
  ctx.font = '600 10px "Inter", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('STATUE OF LIBERTY', cx, baseY - 486);
  ctx.fillText('SCALE (46m / 70m SHAFT)', cx, baseY - 473);
  ctx.restore();
}

function drawSiloOne(ctx: CanvasRenderingContext2D, s: GCansState, elapsed: number) {
  // Outer reinforced concrete caisson walls
  drawMasonryRect(ctx, SILO_LEFT - 20, SILO_TOP, 20, SILO_BOTTOM - SILO_TOP + 20, '#b5b1a7', 24, 20);
  drawMasonryRect(ctx, SILO_RIGHT, SILO_TOP, 20, SILO_BOTTOM - SILO_TOP + 20, '#b5b1a7', 24, 20);
  drawMasonryRect(ctx, SILO_LEFT - 20, SILO_BOTTOM, SILO_RIGHT - SILO_LEFT + 40, 24, '#9c988f', 12, 32);

  // Dark shaft cutaway interior
  drawCutawayChamber(ctx, SILO_LEFT, SILO_TOP + 8, SILO_RIGHT - SILO_LEFT, SILO_BOTTOM - SILO_TOP - 8, '#41464a', '#31363a');

  // Subtle curved concrete ring joints inside shaft
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 250, 240, 0.1)';
  ctx.lineWidth = 1.1;
  for (let y = SILO_TOP + 45; y < SILO_BOTTOM - 20; y += 44) {
    ctx.beginPath();
    ctx.moveTo(SILO_LEFT + 2, y);
    ctx.quadraticCurveTo(435, y + 8, SILO_RIGHT - 2, y);
    ctx.stroke();
  }
  ctx.restore();

  // Statue of Liberty dashed scale silhouette
  drawStatueOfLibertyScale(ctx);

  // Spiral maintenance stairs winding down the right inner wall
  ctx.save();
  ctx.strokeStyle = '#c89b54';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 12; i++) {
    const sy = SILO_TOP + 34 + i * 54;
    const xStart = i % 2 === 0 ? SILO_RIGHT - 42 : SILO_RIGHT - 6;
    const xEnd = i % 2 === 0 ? SILO_RIGHT - 6 : SILO_RIGHT - 42;
    ctx.beginPath();
    ctx.moveTo(xStart, sy);
    ctx.lineTo(xEnd, sy + 28);
    ctx.stroke();
    // Handrail & landing
    ctx.beginPath();
    ctx.moveTo(xStart, sy - 9);
    ctx.lineTo(xEnd, sy + 19);
    ctx.stroke();
    ctx.fillStyle = '#8b7b65';
    ctx.fillRect(SILO_RIGHT - 44, sy + 26, 40, 4);
  }
  ctx.restore();

  // Sump water pool at bottom of Silo #1
  const sumpHeight = 52 + s.floodLevel * 125;
  const sumpTop = SILO_BOTTOM - sumpHeight;
  drawWaterBand(ctx, SILO_LEFT + 1, sumpTop, SILO_RIGHT - SILO_LEFT - 2, sumpHeight, elapsed, '#608c97', '#3f6773');

  // Plunging floodwater cascade from Nakagawa Weir down Silo #1!
  if (s.floodLevel > 0.2) {
    ctx.save();
    const flowW = 8 + s.floodLevel * 22;
    const grad = ctx.createLinearGradient(SILO_LEFT, SILO_TOP, SILO_LEFT + flowW + 16, sumpTop);
    grad.addColorStop(0, 'rgba(130, 186, 198, 0.85)');
    grad.addColorStop(0.5, 'rgba(168, 214, 224, 0.78)');
    grad.addColorStop(1, 'rgba(220, 240, 244, 0.9)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(SILO_LEFT + 2, SILO_TOP + 6);
    ctx.quadraticCurveTo(SILO_LEFT + 24, SILO_TOP + 220, SILO_LEFT + 14, sumpTop);
    ctx.lineTo(SILO_LEFT + 14 + flowW, sumpTop);
    ctx.quadraticCurveTo(SILO_LEFT + 28 + flowW, SILO_TOP + 220, SILO_LEFT + 10 + flowW * 0.7, SILO_TOP + 6);
    ctx.closePath();
    ctx.fill();

    // Animated falling water streaks
    ctx.strokeStyle = 'rgba(244, 251, 252, 0.7)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 9; i++) {
      const dropY = SILO_TOP + 20 + ((elapsed * 320 + i * 78) % (sumpTop - SILO_TOP - 30));
      const dropX = SILO_LEFT + 12 + (i % 4) * (flowW * 0.24);
      ctx.beginPath();
      ctx.moveTo(dropX, dropY);
      ctx.lineTo(dropX + 1, dropY + 26);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawShieldTunnel(ctx: CanvasRenderingContext2D, s: GCansState, elapsed: number) {
  const tx = SILO_RIGHT;
  const ty = 935;
  const tw = PARTHENON_LEFT - SILO_RIGHT;
  const th = 105;

  // Concrete tunnel crown & invert
  drawMasonryRect(ctx, tx, ty - 18, tw, 18, '#a7a298', 9, 26);
  drawMasonryRect(ctx, tx, ty + th, tw, 22, '#99948b', 11, 26);

  // Tunnel dark interior
  drawCutawayChamber(ctx, tx, ty, tw, th, '#464d52', '#373d42');

  // Precast bolted shield-tunnel lining rings
  ctx.save();
  ctx.strokeStyle = 'rgba(240, 232, 214, 0.16)';
  ctx.lineWidth = 1.4;
  for (let rx = tx + 22; rx < PARTHENON_LEFT - 10; rx += 28) {
    ctx.beginPath();
    ctx.moveTo(rx, ty + 2);
    ctx.lineTo(rx, ty + th - 2);
    ctx.stroke();
  }
  ctx.restore();

  // Rushing water inside 6.3 km shield tunnel
  const waterFill = Math.min(th - 6, 36 + s.floodLevel * 62);
  const waterY = ty + th - waterFill;
  drawWaterBand(ctx, tx, waterY, tw, waterFill, elapsed * (1.2 + s.floodLevel * 2.2), '#5b8a96', '#3a626e');

  // High-speed hydraulic current streaks
  ctx.save();
  ctx.strokeStyle = 'rgba(232, 246, 249, 0.55)';
  ctx.lineWidth = 1.5;
  const flowSpeed = 75 + s.floodLevel * 210 + s.turbineSpeed * 80;
  for (let i = 0; i < 8; i++) {
    const cx = tx + ((elapsed * flowSpeed + i * 44) % (tw - 30));
    const cy = waterY + 10 + (i % 3) * Math.max(8, waterFill * 0.25);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + 26, cy);
    ctx.stroke();
  }
  ctx.restore();
}

function drawUndergroundParthenon(ctx: CanvasRenderingContext2D, s: GCansState, elapsed: number) {
  const x = PARTHENON_LEFT;
  const y = PARTHENON_TOP;
  const w = PARTHENON_RIGHT - PARTHENON_LEFT;
  const h = PARTHENON_FLOOR - PARTHENON_TOP;

  // Massive prestressed concrete roof slab & floor foundation
  drawMasonryRect(ctx, x - 14, y - 28, w + 28, 28, '#ada99f', 14, 40);
  drawMasonryRect(ctx, x - 14, PARTHENON_FLOOR, w + 28, 34, '#9b968c', 16, 40);

  // Monumental dark cavern background
  const bgTop = s.lightsActive ? '#474f54' : '#2d3236';
  const bgBot = s.lightsActive ? '#343b3f' : '#212528';
  drawCutawayChamber(ctx, x, y, w, h, bgTop, bgBot);

  // Coffered concrete ceiling beams
  ctx.save();
  ctx.fillStyle = '#5e5d58';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  for (let bx = x + 36; bx < PARTHENON_RIGHT - 36; bx += 110) {
    ctx.fillRect(bx, y, 36, 22);
    ctx.strokeRect(bx, y, 36, 22);
  }
  ctx.restore();

  // Back row of recessed 18m concrete pillars (giving 3D depth to the 59-pillar forest!)
  ctx.save();
  for (let i = 0; i < 6; i++) {
    const px = x + 98 + i * 114;
    ctx.fillStyle = s.lightsActive ? '#63686b' : '#3d4145';
    ctx.fillRect(px, y + 22, 34, h - 24);
    ctx.strokeStyle = 'rgba(26, 22, 18, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(px, y + 22, 34, h - 24);
  }
  ctx.restore();

  // Cathedral Inspection Lights (dramatic light cones beaming down between pillars!)
  if (s.lightIntensity > 0.16) {
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const lx = x + 78 + i * 124;
      const coneGrad = ctx.createLinearGradient(lx, y + 18, lx, PARTHENON_FLOOR);
      coneGrad.addColorStop(0, `rgba(255, 228, 165, ${0.34 * s.lightIntensity})`);
      coneGrad.addColorStop(0.65, `rgba(220, 236, 238, ${0.14 * s.lightIntensity})`);
      coneGrad.addColorStop(1, `rgba(220, 236, 238, ${0.04 * s.lightIntensity})`);
      ctx.fillStyle = coneGrad;
      ctx.beginPath();
      ctx.moveTo(lx - 10, y + 16);
      ctx.lineTo(lx + 10, y + 16);
      ctx.lineTo(lx + 68, PARTHENON_FLOOR);
      ctx.lineTo(lx - 68, PARTHENON_FLOOR);
      ctx.closePath();
      ctx.fill();

      // Glowing floodlight fixture under roof slab
      ctx.fillStyle = '#fff3d1';
      ctx.fillRect(lx - 8, y + 12, 16, 5);
    }
    ctx.restore();
  }

  // Front row of 7 monumental 18m concrete pillars (7m × 2m × 18m, 500 tons each)
  for (let i = 0; i < 7; i++) {
    const px = x + 36 + i * 114;
    const pw = 42;
    ctx.save();
    // Pillar body gradient
    const pGrad = ctx.createLinearGradient(px, y, px + pw, y);
    pGrad.addColorStop(0, s.lightsActive ? '#a8a59b' : '#6b6a64');
    pGrad.addColorStop(0.55, s.lightsActive ? '#8f8c83' : '#575651');
    pGrad.addColorStop(1, s.lightsActive ? '#6d6b64' : '#454440');
    ctx.fillStyle = pGrad;
    ctx.fillRect(px, y + 18, pw, h - 18);

    // Subtle concrete formwork horizontal bands
    ctx.strokeStyle = 'rgba(43, 35, 28, 0.25)';
    ctx.lineWidth = 0.9;
    for (let fy = y + 55; fy < PARTHENON_FLOOR - 20; fy += 48) {
      ctx.beginPath();
      ctx.moveTo(px, fy);
      ctx.lineTo(px + pw, fy);
      ctx.stroke();
    }

    // Damp floodwater stain line near bottom of pillars
    ctx.fillStyle = 'rgba(56, 76, 82, 0.35)';
    ctx.fillRect(px, PARTHENON_FLOOR - 95, pw, 95);

    // Chamfered concrete plinth base
    ctx.fillStyle = '#7e7b73';
    ctx.fillRect(px - 5, PARTHENON_FLOOR - 18, pw + 10, 18);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(px, y + 18, pw, h - 18);
    ctx.strokeRect(px - 5, PARTHENON_FLOOR - 18, pw + 10, 18);
    ctx.restore();
  }

  // Surge water filling the Underground Parthenon floor
  const surgeH = 16 + s.floodLevel * 128;
  const surgeTop = PARTHENON_FLOOR - surgeH;
  drawWaterBand(
    ctx,
    x + 1,
    surgeTop,
    w - 2,
    surgeH,
    elapsed * (0.8 + s.floodLevel),
    s.lightsActive ? 'rgba(98, 146, 158, 0.78)' : 'rgba(68, 108, 120, 0.82)',
    'rgba(44, 76, 86, 0.88)'
  );
}

function drawTurbinePumpHall(ctx: CanvasRenderingContext2D, s: GCansState, elapsed: number) {
  const hallLeft = PARTHENON_RIGHT;
  const hallRight = 1955;
  const hallTop = 415;
  const hallBot = PARTHENON_FLOOR + 20;

  // Concrete outer shell
  drawMasonryRect(ctx, hallLeft, hallTop - 16, hallRight - hallLeft + 18, 16, '#a7a298', 8, 32);
  drawMasonryRect(ctx, hallRight, hallTop, 22, hallBot - hallTop, '#a7a298', 18, 22);
  drawMasonryRect(ctx, hallLeft, hallBot, hallRight - hallLeft + 22, 22, '#99948b', 11, 32);

  // Upper Gas-Turbine Machinery Deck (y=415..780)
  drawCutawayChamber(ctx, hallLeft, hallTop, hallRight - hallLeft, 365, '#d9d3c5', '#877f72');

  // Lower Pump Suction & Impeller Pit (y=780..1030)
  drawCutawayChamber(ctx, hallLeft, 780, hallRight - hallLeft, hallBot - 780, '#4f585e', '#3a4146');

  // Submerged suction water in pump pit
  const suctionH = 44 + s.floodLevel * 92;
  drawWaterBand(ctx, hallLeft + 2, hallBot - suctionH, hallRight - hallLeft - 4, suctionH, elapsed, '#568591', '#3b626d');

  // Steel mezzanine walkway for Kenji & Daichi
  ctx.save();
  ctx.fillStyle = '#6c665c';
  ctx.fillRect(hallLeft + 10, 625, 195, 7);
  ctx.fillRect(hallLeft + 10, 830, 195, 7);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(hallLeft + 10, 625, 195, 7);
  ctx.strokeRect(hallLeft + 10, 830, 195, 7);
  ctx.restore();

  // 4 Massive 14,000-hp Gas-Turbine Pump Units
  for (let i = 0; i < 4; i++) {
    const ux = hallLeft + 46 + i * 58;

    // Gas turbine housing on deck (y=655..735)
    ctx.save();
    ctx.fillStyle = '#79858c';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(ux - 18, 655, 36, 72, 6);
    ctx.fill();
    ctx.stroke();

    // Exhaust manifold stack rising to surface
    ctx.fillStyle = '#64696d';
    ctx.fillRect(ux - 7, 420, 14, 235);
    ctx.strokeRect(ux - 7, 420, 14, 235);

    // Vertical drive shaft down to pump impeller
    ctx.fillStyle = '#b59457';
    ctx.fillRect(ux - 3.5, 727, 7, 175);
    ctx.strokeRect(ux - 3.5, 727, 7, 175);

    // Pump volute casing at bottom (y=885..945)
    ctx.fillStyle = '#5c727d';
    ctx.beginPath();
    ctx.arc(ux, 916, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Spinning reduction gear & impeller!
    drawGear(ctx, ux, 745, 15, 10, s.turbineAngle * (i % 2 === 0 ? 1 : -1), '#9f875c');
    drawGear(ctx, ux, 916, 14, 8, s.turbineAngle * 1.6, '#b8b2a6');
  }

  // High-Pressure Vertical Discharge Riser Manifold -> Edo River Outlet!
  ctx.save();
  ctx.fillStyle = '#627c85';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  // Horizontal collector header from pumps
  ctx.fillRect(hallLeft + 46, 945, 228, 22);
  ctx.strokeRect(hallLeft + 46, 945, 228, 22);
  // Steep vertical discharge riser pipe up through levee to Edo River
  ctx.beginPath();
  ctx.moveTo(1880, 967);
  ctx.lineTo(1880, 305);
  ctx.lineTo(1945, 282);
  ctx.lineTo(1945, 316);
  ctx.lineTo(1906, 330);
  ctx.lineTo(1906, 967);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Animated water pulse inside discharge riser + massive Edo River plume when turbines fire!
  if (s.turbineSpeed > 0.2) {
    ctx.save();
    ctx.strokeStyle = `rgba(175, 228, 238, ${0.4 + s.turbineSpeed * 0.5})`;
    ctx.lineWidth = 4;
    ctx.setLineDash([16, 14]);
    ctx.lineDashOffset = elapsed * (90 + s.turbineSpeed * 260);
    ctx.beginPath();
    ctx.moveTo(1893, 955);
    ctx.lineTo(1893, 314);
    ctx.lineTo(1955, 294);
    ctx.stroke();
    ctx.setLineDash([]);

    // Turbulent discharge jet into Edo River
    const jetLen = 45 + s.turbineSpeed * 115;
    const jetGrad = ctx.createLinearGradient(1945, 295, 1945 + jetLen, 295);
    jetGrad.addColorStop(0, 'rgba(232, 247, 250, 0.92)');
    jetGrad.addColorStop(1, 'rgba(130, 188, 200, 0)');
    ctx.fillStyle = jetGrad;
    ctx.beginPath();
    ctx.moveTo(1945, 282);
    ctx.quadraticCurveTo(1945 + jetLen * 0.65, 276, 1945 + jetLen, 296 + Math.sin(elapsed * 14) * 5);
    ctx.lineTo(1945 + jetLen * 0.85, 318);
    ctx.lineTo(1945, 314);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function drawXRayFlowOverlay(ctx: CanvasRenderingContext2D, elapsed: number) {
  ctx.save();
  ctx.strokeStyle = 'rgba(72, 219, 232, 0.86)';
  ctx.fillStyle = 'rgba(138, 242, 252, 0.95)';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';

  // Hydraulic route waypoints: River -> Silo #1 -> Tunnel -> Parthenon -> Pumps -> Edo River
  const segments: Array<{ x1: number; y1: number; x2: number; y2: number }> = [
    { x1: 210, y1: 295, x2: 375, y2: 325 },
    { x1: 382, y1: 350, x2: 382, y2: 960 },
    { x1: 425, y1: 985, x2: 830, y2: 985 },
    { x1: 860, y1: 965, x2: 1620, y2: 965 },
    { x1: 1660, y1: 956, x2: 1893, y2: 956 },
    { x1: 1893, y1: 940, x2: 1893, y2: 312 },
    { x1: 1900, y1: 306, x2: 2055, y2: 292 },
  ];

  // Glowing dashed pipeline guide
  ctx.save();
  ctx.setLineDash([12, 10]);
  ctx.lineDashOffset = -elapsed * 110;
  ctx.beginPath();
  ctx.moveTo(segments[0].x1, segments[0].y1);
  for (const seg of segments) {
    ctx.lineTo(seg.x2, seg.y2);
  }
  ctx.stroke();
  ctx.restore();

  // Animated traveling arrowheads along every segment
  for (const seg of segments) {
    const dx = seg.x2 - seg.x1;
    const dy = seg.y2 - seg.y1;
    const len = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);
    const count = Math.max(1, Math.floor(len / 130));
    for (let i = 0; i < count; i++) {
      const t = ((elapsed * 0.45 + i / count) % 1);
      const ax = seg.x1 + dx * t;
      const ay = seg.y1 + dy * t;
      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(9, 0);
      ctx.lineTo(-5, -6);
      ctx.lineTo(-2, 0);
      ctx.lineTo(-5, 6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
}

export const gCansTokyoScene: SceneDefinition = {
  id: 'g-cans-tokyo',
  title: 'G-Cans Flood Cathedral',
  shortTitle: 'G-CANS TOKYO',
  continent: 'asia',
  country: 'Japan',
  categories: ['Hydraulics', 'Megastructure'],
  sortOrder: 12,
  emblemSvg: `<svg viewBox="0 0 180 90" width="100%" height="90" style="display:block"><rect x="0" y="24" width="180" height="66" fill="#7d7a74"/><rect x="0" y="0" width="180" height="24" fill="#d2d9d9"/><rect x="14" y="20" width="24" height="62" fill="#3a4146" stroke="#33281f" stroke-width="1.2"/><rect x="38" y="66" width="24" height="14" fill="#4e7985" stroke="#33281f" stroke-width="1.1"/><rect x="62" y="34" width="82" height="46" fill="#2f3538" stroke="#33281f" stroke-width="1.3"/><rect x="69" y="36" width="8" height="42" fill="#b3aea4" stroke="#33281f" stroke-width="0.9"/><rect x="85" y="36" width="8" height="42" fill="#b3aea4" stroke="#33281f" stroke-width="0.9"/><rect x="101" y="36" width="8" height="42" fill="#b3aea4" stroke="#33281f" stroke-width="0.9"/><rect x="117" y="36" width="8" height="42" fill="#b3aea4" stroke="#33281f" stroke-width="0.9"/><rect x="133" y="36" width="8" height="42" fill="#b3aea4" stroke="#33281f" stroke-width="0.9"/><rect x="62" y="68" width="82" height="12" fill="#4e7985" opacity="0.85"/><rect x="148" y="18" width="16" height="62" fill="#5b7c87" stroke="#33281f" stroke-width="1.2"/><path d="M164 20 Q174 17 179 23 L175 27 Q169 24 164 26 Z" fill="#a8dce6"/></svg>`,
  era: 'Modern Engineering · 2006',
  location: 'Kasukabe, Greater Tokyo, Japan',
  tagline:
    '70m-deep concrete containment silos, 6.3 km deep tunnels, the 59-pillar Underground Parthenon, and 14,000-hp turbine pumps.',
  palette: ['#d2d9d9', '#7d7a74', '#4e7985'],
  worldWidth: 2200,
  worldHeight: 1250,
  defaultFocus: { x: 1100, y: 640, zoom: 0.72 },
  callouts: CALLOUTS,
  actions: [
    {
      id: 'toggle-typhoon',
      label: 'Typhoon Flood Surge',
      description: 'Unleash heavy typhoon rain, overflowing the Nakagawa weir down Silo #1 into the Parthenon.',
      icon: 'rain',
      isActive: (raw) => (raw as unknown as GCansState).typhoonActive,
    },
    {
      id: 'toggle-turbines',
      label: 'Fire 14,000-hp Turbine Pumps',
      description: 'Spin the 4 gas-turbine impellers at full power, blasting 200 tons/sec into the Edo River.',
      icon: 'water',
      isActive: (raw) => (raw as unknown as GCansState).turbinesActive,
    },
    {
      id: 'toggle-xray',
      label: 'Flow-Path X-Ray',
      description: 'Reveal glowing cyan hydraulic streamlines from river intake through the surge cathedral.',
      icon: 'xray',
      isActive: (raw) => (raw as unknown as GCansState).xrayActive,
    },
    {
      id: 'toggle-lights',
      label: 'Cathedral Inspection Lights',
      description: 'Switch on overhead sodium & halogen floodlights across the 59 monumental pillars.',
      icon: 'lamp',
      isActive: (raw) => (raw as unknown as GCansState).lightsActive,
    },
  ],
  createState: () => {
    const state: GCansState = {
      typhoonActive: false,
      turbinesActive: true,
      xrayActive: true,
      lightsActive: true,
      floodLevel: 0.35,
      turbineSpeed: 0.75,
      lightIntensity: 0.95,
      turbineAngle: 0,
      skatePos: 1295,
      rain: createInitialRain(),
      particles: [],
      people: createPeople(),
    };
    return state as unknown as Record<string, unknown>;
  },
  triggerAction: (raw, actionId) => {
    const s = raw as unknown as GCansState;
    if (actionId === 'toggle-typhoon') {
      s.typhoonActive = !s.typhoonActive;
      if (s.typhoonActive) soundEngine.playBoom();
      else soundEngine.playClick();
    } else if (actionId === 'toggle-turbines') {
      s.turbinesActive = !s.turbinesActive;
      if (s.turbinesActive) soundEngine.playSteam();
      else soundEngine.playClick();
    } else if (actionId === 'toggle-xray') {
      s.xrayActive = !s.xrayActive;
      soundEngine.playClick();
    } else if (actionId === 'toggle-lights') {
      s.lightsActive = !s.lightsActive;
      soundEngine.playBell();
    }
  },
  getPeople: (raw) => (raw as unknown as GCansState).people,
  update: (raw, dt, elapsed) => {
    const s = raw as unknown as GCansState;

    // Smoothly transition hydraulic, turbine, and lighting levels
    const targetFlood = s.typhoonActive ? 1.0 : 0.28;
    s.floodLevel += (targetFlood - s.floodLevel) * Math.min(1, dt * 1.4);

    const targetTurbine = s.turbinesActive ? 1.0 : 0.08;
    s.turbineSpeed += (targetTurbine - s.turbineSpeed) * Math.min(1, dt * 1.8);
    s.turbineAngle += dt * (0.4 + s.turbineSpeed * 9.5);

    const targetLight = s.lightsActive ? 1.0 : 0.14;
    s.lightIntensity += (targetLight - s.lightIntensity) * Math.min(1, dt * 2.5);

    // Update falling typhoon rain
    for (const d of s.rain) {
      d.y += d.speed * dt;
      d.x -= 95 * dt;
      if (d.y > SURFACE_Y + 6) {
        d.y = -20;
        d.x = Math.random() * 2300;
      }
      if (d.x < 0) d.x += 2200;
    }

    // Spawn Silo #1 sump splash foam
    if (s.floodLevel > 0.25 && Math.random() < dt * (8 + s.floodLevel * 22)) {
      const sumpTop = SILO_BOTTOM - (52 + s.floodLevel * 125);
      s.particles.push({
        x: SILO_LEFT + 18 + Math.random() * 24,
        y: sumpTop,
        vx: (Math.random() - 0.3) * 45,
        vy: -25 - Math.random() * 45,
        r: 3 + Math.random() * 4,
        life: 0,
        maxLife: 0.7 + Math.random() * 0.4,
        kind: 'splash',
      });
    }

    // Spawn Edo River discharge foam bursts
    if (s.turbineSpeed > 0.3 && Math.random() < dt * (12 + s.turbineSpeed * 26)) {
      s.particles.push({
        x: 1950 + Math.random() * 30,
        y: 294 + (Math.random() - 0.5) * 14,
        vx: 75 + Math.random() * 90 * s.turbineSpeed,
        vy: (Math.random() - 0.6) * 24,
        r: 4 + Math.random() * 6,
        life: 0,
        maxLife: 0.9 + Math.random() * 0.5,
        kind: 'discharge',
      });
    }

    // Spawn occasional drifting sakura petals in calm weather
    if (!s.typhoonActive && Math.random() < dt * 3.5) {
      s.particles.push({
        x: 530 + Math.random() * 1020,
        y: SURFACE_Y - 55,
        vx: 14 + Math.random() * 16,
        vy: 12 + Math.random() * 10,
        r: 2.3,
        life: 0,
        maxLife: 2.8,
        kind: 'petal',
      });
    }

    // Update particles
    for (let i = s.particles.length - 1; i >= 0; i--) {
      const p = s.particles[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === 'splash') p.vy += 120 * dt;
      if (p.life >= p.maxLife) s.particles.splice(i, 1);
    }

    // Animate Park Skateboarder back & forth between the two skate ramps
    s.skatePos = 1295 + Math.sin(elapsed * 1.35) * 42;

    // Update People & dynamic reactive thoughts
    for (const person of s.people) {
      if (person.id === 'gc-skater') {
        person.x = s.skatePos;
        person.facing = Math.cos(elapsed * 1.35) >= 0 ? 1 : -1;
        person.y = SURFACE_Y - 6;
        person.thought = s.typhoonActive
          ? 'Heading indoors before the storm hits—good thing the flood cathedral is below!'
          : 'Hard to believe a 25m-tall concrete cathedral is right under my wheels!';
      } else if (person.id === 'gc-chief') {
        person.walkPhase += dt * 1.4;
        person.thought = s.turbinesActive
          ? 'All four 14,000-hp gas turbines roaring—discharging 200 tons/sec to Edo River!'
          : 'Turbines on hot standby; watching Nakagawa intake weir telemetry.';
      } else if (person.id === 'gc-inspector') {
        person.walkPhase += dt * 1.8;
        person.thought = s.typhoonActive
          ? 'Look at that waterfall roaring 70m down Silo #1!'
          : 'Checking concrete caisson joints 40 meters below Kasukabe.';
      } else if (person.id === 'gc-hydrologist') {
        person.walkPhase += dt * 1.5;
        person.x = 1110 + Math.sin(elapsed * 0.4) * 28;
        person.facing = Math.cos(elapsed * 0.4) >= 0 ? 1 : -1;
        person.thought = s.lightsActive
          ? 'Floodlights illuminate all 59 pillars—500 tons each to anchor the cavern!'
          : 'Inspecting surge-tank depth markers in emergency lighting.';
      } else if (person.id === 'gc-mechanic') {
        person.walkPhase += dt * 1.6;
        person.thought = s.turbinesActive
          ? 'Gearbox vibration nominal at full 14,000 horsepower!'
          : 'Torquing impeller shaft bearings while the suction pit is low.';
      } else if (person.id === 'gc-diver') {
        person.walkPhase += dt * 1.2;
        person.thought = s.xrayActive
          ? 'Tracking live hydraulic flow vectors straight into the pump suction manifold.'
          : 'Clearing sediment sensors along the tunnel mouth.';
      }
    }
  },
  draw: (ctx, raw, elapsed, options) => {
    const s = raw as unknown as GCansState;

    // 1. Surface Level: Sky, Nakagawa River, Weir, Kasukabe Town, Park, Edo River
    drawSurfaceAndSky(ctx, s, elapsed);

    // 2. Geological Strata & Engineering Depth Scale
    drawGeologicalStrata(ctx);

    // 3. 70m Silo #1 Containment Shaft + Statue of Liberty Scale + Plunging Cascade
    drawSiloOne(ctx, s, elapsed);

    // 4. 6.3 km Shield-Bored Deep Tunnel
    drawShieldTunnel(ctx, s, elapsed);

    // 5. "Underground Parthenon" 59-Pillar Surge Tank
    drawUndergroundParthenon(ctx, s, elapsed);

    // 6. 14,000-hp Gas-Turbine Pump Hall & Edo River Discharge Riser
    drawTurbinePumpHall(ctx, s, elapsed);

    // 7. Animated Water Splash, Discharge Plumes & Sakura Petals
    for (const p of s.particles) {
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      if (p.kind === 'petal') {
        ctx.fillStyle = `rgba(235, 178, 186, ${alpha * 0.85})`;
      } else {
        ctx.fillStyle = `rgba(238, 250, 252, ${alpha * 0.72})`;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 8. Flow-Path X-Ray Hydraulic Streamlines
    if (s.xrayActive) {
      drawXRayFlowOverlay(ctx, elapsed);
    }

    // 9. Animated Named People
    for (const person of s.people) {
      drawPerson(
        ctx,
        person,
        options.followedPersonId === person.id,
        options.hoveredPersonId === person.id
      );
    }

    // 10. World-Space Labels & Interactive Callout Badges
    if (options.showLabels) {
      drawWorldLabel(ctx, 'NAKAGAWA RIVER', 155, 275, 13);
      drawWorldLabel(ctx, 'INTAKE WEIR', 328, 272, 12);
      drawWorldLabel(ctx, 'KASUKABE TOWN & RYUKYUKAN', 745, 232, 12);
      drawWorldLabel(ctx, 'SHOWA SPORTS PARK (SURFACE)', 1255, 274, 13);
      drawWorldLabel(ctx, 'EDO RIVER (ELEVATED LEVEE)', 2045, 228, 13);

      drawWorldLabel(ctx, 'SILO #1 · 70M DEEP', 435, 1105, 13);
      drawWorldLabel(ctx, '6.3 KM SHIELD TUNNEL', 672, 1082, 12);
      drawWorldLabel(ctx, 'UNDERGROUND PARTHENON (59 PILLARS · 18M TALL)', 1222, 560, 14);
      drawWorldLabel(ctx, '14,000-HP GAS-TURBINE PUMP HALL (200 M³/S)', 1765, 385, 13);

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

export default gCansTokyoScene;
