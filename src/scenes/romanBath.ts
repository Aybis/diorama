import {
  INK,
  INK_SOFT,
  drawCalloutBadge,
  drawCloud,
  drawCutawayChamber,
  drawMasonryRect,
  drawPaperSky,
  drawPerson,
  drawWaterBand,
  drawWorldLabel,
} from '../engine/drawUtils';
import { soundEngine } from '../engine/sound';
import { Callout, Person, SceneDefinition } from '../engine/types';

interface SteamParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
}

interface RomanBathState {
  furnaceHeat: number; // 0.3 to 1.0
  stoked: boolean;
  sluiceOpen: boolean;
  heatOverlay: boolean;
  steam: SteamParticle[];
  people: Person[];
}

const FLOOR_Y = 770;

const CALLOUTS: Callout[] = [
  {
    id: 'rb-05',
    number: 5,
    title: 'Stone Aqueduct & Lead Cistern',
    subtitle: 'Gravity-fed mountain spring water',
    category: 'Engineering',
    x: 290,
    y: 445,
    tourZoom: 1.4,
    description:
      'Roman engineers built gently sloped stone aqueducts carrying thousands of gallons of fresh spring water every hour into elevated lead-lined cisterns that fed every pool and fountain.',
    funFact: 'Even a drop of just 1 foot per mile was enough to keep Roman aqueduct water flowing steadily.',
  },
  {
    id: 'rb-18',
    number: 18,
    title: 'Frigidarium (Cold Plunge)',
    subtitle: 'Brisk finale to the Roman bathing ritual',
    category: 'Daily Life',
    x: 730,
    y: 670,
    tourZoom: 1.45,
    description:
      'After sweating in the hot rooms, bathers plunged into the cool, mosaic-lined Frigidarium to close their pores and feel refreshed before meeting friends in the courtyard.',
    funFact: 'Roman bathhouses were community centers—citizens came to exercise, gossip, read poetry, and strike business deals.',
  },
  {
    id: 'rb-29',
    number: 29,
    title: 'Caldarium (Steaming Hot Bath)',
    subtitle: 'Domed vault heated by floors and walls',
    category: 'Structure',
    x: 1380,
    y: 615,
    tourZoom: 1.45,
    description:
      'The hottest room in the thermae! Sunlight poured through high clerestory windows while rising steam filled the coffered dome. Bathers wore wooden sandals so the heated marble tiles wouldn’t burn their feet.',
    funFact: 'Instead of soap, Romans rubbed scented olive oil on their skin and scraped it off with a curved bronze tool called a strigil.',
  },
  {
    id: 'rb-41',
    number: 41,
    title: 'The Hypocaust Underfloor Heating',
    subtitle: 'Suspended floors over stacks of brick pilae',
    category: 'Secret',
    x: 1245,
    y: 865,
    tourZoom: 1.65,
    description:
      'The secret behind Roman central heating: the marble floor rests on dozens of short brick pillars (pilae), creating a hollow space where blazing hot air from the furnace circulates freely!',
    funFact: 'Hot exhaust gases also rose through hollow terracotta box tiles (tubuli) hidden inside the walls before venting through roof chimneys.',
    engineeringNote: 'Exhaust gas temperatures of 200–300°C flowed horizontally through the 60 cm pilae cavity and rose via vertical tubuli flues, creating radiant floor and wall heating with natural chimney draft.',
  },
  {
    id: 'rb-54',
    number: 54,
    title: 'Praefurnium (Wood-Fired Furnace)',
    subtitle: 'Boilers & roaring stoke-hole',
    category: 'Machinery',
    x: 1790,
    y: 840,
    tourZoom: 1.6,
    description:
      'Stokers fed logs and charcoal into the vaulted brick furnace day and night. Bronze boilers perched directly over the flames heated water for the Caldarium while blasting hot air into the hypocaust.',
    funFact: 'A large imperial bathhouse could burn several tons of timber every single day!',
  },
];

