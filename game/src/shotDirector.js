// The shot director: it builds a real world, flies it into the pose a screenshot needs and
// hands back the state the HUD reads. The screenshots are this code's own frames, never a
// painted picture: the same drawScene the game runs, staged.

import { SORTIES, TANK_KG } from './config.js';
import { createWorld, beginSortie } from './world.js';
import { createCamera } from './chaseCamera.js';
import { rad } from './flightModel.js';
import { createLane } from './ringThreading.js';
import { createRecorder, record, recorderSeedCode } from './touchdownRecorder.js';
import { createFeats, earn } from './featLedger.js';
import { frontState } from './stormFronts.js';
import { seaStateFor } from './seaState.js';
import { CREW } from './mechanicCrew.js';
import { forkCards, goAroundCard, patternFuel } from './sortieDecisions.js';

// A point in the boat's own frame: d metres ahead along the heading, l metres to the right.
function inFrame(f, d, l) {
  const s = Math.sin(rad(f.heading));
  const c = Math.cos(rad(f.heading));
  return { x: f.x + s * d + c * l, z: f.z + c * d - s * l };
}

// The inverse of project(), for sea level: which (d, l) puts a pier on this pixel. The
// sides of the frame are placed by eye, not guessed, so nothing lands under the plaque.
function atScreen(f, cam, sx, sy) {
  const camY = cam.y;
  const horizon = cam.pitch * 6 - 0.46 * 640;
  const d = Math.abs(camY) / ((sy + horizon) / 973);
  const l = ((sx - 512) * d) / 973;
  return { ...inFrame(f, d, l), d, l };
}

// Move the bay's piers, junks and light around the boat, so a shot has the village in
// frame wherever the flight is.
function stageBay(world, opts = {}) {
  const f = world.flight;
  const bay = world.bay;
  const pd = opts.pierBase ?? 1600;
  const jd = opts.junkBase ?? 700;
  bay.piers.forEach((pier, i) => {
    const p = inFrame(f, pd + i * (opts.pierStep ?? 210), -170 + ((i * 67) % 5) * 88);
    pier.x = p.x;
    pier.z = p.z;
    pier.lit = pier.sortie <= world.sortie.n;
  });
  bay.junks.forEach((junk, i) => {
    const p = inFrame(f, jd + i * (opts.junkStep ?? 230), 120 - ((i * 83) % 4) * 110);
    junk.x = p.x;
    junk.z = p.z;
    junk.lantern = true;
    junk.sail = i % 2 === 0;
  });
  const light = inFrame(f, opts.lightD ?? 1150, opts.lighthouseX ?? 240);
  bay.lighthouse.x = light.x;
  bay.lighthouse.z = light.z;
  const vill = inFrame(f, opts.villageD ?? 1500, opts.villageX ?? -260);
  bay.village.x = vill.x;
  bay.village.z = vill.z;
  return bay;
}

function stageLane(world, total, ahead) {
  const f = world.flight;
  const lane = createLane(total, world.seed + 5);
  lane.rings.forEach((ring, i) => {
    const n = i + 1;
    if (n <= total - ahead) {
      const p = inFrame(f, -140 - (total - ahead - n) * 130, (n % 3 - 1) * 34);
      ring.x = p.x;
      ring.z = p.z;
      ring.threaded = true;
      ring.grade = 'CLEAN';
    } else {
      const d = 300 + (n - (total - ahead + 1)) * 320;
      const p = inFrame(f, d, n === total - ahead + 1 ? 34 : (n % 3 - 1) * 40);
      ring.x = p.x;
      ring.z = p.z;
      ring.threaded = false;
      ring.alt = n === total - ahead + 1 ? 112 : 96 + ((i * 37) % 44);
      ring.radius = n === total - ahead + 1 ? 68 : 34;
    }
  });
  lane.next = total - ahead;
  world.lane = lane;
  return lane;
}

