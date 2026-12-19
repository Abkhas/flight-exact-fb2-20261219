// The airframe: speed, altitude, heading and bank from throttle, trim and the bay's air.
// One step is 1/60 s; everything the HUD shows is read back off this state.

export const LIMITS = {
  stallSpeed: 55,
  maxSpeed: 148,
  climbFpm: 720,
  sinkFpm: 900,
  bankMax: 32,
  turnRate: 3.4,
  accel: 11,
  drag: 0.9
};

export function createFlight(seed) {
  return {
    seed,
    x: 0,
    z: 0,
    alt: 240,
    speed: 92,
    heading: 277,
    bank: 0,
    pitch: 0,
    throttle: 0.62,
    trim: 0,
    flaps: 0,
    gear: 0,
    verticalFpm: 0,
    stall: 0,
    buffet: 0,
    gLoad: 1
  };
}

/** A step of flight: input is {throttle, turn, trim, flaps, gear} in -1..1 or 0..1. */
export function stepFlight(f, dt, input, air) {
  const gust = air ? air.gust : 0;
  const wall = air ? air.wall : 0;

  f.throttle = clamp(f.throttle + input.throttle * dt * 0.55, 0, 1);
  if (input.flaps !== undefined) f.flaps = clamp(input.flaps, 0, 1);
  if (input.gear !== undefined) f.gear = input.gear ? 1 : 0;

  const commanded = 44 + f.throttle * 96;
  const target = commanded + wall * 6 - f.flaps * 8;
  const rate = target > f.speed ? LIMITS.accel : LIMITS.drag * 3.4;
  f.speed += clamp(target - f.speed, -rate * dt, rate * dt) * (1 - f.stall * 0.5);
  f.speed = clamp(f.speed, 0, LIMITS.maxSpeed + 12);

  f.bank = approach(f.bank, input.turn * LIMITS.bankMax, 40 * dt);
  const turn = (f.bank / LIMITS.bankMax) * LIMITS.turnRate * dt;
  f.heading = wrap360(f.heading + turn);

  const lift = clamp((f.speed - LIMITS.stallSpeed) / 30, -1, 1);
  const climb = (f.throttle - 0.55) * LIMITS.climbFpm + input.trim * 260 + f.flaps * 180;
  f.verticalFpm = approach(f.verticalFpm, climb * (0.4 + lift * 0.6) - gust * 6, 420 * dt);
  f.alt = Math.max(0, f.alt + (f.verticalFpm / 60) * dt);

  f.stall = f.speed < LIMITS.stallSpeed ? clamp((LIMITS.stallSpeed - f.speed) / 18, 0, 1) : 0;
  f.buffet = f.stall * 0.7 + Math.abs(f.bank) / LIMITS.bankMax * 0.18 + gust * 0.012;
  f.pitch = clamp(f.verticalFpm / LIMITS.climbFpm, -1, 1) * 8;
  f.gLoad = 1 + Math.abs(turn) * 0.55;
  f.x += Math.sin(rad(f.heading)) * f.speed * dt * 0.2;
  f.z += Math.cos(rad(f.heading)) * f.speed * dt * 0.2;
  return f;
}

export function groundEffect(f, height) {
  return height < 40 ? clamp((40 - height) / 40, 0, 1) : 0;
}

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function approach(v, target, maxDelta) {
  if (v < target) return Math.min(target, v + maxDelta);
  if (v > target) return Math.max(target, v - maxDelta);
  return target;
}

export function wrap360(h) {
  let out = h % 360;
  if (out < 0) out += 360;
  return out;
}

export function rad(d) {
  return (d * Math.PI) / 180;
}

export function deg(r) {
  return (r * 180) / Math.PI;
}
