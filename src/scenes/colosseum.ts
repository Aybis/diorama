import {
  INK,
  INK_SOFT,
  drawCalloutBadge,
  drawCloud,
  drawCutawayChamber,
  drawFlag,
  drawGear,
  drawMasonryRect,
  drawPaperSky,
  drawPerson,
  drawWorldLabel,
} from '../engine/drawUtils';
import { soundEngine } from '../engine/sound';
import { Callout, Person, SceneDefinition } from '../engine/types';

interface ColosseumState {
  liftProgress: number; // 0 = bottom of hypogeum, 1 = raised into arena
  liftTarget: number;
  velariumOpen: number; // 0 = furled, 1 = unfurled shade
  velariumTarget: number;
  boutActive: boolean;
  crowdCheer: number;
  capstanAngle: number;
  people: Person[];
}

const ARENA_Y = 740;

const CALLOUTS: Callout[] = [
  {
    id: 'col-12',
    number: 12,
    title: 'The Velarium Sun Awning',
    subtitle: 'Rigged by 1,000 sailors from the Roman fleet',
    category: 'Engineering',
    x: 1100,
    y: 235,
    tourZoom: 1.25,
    description:
      'Giant canvas sails hung from 240 wooden masts around the top rim to shade 50,000 spectators from the scorching Mediterranean sun. Sailors from the Misenum naval base operated the ropes.',
    funFact: 'The masts were anchored into stone corbels and sockets that you can still see on the Colosseum today!',
  },
  {
    id: 'col-21',
    number: 21,
    title: 'Tiered Marble Cavea Seating',
    subtitle: 'Strict Roman social order in stone',
    category: 'Daily Life',
    x: 560,
    y: 520,
    tourZoom: 1.4,
    description:
      'Senators sat on cool marble right beside the arena, followed by knights (equestrians), wealthy citizens, and finally commoners on steep wooden benches high under the colonnade.',
    funFact: '76 numbered entrance arches and clever vaulted stairways (vomitoria) let 50,000 people exit in under 15 minutes.',
  },
  {
    id: 'col-34',
    number: 34,
    title: 'The Sandy Arena Floor (Harena)',
    subtitle: 'Timber deck hiding 36 secret trapdoors',
    category: 'Structure',
    x: 1100,
    y: 710,
    tourZoom: 1.35,
    description:
      'A thick wooden floor covered in fine sand hid an entire theatrical stage beneath. Hinged trapdoors swung open on cue so scenery, gladiators, and wild beasts appeared as if by magic.',
    funFact: 'The Latin word "harena" (sand) is where we get the modern English word "arena".',
  },
  {
    id: 'col-45',
    number: 45,
    title: 'Hypogeum Counterweight Lifts',
    subtitle: 'Muscle-powered wooden elevators',
    category: 'Machinery',
    x: 925,
    y: 880,
    tourZoom: 1.65,
    description:
      'Deep beneath the arena, teams of stagehands turned vertical wooden capstans, winding hemp ropes over bronze pulleys to hoist heavy timber cages straight up into the sunlight.',
    funFact: 'Archaeologists counted at least 28 synchronized wooden lifts operating in the underground hypogeum.',
    engineeringNote: 'Four-man vertical capstans wound hemp ropes over bronze sheaves with counterweight cages to accelerate vertical ascent through hinged timber trapdoors in seconds.',
  },
  {
    id: 'col-52',
    number: 52,
    title: 'Capstan Winch & Pulley Gallery',
    subtitle: 'Subterranean theatrical machinery',
    category: 'Secret',
    x: 1320,
    y: 965,
    tourZoom: 1.65,
    description:
      'Two stories of dark, torch-lit tufa stone tunnels held stage props, painted forests, gladiators awaiting their cue, and heavy wooden capstans turned by four workers each.',
    funFact: 'Even underground, Roman engineers built sloped drainage channels to carry rainwater safely out to the Tiber River.',
  },
  {
    id: 'col-08',
    number: 8,
    title: 'Travertine Facade & Arches',
    subtitle: 'Tuscan, Ionic & Corinthian orders',
    category: 'Structure',
    x: 295,
    y: 440,
    tourZoom: 1.35,
    description:
      'Each of the four outer stories uses a different classical column style, with bronze statues standing inside the upper arches—held together by 300 tons of iron clamps.',
    funFact: 'Over 100,000 cubic meters of golden travertine limestone were quarried near Tivoli to build the outer ring.',
  },
];

