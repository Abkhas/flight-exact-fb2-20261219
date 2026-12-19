// Radio: Hanh at the tower, the piers, and the boat. Lines are queued, one at a time,
// and the panel shows the one being said.

const LINES = {
  start: ['Hanh: Last Lantern, the bay is going dark. Nine on the board.', 'You: Copy, Hanh. First pier lit.'],
  ring: ['Hanh: Lane is lit, keep her centred.', 'You: Threading.'],
  lift: ['Pier: She is aboard, she is aboard!', 'Hanh: Count her, Last Lantern.'],
  wall: ['Hanh: Wall at two point eight. She is closing.', 'You: Give me the ramp.'],
  bingo: ['Hanh: Bingo, Last Lantern. Turn her now.', 'You: Turning.'],
  goaround: ['Hanh: Wave off, wave off. Take her round.', 'You: Going around, one pattern.'],
  dry: ['Hanh: You are dry, Last Lantern. She is in the water.', 'You: ...Last Lantern is down.'],
  last: ['Hanh: Last light, Last Lantern. Everyone home.', 'You: Everyone home.']
};

export function createRadio() {
  return { queue: [], current: null, clock: 0, index: 0 };
}

export function say(radio, key) {
  const lines = LINES[key] ?? [];
  for (const line of lines) radio.queue.push(line);
  return radio;
}

export function stepRadio(radio, dt) {
  radio.clock += dt;
  if (!radio.current && radio.queue.length > 0) {
    radio.current = radio.queue.shift();
    radio.clock = 0;
  } else if (radio.current && radio.clock > 3.4) {
    radio.current = null;
  }
  return radio;
}

export function radioLine(radio) {
  return radio.current ?? (radio.queue[0] ?? '');
}

export function radioWho(line) {
  return line.split(':')[0];
}
