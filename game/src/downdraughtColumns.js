// Downdraught columns: the sinks under the wall, each marked on the chart and on the
// cockpit windscreen. A strong column pulls the boat down at the flare.

export function createColumns(seed) {
  const columns = [];
  let a = seed >>> 0;
  for (let i = 0; i < 5; i += 1) {
    a = (a * 1103515245 + 12345) >>> 0;
    columns.push({
      x: ((a % 200) - 100) * 0.9,
      z: 300 + i * 520 + (a % 60),
      sinkFpm: -(120 + ((a >> 7) % 260)),
      width: 30 + ((a >> 11) % 40),
      label: `D${i + 1}`
    });
  }
  return { columns, active: 0 };
}

export function columnAt(c, x, z) {
  for (const col of c.columns) {
    if (Math.abs(z - col.z) < 140 && Math.abs(x - col.x) < col.width) return col;
  }
  return null;
}

export function downdraughtValue(col) {
  return col ? col.sinkFpm : 0;
}

export function columnMarkers(c) {
  return c.columns.map((col) => ({ x: col.x, z: col.z, sink: col.sinkFpm }));
}
