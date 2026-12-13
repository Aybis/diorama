import {
  INK,
  INK_SOFT,
  drawCalloutBadge,
  drawCloud,
  drawCutawayChamber,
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

interface VaporPuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
  kind: 'lox' | 'steam' | 'exhaust';
}

interface SaturnVState {
  ignitionActive: boolean;
  ignitionBlend: number; // 0 = standby, 1 = full F-1 thrust
  armsRetracted: boolean;
  armProgress: number; // 0 = connected to rocket, 1 = fully swung back
  fuelXray: boolean;
  fuelBlend: number; // 0 = standard cutaway, 1 = glowing cryogenic X-ray
  nightMode: boolean;
  nightBlend: number; // 0 = Florida coastal day, 1 = starry night launch
  elevatorY: number;
  treadPhase: number;
  puffs: VaporPuff[];
  people: Person[];
}

// Core architectural anchors in 2200x1250 world space
const ROCKET_CX = 1135;
const MLP_TOP = 715;
const MLP_BOTTOM = 785;
const GROUND_Y = 835;
const LUT_X = 845;
const LUT_W = 128;
const LUT_TOP = 108;
const TRENCH_TOP = 835;
const TRENCH_BOTTOM = 1135;

const CALLOUTS: Callout[] = [
  {
    id: 'saturn-f1',
    number: 1,
    title: 'Five F-1 Engines (34.5 MN Thrust)',
    subtitle: 'Most powerful single-chamber liquid rocket engines ever flown',
    category: 'Machinery',
    x: 1135,
    y: 694,
    tourZoom: 1.8,
    description:
      'Clustered at the tail of the S-IC first stage, five Rocketdyne F-1 engines burn 13 metric tons of RP-1 kerosene and liquid oxygen every single second—generating 7.6 million pounds (34.5 MN) of thrust to heave the 2,970-ton Saturn V off Pad 39A.',
    funFact:
      'Each F-1 turbopump alone develops 55,000 horsepower—roughly equal to the engine output of 30 diesel locomotives—just to force fuel into one combustion chamber.',
    engineeringNote:
      'The center F-1 is fixed while the four outer engines gimbal ±5.1° via high-pressure RP-1 hydraulic actuators for pitch, yaw, and roll control. Regenerative cooling routes cold kerosene through 178 tubular nickel-alloy Inconel-X750 walls around the 3,300°C nozzle throat.',
  },
  {
    id: 'saturn-sic',
    number: 2,
    title: 'S-IC Kerosene & Liquid Oxygen Tanks',
    subtitle: '2,160-ton first-stage propellant reservoir & suction tunnels',
    category: 'Engineering',
    x: 1135,
    y: 598,
    tourZoom: 1.65,
    description:
      'Nearly 85% of the S-IC’s mass is propellant: an upper tank holding 331,000 gallons of super-chilled Liquid Oxygen (LOX) at −183°C and a lower tank holding 203,000 gallons of refined RP-1 kerosene. Five vertical suction tunnels carry LOX straight through the kerosene tank down to the F-1 engines.',
    funFact:
      'If you parked a 1969 Volkswagen Beetle inside the S-IC LOX tank, you could stack them three wide and five high with room to spare.',
    engineeringNote:
      'Constructed from milled 2219-T87 aluminum alloy skin-stringer panels with internal anti-slosh ring baffles. Helium gas stored in four submerged spherical bottles inside the LOX tank pressurizes the RP-1 tank to prevent pogo oscillation and turbopump cavitation.',
  },
  {
    id: 'saturn-upper',
    number: 3,
    title: 'S-II & S-IVB Cryogenic Hydrogen Stages',
    subtitle: 'Six liquid-hydrogen J-2 engines & common-bulkhead tanks',
    category: 'Engineering',
    x: 1135,
    y: 446,
    tourZoom: 1.65,
    description:
      'Once the first stage drops away 67 km up, the S-II second stage fires five J-2 engines burning ultra-cold Liquid Hydrogen (−253°C) and LOX. Above it sits the S-IVB third stage with a single restartable J-2 engine that places Apollo into Earth orbit and then reignites for Trans-Lunar Injection.',
    funFact:
      'To save precious weight and height, both upper stages separate their −253°C hydrogen and −183°C oxygen tanks with a single insulated "common bulkhead" instead of two separate domes.',
    engineeringNote:
      'The common bulkhead bonds two aluminum sheets to a phenolic-resin honeycomb core just 12.7 cm thick, holding a 70°C cryogenic temperature differential without freezing the LOX solid. The S-IVB J-2 uses an augmented spark igniter and gaseous hydrogen spin-start bottle for in-space restart.',
  },
  {
    id: 'saturn-lm',
    number: 4,
    title: 'Lunar Module Inside SLA Fairing',
    subtitle: 'Folded Kapton-foil Moon lander tucked beneath Apollo CSM',
    category: 'Secret',
    x: 1135,
    y: 266,
    tourZoom: 1.9,
    description:
      'Hidden inside the conical Spacecraft-Lunar Module Adapter (SLA) fairing sits the fragile, spider-like Apollo Lunar Module with its four landing legs folded tight. Wrapped in crinkly gold Kapton thermal foil, it was the first true spacecraft designed never to fly in Earth’s atmosphere.',
    funFact:
      'Parts of the Lunar Module’s pressurized cabin walls were milled as thin as 0.3 millimeters—scarcely thicker than three sheets of kitchen aluminum foil—to save every possible gram.',
    engineeringNote:
      'After Trans-Lunar Injection, explosive cords jettison the four hinged SLA honeycomb panels at 45° so the Command & Service Module can turn 180°, dock its probe into the LM drogue, and extract the 15.2-ton lander from the S-IVB.',
  },
  {
    id: 'saturn-lut',
    number: 5,
    title: 'Red Umbilical Tower & Swing Arms',
    subtitle: '116-meter steel service lattice & Astronaut White Room',
    category: 'Structure',
    x: 910,
    y: 345,
    tourZoom: 1.5,
    description:
      'Standing beside the rocket on the Mobile Launcher Platform, the iconic red-orange Launch Umbilical Tower carries high-speed elevators, electrical conduits, cryogenic propellant lines, and nine retractable swing arms—crowned by Swing Arm #9 leading into the spotless Astronaut White Room.',
    funFact:
      'Painted "International Orange" (a red-lead primer coat) to resist salty Cape Canaveral sea air and remain visible to aircraft, the tower rode all 5.6 km from the VAB alongside the rocket atop the Crawler-Transporter.',
    engineeringNote:
      'Each swing arm pivots on heavy tapered roller bearings driven by hydraulic cylinders and nitrogen-charged accumulators; the lower cryogenic arms wait until T−0 liftoff to swing clear in under 5 seconds while pneumatic disconnect plates snap away cleanly.',
  },
  {
    id: 'saturn-trench',
    number: 6,
    title: '300,000-Gallon Sound-Suppression Flame Trench',
    subtitle: 'Subterranean concrete deflector wedge & acoustic water deluge',
    category: 'Structure',
    x: 1135,
    y: 1015,
    tourZoom: 1.55,
    description:
      'Deep beneath Pad 39A lies a 13-meter-deep concrete flame trench split by a massive steel-and-refractory-brick deflector wedge. Seconds before ignition, a 300,000-gallon elevated water tower floods the trench and launch deck to smother deafening 204-decibel acoustic shockwaves that could otherwise shatter the rocket.',
    funFact:
      'Those gigantic billowing white clouds surging out of Pad 39A at liftoff aren’t mostly rocket smoke—they are hundreds of thousands of gallons of Florida water instantly flashing into steam!',
    engineeringNote:
      'The 650-ton mobile flame deflector is clad in 10 cm of Fondag refractory concrete designed to survive 3,300°C impingement at Mach 3+. High-volume deluge rings inject ~190,000 liters/min of water droplets that absorb acoustic energy through phase-change vaporization.',
  },
];

const ACTIONS = [
  {
    id: 'toggle-ignition',
    label: 'T-Minus Ignition',
    description: 'Retract swing arms, flood the flame trench, and ignite all five F-1 engines',
    icon: '🔥',
    isActive: (s: Record<string, unknown>) => Boolean((s as unknown as SaturnVState).ignitionActive),
  },
  {
    id: 'toggle-arms',
    label: 'Retract Swing Arms',
    description: 'Swing the red umbilical walkways and Astronaut White Room arm clear',
    icon: '🦾',
    isActive: (s: Record<string, unknown>) => Boolean((s as unknown as SaturnVState).armsRetracted),
  },
  {
    id: 'toggle-fuel',
    label: 'Cryogenic Fuel X-Ray',
    description: 'Highlight RP-1 kerosene, icy LOX, and LH2 propellant tanks & feed lines',
    icon: '❄️',
    isActive: (s: Record<string, unknown>) => Boolean((s as unknown as SaturnVState).fuelXray),
  },
  {
    id: 'toggle-night',
    label: 'Night Floodlights',
    description: 'Switch to starry Florida night with dramatic xenon searchlight beams',
    icon: '🔦',
    isActive: (s: Record<string, unknown>) => Boolean((s as unknown as SaturnVState).nightMode),
  },
];

