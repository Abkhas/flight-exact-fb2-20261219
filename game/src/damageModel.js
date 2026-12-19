// Damage: hull, engine and airframe take hits from overspeed, hard touchdowns, gusts,
// karst and the wall. A hull at zero is the end of the run.

export function createDamage() {
  return { airframe: 100, last: '', hits: [] };
}

export function applyDamage(d, kind, amount) {
  d.airframe = Math.max(0, d.airframe - amount);
  d.last = kind;
  d.hits.push({ kind, amount: Math.round(amount) });
  return d;
}

export function overspeedDamage(speed, dt) {
  if (speed <= 140) return 0;
  return (speed - 140) * dt * 0.5;
}

export function wallDamage(gust, dt) {
  return gust > 28 ? (gust - 28) * dt * 0.08 : 0;
}

export function karstDamage(clearance) {
  return clearance < 12 ? (12 - clearance) * 3.5 : 0;
}

export function damageBars(d) {
  return [
    { name: 'HULL', value: Math.round(d.airframe) },
    { name: 'ENGINE', value: Math.round(d.engine ?? 74) },
    { name: 'FLOAT', value: Math.round(d.float ?? 38) }
  ];
}
