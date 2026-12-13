import {
  INK,
  drawCalloutBadge,
  drawCutawayChamber,
  drawGear,
  drawLatticeGirder,
  drawPerson,
  drawWorldLabel,
} from '../engine/drawUtils';
import { soundEngine } from '../engine/sound';
import { Callout, Person, SceneDefinition } from '../engine/types';

interface ThrusterPuff {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
}

interface IssState {
  nightOrbit: boolean;
  orbitBlend: number; // 0 = orbital day/sunrise, 1 = orbital night
  eclssActive: boolean;
  armActive: boolean;
  armProgress: number; // 0 = stowed/parked, 1 = placing payload on Kibo EF
  capsuleDocked: boolean;
  dockOffset: number; // 0 = docked, 1 = undocked (85px forward)
  solarAngle: number;
  centrifugeAngle: number;
  puffs: ThrusterPuff[];
  people: Person[];
}

const TRUSS_Y = 338;
const TRUSS_H = 38;
const SPINE_Y = 532;

// Earth curvature constants (huge arc at bottom of 2200x1250 world)
const EARTH_CX = 1100;
const EARTH_CY = 3560;
const EARTH_R = 2635;

const CALLOUTS: Callout[] = [
  {
    id: 'iss-eclss',
    number: 1,
    title: 'ECLSS 98% Closed-Loop Life Support',
    subtitle: 'Water recovery, Sabatier & oxygen electrolysis',
    category: 'Engineering',
    x: 1095,
    y: 595,
    tourZoom: 1.65,
    description:
      'Every drop of cabin humidity, breath vapor, and wastewater is captured, distilled in a spinning vacuum centrifuge, and purified back into ultra-clean drinking water. Meanwhile, electrolysis splits recycled water into breathable oxygen while the Sabatier reactor combines waste CO₂ with hydrogen to recover even more water.',
    funFact:
      'As Commander Chris Hadfield famously put it: "Yesterday’s coffee is today’s coffee!" Reaching 98% water recovery slashes resupply rocket cargo.',
    engineeringNote:
      'The Water Recovery System (WRS) pairs a Vapor Compression Distillation (VCD) centrifuge with multifiltration beds and catalytic oxidation at ~130°C. The Oxygen Generation System (OGS) uses a solid polymer electrolyte cell to produce ~5.4 kg/day of O₂, while the Sabatier reactor converts CO₂ + 4H₂ → CH₄ + 2H₂O over a ruthenium catalyst.',
  },
  {
    id: 'iss-cupola',
    number: 2,
    title: '7-Window Cupola Observation Dome',
    subtitle: 'Earth-facing panoramic dome & robotics bay',
    category: 'Structure',
    x: 940,
    y: 716,
    tourZoom: 1.7,
    description:
      'Mounted on the Earth-facing (nadir) port of Node 3 / Unity connector, the European-built Cupola gives astronauts an unobstructed 360-degree view of our planet below—and a direct line of sight when piloting Canadarm2 during visiting spacecraft captures.',
    funFact:
      'The circular center window measures 80 cm across—the largest single window ever flown into space—protected by four panes of fused silica and borosilicate glass.',
    engineeringNote:
      'Machined from a single forged aluminum-alloy ring, the 1.88-ton dome features two outer debris panes, two pressure panes, and externally articulated mechanical shutters to shield the glass from micrometeoroids.',
  },
  {
    id: 'iss-solar',
    number: 3,
    title: 'Solar Alpha Rotary Joints & Golden Wings',
    subtitle: 'Eight 35-meter photovoltaic tracking wings',
    category: 'Machinery',
    x: 445,
    y: 356,
    tourZoom: 1.45,
    description:
      'Each massive Solar Alpha Rotary Joint (SARJ) slowly rotates the outboard truss segments a full 360 degrees every 90-minute orbit so the station’s eight copper-amber solar wings stay aimed directly at the Sun.',
    funFact:
      'All eight wings together span over half an acre of solar cells, generating up to 120 kilowatts of electricity—enough for ~40 terrestrial homes.',
    engineeringNote:
      'The 3.2-meter diameter SARJ race rings ride on trundle bearings driven by dual redundant motor assemblies, passing high-voltage 160 V DC power across rotary roll rings into the main power bus.',
  },
  {
    id: 'iss-radiators',
    number: 4,
    title: 'Ammonia Thermal Control Radiators',
    subtitle: 'Rejecting waste heat into deep space',
    category: 'Engineering',
    x: 760,
    y: 220,
    tourZoom: 1.55,
    description:
      'In vacuum there is no air to carry heat away—without radiators, electronics and crew body heat would quickly bake the station! Bright white accordion panels circulate liquid ammonia to radiate excess heat outward as invisible infrared light.',
    funFact:
      'The ISS keeps an internal water cooling loop inside the cabins and transfers heat across a heat exchanger to toxic liquid ammonia outside so ammonia never enters crew air.',
    engineeringNote:
      'Six 23-meter Thermal Control System (TCS) radiator wings reject ~70 kW of thermal load via pumped anhydrous ammonia loops operating between −5°C and +25°C, coated in high-emissivity Z-93 white thermal paint.',
  },
  {
    id: 'iss-canadarm',
    number: 5,
    title: 'Canadarm2 Mobile Servicing System',
    subtitle: '17-meter inchworm robotic manipulator',
    category: 'Machinery',
    x: 1385,
    y: 412,
    tourZoom: 1.55,
    description:
      'Gliding along rails on the Mobile Base System, Canada’s seven-jointed robotic arm can hand-over-hand "inchworm" across power-data grapple fixtures anywhere on the exterior—hauling replacement hardware, catching cargo ships, and positioning spacewalkers.',
    funFact:
      'Canadarm2 is strong enough to lift over 116 metric tons in microgravity—roughly the mass of an entire Space Shuttle orbiter.',
    engineeringNote:
      'Equipped with identical Latching End Effectors (LEEs) at both tips and 7 motorized pitch/yaw/roll joints, the arm uses force-moment sensors and video targets to achieve sub-centimeter berthing precision.',
  },
  {
    id: 'iss-labs',
    number: 6,
    title: 'Microgravity Destiny, Columbus & Kibo Labs',
    subtitle: 'Orbital science racks & vacuum exposure terrace',
    category: 'Daily Life',
    x: 1475,
    y: 482,
    tourZoom: 1.55,
    description:
      'Inside pressurized Destiny, Columbus, and Kibo, astronauts tend modular fridge-sized science racks studying protein crystals, combustion, fluid physics, and plant growth in near-zero gravity. Outside Kibo, a robotic airlock slides experiments directly onto an open-space terrace.',
    funFact:
      'Because flames don’t rise without buoyancy in microgravity, candle flames burn as tiny quiet blue spheres aboard the station!',
    engineeringNote:
      'International Standard Payload Racks (ISPRs) standardize power (120 V DC), Ethernet data, moderate-temperature water cooling, and vacuum exhaust ports so experiments from NASA, ESA, and JAXA plug in seamlessly.',
  },
];