function createPeople(): Person[] {
  return [
    {
      id: 'col-glad-1',
      name: 'Marcus Invictus',
      role: 'Murmillo Gladiator',
      location: 'Arena Floor',
      thought: 'The crowd is roaring—watch for the net!',
      x: 1030,
      y: ARENA_Y - 2,
      facing: 1,
      walkPhase: 0,
      coatColor: '#9e4738',
      hatStyle: 'helmet',
      holdingProp: 'sword',
    },
    {
      id: 'col-glad-2',
      name: 'Thrax the Swift',
      role: 'Thraex Gladiator',
      location: 'Arena Floor',
      thought: 'Keep my shield raised and circle to the left.',
      x: 1170,
      y: ARENA_Y - 2,
      facing: -1,
      walkPhase: 1.2,
      coatColor: '#486073',
      hatStyle: 'helmet',
      holdingProp: 'shield',
    },
    {
      id: 'col-senator',
      name: 'Senator Cassius',
      role: 'Roman Senator',
      location: 'Imperial Podium',
      thought: 'A magnificent spectacle for the citizens of Rome!',
      x: 680,
      y: 650,
      facing: 1,
      walkPhase: 0,
      coatColor: '#f3ebd8',
      hatStyle: 'laurel',
      isSeated: true,
    },
    {
      id: 'col-sailor',
      name: 'Gaius the Rigger',
      role: 'Misenum Fleet Sailor',
      location: 'Top Attic Rim',
      thought: 'Haul away! Spread the velarium before noon heat hits!',
      x: 425,
      y: 288,
      facing: 1,
      walkPhase: 0.5,
      coatColor: '#566d7a',
      hatStyle: 'cap',
      hatColor: '#364752',
    },
    {
      id: 'col-winch-1',
      name: 'Lucius Stagehand',
      role: 'Hypogeum Winch Operator',
      location: 'Lower Hypogeum',
      thought: 'Heave on the capstan bar—raising the lion cage now!',
      x: 1275,
      y: 998,
      facing: 1,
      walkPhase: 0.2,
      coatColor: '#8d7156',
      hatStyle: 'none',
    },
    {
      id: 'col-winch-2',
      name: 'Decimus Mechanicus',
      role: 'Chief Stage Engineer',
      location: 'Upper Hypogeum',
      thought: 'Check the trapdoor latch before the trumpets sound.',
      x: 820,
      y: 862,
      facing: 1,
      walkPhase: 1.5,
      coatColor: '#7a523e',
      hatStyle: 'none',
    },
    {
      id: 'col-lift-rider',
      name: 'Valerius',
      role: 'Champion Entering Arena',
      location: 'Hypogeum Cage Lift',
      thought: 'Up we go into the daylight of the Flavian Amphitheatre!',
      x: 925,
      y: 940,
      facing: 1,
      walkPhase: 0,
      coatColor: '#b5563c',
      hatStyle: 'helmet',
      holdingProp: 'sword',
    },
  ];
}

