// Twenty feats, each earned once. The ledger is the only place they are recorded.

import { FEATS } from './config.js';

export function createFeats() {
  return FEATS.map((name, i) => ({ i: i + 1, name, earned: false }));
}

export function earn(feats, name) {
  const row = feats.find((f) => f.name === name);
  if (row && !row.earned) {
    row.earned = true;
    return row.i;
  }
  return 0;
}

export function featsDone(feats) {
  return { done: feats.filter((f) => f.earned).length, total: feats.length };
}

export function featBars(feats) {
  return feats.map((f) => ({ name: f.name, earned: f.earned }));
}
