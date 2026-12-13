import {
  INK,
  drawCalloutBadge,
  drawCloud,
  drawCutawayChamber,
  drawFlag,
  drawLatticeGirder,
  drawPaperSky,
  drawPerson,
  drawWaterBand,
  drawWorldLabel,
} from '../engine/drawUtils';
import { soundEngine } from '../engine/sound';
import { Callout, Person, SceneDefinition } from '../engine/types';

interface PlumePuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
  source: 0 | 1;
}

interface MarineSnowParticle {
  x: number;
  y: number;
  r: number;
  speed: number;
  drift: number;
  phase: number;
}

interface SonarRing {
  originX: number;
  originY: number;
  radius: number;
  maxRadius: number;
  fromShip: boolean;
}

interface MarianaState {
  divingToFloor: boolean;
  diveProgress: number; // 0 = Midnight Zone (~3,500m), 1 = Hadal Trench floor (10,900m)
  lightsOn: boolean;
  ventSurge: boolean;
  ventIntensity: number; // 0..1 smoothed
  bioGlow: boolean;
  bioIntensity: number; // 0..1 smoothed
  propAngle: number;
  sonarTimer: number;
  shipSonarTimer: number;
  plumes: PlumePuff[];
  snow: MarineSnowParticle[];
  sonarRings: SonarRing[];
  people: Person[];
}

const SURFACE_Y = 148;
const SUNLIGHT_END = 285;
const TWILIGHT_END = 455;
const MIDNIGHT_END = 665;
const ABYSSAL_END = 835;
const SEAFLOOR_Y = 1052;

const SUB_SHALLOW_X = 760;
const SUB_SHALLOW_Y = 575;
const SUB_DEEP_X = 915;
const SUB_DEEP_Y = 910;

const VENT_MAIN_X = 1390;
const VENT_MAIN_BASE_Y = 1048;
const VENT_SEC_X = 1525;
const VENT_SEC_BASE_Y = 1054;

const CALLOUTS: Callout[] = [
  {
    id: 'mt-titanium-sphere',
    number: 1,
    title: 'Forged Titanium Personnel Sphere (1,086 atm)',
    subtitle: '90 mm-thick pressure hull resisting 110 MPa',
    category: 'Engineering',
    x: 915,
    y: 922,
    tourZoom: 1.75,
    description:
      'At Challenger Deep (-10,900 m), the weight of nearly eleven kilometers of seawater exerts 1,086 atmospheres of crushing pressure—equivalent to balancing fifty jumbo jets on a small car. The crew rides safely inside a precision-forged Grade-5 titanium sphere with a thick conical acrylic viewport.',
    funFact:
      'Under full hadal pressure, the 2-meter-wide titanium sphere actually compresses inward by roughly 2 to 3 millimeters—then springs back to its exact shape upon surfacing.',
    engineeringNote:
      'Machined from two forged Ti-6Al-4V hemispheres welded by electron beam to a wall thickness of 90 mm, the sphere maintains a sphericity tolerance within 0.5 mm to prevent catastrophic elastic buckling. Its conical frustum viewport is cast from 180 mm-thick PMMA acrylic seated in a greased bevel that seals tighter as external pressure increases.',
  },
  {
    id: 'mt-syntactic-foam',
    number: 2,
    title: 'Syntactic-Foam Microsphere Buoyancy',
    subtitle: 'Millions of hollow glass beads in epoxy resin',
    category: 'Machinery',
    x: 855,
    y: 832,
    tourZoom: 1.65,
    description:
      'Air tanks would instantly implode at hadal depths, and gasoline floats like Trieste’s were bulky and hazardous. Modern deep submersibles stay buoyant using solid blocks of syntactic foam—epoxy resin packed with microscopic hollow glass spheres that shrug off 1,100 atmospheres.',
    funFact:
      'Each cubic centimeter of deep-ocean syntactic foam contains tens of millions of hollow borosilicate glass bubbles thinner than a human hair.',
    engineeringNote:
      'Tri-modal mixtures of high-strength hollow glass microspheres (density ~0.38–0.46 g/cm³) suspended in a thermoset epoxy matrix achieve a net composite density of ~0.64 g/cm³ while surviving hydrostatic crush tests above 125 MPa, providing positive net buoyancy once steel drop-weights are released.',
  },
  {
    id: 'mt-black-smoker',
    number: 3,
    title: 'Hydrothermal "Black Smoker" Chimney (380°C)',
    subtitle: 'Superheated mineral plume meeting 2°C abyssal water',
    category: 'Structure',
    x: 1390,
    y: 895,
    tourZoom: 1.65,
    description:
      'Where seawater seeps through fractured volcanic crust and heats against deep magma, it dissolves iron, copper, zinc, and hydrogen sulfide before shooting back out of the seafloor at up to 380°C. The instant this scorching fluid hits near-freezing abyssal water, dark metallic sulfides precipitate into towering chimneys and billowing black clouds.',
    funFact:
      'Even at 380°C—nearly four times the surface boiling point of water—the crushing pressure of the deep ocean keeps the hydrothermal fluid from boiling into steam.',
    engineeringNote:
      'At pressures exceeding the critical point of seawater (~29.8 MPa, ~407°C), fluids enter a supercritical phase with low viscosity and heightened metal solubility. Rapid quenching against 2°C ambient bottom water precipitates anhydrite (CaSO₄) outer walls lined with chalcopyrite (CuFeS₂) and pyrrhotite (Fe₁₋ₓS) conduits.',
  },
  {
    id: 'mt-tube-worms',
    number: 4,
    title: 'Chemosynthetic Giant Tube Worm Colony',
    subtitle: 'Thriving on volcanic chemistry with zero sunlight',
    category: 'Daily Life',
    x: 1292,
    y: 1018,
    tourZoom: 1.8,
    description:
      'Clustered around the warm mineral apron of the chimney, giant tube worms (Riftia pachyptila) wave bright red gill plumes in the hydrothermal shimmer. They have no mouth, no stomach, and no eyes—instead, billions of symbiotic bacteria inside their bodies convert toxic hydrogen sulfide into food.',
    funFact:
      'The discovery of chemosynthetic vent ecosystems in 1977 shattered the rule that all complex life on Earth depends on sunlight—and sparked the search for similar life in the subsurface oceans of Europa and Enceladus.',
    engineeringNote:
      'Riftia hemoglobin binds both O₂ and H₂S simultaneously at separate molecular sites without sulfide poisoning, transporting both to the trophosome organ where chemoautotrophic sulfur-oxidizing bacteria fix carbon via the Calvin-Benson cycle.',
  },
  {
    id: 'mt-depth-zones',
    number: 5,
    title: 'Five Vertical Ocean Depth Zones',
    subtitle: 'From sunlit epipelagic waves to the hadal abyss',
    category: 'Structure',
    x: 245,
    y: 465,
    tourZoom: 1.35,
    description:
      'Descending from the Pacific surface to Challenger Deep crosses five distinct biological realms: the sunlit Epipelagic zone (0–200 m), dim Twilight zone (200–1,000 m), pitch-black Midnight zone (1,000–4,000 m) lit only by bioluminescence, freezing Abyssal plains (4,000–6,000 m), and the Hadal trench (6,000–10,900 m).',
    funFact:
      'If Mount Everest (8,849 m) were placed at the bottom of Challenger Deep, its summit would still sit more than two kilometers beneath the ocean surface.',
    engineeringNote:
      'Hydrostatic pressure rises by ~1 atm (0.101 MPa) for every 10 meters of saltwater depth (P = P₀ + ρgh), while downwelling solar irradiance attenuates exponentially by ~1.5 orders of magnitude every 100 meters, vanishing completely below 1,000 m.',
  },
  {
    id: 'mt-magma-engine',
    number: 6,
    title: 'Subduction Crust & Magma Heat Engine',
    subtitle: 'Pacific Plate diving beneath the Mariana Plate',
    category: 'Secret',
    x: 1390,
    y: 1175,
    tourZoom: 1.55,
    description:
      'The Mariana Trench is a colossal tectonic scar where the ancient, dense Pacific Plate bends and dives beneath the Mariana Plate. Deep beneath the fractured basalt seafloor, a molten magma chamber drives a giant subterranean convection loop—drawing cold seawater down through cracks and blasting mineral-rich fire back up.',
    funFact:
      'The Pacific oceanic crust subducting into the Mariana Trench is roughly 170 million years old—some of the oldest seafloor remaining on planet Earth.',
    engineeringNote:
      'Trench-axis bending induces normal faulting across the outer rise, opening permeable fracture networks down to 2–3 km depth. Buoyancy-driven hydrothermal circulation extracts up to 25% of Earth’s total oceanic crustal heat flux along active volcanic arcs and spreading centers.',
  },
];

function createMarineSnow(): MarineSnowParticle[] {
  const particles: MarineSnowParticle[] = [];
  for (let i = 0; i < 85; i++) {
    const s1 = Math.abs((Math.sin(i * 19.37 + 1.2) * 43758.5453) % 1);
    const s2 = Math.abs((Math.sin(i * 73.19 + 4.7) * 43758.5453) % 1);
    const s3 = Math.abs((Math.sin(i * 41.83 + 8.1) * 43758.5453) % 1);
    particles.push({
      x: 180 + s1 * 1840,
      y: TWILIGHT_END + s2 * (SEAFLOOR_Y - TWILIGHT_END - 40),
      r: 1.0 + s3 * 1.9,
      speed: 7 + s3 * 13,
      drift: 4 + s1 * 10,
      phase: s2 * Math.PI * 2,
    });
  }
  return particles;
}

