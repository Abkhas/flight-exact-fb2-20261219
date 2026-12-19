// Gust cells: lumps of moving air on the bay, each with a strength and a drift. The
// chase camera and the buffeting both read them, so a gust is something you see coming.

import { createRandom } from './seededRandom.js';

export function createGusts(seed, count) {
  const random = createRandom(seed);
  const cells = [];
  for (let i = 0; i < count; i += 1) {
    cells.push({
      x: (random() - 0.5) * 900,
      z: 120 + random() * 2600,
      r: 40 + random() * 90,
      kt: 8 + random() * 24,
      drift: -6 - random() * 10
    });
  }
  return { cells, clock: 0 };
}

export function stepGusts(g, dt) {
  g.clock += dt;
  for (const c of g.cells) {
    c.z += c.drift * dt;
    if (c.z < -100) c.z += 2800;
  }
}

export function gustAt(g, x, z) {
  let kt = 0;
  for (const c of g.cells) {
    const d = Math.hypot(x - c.x, z - c.z);
    if (d < c.r) kt += c.kt * (1 - d / c.r);
  }
  return kt;
}

export function gustStreaks(g) {
  return g.cells.map((c) => ({ x: c.x, z: c.z, kt: c.kt }));
}
