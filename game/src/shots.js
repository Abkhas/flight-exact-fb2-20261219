// The four screenshots, each a frame of this game's own code: a staged world, the same
// drawScene the flight uses, then the HUD the pilot reads. shots.json names the queries.

import { VIEW, PALETTE, FONT, FONT_MONO } from './config.js';
import { drawScene, drawBoat, drawVignette } from './render.js';
import { project } from './chaseCamera.js';
import { drawSky } from './render.js';
import { drawKarst } from './karstWorld.js';
import { drawSea } from './seaRenderer.js';
import { drawRain } from './rainAndSpray.js';
import { stageShot } from './shotDirector.js';
import { drawTopBar, drawMissionStrip, drawGoals, drawSystems, drawRadioBox, drawLadderBadge, drawTurnaroundScreen, drawDebriefScreen } from './hud.js';
import { drawInstrumentStrip } from './instrumentPanel.js';
import { drawCockpitFrame, drawChecklist, drawLaneRing, drawGoAround, drawDowndraught, drawCockpitGauges } from './cockpitView.js';

export const SHOT_NAMES = ['cover', 'cockpit', 'turnaround', 'debrief'];

export function renderShot(ctx, name, seed = 9) {
  const stage = stageShot(name, seed);
  if (name === 'cockpit') return drawCockpitShot(ctx, stage);
  if (name === 'turnaround') return drawTurnaroundShot(ctx, stage);
  if (name === 'debrief') return drawDebriefShot(ctx, stage);
  return drawCoverShot(ctx, stage);
}

function drawCoverShot(ctx, stage) {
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
  drawVignette(ctx);

  drawTopBar(ctx, hud);
  drawMissionStrip(ctx, hud);
  drawGoals(ctx, 18, 96, 252, hud);
  drawSystems(ctx, 754, 96, 252, hud);
  drawLadderBadge(ctx, 754, 280, hud);
  drawRadioBox(ctx, 18, 470, 330, hud.radio, hud.who);

  // The instrument strip with its dials, throttle and annunciators.
  drawInstrumentStrip(ctx, {
    speed: hud.speed,
    alt: hud.alt,
    heading: hud.heading,
    throttle: 0.3,
    stall: false,
    gear: true,
    flaps: 0.5,
    fuelLow: true,
    wallNear: true,
    sortie: 9,
    ladderLabel: 'ON RAILS',
    rings: 11,
    clean: 11,
    radio: hud.radio,
    keys: [['W/S', 'THROTTLE'], ['A/D', 'TURN'], ['R/F', 'TRIM'], ['SPACE', 'FLAPS'], ['1/2', 'CAMERA'], ['B', 'BINGO'], ['C', 'CHART']],
    hint: 'FINAL · RUNWAY 27'
  });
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

  drawChecklist(ctx, 24, 236, [
    { text: 'STRETCHER ABOARD', done: true },
    { text: 'FLAPS 20', done: true },
    { text: 'GEAR DOWN', done: true },
    { text: 'SPEED 74 KT', done: false },
    { text: 'DOWNDRAUGHT -276', done: false }
  ]);
  drawGoAround(ctx, 24, 360, stage.goAroundFpm, '-260');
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
  const px = 90;
  const py = 548;
  ctx.save();
  ctx.fillStyle = '#2b231a';
  ctx.beginPath();
  ctx.moveTo(px - 30, py);
  ctx.lineTo(px + 620, py - 26);
  ctx.lineTo(px + 720, py + 40);
  ctx.lineTo(px + 30, py + 58);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(201,163,92,0.35)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 22; i += 1) {
    const x0 = px + i * 30;
    ctx.beginPath();
    ctx.moveTo(x0, py + 2 - i * 1.1);
    ctx.lineTo(x0 + 8, py + 56 - i * 1.1);
    ctx.stroke();
  }
  ctx.restore();

  // The boat on the planks, floats on blocks.
  drawBoat(ctx, 470, 466, 1.0, 2, { time: t, prop: 0, beacon: false, shadow: true });
  ctx.fillStyle = '#151310';
  ctx.fillRect(400, 508, 50, 12);
  ctx.fillRect(520, 504, 50, 12);

  // Three mechanics: one under the port float, one at the engine, one with a lamp.
  const crew = [
    { x: 330, y: 552, color: '#c8402f' },
    { x: 610, y: 540, color: '#3fa7a0' },
    { x: 700, y: 552, color: '#f2a33c' }
  ];
  crew.forEach((c, i) => {
    ctx.fillStyle = '#16242c';
    ctx.fillRect(c.x - 5, c.y - 34, 10, 34);
    ctx.beginPath();
    ctx.arc(c.x, c.y - 40, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = c.color;
    ctx.fillRect(c.x - 6, c.y - 36, 12, 12);
    // The arm at work.
    ctx.strokeStyle = '#16242c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(c.x + 4, c.y - 32);
    ctx.lineTo(c.x + 18 + i * 2, c.y - 18);
    ctx.stroke();
  });

  // The work lamp on its stand.
  ctx.strokeStyle = '#3b3a2c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(800, 560);
  ctx.lineTo(800, 430);
  ctx.lineTo(830, 422);
  ctx.stroke();
  const lamp = ctx.createRadialGradient(834, 422, 0, 834, 422, 170);
  lamp.addColorStop(0, 'rgba(255,226,160,0.85)');
  lamp.addColorStop(1, 'rgba(255,226,160,0)');
  ctx.fillStyle = lamp;
  ctx.fillRect(664, 252, 340, 340);

  // Crates.
  ctx.fillStyle = '#5a4327';
  ctx.fillRect(250, 522, 44, 30);
  ctx.fillRect(258, 496, 36, 26);
  ctx.strokeStyle = '#2b2015';
  ctx.strokeRect(250.5, 522.5, 43, 29);

  // A painter's tarp under the wing.
  ctx.fillStyle = 'rgba(246,232,200,0.12)';
  ctx.beginPath();
  ctx.moveTo(500, 540);
  ctx.lineTo(700, 520);
  ctx.lineTo(730, 570);
  ctx.lineTo(520, 590);
  ctx.closePath();
  ctx.fill();

  drawTurnaroundScreen(ctx, hud);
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
}

export function shotQuery(name, seed = 9) {
  return `?shot=${name}&seed=${seed}`;
}

export { VIEW, PALETTE, FONT, FONT_MONO };