function createInitialPlumes(): PlumePuff[] {
  const plumes: PlumePuff[] = [];
  for (let i = 0; i < 38; i++) {
    const source: 0 | 1 = i % 3 === 0 ? 1 : 0;
    const baseX = source === 0 ? VENT_MAIN_X : VENT_SEC_X;
    const baseY = source === 0 ? VENT_MAIN_BASE_Y - 146 : VENT_SEC_BASE_Y - 94;
    const age = (i / 38) * 3.4;
    plumes.push({
      x: baseX + Math.sin(i * 2.1) * (6 + age * 10),
      y: baseY - age * 55,
      vx: (Math.sin(i * 3.7) * 10) + 4,
      vy: -(42 + (i % 5) * 9),
      r: 11 + age * 14,
      life: age,
      maxLife: 3.4 + (i % 4) * 0.45,
      source,
    });
  }
  return plumes;
}

function createInitialPeople(): Person[] {
  return [
    {
      id: 'mt-pilot',
      name: 'Elena Vasquez',
      role: 'Submersible Chief Pilot',
      location: 'Titanium Personnel Sphere',
      thought: 'Holding 2 meters off the sulfide chimney—pressure steady at 1,086 atm.',
      x: SUB_DEEP_X + 18,
      y: SUB_DEEP_Y + 26,
      facing: 1,
      walkPhase: 0,
      coatColor: '#c96f32',
      hatStyle: 'cap',
      hatColor: '#1f2c38',
      scale: 0.92,
      isSeated: true,
      holdingProp: 'none',
    },
    {
      id: 'mt-oceanographer',
      name: 'Dr. Kenji Takahashi',
      role: 'Deep-Sea Oceanographer',
      location: 'Titanium Sphere Sonar Console',
      thought: '380°C fluid exiting the chimney throat—collecting sulfide vent samples!',
      x: SUB_DEEP_X - 18,
      y: SUB_DEEP_Y + 26,
      facing: 1,
      walkPhase: 0,
      coatColor: '#36586e',
      hatStyle: 'none',
      scale: 0.92,
      isSeated: true,
      holdingProp: 'scroll',
    },
    {
      id: 'mt-captain',
      name: 'Capt. Henrik Lindqvist',
      role: 'Research Ship Captain',
      location: 'R/V Challenger Bridge',
      thought: 'Dynamic positioning locked over Challenger Deep—light Pacific swell.',
      x: 1002,
      y: 100,
      facing: 1,
      walkPhase: 0,
      coatColor: '#253545',
      hatStyle: 'sailor',
      hatColor: '#f2ede1',
      scale: 0.85,
      isSeated: false,
      holdingProp: 'none',
    },
    {
      id: 'mt-biologist',
      name: 'Dr. Amara Okafor',
      role: 'Marine Biologist',
      location: 'Surface Wet-Lab Cutaway',
      thought: 'Riftia tube worms thrive purely on hydrogen sulfide—no sunlight required.',
      x: 1098,
      y: 124,
      facing: -1,
      walkPhase: 0,
      coatColor: '#e6dfd0',
      hatStyle: 'none',
      scale: 0.85,
      isSeated: false,
      holdingProp: 'scroll',
    },
    {
      id: 'mt-navigator',
      name: 'Soren Patel',
      role: 'ROV Acoustic Navigator',
      location: 'Multibeam Telemetry Lab',
      thought: 'Acoustic USBL transponder ping confirmed—tracking sub at -10,900 meters.',
      x: 1178,
      y: 124,
      facing: 1,
      walkPhase: 0,
      coatColor: '#48665c',
      hatStyle: 'cap',
      hatColor: '#2d3b38',
      scale: 0.85,
      isSeated: true,
      holdingProp: 'none',
    },
    {
      id: 'mt-crane-op',
      name: 'Mateo Silva',
      role: 'A-Frame Crane Operator',
      location: 'Aft Launch & Recovery Deck',
      thought: 'Hydraulic A-frame winches primed and ready for recovery when the sub surfaces.',
      x: 1296,
      y: 123,
      facing: -1,
      walkPhase: 0,
      coatColor: '#cc8a2e',
      hatStyle: 'helmet',
      hatColor: '#d4a23e',
      scale: 0.86,
      isSeated: false,
      holdingProp: 'wrench',
    },
  ];
}

function getSubPosition(diveProgress: number, elapsed: number) {
  const ease = diveProgress * diveProgress * (3 - 2 * diveProgress);
  const x = SUB_SHALLOW_X + (SUB_DEEP_X - SUB_SHALLOW_X) * ease + Math.sin(elapsed * 0.7) * 8;
  const y = SUB_SHALLOW_Y + (SUB_DEEP_Y - SUB_SHALLOW_Y) * ease + Math.cos(elapsed * 1.1) * 5;
  return { x, y };
}

function drawOceanDepthColumns(ctx: CanvasRenderingContext2D, elapsed: number) {
  ctx.save();

  // Main continuous ocean gradient from surface to hadal floor
  const grad = ctx.createLinearGradient(0, SURFACE_Y, 0, SEAFLOOR_Y + 40);
  grad.addColorStop(0.0, '#6a9aa8'); // Sunlight top
  grad.addColorStop(0.15, '#417187'); // Sunlight -> Twilight
  grad.addColorStop(0.34, '#254259'); // Twilight -> Midnight
  grad.addColorStop(0.57, '#162638'); // Midnight -> Abyssal
  grad.addColorStop(0.78, '#0f1a28'); // Abyssal -> Hadal
  grad.addColorStop(1.0, '#091019'); // Challenger Deep floor
  ctx.fillStyle = grad;
  ctx.fillRect(0, SURFACE_Y, 2200, SEAFLOOR_Y - SURFACE_Y + 40);

  // Volumetric sunlight rays piercing the epipelagic zone
  for (let i = 0; i < 9; i++) {
    const rx = 160 + i * 235 + Math.sin(elapsed * 0.4 + i) * 18;
    const rw = 42 + (i % 3) * 26;
    const rayGrad = ctx.createLinearGradient(rx, SURFACE_Y, rx + 70, TWILIGHT_END - 20);
    rayGrad.addColorStop(0, 'rgba(225, 242, 238, 0.16)');
    rayGrad.addColorStop(0.55, 'rgba(175, 215, 220, 0.06)');
    rayGrad.addColorStop(1, 'rgba(135, 169, 179, 0)');
    ctx.fillStyle = rayGrad;
    ctx.beginPath();
    ctx.moveTo(rx, SURFACE_Y);
    ctx.lineTo(rx + rw, SURFACE_Y);
    ctx.lineTo(rx + rw + 95, TWILIGHT_END - 20);
    ctx.lineTo(rx + 45, TWILIGHT_END - 20);
    ctx.closePath();
    ctx.fill();
  }

  // Subtle horizontal depth-zone boundary dashed lines
  const boundaries = [SUNLIGHT_END, TWILIGHT_END, MIDNIGHT_END, ABYSSAL_END];
  ctx.strokeStyle = 'rgba(218, 230, 234, 0.16)';
  ctx.lineWidth = 1;
  ctx.setLineDash([7, 7]);
  for (const by of boundaries) {
    ctx.beginPath();
    ctx.moveTo(115, by);
    ctx.lineTo(2085, by);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Vintage left-margin brass-and-ink depth gauge ruler
  ctx.fillStyle = 'rgba(14, 23, 35, 0.42)';
  ctx.fillRect(26, SURFACE_Y + 8, 82, SEAFLOOR_Y - SURFACE_Y - 16);
  ctx.strokeStyle = 'rgba(216, 194, 148, 0.42)';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(26, SURFACE_Y + 8, 82, SEAFLOOR_Y - SURFACE_Y - 16);

  const ticks: Array<{ y: number; label: string }> = [
    { y: SURFACE_Y + 14, label: '0 m' },
    { y: SUNLIGHT_END, label: '200 m' },
    { y: TWILIGHT_END, label: '1,000 m' },
    { y: MIDNIGHT_END, label: '4,000 m' },
    { y: ABYSSAL_END, label: '6,000 m' },
    { y: SEAFLOOR_Y - 8, label: '10,900 m' },
  ];
  ctx.font = '600 10.5px "Inter", sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (const t of ticks) {
    ctx.strokeStyle = 'rgba(235, 222, 195, 0.65)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(92, t.y);
    ctx.lineTo(108, t.y);
    ctx.stroke();
    ctx.fillStyle = 'rgba(242, 234, 217, 0.85)';
    ctx.fillText(t.label, 88, t.y);
  }

  ctx.restore();
}

