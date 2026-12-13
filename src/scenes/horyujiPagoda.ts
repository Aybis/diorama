import {
  INK,
  INK_FAINT,
  INK_SOFT,
  drawCalloutBadge,
  drawCloud,
  drawMasonryRect,
  drawPaperSky,
  drawPerson,
  drawWorldLabel,
} from '../engine/drawUtils';
import { soundEngine } from '../engine/sound';
import { Callout, Person, SceneDefinition } from '../engine/types';

interface SakuraPetal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  rotSpeed: number;
  swayOffset: number;
  tint: string;
  alpha: number;
}

interface TierSpec {
  index: number; // 0 = bottom (1F), 4 = top (5F)
  label: string;
  topY: number;
  bottomY: number;
  boxWidth: number;
  roofSpan: number;
  roofPeakHeight: number;
  eaveDrop: number;
  hasMokoshi?: boolean;
}

interface HoryujiState {
  quakeActive: boolean;
  quakeIntensity: number; // 0.08 ambient .. 1.0 M7.5 quake
  seismicPhase: number;
  dampingOverlay: boolean;
  sakuraActive: boolean;
  lanternsActive: boolean;
  twilight: number; // 0 day .. 1 twilight
  groundShiftX: number;
  groundShiftY: number;
  tierOffsets: number[];
  tierTilts: number[];
  pillarBaseX: number;
  pillarTopX: number;
  petals: SakuraPetal[];
  people: Person[];
}

const CENTER_X = 1100;
const COURTYARD_Y = 950;
const PODIUM_TOP_Y = 895;
const SHINSO_Y = 1048;
const SPIRE_TOP_Y = 82;

const TIERS: TierSpec[] = [
  {
    index: 0,
    label: '1ST STORY',
    topY: 740,
    bottomY: 895,
    boxWidth: 416,
    roofSpan: 720,
    roofPeakHeight: 42,
    eaveDrop: 18,
    hasMokoshi: true,
  },
  {
    index: 1,
    label: '2ND STORY',
    topY: 612,
    bottomY: 734,
    boxWidth: 360,
    roofSpan: 626,
    roofPeakHeight: 38,
    eaveDrop: 16,
  },
  {
    index: 2,
    label: '3RD STORY',
    topY: 492,
    bottomY: 606,
    boxWidth: 306,
    roofSpan: 540,
    roofPeakHeight: 35,
    eaveDrop: 15,
  },
  {
    index: 3,
    label: '4TH STORY',
    topY: 378,
    bottomY: 486,
    boxWidth: 256,
    roofSpan: 462,
    roofPeakHeight: 32,
    eaveDrop: 14,
  },
  {
    index: 4,
    label: '5TH STORY',
    topY: 270,
    bottomY: 372,
    boxWidth: 208,
    roofSpan: 392,
    roofPeakHeight: 34,
    eaveDrop: 14,
  },
];

const CALLOUTS: Callout[] = [
  {
    id: 'hp-1',
    number: 1,
    title: 'Shinbashira Central Heart Pillar',
    subtitle: 'Floating hinoki cypress spine carrying zero floor load',
    category: 'Secret',
    x: 1100,
    y: 546,
    tourZoom: 1.55,
    description:
      'A colossal 34-meter Japanese cypress (hinoki) shaft rises straight through open central gaps in all five stories without supporting a single floor beam. During a tremor, its independent slow swing bumps and arrests extreme lateral drift.',
    funFact:
      'Dendrochronology reveals the central timber of Hōryū-ji was felled around 594 AD—making it the oldest surviving wooden structure on Earth.',
    engineeringNote:
      'With zero vertical dead load from the floors, the shinbashira behaves as a decoupled tuned mass damper and drift-limiting spine whose natural period (~2.1 s) stays out of phase with the five outer timber frames.',
  },
  {
    id: 'hp-2',
    number: 2,
    title: 'Five Independent Unbolted Tiers',
    subtitle: 'Modular box frames stacked like a wooden spine',
    category: 'Structure',
    x: 960,
    y: 672,
    tourZoom: 1.48,
    description:
      'Unlike modern skyscrapers with continuous corner columns, Hōryū-ji has no outer posts running from ground to roof. Five self-contained wooden stories rest loosely atop one another, letting each tier slide and sway out-of-phase in a serpentine "snake dance."',
    funFact:
      'Because adjacent stories swing in opposite directions during an earthquake, seismic energy cancels out instead of amplifying toward the top.',
    engineeringNote:
      'Discontinuous column stacking breaks the continuous cantilever bending mode; higher-mode phase lag (Δφ ≈ 1.1 rad per story) keeps inter-story shear forces below the yielding threshold of mortise-and-tenon joints.',
  },
  {
    id: 'hp-3',
    number: 3,
    title: 'Masugumi Friction-Damping Brackets',
    subtitle: 'Interlocking nail-free timber joints that absorb shock',
    category: 'Engineering',
    x: 1286,
    y: 744,
    tourZoom: 1.65,
    description:
      'Stepped bearing blocks (masu) and curved bracket arms (hijiki) are carved from seasoned cypress and fitted together without iron nails or bolts. Under seismic shaking, microscopic sliding between wood faces converts violent kinetic energy into harmless heat.',
    funFact:
      'Master miya-daiku carpenters deliberately left tiny tolerances in the joinery so the wood can breathe with Japan’s humid summers and flex during quakes.',
    engineeringNote:
      'Dry wood-on-wood Coulomb friction and elastoplastic compression perpendicular to the cypress grain provide high hysteretic damping (ζ ≈ 8–12%) across dozens of bracket interfaces per floor.',
  },
  {
    id: 'hp-4',
    number: 4,
    title: 'Deep Balancing Eaves',
    subtitle: 'Wide clay-tiled roofs acting as rotational counterweights',
    category: 'Engineering',
    x: 1412,
    y: 692,
    tourZoom: 1.42,
    description:
      'The heavy hongawara clay-tiled eaves project dramatically—over half the width of the tower core. Like the outstretched arms of a tightrope walker or a traditional yajirōbē balancing toy, the eaves add high rotational inertia that slows swaying.',
    funFact:
      'To keep the wide eaves from sagging over 1,400 years, Asuka-era builders propped the corners with radiating fan rafters and concealed cantilever beams.',
    engineeringNote:
      'The massive roof overhang increases the mass moment of inertia I_θ of each story, lengthening the rocking period and stabilizing vertical load paths over the perimeter columns.',
  },
  {
    id: 'hp-5',
    number: 5,
    title: 'Subterranean Shinso Foundation Stone',
    subtitle: 'Deep stone footing & rammed-earth podium',
    category: 'Machinery',
    x: 1100,
    y: 1048,
    tourZoom: 1.65,
    description:
      'Three meters beneath the compacted hanchiku rammed-earth podium rests the shinso—a colossal carved granite boulder cradling the base of the heart pillar inside a mortise socket, complete with a sacred bronze reliquary cavity.',
    funFact:
      'Excavations confirmed the shinso stone sits directly in dense ancient gravel, isolating the central spire axis from soft surface soil.',
    engineeringNote:
      'Layered hanchiku (alternating compacted clay and sand) forms a stiff, well-drained composite podium that prevents differential settlement while permitting slight base rocking without brittle cracking.',
  },
  {
    id: 'hp-6',
    number: 6,
    title: 'Bronze Kurin Spire & Lightning Finial',
    subtitle: 'Nine-ringed cosmic axis crowning the heart pillar',
    category: 'Daily Life',
    x: 1142,
    y: 165,
    tourZoom: 1.55,
    description:
      'Rising nearly a third of the pagoda’s 32.5-meter height, the cast-bronze kurin finial rests directly atop the shinbashira tip—acting as both a Buddhist symbol of the nine heavens and an effective ancient lightning conductor.',
    funFact:
      'Four decorative iron-and-bronze chains were added down to the fifth roof corners to help steady the tall finial against fierce Nara typhoons.',
    engineeringNote:
      'Concentrated mass of the cast-bronze spire (~2.4 tonnes) at the top of the decoupled shinbashira lowers its fundamental frequency, tuning the pendulum response against strong ground motion.',
  },
];