function createInitialPeople(): Person[] {
  return [
    {
      id: 'saturn-commander',
      name: 'Cmdr. Neil Armstrong',
      role: 'Apollo Commander',
      location: 'Swing Arm #9 · White Room',
      thought: 'Suited up in A7L pressure suit—stepping across to the Command Module hatch.',
      x: 1022,
      y: 201,
      facing: 1,
      walkPhase: 0,
      coatColor: '#f4f1e8',
      hatStyle: 'helmet',
      hatColor: '#f4f1e8',
      scale: 0.96,
    },
    {
      id: 'saturn-closeout',
      name: 'Guenter Wendt',
      role: 'Pad Closeout Technician',
      location: 'Astronaut White Room',
      thought: 'Checking cabin O₂ umbilicals and hatch latches before final closeout.',
      x: 1068,
      y: 201,
      facing: -1,
      walkPhase: 1.2,
      coatColor: '#e8eff2',
      hatStyle: 'cap',
      hatColor: '#2d4b6e',
      scale: 0.94,
    },
    {
      id: 'saturn-director',
      name: 'Rocco Petrone',
      role: 'Launch Director',
      location: 'Firing Room Observation Balcony',
      thought: 'All consoles green—terminal countdown sequencer is go for T-0.',
      x: 492,
      y: 825,
      facing: 1,
      walkPhase: 0.4,
      coatColor: '#3a4958',
      hatStyle: 'none',
      holdingProp: 'scroll',
      scale: 1.0,
    },
    {
      id: 'saturn-crawler',
      name: 'Gene Thomas',
      role: 'Crawler-Transporter Driver',
      location: 'Crawler Forward Cab',
      thought: 'Laser leveling held the 110-meter Saturn V within a tenth of a degree up the 5% ramp!',
      x: 1356,
      y: 828,
      facing: 1,
      walkPhase: 2.1,
      coatColor: '#5c6b73',
      hatStyle: 'cap',
      hatColor: '#c85038',
      scale: 0.96,
    },
    {
      id: 'saturn-cryo',
      name: 'JoAnn Morgan',
      role: 'Cryogenic Propellant Engineer',
      location: 'Pad 39A Deluge & LOX Manifold',
      thought: 'LOX replenish steady at −183°C and 300,000-gallon sound-suppression tank pressurized.',
      x: 1585,
      y: 832,
      facing: -1,
      walkPhase: 3.4,
      coatColor: '#c88c4b',
      hatStyle: 'cap',
      hatColor: '#f2ead9',
      scale: 0.98,
    },
    {
      id: 'saturn-inspector',
      name: 'Bob Biggs',
      role: 'F-1 Engine Inspector',
      location: 'Mobile Launcher Platform Deck',
      thought: 'Inspecting Inconel cooling tubes and turbopump manifolds on all five F-1 bells.',
      x: 1245,
      y: 713,
      facing: -1,
      walkPhase: 0.8,
      coatColor: '#485a6a',
      hatStyle: 'cap',
      hatColor: '#d9a441',
      holdingProp: 'wrench',
      scale: 0.98,
    },
  ];
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpColor(hexA: string, hexB: string, t: number): string {
  const pa = parseInt(hexA.slice(1), 16);
  const pb = parseInt(hexB.slice(1), 16);
  const r = Math.round(lerp((pa >> 16) & 255, (pb >> 16) & 255, t));
  const g = Math.round(lerp((pa >> 8) & 255, (pb >> 8) & 255, t));
  const b = Math.round(lerp(pa & 255, pb & 255, t));
  return `rgb(${r}, ${g}, ${b})`;
}

function drawSkyAndCoast(
  ctx: CanvasRenderingContext2D,
  s: SaturnVState,
  elapsed: number
) {
  const nb = s.nightBlend;
  const topCol = lerpColor('#b9ced6', '#0c1526', nb);
  const midCol = lerpColor('#dce4df', '#18263d', nb);
  const botCol = lerpColor('#f2ead9', '#2b394d', nb);

  drawPaperSky(ctx, 2200, GROUND_Y + 20, topCol, midCol, botCol);

  // Night stars & crescent Moon
  if (nb > 0.05) {
    ctx.save();
    ctx.globalAlpha = nb * 0.9;
    for (let i = 0; i < 88; i++) {
      const sx = ((i * 257 + 43) % 2160) + 20;
      const sy = ((i * 131 + 29) % 520) + 18;
      const twinkle = 0.55 + 0.45 * Math.sin(elapsed * 2.2 + i * 1.7);
      const r = i % 7 === 0 ? 1.8 : 1.05;
      ctx.fillStyle = `rgba(252, 245, 224, ${twinkle})`;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crisp crescent Moon in upper right — destination of Apollo!
    const mx = 1860;
    const my = 152;
    ctx.fillStyle = '#f5ebd1';
    ctx.beginPath();
    ctx.arc(mx, my, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = topCol;
    ctx.beginPath();
    ctx.arc(mx + 9, my - 5, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Soft Florida coastal cumulus clouds
  const cloudAlpha = lerp(0.55, 0.14, nb);
  drawCloud(ctx, ((220 + elapsed * 7) % 2400) - 120, 145, 1.25, cloudAlpha);
  drawCloud(ctx, ((680 + elapsed * 5) % 2400) - 120, 110, 0.95, cloudAlpha * 0.85);
  drawCloud(ctx, ((1520 + elapsed * 8) % 2400) - 120, 165, 1.35, cloudAlpha);
  drawCloud(ctx, ((1940 + elapsed * 6) % 2400) - 120, 225, 1.05, cloudAlpha * 0.8);

  // Distant Atlantic Ocean & Banana River water horizon
  drawWaterBand(
    ctx,
    0,
    788,
    2200,
    52,
    elapsed,
    lerpColor('#aec2c4', '#1a2c3d', nb),
    lerpColor('#849ea3', '#111e2b', nb)
  );

  // Distant Vehicle Assembly Building (VAB) on far left horizon
  ctx.save();
  const vabX = 126;
  const vabY = 648;
  const vabW = 164;
  const vabH = 148;
  ctx.fillStyle = lerpColor('#d5d7cf', '#2f3d4d', nb);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.fillRect(vabX, vabY, vabW, vabH);
  ctx.strokeRect(vabX, vabY, vabW, vabH);

  // VAB lower transfer aisle wing
  ctx.fillStyle = lerpColor('#c7cac1', '#263342', nb);
  ctx.fillRect(vabX + vabW, vabY + 66, 56, 82);
  ctx.strokeRect(vabX + vabW, vabY + 66, 56, 82);

  // Iconic VAB dark vertical bay stripe & high-bay door
  ctx.fillStyle = lerpColor('#54606b', '#1b2430', nb);
  ctx.fillRect(vabX + 68, vabY + 4, 28, vabH - 4);
  ctx.fillStyle = lerpColor('#44505b', '#141c26', nb);
  ctx.fillRect(vabX + 18, vabY + 48, 34, 100);

  // Tiny painted US flag on VAB facade
  ctx.fillStyle = '#c85038';
  ctx.fillRect(vabX + 114, vabY + 26, 30, 18);
  ctx.fillStyle = '#314b6e';
  ctx.fillRect(vabX + 114, vabY + 26, 12, 9);
  ctx.strokeStyle = 'rgba(242, 234, 217, 0.75)';
  ctx.lineWidth = 1;
  for (let r = 0; r < 4; r++) {
    ctx.beginPath();
    ctx.moveTo(vabX + 126, vabY + 28 + r * 4.5);
    ctx.lineTo(vabX + 144, vabY + 28 + r * 4.5);
    ctx.stroke();
  }

  // Red aircraft warning beacon atop VAB
  const vabBlink = Math.sin(elapsed * 4.2) > 0 ? 1 : 0.25;
  ctx.fillStyle = `rgba(235, 72, 52, ${vabBlink})`;
  ctx.beginPath();
  ctx.arc(vabX + 82, vabY - 5, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Coastal Merritt Island dunes, marsh grass & cabbage palms
  ctx.save();
  ctx.fillStyle = lerpColor('#c7be9b', '#2b3438', nb);
  ctx.beginPath();
  ctx.moveTo(0, 836);
  ctx.lineTo(0, 796);
  ctx.quadraticCurveTo(210, 784, 420, 804);
  ctx.lineTo(700, 836);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(1580, 836);
  ctx.quadraticCurveTo(1860, 792, 2200, 800);
  ctx.lineTo(2200, 836);
  ctx.closePath();
  ctx.fill();

  // Draw small vintage-illustrated Florida palm trees along marsh edges
  const palms = [
    { x: 64, y: 804, h: 48, lean: -8 },
    { x: 96, y: 810, h: 38, lean: 6 },
    { x: 356, y: 808, h: 44, lean: 10 },
    { x: 1945, y: 810, h: 52, lean: -9 },
    { x: 1995, y: 815, h: 42, lean: 8 },
    { x: 2085, y: 808, h: 46, lean: -6 },
  ];
  for (const palm of palms) {
    const sway = Math.sin(elapsed * 1.4 + palm.x * 0.02) * 2.5;
    const tx = palm.x + palm.lean + sway;
    const ty = palm.y - palm.h;
    ctx.strokeStyle = lerpColor('#6f5c47', '#262422', nb);
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(palm.x, palm.y);
    ctx.quadraticCurveTo(palm.x + palm.lean * 0.4, palm.y - palm.h * 0.55, tx, ty);
    ctx.stroke();

    ctx.strokeStyle = lerpColor('#5f7858', '#1f3229', nb);
    ctx.lineWidth = 2;
    for (let f = 0; f < 6; f++) {
      const ang = -Math.PI + (f / 5) * Math.PI * 1.25 - 0.15;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.quadraticCurveTo(
        tx + Math.cos(ang) * 14,
        ty + Math.sin(ang) * 12 - 4,
        tx + Math.cos(ang) * 22,
        ty + Math.sin(ang) * 16 + 7
      );
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawFiringRoomAndWaterTower(
  ctx: CanvasRenderingContext2D,
  s: SaturnVState,
  elapsed: number
) {
  const nb = s.nightBlend;

  // 1. Firing Room Observation Blockhouse Cutaway on left (x: 410..585, y: 765..835)
  ctx.save();
  drawMasonryRect(ctx, 404, 760, 184, 76, lerpColor('#bfb8a8', '#3e4752', nb), 12, 24);
  // Sloped concrete blast roof
  ctx.fillStyle = lerpColor('#a8a090', '#313a45', nb);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(396, 760);
  ctx.lineTo(418, 742);
  ctx.lineTo(576, 742);
  ctx.lineTo(596, 760);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cutaway Firing Room interior
  drawCutawayChamber(
    ctx,
    418,
    770,
    156,
    58,
    lerpColor('#e4dac4', '#273444', nb),
    lerpColor('#8f8474', '#202935', nb)
  );

  // Console desks & glowing status monitors
  for (let i = 0; i < 3; i++) {
    const cx = 430 + i * 44;
    ctx.fillStyle = '#53606b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.1;
    ctx.fillRect(cx, 804, 34, 18);
    ctx.strokeRect(cx, 804, 34, 18);

    // Status screen glow (green standby, amber/red during ignition)
    ctx.fillStyle = s.ignitionActive
      ? '#f09448'
      : i === 1 && Math.sin(elapsed * 3) > 0
        ? '#77d49b'
        : '#59b583';
    ctx.fillRect(cx + 4, 807, 16, 7);
  }

  // Angled observation blast glass window on right side of blockhouse
  ctx.fillStyle = nb > 0.4 ? 'rgba(130, 198, 224, 0.35)' : 'rgba(182, 212, 220, 0.55)';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(574, 770);
  ctx.lineTo(592, 776);
  ctx.lineTo(584, 822);
  ctx.lineTo(574, 822);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Communications dish on roof
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(458, 742);
  ctx.lineTo(458, 722);
  ctx.stroke();
  ctx.fillStyle = '#dfd8c7';
  ctx.beginPath();
  ctx.arc(466, 718, 12, Math.PI * 0.65, Math.PI * 1.45);
  ctx.stroke();
  ctx.restore();

  // 2. Elevated 300,000-Gallon Sound-Suppression Water Tower on right (x: 1765, y: 460..835)
  ctx.save();
  const wx = 1765;
  const tankCy = 528;
  const tankR = 54;

  // Steel support legs & cross-bracing
  ctx.strokeStyle = lerpColor('#5a6672', '#323d4a', nb);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(wx - 34, tankCy + 42);
  ctx.lineTo(wx - 58, GROUND_Y);
  ctx.moveTo(wx + 34, tankCy + 42);
  ctx.lineTo(wx + 58, GROUND_Y);
  ctx.moveTo(wx, tankCy + 52);
  ctx.lineTo(wx, GROUND_Y);
  ctx.stroke();

  // Cross-bracing rods
  ctx.lineWidth = 1.6;
  for (let row = 0; row < 3; row++) {
    const y1 = tankCy + 55 + row * 84;
    const y2 = y1 + 84;
    const w1 = 36 + row * 7;
    const w2 = 36 + (row + 1) * 7;
    ctx.beginPath();
    ctx.moveTo(wx - w1, y1);
    ctx.lineTo(wx + w2, y2);
    ctx.moveTo(wx + w1, y1);
    ctx.lineTo(wx - w2, y2);
    ctx.moveTo(wx - w1, y1);
    ctx.lineTo(wx + w1, y1);
    ctx.stroke();
  }

  // Central giant 7-foot water standpipe diving underground to the flame trench
  ctx.fillStyle = lerpColor('#7692a3', '#395266', nb);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.fillRect(wx - 11, tankCy + 48, 22, GROUND_Y - (tankCy + 48) + 68);
  ctx.strokeRect(wx - 11, tankCy + 48, 22, GROUND_Y - (tankCy + 48) + 68);

  // Tank body (elevated spheroid reservoir) with subtle cutaway water level
  const tankGrad = ctx.createRadialGradient(wx - 18, tankCy - 18, 8, wx, tankCy, tankR);
  tankGrad.addColorStop(0, lerpColor('#f2efe6', '#697887', nb));
  tankGrad.addColorStop(1, lerpColor('#b9c3c7', '#394654', nb));
  ctx.fillStyle = tankGrad;
  ctx.beginPath();
  ctx.ellipse(wx, tankCy, tankR + 8, tankR - 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Cutaway gauge window showing 300,000-gallon water level dropping slightly during deluge
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(wx - 24, tankCy - 24, 48, 48, 8);
  ctx.clip();
  ctx.fillStyle = '#d9e1df';
  ctx.fillRect(wx - 24, tankCy - 24, 48, 48);
  const waterLevel = lerp(0.82, 0.42, s.ignitionBlend);
  const wy = tankCy + 24 - 48 * waterLevel;
  ctx.fillStyle = s.ignitionActive ? '#4ba2cc' : '#6cb0cc';
  ctx.fillRect(wx - 24, wy, 48, 48);
  // Water ripple
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(wx - 24, wy);
  ctx.quadraticCurveTo(wx, wy + Math.sin(elapsed * 5) * 3, wx + 24, wy);
  ctx.stroke();
  ctx.restore();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.roundRect(wx - 24, tankCy - 24, 48, 48, 8);
  ctx.stroke();

  // Red warning light on top of water tower
  ctx.fillStyle = Math.sin(elapsed * 3.5 + 1) > 0 ? '#e34b35' : '#73261d';
  ctx.beginPath();
  ctx.arc(wx, tankCy - tankR - 2, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSubterraneanFlameTrench(
  ctx: CanvasRenderingContext2D,
  s: SaturnVState,
  elapsed: number
) {
  const nb = s.nightBlend;

  // 1. Earth & Florida Coquina Limestone Cutaway Strata (y: 835..1250)
  ctx.save();
  const earthGrad = ctx.createLinearGradient(0, GROUND_Y, 0, 1250);
  earthGrad.addColorStop(0, lerpColor('#cbb893', '#35312b', nb));
  earthGrad.addColorStop(0.28, lerpColor('#b29771', '#2c2722', nb));
  earthGrad.addColorStop(0.65, lerpColor('#8d7458', '#221e1b', nb));
  earthGrad.addColorStop(1, lerpColor('#6c5743', '#191614', nb));
  ctx.fillStyle = earthGrad;
  ctx.fillRect(0, GROUND_Y, 2200, 1250 - GROUND_Y);

  // Geological strata lines
  ctx.strokeStyle = 'rgba(51, 40, 31, 0.22)';
  ctx.lineWidth = 1.1;
  for (let i = 0; i < 6; i++) {
    const sy = GROUND_Y + 46 + i * 62;
    ctx.beginPath();
    ctx.moveTo(0, sy);
    for (let sx = 0; sx <= 2200; sx += 110) {
      ctx.lineTo(sx, sy + Math.sin(sx * 0.008 + i * 1.4) * 7);
    }
    ctx.stroke();
  }

  // Pad 39A Concrete Mound & Sloped Crawlerway Embankments (x: 630..1640)
  ctx.fillStyle = lerpColor('#b5aea0', '#3d444d', nb);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(620, GROUND_Y);
  ctx.lineTo(790, MLP_BOTTOM);
  ctx.lineTo(1485, MLP_BOTTOM);
  ctx.lineTo(1655, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Concrete pad top slab & retaining piers
  drawMasonryRect(ctx, 790, MLP_BOTTOM, 695, 50, lerpColor('#c2bbb0', '#454d57', nb), 14, 34);

  // Subterranean Reinforced Concrete Flame Trench Shell
  const tx = 845;
  const tw = 580;
  const th = TRENCH_BOTTOM - TRENCH_TOP;

  // Heavy outer concrete bunker wall
  drawMasonryRect(ctx, tx - 26, TRENCH_TOP, tw + 52, th + 28, lerpColor('#9a958b', '#333b44', nb), 16, 32);

  // Recessed interior flame trench cavity
  const trenchBg = ctx.createLinearGradient(0, TRENCH_TOP, 0, TRENCH_BOTTOM);
  trenchBg.addColorStop(0, s.ignitionBlend > 0.1 ? '#4d3a2c' : '#3a3530');
  trenchBg.addColorStop(1, s.ignitionBlend > 0.1 ? '#5e3d22' : '#25221f');
  ctx.fillStyle = trenchBg;
  ctx.fillRect(tx, TRENCH_TOP, tw, th);

  // Refractory firebrick lining along trench back wall
  ctx.strokeStyle = 'rgba(225, 195, 155, 0.12)';
  ctx.lineWidth = 0.9;
  for (let yy = TRENCH_TOP + 16; yy < TRENCH_BOTTOM; yy += 16) {
    ctx.beginPath();
    ctx.moveTo(tx, yy);
    ctx.lineTo(tx + tw, yy);
    ctx.stroke();
  }

  // Exhaust glow inside trench during ignition
  if (s.ignitionBlend > 0.02) {
    const glow = ctx.createRadialGradient(ROCKET_CX, 950, 20, ROCKET_CX, 1020, 340);
    glow.addColorStop(0, `rgba(255, 224, 130, ${0.85 * s.ignitionBlend})`);
    glow.addColorStop(0.45, `rgba(240, 118, 42, ${0.55 * s.ignitionBlend})`);
    glow.addColorStop(1, 'rgba(200, 62, 24, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(tx, TRENCH_TOP, tw, th);
  }

  // Underground 7-foot Water Deluge Supply Pipe from Water Tower -> Flame Trench
  ctx.fillStyle = lerpColor('#63879c', '#314c5e', nb);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.fillRect(1425, 892, 351, 22);
  ctx.strokeRect(1425, 892, 351, 22);
  // Pipe elbow under water tower
  ctx.beginPath();
  ctx.arc(1765, 903, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Animated water flow pulses inside deluge supply pipe
  if (s.ignitionBlend > 0.05 || s.fuelBlend > 0.1) {
    const flowAlpha = Math.max(s.ignitionBlend, s.fuelBlend * 0.75);
    ctx.strokeStyle = `rgba(145, 228, 255, ${flowAlpha})`;
    ctx.lineWidth = 3.2;
    ctx.setLineDash([14, 12]);
    ctx.lineDashOffset = elapsed * 140;
    ctx.beginPath();
    ctx.moveTo(1765, 903);
    ctx.lineTo(1425, 903);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Sound-Suppression Water Pool & Cascading Deluge Jets in Trench
  const poolH = lerp(14, 42, s.ignitionBlend);
  ctx.fillStyle = s.ignitionActive ? 'rgba(92, 178, 212, 0.78)' : 'rgba(72, 124, 144, 0.55)';
  ctx.fillRect(tx, TRENCH_BOTTOM - poolH, tw, poolH);

  if (s.ignitionBlend > 0.05) {
    // High-pressure deluge spray curtains pouring from trench sides & MLP blast ring
    ctx.strokeStyle = `rgba(195, 240, 255, ${0.75 * s.ignitionBlend})`;
    ctx.lineWidth = 2.4;
    for (let i = 0; i < 8; i++) {
      const jetPhase = (elapsed * 6 + i * 0.7) % 1;
      // Right-side manifold sprays
      ctx.beginPath();
      ctx.moveTo(1425, 903);
      ctx.quadraticCurveTo(1340, 905 + i * 9, 1225 + jetPhase * 35, 975 + i * 16);
      ctx.stroke();

      // Blast-ring nozzles under MLP pouring downward into trench
      const nx = 1048 + i * 25;
      ctx.beginPath();
      ctx.moveTo(nx, TRENCH_TOP + 2);
      ctx.lineTo(nx + (nx < ROCKET_CX ? -18 : 18), TRENCH_TOP + 85 + jetPhase * 40);
      ctx.stroke();
    }
  }

  // Concrete & Refractory Steel Flame Deflector Wedge (centered beneath F-1 engines)
  ctx.fillStyle = lerpColor('#6f7478', '#464d54', nb);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(ROCKET_CX, 944);
  ctx.quadraticCurveTo(ROCKET_CX - 34, 1068, ROCKET_CX - 118, TRENCH_BOTTOM);
  ctx.lineTo(ROCKET_CX + 118, TRENCH_BOTTOM);
  ctx.quadraticCurveTo(ROCKET_CX + 34, 1068, ROCKET_CX, 944);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Internal truss ribs on flame deflector wedge
  ctx.strokeStyle = 'rgba(242, 234, 217, 0.25)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(ROCKET_CX, 948);
  ctx.lineTo(ROCKET_CX, TRENCH_BOTTOM);
  ctx.moveTo(ROCKET_CX - 34, 1045);
  ctx.lineTo(ROCKET_CX + 34, 1045);
  ctx.moveTo(ROCKET_CX - 62, 1095);
  ctx.lineTo(ROCKET_CX + 62, 1095);
  ctx.stroke();

  // Trench border frame
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.strokeRect(tx, TRENCH_TOP, tw, th);
  ctx.restore();
}

function drawMobileLauncherAndCrawler(
  ctx: CanvasRenderingContext2D,
  s: SaturnVState
) {
  const nb = s.nightBlend;

  // 1. Giant Tracked Crawler-Transporter beneath MLP (x: 842..1398, y: 782..842)
  ctx.save();
  // Main structural chassis bridging the flame trench
  ctx.fillStyle = lerpColor('#5c6770', '#313a44', nb);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.fillRect(885, 790, 470, 26);
  ctx.strokeRect(885, 790, 470, 26);

  // Diesel-electric generator bay louvers
  ctx.fillStyle = lerpColor('#444e57', '#232a32', nb);
  ctx.fillRect(1025, 794, 190, 18);
  ctx.strokeStyle = 'rgba(242, 234, 217, 0.28)';
  ctx.lineWidth = 1;
  for (let gx = 1034; gx < 1210; gx += 12) {
    ctx.beginPath();
    ctx.moveTo(gx, 796);
    ctx.lineTo(gx, 810);
    ctx.stroke();
  }

  // Forward Operator Cab (right end of Crawler)
  ctx.fillStyle = lerpColor('#6c7882', '#3a4450', nb);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.fillRect(1335, 798, 42, 24);
  ctx.strokeRect(1335, 798, 42, 24);
  ctx.fillStyle = nb > 0.4 ? 'rgba(240, 208, 128, 0.7)' : 'rgba(182, 212, 222, 0.75)';
  ctx.fillRect(1358, 802, 16, 10);

  // Four Heavy Tracked Crawler Trucks (2 front/left, 2 rear/right)
  const truckXs = [855, 958, 1245, 1345];
  for (const trx of truckXs) {
    const ty = 810;
    const tw = 74;
    const th = 26;
    ctx.fillStyle = lerpColor('#3f464d', '#21262c', nb);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(trx, ty, tw, th, 12);
    ctx.fill();
    ctx.stroke();

    // Inner track shoes & drive bogie gears
    drawGear(ctx, trx + 14, ty + 13, 8, 8, s.treadPhase, '#6e767d');
    drawGear(ctx, trx + tw - 14, ty + 13, 8, 8, s.treadPhase, '#6e767d');

    // Steel tread cleats
    ctx.strokeStyle = '#9aa2a8';
    ctx.lineWidth = 1.2;
    for (let c = 0; c < 6; c++) {
      const cx = trx + 10 + c * 10.5;
      ctx.beginPath();
      ctx.moveTo(cx, ty);
      ctx.lineTo(cx, ty + 4);
      ctx.moveTo(cx, ty + th - 4);
      ctx.lineTo(cx, ty + th);
      ctx.stroke();
    }
  }
  ctx.restore();

  // 2. Mobile Launcher Platform (MLP) two-story steel base (x: 805..1435, y: 715..785)
  ctx.save();
  ctx.fillStyle = lerpColor('#78828a', '#3c454f', nb);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.fillRect(805, MLP_TOP, 630, MLP_BOTTOM - MLP_TOP);
  ctx.strokeRect(805, MLP_TOP, 630, MLP_BOTTOM - MLP_TOP);

  // Cutaway internal equipment rooms inside MLP (left & right of central exhaust opening)
  drawCutawayChamber(ctx, 822, MLP_TOP + 12, 200, 48, lerpColor('#d9d3c4', '#2c3642', nb), '#6a655c');
  drawCutawayChamber(ctx, 1245, MLP_TOP + 12, 174, 48, lerpColor('#d9d3c4', '#2c3642', nb), '#6a655c');

  // Equipment racks & cryogenic pump manifolds inside MLP chambers
  ctx.fillStyle = '#5c6e7d';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.1;
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(834 + i * 44, MLP_TOP + 24, 28, 30);
    ctx.strokeRect(834 + i * 44, MLP_TOP + 24, 28, 30);
  }
  for (let i = 0; i < 3; i++) {
    ctx.fillRect(1258 + i * 50, MLP_TOP + 24, 34, 30);
    ctx.strokeRect(1258 + i * 50, MLP_TOP + 24, 34, 30);
  }

  // Central Exhaust Blast Opening through the MLP right above the Flame Trench
  ctx.fillStyle = s.ignitionBlend > 0.1 ? '#f5b24e' : '#2b2826';
  ctx.fillRect(1042, MLP_TOP, 186, MLP_BOTTOM - MLP_TOP);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.strokeRect(1042, MLP_TOP, 186, MLP_BOTTOM - MLP_TOP);

  // Four Hold-Down Arms & Tail Service Masts (TSMs) on MLP deck flanking F-1 engines
  ctx.fillStyle = lerpColor('#c85038', '#8f3726', nb);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  // Left TSM
  ctx.fillRect(1048, MLP_TOP - 44, 18, 44);
  ctx.strokeRect(1048, MLP_TOP - 44, 18, 44);
  // Right TSM
  ctx.fillRect(1204, MLP_TOP - 44, 18, 44);
  ctx.strokeRect(1204, MLP_TOP - 44, 18, 44);

  // Safety deck railing along MLP top
  ctx.strokeStyle = INK_SOFT;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(805, MLP_TOP - 9);
  ctx.lineTo(1042, MLP_TOP - 9);
  ctx.moveTo(1228, MLP_TOP - 9);
  ctx.lineTo(1435, MLP_TOP - 9);
  ctx.stroke();
  ctx.restore();
}

function drawUmbilicalTowerAndSwingArms(
  ctx: CanvasRenderingContext2D,
  s: SaturnVState,
  elapsed: number
) {
  const nb = s.nightBlend;
  const lutRed = lerpColor('#c85038', '#8a3424', nb);
  const lutDark = lerpColor('#963826', '#612217', nb);

  ctx.save();

  // 1. Central High-Speed Elevator Shaft inside LUT
  ctx.fillStyle = lerpColor('#545b63', '#272e36', nb);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.fillRect(LUT_X + 36, LUT_TOP + 10, 32, MLP_TOP - LUT_TOP - 10);
  ctx.strokeRect(LUT_X + 36, LUT_TOP + 10, 32, MLP_TOP - LUT_TOP - 10);

  // Animated LUT elevator car
  const elevY = s.elevatorY;
  ctx.fillStyle = '#e7d8b5';
  ctx.fillRect(LUT_X + 40, elevY, 24, 28);
  ctx.strokeRect(LUT_X + 40, elevY, 24, 28);
  ctx.fillStyle = '#f5ca64';
  ctx.fillRect(LUT_X + 44, elevY + 5, 16, 10);

  // 2. Iconic Red-Orange Steel Lattice Launch Umbilical Tower (12 stacked bays)
  const totalH = MLP_TOP - LUT_TOP;
  const bays = 12;
  const bayH = totalH / bays;

  // Main vertical corner columns
  ctx.strokeStyle = lutRed;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(LUT_X, LUT_TOP);
  ctx.lineTo(LUT_X, MLP_TOP);
  ctx.moveTo(LUT_X + LUT_W, LUT_TOP);
  ctx.lineTo(LUT_X + LUT_W, MLP_TOP);
  ctx.stroke();

  // Horizontal decks & X-bracing per bay
  for (let i = 0; i < bays; i++) {
    const by = LUT_TOP + i * bayH;
    // Horizontal platform deck
    ctx.fillStyle = lutDark;
    ctx.fillRect(LUT_X, by, LUT_W, 5);

    // Steel cross-bracing
    ctx.strokeStyle = lutRed;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(LUT_X, by);
    ctx.lineTo(LUT_X + LUT_W, by + bayH);
    ctx.moveTo(LUT_X + LUT_W, by);
    ctx.lineTo(LUT_X, by + bayH);
    ctx.stroke();
  }

  // Crisp ink outline around tower frame
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(LUT_X, LUT_TOP, LUT_W, totalH);

  // Vertical silver cryogenic & electrical riser pipes along right face of LUT
  ctx.strokeStyle = lerpColor('#d2d8db', '#7b8794', nb);
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(LUT_X + LUT_W - 10, LUT_TOP + 22);
  ctx.lineTo(LUT_X + LUT_W - 10, MLP_TOP);
  ctx.stroke();

  // Hammerhead Crane & Lightning Mast at LUT crown (y: 66..108)
  ctx.fillStyle = lutRed;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.fillRect(LUT_X + 18, LUT_TOP - 22, 92, 22);
  ctx.strokeRect(LUT_X + 18, LUT_TOP - 22, 92, 22);
  drawLatticeGirder(ctx, LUT_X - 18, LUT_TOP - 36, 178, 14, 9, lutRed);

  // Lightning arrestor needle + blinking red aircraft obstruction light
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(LUT_X + 64, LUT_TOP - 36);
  ctx.lineTo(LUT_X + 64, LUT_TOP - 68);
  ctx.stroke();
  const blink = Math.sin(elapsed * 4.8) > 0 ? 1 : 0.25;
  ctx.fillStyle = `rgba(255, 72, 52, ${blink})`;
  ctx.beginPath();
  ctx.arc(LUT_X + 64, LUT_TOP - 70, 4, 0, Math.PI * 2);
  ctx.fill();

  // 3. Nine Retractable Swing-Arm Walkways (from LUT right face to Saturn V)
  const armSpecs = [
    { y: 202, len: 130, isWhiteRoom: true, label: 'ARM 9' },
    { y: 266, len: 132, isWhiteRoom: false, label: 'ARM 8' },
    { y: 332, len: 126, isWhiteRoom: false, label: 'ARM 7' },
    { y: 394, len: 120, isWhiteRoom: false, label: 'ARM 6' },
    { y: 452, len: 118, isWhiteRoom: false, label: 'ARM 5' },
    { y: 508, len: 116, isWhiteRoom: false, label: 'ARM 4' },
    { y: 562, len: 114, isWhiteRoom: false, label: 'ARM 3' },
    { y: 616, len: 114, isWhiteRoom: false, label: 'ARM 2' },
    { y: 662, len: 114, isWhiteRoom: false, label: 'ARM 1' },
  ];

  // Smooth foreshortening as swing arms pivot 72° back toward the viewer/tower
  const swingScale = lerp(1, 0.22, s.armProgress);
  const swingDrop = s.armProgress * 10;

  for (const arm of armSpecs) {
    const pivotX = LUT_X + LUT_W;
    const drawLen = arm.len * swingScale;

    ctx.save();
    ctx.translate(pivotX, arm.y);

    // Truss walkway girder
    drawLatticeGirder(ctx, 0, -6 + swingDrop * 0.2, drawLen, 12, Math.max(2, Math.round(drawLen / 18)), lutRed);

    // Umbilical flexible cable hoses hanging beneath arm
    ctx.strokeStyle = INK_SOFT;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(4, 6);
    ctx.quadraticCurveTo(drawLen * 0.5, 16, drawLen - 4, 6);
    ctx.stroke();

    // Topmost Swing Arm #9 features the white cleanroom "Astronaut White Room"
    if (arm.isWhiteRoom) {
      const wrW = Math.max(12, 34 * swingScale);
      ctx.fillStyle = lerpColor('#f7f4ec', '#b6c0c9', nb);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.fillRect(drawLen - wrW, -18, wrW, 24);
      ctx.strokeRect(drawLen - wrW, -18, wrW, 24);
      // Cleanroom window
      if (wrW > 18) {
        ctx.fillStyle = '#7bb8d1';
        ctx.fillRect(drawLen - wrW + 5, -13, wrW * 0.48, 8);
      }
    } else {
      // Cryogenic quick-disconnect umbilical head
      ctx.fillStyle = lerpColor('#d5dad8', '#788490', nb);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.fillRect(drawLen - 6, -5, 8, 10);
      ctx.strokeRect(drawLen - 6, -5, 8, 10);
    }

    // Pivot hinge bracket on LUT
    ctx.fillStyle = lutDark;
    ctx.beginPath();
    ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

function drawSaturnVRocket(
  ctx: CanvasRenderingContext2D,
  s: SaturnVState,
  elapsed: number
) {
  const nb = s.nightBlend;
  const fx = s.fuelBlend;
  // Subtle ignition shudder when all five F-1 engines roar
  const vibX = s.ignitionBlend > 0.1 ? Math.sin(elapsed * 58) * 1.6 * s.ignitionBlend : 0;
  const vibY = s.ignitionBlend > 0.1 ? Math.cos(elapsed * 47) * 0.9 * s.ignitionBlend : 0;

  ctx.save();
  ctx.translate(ROCKET_CX + vibX, vibY);

  const skinWhite = lerpColor('#f4f0e6', '#c5ced6', nb);
  const skinShade = lerpColor('#dcd6c8', '#8e9ba8', nb);
  const rollBlack = lerpColor('#2c2a29', '#171a1f', nb);

  // =========================================================================
  // 1. FIVE GIGANTIC F-1 ENGINES & AERODYNAMIC STABILIZING FINS (y: 668..714)
  // =========================================================================
  // Left & Right aerodynamic stabilizing fins
  ctx.fillStyle = skinShade;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  // Left fin
  ctx.beginPath();
  ctx.moveTo(-46, 650);
  ctx.lineTo(-78, 676);
  ctx.lineTo(-78, 692);
  ctx.lineTo(-46, 682);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Right fin
  ctx.beginPath();
  ctx.moveTo(46, 650);
  ctx.lineTo(78, 676);
  ctx.lineTo(78, 692);
  ctx.lineTo(46, 682);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Five F-1 Engine Nozzle Bells (2 back, 3 front visible in 2.5D cluster)
  const f1Offsets = [-32, -16, 0, 16, 32];
  for (let i = 0; i < f1Offsets.length; i++) {
    const ox = f1Offsets[i];
    const isFront = i % 2 === 0;
    const bellTop = 672;
    const bellBot = isFront ? 712 : 706;
    const topR = isFront ? 7 : 6;
    const botR = isFront ? 14 : 12;

    const nozzleGrad = ctx.createLinearGradient(ox - botR, bellTop, ox + botR, bellTop);
    nozzleGrad.addColorStop(0, '#363a40');
    nozzleGrad.addColorStop(0.45, '#6e757d');
    nozzleGrad.addColorStop(1, '#2a2d32');
    ctx.fillStyle = nozzleGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(ox - topR, bellTop);
    ctx.quadraticCurveTo(ox - botR * 0.9, bellTop + 18, ox - botR, bellBot);
    ctx.lineTo(ox + botR, bellBot);
    ctx.quadraticCurveTo(ox + botR * 0.9, bellTop + 18, ox + topR, bellTop);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Turbopump gas-generator exhaust band around nozzle midpoint
    ctx.strokeStyle = '#9aa0a6';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(ox - botR * 0.72, bellTop + 20);
    ctx.lineTo(ox + botR * 0.72, bellTop + 20);
    ctx.stroke();

    // Incandescent nozzle inner glow during ignition
    if (s.ignitionBlend > 0.05) {
      ctx.fillStyle = `rgba(255, 240, 175, ${s.ignitionBlend})`;
      ctx.beginPath();
      ctx.ellipse(ox, bellBot, botR * 0.8, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // =========================================================================
  // 2. S-IC FIRST STAGE (y: 530..674, width: 92px)
  // =========================================================================
  const sicW = 92;
  const sicHalf = sicW / 2;
  ctx.fillStyle = skinWhite;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.fillRect(-sicHalf, 530, sicW, 144);

  // Iconic Saturn V black/white roll pattern on outer edges of S-IC
  ctx.fillStyle = rollBlack;
  ctx.fillRect(-sicHalf, 636, 15, 38);
  ctx.fillRect(sicHalf - 15, 636, 15, 38);
  ctx.fillRect(-sicHalf, 530, 14, 18);
  ctx.fillRect(sicHalf - 14, 530, 14, 18);

  // Outer structural hull outline
  ctx.strokeRect(-sicHalf, 530, sicW, 144);

  // Cutaway interior cavity of S-IC (x: -34..34, y: 536..668)
  ctx.fillStyle = '#32373e';
  ctx.fillRect(-34, 536, 68, 132);

  // Upper Tank: S-IC LOX Tank (icy blue liquid oxygen, y: 540..606)
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-31, 540, 62, 66, 14);
  ctx.clip();
  ctx.fillStyle = '#243547';
  ctx.fillRect(-31, 540, 62, 66);
  const loxLevel = lerp(0.84, 0.72, s.ignitionBlend * 0.5);
  const loxTopY = 606 - 66 * loxLevel;
  const loxGrad = ctx.createLinearGradient(0, loxTopY, 0, 606);
  loxGrad.addColorStop(0, lerpColor('#7ec2e0', '#8cf0ff', fx));
  loxGrad.addColorStop(1, lerpColor('#4c8fb5', '#34b4e8', fx));
  ctx.fillStyle = loxGrad;
  ctx.fillRect(-31, loxTopY, 62, 66);

  // Cryogenic slosh wave & anti-slosh baffle rings
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(-31, loxTopY);
  ctx.quadraticCurveTo(0, loxTopY + Math.sin(elapsed * 4) * 2.5, 31, loxTopY);
  ctx.stroke();
  ctx.restore();

  ctx.strokeStyle = fx > 0.2 ? '#9ef4ff' : '#8b99a6';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(-31, 540, 62, 66, 14);
  ctx.stroke();

  // Lower Tank: S-IC RP-1 Kerosene Tank (warm glowing amber, y: 612..666)
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-31, 612, 62, 54, 12);
  ctx.clip();
  ctx.fillStyle = '#382a1e';
  ctx.fillRect(-31, 612, 62, 54);
  const rp1TopY = 666 - 54 * 0.82;
  const rp1Grad = ctx.createLinearGradient(0, rp1TopY, 0, 666);
  rp1Grad.addColorStop(0, lerpColor('#d69a4a', '#ffbe4d', fx));
  rp1Grad.addColorStop(1, lerpColor('#9c6223', '#d97a1e', fx));
  ctx.fillStyle = rp1Grad;
  ctx.fillRect(-31, rp1TopY, 62, 54);
  ctx.restore();

  ctx.strokeStyle = fx > 0.2 ? '#ffd275' : '#8b99a6';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(-31, 612, 62, 54, 12);
  ctx.stroke();

  // Central LOX Suction Feed Tunnels running from LOX tank straight through RP-1 tank to F-1s
  for (const px of [-14, 0, 14]) {
    ctx.strokeStyle = fx > 0.2 ? '#a2f6ff' : '#96c5db';
    ctx.lineWidth = fx > 0.2 ? 3.2 : 2.2;
    ctx.beginPath();
    ctx.moveTo(px, 600);
    ctx.lineTo(px, 672);
    ctx.stroke();

    // Animated fuel-flow dashes in X-ray mode or ignition
    if (fx > 0.1 || s.ignitionBlend > 0.1) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 6]);
      ctx.lineDashOffset = -elapsed * 45;
      ctx.beginPath();
      ctx.moveTo(px, 600);
      ctx.lineTo(px, 672);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  // Tiny "USA" vertical red letters on left outer skin strip
  ctx.fillStyle = '#b83828';
  ctx.font = '700 8px "Inter", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('U', -40, 566);
  ctx.fillText('S', -40, 577);
  ctx.fillText('A', -40, 588);

  // =========================================================================
  // 3. S-IC / S-II INTERSTAGE & 5 J-2 ENGINES (y: 500..530)
  // =========================================================================
  ctx.fillStyle = rollBlack;
  ctx.fillRect(-44, 500, 88, 30);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-44, 500, 88, 30);

  // Cutaway showing 5 J-2 engines tucked inside the interstage
  ctx.fillStyle = '#2b3036';
  ctx.fillRect(-32, 502, 64, 26);
  for (const jx of [-22, -11, 0, 11, 22]) {
    ctx.fillStyle = '#7b8691';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(jx - 3, 504);
    ctx.lineTo(jx - 6, 524);
    ctx.lineTo(jx + 6, 524);
    ctx.lineTo(jx + 3, 504);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // =========================================================================
  // 4. S-II SECOND STAGE (y: 404..500, width: 88px) — LH2 & LOX Common Bulkhead
  // =========================================================================
  ctx.fillStyle = skinWhite;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.fillRect(-44, 404, 88, 96);
  ctx.strokeRect(-44, 404, 88, 96);

  // Cutaway interior of S-II
  ctx.fillStyle = '#2e353d';
  ctx.fillRect(-31, 409, 62, 86);

  // Upper S-II LH2 Tank (bright cyan liquid hydrogen, y: 412..466)
  ctx.fillStyle = lerpColor('#5bc2c7', '#42f2ff', fx);
  ctx.beginPath();
  ctx.roundRect(-28, 412, 56, 54, 12);
  ctx.fill();
  ctx.strokeStyle = fx > 0.2 ? '#b8fbff' : '#89a0ab';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Insulated Common Bulkhead Dome dividing LH2 & LOX
  ctx.strokeStyle = '#e8c476';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-28, 466);
  ctx.quadraticCurveTo(0, 456, 28, 466);
  ctx.stroke();

  // Lower S-II Elliptical LOX Tank (icy blue, y: 466..493)
  ctx.fillStyle = lerpColor('#5b9ec4', '#3ab8f5', fx);
  ctx.beginPath();
  ctx.ellipse(0, 480, 27, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = fx > 0.2 ? '#a2f6ff' : '#89a0ab';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // =========================================================================
  // 5. S-II / S-IVB TAPERED INTERSTAGE & SINGLE J-2 ENGINE (y: 378..404)
  // =========================================================================
  ctx.fillStyle = rollBlack;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-34, 378);
  ctx.lineTo(34, 378);
  ctx.lineTo(44, 404);
  ctx.lineTo(-44, 404);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Single restartable J-2 engine cutaway
  ctx.fillStyle = '#2a2f36';
  ctx.fillRect(-16, 380, 32, 22);
  ctx.fillStyle = '#8b959e';
  ctx.beginPath();
  ctx.moveTo(-5, 381);
  ctx.lineTo(-10, 400);
  ctx.lineTo(10, 400);
  ctx.lineTo(5, 381);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // =========================================================================
  // 6. S-IVB THIRD STAGE (y: 316..378, width: 68px) & INSTRUMENT UNIT
  // =========================================================================
  ctx.fillStyle = skinWhite;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.fillRect(-34, 316, 68, 62);
  ctx.strokeRect(-34, 316, 68, 62);

  // S-IVB Cutaway LH2 & LOX tanks
  ctx.fillStyle = '#2d353d';
  ctx.fillRect(-23, 320, 46, 54);
  ctx.fillStyle = lerpColor('#5bc2c7', '#42f2ff', fx);
  ctx.beginPath();
  ctx.roundRect(-21, 322, 42, 32, 8);
  ctx.fill();
  ctx.strokeStyle = fx > 0.2 ? '#b8fbff' : '#8aa2ad';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  ctx.fillStyle = lerpColor('#5b9ec4', '#3ab8f5', fx);
  ctx.beginPath();
  ctx.ellipse(0, 363, 19, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Instrument Unit (IBM Guidance Computer Ring, y: 302..316)
  ctx.fillStyle = rollBlack;
  ctx.fillRect(-34, 302, 68, 14);
  ctx.strokeStyle = INK;
  ctx.strokeRect(-34, 302, 68, 14);
  // Glowing guidance computer telemetry LEDs
  for (let i = -2; i <= 2; i++) {
    const on = Math.sin(elapsed * 5 + i * 1.4) > 0;
    ctx.fillStyle = on ? '#7cf2a8' : '#3a664c';
    ctx.fillRect(i * 11 - 2, 307, 4, 4);
  }

  // =========================================================================
  // 7. SLA FAIRING & GOLDEN-FOIL LUNAR MODULE (LM) CUTAWAY (y: 232..302)
  // =========================================================================
  ctx.fillStyle = skinWhite;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-21, 232);
  ctx.lineTo(21, 232);
  ctx.lineTo(34, 302);
  ctx.lineTo(-34, 302);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cutaway interior bay exposing the folded Apollo Lunar Module
  ctx.fillStyle = '#222830';
  ctx.beginPath();
  ctx.moveTo(-16, 238);
  ctx.lineTo(16, 238);
  ctx.lineTo(26, 298);
  ctx.lineTo(-26, 298);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Folded Lunar Module Ascent Stage (silver-grey angular cabin)
  ctx.fillStyle = '#b9c2c9';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-9, 246);
  ctx.lineTo(9, 246);
  ctx.lineTo(12, 263);
  ctx.lineTo(-12, 263);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // LM triangular windows
  ctx.fillStyle = '#263440';
  ctx.fillRect(-7, 250, 5, 4);
  ctx.fillRect(2, 250, 5, 4);

  // Lunar Module Octagonal Descent Stage wrapped in shimmering Gold Kapton Foil!
  const foilGrad = ctx.createLinearGradient(-15, 263, 15, 286);
  foilGrad.addColorStop(0, '#f2cf66');
  foilGrad.addColorStop(0.5, '#d49a2a');
  foilGrad.addColorStop(1, '#f7df86');
  ctx.fillStyle = foilGrad;
  ctx.fillRect(-14, 264, 28, 20);
  ctx.strokeStyle = '#6b4a10';
  ctx.lineWidth = 1.1;
  ctx.strokeRect(-14, 264, 28, 20);

  // Folded landing struts & gold footpads tucked inside SLA
  ctx.strokeStyle = '#d9b452';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-14, 272);
  ctx.lineTo(-21, 292);
  ctx.moveTo(14, 272);
  ctx.lineTo(21, 292);
  ctx.stroke();
  // Descent engine bell
  ctx.fillStyle = '#4e555c';
  ctx.beginPath();
  ctx.moveTo(-5, 284);
  ctx.lineTo(-7, 295);
  ctx.lineTo(7, 295);
  ctx.lineTo(5, 284);
  ctx.closePath();
  ctx.fill();

  // =========================================================================
  // 8. COMMAND & SERVICE MODULE (CSM) + LAUNCH ESCAPE SYSTEM (y: 68..232)
  // =========================================================================
  // Cylindrical Service Module (y: 186..232)
  const smGrad = ctx.createLinearGradient(-20, 186, 20, 186);
  smGrad.addColorStop(0, '#9fa8b0');
  smGrad.addColorStop(0.5, '#dfe4e8');
  smGrad.addColorStop(1, '#7c868f');
  ctx.fillStyle = smGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.fillRect(-20, 186, 40, 46);
  ctx.strokeRect(-20, 186, 40, 46);

  // Service Module radiator panels & RCS thruster pods
  ctx.fillStyle = '#47525c';
  ctx.fillRect(-16, 194, 10, 28);
  ctx.fillRect(6, 194, 10, 28);

  // Conical Command Module (Apollo Capsule, y: 152..186)
  ctx.fillStyle = '#d8dee2';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-7, 152);
  ctx.lineTo(7, 152);
  ctx.lineTo(20, 186);
  ctx.lineTo(-20, 186);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tiny Command Module crew cabin cutaway window
  ctx.fillStyle = '#2d3f52';
  ctx.beginPath();
  ctx.roundRect(-8, 166, 16, 12, 3);
  ctx.fill();
  ctx.fillStyle = '#8fd8ff';
  ctx.fillRect(-5, 169, 10, 4);

  // Launch Escape System (LES) Lattice Skirt & Escape Rocket Spire (y: 68..152)
  ctx.strokeStyle = '#c85038';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-11, 152);
  ctx.lineTo(-4, 128);
  ctx.moveTo(11, 152);
  ctx.lineTo(4, 128);
  ctx.moveTo(-8, 140);
  ctx.lineTo(8, 140);
  ctx.stroke();

  // Solid escape motor cylinder & Q-ball pitch/yaw tip
  ctx.fillStyle = skinWhite;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.fillRect(-4, 86, 8, 42);
  ctx.strokeRect(-4, 86, 8, 42);
  ctx.beginPath();
  ctx.moveTo(0, 68);
  ctx.lineTo(0, 86);
  ctx.stroke();
  ctx.fillStyle = '#c85038';
  ctx.beginPath();
  ctx.arc(0, 68, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // =========================================================================
  // 9. CRYOGENIC FUEL X-RAY TECHNICAL CALLOUT TAGS (when toggle-fuel is active)
  // =========================================================================
  if (fx > 0.08) {
    ctx.save();
    ctx.globalAlpha = fx;
    const drawFuelTag = (ty: number, label: string, sub: string, color: string) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(46, ty);
      ctx.lineTo(78, ty);
      ctx.stroke();

      ctx.fillStyle = 'rgba(24, 32, 42, 0.88)';
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.roundRect(78, ty - 14, 138, 28, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = color;
      ctx.font = '700 10px "Inter", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(label, 86, ty - 2);
      ctx.fillStyle = '#e9e4d8';
      ctx.font = '500 9px "Inter", sans-serif';
      ctx.fillText(sub, 86, ty + 9);
    };

    drawFuelTag(338, 'S-IVB LH2 / LOX', '−253°C · 1× J-2 Restartable', '#52f0ff');
    drawFuelTag(440, 'S-II LIQUID H2', '260,000 gal · Common Bulkhead', '#52f0ff');
    drawFuelTag(572, 'S-IC LIQUID O2', '331,000 gal · −183°C LOX', '#7ce0ff');
    drawFuelTag(640, 'S-IC RP-1 KEROSENE', '203,000 gal · Turbopump Feed', '#ffc966');
    ctx.restore();
  }

  ctx.restore();
}

function drawIgnitionExhaustAndVapor(
  ctx: CanvasRenderingContext2D,
  s: SaturnVState,
  elapsed: number
) {
  // 1. Blinding F-1 Exhaust Plumes roaring into the Flame Trench
  if (s.ignitionBlend > 0.02) {
    ctx.save();
    const ib = s.ignitionBlend;
    const flicker = 0.92 + 0.14 * Math.sin(elapsed * 42);

    // Outer fiery orange-gold exhaust column down to deflector wedge
    const plumeGrad = ctx.createLinearGradient(0, 710, 0, 1080);
    plumeGrad.addColorStop(0, `rgba(255, 252, 224, ${ib})`);
    plumeGrad.addColorStop(0.28, `rgba(255, 206, 94, ${ib * 0.95})`);
    plumeGrad.addColorStop(0.7, `rgba(242, 118, 38, ${ib * 0.82})`);
    plumeGrad.addColorStop(1, `rgba(210, 62, 22, 0)`);

    ctx.fillStyle = plumeGrad;
    ctx.beginPath();
    ctx.moveTo(ROCKET_CX - 46, 710);
    ctx.lineTo(ROCKET_CX + 46, 710);
    ctx.lineTo(ROCKET_CX + 86 * flicker, 990);
    ctx.lineTo(ROCKET_CX - 86 * flicker, 990);
    ctx.closePath();
    ctx.fill();

    // Split incandescent flame jets shooting LEFT and RIGHT along the concrete trench!
    for (const dir of [-1, 1]) {
      const hGrad = ctx.createLinearGradient(ROCKET_CX, 1045, ROCKET_CX + dir * 320, 1045);
      hGrad.addColorStop(0, `rgba(255, 240, 175, ${ib * 0.95})`);
      hGrad.addColorStop(0.45, `rgba(245, 134, 42, ${ib * 0.8})`);
      hGrad.addColorStop(1, 'rgba(220, 70, 22, 0)');
      ctx.fillStyle = hGrad;
      ctx.beginPath();
      ctx.moveTo(ROCKET_CX + dir * 24, 995);
      ctx.lineTo(ROCKET_CX + dir * 290 * flicker, 1025);
      ctx.lineTo(ROCKET_CX + dir * 310 * flicker, 1118);
      ctx.lineTo(ROCKET_CX + dir * 68, 1126);
      ctx.closePath();
      ctx.fill();
    }

    // Incandescent Mach-diamond core directly under the 5 F-1 bells
    ctx.fillStyle = `rgba(255, 255, 245, ${ib * 0.96})`;
    ctx.beginPath();
    ctx.moveTo(ROCKET_CX - 34, 710);
    ctx.lineTo(ROCKET_CX + 34, 710);
    ctx.lineTo(ROCKET_CX + 22 * flicker, 865);
    ctx.lineTo(ROCKET_CX, 938);
    ctx.lineTo(ROCKET_CX - 22 * flicker, 865);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // 2. Animated Cryogenic LOX Boil-Off Vapor & Sound-Suppression Steam Clouds
  ctx.save();
  for (const p of s.puffs) {
    const t = p.life / p.maxLife;
    const alpha = Math.sin(t * Math.PI);
    if (p.kind === 'lox') {
      ctx.fillStyle = `rgba(246, 250, 252, ${alpha * 0.42})`;
    } else if (p.kind === 'steam') {
      ctx.fillStyle = `rgba(250, 246, 236, ${alpha * 0.65})`;
    } else {
      ctx.fillStyle = `rgba(255, 198, 118, ${alpha * 0.55})`;
    }
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r * (0.65 + t * 0.85), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawNightFloodlights(
  ctx: CanvasRenderingContext2D,
  s: SaturnVState,
  elapsed: number
) {
  if (s.nightBlend < 0.04) return;

  ctx.save();
  const nb = s.nightBlend;
  const sweep = Math.sin(elapsed * 0.45) * 26;

  // Four dramatic xenon searchlight beams converging from pad perimeter onto Saturn V
  const beams = [
    { sx: 650, sy: 815, tx: ROCKET_CX, ty: 240 + sweep, spread: 75 },
    { sx: 735, sy: 795, tx: ROCKET_CX, ty: 510 - sweep * 0.6, spread: 88 },
    { sx: 1590, sy: 812, tx: ROCKET_CX, ty: 280 - sweep * 0.8, spread: 78 },
    { sx: 1495, sy: 792, tx: ROCKET_CX, ty: 560 + sweep * 0.5, spread: 92 },
  ];

  for (const b of beams) {
    const grad = ctx.createLinearGradient(b.sx, b.sy, b.tx, b.ty);
    grad.addColorStop(0, `rgba(248, 242, 212, ${0.42 * nb})`);
    grad.addColorStop(0.55, `rgba(225, 236, 248, ${0.18 * nb})`);
    grad.addColorStop(1, 'rgba(225, 236, 248, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(b.sx - 6, b.sy);
    ctx.lineTo(b.sx + 6, b.sy);
    ctx.lineTo(b.tx + b.spread, b.ty);
    ctx.lineTo(b.tx - b.spread, b.ty);
    ctx.closePath();
    ctx.fill();

    // Bright xenon lamp housing at source
    ctx.fillStyle = `rgba(255, 250, 224, ${0.95 * nb})`;
    ctx.beginPath();
    ctx.arc(b.sx, b.sy, 5.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

const SATURN_V_EMBLEM_SVG = `<svg viewBox="0 0 180 90" width="100%" height="90" style="display:block">
  <rect width="180" height="90" rx="6" fill="#f2ead9"/>
  <path d="M0 68 L180 68 L180 90 L0 90 Z" fill="#d2dfe3" opacity="0.55"/>
  <!-- Red Umbilical Tower -->
  <rect x="46" y="16" width="18" height="58" fill="none" stroke="#c85038" stroke-width="2"/>
  <path d="M46 16 L64 30 M64 16 L46 30 M46 30 L64 44 M64 30 L46 44 M46 44 L64 58 M64 44 L46 58 M46 58 L64 74 M64 58 L46 74" stroke="#c85038" stroke-width="1.2"/>
  <!-- Swing arms -->
  <path d="M64 25 L82 25 M64 38 L82 38 M64 52 L82 52" stroke="#c85038" stroke-width="1.6"/>
  <!-- Saturn V Rocket -->
  <path d="M90 8 L90 15 M86 15 L94 15 L97 28 L97 68 L83 68 L83 28 Z" fill="#fbf7ee" stroke="#33281f" stroke-width="1.5"/>
  <rect x="83" y="42" width="14" height="5" fill="#33281f"/>
  <rect x="83" y="59" width="5" height="9" fill="#33281f"/>
  <rect x="92" y="59" width="5" height="9" fill="#33281f"/>
  <!-- F-1 Exhaust Flame -->
  <path d="M84 68 L90 84 L96 68 Z" fill="#e07a38"/>
  <!-- Water Tower -->
  <ellipse cx="136" cy="44" rx="11" ry="8" fill="#d2dfe3" stroke="#33281f" stroke-width="1.3"/>
  <path d="M130 51 L126 74 M142 51 L146 74 M136 52 L136 74" stroke="#465463" stroke-width="1.3"/>
  <!-- Pad Line -->
  <line x1="14" y1="74" x2="166" y2="74" stroke="#33281f" stroke-width="1.8"/>
</svg>`;

export const saturnVScene: SceneDefinition = {
  id: 'saturn-v',
  title: 'Saturn V & Launchpad 39A',
  shortTitle: 'SATURN V · PAD 39A',
  continent: 'north-america',
  country: 'United States',
  categories: ['Aerospace', 'Rocketry'],
  sortOrder: 31,
  emblemSvg: SATURN_V_EMBLEM_SVG,
  era: 'Apollo Space Age · 1969',
  location: 'Kennedy Space Center, Florida, USA',
  tagline:
    'Three cryogenic rocket stages, five F-1 engines, swing-arm umbilical tower, and 300,000-gallon sound-suppression flame trench.',
  palette: ['#d2dfe3', '#c85038', '#465463'],
  worldWidth: 2200,
  worldHeight: 1250,
  defaultFocus: { x: 1100, y: 640, zoom: 0.72 },
  callouts: CALLOUTS,
  actions: ACTIONS,

  createState: () => {
    const state: SaturnVState = {
      ignitionActive: false,
      ignitionBlend: 0,
      armsRetracted: false,
      armProgress: 0,
      fuelXray: false,
      fuelBlend: 0,
      nightMode: false,
      nightBlend: 0,
      elevatorY: 360,
      treadPhase: 0,
      puffs: [],
      people: createInitialPeople(),
    };
    return state as unknown as Record<string, unknown>;
  },

  triggerAction: (rawState, actionId) => {
    const s = rawState as unknown as SaturnVState;
    if (actionId === 'toggle-ignition') {
      s.ignitionActive = !s.ignitionActive;
      if (s.ignitionActive) {
        s.armsRetracted = true;
        soundEngine.playBoom();
        soundEngine.playSteam();
      } else {
        soundEngine.playClick();
      }
    } else if (actionId === 'toggle-arms') {
      s.armsRetracted = !s.armsRetracted;
      soundEngine.playSteam();
    } else if (actionId === 'toggle-fuel') {
      s.fuelXray = !s.fuelXray;
      soundEngine.playClick();
    } else if (actionId === 'toggle-night') {
      s.nightMode = !s.nightMode;
      soundEngine.playBell();
    }
  },

  update: (rawState, dt, elapsed) => {
    const s = rawState as unknown as SaturnVState;

    // Smoothly blend interactive modes
    const ignTarget = s.ignitionActive ? 1 : 0;
    s.ignitionBlend += (ignTarget - s.ignitionBlend) * Math.min(1, dt * 2.8);

    const armTarget = s.armsRetracted ? 1 : 0;
    s.armProgress += (armTarget - s.armProgress) * Math.min(1, dt * 2.2);

    const fuelTarget = s.fuelXray ? 1 : 0;
    s.fuelBlend += (fuelTarget - s.fuelBlend) * Math.min(1, dt * 3.5);

    const nightTarget = s.nightMode ? 1 : 0;
    s.nightBlend += (nightTarget - s.nightBlend) * Math.min(1, dt * 2.4);

    // LUT high-speed elevator gently cycles between MLP and Astronaut White Room
    s.elevatorY = 440 + Math.sin(elapsed * 0.35) * 210;

    // Subtle Crawler gear rotation
    s.treadPhase += dt * (s.ignitionActive ? 0.2 : 0.65);

    // Spawn continuous cryogenic LOX boil-off vapor plumes from upper rocket stages
    if (Math.random() < dt * 7) {
      const ventYs = [355, 476, 566];
      const vy = ventYs[Math.floor(Math.random() * ventYs.length)];
      s.puffs.push({
        x: ROCKET_CX + 40,
        y: vy,
        vx: 26 + Math.random() * 24,
        vy: -8 - Math.random() * 14,
        r: 9 + Math.random() * 9,
        life: 0,
        maxLife: 2.2 + Math.random() * 1.4,
        kind: 'lox',
      });
    }

    // Spawn billowing sound-suppression steam & fiery exhaust plumes during ignition
    if (s.ignitionBlend > 0.12 && Math.random() < dt * 28) {
      const dir = Math.random() < 0.5 ? -1 : 1;
      const isSteam = Math.random() < 0.68;
      s.puffs.push({
        x: ROCKET_CX + dir * (95 + Math.random() * 170),
        y: 1030 + (Math.random() - 0.5) * 65,
        vx: dir * (75 + Math.random() * 95),
        vy: -42 - Math.random() * 55,
        r: isSteam ? 22 + Math.random() * 26 : 16 + Math.random() * 16,
        life: 0,
        maxLife: isSteam ? 2.4 + Math.random() * 1.2 : 0.9 + Math.random() * 0.5,
        kind: isSteam ? 'steam' : 'exhaust',
      });
    }

    // Advance & prune particle puffs
    for (let i = s.puffs.length - 1; i >= 0; i--) {
      const p = s.puffs[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === 'steam') {
        p.vx *= 0.985;
        p.vy -= 14 * dt;
      }
      if (p.life >= p.maxLife) {
        s.puffs.splice(i, 1);
      }
    }
    if (s.puffs.length > 120) {
      s.puffs.splice(0, s.puffs.length - 120);
    }

    // Update animated crew & engineers
    for (const p of s.people) {
      if (p.id === 'saturn-commander') {
        if (s.armProgress < 0.25) {
          p.x = 1018 + Math.sin(elapsed * 0.9) * 16;
          p.y = 201;
          p.facing = Math.cos(elapsed * 0.9) >= 0 ? 1 : -1;
          p.walkPhase += dt * 3.8;
          p.thought = 'Walking Swing Arm #9 into the White Room—next stop, Tranquility Base.';
        } else {
          // Retreated inside LUT elevator bay or strapped in Command Module
          p.x = 928;
          p.y = 201;
          p.facing = 1;
          p.walkPhase = 0;
          p.thought = s.ignitionActive
            ? 'All five F-1 engines lit! Feeling the 34.5 MN rumble through the couches!'
            : 'Swing Arm #9 retracted—hatch sealed and cabin pressurized.';
        }
      } else if (p.id === 'saturn-closeout') {
        if (s.armProgress < 0.25) {
          p.x = 1068;
          p.y = 201;
          p.facing = -1;
          p.thought = 'Strapping the crew in and handing over the symbolic pad key.';
        } else {
          p.x = 895;
          p.y = 201;
          p.facing = 1;
          p.thought = 'White Room cleared—all closeout crew evacuated to safe perimeter!';
        }
      } else if (p.id === 'saturn-director') {
        p.x = 492 + Math.sin(elapsed * 0.6) * 28;
        p.facing = Math.cos(elapsed * 0.6) >= 0 ? 1 : -1;
        p.walkPhase += dt * 2.8;
        p.thought = s.ignitionActive
          ? 'Ignition sequence start—3, 2, 1, all engines running! Commit to liftoff!'
          : s.nightMode
            ? 'Xenon floodlights locked on Pad 39A—spectacular Florida night launch window.'
            : 'Firing Room consoles green—monitoring S-IC, S-II, and S-IVB telemetry.';
      } else if (p.id === 'saturn-crawler') {
        p.x = 1356 + Math.sin(elapsed * 0.5) * 14;
        p.facing = Math.cos(elapsed * 0.5) >= 0 ? 1 : -1;
        p.walkPhase += dt * 2.2;
        p.thought = 'Eighteen-foot-wide tracks carried 6,000 tons from the VAB at 1 mph.';
      } else if (p.id === 'saturn-cryo') {
        p.x = 1585 + Math.sin(elapsed * 0.75 + 1.2) * 32;
        p.facing = Math.cos(elapsed * 0.75 + 1.2) >= 0 ? 1 : -1;
        p.walkPhase += dt * 3.4;
        p.thought = s.ignitionActive
          ? 'Deluge valves wide open! 300,000 gallons flooding the flame trench to damp 204 dB!'
          : s.fuelXray
            ? 'Tracking RP-1 kerosene, −183°C LOX, and −253°C LH2 boil-off across all three stages.'
            : 'LOX replenish topping off S-IC tank—watch the icy vent plume drift east.';
      } else if (p.id === 'saturn-inspector') {
        p.x = 1285 + Math.sin(elapsed * 0.85 + 2.1) * 38;
        p.facing = Math.cos(elapsed * 0.85 + 2.1) >= 0 ? 1 : -1;
        p.walkPhase += dt * 3.2;
        p.thought = s.ignitionActive
          ? 'Clear the blast deck! Five F-1s burning 13 tons of propellant every second!'
          : 'Double-checking F-1 gimbal actuators and Inconel nozzle cooling tubes.';
      }
    }
  },

  getPeople: (rawState) => {
    const s = rawState as unknown as SaturnVState;
    return s.people;
  },

  draw: (ctx, rawState, elapsed, options) => {
    const s = rawState as unknown as SaturnVState;

    // 1. Florida Coastal Sky, Atlantic Horizon, VAB Silhouette & Marsh Palms
    drawSkyAndCoast(ctx, s, elapsed);

    // 2. Firing Room Observation Blockhouse & 300,000-Gallon Water Tower
    drawFiringRoomAndWaterTower(ctx, s, elapsed);

    // 3. Subterranean Pad 39A Cutaway, Flame Trench & Concrete Deflector Wedge
    drawSubterraneanFlameTrench(ctx, s, elapsed);

    // 4. Night Launch Searchlight Beams (soft volumetric beams behind/over tower)
    drawNightFloodlights(ctx, s, elapsed);

    // 5. Giant Tracked Crawler-Transporter & Mobile Launcher Platform (MLP)
    drawMobileLauncherAndCrawler(ctx, s);

    // 6. Red-Orange Steel Lattice Launch Umbilical Tower & 9 Swing Arms
    drawUmbilicalTowerAndSwingArms(ctx, s, elapsed);

    // 7. 110.6m Saturn V Rocket — Full Vertical Internal Cutaway
    drawSaturnVRocket(ctx, s, elapsed);

    // 8. F-1 Ignition Exhaust Plumes, Cryogenic LOX Vapor & Deluge Steam Clouds
    drawIgnitionExhaustAndVapor(ctx, s, elapsed);

    // 9. Animated Astronauts, Launch Director & Pad Crew
    for (const p of s.people) {
      drawPerson(ctx, p, options.followedPersonId === p.id, options.hoveredPersonId === p.id);
    }

    // 10. World-Space Labels & Callout Badges (only when showLabels is true)
    if (options.showLabels) {
      ctx.save();
      const labelColor =
        s.nightBlend > 0.45 ? 'rgba(242, 234, 217, 0.82)' : 'rgba(51, 40, 31, 0.68)';

      const drawSceneLabel = (text: string, lx: number, ly: number, size = 12) => {
        ctx.font = `600 ${size}px "Cormorant Garamond", Georgia, serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = labelColor;
        const tracked = text.toUpperCase().split('').join('\u200A');
        ctx.fillText(tracked, lx, ly);
      };

      drawSceneLabel('VEHICLE ASSEMBLY BUILDING (VAB)', 214, 626, 11);
      drawSceneLabel('FIRING ROOM BLOCKHOUSE', 496, 725, 11);
      drawSceneLabel('LAUNCH UMBILICAL TOWER (116 M)', 908, 28, 12);
      drawSceneLabel('SATURN V · 110.6 M APOLLO STACK', 1135, 42, 13);
      drawSceneLabel('300,000-GAL WATER TOWER', 1765, 446, 11);
      drawSceneLabel('CRAWLER-TRANSPORTER', 1485, 818, 11);

      // Subterranean labels on darker earth cutaway (use warm parchment ink)
      ctx.fillStyle = 'rgba(242, 234, 217, 0.82)';
      ctx.font = '600 12px "Cormorant Garamond", Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        'SUBTERRANEAN FLAME TRENCH & REFRACTORY DEFLECTOR WEDGE'.split('').join('\u200A'),
        1135,
        1182
      );
      drawWorldLabel(ctx, '7-FT DELUGE SUPPLY PIPE', 1600, 932, 10);
      ctx.restore();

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

export default saturnVScene;
