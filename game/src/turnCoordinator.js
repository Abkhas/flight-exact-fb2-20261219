// Turn coordination: the ball, the bank and the heading error against the lane's
// centreline. A clean turn keeps the needle inside a third of the way.

export function createCoordinator() {
  return { slip: 0, coordination: 1, turnRate: 0, headingError: 0 };
}

export function stepCoordinator(c, flight, laneHeading, dt) {
  const targetBank = (flight.heading - laneHeading + 540) % 360 - 180;
  c.headingError = targetBank;
  c.turnRate = (flight.bank / 32) * 3.4;
  const wanted = Math.max(-1, Math.min(1, -targetBank / 25));
  c.slip = clamp(c.slip + (flight.bank / 32 - wanted) * dt * 2.4, -1, 1);
  c.coordination = clamp(c.coordination + (Math.abs(c.slip) > 0.35 ? -dt * 0.5 : dt * 0.2), 0, 1);
  return c;
}

export function turnCall(c) {
  if (Math.abs(c.slip) > 0.6) return 'SLIP';
  if (Math.abs(c.headingError) < 3) return 'CENTERED';
  return c.headingError > 0 ? 'LEFT' : 'RIGHT';
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}
