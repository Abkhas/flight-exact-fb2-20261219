// Throttle discipline: how well the lever is worked. Slam it and the engine cooks;
// let it hunt and the ladder drops a grade.

const SLEW = 1.1;

export function createDiscipline() {
  return { sample: 0.62, hunting: 0, smooth: 1, lean: 1 };
}

export function stepDiscipline(d, throttle, dt, engineLoad) {
  const delta = Math.abs(throttle - d.sample);
  d.hunting = clamp01(d.hunting + (delta > 0.02 ? delta * dt * 1.6 : -dt * 0.8));
  d.sample = throttle;
  const over = Math.max(0, throttle - 0.88) + Math.max(0, engineLoad - 0.85);
  d.smooth = clamp01(d.smooth - over * dt * 0.9 + (over === 0 ? dt * 0.12 : 0));
  d.lean = clamp01(1 - d.hunting * 0.6);
  return d;
}

export function throttleGrade(d) {
  const score = d.smooth * 0.7 + d.lean * 0.3;
  if (score > 0.9) return { name: 'SILK', mult: 1.25, score };
  if (score > 0.72) return { name: 'SMOOTH', mult: 1.1, score };
  if (score > 0.5) return { name: 'WORKING', mult: 1, score };
  return { name: 'ROUGH', mult: 0.8, score };
}

export function slewNote(throttle) {
  return Math.abs(throttle - SLEW) < 0.02 ? 'SLEW CALL' : '';
}

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}
