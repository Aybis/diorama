import {
  INK,
  INK_SOFT,
  drawCalloutBadge,
  drawCloud,
  drawCutawayChamber,
  drawFlag,
  drawPaperSky,
  drawPerson,
  drawWaterBand,
  drawWorldLabel,
} from '../engine/drawUtils';
import { soundEngine } from '../engine/sound';
import { Callout, Person, SceneDefinition } from '../engine/types';

interface CannonSmoke {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
}

interface HmsVictoryState {
  sailsFull: boolean;
  sailProgress: number;
  anchorDropped: boolean;
  anchorDepth: number;
  lanternsLit: boolean;
  broadsideTimer: number;
  recoil: number;
  smoke: CannonSmoke[];
  people: Person[];
}

const WATER_Y = 895;

const CALLOUTS: Callout[] = [
  {
    id: 'vic-01',
    number: 1,
    title: 'Mainmast & Crow’s Nest',
    subtitle: '205 feet of towering Baltic pine',
    category: 'Structure',
    x: 1120,
    y: 250,
    tourZoom: 1.25,
    description:
      'Over 26 miles of hemp rope rigging and 4 acres of flax canvas propelled this 3,500-ton warship at up to 11 knots across open ocean.',
    funFact: 'Topmen climbed barefoot up the tarred ratlines in howling gales to furl and reef the sails.',
  },
  {
    id: 'vic-14',
    number: 14,
    title: 'Admiral’s Great Cabin & Stern',
    subtitle: 'Lord Nelson’s command quarters',
    category: 'Daily Life',
    x: 1580,
    y: 625,
    tourZoom: 1.55,
    description:
      'Set behind three ornate gilded galleries of windows, the Great Cabin served as dining room, chartroom, and war council—though its walls were cleared away into open deck before battle!',
    funFact: 'The massive double ship’s wheel on the quarterdeck took four sailors to steer in heavy seas.',
  },
  {
    id: 'vic-28',
    number: 28,
    title: 'Lower Gun Deck (32-Pounders)',
    subtitle: 'Heavy oak broadside firepower',
    category: 'Machinery',
    x: 1020,
    y: 785,
    tourZoom: 1.5,
    description:
      'HMS Victory carried 104 cannons across three gun decks. Each 32-pounder weighed over 3 tons and took a crew of 12 sailors using block-and-tackle ropes to haul back and reload.',
    funFact: 'A well-drilled Royal Navy gun crew could fire a broadside once every 90 seconds!',
  },
  {
    id: 'vic-37',
    number: 37,
    title: 'Orlop Deck & Grand Magazine',
    subtitle: 'Below the waterline, lit by lanterns behind glass',
    category: 'Secret',
    x: 740,
    y: 892,
    tourZoom: 1.65,
    description:
      'Deep below the waterline sat the Grand Magazine holding 35 tons of gunpowder in copper-hooped barrels. No open flame was ever allowed inside—lanterns shone through thick glass windows from an adjoining light room.',
    funFact: 'Powder monkeys—often boys aged 10 to 14—ran cartridges up the ladders to the gun decks.',
    engineeringNote: 'Isolated behind copper-sheathed bulkheads and thick plate glass, oil lanterns illuminated the Grand Magazine from an adjacent light room so zero sparks or open flames ever entered the powder store.',
  },
  {
    id: 'vic-44',
    number: 44,
    title: 'The Hold & Chain Bilge Pumps',
    subtitle: 'Six months of provisions and 300 tons of ballast',
    category: 'Engineering',
    x: 1210,
    y: 965,
    tourZoom: 1.6,
    description:
      'Packed with oak casks of fresh water, salted beef, ship’s biscuit, and iron ballast pigs to keep the top-heavy warship upright. Four chain pumps worked day and night to clear seawater from the bilge.',
    funFact: 'Victory’s hull was built from roughly 6,000 mature oak trees—mostly English oak over 100 years old.',
  },
];

