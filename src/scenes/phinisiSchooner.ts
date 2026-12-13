import {
  INK,
  INK_SOFT,
  drawCalloutBadge,
  drawCloud,
  drawCutawayChamber,
  drawPaperSky,
  drawPerson,
  drawWaterBand,
  drawWorldLabel,
} from '../engine/drawUtils';
import { soundEngine } from '../engine/sound';
import { Callout, Person, SceneAction, SceneDefinition } from '../engine/types';

interface SprayParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
}

interface GalleySmoke {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
}

interface ReefFish {
  x: number;
  y: number;
  speed: number;
  size: number;
  color: string;
  phase: number;
}

interface PhinisiState {
  sailsFull: boolean;
  sailProgress: number; // 0 (reefed) .. 1 (all 7 sails set)
  monsoonActive: boolean;
  monsoonIntensity: number; // 0 .. 1
  derrickLowered: boolean;
  derrickProgress: number; // 0 (stowed high) .. 1 (lowered into hold)
  starlightNight: boolean;
  starlightBlend: number; // 0 (day) .. 1 (night)
  heave: number;
  pitch: number;
  rudderAngle: number;
  spray: SprayParticle[];
  galleySmoke: GalleySmoke[];
  fish: ReefFish[];
  mantaX: number;
  people: Person[];
}

const W = 2200;
const H = 1250;
const WATER_Y = 855;
const PIVOT_X = 1100;
const PIVOT_Y = 840;

const CALLOUTS: Callout[] = [
  {
    id: 'ph-01',
    number: 1,
    title: 'Shell-First Ironwood (Ulin) Hull & Dowels',
    subtitle: 'Planks edge-joined with wooden pasak before internal ribs',
    category: 'Structure',
    x: 785,
    y: 958,
    tourZoom: 1.65,
    description:
      'Unlike European ships built frame-first, a Phinisi hull is sculpted shell-first from dense Bornean ironwood (ulin) planks bent over fire and pegged edge-to-edge with wooden dowels (pasak). Curved bitti-wood ribs are fitted only after the outer shell takes shape.',
    funFact:
      'Ironwood is so dense that it sinks in seawater and resists tropical shipworms (teredo) for decades without copper sheathing.',
    engineeringNote:
      'Edge-dowelled strakes with baruk palm-fiber caulking create a monocoque-like timber shell that distributes wave hogging and sagging stresses continuously along the grain rather than concentrating shear at iron nail holes.',
  },
  {
    id: 'ph-02',
    number: 2,
    title: 'Seven-Sail Gaff-Schooner Rig',
    subtitle: 'Three jibs, two gaff mainsails, and two towering topsails',
    category: 'Machinery',
    x: 1065,
    y: 410,
    tourZoom: 1.22,
    description:
      'The iconic Phinisi sail plan combines seven sails across two tall masts and a long bowsprit: three triangular jibs forward, two towering standing-gaff mainsails, and two high topsails—symbolizing the seven seas and seven verses of Al-Fatihah.',
    funFact:
      'Unlike Western gaff schooners whose heavy gaff spars are hauled up and down, traditional Phinisi gaffs remain fixed aloft while the sails are furled horizontally toward the mast like curtains.',
    engineeringNote:
      'Dividing sail area across seven smaller panels keeps center-of-effort balanced across shifting monsoon squalls, allowing a modest crew to shorten canvas rapidly without heavy winches.',
  },
  {
    id: 'ph-03',
    number: 3,
    title: 'Twin Side-Hung Stern Rudders (Guling)',
    subtitle: 'Dual external steering blades mounted on quarter beams',
    category: 'Engineering',
    x: 1658,
    y: 905,
    tourZoom: 1.65,
    description:
      'Rather than a single centerline pintle rudder, traditional Phinisi vessels steer with twin long-bladed wooden rudders (guling) slung outboard on heavy quarter crossbeams (sangkilang), linked by curved tillers and rope tackles.',
    funFact:
      'In shallow coral lagoons or when beaching at low tide, the crew can unlash and lift either side rudder clear of the reef in minutes.',
    engineeringNote:
      'When the schooner heels under strong beam winds, the leeward side-hung rudder stays deeply immersed in undisturbed laminar flow, maintaining directional authority even at steep heel angles.',
  },
  {
    id: 'ph-04',
    number: 4,
    title: 'Spice & Timber Cargo Hold (Maluku Trade)',
    subtitle: 'Woven clove sacks, teak beams, and earthen tempayan jars',
    category: 'Daily Life',
    x: 960,
    y: 892,
    tourZoom: 1.6,
    description:
      'For centuries, Bugis-Makassar Phinisi schooners formed the lifeblood of the Indonesian archipelago, carrying aromatic Maluku cloves, nutmeg, sandalwood, and Sulawesi teak across the Flores and Banda Seas.',
    funFact:
      'Fresh drinking water was kept cool for months in thick-walled glazed earthenware tempayan jars wedged securely between timber dunnage.',
    engineeringNote:
      'Dense teak logs and stone ballast are stowed low along the keelson to maximize metacentric height (GM), countering the heeling moment of the tall 7-sail rig while keeping moisture-sensitive spice sacks dry above the bilge sump.',
  },
  {
    id: 'ph-05',
    number: 5,
    title: 'Aft Ambeng Deckhouse & Star Navigation',
    subtitle: 'Overhanging captain’s gallery, compass & equatorial star lore',
    category: 'Secret',
    x: 1525,
    y: 742,
    tourZoom: 1.6,
    description:
      'Projecting gracefully beyond the sternpost sits the carved ambeng deckhouse—command bridge, chartroom, and sanctuary for the captain (Punggawa). At night, Bugis navigators paired brass compasses with equatorial constellations like the Southern Cross (Bintang Pari).',
    funFact:
      'Traditional Sulawesi wayfinders also read swell refraction patterns, bioluminescent plankton trails, and seabird flight paths to pinpoint islands beyond the horizon.',
    engineeringNote:
      'Cantilevered stern framing shifts steering and command weight slightly aft to balance the forward drive of the three bowsprit jibs, reducing weather helm on long monsoon reaches.',
  },
  {
    id: 'ph-06',
    number: 6,
    title: 'Panrita Lopi Blueprint-Free Craftsmanship',
    subtitle: 'UNESCO Intangible Cultural Heritage of South Sulawesi',
    category: 'Engineering',
    x: 1125,
    y: 785,
    tourZoom: 1.55,
    description:
      'In the coastal shipyards of Tana Beru and Bira, master boatbuilders (Panrita Lopi) shape 30-meter ocean-going schooners entirely by eye, hand-span proportions, and ancestral oral geometry—never drawing a single paper blueprint.',
    funFact:
      'Every major build begins with sacred rituals (annattara and ammosi), including drilling a symbolic "navel" (posi) in the center of the keel to give the vessel spirit.',
    engineeringNote:
      'Symmetry is controlled through proportional string-line offsets and natural timber curvature selection—matching organically curved bitti branches directly to hull flare so wood grain never shears across bends.',
  },
];

const ACTIONS: SceneAction[] = [
  {
    id: 'toggle-sails',
    label: 'Set All 7 Sails',
    description: 'Unfurl or reef all seven traditional gaff-schooner sails & jibs.',
    icon: '⛵',
    isActive: (s) => Boolean((s as unknown as PhinisiState).sailsFull),
  },
  {
    id: 'toggle-monsoon',
    label: 'Monsoon Trade Wind',
    description: 'Summon fresh Flores Sea trade winds with lively swell & bow spray.',
    icon: '🌊',
    isActive: (s) => Boolean((s as unknown as PhinisiState).monsoonActive),
  },
  {
    id: 'toggle-derrick',
    label: 'Lower Cargo Derrick',
    description: 'Swing the wooden cargo boom to hoist or lower Maluku spice crates.',
    icon: '📦',
    isActive: (s) => Boolean((s as unknown as PhinisiState).derrickLowered),
  },
  {
    id: 'toggle-stars',
    label: 'Starlight Wayfinding Night',
    description: 'Sail beneath equatorial constellations, oil lanterns & glowing wake.',
    icon: '✨',
    isActive: (s) => Boolean((s as unknown as PhinisiState).starlightNight),
  },
];

function shipToWorld(lx: number, ly: number, heave: number, pitch: number): { x: number; y: number } {
  const dx = lx - PIVOT_X;
  const dy = ly - PIVOT_Y;
  const cos = Math.cos(pitch);
  const sin = Math.sin(pitch);
  return {
    x: PIVOT_X + dx * cos - dy * sin,
    y: PIVOT_Y + heave + dx * sin + dy * cos,
  };
}

