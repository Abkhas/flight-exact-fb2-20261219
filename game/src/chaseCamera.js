// Camera: chase and cockpit. Both project the same world; the chase sits behind and
// above the boat, rolls with the bank and shakes with the buffet.

import { rad, clamp } from './flightModel.js';
import { VIEW } from './config.js';

export function createCamera() {
  return { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, shake: 0, mode: 'chase' };
}

export function chaseTo(cam, flight, dt, buffet) {
  const behind = 46;
  const up = 15;
  const yaw = rad(flight.heading);
  const tx = flight.x - Math.sin(yaw) * behind;
  const tz = flight.z - Math.cos(yaw) * behind;
  const ty = flight.alt + up;
  cam.x += (tx - cam.x) * Math.min(1, dt * 4);
  cam.y += (ty - cam.y) * Math.min(1, dt * 4);
  cam.z += (tz - cam.z) * Math.min(1, dt * 4);
  cam.yaw += (flight.heading - cam.yaw) * Math.min(1, dt * 3);
  cam.pitch = clamp(-6 - flight.verticalFpm / 90, -22, 10);
  cam.roll += (flight.bank * 0.45 - cam.roll) * Math.min(1, dt * 3);
  cam.shake = buffet;
  return cam;
}

export function cockpitTo(cam, flight) {
  cam.x = flight.x;
  cam.y = flight.alt + 3;
  cam.z = flight.z + 4;
  cam.yaw = flight.heading;
  cam.pitch = flight.pitch - 2;
  cam.roll = flight.bank * 0.2;
  return cam;
}

export function shakeCamera(cam, t, amount) {
  const a = amount * 4;
  return {
    x: cam.x + Math.sin(t * 41) * a,
    y: cam.y + Math.cos(t * 33) * a,
    pitch: cam.pitch + Math.sin(t * 27) * a * 0.2,
    roll: cam.roll + Math.sin(t * 19) * a * 0.1
  };
}

export function project(p, cam) {
  const dx = p.x - cam.x;
  const dy = p.y - cam.y;
  const dz = p.z - cam.z;
  const c = Math.cos(rad(cam.yaw));
  const s = Math.sin(rad(cam.yaw));
  const right = dx * c - dz * s;
  const fwd = dx * s + dz * c;
  if (fwd <= 0.5) return null;
  const focal = VIEW.width * 0.95;
  const sx = VIEW.width / 2 + (right / fwd) * focal;
  const sy = VIEW.height * 0.46 - (dy / fwd) * focal - cam.pitch * 6;
  return { x: sx, y: sy, depth: fwd, scale: focal / fwd };
}

export function horizonY(cam) {
  return VIEW.height * 0.46 - cam.pitch * 6;
}