function createPeople(): Person[] {
  return [
    {
      id: 'vic-admiral',
      name: 'Admiral Horatio',
      role: 'Fleet Commander',
      location: 'Quarterdeck',
      thought: 'Signal the fleet: keep a steady course into the wind.',
      x: 1470,
      y: 622,
      facing: -1,
      walkPhase: 0,
      coatColor: '#233248',
      hatStyle: 'tricorne',
    },
    {
      id: 'vic-helmsman',
      name: 'Bosun William Cole',
      role: 'Helmsman',
      location: 'Ship’s Wheel',
      thought: 'Two points to starboard! Steady as she goes!',
      x: 1360,
      y: 622,
      facing: -1,
      walkPhase: 0.3,
      coatColor: '#364d63',
      hatStyle: 'sailor',
    },
    {
      id: 'vic-gunner-1',
      name: 'Jack Tar',
      role: 'Gun Captain',
      location: 'Middle Gun Deck',
      thought: 'Run out the 24-pounder! Stand clear of the recoil!',
      x: 960,
      y: 742,
      facing: -1,
      walkPhase: 0.7,
      coatColor: '#4c657a',
      hatStyle: 'sailor',
    },
    {
      id: 'vic-gunner-2',
      name: 'Tommy Finch',
      role: 'Powder Monkey',
      location: 'Lower Gun Deck',
      thought: 'Carrying fresh flannel cartridges up from the magazine!',
      x: 1120,
      y: 806,
      facing: 1,
      walkPhase: 1.8,
      coatColor: '#8d6e4c',
      hatStyle: 'cap',
      hatColor: '#5c4630',
    },
    {
      id: 'vic-surgeon',
      name: 'Dr. William Beatty',
      role: 'Ship’s Surgeon',
      location: 'Orlop Cockpit',
      thought: 'Preparing bandages and tinctures by lantern light.',
      x: 1320,
      y: 892,
      facing: -1,
      walkPhase: 0.2,
      coatColor: '#2c333b',
      hatStyle: 'none',
    },
    {
      id: 'vic-pumper',
      name: 'Seaman Owen',
      role: 'Bilge Pump Crew',
      location: 'The Hold',
      thought: 'Keep cranking the chain pump—the bilge stays dry!',
      x: 1140,
      y: 968,
      facing: 1,
      walkPhase: 2.1,
      coatColor: '#735a44',
      hatStyle: 'sailor',
    },
    {
      id: 'vic-lookout',
      name: 'Ned Hawkins',
      role: 'Mainmast Lookout',
      location: 'Crow’s Nest',
      thought: 'Sail ho on the larboard horizon!',
      x: 1118,
      y: 356,
      facing: -1,
      walkPhase: 0,
      coatColor: '#3a5469',
      hatStyle: 'sailor',
    },
  ];
}