function createPeople(): Person[] {
  return [
    {
      id: 'ph-panrita',
      name: 'Haji Daeng Baso',
      role: 'Panrita Lopi (Master Boatbuilder)',
      location: 'Midship Cutaway Deck',
      thought: 'Not a single blueprint—every ulin plank and pasak dowel follows the curve of the sea.',
      x: 1095,
      y: 785,
      facing: -1,
      walkPhase: 0,
      coatColor: '#7a4b2c',
      hatStyle: 'cap',
      hatColor: '#2d241e',
      holdingProp: 'scroll',
    },
    {
      id: 'ph-punggawa',
      name: 'Capt. La Ode Arung',
      role: 'Punggawa (Phinisi Captain)',
      location: 'Aft Ambeng Deckhouse',
      thought: 'Steady west-southwest across the Flores Sea toward Makassar.',
      x: 1495,
      y: 784,
      facing: -1,
      walkPhase: 0.4,
      coatColor: '#2c4654',
      hatStyle: 'cap',
      hatColor: '#1f2e36',
    },
    {
      id: 'ph-helmsman',
      name: 'Darmawan',
      role: 'Helmsman (Jurumudi)',
      location: 'Twin Guling Rudder Station',
      thought: 'Both side-hung rudders biting clean—holding her true on the swell!',
      x: 1600,
      y: 784,
      facing: -1,
      walkPhase: 0.9,
      coatColor: '#4c6d6b',
      hatStyle: 'sailor',
    },
    {
      id: 'ph-topman',
      name: 'Ruslan',
      role: 'Topman (Sawi Rigging Crew)',
      location: 'Foremast Shrouds',
      thought: 'Haul the gaff halyard taut—let the seven sails drink the trade wind!',
      x: 842,
      y: 470,
      facing: 1,
      walkPhase: 1.4,
      coatColor: '#9c5a3c',
      hatStyle: 'none',
    },
    {
      id: 'ph-merchant',
      name: 'Siti Rahma',
      role: 'Spice Merchant',
      location: 'Main Spice Cargo Hold',
      thought: 'Forty sacks of Ambon cloves and Banda nutmeg—dry and fragrant above the bilge!',
      x: 925,
      y: 924,
      facing: 1,
      walkPhase: 2.1,
      coatColor: '#8d3f36',
      hatStyle: 'bonnet',
      hatColor: '#c9974c',
    },
    {
      id: 'ph-cook',
      name: 'Pak Amir',
      role: 'Galley Cook',
      location: 'Crew Galley & Berths',
      thought: 'Simmering spiced fish broth over the clay brazier for the watch change.',
      x: 1320,
      y: 908,
      facing: -1,
      walkPhase: 0.6,
      coatColor: '#697859',
      hatStyle: 'none',
      holdingProp: 'shovel',
    },
  ];
}

