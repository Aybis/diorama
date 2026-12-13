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

interface SydneyOperaState {
  stageActive: boolean;
  stageLiftProgress: number; // 0 = lowered in pit, 1 = raised to opera stage level
  stageLiftTarget: number;
  stageSpinAngle: number;
  acousticsActive: boolean;
  coolingActive: boolean;
  nightGala: boolean;
  ferryX: number;
  ferryDir: 1 | -1;
  pumpAngle: number;
  people: Person[];
}

const PODIUM_Y = 665;
const WATER_Y = 745;

const CALLOUTS: Callout[] = [
  {
    id: 'soh-shells',
    number: 1,
    title: 'Precast Ribbed Shells & Spherical Solution',
    subtitle: '2,194 precast concrete segments from one 75m sphere',
    category: 'Structure',
    x: 845,
    y: 265,
    tourZoom: 1.32,
    description:
      'Instead of thin poured shells, engineers sliced open Jørn Utzon’s soaring sails into fanning precast concrete arch ribs. Every single rib was cast in reusable molds and post-tensioned together with 350 kilometers of steel cable.',
    funFact:
      'In 1961 Utzon solved the impossible geometry by cutting every single shell vault from the surface of ONE imaginary sphere 75 meters in radius!',
    engineeringNote:
      '2,194 precast concrete rib segments (up to 15 tonnes each) were erected via travelling cranes and post-tensioned into fan-shaped structural arches clad in 1,056,006 self-cleaning Swedish glazed ceramic tiles.',
  },
  {
    id: 'soh-clouds',
    number: 2,
    title: 'Suspended Birch-Plywood Acoustic Clouds',
    subtitle: 'Curved timber rings tuning early sound reflections',
    category: 'Engineering',
    x: 845,
    y: 405,
    tourZoom: 1.55,
    description:
      'High concrete vaults can create muddy echoes, so acousticians suspended curved Australian white-birch plywood reflector rings ("clouds") below the Concert Hall ceiling to bounce crisp sound straight to the audience.',
    funFact:
      'Later acoustic upgrades replaced solid acrylic rings with finely tuned laminated timber petals and diffuser panels along the side walls.',
    engineeringNote:
      'Suspended convex birch-plywood reflectors sit 11–18 m above the stage, delivering 20–40 ms early lateral and overhead reflections to the rear stalls and upper tiers while trapping excess reverberation in the upper vault.',
  },
  {
    id: 'soh-organ',
    number: 3,
    title: 'Grand Concert Hall Organ (10,154 Pipes)',
    subtitle: 'World’s largest mechanical tracker-action organ',
    category: 'Daily Life',
    x: 1020,
    y: 475,
    tourZoom: 1.6,
    description:
      'Towering behind the orchestra stage, Ronald Sharp’s masterpiece houses 10,154 hand-voiced metal and timber pipes ranging from tiny pencil-sized whistles to booming 10-meter bass pipes.',
    funFact:
      'It took builder Ronald Sharp and his small team 10 years—from 1969 to 1979—to build, assemble, and tune every pipe inside the hall!',
    engineeringNote:
      '131 speaking stops across 5 manuals and pedalboard use direct mechanical tracker linkages coupled with an early solid-state electronic capture memory system.',
  },
  {
    id: 'soh-curtain',
    number: 4,
    title: 'Glass Curtain Wall Mullions',
    subtitle: 'Sail-shaped steel stays & suspended safety glass',
    category: 'Structure',
    x: 545,
    y: 550,
    tourZoom: 1.48,
    description:
      'Closing the open mouths of the concrete shells required 6,225 square meters of custom laminated glass. Slender steel mullions fan outward like sailboat rigging, letting harbour views pour into the foyers.',
    funFact:
      'Each glass pane is slightly tinted topaz-bronze to cut harsh Australian harbour glare while glowing like a golden lantern at night.',
    engineeringNote:
      'Tapered tubular steel mullions hang under tension from the concrete arch edges and terminate at bronze-clad podium shoes, carrying 2,000+ custom-cut double-laminated panes sealed with flexible neoprene gaskets.',
  },
  {
    id: 'soh-stage',
    number: 5,
    title: 'Subterranean Revolving Stage Drum',
    subtitle: 'Two-story steel turntable & hydraulic lifts in bedrock',
    category: 'Machinery',
    x: 1350,
    y: 885,
    tourZoom: 1.55,
    description:
      'Carved deep into Sydney sandstone beneath the Opera Theatre sits a colossal cylindrical steel stage drum. Twin hydraulic lifts hoist whole painted opera sets straight up from the basement and spin them smoothly into view!',
    funFact:
      'The revolving turntable lets stagehands assemble the next act underground while singers perform right above their heads.',
    engineeringNote:
      'A 16-meter-diameter double-deck steel drum moves vertically along precision guide rails driven by twin hydraulic rams and rotates on a central ring bearing for rapid multi-act scene changes.',
  },
  {
    id: 'soh-cooling',
    number: 6,
    title: 'Sydney Harbour Seawater Cooling Plant',
    subtitle: 'Silent 18°C ocean heat-exchange air conditioning',
    category: 'Secret',
    x: 700,
    y: 865,
    tourZoom: 1.58,
    description:
      'To preserve the Opera House’s sculptural silhouette without ugly, noisy rooftop cooling towers, engineers hid a seawater chiller plant under the granite podium—drawing cool deep harbour water to chill the halls silently!',
    funFact:
      'Roughly 36 million liters of 18°C Sydney Harbour water circulate through the titanium heat exchangers every single day.',
    engineeringNote:
      'Submerged harbour intake screens draw 18°C seawater at ~400 L/s through twin titanium plate heat exchangers, rejecting heat at ~24°C back to the harbour while feeding chilled closed-loop freshwater coils beneath the auditorium seats.',
  },
];

function createPeople(): Person[] {
  return [
    {
      id: 'soh-utzon',
      name: 'Jørn Utzon',
      role: 'Chief Architect',
      location: 'Bennelong Point Forecourt',
      thought: 'Every shell curves from the same 75-meter sphere—like segments peeled from one orange.',
      x: 410,
      y: PODIUM_Y + 34,
      facing: 1,
      walkPhase: 0,
      coatColor: '#36414f',
      hatStyle: 'none',
      holdingProp: 'scroll',
    },
    {
      id: 'soh-acoustician',
      name: 'Dr. Vilhelm Jordan',
      role: 'Acoustic Engineer',
      location: 'Concert Hall Stalls',
      thought: 'Notice how the birch clouds reflect early treble straight to the upper balcony!',
      x: 695,
      y: PODIUM_Y - 22,
      facing: 1,
      walkPhase: 0.4,
      coatColor: '#566857',
      hatStyle: 'none',
    },
    {
      id: 'soh-conductor',
      name: 'Maestro Willem',
      role: 'Symphony Conductor',
      location: 'Concert Hall Podium',
      thought: 'Crescendo through the strings—now let the Grand Organ thunder!',
      x: 845,
      y: PODIUM_Y - 38,
      facing: 1,
      walkPhase: 0,
      coatColor: '#242429',
      hatStyle: 'none',
    },
    {
      id: 'soh-soprano',
      name: 'Dame Joan',
      role: 'Opera Soprano',
      location: 'Opera Theatre Stage',
      thought: 'Warm acoustics, crimson curtains, and the revolving drum waiting below!',
      x: 1350,
      y: PODIUM_Y - 24,
      facing: 1,
      walkPhase: 0,
      coatColor: '#993445',
      hatStyle: 'none',
    },
    {
      id: 'soh-machinist',
      name: 'Arthur McKay',
      role: 'Understage Machinist',
      location: 'Stage Machinery Pit',
      thought: 'Hydraulic pressure steady—raising Act II scenery onto the turntable!',
      x: 1565,
      y: 912,
      facing: -1,
      walkPhase: 1.1,
      coatColor: '#485b6e',
      hatStyle: 'cap',
      hatColor: '#2b3642',
      holdingProp: 'wrench',
    },
    {
      id: 'soh-cooling-tech',
      name: 'Clara Vance',
      role: 'Harbour Cooling Technician',
      location: 'Seawater Heat-Exchange Vault',
      thought: '18°C harbour intake flowing smoothly through the titanium chillers.',
      x: 560,
      y: 912,
      facing: 1,
      walkPhase: 0.7,
      coatColor: '#3a6c78',
      hatStyle: 'cap',
      hatColor: '#264852',
      holdingProp: 'wrench',
    },
  ];
}