function drawResearchShip(ctx: CanvasRenderingContext2D, elapsed: number) {
  const bobY = Math.sin(elapsed * 1.45) * 3.2;
  const pitch = Math.cos(elapsed * 1.1) * 0.011;

  ctx.save();
  ctx.translate(1100, SURFACE_Y + 2 + bobY);
  ctx.rotate(pitch);

  // Submerged lower hull (oxide red anti-fouling paint)
  ctx.fillStyle = '#8e3b32';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-245, 0);
  ctx.lineTo(-222, 22);
  ctx.lineTo(222, 22);
  ctx.lineTo(240, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Hull-mounted multibeam sonar dome beneath keel
  ctx.fillStyle = '#47555e';
  ctx.beginPath();
  ctx.roundRect(-24, 20, 48, 10, 4);
  ctx.fill();
  ctx.stroke();

  // Upper steel hull (oceanographic slate-blue)
  ctx.fillStyle = '#3c5466';
  ctx.beginPath();
  ctx.moveTo(-262, -26);
  ctx.lineTo(-245, 0);
  ctx.lineTo(240, 0);
  ctx.lineTo(248, -22);
  ctx.lineTo(118, -22);
  ctx.lineTo(108, -32);
  ctx.lineTo(-262, -32);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cream sheer stripe & portholes
  ctx.strokeStyle = '#efe6d5';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-255, -16);
  ctx.lineTo(242, -16);
  ctx.stroke();

  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = '#d9e4e8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(-195 + i * 32, -8, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Forward Bridge Superstructure
  ctx.fillStyle = '#ebe4d4';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-148, -32);
  ctx.lineTo(-140, -68);
  ctx.lineTo(-42, -68);
  ctx.lineTo(-34, -32);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bridge glass windows
  ctx.fillStyle = '#6c91a1';
  ctx.fillRect(-134, -62, 86, 15);
  ctx.strokeRect(-134, -62, 86, 15);

  // Mast, Radar & Flag
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-92, -68);
  ctx.lineTo(-92, -108);
  ctx.moveTo(-110, -86);
  ctx.lineTo(-74, -86);
  ctx.stroke();

  // Spinning radar bar
  const radarW = 14 * Math.abs(Math.cos(elapsed * 2.4));
  ctx.strokeStyle = '#c94c38';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-92 - radarW, -104);
  ctx.lineTo(-92 + radarW, -104);
  ctx.stroke();

  // Exhaust stack
  ctx.fillStyle = '#c86c36';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.fillRect(-58, -86, 16, 20);
  ctx.strokeRect(-58, -86, 16, 20);
  ctx.fillStyle = '#2c2520';
  ctx.fillRect(-58, -86, 16, 5);

  drawFlag(ctx, -142, -102, 24, 13, elapsed, 'ensign');

  // Deck Cutaway Wet-Lab & Acoustic Telemetry Room
  drawCutawayChamber(ctx, -32, -56, 146, 34, '#e9e1cf', '#8c765c');
  // Lab monitor screens
  ctx.fillStyle = '#1b3530';
  ctx.fillRect(58, -48, 22, 14);
  ctx.strokeStyle = '#5ee0a0';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(60, -41);
  ctx.lineTo(66, -44);
  ctx.lineTo(72, -38);
  ctx.lineTo(78, -42);
  ctx.stroke();

  // Microscope & specimen jars in wet lab
  ctx.fillStyle = '#a8d1c8';
  ctx.fillRect(-20, -37, 26, 7);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1;
  ctx.strokeRect(-20, -37, 26, 7);

  // Aft Hydraulic A-Frame Launch Crane
  ctx.save();
  ctx.translate(162, -22);
  drawLatticeGirder(ctx, 0, -56, 62, 12, 4, '#59483a');
  ctx.strokeStyle = '#c78c32';
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(4, 0);
  ctx.lineTo(48, -56);
  ctx.moveTo(68, 0);
  ctx.lineTo(48, -56);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(4, 0);
  ctx.lineTo(48, -56);
  ctx.moveTo(68, 0);
  ctx.lineTo(48, -56);
  ctx.stroke();

  // Recovery winch cable hanging slightly
  ctx.strokeStyle = '#2d2620';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(48, -54);
  ctx.lineTo(48, -14);
  ctx.stroke();
  ctx.fillStyle = '#d4a23e';
  ctx.beginPath();
  ctx.arc(48, -12, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

function drawMarineLife(ctx: CanvasRenderingContext2D, elapsed: number, bioIntensity: number) {
  ctx.save();

  // --- SUNLIGHT ZONE (0-200m): Tuna school & Sea Turtle ---
  // Schooling yellowfin tuna
  ctx.fillStyle = 'rgba(26, 56, 74, 0.55)';
  for (let i = 0; i < 7; i++) {
    const tx = ((elapsed * 32 + i * 95 + 180) % 1920) + 140;
    const ty = 205 + Math.sin(elapsed * 2 + i * 1.4) * 14 + (i % 3) * 18;
    ctx.save();
    ctx.translate(tx, ty);
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 4.5, 0, 0, Math.PI * 2);
    ctx.moveTo(-12, 0);
    ctx.lineTo(-20, -6);
    ctx.lineTo(-18, 0);
    ctx.lineTo(-20, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Gliding sea turtle (right side)
  const turtleX = 1640 - ((elapsed * 18) % 520);
  const turtleY = 232 + Math.sin(elapsed * 1.5) * 9;
  const flap = Math.sin(elapsed * 3.2) * 8;
  ctx.save();
  ctx.translate(turtleX, turtleY);
  ctx.fillStyle = 'rgba(24, 52, 66, 0.62)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 10, 0.08, 0, Math.PI * 2);
  ctx.fill();
  // Head
  ctx.beginPath();
  ctx.ellipse(-25, -1, 7, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Flippers
  ctx.beginPath();
  ctx.moveTo(-8, 4);
  ctx.quadraticCurveTo(-2, 16 + flap, 10, 12 + flap * 0.6);
  ctx.lineTo(4, 2);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-6, -4);
  ctx.quadraticCurveTo(0, -16 - flap * 0.7, 10, -10 - flap * 0.4);
  ctx.lineTo(4, -2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // --- TWILIGHT ZONE (200-1,000m): Diving Sperm Whale & Giant Squid ---
  // Sperm whale silhouette (left side)
  const whaleX = 430 + Math.sin(elapsed * 0.25) * 75;
  const whaleY = 365 + Math.cos(elapsed * 0.4) * 14;
  ctx.save();
  ctx.translate(whaleX, whaleY);
  ctx.rotate(0.14);
  ctx.fillStyle = 'rgba(14, 28, 44, 0.72)';
  ctx.beginPath();
  ctx.moveTo(85, -12); // blunt square head
  ctx.lineTo(82, 14);
  ctx.lineTo(42, 16);
  ctx.quadraticCurveTo(-10, 18, -75, 4);
  ctx.lineTo(-108, -14); // fluke top
  ctx.lineTo(-96, 0);
  ctx.lineTo(-112, 16); // fluke bottom
  ctx.lineTo(-75, -2);
  ctx.quadraticCurveTo(-10, -24, 55, -22);
  ctx.quadraticCurveTo(82, -22, 85, -12);
  ctx.closePath();
  ctx.fill();
  // Subtle eye glint
  ctx.fillStyle = 'rgba(205, 224, 232, 0.35)';
  ctx.beginPath();
  ctx.arc(54, 5, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Giant squid silhouette (right side)
  const squidX = 1690 + Math.cos(elapsed * 0.35) * 45;
  const squidY = 372 + Math.sin(elapsed * 0.55) * 14;
  ctx.save();
  ctx.translate(squidX, squidY);
  ctx.fillStyle = 'rgba(18, 30, 48, 0.68)';
  ctx.strokeStyle = 'rgba(18, 30, 48, 0.68)';
  // Mantle
  ctx.beginPath();
  ctx.moveTo(58, 0);
  ctx.quadraticCurveTo(22, -16, -24, -10);
  ctx.lineTo(-24, 10);
  ctx.quadraticCurveTo(22, 16, 58, 0);
  ctx.closePath();
  ctx.fill();
  // Tail fins
  ctx.beginPath();
  ctx.moveTo(54, 0);
  ctx.lineTo(74, -14);
  ctx.lineTo(66, 0);
  ctx.lineTo(74, 14);
  ctx.closePath();
  ctx.fill();
  // Undulating tentacles
  ctx.lineWidth = 2.4;
  for (let t = -3; t <= 3; t++) {
    const len = t === 0 || Math.abs(t) === 1 ? 82 : 54;
    const wave = Math.sin(elapsed * 2.6 + t * 0.9) * 10;
    ctx.beginPath();
    ctx.moveTo(-22, t * 2.8);
    ctx.quadraticCurveTo(-22 - len * 0.5, t * 4.5 + wave, -22 - len, t * 5 - wave * 0.6);
    ctx.stroke();
  }
  ctx.restore();

  // --- MIDNIGHT & ABYSSAL ZONES (1,000-6,000m): Bioluminescent Jellyfish & Anglerfish ---
  const glowAlpha = 0.28 + bioIntensity * 0.72;

  // Bioluminescent Jellyfish cluster
  const jellies = [
    { x: 460, y: 545, r: 19, color: '#58f0e8', phase: 0.2 },
    { x: 1475, y: 565, r: 23, color: '#9c7bff', phase: 1.7 },
    { x: 1735, y: 695, r: 17, color: '#50d8ff', phase: 3.1 },
    { x: 385, y: 745, r: 16, color: '#ff6ec7', phase: 4.4 },
    { x: 1180, y: 630, r: 15, color: '#63ffd1', phase: 2.4 },
  ];

  for (const j of jellies) {
    const pulse = Math.sin(elapsed * 2.2 + j.phase);
    const jx = j.x + Math.sin(elapsed * 0.5 + j.phase) * 14;
    const jy = j.y + Math.cos(elapsed * 1.1 + j.phase) * 12;
    const bellW = j.r * (1 + pulse * 0.14);
    const bellH = j.r * (0.78 - pulse * 0.1);

    ctx.save();
    ctx.translate(jx, jy);

    // Outer bioluminescent halo
    const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, j.r * (2.4 + bioIntensity * 1.6));
    halo.addColorStop(0, `rgba(110, 245, 240, ${0.36 * glowAlpha})`);
    halo.addColorStop(0.5, `rgba(120, 145, 255, ${0.14 * glowAlpha})`);
    halo.addColorStop(1, 'rgba(20, 40, 80, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, j.r * (2.4 + bioIntensity * 1.6), 0, Math.PI * 2);
    ctx.fill();

    // Translucent bell
    ctx.fillStyle = j.color;
    ctx.globalAlpha = 0.25 + bioIntensity * 0.45;
    ctx.beginPath();
    ctx.ellipse(0, 0, bellW, bellH, 0, Math.PI, 0);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = j.color;
    ctx.globalAlpha = 0.55 + bioIntensity * 0.45;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Glowing trailing tentacles
    ctx.lineWidth = 1.1;
    for (let t = -2; t <= 2; t++) {
      const sway = Math.sin(elapsed * 2.8 + j.phase + t) * 7;
      ctx.beginPath();
      ctx.moveTo(t * (bellW * 0.32), 0);
      ctx.quadraticCurveTo(t * (bellW * 0.35) + sway, j.r * 1.1, t * (bellW * 0.28) - sway * 0.7, j.r * 2.2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Deep-Sea Anglerfish with glowing esca lure (right midnight/abyssal zone)
  const angX = 1610 + Math.sin(elapsed * 0.45) * 28;
  const angY = 615 + Math.cos(elapsed * 0.7) * 10;
  ctx.save();
  ctx.translate(angX, angY);
  // Body silhouette
  ctx.fillStyle = '#0e1722';
  ctx.strokeStyle = 'rgba(130, 170, 195, 0.28)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.ellipse(0, 0, 24, 17, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Tail fin
  ctx.beginPath();
  ctx.moveTo(22, 0);
  ctx.lineTo(36, -11);
  ctx.lineTo(33, 0);
  ctx.lineTo(36, 11);
  ctx.closePath();
  ctx.fill();
  // Needle teeth
  ctx.strokeStyle = 'rgba(230, 236, 240, 0.65)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(-22 + i * 3.5, 4);
    ctx.lineTo(-21 + i * 3.5, 10);
    ctx.stroke();
  }
  // Illicium rod & glowing bioluminescent esca lure
  const lureX = -37 + Math.sin(elapsed * 2.8) * 3;
  const lureY = -12 + Math.cos(elapsed * 2.8) * 3;
  ctx.strokeStyle = 'rgba(165, 200, 215, 0.55)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-14, -14);
  ctx.quadraticCurveTo(-28, -32, lureX, lureY);
  ctx.stroke();

  const lureGlow = ctx.createRadialGradient(lureX, lureY, 1, lureX, lureY, 18 + bioIntensity * 22);
  lureGlow.addColorStop(0, `rgba(175, 255, 225, ${0.85 * glowAlpha})`);
  lureGlow.addColorStop(0.45, `rgba(80, 235, 210, ${0.32 * glowAlpha})`);
  lureGlow.addColorStop(1, 'rgba(30, 160, 180, 0)');
  ctx.fillStyle = lureGlow;
  ctx.beginPath();
  ctx.arc(lureX, lureY, 18 + bioIntensity * 22, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#d4fff0';
  ctx.beginPath();
  ctx.arc(lureX, lureY, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

function drawMarineSnow(
  ctx: CanvasRenderingContext2D,
  snow: MarineSnowParticle[],
  elapsed: number,
  bioIntensity: number
) {
  ctx.save();
  for (const p of snow) {
    const px = p.x + Math.sin(elapsed * 0.8 + p.phase) * p.drift;
    ctx.fillStyle =
      bioIntensity > 0.25
        ? `rgba(175, 245, 240, ${0.24 + bioIntensity * 0.42})`
        : 'rgba(225, 232, 236, 0.25)';
    ctx.beginPath();
    ctx.arc(px, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawTrenchAndMagmaCutaway(
  ctx: CanvasRenderingContext2D,
  elapsed: number,
  ventIntensity: number
) {
  ctx.save();

  // Steep subduction trench walls encroaching from left (Pacific Plate) and right (Mariana Plate)
  // Left trench wall
  const leftGrad = ctx.createLinearGradient(0, 620, 560, 1100);
  leftGrad.addColorStop(0, '#1e2730');
  leftGrad.addColorStop(0.55, '#2b2824');
  leftGrad.addColorStop(1, '#3b332b');
  ctx.fillStyle = leftGrad;
  ctx.beginPath();
  ctx.moveTo(0, 620);
  ctx.lineTo(135, 675);
  ctx.lineTo(240, 775);
  ctx.lineTo(350, 895);
  ctx.lineTo(485, 995);
  ctx.lineTo(665, SEAFLOOR_Y);
  ctx.lineTo(0, 1250);
  ctx.closePath();
  ctx.fill();

  // Right trench wall
  const rightGrad = ctx.createLinearGradient(2200, 610, 1650, 1100);
  rightGrad.addColorStop(0, '#1d2630');
  rightGrad.addColorStop(0.55, '#2c2723');
  rightGrad.addColorStop(1, '#3c342b');
  ctx.fillStyle = rightGrad;
  ctx.beginPath();
  ctx.moveTo(2200, 605);
  ctx.lineTo(2055, 668);
  ctx.lineTo(1930, 780);
  ctx.lineTo(1820, 912);
  ctx.lineTo(1705, 1005);
  ctx.lineTo(1575, SEAFLOOR_Y + 4);
  ctx.lineTo(2200, 1250);
  ctx.closePath();
  ctx.fill();

  // Oceanic Basalt Crust Cutaway Floor (y = 1045 to 1250)
  const crustGrad = ctx.createLinearGradient(0, SEAFLOOR_Y - 12, 0, 1250);
  crustGrad.addColorStop(0, '#2e2924');
  crustGrad.addColorStop(0.42, '#3a3129');
  crustGrad.addColorStop(0.75, '#472c21');
  crustGrad.addColorStop(1, '#5e2316');
  ctx.fillStyle = crustGrad;
  ctx.beginPath();
  ctx.moveTo(0, 1050);
  ctx.lineTo(665, SEAFLOOR_Y);
  ctx.lineTo(860, SEAFLOOR_Y + 12);
  ctx.lineTo(1060, SEAFLOOR_Y + 6);
  ctx.lineTo(1235, SEAFLOOR_Y - 2);
  ctx.lineTo(1390, SEAFLOOR_Y - 12);
  ctx.lineTo(1545, SEAFLOOR_Y - 4);
  ctx.lineTo(1705, 1005);
  ctx.lineTo(2200, 1050);
  ctx.lineTo(2200, 1250);
  ctx.lineTo(0, 1250);
  ctx.closePath();
  ctx.fill();

  // Vintage geological cross-hatching & strata lines on the crust
  ctx.strokeStyle = 'rgba(20, 15, 12, 0.45)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 24; i++) {
    const sx = 60 + i * 88;
    ctx.beginPath();
    ctx.moveTo(sx, SEAFLOOR_Y + 18);
    ctx.lineTo(sx - 28, SEAFLOOR_Y + 86);
    ctx.stroke();
  }

  // Subduction fault slip line on left side
  ctx.strokeStyle = 'rgba(210, 168, 118, 0.35)';
  ctx.lineWidth = 2;
  ctx.setLineDash([10, 6]);
  ctx.beginPath();
  ctx.moveTo(220, 915);
  ctx.quadraticCurveTo(460, 1075, 720, 1245);
  ctx.stroke();
  ctx.setLineDash([]);

  // Superheated Magma Chamber beneath the hydrothermal vents
  const magmaPulse = 0.85 + Math.sin(elapsed * (2.2 + ventIntensity * 2.8)) * 0.15;
  const magmaGlow = ctx.createRadialGradient(
    VENT_MAIN_X + 20,
    1215,
    30,
    VENT_MAIN_X + 20,
    1205,
    330 + ventIntensity * 70
  );
  magmaGlow.addColorStop(0, `rgba(255, 226, 120, ${0.95 * magmaPulse})`);
  magmaGlow.addColorStop(0.28, `rgba(245, 112, 36, ${0.88 * magmaPulse})`);
  magmaGlow.addColorStop(0.62, `rgba(182, 42, 22, ${0.72 * magmaPulse})`);
  magmaGlow.addColorStop(1, 'rgba(90, 24, 16, 0)');
  ctx.fillStyle = magmaGlow;
  ctx.beginPath();
  ctx.ellipse(VENT_MAIN_X + 20, 1222, 340, 115, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  // Solid molten dome silhouette with glowing convection swirls
  ctx.fillStyle = '#d94d1e';
  ctx.strokeStyle = '#ffbc5e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(1140, 1250);
  ctx.quadraticCurveTo(1235, 1148, 1395, 1138);
  ctx.quadraticCurveTo(1555, 1148, 1665, 1250);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner yellow-orange molten core
  ctx.fillStyle = `rgba(255, 188, 72, ${0.65 + ventIntensity * 0.3})`;
  ctx.beginPath();
  ctx.ellipse(1402, 1228, 165, 58, 0, Math.PI, 0);
  ctx.fill();

  // Cold seawater percolating down through fractured crust (blue dashed arrows)
  ctx.strokeStyle = 'rgba(108, 185, 225, 0.72)';
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 5]);
  ctx.lineDashOffset = -elapsed * 22;
  ctx.beginPath();
  ctx.moveTo(1125, SEAFLOOR_Y + 8);
  ctx.quadraticCurveTo(1145, 1125, 1245, 1158);
  ctx.moveTo(1685, SEAFLOOR_Y + 4);
  ctx.quadraticCurveTo(1665, 1122, 1568, 1158);
  ctx.stroke();
  ctx.setLineDash([]);

  // Rising superheated hydrothermal fluid conduits from magma to chimneys
  ctx.strokeStyle = `rgba(255, 138, 52, ${0.72 + ventIntensity * 0.28})`;
  ctx.lineWidth = 4.2 + ventIntensity * 2.2;
  ctx.beginPath();
  ctx.moveTo(VENT_MAIN_X, 1140);
  ctx.quadraticCurveTo(VENT_MAIN_X - 10, 1095, VENT_MAIN_X, VENT_MAIN_BASE_Y);
  ctx.moveTo(VENT_SEC_X - 24, 1148);
  ctx.quadraticCurveTo(VENT_SEC_X + 6, 1102, VENT_SEC_X, VENT_SEC_BASE_Y);
  ctx.stroke();

  // Bright yellow incandescent core inside main conduit
  ctx.strokeStyle = `rgba(255, 232, 145, ${0.58 + ventIntensity * 0.4})`;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(VENT_MAIN_X, 1140);
  ctx.quadraticCurveTo(VENT_MAIN_X - 10, 1095, VENT_MAIN_X, VENT_MAIN_BASE_Y);
  ctx.stroke();

  // Seafloor ink outline
  ctx.strokeStyle = '#151210';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, 620);
  ctx.lineTo(135, 675);
  ctx.lineTo(240, 775);
  ctx.lineTo(350, 895);
  ctx.lineTo(485, 995);
  ctx.lineTo(665, SEAFLOOR_Y);
  ctx.lineTo(860, SEAFLOOR_Y + 12);
  ctx.lineTo(1060, SEAFLOOR_Y + 6);
  ctx.lineTo(1235, SEAFLOOR_Y - 2);
  ctx.lineTo(1390, SEAFLOOR_Y - 12);
  ctx.lineTo(1545, SEAFLOOR_Y - 4);
  ctx.lineTo(1705, 1005);
  ctx.lineTo(1820, 912);
  ctx.lineTo(1930, 780);
  ctx.lineTo(2055, 668);
  ctx.lineTo(2200, 605);
  ctx.stroke();

  ctx.restore();
}

function drawHydrothermalVentsAndEcosystem(
  ctx: CanvasRenderingContext2D,
  s: MarianaState,
  elapsed: number
) {
  ctx.save();

  // Warm thermal glow halo around the chimneys
  const ventGlow = ctx.createRadialGradient(
    VENT_MAIN_X,
    VENT_MAIN_BASE_Y - 115,
    8,
    VENT_MAIN_X,
    VENT_MAIN_BASE_Y - 85,
    185 + s.ventIntensity * 75
  );
  ventGlow.addColorStop(0, `rgba(255, 128, 48, ${0.28 + s.ventIntensity * 0.28})`);
  ventGlow.addColorStop(0.55, `rgba(180, 62, 24, ${0.1 + s.ventIntensity * 0.12})`);
  ventGlow.addColorStop(1, 'rgba(20, 12, 10, 0)');
  ctx.fillStyle = ventGlow;
  ctx.beginPath();
  ctx.arc(VENT_MAIN_X, VENT_MAIN_BASE_Y - 95, 185 + s.ventIntensity * 75, 0, Math.PI * 2);
  ctx.fill();

  // Billowing 380°C black-smoker mineral plumes (drawn behind chimney lip)
  for (const p of s.plumes) {
    const t = p.life / p.maxLife;
    const alpha = Math.sin(Math.min(1, t) * Math.PI) * (0.55 + s.ventIntensity * 0.28);
    const puffGrad = ctx.createRadialGradient(p.x - p.r * 0.2, p.y - p.r * 0.2, 2, p.x, p.y, p.r);
    if (t < 0.14) {
      puffGrad.addColorStop(0, `rgba(255, 152, 62, ${alpha * (1 - t * 5)})`);
      puffGrad.addColorStop(0.5, `rgba(52, 42, 38, ${alpha})`);
      puffGrad.addColorStop(1, 'rgba(18, 18, 22, 0)');
    } else {
      puffGrad.addColorStop(0, `rgba(38, 36, 38, ${alpha})`);
      puffGrad.addColorStop(0.6, `rgba(24, 24, 28, ${alpha * 0.72})`);
      puffGrad.addColorStop(1, 'rgba(12, 14, 18, 0)');
    }
    ctx.fillStyle = puffGrad;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Helper for craggy sulfide chimney spire
  const drawChimney = (cx: number, baseY: number, h: number, baseW: number) => {
    const topW = baseW * 0.32;
    const grad = ctx.createLinearGradient(cx - baseW * 0.5, baseY - h, cx + baseW * 0.5, baseY);
    grad.addColorStop(0, '#4c433b');
    grad.addColorStop(0.5, '#332d28');
    grad.addColorStop(1, '#211d1a');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#120f0d';
    ctx.lineWidth = 1.8;

    ctx.beginPath();
    ctx.moveTo(cx - baseW * 0.52, baseY + 6);
    ctx.lineTo(cx - baseW * 0.42, baseY - h * 0.28);
    ctx.lineTo(cx - baseW * 0.34, baseY - h * 0.48);
    ctx.lineTo(cx - baseW * 0.24, baseY - h * 0.76);
    ctx.lineTo(cx - topW * 0.55, baseY - h);
    ctx.lineTo(cx + topW * 0.55, baseY - h);
    ctx.lineTo(cx + baseW * 0.26, baseY - h * 0.72);
    ctx.lineTo(cx + baseW * 0.38, baseY - h * 0.44);
    ctx.lineTo(cx + baseW * 0.45, baseY - h * 0.2);
    ctx.lineTo(cx + baseW * 0.55, baseY + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Metallic pyrite/chalcopyrite mineral glints
    ctx.fillStyle = 'rgba(208, 174, 96, 0.45)';
    for (let i = 0; i < 6; i++) {
      const gx = cx - baseW * 0.18 + (i % 3) * (baseW * 0.18);
      const gy = baseY - h * (0.2 + i * 0.11);
      ctx.fillRect(gx, gy, 3.5, 2.2);
    }

    // Incandescent 380°C chimney orifice throat
    ctx.fillStyle = `rgba(255, 146, 54, ${0.78 + s.ventIntensity * 0.22})`;
    ctx.beginPath();
    ctx.ellipse(cx, baseY - h, topW * 0.48, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
  };

  drawChimney(VENT_MAIN_X, VENT_MAIN_BASE_Y, 146, 84);
  drawChimney(VENT_SEC_X, VENT_SEC_BASE_Y, 94, 58);

  // Shimmering thermal convection wave lines rising beside the main chimney
  ctx.strokeStyle = `rgba(255, 198, 138, ${0.18 + s.ventIntensity * 0.22})`;
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 3; i++) {
    const sx = VENT_MAIN_X - 42 + i * 42;
    ctx.beginPath();
    for (let y = 0; y < 95; y += 12) {
      const wx = sx + Math.sin(elapsed * 4.5 + y * 0.08 + i) * 4.5;
      const wy = VENT_MAIN_BASE_Y - 24 - y;
      if (y === 0) ctx.moveTo(wx, wy);
      else ctx.lineTo(wx, wy);
    }
    ctx.stroke();
  }

  // Chemosynthetic Giant Tube Worm Colonies (Riftia pachyptila)
  const wormClusters = [
    { x: 1255, y: 1044, count: 6 },
    { x: 1320, y: 1040, count: 7 },
    { x: 1460, y: 1046, count: 5 },
    { x: 1582, y: 1048, count: 5 },
  ];

  for (const cluster of wormClusters) {
    for (let i = 0; i < cluster.count; i++) {
      const wx = cluster.x + (i - cluster.count * 0.5) * 9.5;
      const wy = cluster.y + (i % 2) * 4;
      const h = 24 + ((i * 11) % 22);
      const sway = Math.sin(elapsed * 1.9 + wx * 0.05 + i) * (3.5 + s.ventIntensity * 2.5);

      // Ivory chitinous tube
      ctx.strokeStyle = '#dfd6c2';
      ctx.lineWidth = 3.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.quadraticCurveTo(wx + sway * 0.5, wy - h * 0.5, wx + sway, wy - h);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(51, 40, 31, 0.5)';
      ctx.lineWidth = 0.9;
      ctx.stroke();

      // Vibrant crimson hemoglobin gill plume
      ctx.fillStyle = '#cc322b';
      ctx.beginPath();
      ctx.ellipse(wx + sway, wy - h - 4, 3.6, 6.2, sway * 0.04, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f06256';
      ctx.beginPath();
      ctx.arc(wx + sway, wy - h - 6, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // White Vent Crabs (Bythograea) scuttling near the warm base
  const crabs = [
    { baseX: 1218, y: 1047, phase: 0.4 },
    { baseX: 1435, y: 1050, phase: 2.3 },
    { baseX: 1555, y: 1052, phase: 4.1 },
  ];
  for (const c of crabs) {
    const cx = c.baseX + Math.sin(elapsed * 0.9 + c.phase) * 14;
    ctx.save();
    ctx.translate(cx, c.y);
    ctx.fillStyle = '#eae5d8';
    ctx.strokeStyle = '#2d2620';
    ctx.lineWidth = 1;
    // Legs
    for (let l = -1; l <= 1; l++) {
      ctx.beginPath();
      ctx.moveTo(l * 3, 0);
      ctx.lineTo(l * 7 - 5, 4);
      ctx.moveTo(l * 3, 0);
      ctx.lineTo(l * 7 + 5, 4);
      ctx.stroke();
    }
    // Carapace
    ctx.beginPath();
    ctx.ellipse(0, -1, 6.5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

function drawSonarRings(ctx: CanvasRenderingContext2D, rings: SonarRing[]) {
  ctx.save();
  for (const r of rings) {
    const progress = r.radius / r.maxRadius;
    const alpha = Math.max(0, (1 - progress) * (r.fromShip ? 0.34 : 0.62));
    ctx.strokeStyle = r.fromShip
      ? `rgba(145, 224, 212, ${alpha})`
      : `rgba(88, 245, 165, ${alpha})`;
    ctx.lineWidth = r.fromShip ? 1.6 : 2.1;
    ctx.beginPath();
    if (r.fromShip) {
      ctx.arc(r.originX, r.originY, r.radius, Math.PI * 0.25, Math.PI * 0.75);
    } else {
      ctx.arc(r.originX, r.originY, r.radius, -Math.PI * 0.28, Math.PI * 0.36);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawSubmersibleCutaway(
  ctx: CanvasRenderingContext2D,
  s: MarianaState,
  elapsed: number,
  subX: number,
  subY: number
) {
  ctx.save();
  ctx.translate(subX, subY);

  // Twin LED Floodlight Beam Cones (drawn behind/around nose when lightsOn)
  if (s.lightsOn) {
    const sweep = Math.sin(elapsed * 1.15) * 0.08;
    ctx.save();
    ctx.rotate(sweep);
    const beamGrad = ctx.createLinearGradient(96, -24, 525, 105);
    beamGrad.addColorStop(0, 'rgba(255, 250, 215, 0.44)');
    beamGrad.addColorStop(0.45, 'rgba(195, 240, 232, 0.18)');
    beamGrad.addColorStop(1, 'rgba(130, 200, 210, 0)');
    ctx.fillStyle = beamGrad;
    // Upper floodlight cone
    ctx.beginPath();
    ctx.moveTo(92, -32);
    ctx.lineTo(525, -95);
    ctx.lineTo(525, 125);
    ctx.closePath();
    ctx.fill();
    // Lower floodlight cone aimed toward seafloor & vent base
    ctx.beginPath();
    ctx.moveTo(88, 28);
    ctx.lineTo(500, 15);
    ctx.lineTo(480, 185);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Aft Stabilizer Tail Fin
  ctx.fillStyle = '#c99635';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-118, -16);
  ctx.lineTo(-158, -56);
  ctx.lineTo(-142, -56);
  ctx.lineTo(-132, 34);
  ctx.lineTo(-110, 22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Twin Electric Thruster Ducts (Aft & Dorsal) with spinning propellers
  const drawThruster = (tx: number, ty: number, scale: number) => {
    ctx.save();
    ctx.translate(tx, ty);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#47535c';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-18, -14, 34, 28, 4);
    ctx.fill();
    ctx.stroke();

    // Spinning propeller blades
    const bladeH = 11 * Math.cos(s.propAngle);
    ctx.strokeStyle = '#d9b56a';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-16, -bladeH);
    ctx.lineTo(-16, bladeH);
    ctx.stroke();

    // Faint wake streaks
    ctx.strokeStyle = 'rgba(190, 228, 236, 0.35)';
    ctx.lineWidth = 1.1;
    for (let i = -1; i <= 1; i++) {
      const len = 14 + ((elapsed * 38 + i * 7) % 16);
      ctx.beginPath();
      ctx.moveTo(-22, i * 6);
      ctx.lineTo(-22 - len, i * 6);
      ctx.stroke();
    }
    ctx.restore();
  };

  drawThruster(-134, 2, 1.0);
  drawThruster(-68, -76, 0.78);

  // Outer Hydrodynamic Fairing Hull (safety-yellow/ochre)
  const hullGrad = ctx.createLinearGradient(0, -78, 0, 74);
  hullGrad.addColorStop(0, '#e3b44c');
  hullGrad.addColorStop(0.55, '#c99432');
  hullGrad.addColorStop(1, '#8c6623');
  ctx.fillStyle = hullGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-124, -18);
  ctx.quadraticCurveTo(-112, -76, -34, -76);
  ctx.lineTo(54, -72);
  ctx.quadraticCurveTo(106, -66, 108, -14);
  ctx.quadraticCurveTo(106, 48, 56, 62);
  ctx.lineTo(-78, 62);
  ctx.quadraticCurveTo(-122, 54, -124, -18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Top Conning Tower / Access Hatch & Acoustic Transponder Mast
  ctx.fillStyle = '#d8a63d';
  ctx.beginPath();
  ctx.roundRect(-24, -100, 48, 28, 5);
  ctx.fill();
  ctx.stroke();
  // Acoustic beacon mast
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-4, -100);
  ctx.lineTo(-4, -124);
  ctx.stroke();
  ctx.fillStyle = s.lightsOn ? '#5ef2a8' : '#7b8c85';
  ctx.beginPath();
  ctx.arc(-4, -126, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // --- CUTAWAY 1: SYNTACTIC-FOAM MICROSPHERE BUOYANCY BLOCK (upper hull) ---
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-102, -64, 168, 48, 12);
  ctx.fillStyle = '#e7ddc6';
  ctx.fill();
  ctx.clip();

  // Millions of hollow glass microspheres texture
  ctx.strokeStyle = 'rgba(72, 92, 104, 0.45)';
  ctx.fillStyle = 'rgba(255, 252, 242, 0.72)';
  ctx.lineWidth = 0.7;
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 17; col++) {
      const mx = -96 + col * 10 + (row % 2) * 5;
      const my = -58 + row * 9.5;
      ctx.beginPath();
      ctx.arc(mx, my, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(-102, -64, 168, 48, 12);
  ctx.stroke();

  // High-pressure Lithium-Ion Battery Pod (aft lower bay)
  drawCutawayChamber(ctx, -104, 6, 46, 38, '#53616b', '#38424a');
  ctx.fillStyle = '#d49a45';
  for (let b = 0; b < 3; b++) {
    ctx.fillRect(-98 + b * 13, 14, 9, 22);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.strokeRect(-98 + b * 13, 14, 9, 22);
  }

  // --- CUTAWAY 2: FORGED TITANIUM PERSONNEL SPHERE (90mm thick walls!) ---
  const sphereX = 6;
  const sphereY = 10;
  const outerR = 54;
  const innerR = 43;

  // Outer forged titanium shell ring
  const tiGrad = ctx.createLinearGradient(sphereX - outerR, sphereY - outerR, sphereX + outerR, sphereY + outerR);
  tiGrad.addColorStop(0, '#b5c0c7');
  tiGrad.addColorStop(0.5, '#7e8b94');
  tiGrad.addColorStop(1, '#58646e');
  ctx.fillStyle = tiGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(sphereX, sphereY, outerR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Machined titanium flange bolts around the cutaway wall thickness
  ctx.fillStyle = '#3c454d';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(sphereX + Math.cos(a) * 48.5, sphereY + Math.sin(a) * 48.5, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Illuminated interior crew cabin
  const cabinGrad = ctx.createRadialGradient(sphereX + 8, sphereY - 6, 4, sphereX, sphereY, innerR);
  cabinGrad.addColorStop(0, '#f5ebd4');
  cabinGrad.addColorStop(0.75, '#d9cdb3');
  cabinGrad.addColorStop(1, '#9b8f7a');
  ctx.fillStyle = cabinGrad;
  ctx.beginPath();
  ctx.arc(sphereX, sphereY, innerR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Interior sonar & life-support console (right side of cabin)
  ctx.fillStyle = '#243640';
  ctx.fillRect(sphereX + 18, sphereY - 14, 18, 24);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.1;
  ctx.strokeRect(sphereX + 18, sphereY - 14, 18, 24);

  // Glowing green sonar screen & amber pressure readout
  ctx.fillStyle = '#4be39c';
  ctx.fillRect(sphereX + 21, sphereY - 10, 12, 8);
  ctx.fillStyle = '#f2b149';
  ctx.fillRect(sphereX + 21, sphereY + 1, 12, 5);

  // Conical Acrylic Viewport Cone (right side of sphere)
  ctx.fillStyle = 'rgba(155, 224, 232, 0.65)';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(sphereX + 41, sphereY - 12);
  ctx.lineTo(sphereX + 57, sphereY - 21);
  ctx.lineTo(sphereX + 57, sphereY + 21);
  ctx.lineTo(sphereX + 41, sphereY + 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Drop-Weight Steel Ballast Blocks bolted to lower keel
  ctx.fillStyle = '#3d4147';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.fillRect(-52, 62, 34, 15);
  ctx.strokeRect(-52, 62, 34, 15);
  ctx.fillRect(-10, 62, 34, 15);
  ctx.strokeRect(-10, 62, 34, 15);
  // Release solenoid pins
  ctx.fillStyle = '#d45c38';
  ctx.fillRect(-38, 59, 6, 5);
  ctx.fillRect(4, 59, 6, 5);

  // LED Floodlight Housings on Bow
  ctx.fillStyle = '#353e45';
  ctx.fillRect(82, -38, 16, 12);
  ctx.strokeRect(82, -38, 16, 12);
  ctx.fillRect(78, 22, 16, 12);
  ctx.strokeRect(78, 22, 16, 12);
  ctx.fillStyle = s.lightsOn ? '#fffbe0' : '#707b82';
  ctx.fillRect(96, -36, 4, 8);
  ctx.fillRect(92, 24, 4, 8);

  // Articulated Hydraulic Manipulator Arm reaching toward the vent
  const reach = Math.sin(elapsed * 1.4) * 0.14;
  ctx.save();
  ctx.translate(64, 48);
  ctx.strokeStyle = '#6f7c85';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  const elbowX = 48 + Math.cos(reach) * 8;
  const elbowY = 24 + Math.sin(reach) * 10;
  ctx.lineTo(elbowX, elbowY);
  const wristX = elbowX + 44;
  const wristY = elbowY - 12 + Math.sin(elapsed * 1.9) * 6;
  ctx.lineTo(wristX, wristY);
  ctx.stroke();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Hydraulic joint pins
  ctx.fillStyle = '#d4a23e';
  ctx.beginPath();
  ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
  ctx.arc(elbowX, elbowY, 4.2, 0, Math.PI * 2);
  ctx.arc(wristX, wristY, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Sample gripper claw
  const pinch = 0.25 + Math.abs(Math.sin(elapsed * 1.8)) * 0.25;
  ctx.strokeStyle = '#c9d4db';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(wristX, wristY);
  ctx.lineTo(wristX + 14, wristY - 8 * pinch - 4);
  ctx.moveTo(wristX, wristY);
  ctx.lineTo(wristX + 14, wristY + 8 * pinch + 4);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

export const marianaTrenchScene: SceneDefinition = {
  id: 'mariana-trench',
  title: 'Mariana Trench & Vent',
  shortTitle: 'MARIANA TRENCH',
  continent: 'frontiers',
  country: 'Deep Ocean (Western Pacific)',
  categories: ['Oceanography', 'Extreme Engineering'],
  sortOrder: 71,
  era: 'Hadal Exploration · 1960–Present',
  location: 'Challenger Deep (-10,900m)',
  tagline:
    'Ocean depth zones down to 10,900m, titanium pressure sphere resisting 1,086 atm, and chemosynthetic black-smoker vents.',
  palette: ['#87a9b3', '#254259', '#121c29'],
  emblemSvg: `<svg viewBox="0 0 180 90" width="100%" height="90" style="display:block">
    <defs>
      <linearGradient id="mt-bg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#87a9b3"/>
        <stop offset="42%" stop-color="#254259"/>
        <stop offset="100%" stop-color="#121c29"/>
      </linearGradient>
    </defs>
    <rect width="180" height="90" rx="6" fill="url(#mt-bg)"/>
    <path d="M0 16 Q30 12 60 16 T120 16 T180 16" fill="none" stroke="#f2ead9" stroke-width="1.3" opacity="0.65"/>
    <path d="M0 64 L42 84 L138 84 L180 62 L180 90 L0 90 Z" fill="#2a241f"/>
    <polygon points="82,50 132,34 132,68" fill="#fff3c4" opacity="0.22"/>
    <ellipse cx="64" cy="50" rx="22" ry="12" fill="#d4a23e" stroke="#1d1814" stroke-width="1.4"/>
    <circle cx="68" cy="51" r="7.5" fill="#9fb0ba" stroke="#1d1814" stroke-width="1.2"/>
    <circle cx="68" cy="51" r="4.8" fill="#f0e4ca"/>
    <path d="M126 84 L132 58 L138 58 L144 84 Z" fill="#3a332d" stroke="#151210" stroke-width="1.2"/>
    <circle cx="135" cy="52" r="5" fill="#232226" opacity="0.8"/>
    <circle cx="137" cy="43" r="6.5" fill="#232226" opacity="0.65"/>
    <circle cx="135" cy="58" r="2.2" fill="#ff8d3b"/>
    <ellipse cx="135" cy="89" rx="26" ry="7" fill="#d94d1e" opacity="0.85"/>
  </svg>`,
  worldWidth: 2200,
  worldHeight: 1250,
  defaultFocus: { x: 1100, y: 640, zoom: 0.72 },
  callouts: CALLOUTS,
  actions: [
    {
      id: 'toggle-dive',
      label: 'Descend / Ascend Dive',
      description: 'Pilot the titanium submersible between the Midnight Zone and the 10,900m black-smoker vent',
      icon: '⚓',
      isActive: (state) => Boolean((state as unknown as MarianaState).divingToFloor),
    },
    {
      id: 'toggle-lights',
      label: 'Floodlights & Multibeam Sonar',
      description: 'Sweep twin LED floodlight cones & green sonar bathymetry arcs across the trench floor',
      icon: '🔦',
      isActive: (state) => Boolean((state as unknown as MarianaState).lightsOn),
    },
    {
      id: 'toggle-vent',
      label: 'Black Smoker Mineral Surge',
      description: 'Intensify the sub-crustal magma glow & 380°C hydrothermal sulfide plumes',
      icon: '🌋',
      isActive: (state) => Boolean((state as unknown as MarianaState).ventSurge),
    },
    {
      id: 'toggle-bio',
      label: 'Bioluminescence Glow',
      description: 'Illuminate glowing deep-sea jellyfish, anglerfish lures & drifting marine snow',
      icon: '✨',
      isActive: (state) => Boolean((state as unknown as MarianaState).bioGlow),
    },
  ],

  createState: () => {
    const s: MarianaState = {
      divingToFloor: true,
      diveProgress: 1,
      lightsOn: true,
      ventSurge: false,
      ventIntensity: 0,
      bioGlow: true,
      bioIntensity: 1,
      propAngle: 0,
      sonarTimer: 0,
      shipSonarTimer: 0,
      plumes: createInitialPlumes(),
      snow: createMarineSnow(),
      sonarRings: [],
      people: createInitialPeople(),
    };
    return s as unknown as Record<string, unknown>;
  },

  triggerAction: (state, actionId) => {
    const s = state as unknown as MarianaState;
    if (actionId === 'toggle-dive') {
      s.divingToFloor = !s.divingToFloor;
      soundEngine.playSteam();
    } else if (actionId === 'toggle-lights') {
      s.lightsOn = !s.lightsOn;
      soundEngine.playBell();
    } else if (actionId === 'toggle-vent') {
      s.ventSurge = !s.ventSurge;
      soundEngine.playBoom();
    } else if (actionId === 'toggle-bio') {
      s.bioGlow = !s.bioGlow;
      soundEngine.playClick();
    }
  },

  update: (state, dt, elapsed) => {
    const s = state as unknown as MarianaState;

    // Smoothly pilot submersible between Midnight Zone (0) and Challenger Deep floor (1)
    const targetDive = s.divingToFloor ? 1 : 0;
    const diveSpeed = 0.24;
    if (Math.abs(targetDive - s.diveProgress) < diveSpeed * dt) {
      s.diveProgress = targetDive;
    } else {
      s.diveProgress += Math.sign(targetDive - s.diveProgress) * diveSpeed * dt;
    }

    // Smoothly blend vent surge & bioluminescence intensity
    const targetVent = s.ventSurge ? 1 : 0;
    s.ventIntensity += (targetVent - s.ventIntensity) * Math.min(1, dt * 2.5);

    const targetBio = s.bioGlow ? 1 : 0;
    s.bioIntensity += (targetBio - s.bioIntensity) * Math.min(1, dt * 3.0);

    // Spin electric thruster propellers (faster while ascending/descending)
    const moving = Math.abs(targetDive - s.diveProgress) > 0.01;
    s.propAngle += dt * (moving ? 18 : 7.5);

    // Update falling marine snow particles
    for (const p of s.snow) {
      p.y += p.speed * dt;
      if (p.y > SEAFLOOR_Y - 24) {
        p.y = TWILIGHT_END + 4;
      }
    }

    // Update rising 380°C black-smoker mineral plumes
    const surgeSpeed = 1 + s.ventIntensity * 0.75;
    for (const p of s.plumes) {
      p.life += dt * surgeSpeed;
      p.x += (p.vx + Math.sin(elapsed * 2 + p.y * 0.02) * 8) * dt;
      p.y += p.vy * surgeSpeed * dt;
      p.r += (10 + s.ventIntensity * 7) * dt;
      if (p.life >= p.maxLife) {
        p.life = 0;
        p.x = (p.source === 0 ? VENT_MAIN_X : VENT_SEC_X) + (Math.random() - 0.5) * 10;
        p.y = p.source === 0 ? VENT_MAIN_BASE_Y - 146 : VENT_SEC_BASE_Y - 94;
        p.vx = (Math.random() - 0.42) * 18;
        p.vy = -(44 + Math.random() * 26);
        p.r = 9 + Math.random() * 6;
      }
    }

    // Spawn & expand sonar bathymetry rings (from ship & from submersible when lightsOn)
    const { x: subX, y: subY } = getSubPosition(s.diveProgress, elapsed);

    s.shipSonarTimer += dt;
    if (s.shipSonarTimer > 2.4) {
      s.shipSonarTimer = 0;
      s.sonarRings.push({
        originX: 1100,
        originY: SURFACE_Y + 26,
        radius: 18,
        maxRadius: 340,
        fromShip: true,
      });
    }

    if (s.lightsOn) {
      s.sonarTimer += dt;
      if (s.sonarTimer > 1.35) {
        s.sonarTimer = 0;
        s.sonarRings.push({
          originX: subX + 76,
          originY: subY + 8,
          radius: 20,
          maxRadius: 430,
          fromShip: false,
        });
      }
    }

    for (let i = s.sonarRings.length - 1; i >= 0; i--) {
      const r = s.sonarRings[i];
      r.radius += (r.fromShip ? 115 : 195) * dt;
      if (r.radius >= r.maxRadius) {
        s.sonarRings.splice(i, 1);
      }
    }

    // Update animated people positions & dynamic thoughts
    const shipBobY = Math.sin(elapsed * 1.45) * 3.2;
    const depthMeters = Math.round(3500 + s.diveProgress * 7400);
    const pressureAtm = Math.round(depthMeters / 10 + 1);

    for (const p of s.people) {
      if (p.id === 'mt-pilot') {
        p.x = subX + 20;
        p.y = subY + 28;
        p.thought = moving
          ? `Thrusters at 80%—passing ${depthMeters.toLocaleString()} meters (${pressureAtm} atm).`
          : s.divingToFloor
            ? 'Hovering beside the 10,900m black smoker—titanium hull holding 1,086 atm!'
            : 'Cruising the Midnight Zone at 3,500m—watching bioluminescent jellies drift past.';
      } else if (p.id === 'mt-oceanographer') {
        p.x = subX - 16;
        p.y = subY + 28;
        p.thought = s.ventSurge
          ? 'Mineral surge detected! Plume temperature spiking to 380°C at the orifice!'
          : s.lightsOn
            ? 'Multibeam sonar mapping the Challenger Deep sulfide spires in crystal detail.'
            : 'Floodlights off—observing natural deep-sea bioluminescence through the acrylic dome.';
      } else if (p.id === 'mt-captain') {
        p.x = 1002 + Math.sin(elapsed * 0.45) * 14;
        p.y = 100 + shipBobY;
        p.facing = Math.cos(elapsed * 0.45) >= 0 ? 1 : -1;
        p.walkPhase = elapsed * 2.4;
      } else if (p.id === 'mt-biologist') {
        p.x = 1098 + Math.sin(elapsed * 0.6 + 1.2) * 12;
        p.y = 124 + shipBobY;
        p.facing = Math.cos(elapsed * 0.6 + 1.2) >= 0 ? 1 : -1;
        p.walkPhase = elapsed * 2.2;
        p.thought = s.bioGlow
          ? 'Amazing bioluminescent bloom across the bathypelagic water column!'
          : 'Riftia tube worms thrive purely on volcanic hydrogen sulfide—zero sunlight needed.';
      } else if (p.id === 'mt-navigator') {
        p.x = 1178;
        p.y = 124 + shipBobY;
        p.thought = `Acoustic USBL ping locked: submersible at -${depthMeters.toLocaleString()} meters.`;
      } else if (p.id === 'mt-crane-op') {
        p.x = 1296 + Math.sin(elapsed * 0.5) * 16;
        p.y = 123 + shipBobY;
        p.facing = Math.cos(elapsed * 0.5) >= 0 ? 1 : -1;
        p.walkPhase = elapsed * 2.5;
      }
    }
  },

  getPeople: (state) => (state as unknown as MarianaState).people,

  draw: (ctx, state, elapsed, options) => {
    const s = state as unknown as MarianaState;
    const { x: subX, y: subY } = getSubPosition(s.diveProgress, elapsed);

    // 1. Pacific Sky & Drifting Clouds
    drawPaperSky(ctx, 2200, SURFACE_Y + 8, '#c6d6dc', '#dde4de', '#f2ead9');
    drawCloud(ctx, 240 + Math.sin(elapsed * 0.08) * 35, 58, 0.92, 0.55);
    drawCloud(ctx, 680 + Math.cos(elapsed * 0.07) * 28, 42, 0.78, 0.48);
    drawCloud(ctx, 1520 + Math.sin(elapsed * 0.09) * 32, 54, 1.02, 0.52);
    drawCloud(ctx, 1940 + Math.cos(elapsed * 0.06) * 24, 68, 0.72, 0.44);

    // 2. Five Vertical Ocean Depth Zones & Depth Scale
    drawOceanDepthColumns(ctx, elapsed);

    // 3. Ocean Surface Water Band & Research Support Ship
    drawWaterBand(ctx, 0, SURFACE_Y, 2200, 48, elapsed, '#87a9b3', '#5a8798');
    drawResearchShip(ctx, elapsed);

    // 4. Pelagic, Bathypelagic & Bioluminescent Marine Life + Marine Snow
    drawMarineLife(ctx, elapsed, s.bioIntensity);
    drawMarineSnow(ctx, s.snow, elapsed, s.bioIntensity);

    // 5. Hadal Trench Walls, Oceanic Crust Cutaway & Magma Heat Engine
    drawTrenchAndMagmaCutaway(ctx, elapsed, s.ventIntensity);

    // 6. Hydrothermal "Black Smoker" Chimneys & Chemosynthetic Ecosystem
    drawHydrothermalVentsAndEcosystem(ctx, s, elapsed);

    // 7. Multibeam Sonar & Ship Acoustic Ping Arcs
    drawSonarRings(ctx, s.sonarRings);

    // 8. Deep-Sea Submersible Full Cutaway (Titanium Sphere, Syntactic Foam, Floodlights)
    drawSubmersibleCutaway(ctx, s, elapsed, subX, subY);

    // 9. Animated Crew Characters (4 on surface research ship, 2 inside titanium sphere)
    for (const p of s.people) {
      drawPerson(ctx, p, options.followedPersonId === p.id, options.hoveredPersonId === p.id);
    }

    // 10. World-Space Labels & Callout Badges (only when showLabels is true)
    if (options.showLabels) {
      ctx.save();

      const drawOceanLabel = (
        text: string,
        lx: number,
        ly: number,
        size = 12,
        align: CanvasTextAlign = 'left'
      ) => {
        ctx.font = `600 ${size}px "Cormorant Garamond", Georgia, serif`;
        ctx.textAlign = align;
        ctx.textBaseline = 'middle';
        ctx.fillStyle = 'rgba(242, 234, 217, 0.76)';
        const tracked = text.toUpperCase().split('').join('\u200A');
        ctx.fillText(tracked, lx, ly);
      };

      // Surface label in dark parchment-ink
      drawWorldLabel(ctx, 'R/V CHALLENGER EXPLORER · A-FRAME LAUNCH & MULTIBEAM SONAR', 1100, 26, 12);

      // Five vertical depth-zone labels
      drawOceanLabel('SUNLIGHT ZONE (0 – 200M)', 135, 215, 11.5, 'left');
      drawOceanLabel('TWILIGHT ZONE (200 – 1,000M)', 135, 365, 11.5, 'left');
      drawOceanLabel('MIDNIGHT ZONE (1,000 – 4,000M)', 135, 558, 11.5, 'left');
      drawOceanLabel('ABYSSAL ZONE (4,000 – 6,000M)', 135, 745, 11.5, 'left');
      drawOceanLabel('HADAL TRENCH · CHALLENGER DEEP (6,000 – 10,900M)', 135, 955, 11.5, 'left');

      // Feature labels
      drawOceanLabel('SYNTACTIC-FOAM BUOYANCY', subX - 18, subY - 110, 10.5, 'center');
      drawOceanLabel('FORGED TITANIUM SPHERE (1,086 ATM)', subX + 8, subY + 95, 11, 'center');
      drawOceanLabel('380°C BLACK SMOKER PLUME', VENT_MAIN_X, VENT_MAIN_BASE_Y - 210, 11.5, 'center');
      drawOceanLabel('CHEMOSYNTHETIC TUBE WORMS', 1295, 1072, 10.5, 'center');
      drawOceanLabel('SUBDUCTING PACIFIC PLATE', 325, 1140, 11.5, 'center');
      drawOceanLabel('SUPERHEATED MAGMA CHAMBER', 1405, 1218, 12, 'center');
      drawOceanLabel('PERCOLATING SEAWATER', 1100, 1138, 10, 'right');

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

export default marianaTrenchScene;
