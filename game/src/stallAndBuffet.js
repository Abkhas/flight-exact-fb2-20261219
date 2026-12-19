// Stall and buffet: the shaker, the horn and the wing drop that follows a slow,
// banked turn. Warnings are called once each, never every frame.

export function createStall() {
  return { horn: false, shaker: 0, wingDrop: 0, warned: 0 };
}

export function stepStall(s, flight, dt) {
  const slow = flight.speed < 58;
  s.horn = slow;
  s.shaker = slow ? Math.min(1, s.shaker + dt * 3) : Math.max(0, s.shaker - dt * 2);
  if (slow && Math.abs(flight.bank) > 24 && s.wingDrop < 1) s.wingDrop = Math.min(1, s.wingDrop + dt * 0.8);
  if (!slow) s.wingDrop = Math.max(0, s.wingDrop - dt * 0.5);
  return s;
}

export function buffetFrame(flight, stall, time) {
  const amp = stall.shaker * 3 + flight.buffet * 2;
  return {
    dx: Math.sin(time * 37) * amp,
    dy: Math.cos(time * 29) * amp * 0.7,
    drop: stall.wingDrop * 6
  };
}

export function stallCall(s) {
  if (s.wingDrop > 0.6) return 'WING DROP';
  if (s.horn) return 'STALL HORN';
  return '';
}
