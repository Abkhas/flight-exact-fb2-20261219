// The sortie board: nine lines on the ramp wall, each with its crew, its grade and its
// clock. Board 4 of 9 is the one being flown.

export function createBoard(sorties) {
  return {
    rows: sorties.map((s) => ({
      n: s.n,
      name: s.name,
      crew: s.crew,
      stageA: s.stageA,
      stageB: s.stageB,
      grade: null,
      clock: s.clock
    })),
    current: 1
  };
}

export function gradeBoard(board, n, grade) {
  const row = board.rows.find((r) => r.n === n);
  if (row) row.grade = grade;
  return board;
}

export function nextSortie(board) {
  return board.rows.find((r) => r.grade === null) ?? board.rows[board.rows.length - 1];
}

export function boardLine(board) {
  return `board ${board.current}/${board.rows.length}`;
}
