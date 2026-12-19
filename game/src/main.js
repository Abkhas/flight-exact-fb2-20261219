// LAST LANTERN AIRLIFT: the page's entry point. It owns the canvas, the frame clock and the four
// screens (title, flight, turnaround, debrief); the world steps in fixed slices and the
// HUD only reads what the world says.

import { VIEW, STEP, MAX_FRAME, PALETTE, FONT, FONT_MONO, SORTIES, KEYS } from './config.js';
import { createWorld, beginSortie, stepWorld, advanceStage, takeCard, nextFromTurnaround, callBingo, waveOff, EVENT_RING, EVENT_LIFT, EVENT_LAND } from './world.js';
import { createCamera, chaseTo, cockpitTo } from './chaseCamera.js';
import { drawScene, drawVignette } from './render.js';
import { drawTopBar, drawMissionStrip, drawGoals, drawSystems, drawRadioBox, drawLadderBadge, drawTitleScreen, drawTurnaroundScreen, drawDebriefScreen, drawPauseScreen } from './hud.js';
import { drawInstrumentStrip } from './instrumentPanel.js';
import { drawCockpitFrame, drawChecklist, drawCockpitGauges, drawLaneRing, drawGoAround, drawDowndraught } from './cockpitView.js';
import { goalsDone } from './missionGoals.js';
import { forkCards, patternFuel } from './sortieDecisions.js';
import { featsDone, featBars } from './featLedger.js';
import { turnaroundState } from './turnaroundEconomy.js';
import { radioLine, radioWho } from './radioScript.js';
import { createInput, attachInput, flightControls, pressed, endFrame } from './inputMap.js';
import { createSound, startSound, setSoundState, setMuted, radioClick, ringChime, liftChime, splashSound, warnHorn } from './soundEngine.js';
import { createSlots, saveSlot } from './saveSlots.js';
import { project } from './chaseCamera.js';
import { renderShot } from './shots.js';
import { gradeWords } from './landingGrader.js';
import { recorderSeedCode } from './touchdownRecorder.js';

const canvas = document.getElementById('view');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') ?? 9) || 9;

if (shotName) {
  // A screenshot: one staged frame of the game's own code, drawn when the fonts are ready.
  const draw = () => {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, VIEW.width, VIEW.height);
    renderShot(ctx, shotName, seed);
  };
  if (document.fonts?.ready) document.fonts.ready.then(draw);
  else draw();
  window.__lanternReady = true;
} else {
  start();
}

