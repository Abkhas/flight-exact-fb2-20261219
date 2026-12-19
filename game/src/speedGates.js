// Speed gates: the band the lane wants at this point of the approach, and whether the
// boat is inside it. Gates tighten as the front closes.

export const GATES = {
  cruise: { lo: 88, hi: 116, name: 'CRUISE' },
  lane: { lo: 70, hi: 86, name: 'LANE' },
  approach: { lo: 68, hi: 80, name: 'APPROACH' },
  flare: { lo: 58, hi: 66, name: 'FLARE' },
  arch: { lo: 86, hi: 94, name: 'ARCH' }
};

export function gateFor(stage, altitude) {
  if (altitude < 45) return GATES.flare;
  if (stage === 'approach') return GATES.approach;
  if (stage === 'arch') return GATES.arch;
  if (altitude < 160) return GATES.lane;
  return GATES.cruise;
}

export function gateState(speed, gate) {
  const inside = speed >= gate.lo && speed <= gate.hi;
  const margin = Math.min(speed - gate.lo, gate.hi - speed);
  return { inside, margin, label: inside ? gate.name : speed < gate.lo ? 'SLOW' : 'FAST' };
}

export function gatePenalty(state, dt) {
  if (state.inside) return 0;
  return Math.min(6, Math.abs(state.margin)) * dt * 0.4;
}