const ACTIONS = [
  {
    id: 'toggle-orbit',
    label: 'Orbital Sunrise / Night',
    description: 'Cross the terminator between sunlit oceans and glowing city lights',
    icon: '🌅',
    isActive: (s: Record<string, unknown>) => Boolean(s.nightOrbit),
  },
  {
    id: 'toggle-eclss',
    label: 'Trace Water & O₂ Loop',
    description: 'Illuminate the 98% closed-loop ECLSS recycling pipes',
    icon: '💧',
    isActive: (s: Record<string, unknown>) => Boolean(s.eclssActive),
  },
  {
    id: 'toggle-arm',
    label: 'Operate Canadarm2',
    description: 'Maneuver an experiment pallet onto Kibo’s exposed terrace',
    icon: '🦾',
    isActive: (s: Record<string, unknown>) => Boolean(s.armActive),
  },
  {
    id: 'toggle-dock',
    label: 'Crew Capsule Docking',
    description: 'Undock and re-berth the visiting crew spacecraft with RCS puffs',
    icon: '🚀',
    isActive: (s: Record<string, unknown>) => !s.capsuleDocked,
  },
];

function createPeople(): Person[] {
  return [
    {
      id: 'iss-commander',
      name: 'Cmdr. Elena Vance',
      role: 'Station Commander',
      location: 'Cupola Observation Dome',
      thought: 'Watching an orbital sunrise sweep across the Mediterranean at 28,000 km/h!',
      x: 940,
      y: 722,
      facing: 1,
      walkPhase: 0,
      coatColor: '#3f688f',
      hatStyle: 'none',
      isSeated: true,
      holdingProp: 'scroll',
      scale: 0.92,
    },
    {
      id: 'iss-eclss-eng',
      name: 'Kenji Takahashi',
      role: 'Flight Engineer',
      location: 'Destiny ECLSS Bay',
      thought: 'Distillation centrifuge is humming smoothly—98.2% water recovery this week!',
      x: 1095,
      y: 632,
      facing: -1,
      walkPhase: 0.8,
      coatColor: '#4c7399',
      hatStyle: 'none',
      isSeated: true,
      scale: 0.94,
    },
    {
      id: 'iss-biologist',
      name: 'Dr. Maya Lin',
      role: 'Microgravity Biologist',
      location: 'Destiny Bio-Lab Rack',
      thought: 'Without gravity, these space-grown seedlings orient purely toward the LEDs.',
      x: 1228,
      y: 626,
      facing: -1,
      walkPhase: 1.7,
      coatColor: '#567e9e',
      hatStyle: 'none',
      isSeated: true,
      scale: 0.92,
    },
    {
      id: 'iss-robotics',
      name: "Liam O'Connor",
      role: 'Robotics Operator',
      location: 'Destiny Robotics Workstation',
      thought: 'Monitoring Canadarm2 joint angles for the Kibo pallet handoff.',
      x: 1315,
      y: 630,
      facing: 1,
      walkPhase: 2.3,
      coatColor: '#3d6387',
      hatStyle: 'none',
      isSeated: true,
      scale: 0.92,
    },
    {
      id: 'iss-eva',
      name: 'Nadia Al-Mansoor',
      role: 'EVA Spacewalker',
      location: 'Kibo Exposed Terrace',
      thought: 'Safety tether locked—securing the cosmic-ray sensor onto Kibo’s outer deck.',
      x: 1648,
      y: 486,
      facing: -1,
      walkPhase: 3.1,
      coatColor: '#f2ede1',
      hatStyle: 'none',
      isSeated: true,
      scale: 0.95,
    },
    {
      id: 'iss-pilot',
      name: 'Capt. Mateo Silva',
      role: 'Visiting Capsule Pilot',
      location: 'Crew Dragon Forward Hatch',
      thought: 'Docking latches verified—ready to transfer fresh science cargo aboard!',
      x: 1655,
      y: 616,
      facing: -1,
      walkPhase: 4.0,
      coatColor: '#e5e0d5',
      hatStyle: 'cap',
      hatColor: '#2d3f54',
      isSeated: true,
      scale: 0.88,
    },
  ];
}

function lerpColor(a: [number, number, number], b: [number, number, number], t: number): string {
  const r = Math.round(a[0] + (b[0] - a[0]) * t);
  const g = Math.round(a[1] + (b[1] - a[1]) * t);
  const bl = Math.round(a[2] + (b[2] - a[2]) * t);
  return `rgb(${r}, ${g}, ${bl})`;
}

