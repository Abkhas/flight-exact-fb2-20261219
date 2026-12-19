// Input: keys held, keys pressed this frame, and the flight controls they make. The map is
// the only place a key name is written down, so the HUD's key strip and the flight agree.

import { clamp } from './flightModel.js';

export const BINDINGS = {
  KeyW: 'throttleUp',
  KeyS: 'throttleDown',
  KeyA: 'turnLeft',
  KeyD: 'turnRight',
  KeyR: 'trimUp',
  KeyF: 'trimDown',
  Space: 'flaps',
  KeyG: 'gear',
  KeyC: 'chart',
  KeyB: 'bingo',
  KeyX: 'goAround',
  KeyL: 'ladder',
  KeyM: 'radio',
  KeyP: 'pause',
  Digit1: 'one',
  Digit2: 'two',
  Digit3: 'three',
  Enter: 'confirm',
  NumpadEnter: 'confirm',
  Escape: 'back'
};

export function createInput() {
  return { held: new Set(), pressed: new Set(), flaps: 0, gear: 0, lastKey: '' };
}

export function attachInput(input, target) {
  const down = (event) => {
    const action = BINDINGS[event.code];
    if (action) {
      event.preventDefault();
      if (!input.held.has(action)) input.pressed.add(action);
      input.held.add(action);
      input.lastKey = event.code;
    }
  };
  const up = (event) => {
    const action = BINDINGS[event.code];
    if (action) {
      input.held.delete(action);
    }
  };
  target.addEventListener('keydown', down);
  target.addEventListener('keyup', up);
  target.addEventListener('blur', () => input.held.clear());
  return input;
}

export function pressed(input, action) {
  return input.pressed.has(action);
}

export function endFrame(input) {
  input.pressed.clear();
  return input;
}

/** The flight controls for this frame: axes in -1..1, toggles latched. */
export function flightControls(input, flight) {
  const throttle = (input.held.has('throttleUp') ? 1 : 0) - (input.held.has('throttleDown') ? 1 : 0);
  const turn = (input.held.has('turnRight') ? 1 : 0) - (input.held.has('turnLeft') ? 1 : 0);
  const trim = (input.held.has('trimUp') ? 1 : 0) - (input.held.has('trimDown') ? 1 : 0);
  if (input.pressed.has('flaps')) input.flaps = input.flaps > 0.5 ? 0 : 0.5;
  if (input.pressed.has('gear')) input.gear = input.gear > 0.5 ? 0 : 1;
  return {
    throttle: clamp(throttle, -1, 1),
    turn: clamp(turn, -1, 1),
    trim: clamp(trim, -1, 1),
    flaps: input.flaps,
    gear: input.gear
  };
}