export function stageCover(seed) {
  const world = createWorld(seed);
  beginSortie(world, 8);
  const f = world.flight;
  f.x = 0;
  f.z = 1100;
  f.alt = 96;
  f.speed = 93;
  f.heading = 277;
  f.bank = 15;
  f.throttle = 0.3;
  f.verticalFpm = -140;
  f.flaps = 0.5;
  f.gear = 1;

  world.sortie = SORTIES[8];
  world.front = frontState(9, 32);
  world.front.wall = 1;
  world.front.name = 'WALL';
  world.sea = seaStateFor(32, 9);
  world.gust = 32;
  stageBay(world, { lighthouseX: 300, lightD: 620, pierBase: 430, pierStep: 96, junkBase: 250, junkStep: 110, villageD: 900, villageX: -300 });

  // The camera the frame is built for: 62 m behind her, 20 ft above, nine degrees down.
  const cam = createCamera();
  cam.x = f.x - Math.sin(rad(f.heading)) * 62;
  cam.z = f.z - Math.cos(rad(f.heading)) * 62;
  cam.y = f.alt + 20;
  cam.yaw = f.heading;
  cam.pitch = -12;
  cam.roll = 0;

  // The sides: a lit pier at each bottom corner, with people on it, a sampan alongside
  // and its lamp on the water; two lantern junks just inside them; the village and the
  // light along the top corners.
  const SIDE = [
    [92, 598],
    [944, 590],
    [188, 632],
    [842, 636],
    [34, 626],
    [1000, 624],
    [282, 636],
    [742, 636],
    [430, 638]
  ];
  world.bay.piers.forEach((pier, i) => {
    const p = atScreen(f, cam, ...SIDE[i % SIDE.length]);
    pier.x = p.x;
    pier.z = p.z;
    pier.lit = true;
  });
  const JUNK = [
    [150, 548],
    [886, 540],
    [52, 470],
    [974, 462],
    [250, 634],
    [784, 636],
    [520, 638]
  ];
  world.bay.junks.forEach((junk, i) => {
    const p = atScreen(f, cam, ...JUNK[i % JUNK.length]);
    junk.x = p.x;
    junk.z = p.z;
    junk.lantern = true;
    junk.sail = i % 2 === 0;
  });
  stageLane(world, 12, 2);
  const nextRing = world.lane.rings[world.lane.next];
  const rp = inFrame(f, 520, 175);
  nextRing.x = rp.x;
  nextRing.z = rp.z;
  nextRing.alt = 198;
  nextRing.radius = 92;
  world.bay.piers[8].lit = true;

  return {
    world,
    cam,
    boat: { x: 512, y: 206, scale: 1.9 },
    fork: forkCards({ fuelKg: 118, fuelPercent: 32, score: 211450, sinkFpm: 276, ladderMult: 8, wall: 1 }),
    time: 6.4,
    hud: {
      speed: 93,
      alt: 311,
      heading: 277,
      score: 211450,
      landfall: 4.783,
      landfallText: '4:47',
      sortie: 9,
      sortieTotal: 9,
      sortieName: 'LAST LIGHT',
      phase: 3,
      frontName: 'WALL',
      gust: 32,
      wall: 2.8,
      laneDone: 11,
      laneTotal: 12,
      ladder: 'ON RAILS',
      ladderMult: 8,
      ladderGrade: 3,
      bingo: true,
      goals: SORTIES[8].goals.map((text, i) => ({ text, done: [true, true, false, true, false, false][i] })),
      goalsText: '3/6',
      airframe: 89,
      float: 38,
      engine: 74,
      fuelPercent: 32,
      fuelKg: 118,
      rescued: 9,
      rescuedTotal: 9,
      refits: 3,
      refitMax: 18,
      radio: 'Hanh: Last light, Last Lantern. Everyone home.',
      who: 'HANH',
      seed
    }
  };
}

export function stageCockpit(seed) {
  const world = createWorld(seed);
  beginSortie(world, 3);
  const f = world.flight;
  f.x = 0;
  f.z = 900;
  f.alt = 141;
  f.speed = 74;
  f.heading = 242;
  f.bank = 4;
  f.throttle = 0.41;
  f.verticalFpm = -276;
  f.flaps = 0.5;
  f.gear = 1;

  world.front = frontState(1, 17);
  world.front.name = 'OUTER BAND';
  world.front.wall = 0.5 + 17 / 64;
  world.sea = seaStateFor(17, 4);
  world.gust = 17;
  stageBay(world, { lighthouseX: -230, lightD: 700, pierBase: 760, pierStep: 140, junkBase: 620, junkStep: 130, villageD: 820 });
  const lane = stageLane(world, 30, 1);
  const first = lane.rings[lane.next];
  const p = inFrame(f, 190, 0);
  first.x = p.x;
  first.z = p.z;
  first.alt = 148;

  const cam = createCamera();
  cam.x = f.x;
  cam.y = f.alt + 3;
  cam.z = f.z + 4;
  cam.yaw = f.heading;
  cam.pitch = -4;
  cam.roll = f.bank * 0.2;

  return {
    world,
    cam,
    time: 11.2,
    hud: {
      speed: 74,
      alt: 141,
      heading: 242,
      score: 68050,
      landfall: 57.283,
      landfallText: '57:17',
      sortie: 4,
      sortieTotal: 9,
      sortieName: 'MEDEVAC AT CUA VAN',
      phase: 1,
      frontName: 'OUTER BAND',
      gust: 17,
      wall: 3.4,
      laneDone: 23,
      laneTotal: 30,
      ladder: 'GROOVE',
      ladderMult: 4,
      ladderGrade: 2,
      bingo: false,
      goals: SORTIES[3].goals.map((text, i) => ({ text, done: i < 2 })),
      goalsText: '2/3',
      airframe: 92,
      float: 71,
      engine: 83,
      fuelPercent: 48,
      fuelKg: 176,
      rescued: 3,
      rescuedTotal: 9,
      refits: 1,
      refitMax: 18,
      radio: 'Hanh: Downdraught on the lane, Last Lantern. Wave off if it bites.',
      who: 'HANH',
      seed
    },
    ring: 24,
    sinkFpm: -276,
    goAroundFpm: 955,
    goAround: goAroundCard({ fuelKg: 176, ladderMult: 4, wall: 0.5 + 17 / 64 })
  };
}

