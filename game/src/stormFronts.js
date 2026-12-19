// Three fronts of Typhoon No. 9, each with a wall, a gust band and a clock. The front
// advances with the sortie and the wall closes on the bay.

export const FRONTS = [
  { phase: 1, name: 'OUTER BAND', wallNm: 4.2, gust: 0, clock: 118, sky: '#2b5d6a', sun: 0.55 },
  { phase: 2, name: 'SQUALL BAND', wallNm: 3.4, gust: 0, clock: 92, sky: '#1d3f4f', sun: 0.3 },
  { phase: 3, name: 'WALL', wallNm: 2.8, gust: 0, clock: 4.8, sky: '#12283a', sun: 0.08 }
];

export function frontFor(sortie) {
  if (sortie <= 2) return FRONTS[0];
  if (sortie <= 5) return FRONTS[1];
  return FRONTS[2];
}

export function frontState(sortie, gust) {
  const front = frontFor(sortie);
  return {
    phase: front.phase,
    phases: 3,
    name: front.name,
    wallNm: front.wallNm,
    gust,
    clock: front.clock,
    wall: 0.5 + gust / 64
  };
}

export function wallCloses(front, minutes) {
  return Math.max(0.6, front.wallNm - minutes * 0.006);
}

export function skyFor(front) {
  return front.sky;
}
