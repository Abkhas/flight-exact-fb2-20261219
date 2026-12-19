// The chart: a small plan view of the bay with the piers, the lane and the wall. It is
// the same data the world draws, just flattened.

export function chartPoints(world) {
  return {
    piers: world.piers.map((p) => ({ x: p.x, z: p.z, lit: p.lit, name: p.name })),
    lane: world.lane.rings.map((r) => ({ x: r.x, z: r.z, threaded: r.threaded })),
    wall: world.front.wallNm,
    boat: { x: world.flight.x, z: world.flight.z, heading: world.flight.heading }
  };
}

export function plot(chart, width, height) {
  const scale = width / 320;
  const z = (v) => height - 8 - (v / 320) * (height - 16);
  return {
    piers: chart.piers.map((p) => ({ x: width / 2 + p.x * scale * 0.5, y: z(p.z), lit: p.lit })),
    lane: chart.lane.map((r) => ({ x: width / 2 + r.x * scale * 0.5, y: z(r.z), threaded: r.threaded })),
    boat: { x: width / 2 + chart.boat.x * scale * 0.5, y: z(chart.boat.z), heading: chart.boat.heading },
    wallY: z(chart.wall * 40)
  };
}
