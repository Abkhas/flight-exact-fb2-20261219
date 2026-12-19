// The world: one object that holds every system, stepped in fixed 1/60 s slices. The
// flight, the bay, the front, the score and the board all move here; renderers read it.

import { SORTIES, STEP, TANK_KG, FEATS } from './config.js';
import { createFlight, stepFlight as stepFlightCore, wrap360, clamp } from './flightModel.js';
import { createDiscipline, stepDiscipline } from './throttleDiscipline.js';
import { createCoordinator, stepCoordinator } from './turnCoordinator.js';
import { createStall, stepStall } from './stallAndBuffet.js';
import { gateFor, gateState } from './speedGates.js';
import { createLane, threadRing } from './ringThreading.js';
import { createLadder, stepLadder } from './disciplineLadder.js';
import { burn, fuelPercent } from './fuelPlanner.js';
import { createDamage, applyDamage, overspeedDamage, wallDamage } from './damageModel.js';
import { createHull } from './floatAndHull.js';
import { createEngine, stepEngine } from './engineHealth.js';
import { frontState, frontFor } from './stormFronts.js';
import { createGusts, stepGusts, gustAt } from './gustCells.js';
import { createColumns, columnAt } from './downdraughtColumns.js';
import { seaStateFor } from './seaState.js';
import { createGoals, tick } from './missionGoals.js';
import { createBoard, gradeBoard, nextSortie } from './sortieBoard.js';
import { turnaroundState, applyCard } from './turnaroundEconomy.js';
import { createFeats, earn } from './featLedger.js';
import { createScore, pay, ringPay, liftPay } from './scoreLedger.js';
import { createRadio, say, stepRadio } from './radioScript.js';
import { createRecorder, record } from './touchdownRecorder.js';
import { gradeLanding } from './landingGrader.js';
import { createCast, createBay, stepBay, rescuePerson, waveCrew, duskForSortie } from './rescueCast.js';
import { createRandom } from './seededRandom.js';
import { patternFuel, flarePoints, DRY_RESERVE_KG, PATTERN_MINUTES, GREASER_PTS, TURN_BACK_PTS } from './sortieDecisions.js';

export const EVENT_RING = 1;
export const EVENT_LIFT = 2;
export const EVENT_LAND = 4;
export const EVENT_LOST = 8;
export const EVENT_BINGO = 16;
export const EVENT_GOAROUND = 32;

export function createWorld(seed) {
  const world = {
    seed,
    time: 0,
    sortieTime: 0,
    sortieIndex: 0,
    sortie: SORTIES[0],
    stage: 0,
    phase: 'flight',
    flight: createFlight(seed),
    discipline: createDiscipline(),
    coordinator: createCoordinator(),
    stall: createStall(),
    lane: createLane(SORTIES[0].lane, seed),
    ladder: createLadder(),
    fuel: TANK_KG * 0.92,
    fuelPercent: 92,
    airframe: 100,
    float: 100,
    refits: 0,
    turnaroundMinutes: 52,
    clockScale: 1,
    score: createScore(),
    feats: createFeats(),
    radio: createRadio(),
    goals: createGoals(SORTIES[0]),
    board: createBoard(SORTIES),
    recorder: createRecorder(),
    hull: createHull(),
    engine: createEngine(),
    damage: createDamage(),
    gusts: createGusts(seed + 3, 14),
    columns: createColumns(seed + 7),
    bay: createBay(seed + 11),
    cast: createCast(seed + 13),
    front: frontState(1, SORTIES[0].gust),
    sea: seaStateFor(SORTIES[0].gust, 1),
    gust: SORTIES[0].gust,
    bingo: false,
    clockDebt: 0,
    wavedOff: false,
    goArounds: 0,
    decisions: [],
    rescue: 0,
    events: 0,
    lastGrade: null,
    ending: null
  };
  world.airframe = 100;
  world.float = 100;
  world.score.total = 0;
  return world;
}

