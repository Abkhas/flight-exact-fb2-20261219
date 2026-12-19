// The refit catalogue: eighteen jobs, each with the number it moves and what it costs.
// The board shows the three the ramp can do in the time it has.

export const REFITS = [
  { n: 1, name: 'Float patches', field: 'float', gain: 12, cost: 5 },
  { n: 2, name: 'Hull stringers', field: 'airframe', gain: 9, cost: 5 },
  { n: 3, name: 'Engine 1 plugs', field: 'engine', gain: 8, cost: 5 },
  { n: 4, name: 'Prop balance', field: 'engine', gain: 6, cost: 4 },
  { n: 5, name: 'Wing spar check', field: 'airframe', gain: 7, cost: 4 },
  { n: 6, name: 'Bilge pumps', field: 'float', gain: 10, cost: 4 },
  { n: 7, name: 'Radar set', field: 'radio', gain: 3, cost: 3 },
  { n: 8, name: 'Lane computer', field: 'score', gain: 400, cost: 3 },
  { n: 9, name: 'Dinghy stow', field: 'float', gain: 4, cost: 2 },
  { n: 10, name: 'Stretcher rack', field: 'score', gain: 250, cost: 2 },
  { n: 11, name: 'De-ice boots', field: 'airframe', gain: 5, cost: 3 },
  { n: 12, name: 'Fuel bladder', field: 'fuel', gain: 40, cost: 3 },
  { n: 13, name: 'Landing lamp', field: 'score', gain: 200, cost: 2 },
  { n: 14, name: 'Tail skid', field: 'float', gain: 6, cost: 2 },
  { n: 15, name: 'Radio mast', field: 'radio', gain: 2, cost: 2 },
  { n: 16, name: 'Cabin lights', field: 'score', gain: 150, cost: 1 },
  { n: 17, name: 'Paint touch', field: 'airframe', gain: 2, cost: 1 },
  { n: 18, name: 'Last light kit', field: 'score', gain: 900, cost: 6 }
];

export function refitFor(index) {
  return REFITS[index % REFITS.length];
}

export function refitPercent(refits) {
  return Math.round((refits / REFITS.length) * 100);
}
