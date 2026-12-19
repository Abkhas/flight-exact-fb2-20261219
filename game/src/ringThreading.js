// Ring threading: rings sit on the lane, each a fixed distance ahead. A pass is scored by
// how close to the ring's centre the boat crossed it and how level the wings were.

// The lane runs on 277, the approach heading: every ring sits on that axis, so the boat
// threads them by flying the lane, not by turning to a random bearing.
export const LANE_HEADING = 277;
const AX = Math.sin((LANE_HEADING * Math.PI) / 180);
const AZ = Math.cos((LANE_HEADING * Math.PI) / 180);

export function lanePoint(distance, lateral) {
  return {
    x: AX * distance + AZ * lateral,
    z: AZ * distance - AX * lateral
  };
}

export function createLane(count, seed) {
  const rings = [];
  let a = seed >>> 0;
  for (let i = 0; i < count; i += 1) {
    a = (a * 1664525 + 1013904223) >>> 0;
    const r = (a % 1000) / 1000;
    const p = lanePoint(220 + i * 95, (r - 0.5) * 32);
    rings.push({
      index: i + 1,
      x: p.x,
      z: p.z,
      alt: 240 + ((a >> 9) % 24) - 12,
      radius: 34,
      threaded: false,
      grade: null
    });
  }
  return { rings, next: 0, total: count };
}

export function threadRing(lane, flight) {
  const ring = lane.rings[lane.next];
  if (!ring) return null;
  const along = (flight.x - ring.x) * AX + (flight.z - ring.z) * AZ;
  if (along < 0) return null;
  const dx = Math.abs(flight.x - ring.x);
  const dy = Math.abs(flight.alt - ring.alt);
  const off = Math.hypot(dx, dy);
  const clean = off < 11 && Math.abs(flight.bank) < 16;
  const passed = off < ring.radius;
  const grade = !passed ? 'MISS' : clean ? 'CLEAN' : 'LOOSE';
  ring.threaded = passed;
  ring.grade = grade;
  lane.next += 1;
  return { ring, grade, off: Math.round(off), clean };
}

export function laneProgress(lane) {
  return { done: lane.rings.filter((r) => r.threaded).length, total: lane.total };
}
