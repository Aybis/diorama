import {
  INK,
  INK_FAINT,
  INK_SOFT,
  drawCalloutBadge,
  drawCloud,
  drawCutawayChamber,
  drawGear,
  drawLatticeGirder,
  drawPaperSky,
  drawPerson,
  drawWaterBand,
  drawWorldLabel,
} from '../engine/drawUtils';
import { soundEngine } from '../engine/sound';
import { Callout, Person, SceneAction, SceneDefinition } from '../engine/types';

interface ElevatorCab {
  id: string;
  label: string;
  shaftX: number;
  minY: number;
  maxY: number;
  y: number;
  targetY: number;
  speed: number;
  waitTimer: number;
  direction: 1 | -1;
  doubleDeck: boolean;
}

interface WindStream {
  baseY: number;
  phase: number;
  speed: number;
  amp: number;
  length: number;
  tierIndex: number;
}

interface CondensateDrop {
  x: number;
  y: number;
  speed: number;
  branch: 'riser' | 'cistern' | 'garden';
  phase: number;
}

interface FountainJet {
  x: number;
  maxHeight: number;
  phase: number;
  spread: number;
}

interface BurjState {
  windActive: boolean;
  windIntensity: number; // 0.14 ambient .. 1.0 gale
  elevatorsRush: boolean;
  elevatorSpeedMult: number;
  condensateActive: boolean;
  condensateFlow: number; // 0.25 .. 1.0
  nightActive: boolean;
  nightFactor: number; // 0 day .. 1 night
  fanAngle: number;
  swayPhase: number;
  spireSwayX: number;
  bmuY: number;
  cisternLevel: number; // 0.55 .. 0.92
  elevators: ElevatorCab[];
  windStreams: WindStream[];
  droplets: CondensateDrop[];
  fountainJets: FountainJet[];
  people: Person[];
}

interface TierGeometry {
  label: string;
  topY: number;
  bottomY: number;
  leftHalf: number;
  rightHalf: number;
  isMechanical?: boolean;
  isSkyLobby?: boolean;
  isObsDeck?: boolean;
}

const CENTER_X = 1100;
const GROUND_Y = 935;
const MAT_TOP_Y = 968;
const MAT_BOTTOM_Y = 1006;
const PILE_BOTTOM_Y = 1202;
const SPIRE_TIP_Y = 42;
const SPIRE_BASE_Y = 236;

const TIERS: TierGeometry[] = [
  {
    label: 'LEVEL 160 · SPIRE BASE',
    topY: 236,
    bottomY: 308,
    leftHalf: 54,
    rightHalf: 48,
    isMechanical: true,
  },
  {
    label: 'LEVEL 124 · AT THE TOP',
    topY: 308,
    bottomY: 412,
    leftHalf: 80,
    rightHalf: 74,
    isObsDeck: true,
  },
  {
    label: 'LEVEL 109 · HVAC MECH',
    topY: 412,
    bottomY: 462,
    leftHalf: 108,
    rightHalf: 98,
    isMechanical: true,
  },
  {
    label: 'LEVEL 76 · SKY-LOBBY 2',
    topY: 462,
    bottomY: 578,
    leftHalf: 138,
    rightHalf: 128,
    isSkyLobby: true,
  },
  {
    label: 'LEVEL 73 · CHILLER DECK',
    topY: 578,
    bottomY: 632,
    leftHalf: 170,
    rightHalf: 160,
    isMechanical: true,
  },
  {
    label: 'LEVEL 43 · SKY-LOBBY 1',
    topY: 632,
    bottomY: 766,
    leftHalf: 210,
    rightHalf: 200,
    isSkyLobby: true,
  },
  {
    label: 'LEVEL 17 · WATER PLANT',
    topY: 766,
    bottomY: 820,
    leftHalf: 254,
    rightHalf: 248,
    isMechanical: true,
  },
  {
    label: 'GROUND · GRAND CONCOURSE',
    topY: 820,
    bottomY: GROUND_Y,
    leftHalf: 294,
    rightHalf: 288,
  },
];

const CALLOUTS: Callout[] = [
  {
    id: 'bk-1',
    number: 1,
    title: 'Y-Shaped Buttressed Concrete Core',
    subtitle: 'Tri-Wing Structural Spine',
    category: 'Structure',
    x: 1100,
    y: 682,
    description:
      'Instead of a hollow steel tube, the Burj Khalifa stands on a central hexagonal reinforced-concrete hub braced by three 120-degree wing walls—each wing buttresses the others like a giant structural tripod.',
    funFact:
      'The Y-shaped footprint was inspired by the desert spider lily (Hymenocallis) and maximizes perimeter windows so no interior room is ever far from natural daylight.',
    engineeringNote:
      'High-modulus C80 concrete (80 MPa compressive strength) forms the lower core walls up to 600 mm thick, providing exceptional torsional stiffness without heavy diagonal outrigger trusses.',
    tourZoom: 1.05,
  },
  {
    id: 'bk-2',
    number: 2,
    title: 'Spiraled Wind-Confusing Setbacks',
    subtitle: '27 Aerodynamic Stepped Tiers',
    category: 'Engineering',
    x: 924,
    y: 468,
    description:
      'As the tower climbs 828 meters into high-altitude desert winds, its three wings step inward in a spiraling sequence—changing the building’s cross-section every few dozen meters so gusts never synchronize.',
    funFact:
      'Over 40 wind-tunnel tests were conducted to rotate the tower’s orientation until prevailing Arabian Gulf winds hit the most favorable setback faces.',
    engineeringNote:
      'By disrupting coherent Kármán vortex shedding across elevation, the spiral setbacks reduce across-wind dynamic excitation by more than 40%, keeping peak tip acceleration within human comfort limits.',
    tourZoom: 1.08,
  },
  {
    id: 'bk-3',
    number: 3,
    title: '192 Deep Friction Piles (50m Underground)',
    subtitle: '3.7m Mat & Desert Strata Anchors',
    category: 'Structure',
    x: 1018,
    y: 1105,
    description:
      'Because Dubai’s coastline rests on weak calcareous sandstone rather than solid granite bedrock, the tower’s 500,000-tonne weight spreads through a 3.7-meter-thick concrete mat into 192 massive piles driven 50 meters deep.',
    funFact:
      'The foundation alone consumed 45,000 cubic meters of dense sulfate-resistant concrete—heavy enough to equal roughly 110,000 tonnes of stone before the first floor was even poured.',
    engineeringNote:
      'Each 1.5 m diameter bored pile relies primarily on skin friction against cemented calcisiltite strata, protected from corrosive saline groundwater by impressed-current cathodic protection.',
    tourZoom: 1.12,
  },
  {
    id: 'bk-4',
    number: 4,
    title: 'Double-Deck Express Elevators & Sky-Lobbies',
    subtitle: '10 m/s High-Speed Vertical Transit',
    category: 'Machinery',
    x: 1054,
    y: 548,
    description:
      'Double-deck elevator cabs—serving two floors simultaneously—rocket passengers at 10 meters per second from the ground concourse to Sky-Lobbies on Levels 43, 76, and 123 before local lifts carry them onward.',
    funFact:
      'The longest single elevator shaft travels 504 meters non-stop, whisking visitors to the Level 124 observation deck in under one minute while their ears pop from the pressure drop.',
    engineeringNote:
      'Grouping express shafts to intermediate sky-lobbies lets local shafts stack vertically above one another, reclaiming valuable core floor area on upper levels and cutting hoist-rope mass.',
    tourZoom: 1.15,
  },
  {
    id: 'bk-5',
    number: 5,
    title: 'HVAC Condensate Water-Recovery System',
    subtitle: '15 Million Gallons Harvested Annually',
    category: 'Engineering',
    x: 1318,
    y: 792,
    description:
      'Dubai’s coastal desert air is fiercely humid. As massive cooling coils chill incoming air for 163 floors, condensed fresh water is captured in vertical risers and piped underground to irrigate the surrounding oasis gardens.',
    funFact:
      'Each year, the tower harvests roughly 15 million gallons of distilled condensate—enough to fill 20 Olympic-sized swimming pools without tapping a drop of desalinated municipal water.',
    engineeringNote:
      'Gravity-fed insulated drainage risers collect chilled condensate from mechanical floors (L17, L40, L73, L109) into subterranean retention cisterns that also feed the cooling-tower make-up loop.',
    tourZoom: 1.12,
  },
  {
    id: 'bk-6',
    number: 6,
    title: '244m Telescopic Steel Spire',
    subtitle: 'Jacked-Up Crown & Beacon',
    category: 'Secret',
    x: 1100,
    y: 162,
    description:
      'Above Level 156, the concrete core yields to a 4,000-tonne structural steel spire that was assembled inside the tower like a telescope and hydraulically jacked 200 meters upward into its final skyward perch.',
    funFact:
      'Because the spire was hidden inside the building during construction, the Burj Khalifa’s final 828-meter record height remained a closely guarded secret until its final lift.',
    engineeringNote:
      'A lightweight braced steel lattice reduces upper-elevation seismic and wind inertial mass while housing communications arrays, tuned maintenance hoists, and synchronized aviation beacons.',
    tourZoom: 1.18,
  },
];

