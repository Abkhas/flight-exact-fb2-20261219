// The two decisions every sortie prices: BINGO (turn back now) and GO AROUND (wave off
// the flare). Both prices are worked out from the state the HUD already shows: the fuel
// on the gauge, the score on the top bar, the ladder step and the wall. BINGO is a certain
// loss of points and keeps the sortie. GO AROUND burns a pattern's fuel off the gauge, takes
// four minutes off the landfall clock and can leave her DRY: a lost run. A greaser after a
// wave-off pays the bonus back and more.

import { burn, TANK_KG } from './fuelPlanner.js';

export const PATTERN_SECONDS = 240;
export const PATTERN_THROTTLE = 0.55;
export const PATTERN_MINUTES = 4;
export const DRY_RESERVE_KG = 30;
export const TURN_BACK_PTS = 2400;
export const GREASER_PTS = 2400;
export const FLARE_BASE_PTS = 600;
export const FLARE_PER_STEP = 150;

// What one pattern costs, in the tank's own kilograms: the same burn the flight uses.
export function patternFuel(wall = 1) {
  return Math.round(TANK_KG - burn(TANK_KG, PATTERN_THROTTLE, wall, PATTERN_SECONDS));
}

// What the flare being waved off would have paid, at the ladder step she is on.
export function flarePoints(ladderMult = 1) {
  return FLARE_BASE_PTS + Math.round(ladderMult * FLARE_PER_STEP);
}

export function bingoCard(state) {
  const price = -TURN_BACK_PTS;
  const after = Math.max(0, Math.round(state.score ?? 0) + price);
  return {
    title: 'BINGO',
    price,
    key: 'B',
    loss: `SCORE ${Math.round(state.score ?? 0)} → ${after}`,
    verdict: `${Math.round(state.fuelKg ?? 0)} KG KEPT`,
    fuelAfter: Math.round(state.fuelKg ?? 0),
    scoreAfter: after,
    fatal: false
  };
}

export function goAroundCard(state) {
  const spent = patternFuel(state.wall ?? 1);
  const fuelAfter = Math.round(state.fuelKg ?? 0) - spent;
  const dry = fuelAfter <= DRY_RESERVE_KG;
  return {
    title: 'GO AROUND',
    price: -flarePoints(state.ladderMult ?? 1),
    key: 'X',
    loss: `FUEL ${Math.round(state.fuelKg ?? 0)} → ${fuelAfter} KG`,
    verdict: dry ? 'DRY = LOSE' : `${fuelAfter - DRY_RESERVE_KG} KG OVER DRY`,
    fuelAfter,
    spent,
    scoreAfter: Math.max(0, Math.round(state.score ?? 0) - flarePoints(state.ladderMult ?? 1)),
    fatal: dry
  };
}

export function decisionLog(state) {
  return state.decisions ?? [];
}

// The fork as the plaque shows it: the two priced cards, numbered, each with what it costs
// in points and what it costs in the boat.
export function forkCards(state) {
  const b = bingoCard(state);
  const g = goAroundCard(state);
  return [
    { n: 1, ...b },
    { n: 2, ...g }
  ];
}

export function takeDecision(state, name, price) {
  state.decisions.push({ name, price });
  state.score = Math.max(0, state.score + price);
  return state;
}
