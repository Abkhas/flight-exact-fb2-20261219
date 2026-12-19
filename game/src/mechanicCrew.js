// The ramp crew: three mechanics, each with a trade and a line. The one on the card is
// the one whose hands do the work.

export const CREW = [
  { name: 'Chu Tu', trade: 'floats', line: 'Patches on by the time the kettle boils.' },
  { name: 'Mei', trade: 'engines', line: 'Both props off, both props back.' },
  { name: 'Duy', trade: 'hull', line: 'She leaks a little. She always leaks a little.' }
];

export function crewFor(cardId) {
  if (cardId === 'refuel') return CREW[1];
  if (cardId === 'repair') return CREW[0];
  return CREW[2];
}

export function crewLine(cardId) {
  return crewFor(cardId).line;
}

export function crewInitials(name) {
  return name.split(' ').map((p) => p[0]).join('');
}
