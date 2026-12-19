// The four screenshots, each a frame of this game's own code: a staged world, the same
// drawScene the flight uses, then the HUD the pilot reads. shots.json names the queries.

import { VIEW, PALETTE, FONT, FONT_MONO, SORTIES, FEATS } from './config.js';
import { REFITS } from './refitCatalog.js';
import { drawScene, drawBoat, drawVignette } from './render.js';
import { project } from './chaseCamera.js';
import { drawSky } from './render.js';
import { drawKarst } from './karstWorld.js';
import { drawSea } from './seaRenderer.js';
import { drawRain } from './rainAndSpray.js';
import { stageShot } from './shotDirector.js';
import { drawTopBar, drawForkPlaque, drawCountsStrip, drawTurnaroundScreen, drawDebriefScreen } from './hud.js';
import { drawCockpitFrame, drawChecklist, drawLaneRing, drawGoAround, drawDowndraught, drawCockpitGauges } from './cockpitView.js';

export const SHOT_NAMES = ['cover', 'cockpit', 'turnaround', 'debrief'];

// The sheet's counts, taken from the tables the game actually flies.
const COUNTS = [
  [SORTIES.length, 'SORTIES'],
  [SORTIES.length * 2, 'STAGES'],
  [3, 'FRONTS'],
  [REFITS.length, 'REFITS'],
  [FEATS.length, 'FEATS']
];

export function renderShot(ctx, name, seed = 9) {
  const stage = stageShot(name, seed);
  if (name === 'cockpit') return drawCockpitShot(ctx, stage);
  if (name === 'turnaround') return drawTurnaroundShot(ctx, stage);
  if (name === 'debrief') return drawDebriefShot(ctx, stage);
  return drawCoverShot(ctx, stage);
}

function drawCoverShot(ctx, stage) {
  // Full frame: sky, wall, karst, sea, lit piers, junks and the boat, edge to edge.
  const { world, cam, hud } = stage;
  drawScene(ctx, world, cam, {
    time: stage.time,
    dusk: 1,
    sun: 0.12,
    boatAt: stage.boat,
    boatScale: stage.boat.scale,
    rain: 0.35,
    wave: true
  });
  drawVignette(ctx, 0.36);

  // Small HUD: the top plate only.
  drawTopBar(ctx, hud);

  // The fork, priced, in the world and low in the frame.
  drawForkPlaque(ctx, { options: stage.fork, pick: 0 }, 396);

  // The counts, once, along the foot.
  drawCountsStrip(ctx, COUNTS);
}