export const colosseumScene: SceneDefinition = {
  id: 'colosseum',
  title: 'The Colosseum',
  shortTitle: 'THE COLOSSEUM',
  continent: 'europe',
  country: 'Italy',
  categories: ['Architecture', 'Machinery'],
  sortOrder: 2,
  emblemSvg: `<svg viewBox="0 0 180 90" width="100%" height="90" style="display:block"><rect x="0" y="68" width="180" height="22" fill="#a88d6c"/><rect x="22" y="20" width="34" height="48" fill="#dfd0b4" stroke="#33281f" stroke-width="1.4"/><rect x="124" y="20" width="34" height="48" fill="#dfd0b4" stroke="#33281f" stroke-width="1.4"/><polygon points="56,28 74,64 106,64 124,28" fill="#e8dcc4" stroke="#33281f" stroke-width="1.2"/><rect x="64" y="68" width="52" height="17" fill="#6f5a46" stroke="#33281f" stroke-width="1.2"/><rect x="83" y="54" width="14" height="22" fill="#b48a53" stroke="#33281f" stroke-width="1.1"/><path d="M35 16 Q60 24 80 20" fill="none" stroke="#33281f" stroke-width="2"/><path d="M145 16 Q120 24 100 20" fill="none" stroke="#33281f" stroke-width="2"/></svg>`,
  era: 'Imperial Rome · 80 AD',
  location: 'Rome, Italy',
  tagline: 'Underground hypogeum lifts, capstan winches, and the retractable velarium awning.',
  palette: ['#e5d6be', '#c99c6b', '#9e4738'],
  worldWidth: 2200,
  worldHeight: 1250,
  defaultFocus: { x: 1100, y: 640, zoom: 0.72 },
  callouts: CALLOUTS,
  actions: [
    {
      id: 'toggle-lift',
      label: 'Hoist Hypogeum Lifts',
      description: 'Turn the underground capstans to raise the cage lifts through the arena trapdoors.',
      icon: 'lift',
      isActive: (s) => (s as unknown as ColosseumState).liftTarget > 0.5,
    },
    {
      id: 'toggle-velarium',
      label: 'Unfurl Velarium Awning',
      description: 'Deploy the giant canvas sun-shades rigged by Roman sailors on the top rim.',
      icon: 'sun',
      isActive: (s) => (s as unknown as ColosseumState).velariumTarget > 0.5,
    },
    {
      id: 'toggle-bout',
      label: 'Gladiator Sparring',
      description: 'Animate the gladiators dueling across the sandy arena floor.',
      icon: 'sword',
      isActive: (s) => Boolean((s as unknown as ColosseumState).boutActive),
    },
    {
      id: 'crowd-roar',
      label: 'Crowd Ovation',
      description: 'Send a wave of cheers rippling through the marble tiers.',
      icon: 'cheer',
    },
  ],
  createState: () => {
    const state: ColosseumState = {
      liftProgress: 0.25,
      liftTarget: 1,
      velariumOpen: 0.7,
      velariumTarget: 0.85,
      boutActive: true,
      crowdCheer: 0,
      capstanAngle: 0,
      people: createPeople(),
    };
    return state as unknown as Record<string, unknown>;
  },
  triggerAction: (raw, actionId) => {
    const s = raw as unknown as ColosseumState;
    if (actionId === 'toggle-lift') {
      s.liftTarget = s.liftTarget > 0.5 ? 0 : 1;
      soundEngine.playClick();
    } else if (actionId === 'toggle-velarium') {
      s.velariumTarget = s.velariumTarget > 0.5 ? 0.1 : 0.92;
      soundEngine.playSteam();
    } else if (actionId === 'toggle-bout') {
      s.boutActive = !s.boutActive;
      soundEngine.playClick();
    } else if (actionId === 'crowd-roar') {
      s.crowdCheer = 1.5;
      soundEngine.playBell();
    }
  },
  getPeople: (raw) => (raw as unknown as ColosseumState).people,
  update: (raw, dt, elapsed) => {
    const s = raw as unknown as ColosseumState;

    // Smooth lift movement
    if (Math.abs(s.liftTarget - s.liftProgress) > 0.005) {
      const dir = Math.sign(s.liftTarget - s.liftProgress);
      s.liftProgress = Math.max(0, Math.min(1, s.liftProgress + dir * 0.35 * dt));
      s.capstanAngle += dir * 3.4 * dt;
    } else {
      // Gentle idle cycling if user hasn't touched it recently
      s.capstanAngle += 0.25 * dt;
    }

    // Smooth velarium awning
    s.velariumOpen += (s.velariumTarget - s.velariumOpen) * Math.min(1, dt * 2.5);
    s.crowdCheer = Math.max(0, s.crowdCheer - dt * 0.5);

    // Update characters
    for (const p of s.people) {
      if (p.id === 'col-glad-1' && s.boutActive) {
        p.x = 1040 + Math.sin(elapsed * 2.2) * 46;
        p.walkPhase += dt * 8;
      } else if (p.id === 'col-glad-2' && s.boutActive) {
        p.x = 1170 + Math.sin(elapsed * 2.2 + 0.4) * 46;
        p.walkPhase += dt * 8;
      } else if (p.id === 'col-lift-rider') {
        p.y = 970 - s.liftProgress * 228;
        p.thought =
          s.liftProgress > 0.85
            ? 'The trapdoor is open—stepping onto the arena sand!'
            : 'Riding the counterweighted wooden lift upward.';
      } else if (p.id === 'col-winch-1') {
        p.x = 1315 + Math.cos(s.capstanAngle) * 34;
        p.facing = Math.sin(s.capstanAngle) >= 0 ? -1 : 1;
        p.walkPhase += dt * 5;
      } else if (p.id === 'col-winch-2') {
        p.x = 810 + Math.sin(elapsed * 0.8) * 45;
        p.facing = Math.cos(elapsed * 0.8) >= 0 ? 1 : -1;
        p.walkPhase += dt * 4.5;
      } else if (p.id === 'col-sailor') {
        p.x = 420 + Math.sin(elapsed * 0.9) * 35;
        p.facing = Math.cos(elapsed * 0.9) >= 0 ? 1 : -1;
        p.walkPhase += dt * 4;
      }
    }
  },
  draw: (ctx, raw, elapsed, options) => {
    const s = raw as unknown as ColosseumState;
    const W = 2200;
    const H = 1250;

    // Warm Mediterranean parchment sky
    drawPaperSky(ctx, W, H, '#dfd6be', '#ece3cc', '#f4ecda');
    drawCloud(ctx, ((220 + elapsed * 5) % 2400) - 120, 145, 1.5, 0.45);
    drawCloud(ctx, ((1480 + elapsed * 4) % 2400) - 120, 170, 1.7, 0.4);

    // Distant Roman cypress trees & hills
    ctx.fillStyle = '#c8c4a6';
    ctx.beginPath();
    ctx.moveTo(0, 760);
    ctx.quadraticCurveTo(300, 690, 600, 750);
    ctx.lineTo(1600, 750);
    ctx.quadraticCurveTo(1900, 690, 2200, 760);
    ctx.lineTo(2200, 1250);
    ctx.lineTo(0, 1250);
    ctx.closePath();
    ctx.fill();

    // Underground Roman soil strata cutaway
    ctx.fillStyle = '#a88d6c';
    ctx.fillRect(0, ARENA_Y, W, 510);
    ctx.fillStyle = '#8d7355';
    ctx.fillRect(0, 1045, W, 205);

    // === OUTER TRAVERTINE FACADE WINGS (Left & Right Cutaway Edges) ===
    const drawFacadeWing = (startX: number, isRight: boolean) => {
      const wingW = 240;
      drawMasonryRect(ctx, startX, 290, wingW, 455, '#dfd0b4', 18, 32);

      // 4 stories of classical arches
      for (let floor = 0; floor < 4; floor++) {
        const fy = 315 + floor * 105;
        // Cornice band
        ctx.fillStyle = '#cbb997';
        ctx.fillRect(startX - 4, fy - 12, wingW + 8, 12);
        ctx.strokeStyle = INK;
        ctx.strokeRect(startX - 4, fy - 12, wingW + 8, 12);

        for (let col = 0; col < 3; col++) {
          const ax = startX + 26 + col * 72;
          ctx.fillStyle = floor === 0 ? '#b7a688' : '#7b6c59';
          ctx.beginPath();
          ctx.moveTo(ax, fy + 82);
          ctx.lineTo(ax, fy + 30);
          ctx.arc(ax + 22, fy + 30, 22, Math.PI, 0);
          ctx.lineTo(ax + 44, fy + 82);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }
      // Top Velarium wooden mast
      const mastX = isRight ? startX + 35 : startX + wingW - 35;
      ctx.strokeStyle = '#6b4e34';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(mastX, 300);
      ctx.lineTo(mastX, 200);
      ctx.stroke();
      drawFlag(ctx, isRight ? startX + wingW - 40 : startX + 40, 252, 28, 18, elapsed, 'roman');
    };

    drawFacadeWing(180, false);
    drawFacadeWing(1780, true);

    // === INTERIOR BOWL & TIERED MARBLE SEATING (CAVEA) ===
    // Curved back wall of the bowl
    ctx.fillStyle = '#e5d8be';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.fillRect(420, 315, 1360, 425);
    ctx.strokeRect(420, 315, 1360, 425);

    // Top Colonnade arches in background
    for (let x = 445; x < 1740; x += 56) {
      ctx.fillStyle = '#b9a98e';
      ctx.beginPath();
      ctx.moveTo(x, 405);
      ctx.lineTo(x, 355);
      ctx.arc(x + 18, 355, 18, Math.PI, 0);
      ctx.lineTo(x + 36, 405);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Sloped Cutaway Seating Tiers (Left & Right) + Vaulted Corridors Underneath
    const drawSeatingSlope = (isRight: boolean) => {
      ctx.save();
      // Sub-seating vaulted vomitoria tunnels
      ctx.fillStyle = '#b49e80';
      ctx.beginPath();
      if (!isRight) {
        ctx.moveTo(420, 355);
        ctx.lineTo(755, 665);
        ctx.lineTo(755, ARENA_Y);
        ctx.lineTo(420, ARENA_Y);
      } else {
        ctx.moveTo(1780, 355);
        ctx.lineTo(1445, 665);
        ctx.lineTo(1445, ARENA_Y);
        ctx.lineTo(1780, ARENA_Y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Vaulted stairways cutaway inside the wedge
      const arches = isRight
        ? [
            [1640, 620, 75, 110],
            [1530, 650, 65, 80],
            [1650, 495, 65, 85],
          ]
        : [
            [485, 620, 75, 110],
            [605, 650, 65, 80],
            [485, 495, 65, 85],
          ];
      for (const [ax, ay, aw, ah] of arches) {
        ctx.fillStyle = '#6c5a48';
        ctx.beginPath();
        ctx.moveTo(ax, ay + ah);
        ctx.lineTo(ax, ay + aw / 2);
        ctx.arc(ax + aw / 2, ay + aw / 2, aw / 2, Math.PI, 0);
        ctx.lineTo(ax + aw, ay + ah);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Stepped marble seating rows & tiny cheering spectators
      const rows = 9;
      for (let i = 0; i < rows; i++) {
        const t = i / rows;
        const rx = isRight ? 1765 - t * 320 : 435 + t * 320;
        const ry = 365 + t * 295;
        ctx.fillStyle = i > 6 ? '#f2eadb' : '#dfd2b8';
        ctx.fillRect(isRight ? rx - 34 : rx, ry, 34, 18);
        ctx.strokeRect(isRight ? rx - 34 : rx, ry, 34, 18);

        // Tiny spectator heads bouncing when cheering
        const cheerBounce = s.crowdCheer > 0 ? Math.abs(Math.sin(elapsed * 12 + i)) * 5 : Math.sin(elapsed * 2 + i) * 0.8;
        ctx.fillStyle = i % 3 === 0 ? '#a84737' : i % 3 === 1 ? '#4e6873' : '#d6b46b';
        ctx.beginPath();
        ctx.arc(isRight ? rx - 17 : rx + 17, ry - 4 - cheerBounce, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    drawSeatingSlope(false);
    drawSeatingSlope(true);

    // Back bowl seating tiers (horizontal bands across center)
    for (let row = 0; row < 6; row++) {
      const y = 415 + row * 40;
      ctx.fillStyle = row % 2 === 0 ? '#dfd2ba' : '#d5c6ab';
      ctx.fillRect(740, y, 720, 38);
      ctx.strokeStyle = INK_SOFT;
      ctx.strokeRect(740, y, 720, 38);
      // Tiny dots of crowd in background tiers
      for (let cx = 760; cx < 1450; cx += 22) {
        const bounce = s.crowdCheer > 0 ? Math.abs(Math.sin(elapsed * 10 + cx * 0.05)) * 4 : 0;
        ctx.fillStyle = (cx + row) % 3 === 0 ? '#9c4b3c' : (cx + row) % 3 === 1 ? '#e8dec8' : '#6b7e76';
        ctx.fillRect(cx, y + 12 - bounce, 7, 11);
      }
    }

    // === VELARIUM RETRACTABLE CANVAS AWNING ===
    const velReach = 120 + s.velariumOpen * 430;
    ctx.save();
    ctx.fillStyle = 'rgba(246, 236, 210, 0.88)';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    // Left canvas sail
    ctx.beginPath();
    ctx.moveTo(385, 222);
    ctx.quadraticCurveTo(385 + velReach * 0.5, 265 + s.velariumOpen * 12, 385 + velReach, 258);
    ctx.lineTo(385 + velReach, 286);
    ctx.quadraticCurveTo(385 + velReach * 0.5, 294, 385, 272);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Right canvas sail
    ctx.beginPath();
    ctx.moveTo(1815, 222);
    ctx.quadraticCurveTo(1815 - velReach * 0.5, 265 + s.velariumOpen * 12, 1815 - velReach, 258);
    ctx.lineTo(1815 - velReach, 286);
    ctx.quadraticCurveTo(1815 - velReach * 0.5, 294, 1815, 272);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Tension ropes
    ctx.strokeStyle = INK_SOFT;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(385 + velReach, 272);
    ctx.lineTo(1815 - velReach, 272);
    ctx.stroke();
    ctx.restore();

    // === ARENA SANDY FLOOR (HARENA) ===
    ctx.fillStyle = '#e6cea0';
    ctx.fillRect(745, ARENA_Y - 12, 710, 18);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.strokeRect(745, ARENA_Y - 12, 710, 18);

    // === UNDERGROUND HYPOGEUM (2-STORY CUTAWAY!) ===
    const hypX = 720;
    const hypW = 760;
    // Level 1 (Upper Hypogeum)
    drawCutawayChamber(ctx, hypX, ARENA_Y + 6, hypW, 130, '#856e57', '#5d4b3a');
    // Level 2 (Lower Hypogeum)
    drawCutawayChamber(ctx, hypX, ARENA_Y + 140, hypW, 145, '#725d49', '#4a3b2e');

    // Stone tufa corridor dividing piers
    for (let px = hypX + 120; px < hypX + hypW - 80; px += 155) {
      drawMasonryRect(ctx, px, ARENA_Y + 8, 28, 274, '#b8a384', 14, 20);
    }

    // === ANIMATED WOODEN CAGE LIFT & COUNTERWEIGHT PULLEY ===
    const liftX = 890;
    const liftY = 928 - s.liftProgress * 228;

    // Guide rails
    ctx.strokeStyle = '#4e3927';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(liftX, ARENA_Y - 4);
    ctx.lineTo(liftX, ARENA_Y + 280);
    ctx.moveTo(liftX + 70, ARENA_Y - 4);
    ctx.lineTo(liftX + 70, ARENA_Y + 280);
    ctx.stroke();

    // Hoist rope from capstan to pulley to lift
    ctx.strokeStyle = '#d4b884';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(1315, ARENA_Y + 188);
    ctx.lineTo(liftX + 35, ARENA_Y + 20);
    ctx.lineTo(liftX + 35, liftY);
    ctx.stroke();

    // Bronze pulley wheel
    drawGear(ctx, liftX + 35, ARENA_Y + 20, 11, 8, s.capstanAngle * 2, '#c29a53');

    // Wooden Lift Cage
    ctx.fillStyle = '#9c774d';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.fillRect(liftX + 4, liftY, 62, 54);
    ctx.strokeRect(liftX + 4, liftY, 62, 54);
    // Wooden cage bars
    for (let bx = liftX + 16; bx < liftX + 62; bx += 12) {
      ctx.beginPath();
      ctx.moveTo(bx, liftY);
      ctx.lineTo(bx, liftY + 54);
      ctx.stroke();
    }

    // Hinged Arena Trapdoor opening as lift arrives!
    const trapOpen = Math.max(0, (s.liftProgress - 0.55) / 0.45);
    ctx.save();
    ctx.translate(liftX, ARENA_Y - 12);
    ctx.rotate(-trapOpen * 1.45);
    ctx.fillStyle = '#b9935f';
    ctx.fillRect(0, 0, 70, 8);
    ctx.strokeRect(0, 0, 70, 8);
    ctx.restore();

    // === WOODEN CAPSTAN WINCH (Right side of Lower Hypogeum) ===
    const capX = 1315;
    const capY = ARENA_Y + 205;
    // Vertical timber drum
    ctx.fillStyle = '#8b6540';
    ctx.fillRect(capX - 16, capY - 45, 32, 115);
    ctx.strokeRect(capX - 16, capY - 45, 32, 115);
    // Rotating push bar
    const barSpan = Math.cos(s.capstanAngle) * 44;
    ctx.strokeStyle = '#5c3f25';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(capX - barSpan, capY + 20);
    ctx.lineTo(capX + barSpan, capY + 20);
    ctx.stroke();

    // === ANIMATED PEOPLE ===
    for (const p of s.people) {
      drawPerson(ctx, p, options.followedPersonId === p.id, options.hoveredPersonId === p.id);
    }

    // === WORLD LABELS & CALLOUTS ===
    if (options.showLabels) {
      drawWorldLabel(ctx, 'VELARIUM SUN AWNING', 1100, 195, 15);
      drawWorldLabel(ctx, 'TIERED CAVEA SEATING', 655, 422, 13);
      drawWorldLabel(ctx, 'ARENA FLOOR (HARENA)', 1100, 678, 14);
      drawWorldLabel(ctx, 'THE HYPOGEUM (UNDERGROUND STAGE)', 1100, 1068, 14);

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

export default colosseumScene;