export function beginSortie(world, index) {
  const s = SORTIES[clamp(index, 0, 8)];
  world.sortieIndex = s.n - 1;
  world.sortie = s;
  world.stage = 0;
  world.phase = 'flight';
  // The landfall clock is this sortie's clock, not the session's.
  world.sortieTime = 0;
  world.flight = createFlight(world.seed + s.n);
  world.flight.alt = 240;
  world.flight.speed = 96;
  world.flight.heading = 277;
  world.lane = createLane(s.lane, world.seed + s.n * 17);
  world.ladder = createLadder();
  world.goals = createGoals(s);
  world.gust = s.gust;
  world.front = frontState(s.n, s.gust);
  world.sea = seaStateFor(s.gust, s.n);
  world.hull = createHull();
  world.engine = createEngine();
  world.stall = createStall();
  world.damage = createDamage();
  world.board.current = s.n;
  world.ending = null;
  world.clockDebt = 0;
  world.wavedOff = false;
  world.goArounds = 0;
  world.bingo = false;
  world.radio = createRadio();
  say(world.radio, 'start');
  waveCrew(world.cast, s.n);
  return world;
}

export function stepWorld(world, dt, input) {
  world.time += dt;
  world.sortieTime += dt;
  world.events = 0;
  stepGusts(world.gusts, dt);
  stepBay(world.bay, dt, world.time);
  stepRadio(world.radio, dt);
  if (world.phase === 'flight') stepFlight(world, dt, input);
  return world.events;
}

function stepFlight(world, dt, input) {
  const f = world.flight;
  const gust = gustAt(world.gusts, f.x, f.z) + world.gust * 0.25;
  const air = { gust, wall: world.front.wall };

  stepFlightCore(f, dt, input, air);
  stepDiscipline(world.discipline, f.throttle, dt, world.engine.health / 100);
  stepEngine(world.engine, f.throttle, dt, world.front.wall);
  stepStall(world.stall, f, dt);
  stepCoordinator(world.coordinator, f, 277, dt);

  world.fuel = burn(world.fuel, f.throttle, world.front.wall, dt);
  world.fuelPercent = fuelPercent(world.fuel);

  const col = columnAt(world.columns, f.x, f.z);
  if (col && f.alt < 120) {
    f.verticalFpm += col.sinkFpm * 0.35 * dt;
  }

  const gate = gateState(f.speed, gateFor(world.stage === 1 ? 'approach' : 'cruise', f.alt));
  world.gate = gate;

  // Overspeed and wall damage.
  const over = overspeedDamage(f.speed, dt);
  if (over > 0) applyDamage(world.damage, 'OVERSPEED', over);
  const wall = wallDamage(gust, dt);
  if (wall > 0) applyDamage(world.damage, 'WALL', wall);
  world.airframe = Math.round(world.damage.airframe);
  world.float = Math.round(world.hull.float);
  world.engine.health = Math.round(world.engine.health);

  // Rings.
  const threaded = threadRing(world.lane, f, f.z);
  if (threaded) {
    world.events |= EVENT_RING;
    world.lastGrade = threaded.grade;
    stepLadder(world.ladder, threaded.grade);
    const paid = threaded.grade === 'MISS' ? 0 : ringPay(world.ladder, threaded.grade === 'CLEAN');
    if (paid) pay(world.score, `RING ${threaded.ring.index} ${threaded.grade}`, paid);
    if (world.lane.next === world.lane.total) {
      tick(world.goals, 1);
      if (world.ladder.grade === 3) earn(world.feats, 'ON RAILS');
      if (world.sortie.n === 9) tick(world.goals, 1);
    }
  }

  // The pier: fly low and slow over the lit pier to lift the crew.
  const pier = world.bay.piers.find((p) => p.sortie === world.sortie.n);
  if (pier && !world.cast.cast.find((c) => c.name === pier.crew)?.rescued) {
    if (Math.abs(f.x - pier.x) < 30 && f.z > pier.z - 40 && f.z < pier.z + 40 && f.alt < 70 && f.speed < 80) {
      rescuePerson(world.cast, pier.crew);
      world.rescue = world.cast.aboard;
      pay(world.score, `LIFT ${pier.crew}`, liftPay(pier.crew, world.sortie.n));
      earn(world.feats, 'First lift');
      tick(world.goals, 0);
      world.events |= EVENT_LIFT;
      say(world.radio, 'lift');
      if (world.rescue >= 9) earn(world.feats, 'Nine aboard');
    }
  }

  // Water contact and the landing grade.
  if (f.alt <= 0.5 && f.verticalFpm < 0) {
    const landing = gradeLanding(Math.abs(f.verticalFpm), f.speed, f.x - 0, 0);
    world.recorder = record(world.recorder, { ...landing, sinkFpm: Math.round(Math.abs(f.verticalFpm)) }, world.time, world.sortie.n);
    world.events |= EVENT_LAND;
    world.phase = 'debrief';
    if (landing.name === 'GREASER') {
      earn(world.feats, 'GREASER');
      // A greaser after a wave-off is the bonus the go-around was flown for.
      if (world.wavedOff) pay(world.score, 'GREASER BONUS', GREASER_PTS);
    } else if (!world.wavedOff) {
      earn(world.feats, 'No go-around');
    }
  }

  if (world.fuelPercent <= 0) {
    world.phase = 'debrief';
    world.ending = 'fuel';
  }
  if (world.airframe <= 0) {
    world.phase = 'debrief';
    world.ending = 'hull';
  }
}