export const hmsVictoryScene: SceneDefinition = {
  id: 'hms-victory',
  title: 'HMS Victory',
  shortTitle: 'HMS VICTORY',
  continent: 'europe',
  country: 'United Kingdom',
  categories: ['Maritime', 'Machinery'],
  sortOrder: 3,
  emblemSvg: `<svg viewBox="0 0 180 90" width="100%" height="90" style="display:block"><rect x="0" y="72" width="180" height="18" fill="#829fa3"/><line x1="65" y1="14" x2="65" y2="58" stroke="#6f5134" stroke-width="2"/><line x1="95" y1="8" x2="95" y2="58" stroke="#6f5134" stroke-width="2.4"/><line x1="124" y1="18" x2="124" y2="58" stroke="#6f5134" stroke-width="2"/><rect x="55" y="22" width="20" height="26" rx="3" fill="#f7f0de" stroke="#33281f" stroke-width="1"/><rect x="83" y="16" width="24" height="32" rx="3" fill="#f7f0de" stroke="#33281f" stroke-width="1"/><rect x="115" y="26" width="18" height="22" rx="3" fill="#f7f0de" stroke="#33281f" stroke-width="1"/><path d="M40 54 L144 48 L138 78 Q92 84 48 76 Z" fill="#8b6844" stroke="#33281f" stroke-width="1.5"/><line x1="48" y1="62" x2="138" y2="60" stroke="#33281f" stroke-width="1"/><line x1="50" y1="70" x2="136" y2="69" stroke="#33281f" stroke-width="1"/></svg>`,
  era: 'Age of Sail · 1805',
  location: 'Royal Navy · 104-Gun Ship of the Line',
  tagline: 'Three gun decks, billowing canvas sails, powder magazine, and oak hull cutaway.',
  palette: ['#cdd7d8', '#b88b58', '#3c596b'],
  worldWidth: 2200,
  worldHeight: 1250,
  defaultFocus: { x: 1100, y: 635, zoom: 0.72 },
  callouts: CALLOUTS,
  actions: [
    {
      id: 'fire-broadside',
      label: 'Fire Broadside Salute',
      description: 'Discharge the port-side 32-pounder cannons with recoil and billowing smoke.',
      icon: 'cannon',
    },
    {
      id: 'toggle-sails',
      label: 'Set / Reef Full Sails',
      description: 'Unfurl or reef the towering flax canvas topsails on all three masts.',
      icon: 'sail',
      isActive: (s) => Boolean((s as unknown as HmsVictoryState).sailsFull),
    },
    {
      id: 'toggle-anchor',
      label: 'Drop / Weigh Anchor',
      description: 'Lower the massive 4-ton iron bower anchor into the deep sea.',
      icon: 'anchor',
      isActive: (s) => Boolean((s as unknown as HmsVictoryState).anchorDropped),
    },
    {
      id: 'toggle-lanterns',
      label: 'Below-Decks Lanterns',
      description: 'Illuminate the dimly lit Orlop Deck and gun decks with warm tallow lanterns.',
      icon: 'lamp',
      isActive: (s) => Boolean((s as unknown as HmsVictoryState).lanternsLit),
    },
  ],
  createState: () => {
    const state: HmsVictoryState = {
      sailsFull: true,
      sailProgress: 1,
      anchorDropped: false,
      anchorDepth: 0,
      lanternsLit: true,
      broadsideTimer: 0,
      recoil: 0,
      smoke: [],
      people: createPeople(),
    };
    return state as unknown as Record<string, unknown>;
  },
  triggerAction: (raw, actionId) => {
    const s = raw as unknown as HmsVictoryState;
    if (actionId === 'fire-broadside') {
      s.broadsideTimer = 1.2;
      s.recoil = 1;
      soundEngine.playBoom();
      for (let i = 0; i < 18; i++) {
        s.smoke.push({
          x: 780 + Math.random() * 680,
          y: 720 + Math.random() * 90,
          vx: -35 + (Math.random() - 0.5) * 40,
          vy: -25 - Math.random() * 25,
          r: 12 + Math.random() * 14,
          life: 0,
          maxLife: 2.2 + Math.random() * 1.2,
        });
      }
    } else if (actionId === 'toggle-sails') {
      s.sailsFull = !s.sailsFull;
      soundEngine.playSteam();
    } else if (actionId === 'toggle-anchor') {
      s.anchorDropped = !s.anchorDropped;
      soundEngine.playClick();
    } else if (actionId === 'toggle-lanterns') {
      s.lanternsLit = !s.lanternsLit;
      soundEngine.playClick();
    }
  },
  getPeople: (raw) => (raw as unknown as HmsVictoryState).people,
  update: (raw, dt, elapsed) => {
    const s = raw as unknown as HmsVictoryState;
    const targetSail = s.sailsFull ? 1 : 0.12;
    s.sailProgress += (targetSail - s.sailProgress) * Math.min(1, dt * 2.5);
    const targetAnchor = s.anchorDropped ? 1 : 0;
    s.anchorDepth += (targetAnchor - s.anchorDepth) * Math.min(1, dt * 1.6);

    s.broadsideTimer = Math.max(0, s.broadsideTimer - dt);
    s.recoil = Math.max(0, s.recoil - dt * 1.8);

    for (let i = s.smoke.length - 1; i >= 0; i--) {
      const p = s.smoke[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += dt * 18;
      if (p.life >= p.maxLife) s.smoke.splice(i, 1);
    }

    for (const p of s.people) {
      if (p.id === 'vic-gunner-2') {
        p.x = 1040 + Math.sin(elapsed * 1.4) * 180;
        p.facing = Math.cos(elapsed * 1.4) >= 0 ? 1 : -1;
        p.walkPhase += dt * 7;
      } else if (p.id === 'vic-admiral') {
        p.x = 1480 + Math.sin(elapsed * 0.5) * 45;
        p.facing = Math.cos(elapsed * 0.5) >= 0 ? 1 : -1;
        p.walkPhase += dt * 3.5;
      } else if (p.id === 'vic-pumper') {
        p.walkPhase += dt * 6;
      }
    }
  },
  draw: (ctx, raw, elapsed, options) => {
    const s = raw as unknown as HmsVictoryState;
    const W = 2200;
    const H = 1250;

    // 1. Maritime Watercolor Sky
    drawPaperSky(ctx, W, H, '#ced8d8', '#e3e4d8', '#f2ebdc');
    drawCloud(ctx, ((180 + elapsed * 8) % 2400) - 160, 160, 1.8, 0.5);
    drawCloud(ctx, ((1240 + elapsed * 6) % 2400) - 160, 130, 2.0, 0.42);

    // 2. Gentle ocean swell rock for the whole ship
    const rockAngle = Math.sin(elapsed * 1.15) * 0.014;
    const rockY = Math.cos(elapsed * 1.15) * 4;

    ctx.save();
    ctx.translate(1100, 860 + rockY);
    ctx.rotate(rockAngle);
    ctx.translate(-1100, -860);

    // === THREE TOWERING MASTS & BILLOWING SAILS ===
    const masts = [
      { x: 760, topY: 165, width: 170 },
      { x: 1120, topY: 115, width: 210 },
      { x: 1455, topY: 220, width: 150 },
    ];

    // Bowsprit jutting forward on left
    ctx.strokeStyle = '#6f5134';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(570, 675);
    ctx.lineTo(310, 560);
    ctx.stroke();

    // Standing rigging stays
    ctx.strokeStyle = 'rgba(51, 40, 31, 0.35)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(320, 565);
    ctx.lineTo(760, 200);
    ctx.lineTo(1120, 150);
    ctx.lineTo(1455, 250);
    ctx.lineTo(1640, 595);
    ctx.stroke();

    for (const m of masts) {
      // Mast timber
      ctx.fillStyle = '#8b6844';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.fillRect(m.x - 6, m.topY, 12, 650 - m.topY);
      ctx.strokeRect(m.x - 6, m.topY, 12, 650 - m.topY);

      // Crow's nest platform
      ctx.fillStyle = '#5c442d';
      ctx.fillRect(m.x - 24, m.topY + 235, 48, 9);
      ctx.strokeRect(m.x - 24, m.topY + 235, 48, 9);

      // 3 square sails per mast
      const sailYOffsets = [m.topY + 55, m.topY + 185, m.topY + 345];
      sailYOffsets.forEach((sy, idx) => {
        const sw = m.width * (0.62 + idx * 0.22);
        const sh = (95 + idx * 28) * s.sailProgress;
        // Yardarm
        ctx.strokeStyle = '#4f3a26';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(m.x - sw / 2, sy);
        ctx.lineTo(m.x + sw / 2, sy);
        ctx.stroke();

        // Billowing canvas sail
        const billow = (12 + Math.sin(elapsed * 2.5 + idx) * 4) * s.sailProgress;
        ctx.fillStyle = 'rgba(249, 243, 228, 0.92)';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(m.x - sw / 2 + 6, sy);
        ctx.lineTo(m.x + sw / 2 - 6, sy);
        ctx.quadraticCurveTo(m.x + sw / 2 - billow * 0.4, sy + sh * 0.5, m.x + sw / 2 - 4, sy + sh);
        ctx.quadraticCurveTo(m.x, sy + sh - billow * 0.35, m.x - sw / 2 + 4, sy + sh);
        ctx.quadraticCurveTo(m.x - sw / 2 - billow, sy + sh * 0.5, m.x - sw / 2 + 6, sy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
    }

    // Royal Navy White Ensign flag at stern
    drawFlag(ctx, 1650, 520, 42, 24, elapsed, 'ensign');

    // === OAK WARSHIP HULL OUTER SHELL ===
    ctx.fillStyle = '#3c3128';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(525, 650); // Bow
    ctx.lineTo(1430, 650);
    ctx.lineTo(1430, 585); // Quarterdeck rise
    ctx.lineTo(1660, 585); // Poop stern
    ctx.lineTo(1625, 895);
    ctx.quadraticCurveTo(1570, 1020, 1410, 1025);
    ctx.lineTo(750, 1025);
    ctx.quadraticCurveTo(580, 1015, 535, 885);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Copper-sheathed lower hull below waterline
    ctx.fillStyle = '#8b5b3c';
    ctx.beginPath();
    ctx.moveTo(548, 910);
    ctx.lineTo(1618, 910);
    ctx.quadraticCurveTo(1570, 1018, 1410, 1025);
    ctx.lineTo(750, 1025);
    ctx.quadraticCurveTo(585, 1012, 548, 910);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // === CUTAWAY INTERIOR DECKS (5 LEVELS!) ===
    // 1. Admiral's Great Cabin (Stern Quarterdeck)
    drawCutawayChamber(ctx, 1425, 595, 205, 62, '#e8dbc2', '#7e5c3b');
    // Stern windows
    ctx.fillStyle = s.lanternsLit ? '#f4cd78' : '#d6e0de';
    ctx.fillRect(1608, 608, 16, 36);
    ctx.strokeRect(1608, 608, 16, 36);

    // 2. Upper Gun Deck (y: 660..718)
    drawCutawayChamber(ctx, 595, 660, 1010, 58, '#dfd0b4', '#8b6844');
    // 3. Middle Gun Deck (y: 722..780)
    drawCutawayChamber(ctx, 610, 722, 990, 58, '#d5c4a3', '#805e3d');
    // 4. Lower Gun Deck (y: 784..846)
    drawCutawayChamber(ctx, 625, 784, 965, 62, '#c8b490', '#735334');
    // 5. Orlop Deck (Surgeon's Cockpit & Grand Powder Magazine) (y: 850..910)
    drawCutawayChamber(ctx, 650, 850, 915, 60, '#9e886d', '#5c432c');
    // 6. The Hold (Water casks, ballast, bilge pumps) (y: 914..1005)
    drawCutawayChamber(ctx, 695, 914, 825, 90, '#78624b', '#473626');

    // === CANNONS ON ALL 3 GUN DECKS (with recoil & flash!) ===
    const gunDecks = [696, 758, 822];
    const recoilOffset = s.recoil * 14;
    for (const dy of gunDecks) {
      for (let gx = 690; gx <= 1490; gx += 125) {
        // Wooden gun carriage
        ctx.fillStyle = '#994835';
        ctx.fillRect(gx + recoilOffset, dy, 26, 12);
        ctx.strokeRect(gx + recoilOffset, dy, 26, 12);
        // Iron cannon barrel
        ctx.fillStyle = '#332d29';
        ctx.fillRect(gx - 8 + recoilOffset, dy - 6, 34, 8);
        // Muzzle flash when firing broadside
        if (s.broadsideTimer > 0.85) {
          ctx.fillStyle = '#ffbe4f';
          ctx.beginPath();
          ctx.arc(gx - 12, dy - 2, 10 + Math.random() * 6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // === GRAND POWDER MAGAZINE BARRELS (Left Orlop) ===
    for (let bx = 675; bx < 840; bx += 26) {
      ctx.fillStyle = '#704b2d';
      ctx.fillRect(bx, 878, 20, 26);
      ctx.strokeRect(bx, 878, 20, 26);
      // Copper hoops
      ctx.strokeStyle = '#c98849';
      ctx.beginPath();
      ctx.moveTo(bx, 885);
      ctx.lineTo(bx + 20, 885);
      ctx.moveTo(bx, 898);
      ctx.lineTo(bx + 20, 898);
      ctx.stroke();
      ctx.strokeStyle = INK;
    }

    // === HOLD WATER CASKS & BILGE PUMP ===
    for (let cx = 720; cx < 1070; cx += 42) {
      ctx.fillStyle = '#8b6540';
      ctx.beginPath();
      ctx.ellipse(cx + 16, 972, 16, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Bilge pump vertical pipe
    ctx.fillStyle = '#4c5459';
    ctx.fillRect(1112, 855, 16, 145);
    ctx.strokeRect(1112, 855, 16, 145);

    // Warm hanging lanterns below decks
    if (s.lanternsLit) {
      const lanterns = [
        [750, 868],
        [1080, 868],
        [1350, 868],
        [920, 798],
        [1280, 798],
        [1520, 615],
      ];
      for (const [lx, ly] of lanterns) {
        const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, 42);
        g.addColorStop(0, 'rgba(255, 214, 115, 0.55)');
        g.addColorStop(1, 'rgba(255, 214, 115, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(lx, ly, 42, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // === ANIMATED BOWER ANCHOR ===
    const anchorY = 720 + s.anchorDepth * 380;
    ctx.strokeStyle = '#423931';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(548, 690);
    ctx.lineTo(548, anchorY);
    ctx.stroke();
    // Anchor flukes
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(548, anchorY);
    ctx.lineTo(548, anchorY + 26);
    ctx.moveTo(532, anchorY + 18);
    ctx.quadraticCurveTo(548, anchorY + 34, 564, anchorY + 18);
    ctx.stroke();

    // Animated People inside/on the ship
    for (const p of s.people) {
      drawPerson(ctx, p, options.followedPersonId === p.id, options.hoveredPersonId === p.id);
    }

    ctx.restore(); // End ship rock transform

    // 3. Rolling Sea Water (drawn semi-transparent over lower hull so Hold stays visible as a cutaway!)
    ctx.save();
    ctx.globalAlpha = 0.58;
    drawWaterBand(ctx, 0, WATER_Y, W, H - WATER_Y, elapsed, '#8da7ab', '#4c6d75');
    ctx.restore();

    // Broadside smoke clouds
    for (const p of s.smoke) {
      const alpha = (1 - p.life / p.maxLife) * 0.65;
      ctx.fillStyle = `rgba(246, 242, 232, ${alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. World Labels & Callouts
    if (options.showLabels) {
      drawWorldLabel(ctx, 'MAINMAST & RIGGING', 1120, 92, 15);
      drawWorldLabel(ctx, 'QUARTERDECK', 1520, 560, 13);
      drawWorldLabel(ctx, 'GUN DECKS (104 CANNONS)', 1010, 642, 13);
      drawWorldLabel(ctx, 'GRAND MAGAZINE', 755, 845, 11);
      drawWorldLabel(ctx, 'THE HOLD & BILGE PUMPS', 1100, 1052, 14);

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

export default hmsVictoryScene;