function start() {
  const state = {
    seed,
    screen: 'title',
    world: createWorld(seed),
    cam: createCamera(),
    input: createInput(),
    sound: createSound(),
    slots: createSlots(),
    paused: false,
    camera: 0,
    chart: false,
    flash: 0,
    note: '',
    noteTime: 0,
    pick: 0,
    last: 0,
    time: 0
  };
  beginSortie(state.world, 0);
  chaseTo(state.cam, state.world.flight, 1, 0);
  attachInput(state.input, window);
  // The page's own state, so a play-through can be read back without guessing.
  window.__lantern = state;

  const unlock = () => {
    startSound(state.sound);
    window.removeEventListener('keydown', unlock);
    window.removeEventListener('pointerdown', unlock);
  };
  window.addEventListener('keydown', unlock);
  window.addEventListener('pointerdown', unlock);

  let previous = performance.now();
  const frame = (now) => {
    const dt = Math.min(MAX_FRAME, (now - previous) / 1000);
    previous = now;
    update(state, dt);
    draw(state, dt);
    endFrame(state.input);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

function update(state, dt) {
  const input = state.input;
  state.time = (state.time ?? 0) + dt;
  if (state.noteTime > 0) state.noteTime -= dt;

  if (pressed(input, 'back')) {
    if (state.screen === 'flight' && state.paused) state.paused = false;
    else if (state.screen === 'flight' || state.screen === 'turnaround' || state.screen === 'debrief') state.screen = 'title';
    state.chart = false;
  }

  if (state.screen === 'title') {
    if (pressed(input, 'confirm')) {
      beginSortie(state.world, 0);
      state.screen = 'flight';
      state.paused = false;
    }
    return;
  }

  if (state.screen === 'flight') {
    if (pressed(input, 'pause')) state.paused = !state.paused;
    if (state.paused) return;

    if (pressed(input, 'one')) state.camera = 0;
    if (pressed(input, 'two')) state.camera = 1;
    if (pressed(input, 'chart')) state.chart = !state.chart;
    if (pressed(input, 'bingo')) {
      // BINGO: a certain loss of points, the sortie kept, the ramp ahead.
      const price = callBingo(state.world).decisions.at(-1)?.price ?? 0;
      state.note = `BINGO ${price} PTS - TURNING FOR THE RAMP`;
      state.noteTime = 3.4;
      state.screen = 'turnaround';
      state.pick = 0;
      return;
    }

    if (pressed(input, 'goAround')) {
      // GO AROUND: one pattern's fuel, four minutes of clock, the flare's points, and the
      // chance she comes down dry. She has to be on the flare for it to mean anything.
      const w = state.world;
      if (w.flight.alt > 130) {
        state.note = 'NOT ON THE FLARE - X IS FOR THE WAVE OFF';
        state.noteTime = 2.4;
        return;
      }
      const before = w.fuelPercent;
      const spent = patternFuel(w.front.wall);
      waveOff(w);
      if (w.ending === 'fuel') {
        state.note = `DRY - ${spent} KG GONE, THE BAY TOOK HER`;
        state.noteTime = 4;
        state.screen = 'debrief';
      } else {
        state.note = `WAVE OFF - ${spent} KG, ${before}% TO ${w.fuelPercent}%`;
        state.noteTime = 3.4;
        chaseTo(state.cam, w.flight, 1, 0);
      }
      return;
    }

    const controls = flightControls(input, state.world.flight);
    const w = state.world;
    const events = stepWorld(w, dt, controls);

    if (state.camera === 0) chaseTo(state.cam, w.flight, dt, w.stall.buffet);
    else cockpitTo(state.cam, w.flight);

    setSoundState(state.sound, { throttle: w.flight.throttle, health: w.engine.health, gust: w.gust });
    if (events & EVENT_RING) ringChime(state.sound, w.lastGrade === 'CLEAN');
    if (events & EVENT_LIFT) liftChime(state.sound);
    if (w.stall.horn && Math.random() < dt * 0.8) warnHorn(state.sound);

    if (events & EVENT_LAND) {
      splashSound(state.sound, 0.8);
      const landing = w.recorder.rows[w.recorder.rows.length - 1];
      advanceStage(w);
      // Stage two is over: the ramp. Otherwise she is up again for the second stage,
      // hands off the trim and the gear, so she does not dive straight back in.
      if (w.phase === 'turnaround') {
        state.screen = 'turnaround';
        state.pick = 0;
      } else {
        w.phase = 'flight';
        w.flight.alt = 90;
        w.flight.speed = 84;
        w.flight.verticalFpm = 260;
        w.flight.throttle = 0.62;
        w.flight.trim = 0;
        w.flight.flaps = 0;
        w.flight.gear = 0;
        w.flight.bank = 0;
        state.note = `TOUCHDOWN ${landing.grade} - stage 2`;
        state.noteTime = 3.2;
        chaseTo(state.cam, w.flight, 1, 0);
      }
    }

    if (w.phase === 'debrief') {
      state.screen = 'debrief';
      state.note = '';
    }
    if (w.phase === 'bingo') {
      state.screen = 'turnaround';
      state.pick = 0;
      state.note = '';
    }
    return;
  }

  if (state.screen === 'turnaround') {
    if (pressed(input, 'one')) state.pick = 0;
    if (pressed(input, 'two')) state.pick = 1;
    if (pressed(input, 'three')) state.pick = 2;
    if (pressed(input, 'confirm')) {
      const ids = ['refuel', 'repair', 'refit'];
      takeCard(state.world, ids[state.pick]);
      const nxt = nextFromTurnaround(state.world);
      state.screen = 'flight';
      state.world.phase = 'flight';
      chaseTo(state.cam, state.world.flight, 1, 0);
      state.note = `RAMP: ${nxt.sortie.name}`;
      state.noteTime = 3;
    }
    return;
  }

  if (state.screen === 'debrief') {
    if (pressed(input, 'throttleDown')) {
      saveSlot(state.slots, 0, { sortie: state.world.sortie.n, score: state.world.score.total, seed: state.seed });
      state.note = 'SAVED to slot 1';
      state.noteTime = 2;
    }
    if (pressed(input, 'confirm')) {
      const nxt = SORTIES[state.world.sortie.n];
      if (nxt) {
        beginSortie(state.world, state.world.sortie.n);
        state.screen = 'flight';
        state.world.phase = 'flight';
        chaseTo(state.cam, state.world.flight, 1, 0);
      } else {
        state.screen = 'title';
      }
    }
    if (pressed(input, 'trimUp')) {
      beginSortie(state.world, state.world.sortie.n - 1);
      state.screen = 'flight';
      state.world.phase = 'flight';
    }
  }
}

function landfall(world) {
  const left = Math.max(0, world.sortie.clock - (world.sortieTime ?? 0) / 60 - (world.clockDebt ?? 0));
  const m = Math.floor(left);
  const s = Math.floor((left - m) * 60);
  return { minutes: left, text: `${m}:${String(s).padStart(2, '0')}` };
}

function hudFrom(world) {
  const s = world.sortie;
  const goals = goalsDone(world.goals);
  const lf = landfall(world);
  return {
    speed: world.flight.speed,
    alt: world.flight.alt,
    heading: world.flight.heading,
    score: world.score.total,
    landfall: lf.minutes,
    landfallText: lf.text,
    sortie: s.n,
    sortieTotal: 9,
    sortieName: s.name,
    phase: world.front.phase,
    frontName: world.front.name,
    gust: Math.round(world.gust),
    wall: world.front.wallNm,
    laneDone: world.lane.next,
    laneTotal: world.lane.total,
    ladder: world.ladder.label,
    ladderMult: [1, 2, 4, 8][world.ladder.grade],
    ladderGrade: world.ladder.grade,
    bingo: world.bingo,
    goals: world.goals,
    goalsText: `${goals.done}/${goals.total}`,
    airframe: world.airframe,
    float: world.float,
    engine: world.engine.health,
    fuelPercent: world.fuelPercent,
    fuelKg: Math.round(world.fuel),
    rescued: world.cast.aboard,
    rescuedTotal: 9,
    refits: world.refits,
    refitMax: 18,
    radio: radioLine(world.radio),
    who: radioWho(radioLine(world.radio)) || 'HANH'
  };
}

function draw(state, dt) {
  const w = state.world;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const hud = hudFrom(w);
  const dusk = Math.min(1, (w.sortie.n - 1) / 8);

  if (state.screen === 'title') {
    drawScene(ctx, w, state.cam, { time: state.time, dusk, sun: 0.4 - dusk * 0.3, rain: 0.1, boat: false });
    drawVignette(ctx);
    drawTitleScreen(ctx, { seed: state.seed, board: `${w.board.current}/${w.board.rows.length}`, best: `BEST ${state.slots.best}` });
    return;
  }

  if (state.screen === 'turnaround') {
    drawTurnaroundScene(ctx, state, dusk);
    const t = turnaroundState(w);
    drawTurnaroundScreen(ctx, {
      ...hud,
      minutes: t.minutes,
      board: `${w.sortie.n}/9`,
      next: SORTIES[w.sortie.n]?.name ?? 'EVERYONE HOME',
      cards: t.cards.map((card, i) => ({
        title: card.title,
        sub: ['Tanks to 95 percent', 'Airframe and floats', `Job ${w.refits + 1} of 18`][i],
        from: card.from,
        to: card.to,
        unit: ['FUEL', 'AIRFRAME', 'CLOCK'][i],
        price: card.price,
        minutes: card.minutes,
        crew: [{ name: 'Mei', line: 'Both props off, both props back.' }, { name: 'Chu Tu', line: 'Patches on by the time the kettle boils.' }, { name: 'Duy', line: 'She leaks a little. She always leaks a little.' }][i]
      })),
      pick: state.pick
    });
    return;
  }

  if (state.screen === 'debrief') {
    drawScene(ctx, w, state.cam, { time: state.time, dusk: 0.9, sun: 0.15, boat: true, boatScale: 1.15, rain: 0.1 });
    drawVignette(ctx);
    const rows = w.recorder.rows.slice(-8);
    const last = rows[rows.length - 1] ?? { grade: 'NONE', sink: 0, speed: 0 };
    const feats = featBars(w.feats);
    const done = featsDone(w.feats);
    drawDebriefScreen(ctx, {
      headline: w.ending ? 'THE BAY TOOK HER' : 'EVERYONE HOME',
      subline: `SORTIE ${w.sortie.n}/9 · ${w.sortie.name} · ${w.ending ? 'RUN ENDED' : 'TOUCHDOWN LOGGED'}`,
      score: w.score.total,
      grade: last.grade,
      sink: last.sink,
      touchSpeed: last.speed,
      code: recorderSeedCode(w.sortie.n, state.seed),
      rings: w.lane.next,
      clean: w.ladder.best * 3,
      fuel: w.fuelPercent,
      damage: w.airframe,
      feats,
      featsText: `${done.done}/${done.total}`,
      radio: radioLine(w.radio) || 'Hanh: Copy, Last Lantern.',
      who: 'HANH',
      buttons: [{ key: 'R', label: 'FLY AGAIN' }, { key: 'ENTER', label: 'NEXT SORTIE' }, { key: 'S', label: 'SAVE' }, { key: 'ESC', label: 'TITLE' }],
      seed: state.seed,
      board: w.board.rows.map((r) => ({ n: r.n, name: r.name, grade: r.grade, current: r.n === w.sortie.n })),
      graph: rows.map((row, i) => ({ x: i / Math.max(1, rows.length - 1), y: 1 - Math.min(1, row.sink / 320), grade: row.grade, last: i === rows.length - 1 }))
    });
    return;
  }

  // Flight, chase or cockpit.
  if (state.camera === 0) {
    drawScene(ctx, w, state.cam, { time: state.time, dusk, sun: 0.5 - dusk * 0.34, rain: 0.15 + dusk * 0.3, wave: true });
    drawVignette(ctx);
    drawTopBar(ctx, hud);
    drawMissionStrip(ctx, hud);
    drawGoals(ctx, 18, 96, 252, hud);
    drawSystems(ctx, 754, 96, 252, hud);
    drawLadderBadge(ctx, 754, 280, hud);
    drawRadioBox(ctx, 18, 470, 330, hud.radio, hud.who);
    drawInstrumentStrip(ctx, {
      ...hud,
      throttle: w.flight.throttle,
      stall: w.stall.horn,
      gear: w.flight.gear > 0.5,
      flaps: w.flight.flaps,
      fuelLow: w.fuelPercent < 15,
      wallNear: w.front.wall > 0.85,
      fork: forkLive(w),
      ladderLabel: `${world_ladder(w)}`,
      rings: w.lane.next,
      clean: w.ladder.streak,
      keys: KEYS,
      hint: w.stage === 0 ? 'STAGE 1' : 'STAGE 2'
    });
  } else {
    drawScene(ctx, w, state.cam, { time: state.time, dusk, sun: 0.5 - dusk * 0.34, boat: false, rain: 0.3 + dusk * 0.4 });
    const ring = w.lane.rings[w.lane.next];
    if (ring) {
      const p = project({ x: ring.x, y: ring.alt, z: ring.z }, state.cam);
      if (p && p.depth < 900) drawLaneRing(ctx, p.x, p.y, Math.max(18, ring.radius * p.scale * 0.5), ring.index, 'next');
    }
    drawCockpitFrame(ctx, {}, state.time);
    drawCockpitGauges(ctx, {
      speed: w.flight.speed,
      alt: w.flight.alt,
      heading: w.flight.heading,
      throttle: w.flight.throttle,
      fuelPercent: w.fuelPercent,
      ladderLabel: `${w.ladder.label} x${[1, 2, 4, 8][w.ladder.grade]}`
    });
    drawChecklist(ctx, 24, 236, [
      { text: `LIFT ${w.sortie.crew.toUpperCase()}`, done: w.cast.aboard > 0 },
      { text: `FLAPS ${Math.round(w.flight.flaps * 100)}`, done: w.flight.flaps > 0.4 },
      { text: 'GEAR DOWN', done: w.flight.gear > 0.5 },
      { text: `SPEED ${Math.round(w.flight.speed)} KT`, done: w.flight.speed > 60 && w.flight.speed < 86 }
    ]);
    if (w.flight.verticalFpm < -180) drawDowndraught(ctx, 858, 300, Math.round(w.flight.verticalFpm));
    drawTopBar(ctx, hud);
    drawMissionStrip(ctx, hud);
    drawRadioBox(ctx, 700, 96, 306, hud.radio, hud.who);
  }

  if (state.chart) drawChart(ctx, w);

  if (state.paused) drawPauseScreen(ctx);

  if (state.noteTime > 0 && state.note) {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(6,14,22,0.85)';
    ctx.fillRect(312, 470, 400, 34);
    ctx.fillStyle = PALETTE.amber;
    ctx.font = `bold 13px ${FONT}`;
    ctx.fillText(state.note, 512, 492);
    ctx.restore();
  }
}

// The two priced decisions, when one of them is open: low fuel or a hard downdraught.
function forkLive(w) {
  const sink = -w.flight.verticalFpm;
  if (w.fuelPercent <= 18 || sink > 200) {
    return forkCards({
      fuelKg: Math.round(w.fuel),
      fuelPercent: w.fuelPercent,
      score: w.score.total,
      sinkFpm: sink,
      ladderMult: [1, 2, 4, 8][w.ladder.grade],
      wall: w.front.wall
    });
  }
  return null;
}

function world_ladder(w) {
  return `${w.ladder.label} x${[1, 2, 4, 8][w.ladder.grade]}`;
}

function drawChart(ctx, w) {
  const x = 18;
  const y = 300;
  const wd = 252;
  const ht = 160;
  ctx.save();
  ctx.fillStyle = 'rgba(6,16,26,0.92)';
  ctx.fillRect(x, y, wd, ht);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.strokeRect(x + 0.5, y + 0.5, wd - 1, ht - 1);
  ctx.fillStyle = PALETTE.amber;
  ctx.font = `bold 10px ${FONT}`;
  ctx.fillText('CHART', x + 10, y + 18);
  const cx = x + wd / 2;
  const cy = y + ht / 2 + 8;
  const scale = 0.42;
  for (const pier of w.bay.piers) {
    if (pier.sortie > w.sortie.n) continue;
    ctx.fillStyle = pier.lit ? PALETTE.amber : PALETTE.muted;
    ctx.fillRect(cx + pier.x * scale - 1, cy - pier.z * scale - 1, 3, 3);
  }
  for (const ring of w.lane.rings) {
    ctx.strokeStyle = ring.threaded ? 'rgba(125,194,122,0.7)' : 'rgba(242,163,60,0.8)';
    ctx.beginPath();
    ctx.arc(cx + ring.x * scale, cy - ring.z * scale, 2, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.cream;
  ctx.beginPath();
  ctx.arc(cx + w.flight.x * scale, cy - w.flight.z * scale, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `9px ${FONT_MONO}`;
  ctx.fillText(`WALL ${w.front.wallNm.toFixed(1)} NM`, x + 10, y + ht - 10);
  ctx.restore();
}

function drawTurnaroundScene(ctx, state, dusk) {
  const w = state.world;
  drawScene(ctx, w, state.cam, { time: state.time, dusk: 0.55, sun: 0.28, boatScale: 1.4, rain: 0.2 });
  drawVignette(ctx);
}