function drawHarbourBridge(ctx: CanvasRenderingContext2D, nightGala: boolean) {
  ctx.save();
  const baseColor = nightGala ? 'rgba(65, 86, 108, 0.75)' : 'rgba(116, 134, 140, 0.48)';
  const pylonColor = nightGala ? '#394959' : '#aebbc0';
  const deckY = 562;
  const x1 = 125;
  const x2 = 575;
  const midX = (x1 + x2) / 2;

  // Distant city skyline silhouettes
  ctx.fillStyle = nightGala ? 'rgba(30, 42, 56, 0.7)' : 'rgba(155, 166, 164, 0.35)';
  const towers = [
    [55, 515, 24, 75],
    [88, 495, 22, 95],
    [122, 520, 26, 70],
    [168, 488, 28, 102],
    [210, 508, 20, 82],
    [435, 504, 24, 86],
    [472, 482, 26, 108],
    [515, 512, 22, 78],
  ];
  for (const [tx, ty, tw, th] of towers) {
    ctx.fillRect(tx, ty, tw, th);
    if (nightGala) {
      ctx.fillStyle = 'rgba(247, 212, 132, 0.5)';
      for (let wy = ty + 8; wy < ty + th - 12; wy += 10) {
        ctx.fillRect(tx + 5, wy, 3, 4);
        ctx.fillRect(tx + tw - 8, wy, 3, 4);
      }
      ctx.fillStyle = 'rgba(30, 42, 56, 0.7)';
    }
  }

  // Steel Arch (upper & lower chords)
  ctx.strokeStyle = baseColor;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(x1, deckY);
  ctx.quadraticCurveTo(midX, 378, x2, deckY);
  ctx.stroke();

  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(x1 + 12, deckY + 4);
  ctx.quadraticCurveTo(midX, 418, x2 - 12, deckY + 4);
  ctx.stroke();

  // Vertical hangers & arch bracing
  ctx.lineWidth = 1.1;
  const steps = 16;
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const bx = x1 + (x2 - x1) * t;
    const upperY = (1 - t) * (1 - t) * deckY + 2 * (1 - t) * t * 378 + t * t * deckY;
    const lowerY = (1 - t) * (1 - t) * (deckY + 4) + 2 * (1 - t) * t * 418 + t * t * (deckY + 4);
    ctx.beginPath();
    ctx.moveTo(bx, lowerY);
    ctx.lineTo(bx, deckY);
    ctx.moveTo(bx, upperY);
    ctx.lineTo(bx, lowerY);
    ctx.stroke();
  }

  // Road deck
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(45, deckY);
  ctx.lineTo(645, deckY);
  ctx.stroke();

  // Twin granite pylons
  ctx.fillStyle = pylonColor;
  ctx.strokeStyle = nightGala ? 'rgba(20, 28, 36, 0.7)' : 'rgba(51, 40, 31, 0.35)';
  ctx.lineWidth = 1.2;
  ctx.fillRect(x1 - 14, 494, 24, 96);
  ctx.strokeRect(x1 - 14, 494, 24, 96);
  ctx.fillRect(x2 - 10, 494, 24, 96);
  ctx.strokeRect(x2 - 10, 494, 24, 96);

  // Subtle bridge lights at night
  if (nightGala) {
    ctx.fillStyle = 'rgba(255, 220, 140, 0.85)';
    for (let i = 1; i < steps; i += 2) {
      const t = i / steps;
      const bx = x1 + (x2 - x1) * t;
      const upperY = (1 - t) * (1 - t) * deckY + 2 * (1 - t) * t * 378 + t * t * deckY;
      ctx.beginPath();
      ctx.arc(bx, upperY, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawSydneyFerry(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dir: 1 | -1,
  elapsed: number,
  nightGala: boolean
) {
  ctx.save();
  const bob = Math.sin(elapsed * 2.2) * 1.8;
  ctx.translate(x, y + bob);
  ctx.scale(dir, 1);

  // Wake ripples
  ctx.strokeStyle = 'rgba(255, 251, 240, 0.55)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-75, 4);
  ctx.quadraticCurveTo(-92, 6, -112, 3);
  ctx.stroke();

  // Classic Sydney emerald green double-ended hull
  ctx.fillStyle = '#2d684f';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-62, -6);
  ctx.lineTo(62, -6);
  ctx.lineTo(52, 8);
  ctx.lineTo(-52, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cream deckhouse
  ctx.fillStyle = '#f3ebd8';
  ctx.fillRect(-42, -20, 84, 14);
  ctx.strokeRect(-42, -20, 84, 14);

  // Upper wheelhouse & bridge
  ctx.fillStyle = '#e7ddc6';
  ctx.fillRect(-26, -30, 52, 10);
  ctx.strokeRect(-26, -30, 52, 10);

  // Yellow-gold trim stripe
  ctx.fillStyle = '#d49d42';
  ctx.fillRect(-55, -8, 110, 3);

  // Cabin windows
  ctx.fillStyle = nightGala ? '#ffd97a' : '#4a6875';
  for (let wx = -36; wx <= 30; wx += 11) {
    ctx.fillRect(wx, -17, 7, 7);
  }
  for (let wx = -20; wx <= 14; wx += 11) {
    ctx.fillRect(wx, -27, 7, 5);
  }

  // Mast & navigation light
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, -30);
  ctx.lineTo(0, -42);
  ctx.stroke();

  if (nightGala) {
    ctx.fillStyle = 'rgba(255, 232, 150, 0.9)';
    ctx.beginPath();
    ctx.arc(0, -43, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 215, 115, 0.18)';
    ctx.beginPath();
    ctx.arc(0, -14, 48, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawShellOuter(
  ctx: CanvasRenderingContext2D,
  pts: {
    baseLeftX: number;
    baseRightX: number;
    baseY: number;
    apexX: number;
    apexY: number;
    ctrlLeftX: number;
    ctrlLeftY: number;
    ctrlRightX: number;
    ctrlRightY: number;
  },
  nightGala: boolean,
  shadowShift = 0
) {
  ctx.save();
  const grad = ctx.createLinearGradient(pts.baseLeftX, pts.apexY, pts.baseRightX, pts.baseY);
  if (nightGala) {
    grad.addColorStop(0, '#ded6c5');
    grad.addColorStop(0.55, '#c7bead');
    grad.addColorStop(1, '#a99f8e');
  } else {
    grad.addColorStop(0, '#f7f1e4');
    grad.addColorStop(0.55, '#ebe2cf');
    grad.addColorStop(1, '#d8ccb4');
  }

  ctx.fillStyle = grad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.9;

  ctx.beginPath();
  ctx.moveTo(pts.baseLeftX, pts.baseY);
  ctx.quadraticCurveTo(pts.ctrlLeftX, pts.ctrlLeftY, pts.apexX, pts.apexY);
  ctx.quadraticCurveTo(pts.ctrlRightX, pts.ctrlRightY, pts.baseRightX, pts.baseY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Subtle curved Swedish tile rib seams along the shell exterior
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = nightGala ? 'rgba(65, 55, 45, 0.22)' : 'rgba(95, 78, 58, 0.18)';
  ctx.lineWidth = 1;
  const midBaseX = (pts.baseLeftX + pts.baseRightX) * 0.5 + shadowShift;
  for (let i = 1; i <= 5; i++) {
    const t = i / 6;
    const bx = pts.baseLeftX + (pts.baseRightX - pts.baseLeftX) * t;
    const cx = (bx + pts.apexX) * 0.5 + (bx - midBaseX) * 0.12;
    const cy = (pts.baseY + pts.apexY) * 0.52;
    ctx.beginPath();
    ctx.moveTo(bx, pts.baseY);
    ctx.quadraticCurveTo(cx, cy, pts.apexX, pts.apexY);
    ctx.stroke();
  }
  ctx.restore();

  ctx.restore();
}

function drawCutawayShellRibs(
  ctx: CanvasRenderingContext2D,
  pedestalX: number,
  pedestalY: number,
  apexX: number,
  apexY: number,
  fanRightX: number,
  fanRightY: number,
  ribCount: number
) {
  ctx.save();
  // Recessed concrete vault shadow behind ribs
  const soffitGrad = ctx.createLinearGradient(pedestalX, apexY, fanRightX, pedestalY);
  soffitGrad.addColorStop(0, '#5a4e42');
  soffitGrad.addColorStop(0.55, '#786858');
  soffitGrad.addColorStop(1, '#988774');

  ctx.fillStyle = soffitGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(pedestalX, pedestalY);
  ctx.quadraticCurveTo((pedestalX + apexX) * 0.5 - 35, (pedestalY + apexY) * 0.45, apexX, apexY);
  ctx.quadraticCurveTo((apexX + fanRightX) * 0.5 + 25, (apexY + fanRightY) * 0.5, fanRightX, fanRightY);
  ctx.lineTo(pedestalX + 42, pedestalY);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Clip inside vault cavity to draw crisp fanning precast ribs
  ctx.clip();

  // Fanning precast concrete arch ribs (#cfc4b0) springing from concrete pedestal
  for (let i = 0; i < ribCount; i++) {
    const t = i / (ribCount - 1);
    const tipX = apexX + (fanRightX - apexX) * t;
    const tipY = apexY + (fanRightY - apexY) * (t * t * 0.85 + t * 0.15);
    const ctrlX = (pedestalX + tipX) * 0.5 - 12 + t * 28;
    const ctrlY = (pedestalY + tipY) * 0.45 + t * 18;

    ctx.strokeStyle = '#cfc4b0';
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(pedestalX + 12, pedestalY - 4);
    ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
    ctx.stroke();

    // Ink outline of each concrete rib
    ctx.strokeStyle = 'rgba(51, 40, 31, 0.7)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(pedestalX + 9, pedestalY - 4);
    ctx.quadraticCurveTo(ctrlX - 3, ctrlY - 2, tipX - 2, tipY);
    ctx.stroke();
  }

  // Horizontal precast segment joint arcs (post-tensioned voussoirs!)
  ctx.strokeStyle = 'rgba(51, 40, 31, 0.28)';
  ctx.lineWidth = 1;
  for (let r = 90; r <= 390; r += 55) {
    ctx.beginPath();
    ctx.arc(pedestalX + 12, pedestalY, r, -Math.PI * 0.58, -Math.PI * 0.05);
    ctx.stroke();
  }

  // Massive concrete pedestal shoe at the springing point
  ctx.fillStyle = '#bfb39e';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(pedestalX - 8, pedestalY);
  ctx.lineTo(pedestalX + 52, pedestalY);
  ctx.lineTo(pedestalX + 34, pedestalY - 38);
  ctx.lineTo(pedestalX + 4, pedestalY - 38);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawGlassCurtainWall(
  ctx: CanvasRenderingContext2D,
  topX: number,
  topY: number,
  bottomOuterX: number,
  bottomInnerX: number,
  bottomY: number,
  nightGala: boolean
) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(topX, topY);
  ctx.lineTo(bottomInnerX, bottomY);
  ctx.lineTo(bottomOuterX, bottomY);
  ctx.closePath();

  const grad = ctx.createLinearGradient(topX, topY, bottomOuterX, bottomY);
  if (nightGala) {
    grad.addColorStop(0, 'rgba(255, 212, 128, 0.72)');
    grad.addColorStop(0.6, 'rgba(242, 179, 86, 0.58)');
    grad.addColorStop(1, 'rgba(220, 145, 65, 0.45)');
  } else {
    grad.addColorStop(0, 'rgba(182, 212, 218, 0.55)');
    grad.addColorStop(0.6, 'rgba(155, 192, 200, 0.42)');
    grad.addColorStop(1, 'rgba(218, 232, 230, 0.5)');
  }
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Fanning bronze-steel mullions
  ctx.strokeStyle = nightGala ? '#4a3520' : '#4a433b';
  ctx.lineWidth = 1.5;
  const mullionCount = 6;
  for (let i = 1; i < mullionCount; i++) {
    const t = i / mullionCount;
    const mx = bottomOuterX + (bottomInnerX - bottomOuterX) * t;
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.lineTo(mx, bottomY);
    ctx.stroke();
  }

  // Horizontal transom bars
  ctx.lineWidth = 1;
  for (let row = 1; row <= 4; row++) {
    const t = row / 5;
    const y = topY + (bottomY - topY) * t;
    const lx = topX + (bottomOuterX - topX) * t;
    const rx = topX + (bottomInnerX - topX) * t;
    ctx.beginPath();
    ctx.moveTo(lx, y);
    ctx.lineTo(rx, y);
    ctx.stroke();
  }

  ctx.restore();
}

function drawConcertHallOrgan(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, nightGala: boolean) {
  ctx.save();
  // Organ timber casework
  ctx.fillStyle = '#6f482f';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.fillRect(x, y + h - 38, w, 38);
  ctx.strokeRect(x, y + h - 38, w, 38);

  // Geometric brushed-tin & brass organ pipe towers (representing 10,154 pipes)
  const pipeCount = 21;
  const pipeW = (w - 8) / pipeCount;
  for (let i = 0; i < pipeCount; i++) {
    const px = x + 4 + i * pipeW;
    // Symmetrical organ crest height profile
    const centerDist = Math.abs(i - (pipeCount - 1) / 2) / ((pipeCount - 1) / 2);
    const towerWave = Math.abs(Math.sin((i / (pipeCount - 1)) * Math.PI * 3));
    const ph = h * (0.42 + (1 - centerDist) * 0.35 + towerWave * 0.22);
    const py = y + h - 38 - ph;

    ctx.fillStyle = i % 5 === 2 ? '#c99c52' : '#cfc9bc';
    ctx.fillRect(px + 0.5, py, Math.max(2.2, pipeW - 1.2), ph);
    ctx.strokeStyle = 'rgba(51, 40, 31, 0.55)';
    ctx.lineWidth = 0.7;
    ctx.strokeRect(px + 0.5, py, Math.max(2.2, pipeW - 1.2), ph);
  }

  // Organ console glowing lamp
  ctx.fillStyle = nightGala ? '#ffd97d' : '#f2d99b';
  ctx.fillRect(x + w * 0.35, y + h - 24, w * 0.3, 6);
  ctx.restore();
}

function drawAcousticCloudsAndRays(
  ctx: CanvasRenderingContext2D,
  acousticsActive: boolean,
  elapsed: number,
  nightGala: boolean
) {
  ctx.save();

  // 5 suspended curved Australian birch-plywood acoustic clouds (#d9b37c)
  const clouds = [
    { x: 755, y: 405, rx: 32, ry: 8 },
    { x: 808, y: 392, rx: 36, ry: 9 },
    { x: 865, y: 386, rx: 38, ry: 9 },
    { x: 920, y: 396, rx: 34, ry: 8 },
    { x: 965, y: 412, rx: 28, ry: 7 },
  ];

  // Suspension cables up to the concrete shell vault
  ctx.strokeStyle = 'rgba(51, 40, 31, 0.45)';
  ctx.lineWidth = 1;
  for (const c of clouds) {
    ctx.beginPath();
    ctx.moveTo(c.x - c.rx * 0.5, c.y);
    ctx.lineTo(c.x - c.rx * 0.4, c.y - 78);
    ctx.moveTo(c.x + c.rx * 0.5, c.y);
    ctx.lineTo(c.x + c.rx * 0.4, c.y - 72);
    ctx.stroke();
  }

  // Birch cloud dishes
  for (const c of clouds) {
    ctx.fillStyle = '#d9b37c';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, c.rx, c.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Inner birch bevel highlight
    ctx.strokeStyle = 'rgba(255, 245, 224, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(c.x, c.y - 1.5, c.rx * 0.72, c.ry * 0.52, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
  }

  // Animated sound-ray waves expanding from stage, bouncing off birch clouds to balcony listeners!
  if (acousticsActive) {
    const stageX = 875;
    const stageY = 602;

    // Expanding concentric sound arcs from orchestra stage
    for (let i = 0; i < 4; i++) {
      const phase = ((elapsed * 0.65 + i * 0.25) % 1);
      const radius = 20 + phase * 185;
      const alpha = (1 - phase) * (nightGala ? 0.65 : 0.45);
      ctx.strokeStyle = `rgba(218, 152, 48, ${alpha})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(stageX, stageY, radius, -Math.PI * 0.92, -Math.PI * 0.12);
      ctx.stroke();
    }

    // Ray reflection paths from Stage -> Birch Cloud -> Upper/Middle Balcony Listeners
    const paths = [
      { cx: 808, cy: 400, lx: 605, ly: 492 },
      { cx: 865, cy: 394, lx: 650, ly: 545 },
      { cx: 920, cy: 403, lx: 715, ly: 590 },
    ];

    ctx.setLineDash([6, 5]);
    ctx.lineDashOffset = -elapsed * 32;
    ctx.lineWidth = 1.8;

    for (const p of paths) {
      ctx.strokeStyle = nightGala ? 'rgba(130, 212, 222, 0.85)' : 'rgba(72, 134, 146, 0.75)';
      ctx.beginPath();
      ctx.moveTo(stageX, stageY);
      ctx.lineTo(p.cx, p.cy);
      ctx.lineTo(p.lx, p.ly);
      ctx.stroke();

      // Tiny reflection spark at the birch cloud
      const pulse = 0.5 + 0.5 * Math.sin(elapsed * 5 + p.cx);
      ctx.fillStyle = `rgba(242, 185, 72, ${0.4 + pulse * 0.5})`;
      ctx.beginPath();
      ctx.arc(p.cx, p.cy, 3.5 + pulse * 1.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.setLineDash([]);
  }

  ctx.restore();
}

function drawSeawaterCoolingPlant(
  ctx: CanvasRenderingContext2D,
  coolingActive: boolean,
  pumpAngle: number,
  elapsed: number
) {
  ctx.save();

  // Basement Plant Room Cutaway Chamber (left sub-podium)
  drawCutawayChamber(ctx, 465, 765, 610, 185, '#ddd4c1', '#95846e');

  // Harbour intake pipe descending into Sydney Harbour water on left (18°C cool blue)
  const drawPipeSegment = (points: [number, number][], color: string, width: number) => {
    ctx.strokeStyle = INK;
    ctx.lineWidth = width + 3;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    points.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.stroke();

    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    points.forEach(([px, py], idx) => (idx === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.stroke();
  };

  const coldColor = coolingActive ? '#4a9cb8' : '#7b99a3';
  const warmColor = coolingActive ? '#cc714c' : '#9c867a';
  const chilledAirColor = coolingActive ? '#6eb8ce' : '#8ea6ad';

  // Submerged Harbour Intake Strainer Cage at (190, 912)
  ctx.fillStyle = '#52656e';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.fillRect(172, 895, 32, 34);
  ctx.strokeRect(172, 895, 32, 34);
  for (let sy = 901; sy < 928; sy += 6) {
    ctx.beginPath();
    ctx.moveTo(175, sy);
    ctx.lineTo(201, sy);
    ctx.stroke();
  }

  // Cool 18°C Seawater Intake Pipe -> Pump -> Titanium Heat Exchanger
  drawPipeSegment(
    [
      [204, 912],
      [485, 912],
      [485, 865],
      [625, 865],
    ],
    coldColor,
    11
  );

  // Warm 24°C Seawater Return Pipe -> Harbour Discharge
  drawPipeSegment(
    [
      [625, 825],
      [430, 825],
      [430, 855],
      [225, 855],
    ],
    warmColor,
    10
  );

  // Chilled Closed-Loop Supply rising silently up to Concert Hall & Opera Theatre underfloor diffusers
  drawPipeSegment(
    [
      [785, 835],
      [965, 835],
      [965, 665],
    ],
    chilledAirColor,
    9
  );
  drawPipeSegment(
    [
      [785, 875],
      [815, 875],
      [815, 665],
    ],
    chilledAirColor,
    8
  );

  // Titanium Plate Heat Exchanger / Chiller Unit (x: 625..785, y: 805..900)
  ctx.fillStyle = '#b9c4c7';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.fillRect(625, 805, 160, 92);
  ctx.strokeRect(625, 805, 160, 92);

  // Vertical titanium heat-exchange plates
  ctx.strokeStyle = '#53646b';
  ctx.lineWidth = 1.3;
  for (let px = 642; px < 775; px += 9) {
    ctx.beginPath();
    ctx.moveTo(px, 813);
    ctx.lineTo(px, 889);
    ctx.stroke();
  }

  // Pump wheel / impeller
  drawGear(ctx, 525, 865, 16, 10, pumpAngle, '#7f9399');
  drawGear(ctx, 885, 835, 13, 8, -pumpAngle * 1.2, '#8fa3a8');

  // Pressure & temperature gauge dial
  ctx.fillStyle = '#fbf7ee';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.arc(605, 795, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#a8362c';
  ctx.beginPath();
  ctx.moveTo(605, 795);
  ctx.lineTo(612, 789);
  ctx.stroke();

  // Animated flow chevrons when cooling loop is active
  if (coolingActive) {
    ctx.strokeStyle = 'rgba(255, 252, 244, 0.85)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    // Intake flow rightwards
    for (let i = 0; i < 4; i++) {
      const fx = 225 + ((elapsed * 75 + i * 65) % 240);
      ctx.beginPath();
      ctx.moveTo(fx - 5, 908);
      ctx.lineTo(fx, 912);
      ctx.lineTo(fx - 5, 916);
      ctx.stroke();
    }
    // Warm discharge leftwards
    for (let i = 0; i < 3; i++) {
      const fx = 415 - ((elapsed * 68 + i * 65) % 175);
      ctx.beginPath();
      ctx.moveTo(fx + 5, 851);
      ctx.lineTo(fx, 855);
      ctx.lineTo(fx + 5, 859);
      ctx.stroke();
    }
    // Chilled supply rising into Concert Hall
    for (let i = 0; i < 3; i++) {
      const fy = 825 - ((elapsed * 55 + i * 55) % 150);
      ctx.beginPath();
      ctx.moveTo(961, fy + 5);
      ctx.lineTo(965, fy);
      ctx.lineTo(969, fy + 5);
      ctx.stroke();
    }
  }

  ctx.restore();
}

function drawRevolvingStageDrum(
  ctx: CanvasRenderingContext2D,
  liftProgress: number,
  spinAngle: number,
  pumpAngle: number
) {
  ctx.save();

  // Deep Cylindrical Pit excavated into sandstone bedrock
  drawCutawayChamber(ctx, 1185, 675, 325, 415, '#524940', '#3d352e');

  // Vertical steel guide rails on left & right walls of shaft
  ctx.fillStyle = '#6f7a80';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.fillRect(1200, 680, 12, 405);
  ctx.strokeRect(1200, 680, 12, 405);
  ctx.fillRect(1484, 680, 12, 405);
  ctx.strokeRect(1484, 680, 12, 405);

  // Understage Machinery & Control Room (to the right of the pit)
  drawCutawayChamber(ctx, 1510, 775, 275, 175, '#e2d7c2', '#8f7d68');
  drawGear(ctx, 1650, 845, 28, 14, pumpAngle * 0.7, '#8d7a64');
  drawGear(ctx, 1702, 875, 19, 10, -pumpAngle * 1.05, '#7c8b91');
  drawGear(ctx, 1605, 882, 16, 9, -pumpAngle * 1.2, '#a3895f');

  // Hydraulic oil pressure tank
  ctx.fillStyle = '#5c757d';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(1725, 815, 36, 95, 8);
  ctx.fill();
  ctx.stroke();

  // Drive shaft connecting machinery room to revolving drum bearing
  ctx.strokeStyle = '#4e565c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(1496, 865);
  ctx.lineTo(1605, 865);
  ctx.stroke();

  // Drum vertical position controlled by liftProgress (0 = deep in pit, 1 = raised near Opera stage)
  const drumTopY = 795 - liftProgress * 72;
  const drumH = 195;
  const drumX = 1232;
  const drumW = 232;

  // Twin Hydraulic Lift Rams supporting the drum from bedrock floor (y = 1085)
  for (const ramX of [1278, 1418]) {
    // Outer hydraulic cylinder
    ctx.fillStyle = '#5b676e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.fillRect(ramX - 10, 965, 20, 120);
    ctx.strokeRect(ramX - 10, 965, 20, 120);

    // Gleaming telescoping piston rod
    ctx.fillStyle = '#d3dbde';
    ctx.fillRect(ramX - 5, drumTopY + drumH, 10, 965 - (drumTopY + drumH));
    ctx.strokeRect(ramX - 5, drumTopY + drumH, 10, 965 - (drumTopY + drumH));
  }

  // Two-Story Revolving Steel Stage Drum
  ctx.fillStyle = '#73828a';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.fillRect(drumX, drumTopY, drumW, drumH);
  ctx.strokeRect(drumX, drumTopY, drumW, drumH);

  // Upper & lower steel deck lattice girders
  drawLatticeGirder(ctx, drumX + 4, drumTopY + 8, drumW - 8, 22, 8, '#3f494f');
  drawLatticeGirder(ctx, drumX + 4, drumTopY + drumH - 28, drumW - 8, 22, 8, '#3f494f');

  // Revolving cylindrical vertical ribs & scenery compartments (3D rotation illusion!)
  ctx.save();
  ctx.beginPath();
  ctx.rect(drumX, drumTopY + 30, drumW, drumH - 58);
  ctx.clip();

  // Dark inner compartment recess
  ctx.fillStyle = '#c8bca6';
  ctx.fillRect(drumX, drumTopY + 30, drumW, drumH - 58);

  const centerX = drumX + drumW * 0.5;
  const radius = drumW * 0.48;

  // Scenic opera prop rotating inside lower drum (mini classical arch & sail prop)
  const propOffset = Math.sin(spinAngle) * 58;
  const propScale = Math.max(0.25, Math.abs(Math.cos(spinAngle)));
  ctx.save();
  ctx.translate(centerX + propOffset, drumTopY + drumH - 32);
  ctx.scale(propScale, 1);
  ctx.fillStyle = '#9e473b';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.fillRect(-26, -55, 52, 55);
  ctx.strokeRect(-26, -55, 52, 55);
  ctx.fillStyle = '#e8dcc4';
  ctx.beginPath();
  ctx.arc(0, -32, 16, Math.PI, 0);
  ctx.lineTo(16, 0);
  ctx.lineTo(-16, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Rotating vertical steel mullions across cylindrical face
  ctx.strokeStyle = '#384147';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 8; i++) {
    const theta = spinAngle + (i * Math.PI) / 4;
    if (Math.cos(theta) > -0.1) {
      const rx = centerX + Math.sin(theta) * radius;
      ctx.beginPath();
      ctx.moveTo(rx, drumTopY + 30);
      ctx.lineTo(rx, drumTopY + drumH - 28);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Top turntable stage deck cap
  ctx.fillStyle = '#9c7853';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.fillRect(drumX - 6, drumTopY - 8, drumW + 12, 10);
  ctx.strokeRect(drumX - 6, drumTopY - 8, drumW + 12, 10);

  ctx.restore();
}

export const sydneyOperaHouseScene: SceneDefinition = {
  id: 'sydney-opera-house',
  title: 'Sydney Opera House',
  shortTitle: 'SYDNEY OPERA HOUSE',
  continent: 'oceania',
  country: 'Australia',
  categories: ['Architecture', 'Acoustics'],
  sortOrder: 50,
  emblemSvg: `<svg viewBox="0 0 180 90" width="100%" height="90" style="display:block"><rect x="0" y="68" width="180" height="22" fill="#7aa0a8"/><rect x="28" y="60" width="124" height="10" fill="#d7cbb4" stroke="#33281f" stroke-width="1.3"/><path d="M40 60 Q48 26 74 14 Q70 42 78 60 Z" fill="#f7f0e2" stroke="#33281f" stroke-width="1.3"/><path d="M68 60 Q78 30 98 20 Q92 46 102 60 Z" fill="#ece2cd" stroke="#33281f" stroke-width="1.2"/><path d="M106 60 Q114 32 134 24 Q130 46 138 60 Z" fill="#f7f0e2" stroke="#33281f" stroke-width="1.3"/><path d="M132 60 Q138 44 152 38 Q148 50 154 60 Z" fill="#e5d9c2" stroke="#33281f" stroke-width="1.1"/></svg>`,
  era: 'Modernist Engineering · 1973',
  location: 'Bennelong Point, Sydney Harbour',
  tagline:
    'Precast ribbed concrete spherical shells, suspended birch acoustic clouds, revolving subterranean stage, and harbour seawater cooling.',
  palette: ['#d4e0e2', '#e8dfd1', '#5a838c'],
  worldWidth: 2200,
  worldHeight: 1250,
  defaultFocus: { x: 1100, y: 640, zoom: 0.72 },
  callouts: CALLOUTS,
  actions: [
    {
      id: 'toggle-stage',
      label: 'Revolve Subterranean Stage',
      description: 'Raise and rotate the two-story cylindrical steel stage drum deep beneath the Opera Theatre.',
      icon: 'stage',
      isActive: (s) => Boolean((s as unknown as SydneyOperaState).stageActive),
    },
    {
      id: 'toggle-acoustics',
      label: 'Concert Hall Acoustic Rays',
      description: 'Trace sound waves expanding from the orchestra and reflecting off suspended birch clouds.',
      icon: 'acoustics',
      isActive: (s) => Boolean((s as unknown as SydneyOperaState).acousticsActive),
    },
    {
      id: 'toggle-cooling',
      label: 'Harbour Seawater Cooling',
      description: 'Illuminate the 18°C Sydney Harbour intake & basement titanium heat-exchange cooling loop.',
      icon: 'cooling',
      isActive: (s) => Boolean((s as unknown as SydneyOperaState).coolingActive),
    },
    {
      id: 'toggle-night',
      label: 'Harbour Evening Gala',
      description: 'Switch to twilight gala lighting across the glass curtain walls, concert halls, and ferry.',
      icon: 'night',
      isActive: (s) => Boolean((s as unknown as SydneyOperaState).nightGala),
    },
  ],
  createState: () => {
    const state: SydneyOperaState = {
      stageActive: true,
      stageLiftProgress: 0.35,
      stageLiftTarget: 0.9,
      stageSpinAngle: 0,
      acousticsActive: true,
      coolingActive: true,
      nightGala: false,
      ferryX: 255,
      ferryDir: 1,
      pumpAngle: 0,
      people: createPeople(),
    };
    return state as unknown as Record<string, unknown>;
  },
  triggerAction: (raw, actionId) => {
    const s = raw as unknown as SydneyOperaState;
    if (actionId === 'toggle-stage') {
      s.stageActive = !s.stageActive;
      s.stageLiftTarget = s.stageActive ? 0.92 : 0.12;
      soundEngine.playBoom();
    } else if (actionId === 'toggle-acoustics') {
      s.acousticsActive = !s.acousticsActive;
      soundEngine.playBell();
    } else if (actionId === 'toggle-cooling') {
      s.coolingActive = !s.coolingActive;
      soundEngine.playSteam();
    } else if (actionId === 'toggle-night') {
      s.nightGala = !s.nightGala;
      soundEngine.playClick();
    }
  },
  getPeople: (raw) => (raw as unknown as SydneyOperaState).people,
  update: (raw, dt, elapsed) => {
    const s = raw as unknown as SydneyOperaState;

    // Smooth hydraulic lift movement & drum rotation
    s.stageLiftProgress += (s.stageLiftTarget - s.stageLiftProgress) * Math.min(1, dt * 1.8);
    if (s.stageActive) {
      s.stageSpinAngle += dt * 0.55;
      s.pumpAngle += dt * 2.2;
    } else if (s.coolingActive) {
      s.pumpAngle += dt * 1.4;
    }

    // Gliding Sydney Harbour ferry
    s.ferryX += s.ferryDir * 16 * dt;
    if (s.ferryX > 365) {
      s.ferryX = 365;
      s.ferryDir = -1;
    } else if (s.ferryX < 110) {
      s.ferryX = 110;
      s.ferryDir = 1;
    }

    // Subtle character idle motion & dynamic thoughts
    for (const p of s.people) {
      if (p.id === 'soh-utzon') {
        p.x = 408 + Math.sin(elapsed * 0.35) * 14;
        p.walkPhase += Math.abs(Math.cos(elapsed * 0.35)) * dt * 2.2;
        p.thought = s.nightGala
          ? 'The glazed shells catch the harbour moonlight just as I dreamed!'
          : 'Every shell curves from the same 75-meter sphere—like segments peeled from one orange.';
      } else if (p.id === 'soh-acoustician') {
        p.thought = s.acousticsActive
          ? 'Look at those clean early reflections bouncing off the birch clouds!'
          : 'Toggle the acoustic rays to inspect how the birch ceiling shapes sound.';
      } else if (p.id === 'soh-machinist') {
        p.thought = s.stageActive
          ? 'Hydraulic rams lifting and rotating the steel drum cleanly into position.'
          : 'Revolving stage drum parked in the sandstone pit on standby.';
      } else if (p.id === 'soh-cooling-tech') {
        p.thought = s.coolingActive
          ? '18°C harbour intake circulating quietly—no rooftop cooling towers needed!'
          : 'Seawater intake throttled down to low-flow standby.';
      } else if (p.id === 'soh-soprano') {
        p.y = PODIUM_Y - 24 + (s.stageActive ? Math.sin(elapsed * 2.5) * 0.8 : 0);
      }
    }
  },
  draw: (ctx, raw, elapsed, options) => {
    const s = raw as unknown as SydneyOperaState;

    // 1. PARCHMENT OR TWILIGHT SKY
    if (s.nightGala) {
      drawPaperSky(ctx, 2200, 760, '#182432', '#26394d', '#3e5466');
      // Twinkling evening stars & crescent moon
      ctx.save();
      for (let i = 0; i < 42; i++) {
        const sx = ((i * 211 + 43) % 2100) + 50;
        const sy = ((i * 97 + 29) % 360) + 25;
        const twinkle = 0.35 + 0.55 * Math.sin(elapsed * 2.1 + i);
        ctx.fillStyle = `rgba(255, 245, 214, ${twinkle})`;
        ctx.beginPath();
        ctx.arc(sx, sy, i % 4 === 0 ? 1.8 : 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      // Crescent moon
      ctx.fillStyle = '#f8e9be';
      ctx.beginPath();
      ctx.arc(1930, 128, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1b2838';
      ctx.beginPath();
      ctx.arc(1940, 122, 21, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      drawPaperSky(ctx, 2200, 760, '#cddde0', '#e3e4d7', '#f2ead9');
    }

    // Drifting coastal clouds
    const cloudAlpha = s.nightGala ? 0.12 : 0.48;
    drawCloud(ctx, ((elapsed * 7 + 180) % 2400) - 180, 130, 1.05, cloudAlpha);
    drawCloud(ctx, ((elapsed * 5 + 1080) % 2400) - 180, 165, 0.88, cloudAlpha * 0.85);
    drawCloud(ctx, ((elapsed * 6 + 1720) % 2400) - 180, 118, 1.15, cloudAlpha * 0.9);

    // 2. DISTANT SYDNEY HARBOUR BRIDGE & SKYLINE
    drawHarbourBridge(ctx, s.nightGala);

    // 3. SYDNEY HARBOUR SURFACE WATER BAND (background harbour + left/right foreshore)
    if (s.nightGala) {
      drawWaterBand(ctx, 0, 588, 2200, 170, elapsed, '#375461', '#223a47');
    } else {
      drawWaterBand(ctx, 0, 588, 2200, 170, elapsed, '#a3bfc2', '#7b9da3');
    }

    // Gliding Sydney Ferry on left harbour
    drawSydneyFerry(ctx, s.ferryX, 668, s.ferryDir, elapsed, s.nightGala);

    // Subtle distant sailboat on right harbour
    ctx.save();
    const sailX = 1990 + Math.sin(elapsed * 0.3) * 28;
    const sailY = 665 + Math.sin(elapsed * 2) * 1.5;
    ctx.fillStyle = '#f5eedf';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(sailX, sailY - 34);
    ctx.lineTo(sailX + 16, sailY - 4);
    ctx.lineTo(sailX, sailY - 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#73543b';
    ctx.fillRect(sailX - 10, sailY - 4, 24, 5);
    ctx.restore();

    // 4. DEEP HARBOUR WATER CUTAWAY (Left & Right) + HAWKESBURY SANDSTONE BEDROCK
    // Deep harbour water cutaway left (x: 0..455) & right (x: 1865..2200)
    const deepTop = s.nightGala ? '#24414f' : '#6c959e';
    const deepBot = s.nightGala ? '#162933' : '#4a707a';
    drawWaterBand(ctx, 0, WATER_Y, 455, 235, elapsed, deepTop, deepBot);
    drawWaterBand(ctx, 1865, WATER_Y, 335, 235, elapsed, deepTop, deepBot);

    // Sydney Sandstone Bedrock strata across the bottom (y: 960..1250, stepping up under podium)
    ctx.save();
    const rockGrad = ctx.createLinearGradient(0, 950, 0, 1250);
    rockGrad.addColorStop(0, '#b59a74');
    rockGrad.addColorStop(0.5, '#997f5c');
    rockGrad.addColorStop(1, '#786145');
    ctx.fillStyle = rockGrad;
    ctx.beginPath();
    ctx.moveTo(0, 965);
    ctx.lineTo(445, 965);
    ctx.lineTo(465, 950);
    ctx.lineTo(1180, 950);
    ctx.lineTo(1185, 1090);
    ctx.lineTo(1515, 1090);
    ctx.lineTo(1520, 950);
    ctx.lineTo(1865, 950);
    ctx.lineTo(1895, 975);
    ctx.lineTo(2200, 975);
    ctx.lineTo(2200, 1250);
    ctx.lineTo(0, 1250);
    ctx.closePath();
    ctx.fill();

    // Sandstone geological strata lines
    ctx.strokeStyle = 'rgba(51, 40, 31, 0.2)';
    ctx.lineWidth = 1.2;
    for (let sy = 1005; sy < 1230; sy += 28) {
      ctx.beginPath();
      ctx.moveTo(0, sy);
      for (let sx = 0; sx <= 2200; sx += 110) {
        ctx.lineTo(sx, sy + Math.sin(sx * 0.015 + sy) * 5);
      }
      ctx.stroke();
    }
    ctx.restore();

    // 5. BENNELONG POINT MONUMENTAL GRANITE PODIUM & CAISSON PIERS
    // Supporting concrete piers resting on sandstone bedrock
    for (const pierX of [485, 1105, 1795]) {
      drawMasonryRect(ctx, pierX, 745, 58, 215, '#aba08e', 18, 32);
    }

    // Main Granite Podium Slab & Subterranean Cutaway Frame
    drawMasonryRect(ctx, 445, PODIUM_Y, 1425, 105, '#cfc3ae', 16, 36);

    // Monumental Forecourt Granite Steps on left approach (x: 350..460, descending toward harbour)
    ctx.save();
    ctx.fillStyle = '#d9ceb8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    for (let step = 0; step < 8; step++) {
      const sx = 355 + step * 12;
      const sy = PODIUM_Y + 72 - step * 9;
      ctx.fillRect(sx, sy, 105 - step * 8, 10);
      ctx.strokeRect(sx, sy, 105 - step * 8, 10);
    }
    // Lower harbour seawall & promenade cap
    drawMasonryRect(ctx, 320, WATER_Y - 12, 135, 232, '#bfb29c', 16, 30);
    ctx.restore();

    // 6. SUBTERRANEAN CUTAWAYS BENEATH PODIUM
    drawSeawaterCoolingPlant(ctx, s.coolingActive, s.pumpAngle, elapsed);
    drawRevolvingStageDrum(ctx, s.stageLiftProgress, s.stageSpinAngle, s.pumpAngle);

    // 7. RIGHT SMALLER SHELL PAVILION (Bennelong Restaurant Shells, x: 1735..1870)
    drawShellOuter(
      ctx,
      {
        baseLeftX: 1735,
        baseRightX: 1850,
        baseY: PODIUM_Y,
        apexX: 1825,
        apexY: 508,
        ctrlLeftX: 1748,
        ctrlLeftY: 552,
        ctrlRightX: 1848,
        ctrlRightY: 585,
      },
      s.nightGala
    );
    drawShellOuter(
      ctx,
      {
        baseLeftX: 1780,
        baseRightX: 1868,
        baseY: PODIUM_Y,
        apexX: 1856,
        apexY: 555,
        ctrlLeftX: 1796,
        ctrlLeftY: 588,
        ctrlRightX: 1868,
        ctrlRightY: 608,
      },
      s.nightGala
    );

    // 8. CONCERT HALL & OPERA THEATRE SHELL VAULTS + CUTAWAY CONCRETE RIBS
    // Back overlapping shells of Concert Hall (Left Cluster)
    drawShellOuter(
      ctx,
      {
        baseLeftX: 980,
        baseRightX: 1170,
        baseY: PODIUM_Y,
        apexX: 1142,
        apexY: 325,
        ctrlLeftX: 1005,
        ctrlLeftY: 430,
        ctrlRightX: 1168,
        ctrlRightY: 485,
      },
      s.nightGala
    );
    drawShellOuter(
      ctx,
      {
        baseLeftX: 495,
        baseRightX: 730,
        baseY: PODIUM_Y,
        apexX: 650,
        apexY: 345,
        ctrlLeftX: 505,
        ctrlLeftY: 455,
        ctrlRightX: 715,
        ctrlRightY: 485,
      },
      s.nightGala
    );
    // Tallest Main Concert Hall Shell exterior back edge
    drawShellOuter(
      ctx,
      {
        baseLeftX: 575,
        baseRightX: 1085,
        baseY: PODIUM_Y,
        apexX: 855,
        apexY: 202,
        ctrlLeftX: 615,
        ctrlLeftY: 315,
        ctrlRightX: 1035,
        ctrlRightY: 365,
      },
      s.nightGala
    );

    // Cutaway Front Exposure of Concert Hall Precast Concrete Ribs!
    drawCutawayShellRibs(ctx, 595, PODIUM_Y, 855, 222, 1065, 515, 9);

    // Back overlapping shells of Opera Theatre (Right Cluster)
    drawShellOuter(
      ctx,
      {
        baseLeftX: 1525,
        baseRightX: 1725,
        baseY: PODIUM_Y,
        apexX: 1692,
        apexY: 382,
        ctrlLeftX: 1550,
        ctrlLeftY: 465,
        ctrlRightX: 1722,
        ctrlRightY: 515,
      },
      s.nightGala
    );
    drawShellOuter(
      ctx,
      {
        baseLeftX: 1190,
        baseRightX: 1645,
        baseY: PODIUM_Y,
        apexX: 1418,
        apexY: 272,
        ctrlLeftX: 1225,
        ctrlLeftY: 375,
        ctrlRightX: 1605,
        ctrlRightY: 425,
      },
      s.nightGala
    );

    // Cutaway Front Exposure of Opera Theatre Precast Concrete Ribs!
    drawCutawayShellRibs(ctx, 1215, PODIUM_Y, 1418, 290, 1615, 535, 8);

    // 9. CONCERT HALL INTERIOR CUTAWAY (x: 565..1075, y: 390..665)
    ctx.save();
    // Concert hall rear wall & warm timber acoustic paneling
    const hallBg = s.nightGala ? '#4a3525' : '#dfd2ba';
    drawCutawayChamber(ctx, 575, 445, 505, 220, hallBg, '#7d5336');

    // Warm golden ambient glow inside concert hall at night
    if (s.nightGala) {
      const glow = ctx.createRadialGradient(840, 520, 40, 840, 520, 290);
      glow.addColorStop(0, 'rgba(255, 212, 122, 0.34)');
      glow.addColorStop(1, 'rgba(255, 190, 90, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(575, 445, 505, 220);
    }

    // Grand Pipe Organ (10,154 Pipes!) on rear-right wall of Concert Hall
    drawConcertHallOrgan(ctx, 972, 395, 100, 175, s.nightGala);

    // Orchestra Stage Platform & Tiered Timber Choir/Orchestra Risers (x: 825..975)
    ctx.fillStyle = '#a87447';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.fillRect(822, 622, 152, 43);
    ctx.strokeRect(822, 622, 152, 43);
    // Orchestra musicians & music stands
    for (let mx = 875; mx <= 955; mx += 20) {
      ctx.fillStyle = '#2b2420';
      ctx.beginPath();
      ctx.arc(mx, 608, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(mx - 3, 611, 6, 11);
      // Music stand
      ctx.strokeStyle = '#3d3024';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(mx - 6, 622);
      ctx.lineTo(mx - 6, 610);
      ctx.lineTo(mx - 10, 607);
      ctx.stroke();
    }

    // Tiered Australian Brush-Box Timber Auditorium Seating (#8c593b)
    ctx.fillStyle = '#8c593b';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    for (let tier = 0; tier < 5; tier++) {
      const tx = 582 + tier * 42;
      const ty = 505 + tier * 28;
      const tw = 225 - tier * 38;
      ctx.fillRect(tx, ty, tw, 16);
      ctx.strokeRect(tx, ty, tw, 16);
      // Tiny seated concertgoers
      for (let lx = tx + 10; lx < tx + tw - 8; lx += 18) {
        ctx.fillStyle = lx % 36 === 0 ? '#4d5d6b' : '#69473e';
        ctx.beginPath();
        ctx.arc(lx, ty - 4, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#8c593b';
    }

    // Suspended Curved Birch-Plywood Acoustic Clouds & Sound Rays!
    drawAcousticCloudsAndRays(ctx, s.acousticsActive, elapsed, s.nightGala);
    ctx.restore();

    // 10. OPERA THEATRE INTERIOR CUTAWAY (x: 1215..1670, y: 455..665)
    ctx.save();
    drawCutawayChamber(
      ctx,
      1220,
      465,
      445,
      200,
      s.nightGala ? '#422c2b' : '#d6c7b2',
      '#694233'
    );

    if (s.nightGala) {
      const operaGlow = ctx.createRadialGradient(1365, 560, 30, 1365, 560, 220);
      operaGlow.addColorStop(0, 'rgba(255, 204, 118, 0.35)');
      operaGlow.addColorStop(1, 'rgba(255, 175, 85, 0)');
      ctx.fillStyle = operaGlow;
      ctx.fillRect(1220, 465, 445, 200);
    }

    // Painted stage backdrop & crimson proscenium velvet curtains
    ctx.fillStyle = '#4e6c78';
    ctx.fillRect(1245, 495, 195, 145);
    // Painted backdrop hills
    ctx.fillStyle = '#738f7e';
    ctx.beginPath();
    ctx.moveTo(1245, 640);
    ctx.quadraticCurveTo(1310, 565, 1440, 640);
    ctx.fill();

    // Crimson proscenium velvet curtains (#8f322c)
    ctx.fillStyle = '#8f322c';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.fillRect(1224, 472, 26, 172);
    ctx.strokeRect(1224, 472, 26, 172);
    ctx.fillRect(1425, 472, 26, 172);
    ctx.strokeRect(1425, 472, 26, 172);
    // Top valance
    ctx.beginPath();
    ctx.moveTo(1224, 472);
    ctx.lineTo(1451, 472);
    ctx.lineTo(1451, 498);
    ctx.quadraticCurveTo(1338, 514, 1224, 498);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Opera stage deck (connected to revolving drum below!)
    ctx.fillStyle = '#9c7853';
    ctx.fillRect(1225, 640, 225, 24);
    ctx.strokeRect(1225, 640, 225, 24);

    // Recessed Orchestra Pit (x: 1452..1512)
    ctx.fillStyle = '#3c3028';
    ctx.fillRect(1452, 636, 62, 28);
    ctx.strokeRect(1452, 636, 62, 28);

    // Tiered Opera Balcony & Stalls (x: 1520..1660)
    ctx.fillStyle = '#7c3c36';
    for (let tier = 0; tier < 4; tier++) {
      const tx = 1524 + tier * 10;
      const ty = 528 + tier * 30;
      const tw = 132 - tier * 10;
      ctx.fillRect(tx, ty, tw, 15);
      ctx.strokeRect(tx, ty, tw, 15);
    }
    ctx.restore();

    // 11. GLASS CURTAIN WALL MULLIONS (Harbour ends of Concert Hall & Opera Theatre)
    drawGlassCurtainWall(ctx, 560, 422, 488, 575, PODIUM_Y, s.nightGala);
    drawGlassCurtainWall(ctx, 1665, 462, 1742, 1658, PODIUM_Y, s.nightGala);

    // 12. SUBTLE GEOMETRIC DASHED "CONCEPTUAL SPHERE" OVERLAY (Utzon's 75m Spherical Solution)
    ctx.save();
    const sphereCenterX = 1120;
    const sphereCenterY = 905;
    const sphereR = 710;
    ctx.strokeStyle = s.nightGala ? 'rgba(232, 208, 158, 0.32)' : 'rgba(116, 82, 46, 0.34)';
    ctx.lineWidth = 1.3;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(sphereCenterX, sphereCenterY, sphereR, -Math.PI * 0.84, -Math.PI * 0.16);
    ctx.stroke();

    // Radial construction lines from sphere center toward shell crowns
    ctx.lineWidth = 0.9;
    ctx.setLineDash([4, 6]);
    for (const [ax, ay] of [
      [855, 202],
      [1418, 272],
    ]) {
      ctx.beginPath();
      ctx.moveTo(sphereCenterX, sphereCenterY);
      ctx.lineTo(ax, ay);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();

    // 13. ANIMATED PEOPLE
    for (const p of s.people) {
      drawPerson(ctx, p, options.followedPersonId === p.id, options.hoveredPersonId === p.id);
    }

    // 14. WORLD LABELS & NUMBERED CALLOUT BADGES
    if (options.showLabels) {
      drawWorldLabel(ctx, 'SYDNEY HARBOUR BRIDGE', 350, 355, 13);
      drawWorldLabel(ctx, 'R = 75M SPHERICAL GEOMETRY', 1120, 172, 13);
      drawWorldLabel(ctx, 'CONCERT HALL', 815, 345, 15);
      drawWorldLabel(ctx, 'OPERA THEATRE', 1418, 432, 15);
      drawWorldLabel(ctx, 'BENNELONG POINT PODIUM', 580, 712, 12);
      drawWorldLabel(ctx, '18°C SEAWATER HEAT-EXCHANGE PLANT', 765, 975, 13);
      drawWorldLabel(ctx, 'REVOLVING STAGE DRUM PIT', 1350, 1118, 13);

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

export default sydneyOperaHouseScene;
