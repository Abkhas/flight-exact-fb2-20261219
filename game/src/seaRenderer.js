// Sea: the swell rows, the sun's path on the water and the wake. Rows are drawn far to
// near, each a flattened sine, so the sea has depth without a shader.

import { horizonY } from './chaseCamera.js';
import { swellOffset } from './seaState.js';
import { PALETTE } from './config.js';

export function drawSea(ctx, cam, sea, sun, time, seed) {
  const hy = horizonY(cam);
  const g = ctx.createLinearGradient(0, hy, 0, 640);
  g.addColorStop(0, mix('#2a6f7c', '#f2a33c', sun * 0.55));
  g.addColorStop(0.25, mix('#1f6f72', '#e8893c', sun * 0.35));
  g.addColorStop(1, '#0d2f3a');
  ctx.fillStyle = g;
  ctx.fillRect(0, hy, 1024, 640 - hy);

  // The sun's path, broken into dashes.
  const sunX = 640 - (cam.yaw - 277) * 8;
  ctx.save();
  for (let i = 0; i < 26; i += 1) {
    const t0 = i / 26;
    const y = hy + Math.pow(t0, 2.1) * (640 - hy);
    const w = 14 + t0 * 70;
    const a = (1 - t0) * (0.25 + sun * 0.5);
    ctx.fillStyle = `rgba(246,232,200,${a.toFixed(3)})`;
    const jitter = Math.sin(i * 2.7 + time) * (3 + t0 * 8);
    ctx.fillRect(sunX - w / 2 + jitter, y, w * (0.7 + Math.sin(i) * 0.3), 1.4 + t0 * 2.2);
  }
  ctx.restore();

  // Swell rows: closer rows are taller and wider.
  const rows = sea.rows;
  for (let i = 0; i < rows; i += 1) {
    const t0 = i / rows;
    const y = hy + Math.pow(t0, 1.9) * (640 - hy) + 4;
    const amp = 0.6 + t0 * 5.5;
    const alpha = 0.06 + t0 * 0.16;
    ctx.strokeStyle = `rgba(246,232,200,${alpha.toFixed(3)})`;
    ctx.lineWidth = 0.7 + t0 * 1.6;
    ctx.beginPath();
    const phase = i * 1.7 + time * (0.5 + t0);
    for (let x = 0; x <= 1024; x += 12) {
      const yy = y + Math.sin(x * 0.012 + phase) * amp + swellOffset(sea, time, i) * 1.6;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }

  // White horses under the front.
  if (sea.white) {
    ctx.fillStyle = 'rgba(246,232,200,0.35)';
    for (let i = 0; i < 40; i += 1) {
      const n = hash(seed + i);
      const y = hy + 12 + n * (640 - hy) * 0.8;
      const x = hash(seed + i * 7) * 1024;
      const w = 6 + n * 16;
      ctx.fillRect(x, y, w, 1.6);
    }
  }
}

export function drawWake(ctx, boat, time) {
  if (!boat) return;
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = PALETTE.cream;
  for (let i = 0; i < 9; i += 1) {
    const t0 = i / 9;
    const y = boat.y + 10 + t0 * 90;
    const w = 8 + t0 * 46;
    const a = (1 - t0) * 0.5;
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.ellipse(boat.x + Math.sin(time * 2 + i) * 3, y, w, 2.4 + t0 * 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function mix(a, b, t) {
  const pa = hex(a);
  const pb = hex(b);
  const r = Math.round(pa[0] + (pb[0] - pa[0]) * t);
  const g = Math.round(pa[1] + (pb[1] - pa[1]) * t);
  const bl = Math.round(pa[2] + (pb[2] - pa[2]) * t);
  return `rgb(${r},${g},${bl})`;
}

function hex(s) {
  const n = parseInt(s.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function hash(n) {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
}

export function drawReflection(ctx, x, y, w, sun, time) {
  ctx.save();
  ctx.globalAlpha = 0.2 + sun * 0.25;
  ctx.fillStyle = PALETTE.amber;
  for (let i = 0; i < 7; i += 1) {
    const yy = y + i * 3;
    ctx.fillRect(x - w / 2 + Math.sin(time + i) * 3, yy, w, 1.2);
  }
  ctx.restore();
}
