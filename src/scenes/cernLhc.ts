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
  drawWorldLabel,
} from '../engine/drawUtils';
import { soundEngine } from '../engine/sound';
import { Callout, Person, SceneDefinition } from '../engine/types';

interface ParticleTrack {
  angle: number;
  curvature: number;
  length: number;
  color: string;
  width: number;
  dashed: boolean;
  kind: 'tracker' | 'em' | 'hadron' | 'muon' | 'higgs';
  delay: number;
}

interface CollisionBurst {
  age: number;
  maxAge: number;
  intensity: number;
  tracks: ParticleTrack[];
}

interface CryoBubble {
  x: number;
  y: number;
  vx: number;
  phase: number;
}

interface CernLhcState {
  cryoFlow: boolean;
  xrayActive: boolean;
  nightMode: boolean;
  nightBlend: number; // 0 = Alpine day, 1 = Night shift
  collisionTriggerActive: boolean;
  beamPhase: number; // 0..1 progress of collision trigger beams
  collisionFlash: number; // 0..1 flash decay at IP1
  bursts: CollisionBurst[];
  cryoDrops: CryoBubble[];
  cranePhase: number;
  bikeX: number;
  bikeDir: 1 | -1;
  people: Person[];
}

const WORLD_W = 2200;
const WORLD_H = 1250;
const SURFACE_Y = 330;
const BEAM_Y = 820;
const IP1_X = 1130;
const IP1_Y = BEAM_Y;
const SHAFT_X = 580;
const SHAFT_W = 92;
const CAVERN_X = 760;
const CAVERN_W = 740;
const CAVERN_TOP = 595;
const CAVERN_BOT = 1045;

const CALLOUTS: Callout[] = [
  {
    id: 'cern-atlas',
    number: 1,
    title: '7-Story ATLAS "Onion" Detector',
    subtitle: '46m long, 25m high, 7,000-tonne cylindrical particle camera',
    category: 'Structure',
    x: 1130,
    y: 685,
    tourZoom: 1.45,
    description:
      'Lowered piece by piece down a 100-meter shaft and assembled inside a cathedral-sized cavern, ATLAS wraps the collision point in concentric "onion" layers—each engineered to catch a different kind of subatomic particle.',
    funFact:
      'Although ATLAS weighs as much as the Eiffel Tower, it is built with sub-millimeter precision and contains over 3,000 kilometers of cables.',
    engineeringNote:
      'From inside out: Inner Detector (Pixel, SCT & TRT in a 2 T central solenoid), Liquid Argon EM Calorimeter (-185°C), Steel-Scintillator Tile Hadronic Calorimeter, 8 superconducting NbTi Barrel Toroid coils (25 m long), and outer Monitored Drift Tube muon chambers.',
  },
  {
    id: 'cern-dipoles',
    number: 2,
    title: '1.9 K Superconducting Dipole Magnets',
    subtitle: '1,232 blue cryomagnets bending protons around a 27 km ring',
    category: 'Machinery',
    x: 345,
    y: 820,
    tourZoom: 1.6,
    description:
      'Inside each 15-meter sky-blue cylinder, twin ultra-high-vacuum beam pipes thread through niobium-titanium coils carrying 11,850 amps with zero electrical resistance—generating an 8.3-Tesla magnetic field to steer protons along the curve.',
    funFact:
      'To keep the protons orbiting 11,245 times per second, the LHC magnets store enough electromagnetic energy to melt 500 kilograms of copper.',
    engineeringNote:
      'Each dipole utilizes a twin-aperture "two-in-one" cold mass laminated from austenitic steel collars inside a 1.9 K pressurized superfluid helium bath, producing opposite vertical B-fields (8.33 T) for the counter-rotating proton beams.',
  },
  {
    id: 'cern-ip1',
    number: 3,
    title: 'Interaction Point & Particle Shower Tracks',
    subtitle: '40 million beam crossings per second at 13.6 TeV',
    category: 'Engineering',
    x: 1130,
    y: 820,
    tourZoom: 1.85,
    description:
      'Counter-rotating bunches of 100 billion protons are squeezed thinner than a human hair and collided head-on at 99.9999991% the speed of light. Pure kinetic energy condenses into showers of exotic short-lived particles—including the Higgs boson.',
    funFact:
      'Only about 1 in a billion collisions produces a Higgs boson, forcing ATLAS electronics to filter 40 million events per second down to ~1,000 saved snapshots.',
    engineeringNote:
      'At IP1, beams cross at ~300 µrad angle with β* = 0.30 m focusing from inner triplet quadrupoles. Curvature in the 2 T solenoidal field measures charged momentum pT, calorimeters measure neutral energy, and outer muons punch cleanly through to the spectrometer.',
  },
  {
    id: 'cern-shaft',
    number: 4,
    title: '100m Vertical Heavy-Equipment Shaft (PX14)',
    subtitle: 'Concrete access shaft & 280-tonne surface gantry crane',
    category: 'Structure',
    x: 626,
    y: 515,
    tourZoom: 1.35,
    description:
      'Because the LHC lies roughly 100 meters beneath the Swiss-French border in stable Jurassic limestone, massive magnet cryostats and 24-meter ATLAS toroid coils had to be lowered straight down vertical concrete shafts like PX14.',
    funFact:
      'Lowering the heaviest ATLAS components took an entire day per piece, suspended just centimeters from the concrete shaft walls.',
    engineeringNote:
      'Excavated through ~35 m of glacial moraine and Tertiary molasse (requiring frozen-ground stabilization) into impermeable Jurassic limestone. PX14 measures 18 m in diameter and feeds directly into the UX15 cavern assembly bay.',
  },
  {
    id: 'cern-cryo',
    number: 5,
    title: 'Cryogenic Liquid-Helium Distribution Line',
    subtitle: '120 tonnes of superfluid helium colder than deep space',
    category: 'Secret',
    x: 1755,
    y: 766,
    tourZoom: 1.65,
    description:
      'Running parallel to the magnets, the insulated QRL cryogenic header delivers liquid helium across the entire 27 km ring—cooling the superconducting coils to 1.9 Kelvin (-271.3°C), even colder than the 2.7 K cosmic microwave background.',
    funFact:
      'At 1.9 K, helium enters a bizarre quantum state called superfluidity: it flows with zero viscosity and conducts heat hundreds of times better than copper.',
    engineeringNote:
      'The QRL (Cryogenic Distribution Line) houses five internal headers (4.6 K supercritical supply, 20 K shield, 50–75 K thermal shield, and 1.9 K sub-atmospheric saturation return at 16 mbar) wrapped in multi-layer aluminized Mylar inside a vacuum jacket.',
  },
  {
    id: 'cern-ccc',
    number: 6,
    title: 'CERN Surface Control & Data Center',
    subtitle: '24/7 accelerator operations & Worldwide LHC Computing Grid',
    category: 'Daily Life',
    x: 1620,
    y: 278,
    tourZoom: 1.45,
    description:
      'High above the radiation-shielded cavern, physicists and operators in the CERN Control Centre monitor beam orbits, cryogenic temperatures, and petabytes of collision plots streaming from the underground detector.',
    funFact:
      'The surface above the 27 km collider remains peaceful farmland—cows graze above one of humanity’s most extreme machines, and Tim Berners-Lee invented the World Wide Web right here at CERN in 1989.',
    engineeringNote:
      'Custom optical fibers transmit ~60 TB/s of raw detector signals to the Tier-0 Data Center, where hardware triggers and GPU/CPU reconstruction farms write ~100 petabytes of physics data per year to the global computing grid.',
  },
];

