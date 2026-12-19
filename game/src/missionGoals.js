// Goals: the three (six on the last sortie) that make a sortie a success. Each goal is
// ticked by the systems, never by a script: the list is the state of the sortie.

export function createGoals(sortie) {
  return sortie.goals.map((text, i) => ({ text, done: false, key: `g${i}` }));
}

export function tick(goals, index) {
  if (goals[index]) goals[index].done = true;
  return goals;
}

export function goalsDone(goals) {
  return { done: goals.filter((g) => g.done).length, total: goals.length };
}

export function goalLine(goals) {
  const c = goalsDone(goals);
  return `${c.done}/${c.total}`;
}