function createPeople(): Person[] {
  return [
    {
      id: 'rb-bather-1',
      name: 'Julia Sabina',
      role: 'Roman Citizen',
      location: 'Tepidarium Hall',
      thought: 'The warm marble floor feels heavenly on a rainy afternoon!',
      x: 1030,
      y: FLOOR_Y - 2,
      facing: 1,
      walkPhase: 0,
      coatColor: '#c9846b',
      hatStyle: 'none',
    },
    {
      id: 'rb-bather-2',
      name: 'Quintus Aurelius',
      role: 'Philosopher',
      location: 'Frigidarium Colonnade',
      thought: 'Debating architecture before taking the cold plunge.',
      x: 610,
      y: FLOOR_Y - 2,
      facing: 1,
      walkPhase: 1.4,
      coatColor: '#ece2cd',
      hatStyle: 'laurel',
    },
    {
      id: 'rb-swimmer',
      name: 'Titus Rufus',
      role: 'Hot Bath Bather',
      location: 'Caldarium Pool',
      thought: 'Ah—plenty of steam today! The stokers are working hard.',
      x: 1385,
      y: FLOOR_Y + 18,
      facing: -1,
      walkPhase: 0.2,
      coatColor: '#d9a482',
      hatStyle: 'none',
      isSeated: true,
    },
    {
      id: 'rb-stoker-1',
      name: 'Bato the Stoker',
      role: 'Furnace Attendant',
      location: 'Praefurnium Furnace',
      thought: 'More oak logs on the coals to keep the Caldarium steaming!',
      x: 1850,
      y: 902,
      facing: -1,
      walkPhase: 0.6,
      coatColor: '#7a523e',
      hatStyle: 'none',
      holdingProp: 'shovel',
    },
    {
      id: 'rb-engineer',
      name: 'Vitruvius Minor',
      role: 'Aqueduct Inspector',
      location: 'Lead Cistern Platform',
      thought: 'Fresh spring water flowing cleanly through the bronze sluice.',
      x: 420,
      y: 545,
      facing: 1,
      walkPhase: 0.9,
      coatColor: '#506870',
      hatStyle: 'cap',
      hatColor: '#36484f',
    },
  ];
}