function createFish(): ReefFish[] {
  const colors = ['#d98c45', '#55a3a8', '#d4b44a', '#c9624c', '#74b89a'];
  const list: ReefFish[] = [];
  for (let i = 0; i < 14; i++) {
    list.push({
      x: (i * 165 + 90) % W,
      y: 985 + ((i * 53) % 145),
      speed: 18 + (i % 5) * 9,
      size: 6 + (i % 4) * 2.2,
      color: colors[i % colors.length],
      phase: i * 0.9,
    });
  }
  return list;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function blendHex(hexA: string, hexB: string, t: number): string {
  const clamp = Math.max(0, Math.min(1, t));
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const r = Math.round(lerp((a >> 16) & 255, (b >> 16) & 255, clamp));
  const g = Math.round(lerp((a >> 8) & 255, (b >> 8) & 255, clamp));
  const bl = Math.round(lerp(a & 255, b & 255, clamp));
  return `rgb(${r}, ${g}, ${bl})`;
}

// ============================================================================
// DRAWING HELPERS
// ============================================================================

function drawSkyAndStars(
  ctx: CanvasRenderingContext2D,
  s: PhinisiState,
  elapsed: number
) {
  const night = s.starlightBlend;
  const top = blendHex('#c7dad7', '#131e2c', night);
  const mid = blendHex('#e3e5d8', '#1d2f44', night);
  const bot = blendHex('#f2ead9', '#2b4054', night);
  drawPaperSky(ctx, W, WATER_Y + 20, top, mid, bot);

  // Warm tropical sun glow in day, crescent moon at night
  if (night < 0.85) {
    ctx.save();
    ctx.globalAlpha = (1 - night) * 0.55;
    const sunGrad = ctx.createRadialGradient(340, 210, 12, 340, 210, 180);
    sunGrad.addColorStop(0, 'rgba(255, 246, 210, 0.95)');
    sunGrad.addColorStop(0.45, 'rgba(255, 232, 178, 0.35)');
    sunGrad.addColorStop(1, 'rgba(255, 232, 178, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(340, 210, 180, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Starlight Wayfinding Night sky: stars, crescent moon & Bugis constellations
  if (night > 0.03) {
    ctx.save();
    ctx.globalAlpha = night;

    // Starfield
    for (let i = 0; i < 120; i++) {
      const sx = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1 * W;
      const sy = ((Math.sin(i * 78.233) * 23421.631) % 1 + 1) % 1 * (WATER_Y - 120);
      const twinkle = 0.45 + 0.55 * Math.sin(elapsed * (1.8 + (i % 4) * 0.7) + i);
      const r = i % 9 === 0 ? 2.1 : i % 3 === 0 ? 1.4 : 0.95;
      ctx.fillStyle = `rgba(255, 246, 218, ${twinkle * 0.9})`;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crescent Moon
    ctx.save();
    ctx.translate(1855, 165);
    ctx.fillStyle = '#f6e7bd';
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#182738';
    ctx.beginPath();
    ctx.arc(10, -6, 23, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Equatorial Wayfinding Constellations + glowing guide lines
    const drawConstellation = (
      pts: Array<[number, number]>,
      edges: Array<[number, number]>,
      label: string,
      lx: number,
      ly: number
    ) => {
      ctx.save();
      ctx.strokeStyle = 'rgba(232, 202, 134, 0.42)';
      ctx.lineWidth = 1.1;
      ctx.setLineDash([5, 5]);
      for (const [a, b] of edges) {
        ctx.beginPath();
        ctx.moveTo(pts[a][0], pts[a][1]);
        ctx.lineTo(pts[b][0], pts[b][1]);
        ctx.stroke();
      }
      ctx.setLineDash([]);
      for (const [px, py] of pts) {
        const glow = ctx.createRadialGradient(px, py, 1, px, py, 10);
        glow.addColorStop(0, 'rgba(255, 244, 204, 0.95)');
        glow.addColorStop(1, 'rgba(255, 224, 150, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(px, py, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fff9e6';
        ctx.beginPath();
        ctx.arc(px, py, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.font = '600 11px "Cormorant Garamond", Georgia, serif';
      ctx.fillStyle = 'rgba(242, 222, 170, 0.72)';
      ctx.textAlign = 'center';
      ctx.fillText(label, lx, ly);
      ctx.restore();
    };

    // Bintang Pari (Southern Cross — key Bugis southward guide)
    drawConstellation(
      [
        [375, 165],
        [370, 275],
        [325, 218],
        [422, 212],
      ],
      [
        [0, 1],
        [2, 3],
      ],
      'BINTANG PARI (SOUTHERN CROSS)',
      375,
      305
    );

    // Bintang Lajar (Scorpius / Sail-star guide)
    drawConstellation(
      [
        [1540, 150],
        [1585, 185],
        [1632, 210],
        [1685, 225],
        [1735, 205],
        [1758, 168],
      ],
      [
        [0, 1],
        [1, 2],
        [2, 3],
        [3, 4],
        [4, 5],
      ],
      'BINTANG LAJAR (SAIL CONSTELLATION)',
      1655,
      254
    );

    // Subtle navigation bearing arc from Bintang Pari toward the ship's bowsprit
    ctx.strokeStyle = 'rgba(232, 202, 134, 0.22)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 7]);
    ctx.beginPath();
    ctx.moveTo(370, 275);
    ctx.lineTo(370, 620);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.restore();
  }

  // Drifting trade-wind clouds
  const cloudSpeed = 9 + s.monsoonIntensity * 26;
  const cloudAlpha = lerp(0.5, 0.14, night);
  const clouds = [
    { x: 180, y: 155, sc: 1.15 },
    { x: 640, y: 120, sc: 0.95 },
    { x: 1180, y: 140, sc: 1.25 },
    { x: 1690, y: 115, sc: 1.0 },
    { x: 2040, y: 185, sc: 0.85 },
  ];
  for (const c of clouds) {
    const cx = ((c.x - elapsed * cloudSpeed) % (W + 300) + (W + 300)) % (W + 300) - 150;
    drawCloud(ctx, cx, c.y, c.sc, cloudAlpha);
  }

  // Distant gliding seabirds (frigatebirds)
  if (night < 0.7) {
    ctx.save();
    ctx.strokeStyle = `rgba(51, 40, 31, ${(1 - night) * 0.45})`;
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 5; i++) {
      const bx = ((420 + i * 310 + elapsed * (24 + i * 4)) % (W + 120)) - 60;
      const by = 225 + (i % 3) * 48 + Math.sin(elapsed * 2 + i) * 7;
      const flap = Math.sin(elapsed * 5.2 + i * 1.7) * 4;
      ctx.beginPath();
      ctx.moveTo(bx - 9, by + flap);
      ctx.quadraticCurveTo(bx - 4, by - 4, bx, by);
      ctx.quadraticCurveTo(bx + 4, by - 4, bx + 9, by + flap);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawSulawesiHorizon(ctx: CanvasRenderingContext2D, s: PhinisiState) {
  const night = s.starlightBlend;
  ctx.save();

  // Far volcanic ridge (Mount Lompobattang / Bira peninsula)
  ctx.fillStyle = blendHex('#b8c7c1', '#1e2f3d', night);
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  ctx.lineTo(0, 815);
  ctx.quadraticCurveTo(160, 770, 310, 795);
  ctx.quadraticCurveTo(470, 735, 620, 792);
  ctx.quadraticCurveTo(790, 825, 970, 812);
  ctx.quadraticCurveTo(1230, 782, 1460, 804);
  ctx.quadraticCurveTo(1690, 745, 1880, 768);
  ctx.quadraticCurveTo(2050, 792, W, 808);
  ctx.lineTo(W, WATER_Y);
  ctx.closePath();
  ctx.fill();

  // Closer Bira limestone headland & Tana Beru coastal palms
  ctx.fillStyle = blendHex('#9eb2a7', '#182530', night);
  ctx.beginPath();
  ctx.moveTo(1560, WATER_Y);
  ctx.quadraticCurveTo(1710, 812, 1875, 818);
  ctx.quadraticCurveTo(2020, 822, W, 830);
  ctx.lineTo(W, WATER_Y);
  ctx.closePath();
  ctx.fill();

  // Subtle horizon ink contour
  ctx.strokeStyle = night > 0.5 ? 'rgba(180, 200, 210, 0.14)' : 'rgba(51, 40, 31, 0.22)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(0, 815);
  ctx.quadraticCurveTo(160, 770, 310, 795);
  ctx.quadraticCurveTo(470, 735, 620, 792);
  ctx.quadraticCurveTo(790, 825, 970, 812);
  ctx.quadraticCurveTo(1230, 782, 1460, 804);
  ctx.quadraticCurveTo(1690, 745, 1880, 768);
  ctx.quadraticCurveTo(2050, 792, W, 808);
  ctx.stroke();

  // Tiny distant Tana Beru boatyard shed & lantern on right headland
  ctx.fillStyle = blendHex('#7b624b', '#262321', night);
  ctx.fillRect(1915, 812, 32, 12);
  ctx.beginPath();
  ctx.moveTo(1910, 812);
  ctx.lineTo(1931, 802);
  ctx.lineTo(1952, 812);
  ctx.closePath();
  ctx.fill();
  if (night > 0.25) {
    ctx.fillStyle = `rgba(255, 205, 110, ${night * 0.85})`;
    ctx.beginPath();
    ctx.arc(1931, 818, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawFloresSeaBackground(
  ctx: CanvasRenderingContext2D,
  s: PhinisiState,
  elapsed: number
) {
  const night = s.starlightBlend;
  const topWater = blendHex('#86b5b4', '#1b3847', night);
  const botWater = blendHex('#3d6d75', '#0e1f2b', night);

  drawWaterBand(ctx, 0, WATER_Y, W, H - WATER_Y, elapsed * (1 + s.monsoonIntensity * 1.4), topWater, botWater);

  // Underwater sunlit shafts (daytime)
  if (night < 0.85) {
    ctx.save();
    ctx.globalAlpha = (1 - night) * 0.16;
    for (let i = 0; i < 6; i++) {
      const rx = 210 + i * 350 + Math.sin(elapsed * 0.6 + i) * 24;
      const grad = ctx.createLinearGradient(rx, WATER_Y, rx - 90, H);
      grad.addColorStop(0, 'rgba(248, 250, 232, 0.9)');
      grad.addColorStop(1, 'rgba(248, 250, 232, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(rx, WATER_Y);
      ctx.lineTo(rx + 68, WATER_Y);
      ctx.lineTo(rx - 25, H);
      ctx.lineTo(rx - 105, H);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Deep Flores Sea sandy seabed & coral reef
  ctx.save();
  ctx.fillStyle = blendHex('#7d8b7d', '#142228', night);
  ctx.beginPath();
  ctx.moveTo(0, H);
  ctx.lineTo(0, 1165);
  ctx.quadraticCurveTo(320, 1132, 650, 1162);
  ctx.quadraticCurveTo(1040, 1192, 1420, 1152);
  ctx.quadraticCurveTo(1820, 1122, W, 1158);
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();

  // Coral outcrops (staghorn & brain corals)
  const reefClusters = [
    { x: 220, y: 1155, col: blendHex('#b87059', '#3d3336', night), sc: 1.1 },
    { x: 470, y: 1152, col: blendHex('#c49a52', '#403a2a', night), sc: 0.9 },
    { x: 1520, y: 1148, col: blendHex('#a8656b', '#382a34', night), sc: 1.15 },
    { x: 1790, y: 1138, col: blendHex('#6c9678', '#243a33', night), sc: 1.0 },
    { x: 2010, y: 1150, col: blendHex('#b57554', '#3a2d28', night), sc: 0.95 },
  ];
  for (const rc of reefClusters) {
    ctx.save();
    ctx.translate(rc.x, rc.y);
    ctx.scale(rc.sc, rc.sc);
    ctx.strokeStyle = rc.col;
    ctx.lineWidth = 4.2;
    ctx.lineCap = 'round';
    for (let b = -2; b <= 2; b++) {
      ctx.beginPath();
      ctx.moveTo(b * 10, 6);
      ctx.quadraticCurveTo(b * 16, -14, b * 22, -26 - Math.abs(b) * 3);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(b * 15, -10);
      ctx.lineTo(b * 15 + (b >= 0 ? 9 : -9), -20);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Graceful Manta Ray gliding below the keel
  const mx = s.mantaX;
  const my = 1092 + Math.sin(elapsed * 1.4) * 10;
  const wingFlap = Math.sin(elapsed * 2.6) * 11;
  ctx.save();
  ctx.translate(mx, my);
  ctx.fillStyle = blendHex('#2f515b', '#132734', night);
  ctx.strokeStyle = blendHex('#1d353c', '#0b1822', night);
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-42, 0); // head
  ctx.quadraticCurveTo(-18, -22 - wingFlap, 10, -26 - wingFlap);
  ctx.quadraticCurveTo(22, -8, 34, 0);
  ctx.quadraticCurveTo(22, 10, 6, 18 + wingFlap * 0.45);
  ctx.quadraticCurveTo(-20, 14, -42, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Whip tail
  ctx.beginPath();
  ctx.moveTo(34, 0);
  ctx.quadraticCurveTo(56, 3 + wingFlap * 0.2, 78, -2);
  ctx.stroke();
  // Pale belly highlight
  ctx.fillStyle = 'rgba(220, 235, 230, 0.25)';
  ctx.beginPath();
  ctx.ellipse(-6, 3, 18, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // School of tropical reef fish
  for (const f of s.fish) {
    const fy = f.y + Math.sin(elapsed * 3.1 + f.phase) * 4;
    ctx.save();
    ctx.translate(f.x, fy);
    ctx.fillStyle = night > 0.5 ? '#4c7c88' : f.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, f.size, f.size * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(f.size * 0.85, 0);
    ctx.lineTo(f.size * 1.5, -f.size * 0.48);
    ctx.lineTo(f.size * 1.5, f.size * 0.48);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

function drawTwinRudders(ctx: CanvasRenderingContext2D, s: PhinisiState) {
  const angle = s.rudderAngle;

  // Draw far-side (starboard) rudder slightly offset behind the stern
  const drawSingleRudder = (ox: number, oy: number, isNear: boolean) => {
    ctx.save();
    ctx.translate(ox, oy);
    ctx.rotate(0.18 + angle * (isNear ? 1 : 0.7));

    // Heavy ironwood rudder stock & long flared blade plunging into the sea
    ctx.fillStyle = isNear ? '#6b472d' : '#4f3421';
    ctx.strokeStyle = INK;
    ctx.lineWidth = isNear ? 1.8 : 1.3;
    ctx.beginPath();
    ctx.moveTo(-7, -14);
    ctx.lineTo(7, -14);
    ctx.lineTo(13, 148);
    ctx.quadraticCurveTo(22, 185, 16, 206);
    ctx.lineTo(-10, 204);
    ctx.quadraticCurveTo(-12, 165, -7, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Ironwood dowel pins along rudder blade
    if (isNear) {
      ctx.fillStyle = '#3b2416';
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.arc(2, 42 + i * 34, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      // Curved carved wooden tiller (celaga) reaching forward to helmsman
      ctx.strokeStyle = '#5c3c24';
      ctx.lineWidth = 5.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.quadraticCurveTo(-36, -24, -74, -14);
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }
    ctx.restore();
  };

  // Far-side rudder (drawn first)
  drawSingleRudder(1668, 818, false);

  // Heavy protruding quarter crossbeam (sangkilang) & lashings
  ctx.save();
  ctx.fillStyle = '#5a3b24';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.fillRect(1590, 796, 86, 15);
  ctx.strokeRect(1590, 796, 86, 15);
  // Rattan rope lashing collars
  ctx.strokeStyle = '#c4a672';
  ctx.lineWidth = 2.2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(1636 + i * 4, 794);
    ctx.lineTo(1636 + i * 4, 813);
    ctx.stroke();
  }
  ctx.restore();

  // Near-side (port) rudder
  drawSingleRudder(1642, 810, true);
}

function drawPhinisiHullAndInteriors(
  ctx: CanvasRenderingContext2D,
  s: PhinisiState,
  elapsed: number
) {
  const night = s.starlightBlend;

  // 1. OUTER HULL SILHOUETTE (Shell-First Ironwood / Ulin)
  ctx.save();
  ctx.beginPath();
  // Graceful Phinisi bow stempost (left) -> keel -> rising stern counter (right)
  ctx.moveTo(418, 728); // bow stem head
  ctx.quadraticCurveTo(465, 845, 570, 955); // curved forefoot
  ctx.lineTo(1485, 962); // heavy ulin keel (lunas)
  ctx.quadraticCurveTo(1595, 952, 1658, 845); // rising sternpost
  ctx.lineTo(1718, 742); // overhanging stern counter
  ctx.lineTo(1435, 760); // aft deck sheer
  ctx.quadraticCurveTo(1060, 786, 418, 728); // sweeping midship sheer line
  ctx.closePath();

  const hullGrad = ctx.createLinearGradient(0, 730, 0, 968);
  hullGrad.addColorStop(0, '#9a6d47');
  hullGrad.addColorStop(0.45, '#7c5132');
  hullGrad.addColorStop(0.75, '#5b3922');
  hullGrad.addColorStop(1, '#3e2717');
  ctx.fillStyle = hullGrad;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Traditional painted upper bulwark stripe (cream & deep turquoise-teal)
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = '#efe5cf';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(418, 746);
  ctx.quadraticCurveTo(1060, 804, 1718, 760);
  ctx.stroke();

  ctx.strokeStyle = '#3d6e73';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(418, 756);
  ctx.quadraticCurveTo(1060, 814, 1718, 770);
  ctx.stroke();

  // Horizontal shell-first ironwood plank seams
  ctx.strokeStyle = 'rgba(40, 24, 14, 0.35)';
  ctx.lineWidth = 1.1;
  for (let row = 0; row < 9; row++) {
    const ry = 776 + row * 21;
    ctx.beginPath();
    ctx.moveTo(420, ry - 12);
    ctx.quadraticCurveTo(1060, ry + 18, 1700, ry - 6);
    ctx.stroke();
  }
  ctx.restore();

  // Heavy external ulin keel (lunas) beam along the bottom
  ctx.fillStyle = '#382214';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(558, 954);
  ctx.lineTo(1495, 961);
  ctx.lineTo(1490, 976);
  ctx.lineTo(568, 970);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 2. LONGITUDINAL CUTAWAY INTERIOR COMPARTMENTS
  // A. Bow Anchor Windlass & Cable Locker (x = 515..698, y = 788..930)
  drawCutawayChamber(ctx, 518, 796, 180, 128, '#e3d5ba', '#8c6e4c');

  // B. Main Spice & Timber Cargo Hold (x = 698..1195, y = 796..944)
  drawCutawayChamber(ctx, 698, 796, 497, 148, '#e8dcc3', '#7f6243');

  // C. Crew Galley & Sleeping Berths (x = 1195..1435, y = 796..936)
  drawCutawayChamber(ctx, 1195, 796, 240, 140, '#eadec7', '#8a6c4c');

  // D. Lower Stern Rudder-Gear & Provisions Store (x = 1435..1605, y = 796..905)
  drawCutawayChamber(ctx, 1435, 796, 170, 108, '#dfd1b4', '#86694a');

  // 3. EXPOSED SHELL-FIRST BITTI RIBS & PASAK WOODEN DOWELS
  ctx.save();
  // Vertical curved bitti ribs visible inside the cutaway hold back wall
  ctx.strokeStyle = 'rgba(116, 79, 48, 0.42)';
  ctx.lineWidth = 5.5;
  for (let rx = 548; rx <= 1575; rx += 54) {
    ctx.beginPath();
    ctx.moveTo(rx, 800);
    ctx.quadraticCurveTo(rx - 4, 872, rx + 2, rx < 1195 ? 940 : rx < 1435 ? 932 : 900);
    ctx.stroke();
  }

  // Thick cutaway rim showing edge-joined ulin strakes + wooden pasak dowels
  ctx.fillStyle = '#6c462a';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.fillRect(692, 940, 508, 15);
  ctx.strokeRect(692, 940, 508, 15);
  // Highlighted cylindrical pasak dowels bridging planks along the cutaway bottom
  for (let px = 712; px <= 1182; px += 28) {
    ctx.fillStyle = '#d4b27d';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 0.9;
    ctx.fillRect(px, 943, 5, 10);
    ctx.strokeRect(px, 943, 5, 10);
  }
  ctx.restore();

  // 4. INTERIOR DETAILS — BOW CABLE LOCKER & WINDLASS
  ctx.save();
  // Coiled Manila hemp anchor cable
  ctx.fillStyle = '#b99b6a';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.ellipse(575, 908 - i * 8, 34 - i * 2, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  // Wooden anchor windlass drum on foredeck
  ctx.fillStyle = '#735032';
  ctx.fillRect(545, 766, 54, 18);
  ctx.strokeRect(545, 766, 54, 18);
  ctx.fillStyle = '#4e3521';
  ctx.fillRect(538, 762, 10, 28);
  ctx.strokeRect(538, 762, 10, 28);
  ctx.fillRect(596, 762, 10, 28);
  ctx.strokeRect(596, 762, 10, 28);
  // Handspikes
  ctx.strokeStyle = '#5c3f26';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(572, 775);
  ctx.lineTo(564, 745);
  ctx.moveTo(572, 775);
  ctx.lineTo(588, 750);
  ctx.stroke();

  // Spare ironwood-stocked anchor stowed inside bow locker
  ctx.strokeStyle = '#464d52';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(652, 854);
  ctx.lineTo(652, 912);
  ctx.moveTo(638, 866);
  ctx.lineTo(666, 866);
  ctx.moveTo(636, 904);
  ctx.quadraticCurveTo(652, 920, 668, 904);
  ctx.stroke();
  ctx.restore();

  // 5. INTERIOR DETAILS — MAIN SPICE & TIMBER CARGO HOLD
  ctx.save();
  // Bilge sump water shimmer at bottom of hold
  ctx.fillStyle = 'rgba(72, 126, 132, 0.32)';
  ctx.fillRect(700, 931, 493, 9);

  // Stacked Maluku Teak Timber Beams (left side of hold)
  const beamColors = ['#8c5f3a', '#7c5130', '#966942'];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4; col++) {
      const bx = 716 + col * 32 + (row % 2) * 5;
      const by = 918 - row * 16;
      ctx.fillStyle = beamColors[(row + col) % 3];
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.roundRect(bx, by, 28, 14, 3);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Woven sacks of Maluku Cloves & Nutmeg (center-left of hold)
  const drawSpiceSack = (sx: number, sy: number, tint: string) => {
    ctx.fillStyle = tint;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(sx, sy, 42, 24, 9);
    ctx.fill();
    ctx.stroke();
    // Stitched twine band
    ctx.strokeStyle = 'rgba(51, 40, 31, 0.35)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(sx + 7, sy + 12);
    ctx.lineTo(sx + 35, sy + 12);
    ctx.stroke();
  };
  drawSpiceSack(862, 912, '#cbb082');
  drawSpiceSack(906, 912, '#c2a472');
  drawSpiceSack(950, 912, '#d1b78a');
  drawSpiceSack(884, 888, '#c5a878');
  drawSpiceSack(928, 888, '#cfb486');
  drawSpiceSack(906, 864, '#be9f6c');

  // Glazed Earthenware Freshwater Jars (Tempayan)
  const drawTempayan = (jx: number, jy: number) => {
    ctx.fillStyle = '#7e4830';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.ellipse(jx, jy, 15, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Neck & lip
    ctx.fillStyle = '#6b3b26';
    ctx.fillRect(jx - 8, jy - 26, 16, 6);
    ctx.strokeRect(jx - 8, jy - 26, 16, 6);
    // Glaze highlight
    ctx.strokeStyle = 'rgba(255, 240, 215, 0.38)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(jx - 5, jy - 4, 8, Math.PI * 0.9, Math.PI * 1.45);
    ctx.stroke();
  };
  drawTempayan(1040, 912);
  drawTempayan(1078, 912);

  // Manual Wooden Bilge Bailer / Lever Pump (right side of hold)
  const pumpAngle = Math.sin(elapsed * 2.2) * 0.12;
  ctx.fillStyle = '#5c412a';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.fillRect(1134, 838, 12, 98);
  ctx.strokeRect(1134, 838, 12, 98);
  ctx.save();
  ctx.translate(1140, 848);
  ctx.rotate(pumpAngle);
  ctx.strokeStyle = '#47301e';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.lineTo(28, -4);
  ctx.stroke();
  ctx.restore();
  ctx.restore();

  // 6. INTERIOR DETAILS — CREW GALLEY & SLEEPING BERTHS
  ctx.save();
  // Hanging woven ikat hammocks swaying gently
  const sway = Math.sin(elapsed * 1.7) * 3.5;
  const drawHammock = (hx1: number, hx2: number, hy: number, color: string) => {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(hx1, hy);
    ctx.quadraticCurveTo((hx1 + hx2) * 0.5 + sway, hy + 28, hx2, hy);
    ctx.quadraticCurveTo((hx1 + hx2) * 0.5 + sway, hy + 16, hx1, hy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };
  drawHammock(1208, 1295, 824, '#b56e4d');
  drawHammock(1214, 1298, 868, '#5b8280');

  // Overhead shelf with hanging spice jars
  ctx.fillStyle = '#735032';
  ctx.fillRect(1318, 826, 98, 5);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1;
  ctx.strokeRect(1318, 826, 98, 5);
  const jarColors = ['#c98d42', '#9c4e3d', '#6d8759', '#b8945e'];
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = jarColors[i];
    ctx.beginPath();
    ctx.roundRect(1328 + i * 22, 811, 13, 15, 3);
    ctx.fill();
    ctx.stroke();
  }

  // Clay Cooking Brazier (Tungku) with glowing embers & cooking pot
  ctx.fillStyle = '#9c5a3e';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(1352, 926);
  ctx.lineTo(1358, 902);
  ctx.lineTo(1396, 902);
  ctx.lineTo(1402, 926);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Glowing charcoal embers
  const emberPulse = 0.72 + Math.sin(elapsed * 6) * 0.25;
  ctx.fillStyle = `rgba(245, 138, 48, ${emberPulse})`;
  ctx.beginPath();
  ctx.ellipse(1377, 903, 14, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Earthen cooking pot on top
  ctx.fillStyle = '#4e392d';
  ctx.beginPath();
  ctx.ellipse(1377, 892, 14, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Galley warm smoke wisps
  for (const sm of s.galleySmoke) {
    const a = (1 - sm.life / sm.maxLife) * 0.38;
    ctx.fillStyle = `rgba(245, 238, 224, ${a})`;
    ctx.beginPath();
    ctx.arc(sm.x, sm.y, sm.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 7. INTERIOR DETAILS — LOWER STERN RUDDER LINKAGE COMPARTMENT
  ctx.save();
  // Steering rope tackles & spare coil
  ctx.strokeStyle = '#9e7e52';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(1458, 822);
  ctx.lineTo(1595, 812);
  ctx.moveTo(1458, 840);
  ctx.lineTo(1595, 826);
  ctx.stroke();
  // Wooden provision barrels
  for (let b = 0; b < 2; b++) {
    ctx.fillStyle = '#8b623f';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(1465 + b * 38, 858, 28, 38, 6);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // 8. AFT CAPTAIN'S DECKHOUSE (AMBENG)
  ctx.save();
  // Cutaway interior of the overhanging Ambeng gallery (x = 1412..1665, y = 696..796)
  drawCutawayChamber(ctx, 1416, 702, 248, 92, '#efe3cb', '#826141');

  // Curved overhanging Sulawesi gallery roof
  ctx.fillStyle = '#6c482d';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(1402, 704);
  ctx.quadraticCurveTo(1548, 682, 1692, 694);
  ctx.lineTo(1676, 706);
  ctx.lineTo(1410, 706);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Carved aft stern gallery windows (right edge)
  ctx.fillStyle = night > 0.2 ? `rgba(255, 206, 118, ${0.35 + night * 0.55})` : '#cad9d6';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  for (let w = 0; w < 3; w++) {
    ctx.fillRect(1666 + w * 14, 712, 11, 24);
    ctx.strokeRect(1666 + w * 14, 712, 11, 24);
  }

  // Star-chart navigation table inside Ambeng
  ctx.fillStyle = '#6e4c30';
  ctx.fillRect(1442, 756, 68, 8);
  ctx.strokeRect(1442, 756, 68, 8);
  ctx.fillRect(1448, 764, 6, 24);
  ctx.fillRect(1498, 764, 6, 24);
  // Parchment star chart on table
  ctx.fillStyle = '#f8f0dc';
  ctx.fillRect(1450, 751, 48, 6);
  ctx.strokeRect(1450, 751, 48, 6);

  // Brass Binnacle Compass Stand
  ctx.fillStyle = '#c59b46';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.fillRect(1548, 754, 14, 34);
  ctx.strokeRect(1548, 754, 14, 34);
  ctx.beginPath();
  ctx.arc(1555, 749, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Wooden ship's wheel (linked to twin guling rudders)
  ctx.save();
  ctx.translate(1582, 758);
  ctx.rotate(s.rudderAngle * 3.5);
  ctx.strokeStyle = '#5c3c24';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 0, 15, 0, Math.PI * 2);
  ctx.stroke();
  for (let sp = 0; sp < 8; sp++) {
    const a = (sp / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 20, Math.sin(a) * 20);
    ctx.stroke();
  }
  ctx.restore();

  // Hanging Brass Oil Lanterns (glow warmly in Starlight Night!)
  const lanternPts = [
    { x: 1475, y: 716 },
    { x: 1624, y: 716 },
    { x: 1295, y: 808 },
    { x: 955, y: 808 },
  ];
  for (const lp of lanternPts) {
    const glowR = lerp(18, 62, night);
    const glowA = lerp(0.18, 0.58, night);
    const lgrad = ctx.createRadialGradient(lp.x, lp.y + 6, 2, lp.x, lp.y + 6, glowR);
    lgrad.addColorStop(0, `rgba(255, 214, 118, ${glowA})`);
    lgrad.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = lgrad;
    ctx.beginPath();
    ctx.arc(lp.x, lp.y + 6, glowR, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f8d275';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.1;
    ctx.fillRect(lp.x - 4, lp.y, 8, 11);
    ctx.strokeRect(lp.x - 4, lp.y, 8, 11);
  }
  ctx.restore();

  // 9. DECK RAILING, OPEN CARGO HATCH & BULWARK POSTS
  ctx.save();
  // Main cargo hatch coaming (x = 895..1015)
  ctx.fillStyle = '#6c492d';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.fillRect(896, 782, 118, 14);
  ctx.strokeRect(896, 782, 118, 14);

  // Wooden deck stanchions & rail
  ctx.strokeStyle = '#5c3c24';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(430, 720);
  ctx.quadraticCurveTo(960, 774, 1412, 756);
  ctx.stroke();
  ctx.lineWidth = 1.4;
  for (let sx = 470; sx <= 1390; sx += 52) {
    const sy = 725 + Math.sin(((sx - 430) / 982) * Math.PI) * 32;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx, sy + 18);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCargoDerrick(ctx: CanvasRenderingContext2D, s: PhinisiState) {
  const prog = s.derrickProgress; // 0 = high stowed, 1 = lowered into hold
  const baseX = 856;
  const baseY = 776;
  const boomAngle = lerp(-0.95, -0.52, prog);
  const boomLen = 158;
  const tipX = baseX + Math.cos(boomAngle) * boomLen;
  const tipY = baseY + Math.sin(boomAngle) * boomLen;

  // Rope hoist length dropping from boom tip into the spice hold
  const crateX = tipX;
  const crateY = lerp(tipY + 46, 874, prog);

  ctx.save();
  // Topping lift rope from foremast upper hound to derrick boom tip
  ctx.strokeStyle = '#8b7352';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(840, 560);
  ctx.lineTo(tipX, tipY);
  ctx.stroke();

  // Wooden cargo derrick boom
  ctx.strokeStyle = '#6b472b';
  ctx.lineWidth = 7.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(baseX, baseY);
  ctx.lineTo(tipX, tipY);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.3;
  ctx.stroke();

  // Pulley block at boom tip
  ctx.fillStyle = '#4f3522';
  ctx.beginPath();
  ctx.arc(tipX, tipY + 4, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hoist rope down to spice crate
  ctx.strokeStyle = '#9c8058';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(tipX, tipY + 8);
  ctx.lineTo(crateX, crateY - 18);
  ctx.stroke();

  // Rope sling + Maluku Spice Crate
  ctx.strokeStyle = '#7d623e';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(crateX, crateY - 18);
  ctx.lineTo(crateX - 18, crateY - 6);
  ctx.moveTo(crateX, crateY - 18);
  ctx.lineTo(crateX + 18, crateY - 6);
  ctx.stroke();

  ctx.fillStyle = '#b98952';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.4;
  ctx.fillRect(crateX - 19, crateY - 6, 38, 28);
  ctx.strokeRect(crateX - 19, crateY - 6, 38, 28);
  // Diagonal crate brace
  ctx.strokeStyle = 'rgba(51, 40, 31, 0.45)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(crateX - 19, crateY - 6);
  ctx.lineTo(crateX + 19, crateY + 22);
  ctx.moveTo(crateX + 19, crateY - 6);
  ctx.lineTo(crateX - 19, crateY + 22);
  ctx.stroke();

  ctx.restore();
}

function drawMastsAndSevenSails(
  ctx: CanvasRenderingContext2D,
  s: PhinisiState,
  elapsed: number
) {
  const sp = s.sailProgress; // 0..1
  const wind = 0.35 + s.monsoonIntensity * 0.95;
  const flutter = Math.sin(elapsed * (3.2 + s.monsoonIntensity * 3.8)) * (5 + s.monsoonIntensity * 8);
  const night = s.starlightBlend;

  const sailFill = blendHex('#f7efe0', '#b7c2c9', night * 0.72);
  const sailShadow = blendHex('#e4d5ba', '#8998a4', night * 0.72);

  // 1. BOWSPRIT, FOREMAST & MAINMAST SPARS
  ctx.save();
  // Long Phinisi Bowsprit (extending forward to left)
  ctx.strokeStyle = '#6c492c';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(485, 750);
  ctx.lineTo(165, 668);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Bobstay & martingale beneath bowsprit
  ctx.strokeStyle = INK_SOFT;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(168, 670);
  ctx.lineTo(445, 795);
  ctx.moveTo(295, 702);
  ctx.lineTo(434, 764);
  ctx.stroke();

  // Foremast (x = 840, stepped on keel y = 948 up to y = 212)
  const drawMast = (mx: number, topY: number) => {
    ctx.fillStyle = '#734e30';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(mx - 9, 946);
    ctx.lineTo(mx - 4.5, topY);
    ctx.lineTo(mx + 4.5, topY);
    ctx.lineTo(mx + 9, 946);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Crosstrees / masthead trestle
    ctx.fillStyle = '#5a3b24';
    ctx.fillRect(mx - 22, topY + 135, 44, 6);
    ctx.strokeRect(mx - 22, topY + 135, 44, 6);
  };
  drawMast(840, 212);
  drawMast(1285, 178);

  // Standing rigging: shrouds, ratlines & stays
  ctx.strokeStyle = night > 0.5 ? 'rgba(180, 195, 205, 0.38)' : 'rgba(51, 40, 31, 0.42)';
  ctx.lineWidth = 1.1;
  // Foremast shrouds & ratlines
  for (const dx of [-30, -14, 14, 30]) {
    ctx.beginPath();
    ctx.moveTo(840, 348);
    ctx.lineTo(840 + dx, 768);
    ctx.stroke();
  }
  for (let ry = 390; ry <= 740; ry += 22) {
    const t = (ry - 348) / (768 - 348);
    ctx.beginPath();
    ctx.moveTo(840 - 30 * t, ry);
    ctx.lineTo(840 + 30 * t, ry);
    ctx.stroke();
  }
  // Mainmast shrouds & ratlines
  for (const dx of [-32, -15, 15, 32]) {
    ctx.beginPath();
    ctx.moveTo(1285, 314);
    ctx.lineTo(1285 + dx, 772);
    ctx.stroke();
  }
  for (let ry = 360; ry <= 740; ry += 22) {
    const t = (ry - 314) / (772 - 314);
    ctx.beginPath();
    ctx.moveTo(1285 - 32 * t, ry);
    ctx.lineTo(1285 + 32 * t, ry);
    ctx.stroke();
  }
  // Forestays & inter-mast spring stay
  ctx.beginPath();
  ctx.moveTo(840, 224);
  ctx.lineTo(175, 668); // outer jib stay
  ctx.moveTo(840, 286);
  ctx.lineTo(275, 694); // middle jib stay
  ctx.moveTo(840, 348);
  ctx.lineTo(395, 725); // inner jib stay
  ctx.moveTo(840, 224);
  ctx.lineTo(1285, 192); // topmast stay
  ctx.moveTo(1285, 192);
  ctx.lineTo(1665, 706); // backstay
  ctx.stroke();

  // 2. THREE FORWARD JIB SAILS (Sails #1, #2, #3)
  const drawJibSail = (
    headX: number,
    headY: number,
    tackX: number,
    tackY: number,
    clewX: number,
    clewY: number,
    billowAmt: number
  ) => {
    if (sp < 0.08) {
      // Furled sausage along the forestay
      ctx.strokeStyle = sailShadow;
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(lerp(headX, tackX, 0.25), lerp(headY, tackY, 0.25));
      ctx.lineTo(tackX, tackY);
      ctx.stroke();
      ctx.strokeStyle = INK_SOFT;
      ctx.lineWidth = 1;
      ctx.stroke();
      return;
    }
    const cX = lerp(tackX + (headX - tackX) * 0.15, clewX, sp);
    const cY = lerp(tackY + (headY - tackY) * 0.15, clewY, sp);
    const bX = -billowAmt * wind * sp + flutter * 0.5;

    const grad = ctx.createLinearGradient(tackX, tackY, cX, cY);
    grad.addColorStop(0, sailFill);
    grad.addColorStop(1, sailShadow);
    ctx.fillStyle = grad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(headX, headY);
    ctx.quadraticCurveTo((headX + tackX) * 0.5 + bX * 0.35, (headY + tackY) * 0.5 - 8, tackX, tackY);
    ctx.quadraticCurveTo((tackX + cX) * 0.5 + bX * 0.5, (tackY + cY) * 0.5 + 14, cX, cY);
    ctx.quadraticCurveTo((headX + cX) * 0.5 + bX, (headY + cY) * 0.5, headX, headY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Vertical canvas panel seams
    ctx.strokeStyle = 'rgba(51, 40, 31, 0.16)';
    ctx.lineWidth = 0.85;
    for (let k = 1; k <= 3; k++) {
      const f = k / 4;
      const sx = lerp(tackX, cX, f);
      const sy = lerp(tackY, cY, f);
      ctx.beginPath();
      ctx.moveTo(headX, headY);
      ctx.quadraticCurveTo((headX + sx) * 0.5 + bX * 0.45, (headY + sy) * 0.5, sx, sy);
      ctx.stroke();
    }
  };

  // Sail 1: Outer Jib (Cocoro')
  drawJibSail(836, 232, 185, 666, 485, 682, 34);
  // Sail 2: Middle Jib (Tarengke')
  drawJibSail(836, 294, 286, 692, 622, 706, 30);
  // Sail 3: Inner Jib / Staysail (Sombala' Rilolo)
  drawJibSail(836, 356, 402, 722, 770, 728, 26);

  // 3. TWO GAFF MAINSAILS & TWO TOPSAILS (Sails #4, #5, #6, #7)
  const drawGaffRigSet = (
    mx: number,
    boomY: number,
    boomLen: number,
    gaffBaseY: number,
    gaffTipX: number,
    gaffTipY: number,
    topHeadY: number
  ) => {
    const boomTipX = mx + boomLen;

    // Gaff spar (fixed aloft in traditional Phinisi style, dipping slightly when reefed)
    const gTipY = lerp(gaffTipY + 26, gaffTipY, sp);
    ctx.strokeStyle = '#6c492c';
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(mx + 4, gaffBaseY);
    ctx.lineTo(gaffTipX, gTipY);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Boom spar
    ctx.strokeStyle = '#6c492c';
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(mx + 4, boomY);
    ctx.lineTo(boomTipX, boomY - 8);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.stroke();

    // GAFF MAINSAIL (Sails #4 & #6) — furl horizontally toward mast like a curtain!
    if (sp >= 0.08) {
      const leachTopX = lerp(mx + 22, gaffTipX - 6, sp);
      const leachTopY = lerp(gaffBaseY + 4, gTipY + 2, sp);
      const leachBotX = lerp(mx + 24, boomTipX - 8, sp);
      const leachBotY = boomY - 10;
      const bellyX = -32 * wind * sp + flutter * 0.7;

      const grad = ctx.createLinearGradient(mx, gaffBaseY, leachBotX, leachBotY);
      grad.addColorStop(0, sailShadow);
      grad.addColorStop(0.55, sailFill);
      grad.addColorStop(1, sailShadow);
      ctx.fillStyle = grad;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(mx + 6, gaffBaseY + 2);
      ctx.lineTo(leachTopX, leachTopY);
      ctx.quadraticCurveTo(
        (leachTopX + leachBotX) * 0.5 + bellyX,
        (leachTopY + leachBotY) * 0.5,
        leachBotX,
        leachBotY
      );
      ctx.lineTo(mx + 6, boomY - 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Canvas seam lines & reef points
      ctx.strokeStyle = 'rgba(51, 40, 31, 0.16)';
      ctx.lineWidth = 0.9;
      for (let p = 1; p <= 4; p++) {
        const f = p / 5;
        const tx = lerp(mx + 6, leachTopX, f);
        const ty = lerp(gaffBaseY + 2, leachTopY, f);
        const bx = lerp(mx + 6, leachBotX, f);
        const by = lerp(boomY - 3, leachBotY, f);
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.quadraticCurveTo((tx + bx) * 0.5 + bellyX * 0.45, (ty + by) * 0.5, bx, by);
        ctx.stroke();
      }
      // Horizontal reef-point tie dashes
      ctx.setLineDash([4, 7]);
      ctx.beginPath();
      ctx.moveTo(mx + 12, boomY - 62);
      ctx.lineTo(leachBotX - 10, boomY - 66);
      ctx.stroke();
      ctx.setLineDash([]);
    } else {
      // Neatly bundled vertical curtain-furled sail lashed to mast
      ctx.fillStyle = sailShadow;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(mx + 6, gaffBaseY + 6, 15, boomY - gaffBaseY - 12, 6);
      ctx.fill();
      ctx.stroke();
    }

    // TOPSAIL (Sails #5 & #7) flying above the gaff spar
    if (sp >= 0.12) {
      const topClewX = lerp(mx + 14, gaffTipX - 4, sp);
      const topClewY = lerp(gaffBaseY - 4, gTipY - 2, sp);
      const topBelly = -22 * wind * sp + flutter * 0.6;

      ctx.fillStyle = sailFill;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(mx + 5, topHeadY);
      ctx.quadraticCurveTo(
        (mx + topClewX) * 0.5 + topBelly,
        (topHeadY + topClewY) * 0.5,
        topClewX,
        topClewY
      );
      ctx.lineTo(mx + 5, gaffBaseY - 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  };

  // Foremast Gaff Mainsail (#4) & Fore Topsail (#5)
  drawGaffRigSet(840, 720, 355, 428, 1135, 326, 224);

  // Mainmast Gaff Mainsail (#6) & Main Topsail (#7)
  drawGaffRigSet(1285, 680, 378, 396, 1598, 294, 190);

  // 4. RED-AND-WHITE INDONESIAN / BUGIS MASTHEAD PENNANT
  const wave1 = Math.sin(elapsed * (5.2 + s.monsoonIntensity * 4)) * 5;
  const wave2 = Math.cos(elapsed * (5.2 + s.monsoonIntensity * 4)) * 5;
  ctx.save();
  ctx.translate(1285, 178);
  // Top half red
  ctx.fillStyle = '#b4352a';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(26, -4 + wave1, 56, 2 + wave2);
  ctx.lineTo(56, 9 + wave2);
  ctx.quadraticCurveTo(26, 4 + wave1, 0, 8);
  ctx.closePath();
  ctx.fill();
  // Bottom half white
  ctx.fillStyle = '#f6f1e4';
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.quadraticCurveTo(26, 4 + wave1, 56, 9 + wave2);
  ctx.lineTo(56, 16 + wave2);
  ctx.quadraticCurveTo(26, 12 + wave1, 0, 16);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1;
  ctx.strokeRect(0, 0, 1, 16);
  ctx.restore();

  ctx.restore();
}

function drawForegroundWavesAndSpray(
  ctx: CanvasRenderingContext2D,
  s: PhinisiState,
  elapsed: number
) {
  const night = s.starlightBlend;
  const amp = 4 + s.monsoonIntensity * 9;
  const speed = 2.1 + s.monsoonIntensity * 2.8;

  ctx.save();
  // Translucent rolling wave band lapping across the Phinisi waterline
  ctx.fillStyle = night > 0.5 ? 'rgba(26, 56, 72, 0.48)' : 'rgba(104, 158, 160, 0.36)';
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y + 26);
  for (let x = 0; x <= W; x += 55) {
    const wy = WATER_Y + Math.sin(x * 0.011 + elapsed * speed) * amp;
    ctx.lineTo(x, wy);
  }
  ctx.lineTo(W, WATER_Y + 42);
  ctx.lineTo(0, WATER_Y + 42);
  ctx.closePath();
  ctx.fill();

  // Crisp wave crest foam lines
  ctx.strokeStyle =
    night > 0.35
      ? `rgba(116, 232, 224, ${0.28 + night * 0.42})` // bioluminescent wake glow at night!
      : `rgba(255, 252, 244, ${0.55 + s.monsoonIntensity * 0.3})`;
  ctx.lineWidth = 1.8 + s.monsoonIntensity * 0.9;
  ctx.beginPath();
  for (let x = 0; x <= W; x += 40) {
    const wy = WATER_Y + Math.sin(x * 0.011 + elapsed * speed) * amp;
    if (x === 0) ctx.moveTo(x, wy);
    else ctx.lineTo(x, wy);
  }
  ctx.stroke();

  // Bioluminescent turquoise wake ribbon trailing aft of the twin rudders at night
  if (night > 0.1) {
    const wakeGrad = ctx.createLinearGradient(1580, WATER_Y, 2180, WATER_Y);
    wakeGrad.addColorStop(0, `rgba(92, 238, 228, ${night * 0.52})`);
    wakeGrad.addColorStop(0.55, `rgba(68, 206, 212, ${night * 0.25})`);
    wakeGrad.addColorStop(1, 'rgba(68, 206, 212, 0)');
    ctx.fillStyle = wakeGrad;
    ctx.beginPath();
    ctx.moveTo(1565, WATER_Y + 4);
    ctx.quadraticCurveTo(1840, WATER_Y + 14 + Math.sin(elapsed * 3) * 4, 2180, WATER_Y + 28);
    ctx.lineTo(2180, WATER_Y - 2);
    ctx.quadraticCurveTo(1840, WATER_Y - 4, 1565, WATER_Y - 3);
    ctx.closePath();
    ctx.fill();
  }

  // Dynamic bow spray particles
  for (const p of s.spray) {
    const a = (1 - p.life / p.maxLife) * (0.68 + s.monsoonIntensity * 0.25);
    ctx.fillStyle =
      night > 0.45
        ? `rgba(145, 240, 236, ${a})`
        : `rgba(254, 251, 242, ${a})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

// ============================================================================
// SCENE DEFINITION
// ============================================================================

const EMBLEM_SVG = `<svg viewBox="0 0 180 90" width="100%" height="90" style="display:block" xmlns="http://www.w3.org/2000/svg">
  <rect width="180" height="90" fill="#efe6d3"/>
  <path d="M0 68 Q45 64 90 68 T180 68 L180 90 L0 90 Z" fill="#4e7c82" opacity="0.32"/>
  <line x1="74" y1="15" x2="74" y2="62" stroke="#33281f" stroke-width="2"/>
  <line x1="112" y1="12" x2="112" y2="62" stroke="#33281f" stroke-width="2"/>
  <line x1="46" y1="57" x2="18" y2="48" stroke="#33281f" stroke-width="1.8"/>
  <path d="M73 19 L22 48 L48 52 Z" fill="#fbf6ea" stroke="#33281f" stroke-width="1.1"/>
  <path d="M73 25 L35 51 L65 55 Z" fill="#fbf6ea" stroke="#33281f" stroke-width="1.1"/>
  <path d="M76 28 L104 20 L105 56 L76 58 Z" fill="#f7efe0" stroke="#33281f" stroke-width="1.2"/>
  <path d="M76 16 L102 20 L76 27 Z" fill="#fbf6ea" stroke="#33281f" stroke-width="1"/>
  <path d="M114 25 L146 17 L148 54 L114 56 Z" fill="#f7efe0" stroke="#33281f" stroke-width="1.2"/>
  <path d="M114 13 L143 17 L114 24 Z" fill="#fbf6ea" stroke="#33281f" stroke-width="1"/>
  <path d="M40 56 Q96 64 152 54 L144 68 Q94 74 52 68 Z" fill="#8e623f" stroke="#33281f" stroke-width="1.6"/>
  <line x1="145" y1="60" x2="152" y2="78" stroke="#33281f" stroke-width="2.2"/>
  <path d="M12 72 Q40 69 68 72 T124 72 T170 72" fill="none" stroke="#33281f" stroke-width="1.1" opacity="0.45"/>
</svg>`;

export const phinisiSchoonerScene: SceneDefinition = {
  id: 'phinisi-schooner',
  title: 'Phinisi Wooden Schooner',
  shortTitle: 'PHINISI SCHOONER',
  continent: 'asia',
  country: 'Indonesia',
  categories: ['Maritime', 'Living Heritage'],
  sortOrder: 13,
  emblemSvg: EMBLEM_SVG,
  era: 'UNESCO Heritage · 19th c.–Present',
  location: 'Bira & Tana Beru, South Sulawesi, Indonesia',
  tagline:
    'Shell-first ironwood hull built without blueprints, twin side-hung rudders, and seven gaff-schooner sails.',
  palette: ['#d4e0de', '#8e623f', '#4e7c82'],
  worldWidth: W,
  worldHeight: H,
  defaultFocus: { x: 1100, y: 640, zoom: 0.72 },
  callouts: CALLOUTS,
  actions: ACTIONS,

  createState(): Record<string, unknown> {
    const state: PhinisiState = {
      sailsFull: true,
      sailProgress: 1,
      monsoonActive: false,
      monsoonIntensity: 0,
      derrickLowered: false,
      derrickProgress: 0,
      starlightNight: false,
      starlightBlend: 0,
      heave: 0,
      pitch: 0,
      rudderAngle: 0,
      spray: [],
      galleySmoke: [],
      fish: createFish(),
      mantaX: 1850,
      people: createPeople(),
    };
    return state as unknown as Record<string, unknown>;
  },

  update(rawState: Record<string, unknown>, dt: number, elapsed: number) {
    const s = rawState as unknown as PhinisiState;
    const clampedDt = Math.min(dt, 0.05);

    // Smooth action transitions
    s.sailProgress += ((s.sailsFull ? 1 : 0) - s.sailProgress) * Math.min(1, clampedDt * 2.6);
    s.monsoonIntensity += ((s.monsoonActive ? 1 : 0) - s.monsoonIntensity) * Math.min(1, clampedDt * 2.2);
    s.derrickProgress += ((s.derrickLowered ? 1 : 0) - s.derrickProgress) * Math.min(1, clampedDt * 2.0);
    s.starlightBlend += ((s.starlightNight ? 1 : 0) - s.starlightBlend) * Math.min(1, clampedDt * 2.2);

    // Gentle ocean pitching & heaving (livelier in Monsoon Trade Wind)
    const waveFreq = 1.25 + s.monsoonIntensity * 0.85;
    s.heave = Math.sin(elapsed * waveFreq) * (4.5 + s.monsoonIntensity * 7.5);
    s.pitch = Math.cos(elapsed * waveFreq * 0.85) * (0.011 + s.monsoonIntensity * 0.018);
    s.rudderAngle = Math.sin(elapsed * 0.95) * (0.14 + s.monsoonIntensity * 0.12);

    // Bow wave spray particles
    const spawnChance = (0.28 + s.monsoonIntensity * 0.65) * (0.4 + s.sailProgress * 0.6);
    if (Math.random() < spawnChance) {
      const bowPos = shipToWorld(455, 845, s.heave, s.pitch);
      s.spray.push({
        x: bowPos.x + (Math.random() - 0.5) * 28,
        y: WATER_Y - 2 + Math.random() * 6,
        vx: -24 - Math.random() * (32 + s.monsoonIntensity * 55),
        vy: -28 - Math.random() * (35 + s.monsoonIntensity * 55),
        r: 2 + Math.random() * (2.6 + s.monsoonIntensity * 2),
        life: 0,
        maxLife: 0.55 + Math.random() * 0.45,
      });
    }
    for (let i = s.spray.length - 1; i >= 0; i--) {
      const p = s.spray[i];
      p.life += clampedDt;
      p.x += p.vx * clampedDt;
      p.y += p.vy * clampedDt;
      p.vy += 125 * clampedDt;
      if (p.life >= p.maxLife) s.spray.splice(i, 1);
    }

    // Galley brazier smoke wisps (in ship-local coords)
    if (Math.random() < 0.18) {
      s.galleySmoke.push({
        x: 1377 + (Math.random() - 0.5) * 8,
        y: 882,
        vx: (Math.random() - 0.5) * 6 + s.monsoonIntensity * 8,
        vy: -14 - Math.random() * 10,
        r: 3 + Math.random() * 2.5,
        life: 0,
        maxLife: 1.5 + Math.random() * 0.8,
      });
    }
    for (let i = s.galleySmoke.length - 1; i >= 0; i--) {
      const sm = s.galleySmoke[i];
      sm.life += clampedDt;
      sm.x += sm.vx * clampedDt;
      sm.y += sm.vy * clampedDt;
      sm.r += clampedDt * 2.6;
      if (sm.life >= sm.maxLife) s.galleySmoke.splice(i, 1);
    }

    // Manta ray & reef fish motion
    s.mantaX -= (26 + s.monsoonIntensity * 12) * clampedDt;
    if (s.mantaX < -120) s.mantaX = W + 120;
    for (const f of s.fish) {
      f.x -= f.speed * clampedDt;
      if (f.x < -30) f.x = W + 30;
    }

    // Animate & update 6 named people (transformed to world coords so hit-test & follow match!)
    const baseCoords: Array<{ id: string; lx: number; ly: number; pace: number; walkAmp: number }> = [
      { id: 'ph-panrita', lx: 1095, ly: 785, pace: 0.7, walkAmp: 22 },
      { id: 'ph-punggawa', lx: 1495, ly: 786, pace: 0.5, walkAmp: 12 },
      { id: 'ph-helmsman', lx: 1598, ly: 786, pace: 0.2, walkAmp: 3 },
      { id: 'ph-topman', lx: 842, ly: 468, pace: 0.4, walkAmp: 4 },
      { id: 'ph-merchant', lx: 925, ly: 936, pace: 0.8, walkAmp: 28 },
      { id: 'ph-cook', lx: 1326, ly: 928, pace: 0.65, walkAmp: 18 },
    ];

    for (let i = 0; i < s.people.length; i++) {
      const p = s.people[i];
      const cfg = baseCoords[i];
      const offset = Math.sin(elapsed * cfg.pace + i * 1.4) * cfg.walkAmp;
      const vel = Math.cos(elapsed * cfg.pace + i * 1.4);
      p.facing = vel >= 0 ? 1 : -1;
      p.walkPhase += clampedDt * (cfg.walkAmp > 6 ? 4.2 : 1.1);

      const worldPt = shipToWorld(cfg.lx + offset, cfg.ly, s.heave, s.pitch);
      p.x = worldPt.x;
      p.y = worldPt.y;

      // Dynamic context-aware thoughts
      if (p.id === 'ph-punggawa') {
        p.thought = s.starlightNight
          ? 'Bintang Pari sits steady to port—follow the Southern Cross toward Makassar!'
          : s.monsoonActive
          ? 'Fresh monsoon gusts off Bira! Trim the seven sails and watch the swell!'
          : 'Steady west-southwest across the Flores Sea with a full spice hold.';
      } else if (p.id === 'ph-topman') {
        p.thought = s.sailsFull
          ? 'All seven sails billowing clean! Feel the gaffs sing in the wind!'
          : 'Sails neatly furled to the masts—ready for harbor mooring.';
      } else if (p.id === 'ph-merchant') {
        p.thought = s.derrickLowered
          ? 'Easy on the derrick hoist—lower that crate of Banda nutmeg gently!'
          : 'Forty sacks of Ambon cloves and Banda nutmeg—dry and fragrant above the bilge!';
      } else if (p.id === 'ph-helmsman') {
        p.thought = s.monsoonActive
          ? 'Twin guling rudders biting deep in the cross-swell—holding her true!'
          : 'Light hand on the twin tillers—she answers every ripple.';
      }
    }
  },

  triggerAction(rawState: Record<string, unknown>, actionId: string) {
    const s = rawState as unknown as PhinisiState;
    if (actionId === 'toggle-sails') {
      s.sailsFull = !s.sailsFull;
      soundEngine.playSteam();
    } else if (actionId === 'toggle-monsoon') {
      s.monsoonActive = !s.monsoonActive;
      soundEngine.playSteam();
    } else if (actionId === 'toggle-derrick') {
      s.derrickLowered = !s.derrickLowered;
      soundEngine.playClick();
    } else if (actionId === 'toggle-stars') {
      s.starlightNight = !s.starlightNight;
      soundEngine.playBell();
    }
  },

  getPeople(rawState: Record<string, unknown>): Person[] {
    return (rawState as unknown as PhinisiState).people;
  },

  draw(ctx, rawState, elapsed, options) {
    const s = rawState as unknown as PhinisiState;

    // 1. Sky, stars, clouds & seabirds
    drawSkyAndStars(ctx, s, elapsed);

    // 2. Distant Sulawesi coastline & volcanic silhouette
    drawSulawesiHorizon(ctx, s);

    // 3. Flores Sea underwater cutaway, coral reef, manta ray & fish
    drawFloresSeaBackground(ctx, s, elapsed);

    // 4. Phinisi Schooner (pitching & heaving on tropical waves)
    ctx.save();
    ctx.translate(PIVOT_X, PIVOT_Y + s.heave);
    ctx.rotate(s.pitch);
    ctx.translate(-PIVOT_X, -PIVOT_Y);

    drawTwinRudders(ctx, s);
    drawMastsAndSevenSails(ctx, s, elapsed);
    drawPhinisiHullAndInteriors(ctx, s, elapsed);
    drawCargoDerrick(ctx, s);

    ctx.restore();

    // 5. Named animated crew characters (drawn at world coordinates)
    for (const p of s.people) {
      drawPerson(
        ctx,
        p,
        options.followedPersonId === p.id,
        options.hoveredPersonId === p.id
      );
    }

    // 6. Foreground lapping waves, bow spray & night bioluminescent wake
    drawForegroundWavesAndSpray(ctx, s, elapsed);

    // 7. Architectural world-space labels & numbered callout badges
    if (options.showLabels) {
      const labelColorNight = s.starlightBlend > 0.55;
      if (labelColorNight) {
        ctx.save();
        ctx.globalAlpha = 0.85;
      }
      drawWorldLabel(ctx, 'FLORES SEA · SOUTH SULAWESI', 310, 898, 12, 'center');
      drawWorldLabel(ctx, 'SEVEN-SAIL GAFF-SCHOONER RIG', 1065, 138, 14, 'center');
      drawWorldLabel(ctx, 'BOW WINDLASS', 605, 815, 10, 'center');
      drawWorldLabel(ctx, 'SPICE & TIMBER CARGO HOLD', 945, 815, 11, 'center');
      drawWorldLabel(ctx, 'CREW GALLEY', 1315, 815, 10, 'center');
      drawWorldLabel(ctx, 'AFT AMBENG DECKHOUSE', 1538, 678, 11, 'center');
      drawWorldLabel(ctx, 'TWIN GULING RUDDERS', 1738, 932, 11, 'center');
      drawWorldLabel(ctx, 'ULIN SHELL-FIRST HULL & PASAK DOWELS', 945, 995, 12, 'center');
      if (labelColorNight) {
        ctx.restore();
      }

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

export default phinisiSchoonerScene;