function createBurst(intensity = 1): CollisionBurst {
  const tracks: ParticleTrack[] = [];
  // Inner curved tracker spirals (electrons / pions)
  const trackerCount = Math.round(8 + intensity * 6);
  for (let i = 0; i < trackerCount; i++) {
    const a = (i / trackerCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
    tracks.push({
      angle: a,
      curvature: (Math.random() > 0.5 ? 1 : -1) * (0.45 + Math.random() * 0.65),
      length: 36 + Math.random() * 28,
      color: i % 2 === 0 ? '#57b8e6' : '#e08b44',
      width: 1.4,
      dashed: false,
      kind: 'tracker',
      delay: Math.random() * 0.06,
    });
  }
  // EM & Hadronic calorimeter jets
  const jetCount = Math.round(5 + intensity * 4);
  for (let i = 0; i < jetCount; i++) {
    const a = (i / jetCount) * Math.PI * 2 + 0.35 + (Math.random() - 0.5) * 0.3;
    const isHadron = i % 2 === 0;
    tracks.push({
      angle: a,
      curvature: (Math.random() - 0.5) * 0.2,
      length: isHadron ? 92 + Math.random() * 22 : 58 + Math.random() * 14,
      color: isHadron ? '#d9693b' : '#f2b84b',
      width: 2.1,
      dashed: false,
      kind: isHadron ? 'hadron' : 'em',
      delay: 0.04 + Math.random() * 0.06,
    });
  }
  // Golden Higgs -> 2 photons or 4 muons punching through outer chambers
  const outerCount = intensity > 0.85 ? 4 : 2;
  for (let i = 0; i < outerCount; i++) {
    const baseAngle = i % 2 === 0 ? 0.52 + i * 0.42 : -2.45 + i * 0.38;
    const isHiggsPhoton = i < 2;
    tracks.push({
      angle: baseAngle + (Math.random() - 0.5) * 0.14,
      curvature: isHiggsPhoton ? 0 : (i % 2 === 0 ? 0.09 : -0.09),
      length: isHiggsPhoton ? 176 : 196,
      color: isHiggsPhoton ? '#ffd24c' : '#64e2ff',
      width: isHiggsPhoton ? 2.4 : 2.0,
      dashed: isHiggsPhoton,
      kind: isHiggsPhoton ? 'higgs' : 'muon',
      delay: 0.05,
    });
  }
  return {
    age: 0,
    maxAge: 2.6 + intensity * 0.8,
    intensity,
    tracks,
  };
}

function createPeople(): Person[] {
  return [
    {
      id: 'cern-physicist',
      name: 'Dr. Fabiola Moretti',
      role: 'Run Coordinator',
      location: 'CERN Control Centre',
      thought: 'Luminosity is stable—watch IP1 for high-mass Higgs candidates!',
      x: 1525,
      y: 322,
      facing: 1,
      walkPhase: 0.4,
      coatColor: '#3f5b73',
      hatStyle: 'none',
    },
    {
      id: 'cern-researcher',
      name: 'Kaito Tanaka',
      role: 'Graduate Physicist',
      location: 'Control Room Plot Wall',
      thought: 'Checking the 125 GeV diphoton peak on the live invariant-mass display.',
      x: 1665,
      y: 322,
      facing: -1,
      walkPhase: 1.1,
      coatColor: '#c77f3e',
      hatStyle: 'none',
      holdingProp: 'scroll',
    },
    {
      id: 'cern-geologist',
      name: 'Claire Dubois',
      role: 'Tunnel Geologist',
      location: 'Jura Meadow above UX15',
      thought: 'Solid Jurassic limestone 100m below keeps the 27 km ring rock-steady.',
      x: 395,
      y: SURFACE_Y - 1,
      facing: 1,
      walkPhase: 0.2,
      coatColor: '#6f8258',
      hatStyle: 'cap',
      hatColor: '#4e5d3e',
      holdingProp: 'shovel',
    },
    {
      id: 'cern-cryo-eng',
      name: 'Henri Laurent',
      role: 'Cryogenics Engineer',
      location: 'Sector 8-1 Dipole Tunnel',
      thought: 'Helium bath holding steady at 1.9 K—zero electrical resistance!',
      x: 410,
      y: 894,
      facing: 1,
      walkPhase: 0.8,
      coatColor: '#d98c3f',
      hatStyle: 'cap',
      hatColor: '#f2c144',
    },
    {
      id: 'cern-detector-tech',
      name: 'Elena Vance',
      role: 'ATLAS Detector Engineer',
      location: 'UX15 Upper Gantry',
      thought: 'Inspecting the 25-meter barrel toroid cryogenic feedthrough.',
      x: 912,
      y: 706,
      facing: 1,
      walkPhase: 1.7,
      coatColor: '#4c6d82',
      hatStyle: 'cap',
      hatColor: '#f4f0e6',
    },
    {
      id: 'cern-biker',
      name: 'Marco Rossi',
      role: 'LHC Tunnel Operator',
      location: 'Right Dipole Service Gallery',
      thought: 'Pedaling along the 27 km tunnel on the classic yellow CERN bike!',
      x: 1840,
      y: 894,
      facing: -1,
      walkPhase: 0,
      coatColor: '#567063',
      hatStyle: 'cap',
      hatColor: '#e8b938',
      isSeated: true,
    },
  ];
}

function lerpHex(hexA: string, hexB: string, t: number): string {
  const c = Math.max(0, Math.min(1, t));
  const pa = parseInt(hexA.slice(1), 16);
  const pb = parseInt(hexB.slice(1), 16);
  const r = Math.round(((pa >> 16) & 255) * (1 - c) + ((pb >> 16) & 255) * c);
  const g = Math.round(((pa >> 8) & 255) * (1 - c) + ((pb >> 8) & 255) * c);
  const b = Math.round((pa & 255) * (1 - c) + (pb & 255) * c);
  return `rgb(${r}, ${g}, ${b})`;
}

function drawJuraMountainsAndSky(
  ctx: CanvasRenderingContext2D,
  elapsed: number,
  nightBlend: number
) {
  ctx.save();
  const topSky = lerpHex('#c8d6dc', '#141e2b', nightBlend);
  const midSky = lerpHex('#e2e5da', '#1f2e40', nightBlend);
  const botSky = lerpHex('#f1ead8', '#2c3d4f', nightBlend);
  drawPaperSky(ctx, WORLD_W, SURFACE_Y + 35, topSky, midSky, botSky);

  // Night stars & crescent moon
  if (nightBlend > 0.05) {
    ctx.save();
    for (let i = 0; i < 65; i++) {
      const sx = ((i * 197 + 43) % (WORLD_W - 60)) + 30;
      const sy = ((i * 89 + 19) % 210) + 18;
      const twinkle = 0.45 + 0.55 * Math.sin(elapsed * 2.2 + i * 1.7);
      ctx.fillStyle = `rgba(255, 248, 224, ${nightBlend * twinkle * 0.85})`;
      ctx.beginPath();
      ctx.arc(sx, sy, (i % 3 === 0 ? 1.7 : 1.1), 0, Math.PI * 2);
      ctx.fill();
    }
    // Crescent moon
    ctx.globalAlpha = nightBlend;
    ctx.fillStyle = '#f5e8c2';
    ctx.beginPath();
    ctx.arc(275, 86, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = topSky;
    ctx.beginPath();
    ctx.arc(283, 81, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Drifting clouds (softened at night)
  const cloudAlpha = 0.48 * (1 - nightBlend * 0.65);
  drawCloud(ctx, ((260 + elapsed * 5) % 2450) - 130, 108, 1.45, cloudAlpha);
  drawCloud(ctx, ((1180 + elapsed * 3.8) % 2450) - 130, 82, 1.25, cloudAlpha);
  drawCloud(ctx, ((1850 + elapsed * 4.4) % 2450) - 130, 125, 1.35, cloudAlpha * 0.9);

  // Distant Alps / Jura ridgeline
  const farPeakFill = lerpHex('#bcc7c9', '#253342', nightBlend);
  ctx.fillStyle = farPeakFill;
  ctx.beginPath();
  ctx.moveTo(0, SURFACE_Y);
  ctx.lineTo(0, 228);
  ctx.lineTo(140, 178);
  ctx.lineTo(290, 206);
  ctx.lineTo(440, 158);
  ctx.lineTo(620, 212);
  ctx.lineTo(810, 168);
  ctx.lineTo(1030, 224);
  ctx.lineTo(1240, 162);
  ctx.lineTo(1440, 214);
  ctx.lineTo(1680, 174);
  ctx.lineTo(1920, 216);
  ctx.lineTo(2090, 182);
  ctx.lineTo(WORLD_W, 210);
  ctx.lineTo(WORLD_W, SURFACE_Y);
  ctx.closePath();
  ctx.fill();

  // Snow caps on taller peaks
  const snowColor = lerpHex('#f7f3ea', '#5c6f82', nightBlend);
  ctx.fillStyle = snowColor;
  const peaks = [
    [140, 178, 42],
    [440, 158, 52],
    [810, 168, 44],
    [1240, 162, 48],
    [1680, 174, 40],
  ];
  for (const [px, py, pw] of peaks) {
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px - pw, py + pw * 0.42);
    ctx.lineTo(px - pw * 0.3, py + pw * 0.34);
    ctx.lineTo(px, py + pw * 0.46);
    ctx.lineTo(px + pw * 0.35, py + pw * 0.33);
    ctx.lineTo(px + pw, py + pw * 0.42);
    ctx.closePath();
    ctx.fill();
  }

  // Ink ridge outline + subtle shading
  ctx.strokeStyle = INK_SOFT;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, 228);
  ctx.lineTo(140, 178);
  ctx.lineTo(290, 206);
  ctx.lineTo(440, 158);
  ctx.lineTo(620, 212);
  ctx.lineTo(810, 168);
  ctx.lineTo(1030, 224);
  ctx.lineTo(1240, 162);
  ctx.lineTo(1440, 214);
  ctx.lineTo(1680, 174);
  ctx.lineTo(1920, 216);
  ctx.lineTo(2090, 182);
  ctx.lineTo(WORLD_W, 210);
  ctx.stroke();

  // Closer rolling Jura foothills
  ctx.fillStyle = lerpHex('#9db09b', '#22302b', nightBlend);
  ctx.beginPath();
  ctx.moveTo(0, SURFACE_Y);
  ctx.quadraticCurveTo(220, 248, 520, 290);
  ctx.quadraticCurveTo(880, 260, 1220, 295);
  ctx.quadraticCurveTo(1560, 272, 2200, 292);
  ctx.lineTo(WORLD_W, SURFACE_Y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawSwissBarnAndPasture(
  ctx: CanvasRenderingContext2D,
  elapsed: number,
  nightBlend: number
) {
  ctx.save();
  // Lush Swiss-French pasture turf band
  const grassTop = lerpHex('#8aa575', '#283827', nightBlend);
  const grassBot = lerpHex('#6f8b5d', '#1d2b1d', nightBlend);
  const gGrad = ctx.createLinearGradient(0, SURFACE_Y - 12, 0, SURFACE_Y + 14);
  gGrad.addColorStop(0, grassTop);
  gGrad.addColorStop(1, grassBot);
  ctx.fillStyle = gGrad;
  ctx.fillRect(0, SURFACE_Y - 6, WORLD_W, 18);

  // Pine trees along pastures
  const treePositions = [52, 86, 304, 488, 765, 1345, 2140];
  for (const tx of treePositions) {
    ctx.fillStyle = '#5a4635';
    ctx.fillRect(tx - 2, SURFACE_Y - 16, 4, 14);
    ctx.fillStyle = lerpHex('#4d6b47', '#1e3022', nightBlend);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(tx, SURFACE_Y - 56);
    ctx.lineTo(tx - 15, SURFACE_Y - 14);
    ctx.lineTo(tx + 15, SURFACE_Y - 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Red Swiss Barn (x = 126..256)
  const bx = 126;
  const bw = 130;
  const bh = 64;
  const by = SURFACE_Y - bh;
  drawMasonryRect(ctx, bx, by + 40, bw, 24, '#cbbba0', 8, 16);
  ctx.fillStyle = lerpHex('#b24638', '#6b2a22', nightBlend);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.fillRect(bx + 4, by, bw - 8, 42);
  ctx.strokeRect(bx + 4, by, bw - 8, 42);

  // Steep pitched Swiss chalet roof
  ctx.fillStyle = lerpHex('#634d3d', '#362a21', nightBlend);
  ctx.beginPath();
  ctx.moveTo(bx - 12, by + 5);
  ctx.lineTo(bx + bw / 2, by - 36);
  ctx.lineTo(bx + bw + 12, by + 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Barn double doors with white X brace
  ctx.fillStyle = '#7a3529';
  ctx.fillRect(bx + 44, by + 24, 42, 40);
  ctx.strokeRect(bx + 44, by + 24, 42, 40);
  ctx.strokeStyle = '#efe7d4';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(bx + 46, by + 26);
  ctx.lineTo(bx + 84, by + 62);
  ctx.moveTo(bx + 84, by + 26);
  ctx.lineTo(bx + 46, by + 62);
  ctx.stroke();

  // Barn loft window (glowing warm amber at night)
  ctx.fillStyle = nightBlend > 0.2 ? `rgba(255, 206, 110, ${0.4 + nightBlend * 0.6})` : '#3e332a';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.fillRect(bx + 57, by - 14, 16, 14);
  ctx.strokeRect(bx + 57, by - 14, 16, 14);

  // Grazing Swiss Cows
  const cows = [
    { x: 325, dir: 1, phase: 0 },
    { x: 960, dir: -1, phase: 2.1 },
    { x: 1030, dir: 1, phase: 4.0 },
  ];
  for (const cow of cows) {
    const graze = Math.sin(elapsed * 1.4 + cow.phase) * 2.2;
    ctx.save();
    ctx.translate(cow.x, SURFACE_Y - 2);
    ctx.scale(cow.dir, 1);
    // Legs
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-7, -6);
    ctx.lineTo(-7, 0);
    ctx.moveTo(-3, -6);
    ctx.lineTo(-3, 0);
    ctx.moveTo(4, -6);
    ctx.lineTo(4, 0);
    ctx.moveTo(8, -6);
    ctx.lineTo(8, 0);
    ctx.stroke();
    // Body
    ctx.fillStyle = '#f5f0e6';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-10, -16, 21, 11, 4);
    ctx.fill();
    ctx.stroke();
    // Black cow patches
    ctx.fillStyle = '#312b26';
    ctx.beginPath();
    ctx.ellipse(-2, -12, 4, 3, 0.3, 0, Math.PI * 2);
    ctx.fill();
    // Grazing head
    ctx.fillStyle = '#f5f0e6';
    ctx.beginPath();
    ctx.roundRect(9, -13 + graze, 7, 6, 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Swiss-French Border Marker & Flags near x = 860
  ctx.fillStyle = '#ded5c2';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.fillRect(856, SURFACE_Y - 20, 8, 20);
  ctx.strokeRect(856, SURFACE_Y - 20, 8, 20);
  // Swiss square cross flag
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(836, SURFACE_Y);
  ctx.lineTo(836, SURFACE_Y - 38);
  ctx.stroke();
  ctx.fillStyle = '#b9362b';
  ctx.fillRect(836, SURFACE_Y - 38, 16, 16);
  ctx.strokeRect(836, SURFACE_Y - 38, 16, 16);
  ctx.fillStyle = '#fbf7ee';
  ctx.fillRect(842.5, SURFACE_Y - 35, 3, 10);
  ctx.fillRect(839, SURFACE_Y - 31.5, 10, 3);
  // French tricolore flag
  ctx.beginPath();
  ctx.moveTo(884, SURFACE_Y);
  ctx.lineTo(884, SURFACE_Y - 38);
  ctx.stroke();
  ctx.fillStyle = '#2d4d7c';
  ctx.fillRect(884, SURFACE_Y - 38, 7, 14);
  ctx.fillStyle = '#fbf7ee';
  ctx.fillRect(891, SURFACE_Y - 38, 7, 14);
  ctx.fillStyle = '#b9362b';
  ctx.fillRect(898, SURFACE_Y - 38, 7, 14);
  ctx.strokeRect(884, SURFACE_Y - 38, 21, 14);

  ctx.restore();
}

function drawCernControlCenter(
  ctx: CanvasRenderingContext2D,
  elapsed: number,
  nightBlend: number,
  collisionFlash: number
) {
  ctx.save();
  const bx = 1435;
  const by = 222;
  const bw = 470;
  const bh = SURFACE_Y - by;

  // Main exterior concrete frame
  drawMasonryRect(ctx, bx, by, bw, bh, lerpHex('#d6dce0', '#3d4a57', nightBlend), 18, 42);

  // Rooftop antenna & satellite telemetry dishes
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(bx + 60, by);
  ctx.lineTo(bx + 60, by - 34);
  ctx.moveTo(bx + 50, by - 22);
  ctx.lineTo(bx + 70, by - 22);
  ctx.stroke();
  // Blinking aviation beacon
  const beaconAlpha = 0.4 + 0.6 * Math.abs(Math.sin(elapsed * 3.1));
  ctx.fillStyle = `rgba(235, 76, 58, ${beaconAlpha})`;
  ctx.beginPath();
  ctx.arc(bx + 60, by - 36, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Control Room Interior Cutaway (left wing)
  const wallCol = lerpHex('#ece6d8', '#223142', nightBlend);
  drawCutawayChamber(ctx, bx + 12, by + 16, 315, bh - 20, wallCol, '#70685d');

  // Warm interior glow at night
  if (nightBlend > 0.05) {
    const glow = ctx.createRadialGradient(bx + 170, by + 65, 12, bx + 170, by + 65, 195);
    glow.addColorStop(0, `rgba(120, 210, 255, ${0.22 * nightBlend})`);
    glow.addColorStop(1, 'rgba(120, 210, 255, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(bx + 12, by + 16, 315, bh - 20);
  }

  // Wall-mounted live LHC Status & Higgs Plot Screens
  const screenSpecs = [
    { x: bx + 28, y: by + 28, w: 86, h: 42, type: 'ring' },
    { x: bx + 124, y: by + 28, w: 96, h: 42, type: 'higgs' },
    { x: bx + 230, y: by + 28, w: 82, h: 42, type: 'cryo' },
  ];
  for (const scr of screenSpecs) {
    ctx.fillStyle = '#182430';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.fillRect(scr.x, scr.y, scr.w, scr.h);
    ctx.strokeRect(scr.x, scr.y, scr.w, scr.h);

    if (scr.type === 'ring') {
      // Mini 27 km LHC ring status
      ctx.strokeStyle = '#5ee6ff';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(scr.x + scr.w / 2, scr.y + scr.h / 2, 13, 0, Math.PI * 2);
      ctx.stroke();
      const ang = elapsed * 2.5;
      ctx.fillStyle = '#ffd24c';
      ctx.beginPath();
      ctx.arc(scr.x + scr.w / 2 + Math.cos(ang) * 13, scr.y + scr.h / 2 + Math.sin(ang) * 13, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = collisionFlash > 0.2 ? '#ff6a4d' : '#6be39a';
      ctx.beginPath();
      ctx.arc(scr.x + 10, scr.y + 10, 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (scr.type === 'higgs') {
      // Invariant mass 125 GeV bump curve
      ctx.strokeStyle = '#f5b841';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const px = scr.x + 8 + i * 3.3;
        const norm = (i - 14) / 3.2;
        const bump = Math.exp(-norm * norm) * (11 + collisionFlash * 6);
        const py = scr.y + scr.h - 8 - (24 - i) * 0.7 - bump;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    } else {
      // Cryogenic 1.9K waveform bars
      for (let b = 0; b < 6; b++) {
        const bhBar = 10 + Math.sin(elapsed * 2 + b) * 5 + 8;
        ctx.fillStyle = '#62d9f5';
        ctx.fillRect(scr.x + 10 + b * 11, scr.y + scr.h - 7 - bhBar, 7, bhBar);
      }
    }
  }

  // Operator Consoles
  ctx.fillStyle = '#5b6770';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.fillRect(bx + 32, by + 84, 120, 14);
  ctx.strokeRect(bx + 32, by + 84, 120, 14);
  ctx.fillRect(bx + 178, by + 84, 118, 14);
  ctx.strokeRect(bx + 178, by + 84, 118, 14);

  // Tier-0 Data Center Server Racks (right wing)
  drawCutawayChamber(ctx, bx + 338, by + 16, 120, bh - 20, '#2a343d', '#545d66');
  for (let r = 0; r < 4; r++) {
    const rx = bx + 347 + r * 27;
    ctx.fillStyle = '#1b2229';
    ctx.strokeStyle = '#6f7c87';
    ctx.lineWidth = 1;
    ctx.fillRect(rx, by + 26, 20, bh - 36);
    ctx.strokeRect(rx, by + 26, 20, bh - 36);
    for (let led = 0; led < 7; led++) {
      const blink = Math.sin(elapsed * 5 + r * 2.1 + led * 1.4) > 0;
      ctx.fillStyle = blink ? '#5ee6ff' : (led % 3 === 0 ? '#f5b841' : '#3d5663');
      ctx.fillRect(rx + 4, by + 32 + led * 9, 4, 2.5);
      ctx.fillRect(rx + 11, by + 32 + led * 9, 4, 2.5);
    }
  }

  // CERN Globe of Science and Innovation (timber geodesic dome, x = 1955..2075)
  const gx = 2015;
  const gy = SURFACE_Y;
  ctx.fillStyle = lerpHex('#c49664', '#5c452d', nightBlend);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(gx, gy - 4, 52, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Wooden louver ribs on the Globe
  ctx.strokeStyle = 'rgba(51, 40, 31, 0.45)';
  ctx.lineWidth = 1.1;
  for (let r = 1; r <= 4; r++) {
    const ry = gy - 4 - r * 11;
    const hw = Math.sqrt(Math.max(0, 52 * 52 - (r * 11) * (r * 11)));
    ctx.beginPath();
    ctx.moveTo(gx - hw, ry);
    ctx.lineTo(gx + hw, ry);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.ellipse(gx, gy - 4, 22, 52, 0, Math.PI, 0);
  ctx.stroke();

  ctx.restore();
}

function drawRockStrata(ctx: CanvasRenderingContext2D, nightBlend: number) {
  ctx.save();
  // 1. Glacial Moraine & Topsoil (y = 335..418)
  ctx.fillStyle = lerpHex('#9e896c', '#5e5242', nightBlend * 0.45);
  ctx.fillRect(0, SURFACE_Y + 5, WORLD_W, 85);

  // 2. Tertiary Molasse Sandstone/Marl (y = 418..620)
  ctx.fillStyle = lerpHex('#8c7c66', '#564d40', nightBlend * 0.45);
  ctx.fillRect(0, 418, WORLD_W, 202);

  // 3. Deep Jurassic Limestone Bedrock (y = 620..1250)
  ctx.fillStyle = lerpHex('#6f6c64', '#4a4843', nightBlend * 0.45);
  ctx.fillRect(0, 620, WORLD_W, WORLD_H - 620);

  // Sedimentary bedding lines & geological hatch strokes
  ctx.strokeStyle = 'rgba(43, 35, 28, 0.24)';
  ctx.lineWidth = 1.2;
  const boundaries = [418, 620, 1140];
  for (const by of boundaries) {
    ctx.beginPath();
    ctx.moveTo(0, by);
    for (let x = 0; x <= WORLD_W; x += 110) {
      ctx.lineTo(x, by + Math.sin(x * 0.008 + by) * 6);
    }
    ctx.stroke();
  }

  // Deterministic gravel pebbles in moraine & limestone brick-like fracture lines
  ctx.fillStyle = 'rgba(51, 40, 31, 0.16)';
  for (let i = 0; i < 95; i++) {
    const px = ((i * 173 + 27) % (WORLD_W - 40)) + 20;
    const py = 352 + ((i * 53) % 58);
    ctx.beginPath();
    ctx.ellipse(px, py, 4 + (i % 4), 2.5, (i % 5) * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = 'rgba(43, 35, 28, 0.16)';
  ctx.lineWidth = 0.9;
  for (let row = 0; row < 12; row++) {
    const ry = 650 + row * 48;
    ctx.beginPath();
    ctx.moveTo(0, ry);
    for (let x = 0; x <= WORLD_W; x += 180) {
      ctx.lineTo(x, ry + Math.cos(x * 0.01 + row) * 4);
    }
    ctx.stroke();
    for (let col = 0; col < 18; col++) {
      const rx = ((col * 135 + row * 47) % (WORLD_W - 60)) + 30;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + 6, ry + 24);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawPx14ShaftAndCrane(
  ctx: CanvasRenderingContext2D,
  cranePhase: number,
  nightBlend: number
) {
  ctx.save();
  // Shaft interior concrete walls (x = 580..672, y = 330..900)
  drawMasonryRect(ctx, SHAFT_X - 10, SURFACE_Y, SHAFT_W + 20, 570, '#78756e', 22, 40);
  drawCutawayChamber(ctx, SHAFT_X, SURFACE_Y, SHAFT_W, 570, '#5a5852', '#474540');

  // Depth gauge markers on shaft wall
  ctx.fillStyle = '#e8dfd0';
  ctx.font = '600 10px "Inter", sans-serif';
  ctx.textAlign = 'left';
  const depths = [
    { label: '-25m', y: 465 },
    { label: '-50m', y: 605 },
    { label: '-75m', y: 745 },
    { label: '-100m', y: 880 },
  ];
  for (const d of depths) {
    ctx.fillStyle = '#e8dfd0';
    ctx.fillText(d.label, SHAFT_X + 6, d.y);
    ctx.strokeStyle = 'rgba(232, 223, 208, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(SHAFT_X, d.y + 4);
    ctx.lineTo(SHAFT_X + SHAFT_W, d.y + 4);
    ctx.stroke();
  }

  // Heavy-equipment surface gantry building & tall yellow lattice crane
  const craneTopY = 178;
  const craneLeft = SHAFT_X - 42;
  const craneRight = SHAFT_X + SHAFT_W + 42;
  // Steel A-frame legs
  ctx.strokeStyle = '#c48d33';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(craneLeft, SURFACE_Y);
  ctx.lineTo(craneLeft + 18, craneTopY);
  ctx.lineTo(craneRight - 18, craneTopY);
  ctx.lineTo(craneRight, SURFACE_Y);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(craneLeft - 3, SURFACE_Y);
  ctx.lineTo(craneLeft + 16, craneTopY - 2);
  ctx.lineTo(craneRight - 16, craneTopY - 2);
  ctx.lineTo(craneRight + 3, SURFACE_Y);
  ctx.stroke();

  // Horizontal gantry bridge
  ctx.fillStyle = '#d49a38';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.fillRect(craneLeft - 14, craneTopY - 14, craneRight - craneLeft + 28, 18);
  ctx.strokeRect(craneLeft - 14, craneTopY - 14, craneRight - craneLeft + 28, 18);

  // Hoist sheave wheel (`drawGear` from drawUtils)
  drawGear(ctx, SHAFT_X + SHAFT_W / 2, craneTopY - 6, 11, 10, cranePhase * 2, '#9a866e');

  // Night crane warning light
  if (nightBlend > 0.1) {
    ctx.fillStyle = `rgba(255, 195, 70, ${nightBlend * 0.9})`;
    ctx.beginPath();
    ctx.arc(craneLeft + 18, craneTopY - 18, 4, 0, Math.PI * 2);
    ctx.arc(craneRight - 18, craneTopY - 18, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Suspended Cryostat Segment being lowered down PX14
  const hookY = 470 + Math.sin(cranePhase) * 32;
  const cx = SHAFT_X + SHAFT_W / 2;
  ctx.strokeStyle = '#33281f';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx - 10, craneTopY + 4);
  ctx.lineTo(cx - 10, hookY);
  ctx.moveTo(cx + 10, craneTopY + 4);
  ctx.lineTo(cx + 10, hookY);
  ctx.stroke();

  // Suspended blue magnet module
  ctx.fillStyle = '#4c7592';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(cx - 26, hookY, 52, 24, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#d7e2e7';
  ctx.fillRect(cx - 20, hookY + 6, 40, 4);

  // Fiber & Cryo Utility Conduit from Control Center down to right tunnel (x = 1660)
  ctx.fillStyle = '#4e5459';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.fillRect(1646, SURFACE_Y, 22, 415);
  ctx.strokeRect(1646, SURFACE_Y, 22, 415);
  ctx.strokeStyle = '#57b8e6';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(1653, SURFACE_Y + 4);
  ctx.lineTo(1653, 750);
  ctx.stroke();
  ctx.strokeStyle = '#e2a346';
  ctx.beginPath();
  ctx.moveTo(1661, SURFACE_Y + 4);
  ctx.lineTo(1661, 750);
  ctx.stroke();

  ctx.restore();
}

function drawDipoleTunnelSection(
  ctx: CanvasRenderingContext2D,
  xStart: number,
  xEnd: number,
  magnetXs: number[],
  s: CernLhcState,
  elapsed: number,
  isLeft: boolean
) {
  ctx.save();
  const tunnelTop = 742;
  const tunnelH = 158;
  const w = xEnd - xStart;

  // Concrete tunnel casing + recessed chamber
  drawMasonryRect(ctx, xStart, tunnelTop - 10, w, tunnelH + 20, '#8b877f', 20, 44);
  drawCutawayChamber(ctx, xStart, tunnelTop, w, tunnelH, '#dad4c8', '#78736b');

  // Ceiling fluorescent lighting strips
  const lightAlpha = 0.45 + s.nightBlend * 0.55;
  for (let lx = xStart + 40; lx < xEnd - 30; lx += 110) {
    ctx.fillStyle = `rgba(248, 246, 232, ${lightAlpha})`;
    ctx.strokeStyle = INK_SOFT;
    ctx.lineWidth = 1;
    ctx.fillRect(lx, tunnelTop + 4, 48, 5);
    ctx.strokeRect(lx, tunnelTop + 4, 48, 5);
  }

  // QRL Cryogenic Liquid-Helium Distribution Header (y = 766)
  ctx.fillStyle = '#b9c4ca';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.fillRect(xStart, 758, w, 16);
  ctx.strokeRect(xStart, 758, w, 16);

  // QRL vertical cryogenic jumper boxes to each magnet
  for (const mx of magnetXs) {
    ctx.fillStyle = '#9aa8b0';
    ctx.fillRect(mx + 42, 774, 16, 22);
    ctx.strokeRect(mx + 42, 774, 16, 22);
  }

  // Animated 1.9 K Superfluid Helium flow inside QRL & magnet jackets
  if (s.cryoFlow) {
    ctx.save();
    const cryoGlow = ctx.createLinearGradient(xStart, 758, xStart, 774);
    cryoGlow.addColorStop(0, 'rgba(90, 220, 255, 0.35)');
    cryoGlow.addColorStop(0.5, 'rgba(165, 242, 255, 0.72)');
    cryoGlow.addColorStop(1, 'rgba(90, 220, 255, 0.35)');
    ctx.fillStyle = cryoGlow;
    ctx.fillRect(xStart, 759, w, 14);

    // Moving cyan superfluid droplets
    for (const drop of s.cryoDrops) {
      if (drop.x >= xStart && drop.x <= xEnd) {
        ctx.fillStyle = 'rgba(220, 252, 255, 0.9)';
        ctx.beginPath();
        ctx.arc(drop.x, drop.y + Math.sin(elapsed * 4 + drop.phase) * 1.5, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // Blue LHC Superconducting Dipole Cryostats
  for (let i = 0; i < magnetXs.length; i++) {
    const mx = magnetXs[i];
    const mw = 136;
    const my = 795;
    const mh = 54;

    // Support jacks anchored to tunnel floor
    ctx.fillStyle = '#5c554c';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.fillRect(mx + 18, my + mh, 12, 45);
    ctx.strokeRect(mx + 18, my + mh, 12, 45);
    ctx.fillRect(mx + mw - 30, my + mh, 12, 45);
    ctx.strokeRect(mx + mw - 30, my + mh, 12, 45);

    // Main CERN-blue dipole cryostat body
    const bodyGrad = ctx.createLinearGradient(0, my, 0, my + mh);
    bodyGrad.addColorStop(0, '#6a93ad');
    bodyGrad.addColorStop(0.35, '#46708d');
    bodyGrad.addColorStop(1, '#315269');
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(mx, my, mw, mh, 7);
    ctx.fill();
    ctx.stroke();

    // End bellows interconnect sleeve
    if (i < magnetXs.length - 1) {
      ctx.fillStyle = '#8b959c';
      ctx.fillRect(mx + mw, my + 12, 26, mh - 24);
      ctx.strokeRect(mx + mw, my + 12, 26, mh - 24);
    }

    // Cutaway window inside dipole showing NbTi copper coils & 1.9K He bath
    ctx.fillStyle = '#243542';
    ctx.fillRect(mx + 18, my + 10, mw - 36, mh - 20);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.1;
    ctx.strokeRect(mx + 18, my + 10, mw - 36, mh - 20);

    // Copper superconducting NbTi coil collars
    ctx.fillStyle = '#c77f3e';
    ctx.fillRect(mx + 22, my + 13, mw - 44, 7);
    ctx.fillRect(mx + 22, my + mh - 20, mw - 44, 7);

    // Liquid helium cold-mass cyan tint inside window
    if (s.cryoFlow) {
      ctx.fillStyle = 'rgba(105, 228, 255, 0.25)';
      ctx.fillRect(mx + 22, my + 20, mw - 44, mh - 40);
    }

    // X-ray magnetic dipole field arrows (8.3 Tesla vertical B-field)
    if (s.xrayActive) {
      ctx.save();
      ctx.strokeStyle = '#73e5ff';
      ctx.lineWidth = 1.3;
      for (let fx = mx + 36; fx <= mx + mw - 36; fx += 22) {
        ctx.beginPath();
        ctx.moveTo(fx, my + 4);
        ctx.lineTo(fx, my + mh - 4);
        ctx.lineTo(fx - 3, my + mh - 9);
        ctx.moveTo(fx, my + mh - 4);
        ctx.lineTo(fx + 3, my + mh - 9);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // Yellow safety walkway stripe on tunnel floor
  ctx.fillStyle = '#d9b24c';
  ctx.fillRect(xStart, tunnelTop + tunnelH - 10, w, 4);

  // Continuous vacuum beam-pipe threading into ATLAS
  ctx.fillStyle = s.xrayActive ? 'rgba(214, 223, 226, 0.9)' : '#8d99a1';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.fillRect(xStart, BEAM_Y - 4, w, 8);
  ctx.strokeRect(xStart, BEAM_Y - 4, w, 8);

  // Subtle beam direction chevron markers on pipe when X-Ray is active
  if (s.xrayActive) {
    ctx.strokeStyle = isLeft ? '#f5b841' : '#5ee6ff';
    ctx.lineWidth = 1.6;
    const dir = isLeft ? 1 : -1;
    for (let cx = xStart + 45; cx < xEnd - 45; cx += 95) {
      ctx.beginPath();
      ctx.moveTo(cx - dir * 6, BEAM_Y - 9);
      ctx.lineTo(cx + dir * 4, BEAM_Y);
      ctx.lineTo(cx - dir * 6, BEAM_Y + 9);
      ctx.stroke();
    }
  }

  ctx.restore();
}

function drawAtlasCavernAndDetector(
  ctx: CanvasRenderingContext2D,
  s: CernLhcState,
  elapsed: number
) {
  ctx.save();
  // Concrete UX15 Cavern Vault Arch
  drawMasonryRect(
    ctx,
    CAVERN_X - 18,
    CAVERN_TOP - 22,
    CAVERN_W + 36,
    CAVERN_BOT - CAVERN_TOP + 38,
    '#7c786f',
    24,
    46
  );
  drawCutawayChamber(
    ctx,
    CAVERN_X,
    CAVERN_TOP,
    CAVERN_W,
    CAVERN_BOT - CAVERN_TOP,
    lerpHex('#dfd9cc', '#27313b', s.nightBlend * 0.72),
    '#5e5951'
  );

  // Cavern floodlight cones (stronger at night)
  const floodAlpha = 0.14 + s.nightBlend * 0.34;
  for (const fx of [CAVERN_X + 120, IP1_X, CAVERN_X + CAVERN_W - 120]) {
    const fGrad = ctx.createRadialGradient(fx, CAVERN_TOP + 12, 8, fx, IP1_Y, 370);
    fGrad.addColorStop(0, `rgba(255, 244, 210, ${floodAlpha})`);
    fGrad.addColorStop(1, 'rgba(255, 244, 210, 0)');
    ctx.fillStyle = fGrad;
    ctx.beginPath();
    ctx.moveTo(fx - 18, CAVERN_TOP + 6);
    ctx.lineTo(fx + 18, CAVERN_TOP + 6);
    ctx.lineTo(fx + 220, CAVERN_BOT);
    ctx.lineTo(fx - 220, CAVERN_BOT);
    ctx.closePath();
    ctx.fill();
  }

  // Overhead yellow cavern bridge crane
  ctx.fillStyle = '#d49a38';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.fillRect(CAVERN_X + 12, CAVERN_TOP + 18, CAVERN_W - 24, 15);
  ctx.strokeRect(CAVERN_X + 12, CAVERN_TOP + 18, CAVERN_W - 24, 15);
  drawGear(ctx, CAVERN_X + 160, CAVERN_TOP + 25, 8, 8, elapsed * 0.6, '#8d7963');
  drawGear(ctx, CAVERN_X + CAVERN_W - 160, CAVERN_TOP + 25, 8, 8, elapsed * 0.6, '#8d7963');

  // Steel maintenance gantry walkways flanking ATLAS
  const gantryYs = [710, 825, 940];
  for (const gy of gantryYs) {
    ctx.fillStyle = '#5c666e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.fillRect(CAVERN_X + 12, gy, 118, 8);
    ctx.strokeRect(CAVERN_X + 12, gy, 118, 8);
    ctx.fillRect(CAVERN_X + CAVERN_W - 130, gy, 118, 8);
    ctx.strokeRect(CAVERN_X + CAVERN_W - 130, gy, 118, 8);
    // Safety handrail
    ctx.strokeStyle = '#d9b24c';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(CAVERN_X + 12, gy - 12);
    ctx.lineTo(CAVERN_X + 130, gy - 12);
    ctx.moveTo(CAVERN_X + CAVERN_W - 130, gy - 12);
    ctx.lineTo(CAVERN_X + CAVERN_W - 12, gy - 12);
    ctx.stroke();
  }

  // Concrete Bedplate Feet cradling ATLAS (7,000 tonnes)
  ctx.fillStyle = '#8b867d';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.fillRect(920, 995, 420, 44);
  ctx.strokeRect(920, 995, 420, 44);

  // === ATLAS 7-STORY CYLINDRICAL "ONION-SHELL" CUTAWAY ===
  // Lengthwise barrel centered at (IP1_X = 1130, IP1_Y = 820)
  // Outer radius H = 180 (y = 640..1000), Total length = 560 (x = 850..1410)
  const cx = IP1_X;
  const cy = IP1_Y;

  // 1. Outer Muon Spectrometer End-Cap "Big Wheels" & Barrel Chambers (x = 850..1410, r = 180)
  ctx.fillStyle = '#607a8c';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(cx - 280, cy - 180, 560, 360, 14);
  ctx.fill();
  ctx.stroke();

  // Muon Drift-Tube segmented chamber boxes around perimeter
  ctx.fillStyle = '#88a1b0';
  for (let bx = cx - 265; bx <= cx + 225; bx += 55) {
    ctx.fillRect(bx, cy - 174, 46, 28);
    ctx.strokeRect(bx, cy - 174, 46, 28);
    ctx.fillRect(bx, cy + 146, 46, 28);
    ctx.strokeRect(bx, cy + 146, 46, 28);
  }
  // Left & Right Endcap Muon Big Wheels
  for (const wx of [cx - 266, cx + 238]) {
    ctx.fillStyle = '#9db3bf';
    ctx.fillRect(wx, cy - 166, 28, 332);
    ctx.strokeRect(wx, cy - 166, 28, 332);
  }

  // 2. Barrel Toroid Superconducting Magnet Coils (r = 142, silvery-aluminum race-track coils)
  ctx.fillStyle = '#384b59';
  ctx.fillRect(cx - 230, cy - 140, 460, 280);
  ctx.strokeRect(cx - 230, cy - 140, 460, 280);

  // Iconic horizontal ATLAS Toroid coil loops (top, middle-cut, bottom)
  const toroidBands = [cy - 132, cy - 102, cy + 78, cy + 108];
  for (const ty of toroidBands) {
    const tGrad = ctx.createLinearGradient(0, ty, 0, ty + 24);
    tGrad.addColorStop(0, '#cfdbe0');
    tGrad.addColorStop(0.5, '#9ab0bd');
    tGrad.addColorStop(1, '#6f8796');
    ctx.fillStyle = tGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(cx - 218, ty, 436, 24, 11);
    ctx.fill();
    ctx.stroke();
  }

  // 3. Tile Hadronic Calorimeter Shell (ochre-bronze segmented tiles, r = 95)
  ctx.fillStyle = '#9c6334';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(cx - 175, cy - 92, 350, 184, 10);
  ctx.fill();
  ctx.stroke();
  // Tile segment lines
  ctx.strokeStyle = 'rgba(51, 40, 31, 0.35)';
  ctx.lineWidth = 1;
  for (let tx = cx - 150; tx < cx + 170; tx += 25) {
    ctx.beginPath();
    ctx.moveTo(tx, cy - 92);
    ctx.lineTo(tx, cy + 92);
    ctx.stroke();
  }

  // 4. Liquid Argon (LAr) Electromagnetic Calorimeter (warm bright copper, r = 62)
  ctx.fillStyle = '#d18842';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(cx - 136, cy - 60, 272, 120, 8);
  ctx.fill();
  ctx.stroke();

  // Cryo-tank end-plugs
  ctx.fillStyle = '#e0a969';
  ctx.fillRect(cx - 130, cy - 52, 24, 104);
  ctx.strokeRect(cx - 130, cy - 52, 24, 104);
  ctx.fillRect(cx + 106, cy - 52, 24, 104);
  ctx.strokeRect(cx + 106, cy - 52, 24, 104);

  // 5. Inner Silicon Pixel & SCT Tracker Cavity (r = 32)
  ctx.fillStyle = '#222d36';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(cx - 98, cy - 32, 196, 64, 6);
  ctx.fill();
  ctx.stroke();

  // Concentric silicon tracker staves around IP1
  ctx.strokeStyle = '#9ec6d6';
  ctx.lineWidth = 1.2;
  for (const rOff of [12, 20, 27]) {
    ctx.strokeRect(cx - 82 + rOff, cy - rOff, 164 - rOff * 2, rOff * 2);
  }

  // Central Beryllium Vacuum Beam Pipe running straight through ATLAS
  ctx.fillStyle = s.xrayActive ? '#d9eef5' : '#a8b7bf';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.fillRect(CAVERN_X, cy - 3.5, CAVERN_W, 7);
  ctx.strokeRect(CAVERN_X, cy - 3.5, CAVERN_W, 7);

  // X-Ray Toroidal & Solenoidal Magnetic Flux Visualization
  if (s.xrayActive) {
    ctx.save();
    ctx.strokeStyle = 'rgba(110, 232, 255, 0.72)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 4]);
    // Central 2T Solenoid longitudinal field lines
    for (const fy of [cy - 22, cy + 22]) {
      ctx.beginPath();
      ctx.moveTo(cx - 125, fy);
      ctx.lineTo(cx + 125, fy);
      ctx.stroke();
    }
    // Toroid azimuthal loops
    ctx.beginPath();
    ctx.ellipse(cx, cy, 205, 118, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

function drawProtonBeamsAndCollisions(
  ctx: CanvasRenderingContext2D,
  s: CernLhcState,
  elapsed: number
) {
  ctx.save();

  // Steady circulating beam bunches in left & right vacuum pipes
  for (let i = 0; i < 6; i++) {
    const p1 = ((elapsed * 0.42 + i / 6) % 1) * (IP1_X - 40) + 40;
    const p2 = WORLD_W - 40 - ((elapsed * 0.42 + i / 6) % 1) * (WORLD_W - 40 - IP1_X);

    // Beam 1 (amber-gold clockwise protons)
    ctx.fillStyle = 'rgba(245, 184, 65, 0.9)';
    ctx.beginPath();
    ctx.ellipse(p1, BEAM_Y, 10, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Beam 2 (cyan counter-clockwise protons)
    ctx.fillStyle = 'rgba(94, 230, 255, 0.9)';
    ctx.beginPath();
    ctx.ellipse(p2, BEAM_Y, 10, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Triggered high-luminosity converging proton pulses
  if (s.collisionTriggerActive) {
    const x1 = 40 + s.beamPhase * (IP1_X - 40);
    const x2 = WORLD_W - 40 - s.beamPhase * (WORLD_W - 40 - IP1_X);

    for (const [bx, col] of [
      [x1, '#ffd24c'],
      [x2, '#62e8ff'],
    ] as const) {
      const glow = ctx.createRadialGradient(bx, BEAM_Y, 2, bx, BEAM_Y, 24);
      glow.addColorStop(0, '#ffffff');
      glow.addColorStop(0.35, col);
      glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(bx, BEAM_Y, 24, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Collision Burst Flash & Particle Shower Tracks
  if (s.collisionFlash > 0.01) {
    const rFlash = 14 + s.collisionFlash * 38;
    const fGrad = ctx.createRadialGradient(IP1_X, IP1_Y, 2, IP1_X, IP1_Y, rFlash);
    fGrad.addColorStop(0, `rgba(255, 255, 245, ${s.collisionFlash})`);
    fGrad.addColorStop(0.45, `rgba(255, 210, 80, ${s.collisionFlash * 0.75})`);
    fGrad.addColorStop(1, 'rgba(255, 180, 60, 0)');
    ctx.fillStyle = fGrad;
    ctx.beginPath();
    ctx.arc(IP1_X, IP1_Y, rFlash, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const burst of s.bursts) {
    const fade = Math.max(0, 1 - burst.age / burst.maxAge);
    for (const tr of burst.tracks) {
      const localAge = burst.age - tr.delay;
      if (localAge <= 0) continue;
      const growth = Math.min(1, localAge / 0.28);
      const len = tr.length * growth;

      ctx.save();
      ctx.globalAlpha = fade * (tr.kind === 'higgs' || tr.kind === 'muon' ? 0.96 : 0.84);
      ctx.strokeStyle = tr.color;
      ctx.lineWidth = tr.width;
      if (tr.dashed) ctx.setLineDash([6, 4]);

      const ex = IP1_X + Math.cos(tr.angle) * len;
      const ey = IP1_Y + Math.sin(tr.angle) * len;
      const perpX = -Math.sin(tr.angle) * tr.curvature * len * 0.35;
      const perpY = Math.cos(tr.angle) * tr.curvature * len * 0.35;
      const cx = (IP1_X + ex) * 0.5 + perpX;
      const cy = (IP1_Y + ey) * 0.5 + perpY;

      ctx.beginPath();
      ctx.moveTo(IP1_X, IP1_Y);
      ctx.quadraticCurveTo(cx, cy, ex, ey);
      ctx.stroke();

      // Energy deposit shower dot at calorimeter / muon hit
      if (growth > 0.85 && (tr.kind === 'em' || tr.kind === 'hadron' || tr.kind === 'higgs')) {
        ctx.setLineDash([]);
        ctx.fillStyle = tr.color;
        ctx.beginPath();
        ctx.arc(ex, ey, tr.kind === 'higgs' ? 3.5 : 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  ctx.restore();
}

function drawCernYellowBicycle(ctx: CanvasRenderingContext2D, x: number, y: number, dir: 1 | -1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);

  // Wheels
  ctx.strokeStyle = '#2d2620';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(-8, -5, 5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(8, -5, 5, 0, Math.PI * 2);
  ctx.stroke();

  // Classic yellow CERN frame
  ctx.strokeStyle = '#e8b938';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-8, -5);
  ctx.lineTo(-1, -5);
  ctx.lineTo(4, -12);
  ctx.lineTo(-5, -12);
  ctx.closePath();
  ctx.moveTo(4, -12);
  ctx.lineTo(8, -5);
  ctx.moveTo(4, -12);
  ctx.lineTo(5, -16);
  ctx.lineTo(8, -16);
  ctx.stroke();

  ctx.restore();
}

export const cernLhcScene: SceneDefinition = {
  id: 'cern-lhc',
  title: 'CERN LHC & ATLAS',
  shortTitle: 'CERN LHC & ATLAS',
  continent: 'europe',
  country: 'Switzerland & France',
  categories: ['Particle Physics', 'Megascience'],
  sortOrder: 18,
  emblemSvg: `<svg viewBox="0 0 180 90" width="100%" height="90" style="display:block"><rect x="0" y="0" width="180" height="28" fill="#d6dfe2"/><rect x="0" y="28" width="180" height="62" fill="#6f6c64"/><rect x="8" y="54" width="38" height="16" rx="3" fill="#526f82" stroke="#33281f" stroke-width="1.1"/><rect x="134" y="54" width="38" height="16" rx="3" fill="#526f82" stroke="#33281f" stroke-width="1.1"/><rect x="50" y="34" width="80" height="50" rx="5" fill="#526f82" stroke="#33281f" stroke-width="1.3"/><rect x="64" y="42" width="52" height="34" rx="4" fill="#c77f3e" stroke="#33281f" stroke-width="1.1"/><rect x="76" y="50" width="28" height="18" rx="3" fill="#222d36" stroke="#33281f" stroke-width="1"/><line x1="8" y1="59" x2="172" y2="59" stroke="#f5b841" stroke-width="1.5"/><line x1="90" y1="59" x2="112" y2="41" stroke="#ffd24c" stroke-width="1.4" stroke-dasharray="3,2"/><line x1="90" y1="59" x2="66" y2="75" stroke="#64e2ff" stroke-width="1.4"/><circle cx="90" cy="59" r="3.5" fill="#fff7d6"/></svg>`,
  era: 'Modern Science · 2008',
  location: 'Geneva Border (100m Underground)',
  tagline:
    '1.9K liquid-helium superconducting magnets and the 7-story ATLAS particle detector 100m beneath Alpine farmland.',
  palette: ['#d6dfe2', '#526f82', '#c77f3e'],
  worldWidth: WORLD_W,
  worldHeight: WORLD_H,
  defaultFocus: { x: 1100, y: 640, zoom: 0.72 },
  callouts: CALLOUTS,
  actions: [
    {
      id: 'trigger-collision',
      label: 'Trigger Proton Collision',
      description:
        'Accelerate twin counter-rotating proton bunches to collide head-on at IP1 inside ATLAS.',
      icon: 'collision',
      isActive: (s) => Boolean((s as unknown as CernLhcState).collisionTriggerActive),
    },
    {
      id: 'toggle-cryo',
      label: '1.9K Liquid-Helium Flow',
      description:
        'Circulate superfluid liquid helium at -271.3°C through the QRL header and blue dipole magnets.',
      icon: 'cryo',
      isActive: (s) => Boolean((s as unknown as CernLhcState).cryoFlow),
    },
    {
      id: 'toggle-xray',
      label: 'Beam-Pipe & Field X-Ray',
      description:
        'Reveal the 8.3-Tesla dipole magnetic fields, ATLAS toroid flux loops, and vacuum beam pipe.',
      icon: 'xray',
      isActive: (s) => Boolean((s as unknown as CernLhcState).xrayActive),
    },
    {
      id: 'toggle-night',
      label: 'Night Shift Control Room',
      description:
        'Switch to an Alpine starry night with glowing CERN Control Centre consoles and cavern floodlights.',
      icon: 'night',
      isActive: (s) => Boolean((s as unknown as CernLhcState).nightMode),
    },
  ],
  createState: () => {
    const drops: CryoBubble[] = [];
    for (let i = 0; i < 36; i++) {
      drops.push({
        x: (i * 64) % WORLD_W,
        y: 766,
        vx: i % 2 === 0 ? 78 : -78,
        phase: i * 0.7,
      });
    }
    const state: CernLhcState = {
      cryoFlow: true,
      xrayActive: false,
      nightMode: false,
      nightBlend: 0,
      collisionTriggerActive: false,
      beamPhase: 0,
      collisionFlash: 0.35,
      bursts: [createBurst(0.8)],
      cryoDrops: drops,
      cranePhase: 0,
      bikeX: 1840,
      bikeDir: -1,
      people: createPeople(),
    };
    return state as unknown as Record<string, unknown>;
  },
  triggerAction: (raw, actionId) => {
    const s = raw as unknown as CernLhcState;
    if (actionId === 'trigger-collision') {
      s.collisionTriggerActive = true;
      s.beamPhase = 0;
      soundEngine.playClick();
    } else if (actionId === 'toggle-cryo') {
      s.cryoFlow = !s.cryoFlow;
      soundEngine.playSteam();
    } else if (actionId === 'toggle-xray') {
      s.xrayActive = !s.xrayActive;
      soundEngine.playClick();
    } else if (actionId === 'toggle-night') {
      s.nightMode = !s.nightMode;
      soundEngine.playClick();
    }
  },
  getPeople: (raw) => (raw as unknown as CernLhcState).people,
  update: (raw, dt, elapsed) => {
    const s = raw as unknown as CernLhcState;

    // Smooth day/night transition
    const targetNight = s.nightMode ? 1 : 0;
    s.nightBlend += (targetNight - s.nightBlend) * Math.min(1, dt * 3.0);

    // Crane hoist bobbing
    s.cranePhase += dt * 0.65;

    // Cryogenic liquid helium circulation
    if (s.cryoFlow) {
      for (const drop of s.cryoDrops) {
        drop.x += drop.vx * dt;
        if (drop.x > WORLD_W) drop.x -= WORLD_W;
        if (drop.x < 0) drop.x += WORLD_W;
      }
    }

    // Triggered collision convergence
    if (s.collisionTriggerActive) {
      s.beamPhase += dt * 1.35;
      if (s.beamPhase >= 1) {
        s.collisionTriggerActive = false;
        s.beamPhase = 0;
        s.collisionFlash = 1.0;
        s.bursts.push(createBurst(1.15));
        soundEngine.playBell();
        soundEngine.playBoom();
      }
    } else if (s.bursts.length === 0 || (s.bursts[s.bursts.length - 1].age > 2.4 && Math.random() < dt * 1.4)) {
      // Periodic gentle ambient collision events while running
      s.collisionFlash = 0.65;
      s.bursts.push(createBurst(0.75));
    }

    s.collisionFlash = Math.max(0, s.collisionFlash - dt * 1.6);

    for (let i = s.bursts.length - 1; i >= 0; i--) {
      s.bursts[i].age += dt;
      if (s.bursts[i].age >= s.bursts[i].maxAge) {
        s.bursts.splice(i, 1);
      }
    }

    // Bicycle patrol in right tunnel
    s.bikeX += s.bikeDir * dt * 52;
    if (s.bikeX < 1560) {
      s.bikeX = 1560;
      s.bikeDir = 1;
    } else if (s.bikeX > 2090) {
      s.bikeX = 2090;
      s.bikeDir = -1;
    }

    // Animate people & dynamic thoughts
    for (const p of s.people) {
      if (p.id === 'cern-biker') {
        p.x = s.bikeX;
        p.facing = s.bikeDir;
      } else if (p.id === 'cern-cryo-eng') {
        p.x = 340 + Math.sin(elapsed * 0.45) * 115;
        p.facing = Math.cos(elapsed * 0.45) >= 0 ? 1 : -1;
        p.walkPhase += dt * 4.2;
        p.thought = s.cryoFlow
          ? 'Superfluid helium circulating at 1.9 K—all 1,232 dipoles superconducting!'
          : 'Helium flow paused—warming coils monitored carefully.';
      } else if (p.id === 'cern-detector-tech') {
        p.x = 835 + Math.sin(elapsed * 0.35 + 1.2) * 42;
        p.facing = Math.cos(elapsed * 0.35 + 1.2) >= 0 ? 1 : -1;
        p.walkPhase += dt * 3.2;
        p.thought = s.xrayActive
          ? 'X-Ray active: look at the 2-Tesla solenoid & toroid magnetic flux!'
          : 'Inspecting the 25-meter barrel toroid cryogenic feedthrough.';
      } else if (p.id === 'cern-physicist') {
        p.x = 1525 + Math.sin(elapsed * 0.5) * 28;
        p.facing = Math.cos(elapsed * 0.5) >= 0 ? 1 : -1;
        p.walkPhase += dt * 2.5;
        p.thought = s.collisionFlash > 0.3
          ? 'Clean event at IP1! Two high-energy photon tracks recorded!'
          : s.nightMode
          ? 'Night shift smooth—13.6 TeV beams locked in stable orbit.'
          : 'Luminosity is stable—watch IP1 for high-mass Higgs candidates!';
      } else if (p.id === 'cern-geologist') {
        p.x = 395 + Math.sin(elapsed * 0.3) * 35;
        p.facing = Math.cos(elapsed * 0.3) >= 0 ? 1 : -1;
        p.walkPhase += dt * 2.8;
      }
    }
  },
  draw: (ctx, raw, elapsed, options) => {
    const s = raw as unknown as CernLhcState;

    // 1. Sky, Jura Mountains & Surface Farms
    drawJuraMountainsAndSky(ctx, elapsed, s.nightBlend);
    drawRockStrata(ctx, s.nightBlend);
    drawSwissBarnAndPasture(ctx, elapsed, s.nightBlend);
    drawCernControlCenter(ctx, elapsed, s.nightBlend, s.collisionFlash);

    // 2. 100m PX14 Heavy-Equipment Access Shaft
    drawPx14ShaftAndCrane(ctx, s.cranePhase, s.nightBlend);

    // 3. Left & Right LHC Cryogenic Dipole Magnet Tunnels
    drawDipoleTunnelSection(ctx, 20, 580, [48, 210, 372], s, elapsed, true);
    drawDipoleTunnelSection(ctx, 672, 760, [], s, elapsed, true);
    drawDipoleTunnelSection(ctx, 1500, 2180, [1535, 1698, 1861, 2024], s, elapsed, false);

    // 4. 7-Story ATLAS Detector Cavern & Cutaway
    drawAtlasCavernAndDetector(ctx, s, elapsed);

    // 5. Twin Proton Beams & Particle Collision Fireworks
    drawProtonBeamsAndCollisions(ctx, s, elapsed);

    // 6. Yellow CERN Bicycle beneath Marco Rossi
    drawCernYellowBicycle(ctx, s.bikeX, 894, s.bikeDir);

    // 7. Animated Characters
    for (const p of s.people) {
      drawPerson(ctx, p, options.followedPersonId === p.id, options.hoveredPersonId === p.id);
    }

    // 8. World-space Labels & Interactive Callout Badges
    if (options.showLabels) {
      ctx.save();
      drawWorldLabel(ctx, 'JURA MOUNTAINS · GENEVA BORDER', 420, 142, 13);
      drawWorldLabel(ctx, 'PX14 SHAFT (-100M)', 626, 365, 12);
      drawWorldLabel(ctx, 'CERN CONTROL CENTRE', 1600, 198, 14);
      drawWorldLabel(ctx, 'GLOBE OF SCIENCE', 2015, 255, 12);
      drawWorldLabel(ctx, 'TERTIARY MOLASSE', 235, 505, 12);
      drawWorldLabel(ctx, 'JURASSIC LIMESTONE', 235, 678, 12);
      drawWorldLabel(ctx, 'LHC 1.9 K DIPOLE MAGNETS', 300, 725, 13);
      drawWorldLabel(ctx, 'QRL LIQUID HELIUM LINE', 1840, 725, 13);
      drawWorldLabel(ctx, 'ATLAS 7-STORY DETECTOR CAVERN (UX15)', 1130, 578, 15);
      drawWorldLabel(ctx, 'IP1 COLLISION POINT', 1130, 1022, 12);

      for (const c of CALLOUTS) {
        drawCalloutBadge(
          ctx,
          c,
          options.selectedCalloutId === c.id,
          options.hoveredCalloutId === c.id,
          elapsed
        );
      }
      ctx.restore();
    }
  },
};

export default cernLhcScene;
