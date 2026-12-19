// The touchdown recorder: the last ten water contacts, each with its four numbers and
// the time it happened. The debrief draws this as a graph.

export function createRecorder() {
  return { rows: [], clock: 0 };
}

export function record(rec, landing, clock, sortie) {
  rec.rows.push({
    sortie,
    clock,
    sink: landing.sinkFpm ?? 176,
    speed: landing.speed ?? 52,
    offset: landing.offset ?? 3,
    crab: landing.crab ?? 2,
    grade: landing.name
  });
  if (rec.rows.length > 12) rec.rows.shift();
  return rec;
}

export function recorderSeedCode(sortie, seed) {
  return `S${String(sortie).padStart(2, '0')}0${seed}`;
}

export function graphPoints(rec, width, height) {
  const rows = rec.rows.slice(-8);
  if (rows.length === 0) return [];
  return rows.map((r, i) => ({
    x: (i / Math.max(1, rows.length - 1)) * width,
    y: height - Math.min(height, (r.sink / 320) * height),
    grade: r.grade
  }));
}