function createPeople(): Person[] {
  return [
    {
      id: 'hp-miya-daiku',
      name: 'Kuratsu-no-Tori',
      role: 'Master Miya-daiku Carpenter',
      location: 'Stone Podium Steps',
      thought: 'Zero iron nails—only seasoned hinoki cypress cut to last a thousand years.',
      x: 842,
      y: PODIUM_TOP_Y,
      facing: 1,
      walkPhase: 0.3,
      coatColor: '#4c5e6c',
      hatStyle: 'cap',
      hatColor: '#2d3138',
      holdingProp: 'scroll',
    },
    {
      id: 'hp-joiner',
      name: 'Kenji Takumi',
      role: 'Timber Joiner',
      location: 'Tier 1 Masugumi Gallery',
      thought: 'Every masu block seats snugly into the hijiki arm, ready to absorb tremor shear.',
      x: 1338,
      y: PODIUM_TOP_Y,
      facing: -1,
      walkPhase: 1.1,
      coatColor: '#7a5c44',
      hatStyle: 'none',
      holdingProp: 'wrench',
    },
    {
      id: 'hp-monk',
      name: 'Monk Jōen',
      role: 'Temple Caretaker',
      location: 'West Gravel Courtyard',
      thought: 'Sweeping fallen sakura petals from the raked shirasu gravel before evening prayers.',
      x: 618,
      y: COURTYARD_Y,
      facing: 1,
      walkPhase: 0.7,
      coatColor: '#56595d',
      hatStyle: 'none',
      holdingProp: 'shovel',
    },
    {
      id: 'hp-seismologist',
      name: 'Dr. Haruka Sato',
      role: 'Structural Seismologist',
      location: 'East Courtyard',
      thought: 'Measuring how each unbolted story lags 63° behind the floor below it.',
      x: 1568,
      y: COURTYARD_Y,
      facing: -1,
      walkPhase: 1.9,
      coatColor: '#9e4736',
      hatStyle: 'none',
      holdingProp: 'scroll',
    },
    {
      id: 'hp-apprentice',
      name: 'Apprentice Renji',
      role: 'Joinery Apprentice',
      location: '3rd Story Cutaway Gap',
      thought: 'Checking the 20 cm clearance collar—Floor 3 never touches the shinbashira at rest!',
      x: 1044,
      y: 602,
      facing: 1,
      walkPhase: 0.2,
      coatColor: '#6f7e67',
      hatStyle: 'cap',
      hatColor: '#4e5948',
    },
    {
      id: 'hp-roofer',
      name: 'Daichi Kawara-shi',
      role: 'Temple Roofer',
      location: 'Timber Eave Scaffold',
      thought: 'Inspecting the deep hongawara tile overhang and bronze wind bells.',
      x: 742,
      y: 834,
      facing: 1,
      walkPhase: 0.5,
      coatColor: '#5a4b41',
      hatStyle: 'sailor',
      hatColor: '#e4dac4',
    },
  ];
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function mixHex(c1: string, c2: string, t: number): string {
  const n1 = parseInt(c1.slice(1), 16);
  const n2 = parseInt(c2.slice(1), 16);
  const r = Math.round(lerp((n1 >> 16) & 255, (n2 >> 16) & 255, t));
  const g = Math.round(lerp((n1 >> 8) & 255, (n2 >> 8) & 255, t));
  const b = Math.round(lerp(n1 & 255, n2 & 255, t));
  return `rgb(${r}, ${g}, ${b})`;
}

function createInitialPetals(): SakuraPetal[] {
  const tints = ['#f7dde1', '#efc4cb', '#fbf0f1', '#e8b3bc'];
  const petals: SakuraPetal[] = [];
  for (let i = 0; i < 64; i++) {
    petals.push({
      x: (i * 197) % 2200,
      y: (i * 131) % 980,
      vx: 26 + (i % 5) * 8,
      vy: 18 + (i % 4) * 7,
      size: 3.5 + (i % 4) * 1.2,
      rot: i * 0.7,
      rotSpeed: (i % 2 === 0 ? 1 : -1) * (1.2 + (i % 3) * 0.6),
      swayOffset: i * 0.9,
      tint: tints[i % tints.length],
      alpha: 0.65 + (i % 3) * 0.12,
    });
  }
  return petals;
}

function getPillarXAtY(s: HoryujiState, y: number): number {
  // Smooth cantilever curve from shinso anchor (1048) to kurin top (82)
  const norm = Math.max(0, Math.min(1, (SHINSO_Y - y) / (SHINSO_Y - SPIRE_TOP_Y)));
  const flex = Math.pow(norm, 1.35);
  return CENTER_X + lerp(s.pillarBaseX, s.pillarTopX, flex);
}

function drawNaraHills(ctx: CanvasRenderingContext2D, twilight: number) {
  // Far Mount Ikoma mist ridge
  ctx.save();
  ctx.fillStyle = mixHex('#c8cfc6', '#4c5263', twilight);
  ctx.beginPath();
  ctx.moveTo(0, COURTYARD_Y);
  ctx.lineTo(0, 690);
  ctx.bezierCurveTo(220, 620, 440, 645, 680, 705);
  ctx.bezierCurveTo(960, 760, 1260, 745, 1520, 665);
  ctx.bezierCurveTo(1760, 600, 1980, 625, 2200, 675);
  ctx.lineTo(2200, COURTYARD_Y);
  ctx.closePath();
  ctx.fill();

  // Mid forested Ikaruga ridge
  ctx.fillStyle = mixHex('#adb6a3', '#39404f', twilight);
  ctx.beginPath();
  ctx.moveTo(0, COURTYARD_Y);
  ctx.lineTo(0, 795);
  ctx.bezierCurveTo(260, 740, 520, 780, 790, 825);
  ctx.bezierCurveTo(1060, 855, 1340, 835, 1600, 780);
  ctx.bezierCurveTo(1850, 735, 2030, 765, 2200, 800);
  ctx.lineTo(2200, COURTYARD_Y);
  ctx.closePath();
  ctx.fill();

  // Distant pine & temple cloister roof silhouettes along the horizon
  ctx.strokeStyle = mixHex('rgba(51, 40, 31, 0.25)', 'rgba(20, 22, 32, 0.45)', twilight);
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, 795);
  ctx.bezierCurveTo(260, 740, 520, 780, 790, 825);
  ctx.stroke();

  // Low Kairo cloister wall silhouette in the far courtyard background
  const wallFill = mixHex('#dcd3be', '#585463', twilight);
  const roofFill = mixHex('#6f7477', '#383d49', twilight);
  for (const [wx, ww] of [
    [90, 620],
    [1490, 620],
  ]) {
    ctx.fillStyle = wallFill;
    ctx.fillRect(wx, 882, ww, 68);
    ctx.strokeStyle = INK_SOFT;
    ctx.lineWidth = 1.1;
    ctx.strokeRect(wx, 882, ww, 68);
    // Cloister vertical wooden lattice bars
    ctx.strokeStyle = 'rgba(130, 68, 52, 0.35)';
    for (let lx = wx + 18; lx < wx + ww - 10; lx += 28) {
      ctx.beginPath();
      ctx.moveTo(lx, 886);
      ctx.lineTo(lx, 948);
      ctx.stroke();
    }
    // Cloister tiled roof
    ctx.fillStyle = roofFill;
    ctx.beginPath();
    ctx.moveTo(wx - 18, 884);
    ctx.lineTo(wx + 12, 858);
    ctx.lineTo(wx + ww - 12, 858);
    ctx.lineTo(wx + ww + 18, 884);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  ctx.restore();
}

function drawPineTree(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, twilight: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Gnarled trunk
  ctx.strokeStyle = mixHex('#5d4838', '#332b29', twilight);
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-18, -58, 12, -120);
  ctx.quadraticCurveTo(28, -162, -6, -210);
  ctx.stroke();

  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(4, -108);
  ctx.quadraticCurveTo(-48, -126, -78, -138);
  ctx.moveTo(8, -155);
  ctx.quadraticCurveTo(54, -166, 86, -172);
  ctx.stroke();

  // Layered Japanese pine needle clouds
  const needleDark = mixHex('#566c51', '#283431', twilight);
  const needleLight = mixHex('#6d8464', '#33423d', twilight);
  const pads: [number, number, number, number][] = [
    [-78, -142, 46, 17],
    [86, -176, 48, 18],
    [-8, -220, 62, 22],
    [-46, -196, 40, 15],
    [42, -204, 42, 16],
  ];
  for (const [px, py, rx, ry] of pads) {
    ctx.fillStyle = needleDark;
    ctx.beginPath();
    ctx.ellipse(px, py + 4, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = needleLight;
    ctx.beginPath();
    ctx.ellipse(px - 3, py - 2, rx * 0.88, ry * 0.82, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK_SOFT;
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }
  ctx.restore();
}

function drawSakuraTree(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, twilight: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Dark cherry bark trunk
  ctx.strokeStyle = mixHex('#4f3b34', '#2a2224', twilight);
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(16, -64, -8, -134);
  ctx.stroke();

  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-4, -95);
  ctx.quadraticCurveTo(-55, -130, -82, -165);
  ctx.moveTo(0, -110);
  ctx.quadraticCurveTo(46, -142, 74, -168);
  ctx.stroke();

  // Blossom clouds
  const blossomBase = mixHex('#f0cad0', '#9f7d8b', twilight);
  const blossomTop = mixHex('#fae7ea', '#bd9aa8', twilight);
  const clusters: [number, number, number][] = [
    [-82, -172, 34],
    [-40, -192, 42],
    [4, -198, 46],
    [52, -184, 38],
    [82, -168, 30],
    [-16, -158, 36],
  ];
  for (const [cx, cy, r] of clusters) {
    ctx.fillStyle = blossomBase;
    ctx.beginPath();
    ctx.arc(cx, cy + 4, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = blossomTop;
    ctx.beginPath();
    ctx.arc(cx - 4, cy - 3, r * 0.85, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(90, 58, 62, 0.25)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.restore();
}

function drawStoneLantern(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  twilight: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const stone = mixHex('#c8bfaa', '#706b6b', twilight);
  // Base & post
  ctx.fillStyle = stone;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.fillRect(-14, -10, 28, 10);
  ctx.strokeRect(-14, -10, 28, 10);
  ctx.fillRect(-6, -52, 12, 42);
  ctx.strokeRect(-6, -52, 12, 42);
  // Platform
  ctx.fillRect(-13, -58, 26, 6);
  ctx.strokeRect(-13, -58, 26, 6);
  // Firebox (hibukuro)
  ctx.fillRect(-9, -76, 18, 18);
  ctx.strokeRect(-9, -76, 18, 18);

  // Warm paper glow inside firebox
  if (twilight > 0.05) {
    const glow = ctx.createRadialGradient(0, -67, 2, 0, -67, 56 * twilight);
    glow.addColorStop(0, `rgba(255, 210, 120, ${0.85 * twilight})`);
    glow.addColorStop(0.45, `rgba(245, 155, 58, ${0.35 * twilight})`);
    glow.addColorStop(1, 'rgba(245, 155, 58, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -67, 56 * twilight, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = twilight > 0.15 ? mixHex('#665645', '#ffcf75', twilight) : '#594b3d';
  ctx.fillRect(-5, -72, 10, 11);

  // Curved stone umbrella roof (kasa) + hōju jewel
  ctx.fillStyle = stone;
  ctx.beginPath();
  ctx.moveTo(-19, -76);
  ctx.quadraticCurveTo(0, -90, 19, -76);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, -87, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawSubterraneanStrata(ctx: CanvasRenderingContext2D, s: HoryujiState, elapsed: number) {
  const gx = s.groundShiftX;
  const gy = s.groundShiftY;

  ctx.save();
  // Courtyard raked gravel top strip
  ctx.fillStyle = mixHex('#dfd6c0', '#6d6968', s.twilight);
  ctx.fillRect(0, COURTYARD_Y - 3 + gy * 0.4, 2200, 10);

  // Topsoil & sand-gravel stratum
  ctx.fillStyle = mixHex('#b59f7f', '#6e5e4e', s.twilight * 0.4);
  ctx.fillRect(0, COURTYARD_Y + gy * 0.5, 2200, 62);

  // Deeper compacted loam & gravel stratum
  ctx.fillStyle = mixHex('#8e775c', '#59493b', s.twilight * 0.4);
  ctx.fillRect(0, COURTYARD_Y + 62 + gy * 0.5, 2200, 95);

  // Deep bedrock / dense Nara clay
  ctx.fillStyle = mixHex('#6d5945', '#44372d', s.twilight * 0.4);
  ctx.fillRect(0, COURTYARD_Y + 157 + gy * 0.5, 2200, 150);

  // Subtle pebbles & soil hatching
  ctx.fillStyle = 'rgba(51, 40, 31, 0.16)';
  for (let i = 0; i < 90; i++) {
    const px = ((i * 73 + 29) % 2160) + gx * 0.5;
    const py = COURTYARD_Y + 18 + ((i * 37) % 220) + gy * 0.5;
    ctx.beginPath();
    ctx.ellipse(px, py, 3 + (i % 4), 1.8 + (i % 2), (i % 5) * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Seismic S-wave ripples radiating in soil when earthquake is active
  if (s.quakeIntensity > 0.18) {
    ctx.save();
    ctx.strokeStyle = `rgba(196, 84, 48, ${0.42 * s.quakeIntensity})`;
    ctx.lineWidth = 2.2;
    for (let w = 0; w < 5; w++) {
      const waveY = COURTYARD_Y + 34 + w * 46;
      ctx.beginPath();
      for (let x = 180; x <= 2020; x += 24) {
        const amp = 6.5 * s.quakeIntensity * Math.sin(x * 0.018 - elapsed * 14 + w * 1.1);
        if (x === 180) ctx.moveTo(x, waveY + amp);
        else ctx.lineTo(x, waveY + amp);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  // Central Hanchiku compacted-earth core beneath podium
  ctx.save();
  ctx.translate(gx, gy);
  const coreX = CENTER_X - 310;
  const coreW = 620;
  ctx.fillStyle = '#c2ad88';
  ctx.fillRect(coreX, COURTYARD_Y, coreW, 130);
  ctx.strokeStyle = 'rgba(51, 40, 31, 0.25)';
  ctx.lineWidth = 1;
  for (let ly = COURTYARD_Y + 12; ly < COURTYARD_Y + 126; ly += 12) {
    ctx.fillStyle = ly % 24 === 0 ? 'rgba(130, 102, 72, 0.16)' : 'rgba(240, 226, 198, 0.14)';
    ctx.fillRect(coreX, ly, coreW, 6);
    ctx.beginPath();
    ctx.moveTo(coreX, ly);
    ctx.lineTo(coreX + coreW, ly);
    ctx.stroke();
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(coreX, COURTYARD_Y, coreW, 130);

  // Double-tier stone Kidan podium
  drawMasonryRect(ctx, CENTER_X - 335, 922, 670, 28, '#cfc4ad', 14, 34);
  drawMasonryRect(ctx, CENTER_X - 285, PODIUM_TOP_Y, 570, 27, '#d8ceb8', 13.5, 32);

  // Cutaway central shaft descending through Kidan down to Shinso stone
  ctx.fillStyle = '#3b3027';
  ctx.fillRect(CENTER_X - 34, PODIUM_TOP_Y, 68, SHINSO_Y - PODIUM_TOP_Y + 10);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.strokeRect(CENTER_X - 34, PODIUM_TOP_Y, 68, SHINSO_Y - PODIUM_TOP_Y + 10);

  // Monumental Shinso Granite Foundation Stone at bottom of shaft
  ctx.fillStyle = '#8b8578';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(CENTER_X - 88, SHINSO_Y + 28);
  ctx.lineTo(CENTER_X - 76, SHINSO_Y - 12);
  ctx.lineTo(CENTER_X - 28, SHINSO_Y - 16);
  ctx.lineTo(CENTER_X - 22, SHINSO_Y + 6);
  ctx.lineTo(CENTER_X + 22, SHINSO_Y + 6);
  ctx.lineTo(CENTER_X + 28, SHINSO_Y - 16);
  ctx.lineTo(CENTER_X + 76, SHINSO_Y - 12);
  ctx.lineTo(CENTER_X + 88, SHINSO_Y + 28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Reliquary cavity (Shari-ana) inside Shinso stone
  ctx.fillStyle = '#d4a656';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.1;
  ctx.fillRect(CENTER_X - 9, SHINSO_Y + 11, 18, 11);
  ctx.strokeRect(CENTER_X - 9, SHINSO_Y + 11, 18, 11);

  // Courtyard ground line
  ctx.restore();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, COURTYARD_Y + gy * 0.4);
  ctx.lineTo(2200, COURTYARD_Y + gy * 0.4);
  ctx.stroke();
  ctx.restore();
}

function drawMasugumiCluster(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dir: -1 | 1,
  scale: number,
  frictionGlow: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * scale, scale);

  const woodColor = frictionGlow > 0.05 ? mixHex('#8e533e', '#e59436', frictionGlow * 0.72) : '#8e533e';
  const blockColor = frictionGlow > 0.05 ? mixHex('#a96449', '#f2b84b', frictionGlow * 0.78) : '#a96449';

  if (frictionGlow > 0.05) {
    const glow = ctx.createRadialGradient(14, -10, 2, 14, -10, 32);
    glow.addColorStop(0, `rgba(245, 165, 52, ${0.52 * frictionGlow})`);
    glow.addColorStop(1, 'rgba(245, 165, 52, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(14, -10, 32, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.1;

  // Main daito bearing block
  ctx.fillStyle = blockColor;
  ctx.fillRect(-7, -7, 14, 7);
  ctx.strokeRect(-7, -7, 14, 7);

  // Stepped hijiki bracket arm projecting outward
  ctx.fillStyle = woodColor;
  ctx.beginPath();
  ctx.moveTo(-10, -12);
  ctx.lineTo(28, -12);
  ctx.lineTo(24, -7);
  ctx.lineTo(-10, -7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Upper cloud-scroll bracket & outer makito blocks
  ctx.fillStyle = woodColor;
  ctx.beginPath();
  ctx.moveTo(-6, -21);
  ctx.lineTo(42, -21);
  ctx.lineTo(36, -15);
  ctx.lineTo(-6, -15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = blockColor;
  for (const bx of [0, 18, 34]) {
    ctx.fillRect(bx - 4, -16, 8, 5);
    ctx.strokeRect(bx - 4, -16, 8, 5);
  }

  ctx.restore();
}

function drawCurvedRoof(
  ctx: CanvasRenderingContext2D,
  span: number,
  yBase: number,
  peakH: number,
  eaveDrop: number,
  elapsed: number,
  tierIndex: number,
  twilight: number,
  isMokoshi = false
) {
  const half = span * 0.5;
  const tileBase = isMokoshi
    ? mixHex('#6b5e50', '#3d3938', twilight * 0.5)
    : mixHex('#535961', '#2e333f', twilight * 0.5);
  const tileHighlight = isMokoshi
    ? mixHex('#817262', '#4c4644', twilight * 0.5)
    : mixHex('#666d76', '#3d4352', twilight * 0.5);

  ctx.save();
  // Deep under-eave wooden rafters shadow
  ctx.fillStyle = '#4a3528';
  ctx.beginPath();
  ctx.moveTo(-half + 10, yBase + 4);
  ctx.lineTo(half - 10, yBase + 4);
  ctx.lineTo(half - 24, yBase + 10);
  ctx.lineTo(-half + 24, yBase + 10);
  ctx.closePath();
  ctx.fill();

  // Main curved Hongawara tiled roof silhouette
  ctx.fillStyle = tileBase;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-half, yBase - eaveDrop * 0.35);
  ctx.quadraticCurveTo(-half * 0.42, yBase + 6, -half * 0.18, yBase - peakH);
  ctx.lineTo(half * 0.18, yBase - peakH);
  ctx.quadraticCurveTo(half * 0.42, yBase + 6, half, yBase - eaveDrop * 0.35);
  ctx.lineTo(half - 6, yBase + 4);
  ctx.quadraticCurveTo(0, yBase + 2, -half + 6, yBase + 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tile ridge ribs (marugawara)
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = tileHighlight;
  ctx.lineWidth = 1.4;
  const ribStep = isMokoshi ? 16 : 18;
  for (let rx = -half + 18; rx <= half - 18; rx += ribStep) {
    ctx.beginPath();
    ctx.moveTo(rx * 0.55, yBase - peakH);
    ctx.quadraticCurveTo(rx * 0.85, yBase - peakH * 0.25, rx, yBase + 4);
    ctx.stroke();
  }
  ctx.restore();

  // White eave tile-end dots (nokimarugawara) along lower rim
  ctx.fillStyle = '#ddd3be';
  for (let ex = -half + 14; ex <= half - 14; ex += 18) {
    const curveY = yBase + 2 - Math.pow(Math.abs(ex) / half, 2.2) * (eaveDrop * 0.28);
    ctx.beginPath();
    ctx.arc(ex, curveY, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Hanging bronze wind bells (Fūtaku) at left & right eave tips
  const bellSwing = Math.sin(elapsed * 2.2 + tierIndex * 1.1) * 0.16;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * (half - 10), yBase + 2);
    ctx.rotate(bellSwing);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 8);
    ctx.stroke();
    ctx.fillStyle = '#6c8777';
    ctx.beginPath();
    ctx.moveTo(-4, 8);
    ctx.lineTo(4, 8);
    ctx.lineTo(5.5, 17);
    ctx.lineTo(-5.5, 17);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

function drawTierCutaway(
  ctx: CanvasRenderingContext2D,
  tier: TierSpec,
  s: HoryujiState,
  elapsed: number
) {
  const idx = tier.index;
  const shiftX = s.tierOffsets[idx];
  const tilt = s.tierTilts[idx];
  const midY = (tier.topY + tier.bottomY) * 0.5;
  const h = tier.bottomY - tier.topY;
  const halfW = tier.boxWidth * 0.5;

  // Shear intensity between this tier and the one below determines friction glow
  const lowerShift = idx === 0 ? s.groundShiftX : s.tierOffsets[idx - 1];
  const shear = Math.min(1, Math.abs(shiftX - lowerShift) / 14);
  const frictionGlow = s.dampingOverlay ? Math.max(0.42, shear) : 0;

  ctx.save();
  ctx.translate(CENTER_X + shiftX, midY);
  ctx.rotate(tilt);

  const localTop = -h * 0.5;
  const localBot = h * 0.5;

  // 1. Visible unbolted timber separation / sliding joint pad below tier
  ctx.fillStyle = frictionGlow > 0.1 ? mixHex('#5c4636', '#e69738', frictionGlow) : '#5c4636';
  ctx.fillRect(-halfW + 16, localBot - 5, tier.boxWidth - 32, 6);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.1;
  ctx.strokeRect(-halfW + 16, localBot - 5, tier.boxWidth - 32, 6);

  // 2. Interior cutaway chamber background (illuminated warmly in twilight)
  const bayHalf = halfW * 0.56;
  ctx.fillStyle = mixHex('#e7dcc4', '#d89b4c', s.twilight * 0.55);
  ctx.fillRect(-bayHalf, localTop + 8, bayHalf * 2, h - 14);

  if (s.twilight > 0.08) {
    const lanternGlow = ctx.createRadialGradient(0, 0, 8, 0, 0, bayHalf * 1.1);
    lanternGlow.addColorStop(0, `rgba(255, 212, 128, ${0.68 * s.twilight})`);
    lanternGlow.addColorStop(1, 'rgba(245, 160, 62, 0)');
    ctx.fillStyle = lanternGlow;
    ctx.fillRect(-bayHalf, localTop + 8, bayHalf * 2, h - 14);
  }

  // Interior timber post-and-beam framing (Shigumi)
  ctx.fillStyle = '#8b4e38';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.1;
  // Horizontal floor & ceiling beams WITH open central shaft gap around shinbashira!
  const gapHalf = 29;
  for (const beamY of [localTop + 6, localBot - 14]) {
    // Left beam stopping before central gap
    ctx.fillRect(-halfW + 8, beamY, halfW - 8 - gapHalf, 9);
    ctx.strokeRect(-halfW + 8, beamY, halfW - 8 - gapHalf, 9);
    // Right beam stopping before central gap
    ctx.fillRect(gapHalf, beamY, halfW - 8 - gapHalf, 9);
    ctx.strokeRect(gapHalf, beamY, halfW - 8 - gapHalf, 9);
  }

  // Collar end-blocks around the floating shinbashira gap
  const pillarWorldX = getPillarXAtY(s, midY);
  const relGap = Math.abs(CENTER_X + shiftX - pillarWorldX);
  const bumped = s.quakeIntensity > 0.25 && relGap > 12;
  ctx.fillStyle = bumped ? '#e07a34' : '#6b4732';
  ctx.fillRect(-gapHalf - 4, localTop + 4, 6, 13);
  ctx.fillRect(gapHalf - 2, localTop + 4, 6, 13);
  ctx.fillRect(-gapHalf - 4, localBot - 16, 6, 13);
  ctx.fillRect(gapHalf - 2, localBot - 16, 6, 13);

  // Mid-height nuki tie beams
  ctx.fillStyle = '#99573f';
  ctx.fillRect(-halfW + 12, -4, halfW - 12 - gapHalf - 8, 6);
  ctx.fillRect(gapHalf + 8, -4, halfW - 12 - gapHalf - 8, 6);

  // 3. Outer bays: white shikkui plaster walls + vermilion benigara columns
  const outerBayW = halfW - bayHalf;
  for (const side of [-1, 1]) {
    const wallX = side === -1 ? -halfW + 8 : bayHalf;
    const wallW = outerBayW - 8;
    ctx.fillStyle = mixHex('#efe7d3', '#9d9080', s.twilight * 0.45);
    ctx.fillRect(wallX, localTop + 10, wallW, h - 22);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(wallX, localTop + 10, wallW, h - 22);

    // Lattice window (renji-mado)
    if (wallW > 26) {
      const winW = wallW * 0.55;
      const winX = wallX + (wallW - winW) * 0.5;
      ctx.fillStyle = '#4f3a2e';
      ctx.fillRect(winX, localTop + 26, winW, h * 0.34);
      ctx.strokeStyle = '#9e4736';
      ctx.lineWidth = 1.3;
      for (let gx = winX + 5; gx < winX + winW - 2; gx += 6) {
        ctx.beginPath();
        ctx.moveTo(gx, localTop + 26);
        ctx.lineTo(gx, localTop + 26 + h * 0.34);
        ctx.stroke();
      }
    }

    // Outer & inner vermilion columns (stopping cleanly within this tier!)
    ctx.fillStyle = '#9e4736';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    const colPositions = side === -1 ? [-halfW + 4, -bayHalf - 5] : [bayHalf - 5, halfW - 14];
    for (const cx of colPositions) {
      ctx.fillRect(cx, localTop + 6, 10, h - 14);
      ctx.strokeRect(cx, localTop + 6, 10, h - 14);
    }

    // Veranda & manji-kuzushi balustrade (Floors 2–5)
    if (idx > 0) {
      ctx.fillStyle = '#8b4e38';
      ctx.fillRect(side === -1 ? -halfW - 12 : halfW - 16, localBot - 16, 28, 10);
      ctx.strokeRect(side === -1 ? -halfW - 12 : halfW - 16, localBot - 16, 28, 10);
    }
  }

  // 4. Masugumi bracket complexes supporting the roof eaves
  const bracketScale = 0.85 + (4 - idx) * 0.08;
  drawMasugumiCluster(ctx, -halfW + 9, localTop + 16, -1, bracketScale, frictionGlow);
  drawMasugumiCluster(ctx, halfW - 9, localTop + 16, 1, bracketScale, frictionGlow);
  drawMasugumiCluster(ctx, -bayHalf, localTop + 16, -1, bracketScale * 0.82, frictionGlow);
  drawMasugumiCluster(ctx, bayHalf, localTop + 16, 1, bracketScale * 0.82, frictionGlow);

  // 5. Optional 1st-story Mokoshi lower skirt eaves + hanging paper lanterns
  if (tier.hasMokoshi) {
    drawCurvedRoof(ctx, 560, localTop + 88, 22, 12, elapsed, idx + 0.5, s.twilight, true);
    if (s.twilight > 0.05) {
      for (const lx of [-248, 248]) {
        const glow = ctx.createRadialGradient(lx, localTop + 98, 2, lx, localTop + 98, 38 * s.twilight);
        glow.addColorStop(0, `rgba(255, 206, 110, ${0.85 * s.twilight})`);
        glow.addColorStop(1, 'rgba(245, 150, 50, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(lx, localTop + 98, 38 * s.twilight, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#f8c96b';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1;
        ctx.fillRect(lx - 4, localTop + 91, 8, 12);
        ctx.strokeRect(lx - 4, localTop + 91, 8, 12);
      }
    }
  }

  // 6. Main sweeping tiled roof for this tier
  drawCurvedRoof(
    ctx,
    tier.roofSpan,
    localTop + 4,
    tier.roofPeakHeight,
    tier.eaveDrop,
    elapsed,
    idx,
    s.twilight
  );

  // 7. Friction & Phase-Lag overlay arrows beside each story
  if (s.dampingOverlay) {
    // Air-gap clearance calipers around central shinbashira opening
    ctx.strokeStyle = bumped ? '#d94d26' : '#e09132';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-gapHalf, localTop + 18);
    ctx.lineTo(-14, localTop + 18);
    ctx.moveTo(gapHalf, localTop + 18);
    ctx.lineTo(14, localTop + 18);
    ctx.stroke();

    // Instantaneous phase-lag vector arrow outside the roof eave
    const vel = Math.cos(s.seismicPhase - idx * 1.1) * (s.quakeActive ? 1 : 0.35);
    const arrowLen = Math.max(18, Math.abs(shiftX - s.groundShiftX * 0.45) * 1.9 + 14);
    const dir = (shiftX - s.groundShiftX * 0.45 || vel) >= 0 ? 1 : -1;
    const ax = tier.roofSpan * 0.5 + 24;
    ctx.save();
    ctx.strokeStyle = '#c4492b';
    ctx.fillStyle = '#c4492b';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(ax, 0);
    ctx.lineTo(ax + dir * arrowLen, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(ax + dir * (arrowLen + 7), 0);
    ctx.lineTo(ax + dir * (arrowLen - 4), -5);
    ctx.lineTo(ax + dir * (arrowLen - 4), 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

function drawShinbashiraAndKurin(ctx: CanvasRenderingContext2D, s: HoryujiState) {
  ctx.save();

  // Draw continuous curved Hinoki cypress heart pillar from Shinso stone to Spire
  const segments = 32;
  const pts: { x: number; y: number }[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const y = lerp(SHINSO_Y + 4, 240, t);
    const x = getPillarXAtY(s, y);
    pts.push({ x, y });
  }

  // Left & right profile of the tapering cypress shaft
  ctx.fillStyle = '#c99e63';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    const t = i / segments;
    const halfW = lerp(15, 9, t);
    if (i === 0) ctx.moveTo(pts[i].x - halfW, pts[i].y);
    else ctx.lineTo(pts[i].x - halfW, pts[i].y);
  }
  for (let i = pts.length - 1; i >= 0; i--) {
    const t = i / segments;
    const halfW = lerp(15, 9, t);
    ctx.lineTo(pts[i].x + halfW, pts[i].y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Subtle wood grain lines along the shaft
  ctx.strokeStyle = 'rgba(72, 46, 24, 0.3)';
  ctx.lineWidth = 1;
  for (const offsetFrac of [-0.4, 0, 0.4]) {
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const t = i / segments;
      const halfW = lerp(15, 9, t);
      const gx = pts[i].x + halfW * offsetFrac;
      if (i === 0) ctx.moveTo(gx, pts[i].y);
      else ctx.lineTo(gx, pts[i].y);
    }
    ctx.stroke();
  }

  // Bronze Kurin Spire crowning the top of the Shinbashira (y = 240 up to SPIRE_TOP_Y = 82)
  const spireBaseX = getPillarXAtY(s, 240);
  const spireTopX = getPillarXAtY(s, SPIRE_TOP_Y);
  const spireAngle = Math.atan2(spireTopX - spireBaseX, 240 - SPIRE_TOP_Y);

  ctx.save();
  ctx.translate(spireBaseX, 240);
  ctx.rotate(spireAngle);

  const bronze = '#7a6c4b';
  const verdigris = '#6b8c7d';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;

  // Roban square base + inverted bowl Fukubachi + Ukebana lotus
  ctx.fillStyle = bronze;
  ctx.fillRect(-19, -16, 38, 16);
  ctx.strokeRect(-19, -16, 38, 16);

  ctx.fillStyle = verdigris;
  ctx.beginPath();
  ctx.arc(0, -16, 15, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Central bronze spire mast
  ctx.fillStyle = bronze;
  ctx.fillRect(-4.5, -142, 9, 112);
  ctx.strokeRect(-4.5, -142, 9, 112);

  // Nine sacred rings (Kurin)
  for (let r = 0; r < 9; r++) {
    const ry = -42 - r * 9.5;
    const rw = 16 - r * 0.45;
    ctx.fillStyle = r % 2 === 0 ? bronze : verdigris;
    ctx.beginPath();
    ctx.roundRect(-rw, ry - 2.6, rw * 2, 5.2, 2);
    ctx.fill();
    ctx.stroke();
  }

  // Openwork Suien water-flame halo
  ctx.strokeStyle = '#9b834e';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(0, -133, 13, 9, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Sacred Hōju jewel finial at tip
  ctx.fillStyle = '#c8a353';
  ctx.strokeStyle = INK;
  ctx.beginPath();
  ctx.moveTo(0, -160);
  ctx.quadraticCurveTo(7, -148, 0, -140);
  ctx.quadraticCurveTo(-7, -148, 0, -160);
  ctx.fill();
  ctx.stroke();

  // Four stabilizing chains to Roof 5 corners
  ctx.strokeStyle = 'rgba(51, 40, 31, 0.48)';
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 3]);
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * 6, -124);
    ctx.lineTo(side * 155, 16);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  ctx.restore();
  ctx.restore();
}

function drawRooferScaffold(ctx: CanvasRenderingContext2D, s: HoryujiState) {
  const sx = 720 + s.groundShiftX;
  const sy = 834 + s.groundShiftY;
  ctx.save();
  ctx.strokeStyle = '#6c503a';
  ctx.lineWidth = 3;
  // Bamboo/timber scaffold posts & platform
  ctx.beginPath();
  ctx.moveTo(sx - 12, COURTYARD_Y + s.groundShiftY);
  ctx.lineTo(sx - 6, sy - 10);
  ctx.moveTo(sx + 48, COURTYARD_Y + s.groundShiftY);
  ctx.lineTo(sx + 42, sy - 10);
  ctx.stroke();

  ctx.fillStyle = '#a4835c';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.fillRect(sx - 14, sy, 66, 7);
  ctx.strokeRect(sx - 14, sy, 66, 7);
  ctx.restore();
}

function drawSakuraPetals(ctx: CanvasRenderingContext2D, petals: SakuraPetal[], active: boolean, elapsed: number) {
  if (!active) return;
  ctx.save();
  for (const p of petals) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot + Math.sin(elapsed * 2 + p.swayOffset) * 0.4);
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = p.tint;
    ctx.strokeStyle = 'rgba(160, 100, 110, 0.35)';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(0, -p.size);
    ctx.quadraticCurveTo(p.size * 0.9, -p.size * 0.2, 0, p.size);
    ctx.quadraticCurveTo(-p.size * 0.9, -p.size * 0.2, 0, -p.size);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

export const horyujiPagodaScene: SceneDefinition = {
  id: 'horyuji-pagoda',
  title: 'Hōryū-ji Pagoda',
  shortTitle: 'HŌRYŪ-JI PAGODA',
  continent: 'asia',
  country: 'Japan',
  categories: ['Seismic Engineering', 'Architecture'],
  sortOrder: 11,
  emblemSvg: `<svg viewBox="0 0 180 90" width="100%" height="90" style="display:block"><rect x="46" y="78" width="88" height="10" fill="#cfc4ad" stroke="#33281f" stroke-width="1.2"/><line x1="90" y1="6" x2="90" y2="85" stroke="#c99e63" stroke-width="2.4"/><path d="M52 72 L64 64 L116 64 L128 72 Z" fill="#535961" stroke="#33281f" stroke-width="1.1"/><rect x="64" y="72" width="52" height="6" fill="#9e4736" stroke="#33281f" stroke-width="1"/><path d="M58 60 L69 52 L111 52 L122 60 Z" fill="#535961" stroke="#33281f" stroke-width="1.1"/><rect x="68" y="60" width="44" height="5" fill="#9e4736" stroke="#33281f" stroke-width="1"/><path d="M64 48 L74 41 L106 41 L116 48 Z" fill="#535961" stroke="#33281f" stroke-width="1.1"/><rect x="72" y="48" width="36" height="5" fill="#9e4736" stroke="#33281f" stroke-width="1"/><path d="M70 37 L78 31 L102 31 L110 37 Z" fill="#535961" stroke="#33281f" stroke-width="1.1"/><rect x="76" y="37" width="28" height="4.5" fill="#9e4736" stroke="#33281f" stroke-width="1"/><path d="M75 27 L82 21 L98 21 L105 27 Z" fill="#535961" stroke="#33281f" stroke-width="1.1"/><rect x="80" y="27" width="20" height="4.5" fill="#9e4736" stroke="#33281f" stroke-width="1"/><line x1="90" y1="5" x2="90" y2="21" stroke="#7a6c4b" stroke-width="2"/><line x1="86" y1="10" x2="94" y2="10" stroke="#6b8c7d" stroke-width="1.4"/><line x1="85.5" y1="14" x2="94.5" y2="14" stroke="#6b8c7d" stroke-width="1.4"/></svg>`,
  era: 'Asuka Period · 607 AD',
  location: 'Ikaruga, Nara Prefecture, Japan',
  tagline: 'Five unbolted timber tiers, masugumi friction brackets, and the floating shinbashira heart pillar.',
  palette: ['#e3dfd2', '#9e4736', '#6b533e'],
  worldWidth: 2200,
  worldHeight: 1250,
  defaultFocus: { x: 1100, y: 640, zoom: 0.72 },
  callouts: CALLOUTS,
  actions: [
    {
      id: 'toggle-quake',
      label: 'Trigger M7.5 Earthquake',
      description: 'Shake the ground strata to watch the five tiers dance out-of-phase around the heart pillar.',
      icon: 'quake',
      isActive: (s) => Boolean((s as unknown as HoryujiState).quakeActive),
    },
    {
      id: 'toggle-damping',
      label: 'Show Friction & Phase-Lag',
      description: 'Highlight masugumi wood-friction heat and counter-phase displacement vectors.',
      icon: 'heat',
      isActive: (s) => Boolean((s as unknown as HoryujiState).dampingOverlay),
    },
    {
      id: 'toggle-sakura',
      label: 'Nara Sakura Breeze',
      description: 'Send cherry blossom petals drifting across the temple courtyard and pagoda eaves.',
      icon: 'sakura',
      isActive: (s) => Boolean((s as unknown as HoryujiState).sakuraActive),
    },
    {
      id: 'toggle-lanterns',
      label: 'Twilight Temple Lanterns',
      description: 'Shift Ikaruga to warm dusk with glowing stone tōrō and paper andon lanterns.',
      icon: 'lamp',
      isActive: (s) => Boolean((s as unknown as HoryujiState).lanternsActive),
    },
  ],
  createState: () => {
    const state: HoryujiState = {
      quakeActive: false,
      quakeIntensity: 0.08,
      seismicPhase: 0,
      dampingOverlay: false,
      sakuraActive: true,
      lanternsActive: false,
      twilight: 0,
      groundShiftX: 0,
      groundShiftY: 0,
      tierOffsets: [0, 0, 0, 0, 0],
      tierTilts: [0, 0, 0, 0, 0],
      pillarBaseX: 0,
      pillarTopX: 0,
      petals: createInitialPetals(),
      people: createPeople(),
    };
    return state as unknown as Record<string, unknown>;
  },
  triggerAction: (raw, actionId) => {
    const s = raw as unknown as HoryujiState;
    if (actionId === 'toggle-quake') {
      s.quakeActive = !s.quakeActive;
      if (s.quakeActive) soundEngine.playBoom();
      else soundEngine.playClick();
    } else if (actionId === 'toggle-damping') {
      s.dampingOverlay = !s.dampingOverlay;
      soundEngine.playClick();
    } else if (actionId === 'toggle-sakura') {
      s.sakuraActive = !s.sakuraActive;
      if (s.sakuraActive) soundEngine.playSteam();
      else soundEngine.playClick();
    } else if (actionId === 'toggle-lanterns') {
      s.lanternsActive = !s.lanternsActive;
      soundEngine.playBell();
    }
  },
  getPeople: (raw) => (raw as unknown as HoryujiState).people,
  update: (raw, dt, elapsed) => {
    const s = raw as unknown as HoryujiState;

    const targetQuake = s.quakeActive ? 1.0 : 0.07;
    s.quakeIntensity += (targetQuake - s.quakeIntensity) * Math.min(1, dt * 2.5);

    const targetTwilight = s.lanternsActive ? 1.0 : 0.0;
    s.twilight += (targetTwilight - s.twilight) * Math.min(1, dt * 1.8);

    const phaseRate = s.quakeActive ? 5.6 : 1.05;
    s.seismicPhase += dt * phaseRate;

    // Ground seismic wave oscillation
    if (s.quakeIntensity > 0.14) {
      s.groundShiftX =
        s.quakeIntensity *
        (Math.sin(s.seismicPhase * 2.4) * 13 + Math.sin(s.seismicPhase * 5.1) * 4.5);
      s.groundShiftY = s.quakeIntensity * Math.cos(s.seismicPhase * 6.2) * 1.7;
    } else {
      s.groundShiftX *= Math.max(0, 1 - dt * 5);
      s.groundShiftY *= Math.max(0, 1 - dt * 5);
    }

    // 5 independent timber tiers: out-of-phase serpentine "snake dance"
    for (let i = 0; i < 5; i++) {
      const phase = s.seismicPhase - i * 1.1;
      const swayAmp = s.quakeActive ? 15 + i * 3.4 : 1.2 + i * 0.25;
      s.tierOffsets[i] =
        s.groundShiftX * 0.42 + s.quakeIntensity * swayAmp * Math.sin(phase);
      s.tierTilts[i] = s.quakeIntensity * (s.quakeActive ? 0.015 : 0.001) * Math.cos(phase);
    }

    // Shinbashira independent slow natural-period pendulum motion
    s.pillarBaseX = s.groundShiftX;
    s.pillarTopX =
      s.groundShiftX * 0.3 +
      s.quakeIntensity * (s.quakeActive ? 17 : 1.4) * Math.sin(s.seismicPhase * 0.46 + 0.7) +
      Math.sin(elapsed * 0.85) * 1.2;

    // Sakura petals drift across Nara
    if (s.sakuraActive) {
      for (const p of s.petals) {
        p.x += (p.vx + Math.sin(elapsed * 1.5 + p.swayOffset) * 12) * dt;
        p.y += p.vy * dt;
        p.rot += p.rotSpeed * dt;
        if (p.x > 2240) p.x = -40;
        if (p.y > COURTYARD_Y + 30) {
          p.y = -20;
          p.x = (p.x + 370) % 2200;
        }
      }
    }

    // Update animated people positions & dynamic thoughts
    for (const p of s.people) {
      p.walkPhase += dt * (s.quakeActive ? 4.2 : 1.4);
      if (p.id === 'hp-apprentice') {
        p.x = 1044 + s.tierOffsets[2];
        p.thought = s.quakeActive
          ? 'Whoa! Floor 3 is swaying opposite Floor 2—the shinbashira gap just buffered our drift!'
          : 'Checking the 20 cm clearance collar—Floor 3 never touches the shinbashira at rest!';
      } else if (p.id === 'hp-seismologist') {
        p.x = 1568 + s.groundShiftX;
        p.thought = s.quakeActive
          ? 'Serpentine counter-phase confirmed! The 5 stories cancel each other’s resonance.'
          : s.dampingOverlay
            ? 'Look at the masugumi amber glow—dry cypress friction damps shock before bolts ever could.'
            : 'Measuring how each unbolted story lags 63° behind the floor below it.';
      } else if (p.id === 'hp-miya-daiku') {
        p.x = 842 + s.groundShiftX;
        p.thought = s.quakeActive
          ? 'Hold fast! Our unbolted cypress joinery is flexing just as my ancestors designed.'
          : 'Zero iron nails—only seasoned hinoki cypress cut to last a thousand years.';
      } else if (p.id === 'hp-joiner') {
        p.x = 1338 + s.groundShiftX;
        p.thought = s.dampingOverlay
          ? 'Every masu bearing block converts lateral tremor shear into gentle friction warmth.'
          : 'Every masu block seats snugly into the hijiki arm, ready to absorb tremor shear.';
      } else if (p.id === 'hp-monk') {
        p.x = 618 + Math.sin(elapsed * 0.45) * 28 + s.groundShiftX;
        p.facing = Math.cos(elapsed * 0.45) >= 0 ? 1 : -1;
        p.thought = s.lanternsActive
          ? 'The stone tōrō lanterns are lit—may peace guard Ikaruga tonight.'
          : s.sakuraActive
            ? 'Sweeping fallen sakura petals from the raked shirasu gravel before evening prayers.'
            : 'Six hundred years before castles rose, this pagoda already stood serene.';
      } else if (p.id === 'hp-roofer') {
        p.x = 742 + s.groundShiftX;
        p.thought = s.quakeActive
          ? 'Hear those bronze wind bells ring! The heavy roof eaves balance each story like a spinning top.'
          : 'Inspecting the deep hongawara tile overhang and bronze wind bells.';
      }
    }
  },
  draw: (ctx, raw, elapsed, options) => {
    const s = raw as unknown as HoryujiState;

    // 1. Sky gradient (sunlit Nara parchment -> warm dusk twilight)
    drawPaperSky(
      ctx,
      2200,
      COURTYARD_Y,
      mixHex('#d9ded4', '#41475a', s.twilight),
      mixHex('#e9e4d4', '#866b6b', s.twilight),
      mixHex('#f2ead9', '#d6ac83', s.twilight)
    );

    // Subtle twilight crescent moon & stars
    if (s.twilight > 0.25) {
      ctx.save();
      ctx.globalAlpha = (s.twilight - 0.25) * 1.1;
      ctx.fillStyle = '#fbf0d2';
      ctx.beginPath();
      ctx.arc(380, 155, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = mixHex('#d9ded4', '#4a4f62', s.twilight);
      ctx.beginPath();
      ctx.arc(389, 148, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Soft drifting parchment clouds
    drawCloud(ctx, 210 + Math.sin(elapsed * 0.08) * 20, 175, 1.05, lerp(0.45, 0.16, s.twilight));
    drawCloud(ctx, 1690 + Math.cos(elapsed * 0.06) * 24, 150, 1.2, lerp(0.42, 0.15, s.twilight));
    drawCloud(ctx, 1440, 265, 0.8, lerp(0.35, 0.12, s.twilight));

    // 2. Nara hills, distant cloister walls & flanking Japanese trees
    drawNaraHills(ctx, s.twilight);
    drawPineTree(ctx, 240, COURTYARD_Y, 1.15, s.twilight);
    drawPineTree(ctx, 1960, COURTYARD_Y, 1.2, s.twilight);
    drawSakuraTree(ctx, 415, COURTYARD_Y, 1.05, s.twilight);
    drawSakuraTree(ctx, 1785, COURTYARD_Y, 1.0, s.twilight);

    // 3. Stone Tōrō courtyard lanterns
    drawStoneLantern(ctx, 540 + s.groundShiftX, COURTYARD_Y + s.groundShiftY, 1.05, s.twilight);
    drawStoneLantern(ctx, 1660 + s.groundShiftX, COURTYARD_Y + s.groundShiftY, 1.05, s.twilight);

    // 4. Subterranean strata, Hanchiku core, Kidan podium & Shinso footing
    drawSubterraneanStrata(ctx, s, elapsed);

    // 5. Timber scaffold for the Temple Roofer beside Tier 1 eave
    drawRooferScaffold(ctx, s);

    // 6. Five Independent Timber Tiers (drawn bottom-to-top so eaves cascade cleanly)
    for (const tier of TIERS) {
      drawTierCutaway(ctx, tier, s, elapsed);
    }

    // 7. Continuous Floating Shinbashira Heart Pillar & Bronze Kurin Spire
    // Drawn after tier backgrounds so it sits cleanly inside the central shaft gaps!
    drawShinbashiraAndKurin(ctx, s);

    // 8. Drifting Sakura Petals across Nara courtyard
    drawSakuraPetals(ctx, s.petals, s.sakuraActive, elapsed);

    // 9. Animated People
    for (const p of s.people) {
      drawPerson(ctx, p, options.followedPersonId === p.id, options.hoveredPersonId === p.id);
    }

    // 10. World Labels & Callouts
    if (options.showLabels) {
      drawWorldLabel(ctx, 'BRONZE KURIN SPIRE', 1248, 130, 12.5, 'left');
      drawWorldLabel(ctx, '5 INDEPENDENT UNBOLTED TIERS', 725, 445, 13, 'right');
      drawWorldLabel(ctx, 'FLOATING SHINBASHIRA (ZERO FLOOR LOAD)', 1425, 520, 12.5, 'left');
      drawWorldLabel(ctx, 'MASUGUMI FRICTION BRACKETS', 1485, 765, 12.5, 'left');
      drawWorldLabel(ctx, 'KIDAN PODIUM & HANCHIKU EARTH', 740, 982, 12.5, 'right');
      drawWorldLabel(ctx, 'SHINSO FOUNDATION STONE', 1100, 1112, 13.5, 'center');

      // Subtle dashed guide lines from labels to key anatomy
      ctx.save();
      ctx.strokeStyle = INK_FAINT;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(1240, 130);
      ctx.lineTo(1124, 155);
      ctx.moveTo(1418, 520);
      ctx.lineTo(1118, 545);
      ctx.stroke();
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

export default horyujiPagodaScene;