const ACTIONS: SceneAction[] = [
  {
    id: 'toggle-wind',
    label: 'Desert Gale Wind Test',
    description: 'Unleash high-altitude gusts to watch the spiral setbacks break up vortex shedding.',
    icon: '💨',
    isActive: (s) => Boolean((s as unknown as BurjState).windActive),
  },
  {
    id: 'toggle-elevators',
    label: 'Rush-Hour Express Dispatch',
    description: 'Accelerate all double-deck express cabs and sky-lobby transfer lifts to 10 m/s.',
    icon: '🛗',
    isActive: (s) => Boolean((s as unknown as BurjState).elevatorsRush),
  },
  {
    id: 'toggle-condensate',
    label: 'Condensate Water Recovery',
    description: 'Illuminate humid air condensing on HVAC coils and flowing down to the oasis palms.',
    icon: '💧',
    isActive: (s) => Boolean((s as unknown as BurjState).condensateActive),
  },
  {
    id: 'toggle-night',
    label: 'Dubai Night Spire Lights',
    description: 'Shift to Arabian twilight with sparkling LED tiers and illuminated Dubai Fountain jets.',
    icon: '✨',
    isActive: (s) => Boolean((s as unknown as BurjState).nightActive),
  },
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function getTowerBoundsAtY(y: number): { left: number; right: number } {
  if (y < SPIRE_BASE_Y) {
    const t = clamp((y - SPIRE_TIP_Y) / (SPIRE_BASE_Y - SPIRE_TIP_Y), 0, 1);
    const half = lerp(5, 32, t);
    return { left: CENTER_X - half, right: CENTER_X + half };
  }
  for (const tier of TIERS) {
    if (y >= tier.topY && y <= tier.bottomY) {
      return { left: CENTER_X - tier.leftHalf, right: CENTER_X + tier.rightHalf };
    }
  }
  return { left: CENTER_X - 294, right: CENTER_X + 288 };
}

function getSwayOffsetAtY(y: number, spireSwayX: number): number {
  if (y >= GROUND_Y) return 0;
  const norm = clamp((GROUND_Y - y) / (GROUND_Y - SPIRE_TIP_Y), 0, 1);
  return spireSwayX * norm * norm;
}

function createInitialPeople(): Person[] {
  return [
    {
      id: 'bill-baker',
      name: 'Bill Baker',
      role: 'Chief Structural Engineer',
      location: 'Grand Concourse · Y-Core Plinth',
      thought: 'Each 120° wing buttresses the central hexagonal hub—pure geometry defeating desert wind.',
      x: 942,
      y: GROUND_Y - 4,
      facing: 1,
      walkPhase: 0.4,
      coatColor: '#4c5f72',
      hatStyle: 'none',
      holdingProp: 'scroll',
      scale: 0.96,
    },
    {
      id: 'facade-cleaner',
      name: 'Rami Al-Mansoori',
      role: 'High-Altitude Facade Cleaner',
      location: 'BMU Gondola · 520m East Curtain Wall',
      thought: '24,348 reflective glass panels to polish—good thing the BMU track locks us tight to the mullions!',
      x: 1272,
      y: 542,
      facing: -1,
      walkPhase: 0,
      coatColor: '#c97b38',
      hatStyle: 'helmet',
      hatColor: '#e6b84c',
      holdingProp: 'none',
      scale: 0.88,
      isSeated: false,
    },
    {
      id: 'elevator-tech',
      name: 'Nadia Haddad',
      role: 'Express Elevator Technician',
      location: 'Level 76 · Sky-Lobby 2 Transfer',
      thought: 'Double-deck traction sheaves running silky smooth at 10 m/s—zero rope oscillation.',
      x: 1168,
      y: 572,
      facing: -1,
      walkPhase: 1.2,
      coatColor: '#3d5467',
      hatStyle: 'cap',
      hatColor: '#2d3f4e',
      holdingProp: 'wrench',
      scale: 0.88,
    },
    {
      id: 'obs-visitor',
      name: 'Elena Vance',
      role: 'Observation Deck Visitor',
      location: 'Level 124 · At The Top Terrace',
      thought: 'From 452 meters up, the desert dunes and Persian Gulf curve right into the horizon!',
      x: 1052,
      y: 406,
      facing: -1,
      walkPhase: 2.1,
      coatColor: '#a64d47',
      hatStyle: 'none',
      holdingProp: 'none',
      scale: 0.84,
    },
    {
      id: 'hvac-engineer',
      name: 'Tariq Khalil',
      role: 'HVAC Water-Recovery Engineer',
      location: 'Level 17 · Condensate Plant',
      thought: 'Pulling 15 million gallons of fresh water out of humid Gulf air every single year.',
      x: 1236,
      y: 814,
      facing: 1,
      walkPhase: 0.8,
      coatColor: '#4c757d',
      hatStyle: 'helmet',
      hatColor: '#f0e7d5',
      holdingProp: 'wrench',
      scale: 0.9,
    },
    {
      id: 'fountain-gardener',
      name: 'Farid Qureshi',
      role: 'Fountain Landscape Gardener',
      location: 'Burj Park · Palm Oasis',
      thought: 'Every date palm and bougainvillea here drinks chilled condensate straight from the sky!',
      x: 1612,
      y: GROUND_Y - 2,
      facing: -1,
      walkPhase: 1.7,
      coatColor: '#5c7849',
      hatStyle: 'cap',
      hatColor: '#c8a972',
      holdingProp: 'shovel',
      scale: 0.96,
    },
  ];
}

function createInitialState(): Record<string, unknown> {
  const elevators: ElevatorCab[] = [
    {
      id: 'shaft-a',
      label: 'L43',
      shaftX: CENTER_X - 38,
      minY: 734,
      maxY: 916,
      y: 840,
      targetY: 734,
      speed: 38,
      waitTimer: 0,
      direction: -1,
      doubleDeck: true,
    },
    {
      id: 'shaft-b',
      label: 'L76',
      shaftX: CENTER_X - 13,
      minY: 546,
      maxY: 916,
      y: 650,
      targetY: 546,
      speed: 56,
      waitTimer: 0.4,
      direction: -1,
      doubleDeck: true,
    },
    {
      id: 'shaft-c',
      label: 'L124',
      shaftX: CENTER_X + 13,
      minY: 368,
      maxY: 916,
      y: 480,
      targetY: 916,
      speed: 74,
      waitTimer: 0,
      direction: 1,
      doubleDeck: true,
    },
    {
      id: 'shaft-d',
      label: 'L160',
      shaftX: CENTER_X + 36,
      minY: 266,
      maxY: 548,
      y: 350,
      targetY: 266,
      speed: 44,
      waitTimer: 0.8,
      direction: -1,
      doubleDeck: false,
    },
  ];

  const windStreams: WindStream[] = [];
  const streamYs = [130, 210, 295, 375, 455, 535, 620, 710, 800];
  for (let i = 0; i < streamYs.length; i++) {
    windStreams.push({
      baseY: streamYs[i],
      phase: (i * 237) % 1800,
      speed: 95 + (i % 3) * 28,
      amp: 9 + (i % 4) * 3,
      length: 340 + (i % 3) * 85,
      tierIndex: i,
    });
  }

  const droplets: CondensateDrop[] = [];
  for (let i = 0; i < 34; i++) {
    const branch: CondensateDrop['branch'] =
      i < 20 ? 'riser' : i < 27 ? 'cistern' : 'garden';
    droplets.push({
      x: CENTER_X + 58 + (i % 2) * 10,
      y: 430 + ((i * 39) % 520),
      speed: 62 + (i % 5) * 14,
      branch,
      phase: (i * 0.41) % 1,
    });
  }

  const fountainJets: FountainJet[] = [];
  for (let i = 0; i < 15; i++) {
    const x = 230 + i * 31;
    const distFromCenter = Math.abs(i - 7) / 7;
    fountainJets.push({
      x,
      maxHeight: 138 - distFromCenter * 76 + (i % 2) * 14,
      phase: i * 0.48,
      spread: (i - 7) * 2.2,
    });
  }

  const state: BurjState = {
    windActive: false,
    windIntensity: 0.16,
    elevatorsRush: false,
    elevatorSpeedMult: 1,
    condensateActive: true,
    condensateFlow: 0.72,
    nightActive: false,
    nightFactor: 0,
    fanAngle: 0,
    swayPhase: 0,
    spireSwayX: 0,
    bmuY: 542,
    cisternLevel: 0.74,
    elevators,
    windStreams,
    droplets,
    fountainJets,
    people: createInitialPeople(),
  };

  return state as unknown as Record<string, unknown>;
}

function updateScene(rawState: Record<string, unknown>, dt: number, elapsed: number) {
  const s = rawState as unknown as BurjState;
  const clampedDt = Math.min(dt, 0.05);

  const targetWind = s.windActive ? 1.0 : 0.16;
  s.windIntensity = lerp(s.windIntensity, targetWind, Math.min(1, clampedDt * 2.8));

  const targetElevMult = s.elevatorsRush ? 2.55 : 1.0;
  s.elevatorSpeedMult = lerp(s.elevatorSpeedMult, targetElevMult, Math.min(1, clampedDt * 3.2));

  const targetCond = s.condensateActive ? 1.0 : 0.22;
  s.condensateFlow = lerp(s.condensateFlow, targetCond, Math.min(1, clampedDt * 2.6));

  const targetNight = s.nightActive ? 1.0 : 0.0;
  s.nightFactor = lerp(s.nightFactor, targetNight, Math.min(1, clampedDt * 1.9));

  // Spinning mechanical floor HVAC cooling fans
  s.fanAngle += clampedDt * (2.6 + s.condensateFlow * 3.4);

  // Subtle damped aerodynamic micro-sway at the 828m spire tip
  s.swayPhase += clampedDt * (1.2 + s.windIntensity * 1.4);
  s.spireSwayX = Math.sin(s.swayPhase) * (0.45 + s.windIntensity * 2.75);

  // Cistern gentle fill pulse
  s.cisternLevel = clamp(
    0.66 + s.condensateFlow * 0.2 + Math.sin(elapsed * 0.7) * 0.03,
    0.55,
    0.92
  );

  // Update double-deck elevators
  for (const cab of s.elevators) {
    if (cab.waitTimer > 0) {
      cab.waitTimer -= clampedDt * (s.elevatorsRush ? 2.1 : 1.0);
      continue;
    }
    const step = cab.speed * s.elevatorSpeedMult * clampedDt;
    const diff = cab.targetY - cab.y;
    if (Math.abs(diff) <= step) {
      cab.y = cab.targetY;
      cab.waitTimer = s.elevatorsRush ? 0.45 : 1.35;
      cab.targetY = cab.targetY === cab.minY ? cab.maxY : cab.minY;
      cab.direction = cab.targetY > cab.y ? 1 : -1;
    } else {
      cab.y += Math.sign(diff) * step;
      cab.direction = diff > 0 ? 1 : -1;
    }
  }

  // Update wind streamlines
  for (const ws of s.windStreams) {
    ws.phase = (ws.phase + clampedDt * ws.speed * (0.55 + s.windIntensity * 2.1)) % 2400;
  }

  // Update condensate droplets
  for (const d of s.droplets) {
    const flowRate = 0.4 + s.condensateFlow * 1.45;
    if (d.branch === 'riser') {
      d.y += clampedDt * d.speed * flowRate;
      if (d.y > 995) {
        d.y = 432 + (d.phase * 180);
      }
    } else if (d.branch === 'cistern') {
      d.phase = (d.phase + clampedDt * 0.42 * flowRate) % 1;
    } else {
      d.phase = (d.phase + clampedDt * 0.55 * flowRate) % 1;
    }
  }

  // Update BMU facade gondola height
  s.bmuY = 548 + Math.sin(elapsed * 0.36) * 46;

  // Update animated people & dynamic thoughts
  const [baker, cleaner, tech, visitor, hvac, gardener] = s.people;
  if (baker) {
    baker.x = 942 + Math.sin(elapsed * 0.38) * 34;
    baker.facing = Math.cos(elapsed * 0.38) >= 0 ? 1 : -1;
    baker.walkPhase += clampedDt * 2.6;
    baker.thought = s.windActive
      ? 'Watch those 27 spiral setbacks shred the desert gale—barely 15 cm of sway at the tip!'
      : 'Each 120° wing buttresses the central hexagonal hub—pure geometry defeating desert wind.';
  }
  if (cleaner) {
    const sway = getSwayOffsetAtY(s.bmuY, s.spireSwayX);
    cleaner.x = CENTER_X + 148 + sway;
    cleaner.y = s.bmuY;
    cleaner.facing = -1;
    cleaner.thought = s.windActive
      ? 'High-wind interlock engaged! Holding the BMU cradle steady against the desert gust.'
      : '24,348 reflective glass panels to polish—good thing the BMU track locks us tight to the mullions!';
  }
  if (tech) {
    const sway = getSwayOffsetAtY(572, s.spireSwayX);
    tech.x = CENTER_X + 74 + Math.sin(elapsed * 0.52) * 20 + sway;
    tech.y = 572;
    tech.facing = Math.cos(elapsed * 0.52) >= 0 ? 1 : -1;
    tech.walkPhase += clampedDt * (s.elevatorsRush ? 4.4 : 2.2);
    tech.thought = s.elevatorsRush
      ? 'Rush-hour dispatch active! Double-deck cabs cycling 10 m/s across all sky-lobbies.'
      : 'Double-deck traction sheaves running silky smooth at 10 m/s—zero rope oscillation.';
  }
  if (visitor) {
    const sway = getSwayOffsetAtY(406, s.spireSwayX);
    visitor.x = CENTER_X - 46 + Math.sin(elapsed * 0.34 + 1) * 18 + sway;
    visitor.y = 406;
    visitor.facing = Math.cos(elapsed * 0.34 + 1) >= 0 ? 1 : -1;
    visitor.walkPhase += clampedDt * 1.9;
    visitor.thought = s.nightActive
      ? 'The Dubai Fountain is dancing below and the whole spire is glittering like a constellation!'
      : 'From 452 meters up, the desert dunes and Persian Gulf curve right into the horizon!';
  }
  if (hvac) {
    const sway = getSwayOffsetAtY(814, s.spireSwayX);
    hvac.x = CENTER_X + 136 + Math.sin(elapsed * 0.44 + 2) * 28 + sway;
    hvac.y = 814;
    hvac.facing = Math.cos(elapsed * 0.44 + 2) >= 0 ? 1 : -1;
    hvac.walkPhase += clampedDt * 2.5;
    hvac.thought = s.condensateActive
      ? 'Full recovery flow! Chilled coils harvesting 40,000+ gallons today for the palm oasis.'
      : 'Pulling 15 million gallons of fresh water out of humid Gulf air every single year.';
  }
  if (gardener) {
    gardener.x = 1618 + Math.sin(elapsed * 0.42 + 0.5) * 44;
    gardener.facing = Math.cos(elapsed * 0.42 + 0.5) >= 0 ? 1 : -1;
    gardener.walkPhase += clampedDt * 2.8;
    gardener.thought = s.condensateActive
      ? 'The condensate sprinklers are misting the date palms—cool distilled water straight from Level 109!'
      : 'Every date palm and bougainvillea here drinks chilled condensate straight from the sky!';
  }
}

function triggerSceneAction(rawState: Record<string, unknown>, actionId: string) {
  const s = rawState as unknown as BurjState;
  if (actionId === 'toggle-wind') {
    s.windActive = !s.windActive;
    soundEngine.playSteam();
  } else if (actionId === 'toggle-elevators') {
    s.elevatorsRush = !s.elevatorsRush;
    soundEngine.playBell();
  } else if (actionId === 'toggle-condensate') {
    s.condensateActive = !s.condensateActive;
    soundEngine.playClick();
  } else if (actionId === 'toggle-night') {
    s.nightActive = !s.nightActive;
    soundEngine.playBell();
  }
}

function drawDesertSkyAndHorizon(
  ctx: CanvasRenderingContext2D,
  s: BurjState,
  elapsed: number
) {
  const nf = s.nightFactor;

  // Blend parchment desert day sky into Arabian twilight night sky
  if (nf < 0.02) {
    drawPaperSky(ctx, 2200, GROUND_Y + 40, '#dfd4bd', '#eadec7', '#f3ead6');
  } else {
    drawPaperSky(ctx, 2200, GROUND_Y + 40, '#dfd4bd', '#eadec7', '#f3ead6');
    ctx.save();
    ctx.globalAlpha = nf;
    const nightGrad = ctx.createLinearGradient(0, 0, 0, GROUND_Y + 30);
    nightGrad.addColorStop(0, '#141d2e');
    nightGrad.addColorStop(0.52, '#24314a');
    nightGrad.addColorStop(0.84, '#474354');
    nightGrad.addColorStop(1, '#7a5d4a');
    ctx.fillStyle = nightGrad;
    ctx.fillRect(0, 0, 2200, GROUND_Y + 30);

    // Twinkling Arabian night stars
    for (let i = 0; i < 62; i++) {
      const sx = (i * 197 + 83) % 2160 + 20;
      const sy = (i * 97 + 31) % 520 + 20;
      const tw = 0.45 + 0.55 * Math.sin(elapsed * 2.2 + i * 1.7);
      ctx.fillStyle = `rgba(255, 246, 222, ${tw * 0.85})`;
      ctx.beginPath();
      ctx.arc(sx, sy, (i % 3 === 0 ? 1.8 : 1.1), 0, Math.PI * 2);
      ctx.fill();
    }

    // Crescent moon in upper right sky
    ctx.fillStyle = '#f6e4b8';
    ctx.beginPath();
    ctx.arc(1890, 146, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1b263b';
    ctx.beginPath();
    ctx.arc(1902, 140, 23, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Warm desert sun (fades at night)
  if (nf < 0.92) {
    ctx.save();
    ctx.globalAlpha = (1 - nf) * 0.85;
    const sunGrad = ctx.createRadialGradient(1780, 200, 12, 1780, 200, 150);
    sunGrad.addColorStop(0, 'rgba(246, 217, 150, 0.92)');
    sunGrad.addColorStop(0.42, 'rgba(235, 193, 120, 0.34)');
    sunGrad.addColorStop(1, 'rgba(235, 193, 120, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(1780, 200, 150, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Soft desert clouds
  const cloudAlpha = lerp(0.42, 0.12, nf);
  drawCloud(ctx, ((elapsed * 7 + 160) % 2450) - 180, 150, 1.15, cloudAlpha);
  drawCloud(ctx, ((elapsed * 5 + 1380) % 2450) - 180, 215, 0.95, cloudAlpha);
  drawCloud(ctx, ((elapsed * 9 + 720) % 2450) - 180, 118, 0.82, cloudAlpha * 0.85);

  // Rolling distant Arabian desert sand dunes
  ctx.save();
  ctx.fillStyle = nf > 0.5 ? '#4c3f3a' : '#dfd0b4';
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  ctx.quadraticCurveTo(320, 818, 660, 872);
  ctx.quadraticCurveTo(1060, 916, 1520, 836);
  ctx.quadraticCurveTo(1860, 782, 2200, 856);
  ctx.lineTo(2200, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = nf > 0.5 ? 'rgba(235, 206, 160, 0.14)' : 'rgba(130, 102, 70, 0.25)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();

  // Distant Downtown Dubai skyline silhouettes (soft parchment-wash)
  ctx.save();
  const skylineColor = nf > 0.5 ? 'rgba(34, 44, 64, 0.84)' : 'rgba(154, 156, 152, 0.32)';
  const skylineStroke = nf > 0.5 ? 'rgba(145, 168, 198, 0.28)' : 'rgba(90, 84, 76, 0.24)';
  const towers: Array<[number, number, number, number]> = [
    [60, 742, 54, 193],
    [122, 688, 62, 247],
    [194, 774, 48, 161],
    [252, 720, 58, 215],
    [322, 796, 66, 139],
    [402, 738, 52, 197],
    [474, 812, 74, 123],
    [1642, 784, 62, 151],
    [1718, 706, 58, 229],
    [1790, 758, 68, 177],
    [1874, 664, 62, 271],
    [1950, 736, 56, 199],
    [2022, 778, 64, 157],
    [2098, 724, 58, 211],
  ];
  for (const [tx, ty, tw, th] of towers) {
    ctx.fillStyle = skylineColor;
    ctx.strokeStyle = skylineStroke;
    ctx.lineWidth = 1;
    ctx.fillRect(tx, ty, tw, th);
    ctx.strokeRect(tx, ty, tw, th);
    // Tiny warm lit windows at night
    if (nf > 0.15) {
      ctx.fillStyle = `rgba(255, 222, 146, ${nf * 0.55})`;
      for (let wy = ty + 14; wy < GROUND_Y - 14; wy += 16) {
        for (let wx = tx + 8; wx < tx + tw - 10; wx += 12) {
          if (((wx * 13 + wy * 7) % 5) !== 0) {
            ctx.fillRect(wx, wy, 5, 6);
          }
        }
      }
    }
  }
  ctx.restore();
}

function drawSubterraneanFoundation(
  ctx: CanvasRenderingContext2D,
  s: BurjState,
  elapsed: number,
  showLabels: boolean
) {
  ctx.save();

  // Deep desert subterranean cross-section background
  const earthGrad = ctx.createLinearGradient(0, GROUND_Y, 0, 1250);
  earthGrad.addColorStop(0, '#d8c5a0');
  earthGrad.addColorStop(0.24, '#c7b088');
  earthGrad.addColorStop(0.58, '#b49a73');
  earthGrad.addColorStop(1, '#987e5c');
  ctx.fillStyle = earthGrad;
  ctx.fillRect(0, GROUND_Y, 2200, 1250 - GROUND_Y);

  // Geological bedding strata lines (calcareous sand, calcisiltite, weak limestone)
  const strataYs = [988, 1044, 1106, 1172, 1222];
  ctx.strokeStyle = 'rgba(72, 54, 36, 0.24)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < strataYs.length; i++) {
    const sy = strataYs[i];
    ctx.beginPath();
    ctx.moveTo(0, sy);
    for (let x = 0; x <= 2200; x += 110) {
      ctx.lineTo(x, sy + Math.sin(x * 0.008 + i * 1.4) * 4.5);
    }
    ctx.stroke();
  }

  // Subtle limestone stipple & sedimentary pebbles
  ctx.fillStyle = 'rgba(65, 48, 32, 0.16)';
  for (let i = 0; i < 240; i++) {
    const px = (i * 137) % 2180 + 10;
    const py = GROUND_Y + 38 + ((i * 89) % 265);
    ctx.fillRect(px, py, 3 + (i % 3), 1.6);
  }

  // 192 Deep Reinforced-Concrete Friction Piles (50m Underground)
  // Represented by a dense cutaway array of 27 visible caisson piles spanning beneath the 3.7m mat
  const pileStartX = 778;
  const pileEndX = 1422;
  const pileCount = 27;
  const pileSpacing = (pileEndX - pileStartX) / (pileCount - 1);

  for (let i = 0; i < pileCount; i++) {
    const px = pileStartX + i * pileSpacing;
    const isOuter = i < 4 || i > pileCount - 5;
    const pileW = isOuter ? 11 : 13;
    const pileH = PILE_BOTTOM_Y - MAT_BOTTOM_Y - (isOuter ? 12 : 0);

    // Concrete caisson body
    const pGrad = ctx.createLinearGradient(px - pileW / 2, 0, px + pileW / 2, 0);
    pGrad.addColorStop(0, '#c2bcb0');
    pGrad.addColorStop(0.5, '#dcd6ca');
    pGrad.addColorStop(1, '#9b9588');
    ctx.fillStyle = pGrad;
    ctx.fillRect(px - pileW / 2, MAT_BOTTOM_Y, pileW, pileH);

    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.1;
    ctx.strokeRect(px - pileW / 2, MAT_BOTTOM_Y, pileW, pileH);

    // Internal vertical rebar cage ticks
    ctx.strokeStyle = 'rgba(51, 40, 31, 0.25)';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(px - 2.2, MAT_BOTTOM_Y + 4);
    ctx.lineTo(px - 2.2, MAT_BOTTOM_Y + pileH - 4);
    ctx.moveTo(px + 2.2, MAT_BOTTOM_Y + 4);
    ctx.lineTo(px + 2.2, MAT_BOTTOM_Y + pileH - 4);
    ctx.stroke();

    // Skin-friction resistance chevrons on select piles
    if (i % 4 === 2) {
      ctx.strokeStyle = 'rgba(138, 72, 36, 0.55)';
      ctx.lineWidth = 1.1;
      for (let fy = MAT_BOTTOM_Y + 34; fy < MAT_BOTTOM_Y + pileH - 20; fy += 42) {
        ctx.beginPath();
        ctx.moveTo(px - pileW / 2 - 4, fy + 5);
        ctx.lineTo(px - pileW / 2 - 1, fy);
        ctx.moveTo(px + pileW / 2 + 4, fy + 5);
        ctx.lineTo(px + pileW / 2 + 1, fy);
        ctx.stroke();
      }
    }
  }

  // Depth scale ruler on left side of pile field
  ctx.strokeStyle = INK_SOFT;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(742, MAT_BOTTOM_Y);
  ctx.lineTo(742, PILE_BOTTOM_Y);
  ctx.stroke();
  const depthMarks: Array<[number, string]> = [
    [MAT_BOTTOM_Y, '0m'],
    [MAT_BOTTOM_Y + 65, '-15m'],
    [MAT_BOTTOM_Y + 130, '-30m'],
    [PILE_BOTTOM_Y, '-50m'],
  ];
  ctx.font = '600 10.5px "Inter", sans-serif';
  ctx.fillStyle = INK;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (const [dy, dLabel] of depthMarks) {
    ctx.beginPath();
    ctx.moveTo(736, dy);
    ctx.lineTo(746, dy);
    ctx.stroke();
    ctx.fillText(dLabel, 730, dy);
  }

  // 3.7m-Thick Reinforced-Concrete Mat / Raft Foundation
  const matX = 760;
  const matW = 680;
  const matH = MAT_BOTTOM_Y - MAT_TOP_Y;
  ctx.fillStyle = '#c8c2b6';
  ctx.fillRect(matX, MAT_TOP_Y, matW, matH);

  // Dense structural concrete hatching inside the mat
  ctx.strokeStyle = 'rgba(51, 40, 31, 0.24)';
  ctx.lineWidth = 1;
  for (let hx = matX + 10; hx < matX + matW; hx += 18) {
    ctx.beginPath();
    ctx.moveTo(hx, MAT_TOP_Y);
    ctx.lineTo(hx - 14, MAT_BOTTOM_Y);
    ctx.stroke();
  }
  // Horizontal rebar mat bars
  ctx.strokeStyle = 'rgba(72, 58, 44, 0.48)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(matX + 8, MAT_TOP_Y + 9);
  ctx.lineTo(matX + matW - 8, MAT_TOP_Y + 9);
  ctx.moveTo(matX + 8, MAT_BOTTOM_Y - 9);
  ctx.lineTo(matX + matW - 8, MAT_BOTTOM_Y - 9);
  ctx.stroke();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.strokeRect(matX, MAT_TOP_Y, matW, matH);

  // Podium Plaza Slab above Mat
  ctx.fillStyle = '#e5dcc9';
  ctx.fillRect(720, GROUND_Y, 760, MAT_TOP_Y - GROUND_Y);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(720, GROUND_Y, 760, MAT_TOP_Y - GROUND_Y);

  // Underground Condensate Collection Cistern & Irrigation Pump Vault (right of foundation)
  const cisX = 1480;
  const cisY = 982;
  const cisW = 196;
  const cisH = 78;
  drawCutawayChamber(ctx, cisX, cisY, cisW, cisH, '#d9d3c5', '#8b8375');

  // Water inside the condensate cistern
  const waterH = (cisH - 12) * s.cisternLevel;
  const waterY = cisY + cisH - 6 - waterH;
  const waterGrad = ctx.createLinearGradient(0, waterY, 0, cisY + cisH - 6);
  waterGrad.addColorStop(0, s.condensateActive ? '#63b4cc' : '#82aab5');
  waterGrad.addColorStop(1, s.condensateActive ? '#3a7f99' : '#587f8a');
  ctx.fillStyle = waterGrad;
  ctx.fillRect(cisX + 3, waterY, cisW - 6, waterH);

  // Gentle ripple on cistern surface
  ctx.strokeStyle = 'rgba(240, 252, 255, 0.72)';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  for (let wx = cisX + 5; wx <= cisX + cisW - 5; wx += 12) {
    const wy = waterY + Math.sin(elapsed * 3.5 + wx * 0.08) * 1.8;
    if (wx === cisX + 5) ctx.moveTo(wx, wy);
    else ctx.lineTo(wx, wy);
  }
  ctx.stroke();

  // Horizontal supply pipe from tower base to cistern, and from cistern up to palm oasis
  ctx.strokeStyle = s.condensateActive ? '#2d8db0' : '#5d8a96';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(CENTER_X + 60, 992);
  ctx.lineTo(cisX + 4, 992);
  ctx.moveTo(cisX + cisW - 4, 1012);
  ctx.lineTo(1750, 1012);
  ctx.lineTo(1750, GROUND_Y + 4);
  ctx.stroke();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(CENTER_X + 60, 989);
  ctx.lineTo(cisX + 4, 989);
  ctx.moveTo(CENTER_X + 60, 995);
  ctx.lineTo(cisX + 4, 995);
  ctx.stroke();

  // Animated droplets traveling through underground pipe to cistern and garden
  for (const d of s.droplets) {
    if (d.branch === 'cistern') {
      const dx = lerp(CENTER_X + 68, cisX - 4, d.phase);
      ctx.fillStyle = s.condensateActive ? '#b9f3ff' : '#d5eef5';
      ctx.beginPath();
      ctx.arc(dx, 992, s.condensateActive ? 3.2 : 2.1, 0, Math.PI * 2);
      ctx.fill();
    } else if (d.branch === 'garden') {
      const gx =
        d.phase < 0.65
          ? lerp(cisX + cisW + 2, 1750, d.phase / 0.65)
          : 1750;
      const gy =
        d.phase < 0.65
          ? 1012
          : lerp(1012, GROUND_Y + 4, (d.phase - 0.65) / 0.35);
      ctx.fillStyle = s.condensateActive ? '#b9f3ff' : '#d5eef5';
      ctx.beginPath();
      ctx.arc(gx, gy, s.condensateActive ? 3.1 : 2.0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Subterranean labels
  if (showLabels) {
    drawWorldLabel(ctx, '3.7M REINFORCED-CONCRETE MAT FOUNDATION', CENTER_X, MAT_TOP_Y + 19, 10.5);
    drawWorldLabel(ctx, '192 BORED FRICTION PILES · 50M DEEP', CENTER_X, PILE_BOTTOM_Y + 24, 11.5);
    drawWorldLabel(ctx, 'CONDENSATE CISTERN (15M GAL/YR)', cisX + cisW / 2, cisY + cisH + 18, 10);
    drawWorldLabel(ctx, 'CALCAREOUS SANDSTONE & SILTSTONE STRATA', 420, 1126, 10.5);
  }

  ctx.restore();
}

function drawGroundOasisAndFountain(
  ctx: CanvasRenderingContext2D,
  s: BurjState,
  elapsed: number,
  showLabels: boolean
) {
  ctx.save();

  // Ground promenade stone deck
  ctx.fillStyle = s.nightFactor > 0.5 ? '#6d6254' : '#e6dcc6';
  ctx.fillRect(0, GROUND_Y - 6, 2200, 14);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y - 6);
  ctx.lineTo(2200, GROUND_Y - 6);
  ctx.stroke();

  // Left: Dubai Fountain Lagoon Basin
  const lagX = 110;
  const lagW = 610;
  const lagY = GROUND_Y - 4;
  const lagH = 34;
  drawWaterBand(
    ctx,
    lagX,
    lagY,
    lagW,
    lagH,
    elapsed,
    s.nightFactor > 0.5 ? '#35546a' : '#8fb6be',
    s.nightFactor > 0.5 ? '#1c3042' : '#658f99'
  );
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.strokeRect(lagX, lagY, lagW, lagH);

  // Animated Dubai Fountain Choreographed Jets
  const jetBoost = 0.52 + s.nightFactor * 0.58;
  for (const jet of s.fountainJets) {
    const wave = 0.42 + 0.58 * Math.abs(Math.sin(elapsed * 1.9 + jet.phase));
    const h = jet.maxHeight * wave * jetBoost;

    // Night golden underwater spotlight glow
    if (s.nightFactor > 0.1) {
      const glow = ctx.createRadialGradient(jet.x, lagY, 2, jet.x, lagY - h * 0.35, h * 0.55);
      glow.addColorStop(0, `rgba(255, 226, 148, ${s.nightFactor * 0.45})`);
      glow.addColorStop(1, 'rgba(255, 226, 148, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(jet.x, lagY - h * 0.25, h * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Main water arc
    ctx.strokeStyle =
      s.nightFactor > 0.4
        ? `rgba(255, 245, 214, ${0.65 + wave * 0.3})`
        : `rgba(246, 252, 255, ${0.62 + wave * 0.3})`;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(jet.x, lagY);
    ctx.quadraticCurveTo(jet.x + jet.spread * 0.45, lagY - h, jet.x + jet.spread, lagY - h * 0.92);
    ctx.stroke();

    // Mist crest
    ctx.fillStyle =
      s.nightFactor > 0.4 ? 'rgba(255, 240, 200, 0.55)' : 'rgba(250, 253, 255, 0.58)';
    ctx.beginPath();
    ctx.arc(jet.x + jet.spread, lagY - h * 0.94, 3.2 + wave * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Right: Condensate-Irrigated Palm Oasis Garden
  ctx.fillStyle = s.nightFactor > 0.5 ? '#485b3f' : '#8ea36c';
  ctx.beginPath();
  ctx.roundRect(1485, GROUND_Y - 12, 560, 14, 6);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Date Palm Trees
  const palms: Array<[number, number]> = [
    [1528, 72],
    [1675, 86],
    [1768, 78],
    [1865, 90],
    [1962, 74],
  ];
  for (let i = 0; i < palms.length; i++) {
    const [px, ph] = palms[i];
    const sway = Math.sin(elapsed * (1.2 + s.windIntensity * 2.4) + i) * (2.5 + s.windIntensity * 6);
    const topX = px + sway;
    const topY = GROUND_Y - 10 - ph;

    // Trunk
    ctx.strokeStyle = '#75573c';
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(px, GROUND_Y - 10);
    ctx.quadraticCurveTo(px + sway * 0.35, GROUND_Y - 10 - ph * 0.55, topX, topY);
    ctx.stroke();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Palm fronds
    const frondColor = s.nightFactor > 0.5 ? '#3e5e3c' : '#65854c';
    for (let f = 0; f < 7; f++) {
      const ang = -Math.PI + (f / 6) * Math.PI * 1.25 - 0.12;
      const len = 24 + (f % 2) * 7;
      const ex = topX + Math.cos(ang) * len;
      const ey = topY + Math.sin(ang) * len + 8;
      ctx.strokeStyle = frondColor;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(topX, topY);
      ctx.quadraticCurveTo(topX + Math.cos(ang) * len * 0.55, topY + Math.sin(ang) * len * 0.45 - 6, ex, ey);
      ctx.stroke();
    }
  }

  // Condensate irrigation sprinkler mist arcs when recovery is active
  if (s.condensateActive) {
    const sprinklers = [1558, 1718, 1820, 1916];
    for (let i = 0; i < sprinklers.length; i++) {
      const sx = sprinklers[i];
      const pulse = 0.65 + 0.35 * Math.sin(elapsed * 4.5 + i * 1.3);
      ctx.strokeStyle = `rgba(116, 210, 238, ${0.55 * pulse})`;
      ctx.lineWidth = 1.6;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(sx, GROUND_Y - 10);
        ctx.quadraticCurveTo(sx + dir * 16, GROUND_Y - 34 * pulse, sx + dir * 32, GROUND_Y - 10);
        ctx.stroke();
      }
    }
  }

  if (showLabels) {
    drawWorldLabel(ctx, 'THE DUBAI FOUNTAIN LAGOON', lagX + lagW / 2, GROUND_Y + 50, 11);
    drawWorldLabel(ctx, 'CONDENSATE-IRRIGATED PALM OASIS', 1765, GROUND_Y + 46, 11);
  }

  ctx.restore();
}

function drawTowerExteriorAndCutaway(
  ctx: CanvasRenderingContext2D,
  s: BurjState,
  elapsed: number,
  showLabels: boolean
) {
  ctx.save();

  const nf = s.nightFactor;

  // 1. Podium flared wings at ground level
  ctx.fillStyle = nf > 0.5 ? '#5b6672' : '#d5d0c4';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(CENTER_X - 355, GROUND_Y);
  ctx.lineTo(CENTER_X - 294, 882);
  ctx.lineTo(CENTER_X + 288, 882);
  ctx.lineTo(CENTER_X + 355, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 2. Stepped Spiraled Setback Tiers (drawn bottom to top)
  for (let idx = TIERS.length - 1; idx >= 0; idx--) {
    const tier = TIERS[idx];
    const swayTop = getSwayOffsetAtY(tier.topY, s.spireSwayX);
    const swayBot = getSwayOffsetAtY(tier.bottomY, s.spireSwayX);
    const tlX = CENTER_X - tier.leftHalf + swayTop;
    const trX = CENTER_X + tier.rightHalf + swayTop;
    const blX = CENTER_X - tier.leftHalf + swayBot;
    const brX = CENTER_X + tier.rightHalf + swayBot;
    const h = tier.bottomY - tier.topY;

    // Outer reflective aluminum-and-glass curtain wall shell
    const glassGrad = ctx.createLinearGradient(tlX, 0, trX, 0);
    if (nf > 0.5) {
      glassGrad.addColorStop(0, '#3a4c5e');
      glassGrad.addColorStop(0.22, '#62798d');
      glassGrad.addColorStop(0.5, '#435568');
      glassGrad.addColorStop(0.78, '#738ca0');
      glassGrad.addColorStop(1, '#314252');
    } else {
      glassGrad.addColorStop(0, '#9db0b8');
      glassGrad.addColorStop(0.22, '#d8e2e4');
      glassGrad.addColorStop(0.5, '#b6c7ce');
      glassGrad.addColorStop(0.78, '#e3e8e6');
      glassGrad.addColorStop(1, '#8ca0a9');
    }

    ctx.fillStyle = glassGrad;
    ctx.beginPath();
    ctx.moveTo(tlX, tier.topY);
    ctx.lineTo(trX, tier.topY);
    ctx.lineTo(brX, tier.bottomY);
    ctx.lineTo(blX, tier.bottomY);
    ctx.closePath();
    ctx.fill();

    // Vertical stainless-steel tubular fins on outer glazing strips
    ctx.strokeStyle = nf > 0.5 ? 'rgba(205, 224, 240, 0.22)' : 'rgba(51, 40, 31, 0.16)';
    ctx.lineWidth = 0.9;
    const finSpacing = 12;
    for (let fx = tlX + 8; fx < trX - 6; fx += finSpacing) {
      ctx.beginPath();
      ctx.moveTo(fx, tier.topY + 2);
      ctx.lineTo(fx + (swayBot - swayTop), tier.bottomY - 2);
      ctx.stroke();
    }

    // Horizontal spandrel floor bands
    for (let fy = tier.topY + 14; fy < tier.bottomY - 4; fy += 14) {
      const fSway = getSwayOffsetAtY(fy, s.spireSwayX);
      ctx.beginPath();
      ctx.moveTo(CENTER_X - tier.leftHalf + fSway, fy);
      ctx.lineTo(CENTER_X + tier.rightHalf + fSway, fy);
      ctx.stroke();
    }

    // Cutaway interior cavity (recessed warm architectural parchment interior)
    const cutInsetL = Math.min(34, tier.leftHalf * 0.28);
    const cutInsetR = Math.min(34, tier.rightHalf * 0.28);
    const cutX = tlX + cutInsetL;
    const cutW = trX - tlX - cutInsetL - cutInsetR;

    if (cutW > 26) {
      const wallCol = tier.isMechanical
        ? '#d9d1c2'
        : tier.isObsDeck
          ? '#efe6d2'
          : tier.isSkyLobby
            ? '#ede2cc'
            : '#e8dec9';
      drawCutawayChamber(ctx, cutX, tier.topY + 5, cutW, h - 10, wallCol, '#9b866c');

      // Night interior golden warm illumination
      if (nf > 0.12) {
        ctx.fillStyle = `rgba(255, 214, 130, ${nf * (tier.isObsDeck || tier.isSkyLobby ? 0.34 : 0.18)})`;
        ctx.fillRect(cutX + 1, tier.topY + 6, cutW - 2, h - 12);
      }

      // Draw mechanical floor HVAC chillers, cooling coils & spinning fans
      if (tier.isMechanical && cutW > 56) {
        const fanY = tier.topY + h * 0.52;
        const leftFanX = cutX + 26;
        const rightFanX = cutX + cutW - 26;
        const fanR = Math.min(13, h * 0.26);

        if (leftFanX < CENTER_X - 62 + swayTop) {
          drawGear(ctx, leftFanX, fanY, fanR, 8, s.fanAngle, '#7e8f96');
        }
        if (rightFanX > CENTER_X + 66 + swayTop) {
          drawGear(ctx, rightFanX, fanY, fanR, 8, -s.fanAngle * 1.1, '#7e8f96');
          // Pressurized water storage tank & cooling coil box
          const tankX = rightFanX - 42;
          if (tankX > CENTER_X + 62 + swayTop) {
            ctx.fillStyle = s.condensateActive ? '#7ab7c9' : '#96adb5';
            ctx.strokeStyle = INK;
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.roundRect(tankX, tier.topY + 12, 22, h - 24, 5);
            ctx.fill();
            ctx.stroke();
          }
        }
      }

      // Draw Sky-Lobby concourse arches & floor indicator panels
      if (tier.isSkyLobby) {
        const lobbyFloorY = tier.bottomY - 12;
        const archTopY = tier.bottomY - 46;
        ctx.strokeStyle = 'rgba(138, 108, 72, 0.55)';
        ctx.lineWidth = 1.4;
        for (let ax = cutX + 18; ax < cutX + cutW - 18; ax += 34) {
          if (Math.abs(ax - (CENTER_X + swayTop)) < 58) continue;
          ctx.beginPath();
          ctx.moveTo(ax, lobbyFloorY);
          ctx.lineTo(ax, archTopY + 10);
          ctx.arc(ax + 12, archTopY + 10, 12, Math.PI, 0);
          ctx.lineTo(ax + 24, lobbyFloorY);
          ctx.stroke();
        }
      }

      // Draw Level 124 Observation Deck panoramic windows & telescope
      if (tier.isObsDeck) {
        ctx.fillStyle = nf > 0.5 ? 'rgba(95, 138, 176, 0.35)' : 'rgba(195, 226, 236, 0.45)';
        ctx.fillRect(cutX + 4, tier.topY + 46, cutW - 8, 42);
        ctx.strokeStyle = INK_SOFT;
        ctx.lineWidth = 1;
        ctx.strokeRect(cutX + 4, tier.topY + 46, cutW - 8, 42);
      }
    }

    // Crisp ink outline for the tier silhouette + setback terrace cap
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(tlX, tier.topY);
    ctx.lineTo(trX, tier.topY);
    ctx.lineTo(brX, tier.bottomY);
    ctx.lineTo(blX, tier.bottomY);
    ctx.closePath();
    ctx.stroke();

    // Setback ledge highlight
    ctx.fillStyle = '#f2ead9';
    ctx.fillRect(tlX - 2, tier.topY - 3, trX - tlX + 4, 4);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(tlX - 2, tier.topY - 3, trX - tlX + 4, 4);

    // Night facade LED sparkle bands along each setback cornice
    if (nf > 0.08) {
      ctx.save();
      const ledCount = Math.max(6, Math.floor((trX - tlX) / 14));
      for (let li = 0; li <= ledCount; li++) {
        const lx = lerp(tlX + 4, trX - 4, li / ledCount);
        const shimmer = 0.45 + 0.55 * Math.sin(elapsed * 5.2 + idx * 1.3 + li * 0.7);
        ctx.fillStyle =
          li % 3 === 0
            ? `rgba(255, 232, 165, ${nf * shimmer})`
            : `rgba(218, 242, 255, ${nf * shimmer})`;
        ctx.beginPath();
        ctx.arc(lx, tier.topY + 2, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // 3. Central Y-Shaped Buttressed Concrete Core Spine (running from Mat y=968 up to Spire Base y=240)
  const coreTopSway = getSwayOffsetAtY(242, s.spireSwayX);
  const coreTopY = 242;
  const coreBotY = MAT_TOP_Y;

  // Left & right thick reinforced concrete shear walls of the hexagonal core
  for (const side of [-1, 1] as const) {
    const wallInner = side * 48;
    const wallOuter = side * 59;
    ctx.fillStyle = '#bfb7a8';
    ctx.beginPath();
    ctx.moveTo(CENTER_X + wallInner * 0.72 + coreTopSway, coreTopY);
    ctx.lineTo(CENTER_X + wallOuter * 0.72 + coreTopSway, coreTopY);
    ctx.lineTo(CENTER_X + wallOuter, coreBotY);
    ctx.lineTo(CENTER_X + wallInner, coreBotY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  // Central elevator core shaft backdrop
  ctx.fillStyle = nf > 0.5 ? '#2d333d' : '#514941';
  ctx.beginPath();
  ctx.moveTo(CENTER_X - 35 + coreTopSway, coreTopY);
  ctx.lineTo(CENTER_X + 35 + coreTopSway, coreTopY);
  ctx.lineTo(CENTER_X + 48, GROUND_Y - 2);
  ctx.lineTo(CENTER_X - 48, GROUND_Y - 2);
  ctx.closePath();
  ctx.fill();

  // 4. Double-Deck Express Elevators & Hoist Ropes
  for (const cab of s.elevators) {
    const swayMin = getSwayOffsetAtY(cab.minY, s.spireSwayX);
    const swayMax = getSwayOffsetAtY(cab.maxY, s.spireSwayX);
    const swayCab = getSwayOffsetAtY(cab.y, s.spireSwayX);

    // Guide rails & steel hoist cables
    ctx.strokeStyle = 'rgba(215, 206, 190, 0.32)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cab.shaftX + swayMin, cab.minY - 12);
    ctx.lineTo(cab.shaftX + swayMax, cab.maxY + 8);
    ctx.stroke();

    // Overhead traction sheave pulley
    ctx.fillStyle = '#c89b5c';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cab.shaftX + swayMin, cab.minY - 12, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cab geometry (Double-deck = two stacked illuminated compartments)
    const cx = cab.shaftX + swayCab;
    const cabW = 14;
    const deckH = 12;
    const totalH = cab.doubleDeck ? deckH * 2 + 2 : deckH + 2;
    const topY = cab.y - totalH / 2;

    // Rush-hour halo glow
    if (s.elevatorsRush) {
      ctx.fillStyle = 'rgba(242, 186, 86, 0.34)';
      ctx.beginPath();
      ctx.roundRect(cx - cabW / 2 - 3, topY - 3, cabW + 6, totalH + 6, 4);
      ctx.fill();
    }

    // Brass-and-glass cab shell
    ctx.fillStyle = '#d9b066';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(cx - cabW / 2, topY, cabW, totalH, 2.5);
    ctx.fill();
    ctx.stroke();

    // Upper compartment window
    ctx.fillStyle = s.elevatorsRush || nf > 0.3 ? '#fff3c4' : '#e6f0f2';
    ctx.fillRect(cx - cabW / 2 + 2.5, topY + 2.5, cabW - 5, deckH - 4);

    // Lower compartment window (for double-deck express cabs)
    if (cab.doubleDeck) {
      ctx.fillRect(cx - cabW / 2 + 2.5, topY + deckH + 3.5, cabW - 5, deckH - 4);
      // Deck divider bar
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(cx - cabW / 2, topY + deckH + 1);
      ctx.lineTo(cx + cabW / 2, topY + deckH + 1);
      ctx.stroke();
    }
  }

  // 5. HVAC Condensate Water-Recovery Vertical Riser Pipe (Right Core Service Chase)
  ctx.save();
  const pipeColor = s.condensateActive ? '#2d93b8' : '#6b94a0';
  ctx.strokeStyle = pipeColor;
  ctx.lineWidth = s.condensateActive ? 5.2 : 3.6;
  ctx.beginPath();
  ctx.moveTo(CENTER_X + 60 + getSwayOffsetAtY(428, s.spireSwayX), 428);
  ctx.lineTo(CENTER_X + 60 + getSwayOffsetAtY(600, s.spireSwayX), 600);
  ctx.lineTo(CENTER_X + 60 + getSwayOffsetAtY(790, s.spireSwayX), 790);
  ctx.lineTo(CENTER_X + 60, 992);
  ctx.stroke();

  // Branch taps from Mechanical Floors (L109, L73, L17) into the condensate riser
  const mechTapYs = [440, 604, 792];
  for (const ty of mechTapYs) {
    const tSway = getSwayOffsetAtY(ty, s.spireSwayX);
    ctx.strokeStyle = pipeColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(CENTER_X + 60 + tSway, ty);
    ctx.lineTo(CENTER_X + 94 + tSway, ty);
    ctx.stroke();
  }

  // Animated condensate droplets falling down the riser
  for (const d of s.droplets) {
    if (d.branch !== 'riser') continue;
    const dSway = getSwayOffsetAtY(d.y, s.spireSwayX);
    ctx.fillStyle = s.condensateActive ? '#c2f5ff' : '#dff2f7';
    ctx.beginPath();
    ctx.arc(CENTER_X + 60 + dSway, d.y, s.condensateActive ? 3.1 : 2.0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 6. BMU Facade Maintenance Davit Crane & Gondola (East Setback at Level 76)
  ctx.save();
  const davitY = 462;
  const davitSway = getSwayOffsetAtY(davitY, s.spireSwayX);
  const davitX = CENTER_X + 96 + davitSway;
  const gondolaSway = getSwayOffsetAtY(s.bmuY, s.spireSwayX);
  const gondolaX = CENTER_X + 148 + gondolaSway;

  // Crane arm extending from setback terrace
  ctx.strokeStyle = '#5c4e41';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(davitX - 8, davitY);
  ctx.lineTo(davitX, davitY - 20);
  ctx.lineTo(gondolaX, davitY - 22);
  ctx.stroke();

  // Twin steel suspension cables
  ctx.strokeStyle = INK_SOFT;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(gondolaX - 9, davitY - 22);
  ctx.lineTo(gondolaX - 9, s.bmuY - 4);
  ctx.moveTo(gondolaX + 9, davitY - 22);
  ctx.lineTo(gondolaX + 9, s.bmuY - 4);
  ctx.stroke();

  // Gondola basket
  ctx.fillStyle = '#d4a353';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.roundRect(gondolaX - 15, s.bmuY - 8, 30, 12, 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 7. 244m Telescopic Steel Spire (y = 42 .. 236)
  ctx.save();
  const spireBaseSway = getSwayOffsetAtY(SPIRE_BASE_Y, s.spireSwayX);
  const spireMidY = 128;
  const spireMidSway = getSwayOffsetAtY(spireMidY, s.spireSwayX);
  const spireTipSway = getSwayOffsetAtY(SPIRE_TIP_Y, s.spireSwayX);

  // Lower glazed & braced telescopic spire section (y = 128 .. 236)
  ctx.fillStyle = nf > 0.5 ? 'rgba(92, 118, 144, 0.55)' : 'rgba(202, 216, 222, 0.65)';
  ctx.beginPath();
  ctx.moveTo(CENTER_X - 10 + spireMidSway, spireMidY);
  ctx.lineTo(CENTER_X + 10 + spireMidSway, spireMidY);
  ctx.lineTo(CENTER_X + 34 + spireBaseSway, SPIRE_BASE_Y);
  ctx.lineTo(CENTER_X - 34 + spireBaseSway, SPIRE_BASE_Y);
  ctx.closePath();
  ctx.fill();

  // Internal cross-braced steel lattice inside telescopic spire
  ctx.strokeStyle = nf > 0.5 ? '#c6d6e6' : '#584c42';
  ctx.lineWidth = 1.4;
  const spireSegs = 6;
  for (let i = 0; i < spireSegs; i++) {
    const t0 = i / spireSegs;
    const t1 = (i + 1) / spireSegs;
    const y0 = lerp(spireMidY, SPIRE_BASE_Y, t0);
    const y1 = lerp(spireMidY, SPIRE_BASE_Y, t1);
    const sw0 = getSwayOffsetAtY(y0, s.spireSwayX);
    const sw1 = getSwayOffsetAtY(y1, s.spireSwayX);
    const hw0 = lerp(9, 30, t0);
    const hw1 = lerp(9, 30, t1);

    ctx.beginPath();
    ctx.moveTo(CENTER_X - hw0 + sw0, y0);
    ctx.lineTo(CENTER_X + hw1 + sw1, y1);
    ctx.moveTo(CENTER_X + hw0 + sw0, y0);
    ctx.lineTo(CENTER_X - hw1 + sw1, y1);
    ctx.moveTo(CENTER_X - hw0 + sw0, y0);
    ctx.lineTo(CENTER_X + hw0 + sw0, y0);
    ctx.stroke();
  }

  // Outer silhouette ink lines of lower spire
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(CENTER_X - 10 + spireMidSway, spireMidY);
  ctx.lineTo(CENTER_X - 34 + spireBaseSway, SPIRE_BASE_Y);
  ctx.moveTo(CENTER_X + 10 + spireMidSway, spireMidY);
  ctx.lineTo(CENTER_X + 34 + spireBaseSway, SPIRE_BASE_Y);
  ctx.stroke();

  // Upper needle mast (y = 42 .. 128)
  ctx.strokeStyle = nf > 0.5 ? '#dde8f2' : '#4a433d';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(CENTER_X + spireTipSway, SPIRE_TIP_Y);
  ctx.lineTo(CENTER_X + spireMidSway, spireMidY);
  ctx.stroke();

  // Horizontal steel lattice collar at Spire Base
  drawLatticeGirder(ctx, CENTER_X - 36 + spireBaseSway, SPIRE_BASE_Y - 10, 72, 10, 4, '#5a4e43');

  // Red & white aviation warning strobe at 828m pinnacle
  const strobe = 0.4 + 0.6 * Math.abs(Math.sin(elapsed * 3.6));
  if (nf > 0.1 || strobe > 0.72) {
    const beaconGlow = ctx.createRadialGradient(
      CENTER_X + spireTipSway,
      SPIRE_TIP_Y,
      1,
      CENTER_X + spireTipSway,
      SPIRE_TIP_Y,
      18 + nf * 18
    );
    beaconGlow.addColorStop(0, `rgba(255, 110, 92, ${0.85 * strobe})`);
    beaconGlow.addColorStop(0.45, `rgba(255, 224, 155, ${0.42 * strobe})`);
    beaconGlow.addColorStop(1, 'rgba(255, 110, 92, 0)');
    ctx.fillStyle = beaconGlow;
    ctx.beginPath();
    ctx.arc(CENTER_X + spireTipSway, SPIRE_TIP_Y, 18 + nf * 18, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#e04f3e';
  ctx.beginPath();
  ctx.arc(CENTER_X + spireTipSway, SPIRE_TIP_Y, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 8. Elevation Labels along the right margin of the tower
  if (showLabels) {
    const textCol = nf > 0.5 ? 'rgba(242, 234, 217, 0.82)' : 'rgba(51, 40, 31, 0.65)';
    ctx.save();
    ctx.font = '600 10.5px "Cormorant Garamond", Georgia, serif';
    ctx.fillStyle = textCol;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const elevationNotes: Array<[number, string]> = [
      [SPIRE_TIP_Y + 4, '828M · PINNACLE'],
      [252, '584M · SPIRE BASE (L160)'],
      [360, '452M · AT THE TOP (L124)'],
      [524, '290M · SKY-LOBBY 2 (L76)'],
      [700, '160M · SKY-LOBBY 1 (L43)'],
    ];
    for (const [ey, txt] of elevationNotes) {
      const b = getTowerBoundsAtY(ey);
      const sw = getSwayOffsetAtY(ey, s.spireSwayX);
      const lx = b.right + sw + 22;
      ctx.strokeStyle = nf > 0.5 ? 'rgba(242, 234, 217, 0.3)' : INK_FAINT;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(b.right + sw + 4, ey);
      ctx.lineTo(lx - 4, ey);
      ctx.stroke();
      ctx.fillText(txt, lx, ey);
    }
    ctx.restore();
  }

  ctx.restore();
}

function drawAerodynamicWindStreamlines(
  ctx: CanvasRenderingContext2D,
  s: BurjState,
  elapsed: number
) {
  ctx.save();
  const alphaBase = s.windActive ? 0.72 : 0.24;
  const strokeCol =
    s.nightFactor > 0.5
      ? `rgba(176, 220, 240, ${alphaBase})`
      : `rgba(82, 126, 145, ${alphaBase})`;

  for (const ws of s.windStreams) {
    const startX = ((ws.phase - 380) % 2400) - 220;
    const endX = startX + ws.length;
    const bounds = getTowerBoundsAtY(ws.baseY);

    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = s.windActive ? 2.1 : 1.25;
    ctx.beginPath();

    const steps = 28;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = lerp(startX, endX, t);
      let y = ws.baseY + Math.sin(x * 0.012 - elapsed * 2.2 + ws.tierIndex) * ws.amp * 0.45;

      // Deflect upward & swirl gently as streamline passes the stepped setback profile
      const distToTower = x - CENTER_X;
      const halfW = (bounds.right - bounds.left) * 0.5 + 34;
      if (Math.abs(distToTower) < halfW * 1.45) {
        const proximity = 1 - Math.abs(distToTower) / (halfW * 1.45);
        y -= proximity * (16 + s.windIntensity * 18);
      }
      // Broken small wake eddies downstream (showing vortex-shedding confusion!)
      if (distToTower > halfW * 0.6 && distToTower < halfW * 2.6) {
        const wakeT = (distToTower - halfW * 0.6) / (halfW * 2.0);
        const eddy =
          Math.sin(wakeT * Math.PI * 3.5 - elapsed * 5.2 + ws.tierIndex) *
          (1 - wakeT) *
          (8 + s.windIntensity * 11);
        y += eddy;
      }

      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Small directional wind arrowhead at the leading tip when Desert Gale is active
    if (s.windActive) {
      const tipX = endX;
      const tipY = ws.baseY + Math.sin(tipX * 0.012 - elapsed * 2.2 + ws.tierIndex) * ws.amp * 0.45;
      ctx.beginPath();
      ctx.moveTo(tipX - 8, tipY - 4);
      ctx.lineTo(tipX, tipY);
      ctx.lineTo(tipX - 8, tipY + 4);
      ctx.stroke();
    }
  }

  // Vortex-breaking spiral curls right behind the setbacks during wind test
  if (s.windActive) {
    const eddyPoints: Array<[number, number]> = [
      [CENTER_X + 106, 332],
      [CENTER_X + 148, 466],
      [CENTER_X + 196, 594],
      [CENTER_X + 242, 720],
    ];
    ctx.strokeStyle =
      s.nightFactor > 0.5 ? 'rgba(186, 232, 250, 0.55)' : 'rgba(72, 122, 144, 0.52)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < eddyPoints.length; i++) {
      const [ex, ey] = eddyPoints[i];
      const rot = elapsed * 4.5 + i * 1.6;
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 2.6; a += 0.35) {
        const r = 3 + a * 2.4;
        const px = ex + Math.cos(a + rot) * r;
        const py = ey + Math.sin(a + rot) * r * 0.65;
        if (a === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  }

  ctx.restore();
}

function drawYCorePlanInset(
  ctx: CanvasRenderingContext2D,
  s: BurjState,
  elapsed: number,
  showLabels: boolean
) {
  ctx.save();

  const bx = 112;
  const by = 118;
  const bw = 278;
  const bh = 252;

  // Vintage parchment blueprint card
  ctx.fillStyle = s.nightFactor > 0.5 ? 'rgba(30, 40, 56, 0.88)' : 'rgba(248, 241, 226, 0.92)';
  ctx.strokeStyle = s.nightFactor > 0.5 ? '#c89b5c' : INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 6);
  ctx.fill();
  ctx.stroke();

  // Subtle double-border cartouche frame
  ctx.strokeStyle = s.nightFactor > 0.5 ? 'rgba(200, 155, 92, 0.35)' : INK_FAINT;
  ctx.lineWidth = 1;
  ctx.strokeRect(bx + 6, by + 6, bw - 12, bh - 12);

  const cx = bx + bw / 2;
  const cy = by + 132;

  // Draw the 3 wings at 120° angles (Hymenocallis Y-shaped Buttressed Core)
  const wingAngles = [-Math.PI / 2, -Math.PI / 2 + (Math.PI * 2) / 3, -Math.PI / 2 + (Math.PI * 4) / 3];
  for (let i = 0; i < 3; i++) {
    const ang = wingAngles[i];
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ang);

    // Wing concrete slab footprint
    ctx.fillStyle = s.nightFactor > 0.5 ? '#5b7285' : '#c9d4d6';
    ctx.strokeStyle = s.nightFactor > 0.5 ? '#e6dfd1' : INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-18, -14);
    ctx.lineTo(-14, -76);
    ctx.arc(0, -76, 14, Math.PI, 0);
    ctx.lineTo(18, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Thick central concrete buttress shear-wall spine inside each wing
    ctx.fillStyle = s.windActive ? '#c8833e' : '#8c7d6b';
    ctx.fillRect(-4.5, -68, 9, 54);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.strokeRect(-4.5, -68, 9, 54);

    // Animated structural load-transfer pulse along wing buttress during wind test
    if (s.windActive) {
      const pulseY = -66 + ((elapsed * 42 + i * 18) % 50);
      ctx.fillStyle = '#ffe5a3';
      ctx.beginPath();
      ctx.arc(0, pulseY, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  // Central Hexagonal Reinforced-Concrete Hub
  ctx.fillStyle = s.windActive ? '#d9984a' : '#a8967e';
  ctx.strokeStyle = s.nightFactor > 0.5 ? '#f2ead9' : INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let h = 0; h < 6; h++) {
    const ha = (h * Math.PI) / 3;
    const hx = cx + Math.cos(ha) * 20;
    const hy = cy + Math.sin(ha) * 20;
    if (h === 0) ctx.moveTo(hx, hy);
    else ctx.lineTo(hx, hy);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner elevator core ring
  ctx.fillStyle = s.nightFactor > 0.5 ? '#24314a' : '#f2ead9';
  ctx.beginPath();
  ctx.arc(cx, cy, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (showLabels) {
    ctx.fillStyle = s.nightFactor > 0.5 ? '#f2ead9' : INK;
    ctx.font = '600 11px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('SECTION PLAN · Y-SHAPED BUTTRESSED CORE', cx, by + 24);
    ctx.font = '500 9.5px "Inter", sans-serif';
    ctx.fillStyle = s.nightFactor > 0.5 ? 'rgba(242,234,217,0.72)' : INK_SOFT;
    ctx.fillText('120° Tri-Wing Shear Walls · Torsional Tripod', cx, by + bh - 18);
  }

  ctx.restore();
}

const BURJ_EMBLEM_SVG = `<svg viewBox="0 0 180 90" width="100%" height="90" style="display:block">
  <rect x="0" y="0" width="180" height="90" fill="#f3ead6"/>
  <circle cx="132" cy="30" r="18" fill="#e6c789" opacity="0.55"/>
  <path d="M0 78 Q45 68 90 76 T180 72 L180 90 L0 90 Z" fill="#dfd0b4"/>
  <line x1="90" y1="6" x2="90" y2="24" stroke="#33281f" stroke-width="1.6"/>
  <polygon points="87,24 93,24 96,40 84,40" fill="#7f98a3" stroke="#33281f" stroke-width="1.2"/>
  <polygon points="82,40 98,40 102,56 78,56" fill="#9bb1ba" stroke="#33281f" stroke-width="1.2"/>
  <polygon points="75,56 105,56 111,76 69,76" fill="#7f98a3" stroke="#33281f" stroke-width="1.2"/>
  <line x1="90" y1="24" x2="90" y2="76" stroke="#c89b5c" stroke-width="2.2"/>
  <path d="M36 76 Q48 56 60 76" fill="none" stroke="#7f98a3" stroke-width="1.3"/>
  <path d="M120 76 Q132 58 144 76" fill="none" stroke="#7f98a3" stroke-width="1.3"/>
  <line x1="14" y1="76" x2="166" y2="76" stroke="#33281f" stroke-width="1.4"/>
</svg>`;

export const burjKhalifaScene: SceneDefinition = {
  id: 'burj-khalifa',
  title: 'Burj Khalifa',
  shortTitle: 'BURJ KHALIFA',
  continent: 'asia',
  country: 'United Arab Emirates',
  categories: ['Supertall Engineering', 'Architecture'],
  sortOrder: 14,
  emblemSvg: BURJ_EMBLEM_SVG,
  era: '21st-Century Supertall · 2010',
  location: 'Downtown Dubai, UAE (828m)',
  tagline:
    'Y-shaped buttressed concrete core, spiraled wind-confusing setbacks, double-deck elevators, and condensate water recovery.',
  palette: ['#e6dfd1', '#7f98a3', '#c89b5c'],
  worldWidth: 2200,
  worldHeight: 1250,
  defaultFocus: { x: 1100, y: 640, zoom: 0.72 },
  callouts: CALLOUTS,
  actions: ACTIONS,
  createState: createInitialState,
  update: updateScene,
  triggerAction: triggerSceneAction,
  getPeople: (rawState) => (rawState as unknown as BurjState).people,
  draw: (ctx, rawState, elapsed, options) => {
    const s = rawState as unknown as BurjState;

    // 1. Desert sky, sun/moon, dunes & Downtown Dubai skyline
    drawDesertSkyAndHorizon(ctx, s, elapsed);

    // 2. Subterranean strata, 192 friction piles (50m deep), 3.7m mat & condensate cistern
    drawSubterraneanFoundation(ctx, s, elapsed, options.showLabels);

    // 3. Ground promenade, Dubai Fountain lagoon & condensate-irrigated palm oasis
    drawGroundOasisAndFountain(ctx, s, elapsed, options.showLabels);

    // 4. 828m Supertall Tower cutaway (setbacks, Y-core, elevators, HVAC, BMU, telescopic spire)
    drawTowerExteriorAndCutaway(ctx, s, elapsed, options.showLabels);

    // 5. Aerodynamic wind-vortex streamlines
    drawAerodynamicWindStreamlines(ctx, s, elapsed);

    // 6. Architectural Y-Shaped Buttressed Core Section Plan Inset
    drawYCorePlanInset(ctx, s, elapsed, options.showLabels);

    // 7. Animated named people
    for (const p of s.people) {
      drawPerson(
        ctx,
        p,
        options.followedPersonId === p.id,
        options.hoveredPersonId === p.id
      );
    }

    // 8. World title & Callout Badges (only when labels are shown)
    if (options.showLabels) {
      ctx.save();
      drawWorldLabel(ctx, 'BURJ KHALIFA · 828M SUPERTALL CUTAWAY', 1100, 1230, 13.5);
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

export default burjKhalifaScene;
