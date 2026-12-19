// Fuel: burn against throttle and the wall, endurance in minutes, and the tank the ramp
// fills. 366 kg is a full boat; 44 kg is a last-light approach.

import { TANK_KG } from './config.js';

export { TANK_KG };

export function burn(fuel, throttle, wall, dt) {
  const rate = 0.9 + throttle * 2.4 + wall * 0.6;
  return Math.max(0, fuel - rate * dt * 0.12);
}

export function fuelPercent(fuel) {
  return Math.round((fuel / TANK_KG) * 100);
}

export function enduranceMinutes(fuel, throttle) {
  return Math.round(fuel / (1.6 + throttle * 3.2));
}

export function fuelWeight(fuel) {
  return Math.round(fuel);
}

export function refuel(fuel) {
  return TANK_KG;
}