export function stageTurnaround(seed) {
  const world = createWorld(seed);
  beginSortie(world, 3);
  world.phase = 'turnaround';
  world.fuel = TANK_KG * 0.25;
  world.fuelPercent = 25;
  world.airframe = 42;
  world.float = 58;
  world.refits = 2;
  world.turnaroundMinutes = 52;
  world.score.total = 128400;
  stageBay(world, { lighthouseX: 250, lightD: 380, pierBase: 300, pierStep: 90, junkBase: 180, junkStep: 90 });
  world.bay.piers.forEach((p) => { p.lit = p.sortie <= 3; });

  const cam = createCamera();
  cam.yaw = 250;
  cam.pitch = -2;

  return {
    world,
    cam,
    time: 9,
    hud: {
      minutes: 52,
      board: '4/9',
      next: 'LOST JUNK',
      airframe: 87,
      float: 58,
      engine: 81,
      fuelPercent: 25,
      fuelKg: 222,
      refits: 2,
      refitMax: 18,
      rescued: 3,
      pick: 1,
      cards: [
        { title: 'REFUEL', sub: 'Tanks to 95 percent', from: '25%', to: '95%', unit: 'FUEL · 222 KG TANK', price: '-9', minutes: -9, crew: CREW[1] },
        { title: 'REPAIR', sub: 'Airframe and floats', from: '42', to: '87', unit: 'AIRFRAME', price: '-11', minutes: -11, crew: CREW[0] },
        { title: 'REFIT', sub: 'Job 3 of 18: engine plugs', from: '-8%', to: 'CLOCK', unit: 'TURNAROUND', price: '-5', minutes: -5, crew: CREW[2] }
      ],
      seed
    }
  };
}

export function stageDebrief(seed) {
  const world = createWorld(seed);
  beginSortie(world, 8);
  world.phase = 'debrief';
  world.recorder = createRecorder();
  const sinks = [312, 268, 244, 221, 198, 214, 188, 176];
  sinks.forEach((sink, i) => {
    record(world.recorder, { name: sink < 180 ? 'GREASER' : sink < 260 ? 'CLEAN' : 'FIRM', sinkFpm: sink, speed: 52, offset: 3, crab: 2 }, 300 + i * 47, i + 2);
  });
  const feats = createFeats();
  ['First lift', 'ON RAILS', 'GREASER', 'Nine aboard', 'Everyone home', 'Bingo called', 'Wall crossed'].forEach((n) => earn(feats, n));
  world.feats = feats;
  world.cast.cast.forEach((p) => { p.rescued = true; });
  world.cast.aboard = 9;

  const f = world.flight;
  f.x = 0;
  f.z = 0;
  f.alt = 0;
  f.heading = 277;
  f.speed = 0;
  f.bank = 0;
  const cam = createCamera();
  cam.x = -Math.sin(rad(277)) * 90;
  cam.z = -Math.cos(rad(277)) * 90;
  cam.y = 26;
  cam.yaw = 277;
  cam.pitch = -5;

  return {
    world,
    cam,
    time: 14,
    hud: {
      headline: 'EVERYONE HOME',
      subline: 'SORTIE 9/9 · LAST LIGHT · TYPHOON No. 9 BEATEN',
      score: 211450,
      grade: 'GREASER',
      sink: 176,
      touchSpeed: 52,
      code: 'S250304',
      rings: 70,
      clean: 35,
      fuel: 11,
      damage: 55,
      feats,
      featsText: '7/20',
      radio: 'Hanh: Nine aboard, Last Lantern. The bay is yours.',
      who: 'HANH',
      buttons: [
        { key: 'R', label: 'FLY AGAIN' },
        { key: 'ENTER', label: 'NEXT SORTIE' },
        { key: 'S', label: 'SAVE' },
        { key: 'ESC', label: 'TITLE' }
      ],
      seed,
      board: SORTIES.map((s, i) => ({
        n: s.n,
        name: s.name,
        grade: i < 8 ? 'CLEAN' : 'GREASER',
        current: i === 8
      })),
      graph: world.recorder.rows.slice(-8).map((row, i, all) => ({
        x: i / Math.max(1, all.length - 1),
        y: 1 - row.sink / 320,
        grade: row.grade,
        last: i === all.length - 1
      }))
    }
  };
}

export function stageShot(name, seed = 9) {
  if (name === 'cockpit') return stageCockpit(seed);
  if (name === 'turnaround') return stageTurnaround(seed);
  if (name === 'debrief') return stageDebrief(seed);
  return stageCover(seed);
}