function drawStarfieldAndAtlasGrid(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  elapsed: number,
  nightBlend: number
) {
  ctx.save();
  const topCol = lerpColor([23, 33, 49], [14, 20, 32], nightBlend);
  const midCol = lerpColor([31, 44, 65], [19, 27, 42], nightBlend);
  const botCol = lerpColor([46, 66, 94], [25, 36, 56], nightBlend);

  const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
  skyGrad.addColorStop(0, topCol);
  skyGrad.addColorStop(0.55, midCol);
  skyGrad.addColorStop(1, botCol);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle vintage celestial atlas orbital grid arcs
  ctx.strokeStyle = 'rgba(214, 182, 105, 0.12)';
  ctx.lineWidth = 1;
  ctx.setLineDash([7, 9]);
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(EARTH_CX, EARTH_CY, EARTH_R + 180 + i * 230, Math.PI * 1.32, Math.PI * 1.68);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // Orbital inclination sweep line (51.6 deg reference)
  ctx.strokeStyle = 'rgba(195, 212, 232, 0.08)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(0, 810);
  ctx.quadraticCurveTo(1100, 415, 2200, 120);
  ctx.stroke();

  // Compass ticks at top corners
  ctx.strokeStyle = 'rgba(214, 182, 105, 0.22)';
  for (let x = 140; x <= 2060; x += 160) {
    ctx.beginPath();
    ctx.moveTo(x, 22);
    ctx.lineTo(x, 30);
    ctx.stroke();
  }

  // Deterministic crisp stars with gentle twinkle
  for (let i = 0; i < 150; i++) {
    const sx = ((Math.sin(i * 19.31 + 1.7) * 43758.5453) % 1 + 1) % 1;
    const sy = ((Math.sin(i * 73.13 + 4.2) * 24634.6345) % 1 + 1) % 1;
    const px = sx * w;
    const py = sy * 940;
    const twinkle = 0.45 + 0.55 * Math.sin(elapsed * (1.2 + (i % 5) * 0.4) + i * 2.1);
    const radius = i % 11 === 0 ? 1.9 : i % 3 === 0 ? 1.3 : 0.85;
    const alpha = (0.35 + nightBlend * 0.35) * twinkle;
    ctx.fillStyle = i % 9 === 0 ? `rgba(235, 208, 148, ${alpha})` : `rgba(240, 244, 250, ${alpha})`;
    ctx.beginPath();
    ctx.arc(px, py, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCurvedEarthLimb(
  ctx: CanvasRenderingContext2D,
  elapsed: number,
  nightBlend: number
) {
  ctx.save();

  // Atmospheric outer glow halo
  const atmoGrad = ctx.createRadialGradient(
    EARTH_CX,
    EARTH_CY,
    EARTH_R - 8,
    EARTH_CX,
    EARTH_CY,
    EARTH_R + 58
  );
  const haloInner = lerpColor([118, 198, 245], [56, 128, 194], nightBlend);
  atmoGrad.addColorStop(0, haloInner);
  atmoGrad.addColorStop(0.28, `rgba(92, 174, 232, ${0.42 - nightBlend * 0.16})`);
  atmoGrad.addColorStop(1, 'rgba(30, 62, 102, 0)');

  ctx.fillStyle = atmoGrad;
  ctx.beginPath();
  ctx.arc(EARTH_CX, EARTH_CY, EARTH_R + 58, Math.PI * 1.34, Math.PI * 1.66);
  ctx.arc(EARTH_CX, EARTH_CY, EARTH_R - 10, Math.PI * 1.66, Math.PI * 1.34, true);
  ctx.closePath();
  ctx.fill();

  // Orbital aurora ribbon in night mode
  if (nightBlend > 0.08) {
    ctx.save();
    ctx.globalAlpha = nightBlend * 0.42;
    ctx.strokeStyle = '#5ee0a8';
    ctx.lineWidth = 10;
    ctx.shadowColor = '#5ee0a8';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    for (let x = 280; x <= 960; x += 24) {
      const dx = x - EARTH_CX;
      const baseLimbY = EARTH_CY - Math.sqrt(EARTH_R * EARTH_R - dx * dx);
      const wave = Math.sin(x * 0.015 + elapsed * 1.3) * 8;
      const ay = baseLimbY - 18 + wave;
      if (x === 280) ctx.moveTo(x, ay);
      else ctx.lineTo(x, ay);
    }
    ctx.stroke();
    ctx.restore();
  }

  // Clip to Earth disc
  ctx.save();
  ctx.beginPath();
  ctx.arc(EARTH_CX, EARTH_CY, EARTH_R, 0, Math.PI * 2);
  ctx.clip();

  // Ocean fill
  const oceanTop = lerpColor([72, 124, 168], [16, 28, 48], nightBlend);
  const oceanDeep = lerpColor([42, 82, 122], [10, 17, 30], nightBlend);
  const oceanGrad = ctx.createLinearGradient(0, 910, 0, 1250);
  oceanGrad.addColorStop(0, oceanTop);
  oceanGrad.addColorStop(1, oceanDeep);
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 900, 2200, 360);

  // Stylized cartographic continents (Mediterranean / North Africa / Europe feel)
  const drift = (elapsed * 4.5) % 2400;
  const landColor = lerpColor([168, 146, 108], [26, 36, 48], nightBlend);
  const landStroke = lerpColor([96, 82, 62], [44, 58, 76], nightBlend);

  const drawLandmass = (offsetX: number) => {
    ctx.fillStyle = landColor;
    ctx.strokeStyle = landStroke;
    ctx.lineWidth = 1.4;

    // Western landmass
    ctx.beginPath();
    ctx.moveTo(offsetX + 180, 1250);
    ctx.quadraticCurveTo(offsetX + 260, 1030, offsetX + 430, 1015);
    ctx.quadraticCurveTo(offsetX + 590, 995, offsetX + 680, 1065);
    ctx.quadraticCurveTo(offsetX + 740, 1140, offsetX + 620, 1250);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Central-east archipelago & coastal peninsula
    ctx.beginPath();
    ctx.moveTo(offsetX + 980, 1250);
    ctx.quadraticCurveTo(offsetX + 1040, 985, offsetX + 1230, 965);
    ctx.quadraticCurveTo(offsetX + 1460, 945, offsetX + 1620, 1020);
    ctx.quadraticCurveTo(offsetX + 1770, 1090, offsetX + 1690, 1250);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // City lights clusters in Orbital Night
    if (nightBlend > 0.08) {
      ctx.save();
      ctx.globalAlpha = nightBlend;
      const cityClusters = [
        [430, 1045],
        [475, 1060],
        [520, 1042],
        [565, 1085],
        [1140, 1005],
        [1205, 992],
        [1265, 1015],
        [1330, 985],
        [1410, 1008],
        [1485, 1035],
        [1560, 1065],
      ];
      for (let i = 0; i < cityClusters.length; i++) {
        const cx = offsetX + cityClusters[i][0];
        const cy = cityClusters[i][1];
        ctx.fillStyle = 'rgba(255, 204, 112, 0.35)';
        ctx.beginPath();
        ctx.arc(cx, cy, 18, 0, Math.PI * 2);
        ctx.fill();
        for (let j = 0; j < 7; j++) {
          const lx = cx + Math.sin(i * 5 + j * 2.4) * 14;
          const ly = cy + Math.cos(i * 3 + j * 1.9) * 8;
          ctx.fillStyle = j % 2 === 0 ? '#ffd57e' : '#ffab4c';
          ctx.beginPath();
          ctx.arc(lx, ly, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
  };

  drawLandmass(-drift);
  drawLandmass(2400 - drift);

  // Swirling atmospheric cloud wisps over Earth
  const cloudAlpha = 0.52 - nightBlend * 0.32;
  ctx.strokeStyle = `rgba(248, 245, 236, ${cloudAlpha})`;
  ctx.fillStyle = `rgba(248, 245, 236, ${cloudAlpha * 0.72})`;
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 8; i++) {
    const cx = ((i * 330 - elapsed * (7 + (i % 3) * 2)) % 2500 + 2500) % 2500 - 150;
    const cy = 975 + (i % 3) * 52 + Math.sin(i * 2.1) * 14;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 85 + (i % 3) * 28, 12 + (i % 2) * 6, -0.06, 0, Math.PI * 2);
    ctx.fill();
  }

  // Orbital sunrise golden flare on the eastern horizon (day mode)
  if (nightBlend < 0.92) {
    const sunGrad = ctx.createRadialGradient(1840, 1020, 10, 1840, 1020, 320);
    sunGrad.addColorStop(0, `rgba(255, 234, 178, ${0.65 * (1 - nightBlend)})`);
    sunGrad.addColorStop(0.45, `rgba(232, 166, 94, ${0.28 * (1 - nightBlend)})`);
    sunGrad.addColorStop(1, 'rgba(232, 166, 94, 0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(1450, 880, 750, 370);
  }

  ctx.restore(); // end Earth disc clip

  // Crisp ink-atlas rim stroke along Earth horizon
  ctx.strokeStyle = lerpColor([140, 206, 245], [76, 134, 186], nightBlend);
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(EARTH_CX, EARTH_CY, EARTH_R, Math.PI * 1.35, Math.PI * 1.65);
  ctx.stroke();

  ctx.restore();
}

function drawSolarWing(
  ctx: CanvasRenderingContext2D,
  x: number,
  yCenter: number,
  dir: -1 | 1,
  wingLen: number,
  wingW: number,
  solarAngle: number,
  nightBlend: number
) {
  ctx.save();
  ctx.translate(x, yCenter);

  // Perspective foreshortening as SARJ rotates the wing toward/away from Sun
  const tilt = 0.68 + 0.32 * Math.abs(Math.cos(solarAngle));
  const halfW = (wingW * tilt) / 2;

  // Central deployment mast
  ctx.strokeStyle = '#c8c0b2';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, dir * (wingLen + 10));
  ctx.stroke();

  // Two golden-copper photovoltaic blankets flanking the mast
  const startY = dir * 16;
  const endY = dir * (wingLen + 6);
  const topY = Math.min(startY, endY);
  const h = Math.abs(endY - startY);

  const panels = [
    { px: -halfW - 4, w: halfW },
    { px: 4, w: halfW },
  ];

  for (const p of panels) {
    const grad = ctx.createLinearGradient(p.px, topY, p.px + p.w, topY + h);
    if (nightBlend < 0.5) {
      grad.addColorStop(0, '#dfc074');
      grad.addColorStop(0.5, '#c49547');
      grad.addColorStop(1, '#9b6e2c');
    } else {
      grad.addColorStop(0, '#8d7544');
      grad.addColorStop(0.5, '#6e562d');
      grad.addColorStop(1, '#4f3d1f');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(p.px, topY, p.w, h);

    // Solar cell grid lines
    ctx.strokeStyle = 'rgba(51, 40, 31, 0.38)';
    ctx.lineWidth = 0.8;
    for (let gy = topY + 18; gy < topY + h; gy += 18) {
      ctx.beginPath();
      ctx.moveTo(p.px, gy);
      ctx.lineTo(p.px + p.w, gy);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(p.px + p.w * 0.5, topY);
    ctx.lineTo(p.px + p.w * 0.5, topY + h);
    ctx.stroke();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.strokeRect(p.px, topY, p.w, h);
  }

  // Spreader tip bar
  ctx.strokeStyle = '#ded7c8';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-halfW - 7, endY);
  ctx.lineTo(halfW + 7, endY);
  ctx.stroke();

  ctx.restore();
}

function drawThermalRadiator(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  elapsed: number
) {
  ctx.save();
  const panelH = 195;
  const panelW = 56;
  const topY = baseY - panelH;

  // Support spine mast
  ctx.strokeStyle = '#9b958b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, baseY);
  ctx.lineTo(x, topY - 8);
  ctx.stroke();

  // Three accordion radiator panels
  for (let i = 0; i < 3; i++) {
    const px = x - panelW / 2 + i * (panelW / 3);
    const pw = panelW / 3 - 2;
    ctx.fillStyle = i % 2 === 0 ? '#f3efe4' : '#e2dccd';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.fillRect(px, topY, pw, panelH - 12);
    ctx.strokeRect(px, topY, pw, panelH - 12);

    // Ammonia fluid manifold ribs
    ctx.strokeStyle = 'rgba(72, 116, 158, 0.35)';
    ctx.lineWidth = 0.9;
    for (let ry = topY + 14; ry < baseY - 18; ry += 16) {
      ctx.beginPath();
      ctx.moveTo(px + 2, ry);
      ctx.lineTo(px + pw - 2, ry);
      ctx.stroke();
    }
  }

  // Subtle infrared heat-rejection shimmer waves
  ctx.strokeStyle = `rgba(232, 146, 98, ${0.22 + 0.12 * Math.sin(elapsed * 2.5)})`;
  ctx.lineWidth = 1.2;
  for (let side = -1; side <= 1; side += 2) {
    for (let w = 0; w < 2; w++) {
      const waveOffset = ((elapsed * 18 + w * 14) % 28);
      const wx = x + side * (panelW / 2 + 10 + waveOffset);
      ctx.beginPath();
      ctx.moveTo(wx, topY + 35);
      ctx.quadraticCurveTo(wx + side * 6, topY + 95, wx, topY + 155);
      ctx.stroke();
    }
  }

  ctx.restore();
}

function drawTrussAndSolarArrays(
  ctx: CanvasRenderingContext2D,
  s: IssState,
  elapsed: number
) {
  ctx.save();

  // Thermal control radiators extending up from S1 & P1 truss segments
  drawThermalRadiator(ctx, 760, TRUSS_Y, elapsed);
  drawThermalRadiator(ctx, 1440, TRUSS_Y, elapsed);

  // Port & Starboard Golden Solar Array Wings (4 pairs = 8 wings)
  const wingPositions = [165, 325, 1875, 2035];
  for (const wx of wingPositions) {
    drawSolarWing(ctx, wx, TRUSS_Y + TRUSS_H / 2, -1, 240, 88, s.solarAngle, s.orbitBlend);
    drawSolarWing(ctx, wx, TRUSS_Y + TRUSS_H / 2, 1, 235, 88, s.solarAngle, s.orbitBlend);
  }

  // Integrated Truss Backbone segments
  drawLatticeGirder(ctx, 130, TRUSS_Y + 4, 290, TRUSS_H - 8, 8, '#a49b8e');
  drawLatticeGirder(ctx, 470, TRUSS_Y, 1260, TRUSS_H, 28, '#bab1a3');
  drawLatticeGirder(ctx, 1780, TRUSS_Y + 4, 290, TRUSS_H - 8, 8, '#a49b8e');

  // Structural struts linking central S0 truss down to Destiny Lab & Unity
  ctx.strokeStyle = '#9e9587';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(1035, TRUSS_Y + TRUSS_H);
  ctx.lineTo(1065, SPINE_Y);
  ctx.moveTo(1165, TRUSS_Y + TRUSS_H);
  ctx.lineTo(1135, SPINE_Y);
  ctx.moveTo(1100, TRUSS_Y + TRUSS_H);
  ctx.lineTo(1100, SPINE_Y);
  ctx.stroke();

  // Solar Alpha Rotary Joints (SARJ) with rotating gear rings
  drawGear(ctx, 445, TRUSS_Y + TRUSS_H / 2, 24, 14, s.solarAngle, '#c8a767');
  drawGear(ctx, 1755, TRUSS_Y + TRUSS_H / 2, 24, 14, -s.solarAngle, '#c8a767');

  // Mobile Base System (MBS) carriage on the S0 truss
  ctx.fillStyle = '#ddd6c6';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.fillRect(1140, TRUSS_Y + TRUSS_H - 4, 72, 18);
  ctx.strokeRect(1140, TRUSS_Y + TRUSS_H - 4, 72, 18);

  ctx.restore();
}

function drawPressurizedModules(
  ctx: CanvasRenderingContext2D,
  s: IssState,
  elapsed: number
) {
  ctx.save();

  // 1. ZVEZDA SERVICE MODULE (x: 475..695, y: 540..662) + Propulsion Cone
  ctx.fillStyle = '#cfc7b8';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(475, 556);
  ctx.lineTo(432, 576);
  ctx.lineTo(432, 626);
  ctx.lineTo(475, 646);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Twin orbital-reboost thruster nozzles
  ctx.fillStyle = '#5c554e';
  ctx.fillRect(416, 582, 16, 12);
  ctx.strokeRect(416, 582, 16, 12);
  ctx.fillRect(416, 608, 16, 12);
  ctx.strokeRect(416, 608, 16, 12);

  // Zvezda cutaway chamber
  drawCutawayChamber(ctx, 475, 540, 220, 122, '#e8e0cf', '#9c8f7d');
  // Crew sleep quarters & galley inside Zvezda
  ctx.fillStyle = '#d1c4ad';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1;
  ctx.fillRect(488, 550, 48, 86);
  ctx.strokeRect(488, 550, 48, 86);
  // Sleeping bag straps
  ctx.fillStyle = '#5f7e9c';
  ctx.fillRect(496, 560, 16, 58);
  ctx.strokeRect(496, 560, 16, 58);
  // Galley table & floating hydration pouch
  ctx.fillStyle = '#b4a58d';
  ctx.fillRect(565, 606, 52, 8);
  ctx.strokeRect(565, 606, 52, 8);
  // Treadmill console
  ctx.fillStyle = '#6f7b86';
  ctx.fillRect(635, 622, 42, 14);
  ctx.strokeRect(635, 622, 42, 14);

  // 2. ZARYA CARGO BLOCK (x: 695..875, y: 548..654)
  drawCutawayChamber(ctx, 695, 548, 180, 106, '#e2dac8', '#988c7b');
  // Stacked white cargo bags & power distribution racks
  for (let b = 0; b < 3; b++) {
    ctx.fillStyle = b % 2 === 0 ? '#f4efe3' : '#d8cdb8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.fillRect(712 + b * 48, 562, 36, 42);
    ctx.strokeRect(712 + b * 48, 562, 36, 42);
    ctx.fillStyle = '#73828f';
    ctx.fillRect(712 + b * 48, 612, 36, 28);
    ctx.strokeRect(712 + b * 48, 612, 36, 28);
  }

  // 3. UNITY NODE 1 + 7-WINDOW CUPOLA DOME (x: 875..1005, y: 536..666)
  drawCutawayChamber(ctx, 875, 536, 130, 130, '#eae2d2', '#8f8374');
  // Internal node hatches & handrail rings
  ctx.strokeStyle = '#c49949';
  ctx.lineWidth = 2;
  ctx.strokeRect(888, 554, 24, 90);
  ctx.strokeRect(968, 554, 24, 90);

  // Cupola Dome hanging nadir-ward (x: 895..985, y: 666..744)
  ctx.fillStyle = '#dcd4c4';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(892, 666);
  ctx.lineTo(988, 666);
  ctx.lineTo(976, 728);
  ctx.lineTo(958, 744);
  ctx.lineTo(922, 744);
  ctx.lineTo(904, 728);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cupola Earth-viewing glass panes reflecting Earth below
  const glassCol = s.orbitBlend < 0.5 ? '#75b2dc' : '#254266';
  ctx.fillStyle = glassCol;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  // Side trapezoidal windows + nadir window
  ctx.beginPath();
  ctx.moveTo(906, 682);
  ctx.lineTo(924, 682);
  ctx.lineTo(920, 726);
  ctx.lineTo(910, 722);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillRect(928, 682, 24, 48);
  ctx.strokeRect(928, 682, 24, 48);

  ctx.beginPath();
  ctx.moveTo(956, 682);
  ctx.lineTo(974, 682);
  ctx.lineTo(970, 722);
  ctx.lineTo(960, 726);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 4. DESTINY U.S. LABORATORY (x: 1005..1355, y: 526..668)
  drawCutawayChamber(ctx, 1005, 526, 350, 142, '#efe8d9', '#8a7f71');

  // Destiny Left Bay: ECLSS Water & Oxygen Recycling Racks
  // Rack 1: Vapor Compression Distillation (WRS) with spinning centrifuge
  ctx.fillStyle = '#d3dbdf';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.fillRect(1022, 540, 62, 104);
  ctx.strokeRect(1022, 540, 62, 104);
  drawGear(ctx, 1053, 586, 17, 10, s.centrifugeAngle, '#6fa0be');

  // Rack 2: Sabatier & Oxygen Electrolysis (OGS)
  ctx.fillStyle = '#cdd9d5';
  ctx.fillRect(1092, 540, 66, 104);
  ctx.strokeRect(1092, 540, 66, 104);
  // Water column & electrolysis bubbles
  ctx.fillStyle = '#73b7d4';
  ctx.fillRect(1106, 554, 18, 72);
  ctx.strokeRect(1106, 554, 18, 72);
  ctx.fillStyle = '#eefaff';
  for (let b = 0; b < 4; b++) {
    const by = 620 - ((elapsed * (s.eclssActive ? 34 : 14) + b * 17) % 60);
    ctx.beginPath();
    ctx.arc(1115 + Math.sin(b * 2) * 3, by, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  // Sabatier catalyst cylinder
  ctx.fillStyle = '#c49b57';
  ctx.fillRect(1132, 562, 18, 54);
  ctx.strokeRect(1132, 562, 18, 54);

  // Destiny Right Bay: Microgravity Bio-Rack + Robotics Workstation
  // Bio-rack with LED plant growth chamber
  ctx.fillStyle = '#d8d2c3';
  ctx.fillRect(1182, 540, 68, 104);
  ctx.strokeRect(1182, 540, 68, 104);
  ctx.fillStyle = '#33243b';
  ctx.fillRect(1192, 552, 48, 40);
  // Magenta grow glow + green seedlings
  ctx.fillStyle = 'rgba(220, 105, 195, 0.32)';
  ctx.fillRect(1192, 552, 48, 14);
  ctx.strokeStyle = '#6ec97a';
  ctx.lineWidth = 1.6;
  for (let p = 0; p < 3; p++) {
    const px = 1202 + p * 14;
    ctx.beginPath();
    ctx.moveTo(px, 590);
    ctx.lineTo(px, 574);
    ctx.lineTo(px - 4, 570);
    ctx.moveTo(px, 576);
    ctx.lineTo(px + 4, 571);
    ctx.stroke();
  }

  // Robotics Workstation Console (RWS)
  ctx.fillStyle = '#cfc9bc';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.fillRect(1262, 540, 76, 104);
  ctx.strokeRect(1262, 540, 76, 104);
  // Dual telemetry screens
  ctx.fillStyle = '#243a4f';
  ctx.fillRect(1272, 554, 26, 22);
  ctx.fillRect(1303, 554, 26, 22);
  ctx.strokeStyle = '#7cd2e8';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(1276, 568);
  ctx.lineTo(1285, 560);
  ctx.lineTo(1293, 565);
  ctx.stroke();

  // 5. HARMONY NODE 2 HUB (x: 1355..1485, y: 536..662)
  drawCutawayChamber(ctx, 1355, 536, 130, 126, '#ebe3d3', '#918676');

  // 6. KIBO JAPANESE LAB (Upper Harmony branch: x: 1378..1578, y: 444..536)
  drawCutawayChamber(ctx, 1378, 444, 200, 92, '#ece5d6', '#9a8e7d');
  // Kibo racks & airlock slide mechanism
  ctx.fillStyle = '#d3cfc2';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.1;
  ctx.fillRect(1396, 456, 44, 62);
  ctx.strokeRect(1396, 456, 44, 62);
  ctx.fillRect(1450, 456, 44, 62);
  ctx.strokeRect(1450, 456, 44, 62);
  // Airlock circular port to Exposed Facility
  ctx.fillStyle = '#737d87';
  ctx.fillRect(1542, 468, 36, 42);
  ctx.strokeRect(1542, 468, 36, 42);

  // KIBO EXPOSED FACILITY (EF) Open-Space Terrace (x: 1578..1712, y: 492..524)
  ctx.fillStyle = '#d6cfc0';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.fillRect(1578, 496, 134, 16);
  ctx.strokeRect(1578, 496, 134, 16);
  // Under-truss struts for Kibo EF
  ctx.beginPath();
  ctx.moveTo(1578, 512);
  ctx.lineTo(1612, 526);
  ctx.lineTo(1690, 512);
  ctx.stroke();
  // Fixed external telescope experiment on EF
  ctx.fillStyle = '#bfc5cb';
  ctx.fillRect(1668, 464, 30, 32);
  ctx.strokeRect(1668, 464, 30, 32);

  // 7. COLUMBUS EUROPEAN LAB (Lower Harmony branch: x: 1368..1555, y: 662..744)
  drawCutawayChamber(ctx, 1368, 662, 187, 82, '#e9e1d0', '#8d8274');
  for (let c = 0; c < 3; c++) {
    ctx.fillStyle = '#cfd5d8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.fillRect(1386 + c * 52, 674, 38, 52);
    ctx.strokeRect(1386 + c * 52, 674, 38, 52);
  }

  // 8. FORWARD PMA-2 & INTERNATIONAL DOCKING ADAPTER (x: 1485..1568, y: 568..630)
  ctx.fillStyle = '#c8c0b1';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(1485, 566);
  ctx.lineTo(1545, 578);
  ctx.lineTo(1545, 620);
  ctx.lineTo(1485, 632);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // IDA docking ring collar
  ctx.fillStyle = '#6f7882';
  ctx.fillRect(1545, 574, 18, 50);
  ctx.strokeRect(1545, 574, 18, 50);

  ctx.restore();
}

function drawEclssOverlay(
  ctx: CanvasRenderingContext2D,
  s: IssState,
  elapsed: number
) {
  ctx.save();
  const baseAlpha = s.eclssActive ? 0.92 : 0.25;
  const flowSpeed = s.eclssActive ? 88 : 28;

  // Closed-loop path connecting Zvezda (580,585) -> Unity -> Destiny WRS/OGS -> Crew Dispensers
  ctx.strokeStyle = `rgba(74, 184, 232, ${baseAlpha})`;
  ctx.lineWidth = s.eclssActive ? 3.5 : 2;
  if (s.eclssActive) {
    ctx.shadowColor = 'rgba(74, 184, 232, 0.7)';
    ctx.shadowBlur = 10;
  }

  // Water recovery loop (cyan)
  ctx.beginPath();
  ctx.moveTo(590, 582);
  ctx.lineTo(1053, 582);
  ctx.lineTo(1053, 548);
  ctx.lineTo(1115, 548);
  ctx.lineTo(1115, 635);
  ctx.lineTo(590, 635);
  ctx.closePath();
  ctx.stroke();

  // Oxygen distribution return line (mint-emerald)
  ctx.strokeStyle = `rgba(98, 214, 152, ${baseAlpha})`;
  if (s.eclssActive) {
    ctx.shadowColor = 'rgba(98, 214, 152, 0.7)';
  }
  ctx.beginPath();
  ctx.moveTo(1115, 558);
  ctx.lineTo(1420, 558);
  ctx.lineTo(1420, 505);
  ctx.moveTo(1115, 558);
  ctx.lineTo(940, 558);
  ctx.lineTo(940, 675);
  ctx.stroke();

  // Animated flowing pulse beads along water loop when active
  if (s.eclssActive) {
    ctx.shadowBlur = 0;
    for (let i = 0; i < 8; i++) {
      const bx = 590 + ((elapsed * flowSpeed + i * 68) % 525);
      ctx.fillStyle = '#d6f7ff';
      ctx.beginPath();
      ctx.arc(bx, 582, 3.2, 0, Math.PI * 2);
      ctx.fill();

      const rx = 1115 - ((elapsed * flowSpeed + i * 68) % 525);
      ctx.fillStyle = '#8ef0ff';
      ctx.beginPath();
      ctx.arc(rx, 635, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // O2 flow arrows
    for (let i = 0; i < 4; i++) {
      const ox = 1125 + ((elapsed * 65 + i * 75) % 290);
      ctx.fillStyle = '#9cf5c3';
      ctx.beginPath();
      ctx.arc(ox, 558, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

function drawCanadarm2(ctx: CanvasRenderingContext2D, s: IssState, elapsed: number) {
  ctx.save();

  // Base grapple on MBS (1176, 380)
  const bx = 1176;
  const by = TRUSS_Y + TRUSS_H + 8;

  // Interpolate elbow & end-effector target between stowed hover and Kibo EF placement
  const t = s.armProgress;
  const idleSway = Math.sin(elapsed * 0.9) * 5;
  const ex = 1350 + t * 80;
  const ey = 398 + t * 14 + idleSway * 0.4;
  const wx = 1495 + t * 115;
  const wy = 432 + t * 44 + idleSway;

  // Arm Boom 1 (Shoulder -> Elbow)
  ctx.strokeStyle = '#efe9dc';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bx, by);
  ctx.lineTo(ex, ey);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Arm Boom 2 (Elbow -> Wrist LEE)
  ctx.strokeStyle = '#efe9dc';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(ex, ey);
  ctx.lineTo(wx, wy);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // Joint servo housings (Shoulder, Elbow, Wrist)
  const joints = [
    [bx, by],
    [ex, ey],
    [wx, wy],
  ];
  for (const [jx, jy] of joints) {
    ctx.fillStyle = '#c8a55d';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(jx, jy, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Carried Experiment Payload ORU box attached to tip LEE
  ctx.fillStyle = '#dce2e6';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.fillRect(wx - 14, wy + 4, 34, 22);
  ctx.strokeRect(wx - 14, wy + 4, 34, 22);
  // Gold MLI foil accent strip on payload
  ctx.fillStyle = '#d4a64a';
  ctx.fillRect(wx - 10, wy + 8, 26, 6);

  // Active telemetry ring on elbow when maneuvering
  if (s.armActive) {
    ctx.strokeStyle = 'rgba(124, 210, 232, 0.7)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(ex, ey, 11 + Math.sin(elapsed * 5) * 2.5, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

function drawCrewCapsule(ctx: CanvasRenderingContext2D, s: IssState) {
  ctx.save();
  const dx = s.dockOffset * 88;
  const cx = 1564 + dx;
  const cy = 599;

  // Docking nose ring
  ctx.fillStyle = '#6b747e';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.fillRect(cx, cy - 22, 14, 44);
  ctx.strokeRect(cx, cy - 22, 14, 44);

  // Sleek white Crew Dragon pressure hull (pointing left toward IDA)
  ctx.fillStyle = '#f2ede1';
  ctx.beginPath();
  ctx.moveTo(cx + 14, cy - 26);
  ctx.quadraticCurveTo(cx + 55, cy - 42, cx + 108, cy - 38);
  ctx.lineTo(cx + 108, cy + 38);
  ctx.quadraticCurveTo(cx + 55, cy + 42, cx + 14, cy + 26);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cutaway cockpit viewport showing pilot cabin
  ctx.fillStyle = '#d5dfea';
  ctx.fillRect(cx + 42, cy - 18, 48, 36);
  ctx.strokeRect(cx + 42, cy - 18, 48, 36);

  // Service Trunk & solar-fin tail (right end)
  ctx.fillStyle = '#384659';
  ctx.fillRect(cx + 108, cy - 34, 62, 68);
  ctx.strokeRect(cx + 108, cy - 34, 62, 68);
  // Aerodynamic trunk radiator fins
  ctx.fillStyle = '#cfd7df';
  ctx.beginPath();
  ctx.moveTo(cx + 112, cy - 34);
  ctx.lineTo(cx + 168, cy - 52);
  ctx.lineTo(cx + 168, cy - 34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx + 112, cy + 34);
  ctx.lineTo(cx + 168, cy + 52);
  ctx.lineTo(cx + 168, cy + 34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // RCS thruster puffs
  for (const p of s.puffs) {
    const alpha = (1 - p.life / p.maxLife) * 0.65;
    ctx.fillStyle = `rgba(225, 240, 255, ${alpha})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export const issScene: SceneDefinition = {
  id: 'iss',
  title: 'International Space Station',
  shortTitle: 'SPACE STATION (ISS)',
  continent: 'frontiers',
  country: 'Low Earth Orbit (International)',
  categories: ['Aerospace', 'Life Support'],
  sortOrder: 70,
  emblemSvg: `<svg viewBox="0 0 180 90" width="100%" height="90" style="display:block"><rect x="0" y="0" width="180" height="90" fill="#1d2838"/><path d="M0 78 Q90 60 180 78 L180 90 L0 90 Z" fill="#48749e" stroke="#7ec8f2" stroke-width="1.2"/><line x1="16" y1="28" x2="164" y2="28" stroke="#bab1a3" stroke-width="2.4"/><rect x="22" y="8" width="12" height="40" fill="#d6b669" stroke="#33281f" stroke-width="0.9"/><rect x="38" y="8" width="12" height="40" fill="#d6b669" stroke="#33281f" stroke-width="0.9"/><rect x="130" y="8" width="12" height="40" fill="#d6b669" stroke="#33281f" stroke-width="0.9"/><rect x="146" y="8" width="12" height="40" fill="#d6b669" stroke="#33281f" stroke-width="0.9"/><rect x="64" y="12" width="10" height="16" fill="#f3efe4" stroke="#33281f" stroke-width="0.8"/><rect x="106" y="12" width="10" height="16" fill="#f3efe4" stroke="#33281f" stroke-width="0.8"/><rect x="52" y="42" width="76" height="13" rx="2" fill="#e9e2d2" stroke="#33281f" stroke-width="1.1"/><polygon points="82,55 98,55 94,63 86,63" fill="#75b2dc" stroke="#33281f" stroke-width="0.9"/><path d="M132 45 L148 45 L148 53 L132 53 Z" fill="#f2ede1" stroke="#33281f" stroke-width="0.9"/></svg>`,
  era: 'Orbital Era · 1998–Present',
  location: '400 km Above Earth (28,000 km/h)',
  tagline:
    'Pressurized orbital labs, Cupola Earth dome, solar-tracking wings, Canadarm2, and 98%-closed-loop water & oxygen recycling.',
  palette: ['#1d2838', '#48749e', '#d6b669'],
  worldWidth: 2200,
  worldHeight: 1250,
  defaultFocus: { x: 1100, y: 640, zoom: 0.72 },
  callouts: CALLOUTS,
  actions: ACTIONS,

  createState: (): Record<string, unknown> => {
    const state: IssState = {
      nightOrbit: false,
      orbitBlend: 0,
      eclssActive: true,
      armActive: false,
      armProgress: 0.15,
      capsuleDocked: true,
      dockOffset: 0,
      solarAngle: 0.3,
      centrifugeAngle: 0,
      puffs: [],
      people: createPeople(),
    };
    return state as unknown as Record<string, unknown>;
  },

  update: (rawState: Record<string, unknown>, dt: number, elapsed: number) => {
    const s = rawState as unknown as IssState;

    // Smoothly transition Orbital Sunrise / Night
    const targetBlend = s.nightOrbit ? 1 : 0;
    s.orbitBlend += (targetBlend - s.orbitBlend) * Math.min(1, dt * 2.2);

    // SARJ solar tracking rotation
    s.solarAngle += dt * 0.28;

    // ECLSS WRS distillation centrifuge
    s.centrifugeAngle += dt * (s.eclssActive ? 5.2 : 1.4);

    // Canadarm2 smooth articulation
    const targetArm = s.armActive ? 1 : 0.15;
    s.armProgress += (targetArm - s.armProgress) * Math.min(1, dt * 1.8);

    // Crew Capsule docking/undocking transition + RCS puffs
    const targetDock = s.capsuleDocked ? 0 : 1;
    const prevDock = s.dockOffset;
    s.dockOffset += (targetDock - s.dockOffset) * Math.min(1, dt * 2.0);
    if (Math.abs(targetDock - prevDock) > 0.04 && Math.random() < dt * 12) {
      const cx = 1564 + s.dockOffset * 88;
      const dir = targetDock > prevDock ? -1 : 1;
      s.puffs.push({
        x: cx + 70,
        y: 599 + (Math.random() < 0.5 ? -36 : 36),
        vx: dir * (25 + Math.random() * 25),
        vy: (Math.random() - 0.5) * 26,
        r: 4 + Math.random() * 4,
        life: 0,
        maxLife: 0.55 + Math.random() * 0.35,
      });
    }

    // Update RCS thruster puffs
    for (let i = s.puffs.length - 1; i >= 0; i--) {
      const p = s.puffs[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += dt * 10;
      if (p.life >= p.maxLife) {
        s.puffs.splice(i, 1);
      }
    }

    // Gentle zero-G floating bobbing for all 6 crew members
    const baseOffsets = [722, 632, 626, 630, 486, 616];
    for (let i = 0; i < s.people.length; i++) {
      const person = s.people[i];
      const bob = Math.sin(elapsed * 1.5 + i * 1.3) * 3.5;
      person.y = baseOffsets[i] + bob;
      person.walkPhase = elapsed * 0.8 + i;
      if (person.id === 'iss-pilot') {
        person.x = 1628 + s.dockOffset * 88;
      }
    }
  },

  triggerAction: (rawState: Record<string, unknown>, actionId: string) => {
    const s = rawState as unknown as IssState;
    if (actionId === 'toggle-orbit') {
      s.nightOrbit = !s.nightOrbit;
      soundEngine.playBell();
    } else if (actionId === 'toggle-eclss') {
      s.eclssActive = !s.eclssActive;
      soundEngine.playSteam();
    } else if (actionId === 'toggle-arm') {
      s.armActive = !s.armActive;
      soundEngine.playClick();
    } else if (actionId === 'toggle-dock') {
      s.capsuleDocked = !s.capsuleDocked;
      soundEngine.playSteam();
    }
  },

  getPeople: (rawState: Record<string, unknown>): Person[] => {
    const s = rawState as unknown as IssState;
    return s.people;
  },

  draw: (ctx, rawState, elapsed, options) => {
    const s = rawState as unknown as IssState;

    // 1. Starfield & Celestial Atlas Grid
    drawStarfieldAndAtlasGrid(ctx, 2200, 1250, elapsed, s.orbitBlend);

    // 2. Curved Earth Limb along the bottom
    drawCurvedEarthLimb(ctx, elapsed, s.orbitBlend);

    // 3. Integrated Truss, Thermal Radiators, SARJs & Golden Solar Array Wings
    drawTrussAndSolarArrays(ctx, s, elapsed);

    // 4. Pressurized Cutaway Modules & Cupola Dome
    drawPressurizedModules(ctx, s, elapsed);

    // 5. ECLSS 98% Closed-Loop Water & Oxygen Overlay
    drawEclssOverlay(ctx, s, elapsed);

    // 6. Canadarm2 Articulated Robotic Arm
    drawCanadarm2(ctx, s, elapsed);

    // 7. Docked / Undocking Crew Dragon Capsule + RCS Thruster Puffs
    drawCrewCapsule(ctx, s);

    // 8. EVA Spacewalker Tether & Helmet Visor (behind/over EVA astronaut)
    const eva = s.people.find((p) => p.id === 'iss-eva');
    if (eva) {
      ctx.save();
      ctx.strokeStyle = '#d6b669';
      ctx.lineWidth = 1.3;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(1572, 494);
      ctx.quadraticCurveTo(1612, 514, eva.x, eva.y - 10);
      ctx.stroke();
      ctx.setLineDash([]);

      // White EVA PLSS life-support backpack
      ctx.fillStyle = '#e5dfd2';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.fillRect(eva.x + 2, eva.y - 19, 6, 13);
      ctx.strokeRect(eva.x + 2, eva.y - 19, 6, 13);
      ctx.restore();
    }

    // 9. Animated Astronauts
    for (const p of s.people) {
      drawPerson(ctx, p, options.followedPersonId === p.id, options.hoveredPersonId === p.id);
    }

    // EVA reflective gold helmet visor overlay
    if (eva) {
      ctx.save();
      ctx.fillStyle = 'rgba(222, 178, 78, 0.72)';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(eva.x, eva.y - 18.5, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 10. World-space Labels & Callout Badges (only when showLabels is true)
    if (options.showLabels) {
      ctx.save();
      // Light parchment-ink labels tailored for dark starfield readability
      const drawSpaceLabel = (text: string, lx: number, ly: number, size = 12) => {
        ctx.font = `600 ${size}px "Cormorant Garamond", Georgia, serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = 'rgba(242, 234, 217, 0.72)';
        const tracked = text.toUpperCase().split('').join('\u200A');
        ctx.fillText(tracked, lx, ly);
      };

      drawSpaceLabel('PORT SOLAR WINGS (P4 / P6)', 245, 622, 12);
      drawSpaceLabel('AMMONIA RADIATORS', 760, 108, 12);
      drawSpaceLabel('CANADARM2 & KIBO EXPOSED DECK', 1495, 392, 12);
      drawSpaceLabel('STARBOARD SOLAR WINGS (S4 / S6)', 1955, 622, 12);
      drawSpaceLabel('CREW DRAGON CAPSULE', 1652 + s.dockOffset * 88, 668, 12);
      drawSpaceLabel('CUPOLA EARTH DOME', 940, 766, 12);
      drawSpaceLabel('400 KM LOW EARTH ORBIT · 28,000 KM/H', 1100, 910, 13);

      drawSpaceLabel('ZVEZDA', 585, 524, 11);
      drawSpaceLabel('ZARYA', 785, 532, 11);
      drawSpaceLabel('DESTINY LAB & ECLSS', 1180, 510, 12);
      drawSpaceLabel('COLUMBUS', 1462, 760, 11);
      drawWorldLabel(ctx, '98% WATER & O2 RECYCLING', 1095, 654, 9);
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

export default issScene;
