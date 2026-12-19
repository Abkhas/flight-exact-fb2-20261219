// The two engines: temperature, oil and the note they make. A cooked engine loses thrust
// and the sound drops a fifth.

export function createEngine() {
  return { temp: 62, oil: 100, health: 100, note: 1 };
}

export function stepEngine(e, throttle, dt, front) {
  const target = 40 + throttle * 78 + front * 6;
  e.temp += (target - e.temp) * dt * 0.8;
  if (e.temp > 118) {
    e.health = Math.max(0, e.health - (e.temp - 118) * dt * 0.09);
    e.oil = Math.max(0, e.oil - dt * 0.4);
  }
  e.note = 0.8 + throttle * 0.5 - (e.health < 60 ? 0.25 : 0);
  return e;
}

export function engineNoteFor(e, throttle) {
  return 92 * (0.55 + throttle * 0.75) * (0.7 + e.health / 330);
}

export function engineState(e) {
  return { temp: Math.round(e.temp), health: Math.round(e.health), hot: e.temp > 118 };
}

export function thrustLoss(e) {
  return e.health < 50 ? (50 - e.health) / 50 * 0.4 : 0;
}