export const romanBathScene: SceneDefinition = {
  id: 'roman-bath',
  title: 'Roman Bath House',
  shortTitle: 'ROMAN BATH HOUSE',
  continent: 'europe',
  country: 'United Kingdom',
  categories: ['Hydraulics', 'Architecture'],
  sortOrder: 4,
  emblemSvg: `<svg viewBox="0 0 180 90" width="100%" height="90" style="display:block"><rect x="0" y="70" width="180" height="20" fill="#a58d6f"/><rect x="6" y="40" width="44" height="8" fill="#d5c5a7" stroke="#33281f" stroke-width="1.2"/><rect x="14" y="48" width="8" height="22" fill="#cbb997" stroke="#33281f" stroke-width="1.1"/><rect x="34" y="48" width="8" height="22" fill="#cbb997" stroke="#33281f" stroke-width="1.1"/><path d="M86 42 A26 24 0 0 1 138 42 Z" fill="#c46c49" stroke="#33281f" stroke-width="1.3"/><rect x="52" y="42" width="90" height="28" fill="#e5d7bd" stroke="#33281f" stroke-width="1.3"/><rect x="86" y="70" width="60" height="14" fill="#4a382d" stroke="#33281f" stroke-width="1.2"/><path d="M138 82 Q144 68 152 82 Z" fill="#e57a2e"/><rect x="92" y="64" width="38" height="6" fill="#7eb7bd"/></svg>`,
  era: 'Roman Britain · c. 120 AD',
  location: 'Aquae Sulis (Bath)',
  tagline: 'Aqueduct cisterns, domed steaming pools, and the hypocaust underfloor heating system.',
  palette: ['#e6dac4', '#c97848', '#689396'],
  worldWidth: 2200,
  worldHeight: 1250,
  defaultFocus: { x: 1100, y: 650, zoom: 0.72 },
  callouts: CALLOUTS,
  actions: [
    {
      id: 'stoke-furnace',
      label: 'Stoke the Furnace',
      description: 'Pile oak logs onto the praefurnium fire to surge heat through the hypocaust.',
      icon: 'fire',
      isActive: (s) => Boolean((s as unknown as RomanBathState).stoked),
    },
    {
      id: 'toggle-sluice',
      label: 'Open Aqueduct Sluice',
      description: 'Toggle the bronze gate feeding mountain spring water from the aqueduct.',
      icon: 'water',
      isActive: (s) => Boolean((s as unknown as RomanBathState).sluiceOpen),
    },
    {
      id: 'toggle-heat',
      label: 'Heat-Flow Cutaway',
      description: 'Highlight the invisible hot air currents flowing under the floors and up wall flues.',
      icon: 'heat',
      isActive: (s) => Boolean((s as unknown as RomanBathState).heatOverlay),
    },
  ],
  createState: () => {
    const state: RomanBathState = {
      furnaceHeat: 0.65,
      stoked: false,
      sluiceOpen: true,
      heatOverlay: true,
      steam: [],
      people: createPeople(),
    };
    return state as unknown as Record<string, unknown>;
  },
  triggerAction: (raw, actionId) => {
    const s = raw as unknown as RomanBathState;
    if (actionId === 'stoke-furnace') {
      s.stoked = !s.stoked;
      soundEngine.playSteam();
    } else if (actionId === 'toggle-sluice') {
      s.sluiceOpen = !s.sluiceOpen;
      soundEngine.playClick();
    } else if (actionId === 'toggle-heat') {
      s.heatOverlay = !s.heatOverlay;
      soundEngine.playClick();
    }
  },
  getPeople: (raw) => (raw as unknown as RomanBathState).people,
  update: (raw, dt, elapsed) => {
    const s = raw as unknown as RomanBathState;
    const targetHeat = s.stoked ? 1.0 : 0.62;
    s.furnaceHeat += (targetHeat - s.furnaceHeat) * Math.min(1, dt * 1.5);

    // Emit steam rising from Caldarium pool & roof chimneys
    if (Math.random() < dt * (8 + s.furnaceHeat * 10)) {
      s.steam.push({
        x: 1270 + Math.random() * 230,
        y: FLOOR_Y + 6,
        vx: (Math.random() - 0.5) * 10,
        vy: -26 - Math.random() * 22 * s.furnaceHeat,
        r: 7 + Math.random() * 8,
        life: 0,
        maxLife: 2.8 + Math.random(),
      });
    }
    // Roof chimney vent smoke
    if (Math.random() < dt * 6) {
      s.steam.push({
        x: 1645,
        y: 385,
        vx: 14 + Math.random() * 10,
        vy: -24 - Math.random() * 14,
        r: 6 + Math.random() * 6,
        life: 0,
        maxLife: 2.4,
      });
    }

    for (let i = s.steam.length - 1; i >= 0; i--) {
      const p = s.steam[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.r += dt * 7;
      if (p.life >= p.maxLife) s.steam.splice(i, 1);
    }

    for (const p of s.people) {
      if (p.id === 'rb-bather-1') {
        p.x = 1030 + Math.sin(elapsed * 0.7) * 85;
        p.facing = Math.cos(elapsed * 0.7) >= 0 ? 1 : -1;
        p.walkPhase += dt * 4.5;
      } else if (p.id === 'rb-bather-2') {
        p.x = 610 + Math.sin(elapsed * 0.5 + 1.1) * 55;
        p.facing = Math.cos(elapsed * 0.5 + 1.1) >= 0 ? 1 : -1;
        p.walkPhase += dt * 3.5;
      } else if (p.id === 'rb-stoker-1') {
        p.x = 1850 + Math.sin(elapsed * 2.1) * 20;
        p.walkPhase += dt * 5;
      }
    }
  },
  draw: (ctx, raw, elapsed, options) => {
    const s = raw as unknown as RomanBathState;
    const W = 2200;
    const H = 1250;

    // 1. Warm Parchment Sky & Earth Cutaway
    drawPaperSky(ctx, W, H, '#d8dfd8', '#eae3d2', '#f3ebda');
    drawCloud(ctx, ((340 + elapsed * 4.5) % 2400) - 120, 155, 1.6, 0.45);
    drawCloud(ctx, ((1520 + elapsed * 3.5) % 2400) - 120, 195, 1.5, 0.4);

    // Underground earth strata
    ctx.fillStyle = '#a58d6f';
    ctx.fillRect(0, FLOOR_Y + 45, W, 435);
    ctx.fillStyle = '#8b7358';
    ctx.fillRect(0, 955, W, 295);

    // === LEFT STONE AQUEDUCT & ELEVATED CISTERN ===
    drawMasonryRect(ctx, 0, 440, 460, 42, '#d5c5a7', 12, 24);
    // Aqueduct arches
    for (let ax = 20; ax < 400; ax += 115) {
      drawMasonryRect(ctx, ax, 482, 34, 335, '#cbb997', 16, 20);
      ctx.fillStyle = '#cbb997';
      ctx.beginPath();
      ctx.arc(ax + 74, 520, 40, Math.PI, 0);
      ctx.lineTo(ax + 114, 482);
      ctx.lineTo(ax + 34, 482);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.stroke();
    }
    // Flowing water channel along top of aqueduct
    if (s.sluiceOpen) {
      ctx.fillStyle = '#6da7ad';
      ctx.fillRect(0, 428, 430, 12);
      // Waterfall into cistern
      ctx.fillStyle = 'rgba(109, 167, 173, 0.85)';
      ctx.fillRect(425, 438, 12, 118);
    }
    // Lead Cistern tank
    drawCutawayChamber(ctx, 390, 540, 110, 70, '#7c8b8e', '#556366');
    drawWaterBand(ctx, 394, 560, 102, 46, elapsed, '#7eb7bd', '#538c94');

    // === MAIN BATH HOUSE STRUCTURE (3 VAULTED HALLS) ===
    // 1. Frigidarium (Cold Hall: x=540..900)
    drawMasonryRect(ctx, 520, 440, 390, 335, '#e3d5ba', 16, 28);
    drawCutawayChamber(ctx, 545, 480, 345, 290, '#eee4cf', '#b5a387');
    // Terracotta tiled pitched roof over Frigidarium
    ctx.fillStyle = '#b45c3e';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(505, 440);
    ctx.lineTo(715, 365);
    ctx.lineTo(925, 440);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 2. Tepidarium (Warm Hall: x=910..1210)
    drawMasonryRect(ctx, 910, 430, 300, 345, '#dfd0b2', 16, 28);
    drawCutawayChamber(ctx, 930, 470, 260, 300, '#eae0c8', '#b5a387');
    // Vaulted terracotta roof
    ctx.fillStyle = '#b45c3e';
    ctx.fillRect(905, 405, 310, 26);
    ctx.strokeRect(905, 405, 310, 26);

    // 3. Caldarium (Domed Hot Bath: x=1210..1620)
    drawMasonryRect(ctx, 1210, 430, 415, 345, '#dccba8', 16, 28);
    drawCutawayChamber(ctx, 1235, 480, 365, 290, '#e5d4b7', '#b5a387');
    // Grand Coffered Roman Dome!
    ctx.fillStyle = '#c46c49';
    ctx.beginPath();
    ctx.arc(1417, 432, 195, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Dome inner coffered arch
    ctx.fillStyle = '#dfcfb1';
    ctx.beginPath();
    ctx.arc(1417, 482, 165, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Hollow Wall Flue Chimney (Tubuli) on right wall of Caldarium!
    ctx.fillStyle = '#c77c52';
    ctx.fillRect(1625, 390, 36, 520);
    ctx.strokeRect(1625, 390, 36, 520);

    // === POOLS (Frigidarium Cold Pool & Caldarium Hot Pool) ===
    // Cold pool
    drawWaterBand(ctx, 645, FLOOR_Y - 6, 205, 48, elapsed, '#84b7bf', '#538a94');
    ctx.strokeStyle = INK;
    ctx.strokeRect(645, FLOOR_Y - 6, 205, 48);

    // Hot steaming pool
    drawWaterBand(ctx, 1270, FLOOR_Y - 6, 270, 48, elapsed, '#95c2bd', '#669994');
    ctx.strokeStyle = INK;
    ctx.strokeRect(1270, FLOOR_Y - 6, 270, 48);

    // === THE HYPOCAUST UNDERFLOOR HEATING SYSTEM (CUTAWAY!) ===
    drawCutawayChamber(ctx, 930, FLOOR_Y + 42, 730, 102, '#4a382d', '#362820');

    // Brick Pilae (short stacked pillars supporting the suspended marble floor)
    for (let px = 955; px < 1610; px += 48) {
      ctx.fillStyle = '#a85a3b';
      ctx.fillRect(px, FLOOR_Y + 46, 18, 92);
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(px, FLOOR_Y + 46, 18, 92);
    }

    // === PRAEFURNIUM (FURNACE ROOM) ===
    drawMasonryRect(ctx, 1665, 620, 290, 298, '#c7b497', 16, 28);
    drawCutawayChamber(ctx, 1685, 650, 250, 260, '#5e4c3f', '#42352c');

    // Bronze Hot Water Boiler tank perched over furnace
    ctx.fillStyle = '#9c7847';
    ctx.beginPath();
    ctx.roundRect(1698, 695, 76, 95, 16);
    ctx.fill();
    ctx.stroke();

    // Roaring Wood Fire inside furnace mouth
    const flicker = Math.sin(elapsed * 14) * 5 * s.furnaceHeat;
    ctx.fillStyle = '#d94e28';
    ctx.beginPath();
    ctx.moveTo(1685, 902);
    ctx.quadraticCurveTo(1735, 810 - flicker * 2, 1785, 902);
    ctx.fill();
    ctx.fillStyle = '#f5b041';
    ctx.beginPath();
    ctx.moveTo(1702, 902);
    ctx.quadraticCurveTo(1735, 835 - flicker, 1768, 902);
    ctx.fill();

    // === ANIMATED HEAT FLOW CURRENTS (through Hypocaust & up Tubuli Wall Flue!) ===
    if (s.heatOverlay) {
      ctx.save();
      ctx.strokeStyle = `rgba(235, 118, 42, ${0.45 + s.furnaceHeat * 0.4})`;
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      // Horizontal wavy heat arrows flowing right-to-left under the floor
      for (let i = 0; i < 6; i++) {
        const flowX = 1660 - ((elapsed * (70 + s.furnaceHeat * 60) + i * 120) % 720);
        const flowY = FLOOR_Y + 78 + Math.sin(flowX * 0.04 + elapsed * 4) * 14;
        ctx.beginPath();
        ctx.moveTo(flowX + 34, flowY);
        ctx.lineTo(flowX, flowY);
        ctx.lineTo(flowX + 9, flowY - 6);
        ctx.moveTo(flowX, flowY);
        ctx.lineTo(flowX + 9, flowY + 6);
        ctx.stroke();
      }
      // Vertical heat rising up the hollow tubuli wall flue
      for (let i = 0; i < 5; i++) {
        const riseY = 890 - ((elapsed * (65 + s.furnaceHeat * 55) + i * 100) % 490);
        ctx.beginPath();
        ctx.moveTo(1643, riseY + 26);
        ctx.lineTo(1643, riseY);
        ctx.lineTo(1637, riseY + 8);
        ctx.moveTo(1643, riseY);
        ctx.lineTo(1649, riseY + 8);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Rising Steam Clouds from Caldarium & Chimney
    for (const p of s.steam) {
      const alpha = (1 - p.life / p.maxLife) * 0.48;
      ctx.fillStyle = `rgba(255, 252, 245, ${alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Animated People
    for (const p of s.people) {
      drawPerson(ctx, p, options.followedPersonId === p.id, options.hoveredPersonId === p.id);
    }

    // World Labels & Callouts
    if (options.showLabels) {
      drawWorldLabel(ctx, 'STONE AQUEDUCT', 200, 405, 14);
      drawWorldLabel(ctx, 'FRIGIDARIUM', 715, 345, 14);
      drawWorldLabel(ctx, 'TEPIDARIUM', 1060, 385, 14);
      drawWorldLabel(ctx, 'CALDARIUM (HOT BATH)', 1417, 215, 15);
      drawWorldLabel(ctx, 'HYPOGEUM / HYPOCAUST HEATING', 1290, 945, 14);
      drawWorldLabel(ctx, 'PRAEFURNIUM FURNACE', 1810, 602, 13);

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

export default romanBathScene;
