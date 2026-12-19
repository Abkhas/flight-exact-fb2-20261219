// Score: rings, lifts, landings and goals, each paid through the ladder. One place adds,
// so the cover's total is the sum the debrief prints.

export function createScore() {
  return { total: 0, rows: [] };
}

export function pay(score, reason, amount) {
  score.rows.push({ reason, amount });
  score.total += amount;
  return score;
}

export function ringPay(ladder, clean) {
  return clean ? 240 * (1 + ladder.grade) : 60;
}

export function liftPay(crew, sortie) {
  return 1200 + sortie * 180 + (crew ? 150 : 0);
}

export function scoreText(score) {
  return String(score.total).padStart(6, '0');
}

export function scoreRows(score) {
  return score.rows.slice(-8);
}
