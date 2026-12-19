// The discipline ladder: a streak of clean rings climbs STEADY, SMOOTH, GROOVE and
// ON RAILS. One miss drops a grade, two drop two.

import { LADDER } from './config.js';

export function createLadder() {
  return { grade: 0, streak: 0, best: 0, label: LADDER[0].name };
}

export function stepLadder(l, grade) {
  if (grade === 'CLEAN') {
    l.streak += 1;
    l.grade = Math.min(LADDER.length - 1, Math.floor(l.streak / 2));
  } else if (grade === 'LOOSE') {
    l.streak = Math.max(0, l.streak - 1);
  } else if (grade === 'MISS') {
    l.streak = 0;
    l.grade = Math.max(0, l.grade - 1);
  }
  l.label = LADDER[l.grade].name;
  l.best = Math.max(l.best, l.grade);
  return l;
}

export function ladderPoints(l, base) {
  return Math.round(base * LADDER[l.grade].mult);
}

export function ladderMeter(l) {
  return { lit: l.grade + 1, total: LADDER.length, label: l.label };
}
