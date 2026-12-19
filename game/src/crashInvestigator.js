// The crash investigator: when the run ends, it names the cause in the recorder's words
// and the one line the radio would have said.

const CAUSES = {
  hull: ['HULL BROKEN', 'the bay took her back'],
  fuel: ['TANKS DRY', 'the engines stopped short of the ramp'],
  wall: ['INTO THE WALL', 'the front arrived first'],
  karst: ['KARST', 'the islands do not move'],
  stall: ['STALLED IN', 'too slow, too low, too late']
};

export function investigate(reason) {
  const row = CAUSES[reason] ?? ['AIRFRAME LOST', 'the boat did not come home'];
  return { code: reason, title: row[0], line: row[1] };
}

export function incidentButtons(reason) {
  return [
    { key: 'R', label: 'FLY AGAIN' },
    { key: 'ENTER', label: 'DEBRIEF' },
    { key: 'ESC', label: 'MENU' }
  ];
}
