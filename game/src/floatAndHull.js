// Floats and hull: water contact is a scored event, not a crash, unless the sink rate or
// the bank is past what the floats will take.

export function createHull() {
  return { float: 100, hull: 100, wet: false, bounce: 0 };
}

export function waterContact(h, sinkFpm, bank, speed) {
  h.wet = true;
  const hard = sinkFpm > 220;
  const fast = speed > 92;
  const banked = Math.abs(bank) > 12;
  if (hard || banked) {
    h.bounce = Math.min(3, h.bounce + 1);
    h.float = Math.max(0, h.float - (sinkFpm - 220) * 0.18 - Math.abs(bank) * 0.8);
    return { grade: 'BROKEN', damage: true };
  }
  if (fast) {
    h.float = Math.max(0, h.float - 3);
    return { grade: 'FAST', damage: true };
  }
  return { grade: 'OK', damage: false };
}

export function floatGrade(value) {
  if (value > 85) return 'SOUND';
  if (value > 60) return 'PATCHED';
  if (value > 30) return 'WEEPING';
  return 'TAKING WATER';
}

export function hullState(h) {
  return { float: Math.round(h.float), grade: floatGrade(h.float), wet: h.wet };
}
