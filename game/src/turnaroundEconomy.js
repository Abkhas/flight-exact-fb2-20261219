// Turnaround economy: 52 minutes on the ramp, three cards, each priced in score.
// Refuel brings fuel back to 95 percent for 9; repair lifts airframe and float for 11;
// a refit takes 8 percent off the clock for 5 and counts toward 18.

import { TANK_KG } from './fuelPlanner.js';
import { PRICES } from './config.js';

export function turnaroundState(state) {
  return {
    minutes: state.turnaroundMinutes,
    fuel: state.fuelPercent,
    airframe: Math.round(state.airframe),
    float: Math.round(state.float),
    refits: state.refits,
    refitMax: 18,
    cards: [
      { id: 'refuel', title: 'REFUEL', from: state.fuelPercent, to: 95, price: -PRICES.refuel, minutes: -9, key: '1' },
      { id: 'repair', title: 'REPAIR', from: Math.round(state.airframe), to: 87, price: -PRICES.repair, minutes: -11, key: '2' },
      { id: 'refit', title: 'REFIT', from: `-${Math.round((1 - 0.92) * 100)}%`, to: 'clock', price: -PRICES.refit, minutes: -5, key: '3' }
    ]
  };
}

export function applyCard(state, id) {
  if (id === 'refuel') {
    state.fuel = TANK_KG * 0.95;
    state.fuelPercent = 95;
    state.score.total = Math.max(0, state.score.total - PRICES.refuel);
    state.turnaroundMinutes -= 9;
  } else if (id === 'repair') {
    state.airframe = 87;
    state.float = Math.max(state.float, 62);
    state.score.total = Math.max(0, state.score.total - PRICES.repair);
    state.turnaroundMinutes -= 11;
  } else if (id === 'refit') {
    state.refits += 1;
    state.clockScale = 0.92;
    state.score.total = Math.max(0, state.score.total - PRICES.refit);
    state.turnaroundMinutes -= 5;
  }
  return state;
}

export function minutesLeft(state) {
  return Math.max(0, state.turnaroundMinutes);
}