function drawCockpitShot(ctx, stage) {
  const { world, cam, hud } = stage;
  drawScene(ctx, world, cam, { time: stage.time, dusk: 0.55, sun: 0.22, boat: false, rings: false, rain: 0.55, wave: true });

  // The ring ahead, and the lane number it carries.
  const ring = world.lane.rings[world.lane.next];
  const p = project({ x: ring.x, y: ring.alt, z: ring.z }, cam);
  if (p) drawLaneRing(ctx, p.x, p.y, Math.max(30, 26 * p.scale * 0.5), stage.ring, 'next');

  // Cockpit frame, glass rain, wipers, sill and gauges.
  drawCockpitFrame(ctx, {}, stage.time);
  drawCockpitGauges(ctx, {
    speed: hud.speed,
    alt: hud.alt,
    heading: hud.heading,
    throttle: 0.41,
    fuelPercent: hud.fuelPercent,
    ladderLabel: 'GROOVE x4'
  });

  drawChecklist(ctx, 24, 190, [
    { text: 'STRETCHER ABOARD', done: true },
    { text: 'FLAPS 20', done: true },
    { text: 'GEAR DOWN', done: true },
    { text: 'SPEED 74 KT', done: false },
    { text: 'DOWNDRAUGHT -276', done: false }
  ], { size: 15 });
  drawGoAround(ctx, 24, 372, stage.goAroundFpm, stage.goAround);
  drawDowndraught(ctx, 858, 300, stage.sinkFpm);

  drawTopBar(ctx, hud);
  drawMissionStrip(ctx, hud);
  drawRadioBox(ctx, 700, 96, 306, hud.radio, hud.who);

  // The glass glare over the panel edge.
  ctx.save();
  const g = ctx.createLinearGradient(0, 430, 0, 520);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(1, 'rgba(255,255,255,0.06)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 430, 1024, 90);
  ctx.restore();
}

function drawTurnaroundShot(ctx, stage) {
  const { world, cam, hud } = stage;
  const t = stage.time;
  drawSky(ctx, cam, 0.3, 0.5, t, world.seed);
  drawKarst(ctx, cam, 0.3, t, world.seed, {});
  drawSea(ctx, cam, world.sea, 0.3, t, world.seed);
  drawRain(ctx, 0.2, t, 14, world.seed);

  // The ramp pontoon, wet planks and a work lamp.
  const px = 40;
  const py = 560;
  ctx.save();
  ctx.fillStyle = '#2b231a';
  ctx.beginPath();
  ctx.moveTo(px - 30, py);
  ctx.lineTo(px + 760, py - 34);
  ctx.lineTo(px + 940, py + 46);
  ctx.lineTo(px + 30, py + 78);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(201,163,92,0.35)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 30; i += 1) {
    const x0 = px + i * 32;
    ctx.beginPath();
    ctx.moveTo(x0, py + 2 - i * 1.1);
    ctx.lineTo(x0 + 10, py + 74 - i * 1.1);
    ctx.stroke();
  }
  ctx.restore();

  // The boat on the planks, floats on blocks, big in the frame.
  drawBoat(ctx, 512, 486, 1.4, 2, { time: t, prop: 0, beacon: false, shadow: true });
  ctx.fillStyle = '#151310';
  ctx.fillRect(430, 582, 62, 14);
  ctx.fillRect(560, 578, 62, 14);

  // Three mechanics: one under the port float, one at the engine, one with a lamp.
  const crew = [
    { x: 330, y: 616, color: '#c8402f' },
    { x: 660, y: 604, color: '#3fa7a0' },
    { x: 742, y: 618, color: '#f2a33c' }
  ];
  crew.forEach((c, i) => {
    ctx.fillStyle = '#16242c';
    ctx.fillRect(c.x - 7, c.y - 46, 14, 46);
    ctx.beginPath();
    ctx.arc(c.x, c.y - 54, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c.color;
    ctx.fillRect(c.x - 8, c.y - 48, 16, 16);
    // The arm at work.
    ctx.strokeStyle = '#16242c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(c.x + 5, c.y - 44);
    ctx.lineTo(c.x + 24 + i * 2, c.y - 26);
    ctx.stroke();
  });

  // The work lamp on its stand.
  ctx.strokeStyle = '#3b3a2c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(900, 610);
  ctx.lineTo(900, 430);
  ctx.lineTo(936, 420);
  ctx.stroke();
  const lamp = ctx.createRadialGradient(940, 420, 0, 940, 420, 190);
  lamp.addColorStop(0, 'rgba(255,226,160,0.85)');
  lamp.addColorStop(1, 'rgba(255,226,160,0)');
  ctx.fillStyle = lamp;
  ctx.fillRect(750, 230, 274, 380);

  // Crates.
  ctx.fillStyle = '#5a4327';
  ctx.fillRect(200, 588, 54, 34);
  ctx.fillRect(210, 556, 44, 32);
  ctx.strokeStyle = '#2b2015';
  ctx.strokeRect(200.5, 588.5, 53, 33);

  // A painter's tarp under the wing.
  ctx.fillStyle = 'rgba(246,232,200,0.12)';
  ctx.beginPath();
  ctx.moveTo(540, 600);
  ctx.lineTo(800, 580);
  ctx.lineTo(836, 622);
  ctx.lineTo(566, 630);
  ctx.closePath();
  ctx.fill();

  drawTurnaroundScreen(ctx, hud);
  drawCountsStrip(ctx, COUNTS);
  drawVignette(ctx);
}

function drawDebriefShot(ctx, stage) {
  const { world, cam, hud } = stage;
  drawScene(ctx, world, cam, {
    time: stage.time,
    dusk: 0.9,
    sun: 0.16,
    boat: false,
    rain: 0.15,
    wave: true
  });
  drawVignette(ctx);
  drawDebriefScreen(ctx, hud);
  drawCountsStrip(ctx, COUNTS);
}

export function shotQuery(name, seed = 9) {
  return `?shot=${name}&seed=${seed}`;
}

export { VIEW, PALETTE, FONT, FONT_MONO };
