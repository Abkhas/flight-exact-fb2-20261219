// The landing grade: sink, speed, offset from the centreline and crab. Each is graded
// and the four make one word the recorder writes down.

export function gradeLanding(sinkFpm, speed, offset, crab) {
  const sink = sinkFpm < 90 ? 3 : sinkFpm < 170 ? 2 : sinkFpm < 260 ? 1 : 0;
  const spd = speed >= 56 && speed <= 70 ? 3 : speed >= 50 && speed <= 80 ? 2 : speed > 80 && speed < 92 ? 1 : 0;
  const off = Math.abs(offset) < 6 ? 3 : Math.abs(offset) < 18 ? 2 : Math.abs(offset) < 40 ? 1 : 0;
  const crb = Math.abs(crab) < 4 ? 3 : Math.abs(crab) < 10 ? 2 : Math.abs(crab) < 18 ? 1 : 0;
  const total = sink + spd + off + crb;
  const name = total >= 11 ? 'GREASER' : total >= 8 ? 'CLEAN' : total >= 5 ? 'FIRM' : 'HARD';
  return { name, sink, speed: spd, offset: off, crab: crb, total };
}

export function landingBars(g) {
  return [
    { name: 'SINK', value: g.sink },
    { name: 'SPEED', value: g.speed },
    { name: 'OFFSET', value: g.offset },
    { name: 'CRAB', value: g.crab }
  ];
}

export function gradeWords(name) {
  return { GREASER: 'as smooth as the bay gets', CLEAN: 'the floats just kiss', FIRM: 'a thump, nothing broken', HARD: 'the hull complains' }[name];
}