export function advanceStage(world) {
  if (world.stage === 0) {
    world.stage = 1;
    world.lane = createLane(world.sortie.lane, world.seed + world.sortie.n * 31);
    world.ladder = createLadder();
    return world;
  }
  world.phase = 'turnaround';
  world.turnaroundMinutes = 52;
  world.board = gradeBoard(world.board, world.sortie.n, 'CLEAN');
  return world;
}

// BINGO: turn for the ramp now. The un-flown flare is worth this many points, and the
// sortie is kept: she lands at the ramp, no dry tank, no lost run.
export function callBingo(world) {
  world.score.total = Math.max(0, world.score.total - TURN_BACK_PTS);
  world.decisions.push({ name: 'BINGO', price: -TURN_BACK_PTS });
  world.bingo = true;
  earn(world.feats, 'Dry tank refused');
  world.board = gradeBoard(world.board, world.sortie.n, 'BINGO');
  world.phase = 'bingo';
  say(world.radio, 'bingo');
  return world;
}

// GO AROUND: wave off the flare. One pattern's fuel goes out of the tank, four minutes off
// the landfall clock, the flare's points are forfeit, and she climbs back onto the lane.
// If the tank cannot hold a pattern plus the reserve, she comes down DRY and the run is lost.
export function waveOff(world) {
  const f = world.flight;
  const spent = patternFuel(world.front.wall);
  const fuelAfter = world.fuel - spent;
  world.score.total = Math.max(0, world.score.total - flarePoints([1, 2, 4, 8][world.ladder.grade]));
  world.decisions.push({ name: 'GO AROUND', price: -flarePoints([1, 2, 4, 8][world.ladder.grade]) });
  if (fuelAfter <= DRY_RESERVE_KG) {
    world.fuel = 0;
    world.fuelPercent = 0;
    world.phase = 'debrief';
    world.ending = 'fuel';
    world.events |= EVENT_LOST;
    say(world.radio, 'dry');
    return world;
  }
  world.fuel = fuelAfter;
  world.fuelPercent = fuelPercent(fuelAfter);
  world.clockDebt += PATTERN_MINUTES;
  world.wavedOff = true;
  world.goArounds += 1;
  f.alt = 260;
  f.speed = 96;
  f.verticalFpm = 380;
  f.bank = 0;
  f.gear = 0;
  f.flaps = 0;
  f.trim = 0;
  say(world.radio, 'goaround');
  return world;
}

export function takeCard(world, id) {
  applyCard(world, id);
  world.turnaroundMinutes = Math.max(0, world.turnaroundMinutes);
  return world;
}

export function nextFromTurnaround(world) {
  const nxt = nextSortie(world.board);
  if (nxt && nxt.n > world.sortie.n) beginSortie(world, nxt.n - 1);
  else world.phase = 'debrief';
  return world;
}

export function dusk(world) {
  return duskForSortie(world.sortie.n);
}

export function worldDials(world) {
  return {
    speed: Math.round(world.flight.speed),
    alt: Math.round(world.flight.alt),
    heading: Math.round(wrap360(world.flight.heading)),
    throttle: world.flight.throttle,
    fuelPercent: world.fuelPercent,
    stall: world.stall.horn,
    gear: world.flight.gear > 0.5,
    flaps: world.flight.flaps > 0.5,
    fuelLow: world.fuelPercent < 15,
    wallNear: world.front.wall > 0.85
  };
}

export function stageName(world) {
  return world.stage === 0 ? world.sortie.stageA : world.sortie.stageB;
}
