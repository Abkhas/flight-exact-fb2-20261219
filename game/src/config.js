// Constants, palette and the sortie table. One place for every number the HUD shows,
// so the dials, the ladder and the debrief cannot disagree.

export const VIEW = { width: 1024, height: 640 };
export const TANK_KG = 366;
export const STEP = 1 / 60;
export const MAX_FRAME = 0.25;

export const PALETTE = {
  navy: '#0b1c33',
  deepNavy: '#06101f',
  teal: '#1f6f72',
  tealLight: '#3fa7a0',
  amber: '#f2a33c',
  amberDeep: '#c9741f',
  cream: '#f6e8c8',
  red: '#c8402f',
  redLight: '#e2664d',
  brass: '#c9a35c',
  brassDark: '#7a5c2c',
  panel: '#122a3c',
  panelEdge: '#2c5a6e',
  glass: '#0a2430',
  ink: '#0a1520',
  white: '#fbf6e9',
  muted: '#9db4bd',
  green: '#7dc27a',
  yellow: '#f0cf5a',
  orange: '#e8893c',
  black: '#050a10'
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';
export const FONT_MONO = '"Consolas", "DejaVu Sans Mono", monospace';

// 9 sorties, 2 stages each = 18 stages. Front is 1..3, gust in knots, clock is the
// minutes left before Typhoon No. 9 makes landfall at Ha Long.
export const SORTIES = [
  { n: 1, name: 'CHECK RIDE', crew: 'Trang', pier: 'Bai Chay buoy', stageA: 'CHECK RIDE', stageB: 'TOUCH AND GO', front: 1, gust: 8, clock: 118, goals: ['Lift Trang off the lit buoy', 'Thread 4 lane rings', 'Touch down on 27'], lane: 4, downdraught: -40 },
  { n: 2, name: 'THE NARROWS', crew: 'Bao', pier: 'Dao Be narrows', stageA: 'THE NARROWS', stageB: 'THREAD THE GAP', front: 1, gust: 11, clock: 104, goals: ['Slip between the karst walls', 'Keep the hull off the rocks', 'Set Bao down at Cat Ba'], lane: 6, downdraught: -90 },
  { n: 3, name: 'STORM WARNING', crew: 'Linh', pier: 'Hon Gai flare pier', stageA: 'STORM WARNING', stageB: 'FLARE LINE', front: 2, gust: 19, clock: 92, goals: ['Fly the flare line in', 'Lift Linh before the front', 'Land inside the squall'], lane: 8, downdraught: -150 },
  { n: 4, name: 'MEDEVAC AT CUA VAN', crew: 'Phuc', pier: 'Cua Van float village', stageA: 'MEDEVAC', stageB: 'FINAL APPROACH', front: 2, gust: 17, clock: 78, goals: ['Stretcher to the hull', 'Hold the lane at 24', 'Go around if the downdraught bites'], lane: 24, downdraught: -276 },
  { n: 5, name: 'LOST JUNK', crew: 'Quyen', pier: 'Van Boi junk anchorage', stageA: 'SEARCH', stageB: 'LOST JUNK', front: 2, gust: 24, clock: 66, goals: ['Find the lantern that is missing', 'Lift Quyen from the deck', 'Beat the wall home'], lane: 12, downdraught: -210 },
  { n: 6, name: 'SUPPLY RUN', crew: 'Duc', pier: 'Tuan Chau ramp', stageA: 'SUPPLY RUN', stageB: 'DROP AND TURN', front: 3, gust: 27, clock: 54, goals: ['Carry the medical crates', 'Keep fuel above BINGO', 'Land heavy, land clean'], lane: 10, downdraught: -240 },
  { n: 7, name: 'LIGHTHOUSE KEEPER', crew: 'Vinh', pier: 'Long Chau light', stageA: 'LIGHTHOUSE', stageB: 'KEEPER', front: 3, gust: 29, clock: 41, goals: ['Follow the beam in the rain', 'Lift keeper Vinh', 'Cross the wall before dark'], lane: 14, downdraught: -300 },
  { n: 8, name: "HEAVEN'S GATE", crew: 'Ngoc', pier: 'Heaven gate arch', stageA: "HEAVEN'S GATE", stageB: 'THE ARCH', front: 3, gust: 30, clock: 28, goals: ['Fly the arch at 90 kt', 'Lift Ngoc off the arch pier', 'Keep the engine under 80'], lane: 9, downdraught: -330 },
  { n: 9, name: 'LAST LIGHT', crew: 'Tam', pier: 'Sunset karst pier', stageA: 'LAST LIGHT', stageB: 'EVERYONE HOME', front: 3, gust: 32, clock: 4.783, goals: ['Lift Tam off the last lit pier', 'Thread the sunset lane', 'Land before the wall', 'Wave the crews home', 'Keep 9 of 9 aboard', 'Bring the boat back whole'], lane: 12, downdraught: -360 }
];

export const FEATS = [
  'First lift', 'Hull kissed the water', 'ON RAILS', 'BINGO called', 'Three piers lit',
  'Flare line flown', 'Arch threaded', 'Beam followed', 'Stretcher aboard', 'Nine aboard',
  'GREASER', 'Dry tank refused', 'Engine nursed', 'Wall crossed', 'Everyone home',
  'No go-around', 'One refit only', 'Last light', 'Radio answered', 'Typhoon beaten'
];

export const KEYS = [
  ['W/S', 'THROTTLE'], ['A/D', 'TURN'], ['R/F', 'TRIM'], ['SPACE', 'FLAPS'],
  ['1/2', 'CAMERA'], ['1/2/3', 'PICK'], ['C', 'CHART'], ['G', 'GEAR'],
  ['L', 'LADDER'], ['B', 'BINGO'], ['M', 'RADIO'], ['P', 'PAUSE'],
  ['ENTER', 'CONFIRM'], ['R', 'RESTART'], ['S', 'SAVE'], ['ESC', 'BACK']
];

export const LADDER = [
  { name: 'STEADY', mult: 1 },
  { name: 'SMOOTH', mult: 2 },
  { name: 'GROOVE', mult: 4 },
  { name: 'ON RAILS', mult: 8 }
];

export const PRICES = {
  refuel: 9,
  repair: 11,
  refit: 5,
  fuelPerKg: 0.9
};
