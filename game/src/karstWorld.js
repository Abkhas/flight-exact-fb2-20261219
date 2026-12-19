// Karst: the limestone towers of Ha Long. Three parallax layers of silhouettes, the far
// ones pale with haze, the near ones dark with a lit edge from the sunset.

import { horizonY, project } from './chaseCamera.js';
import { PALETTE } from './config.js';

const LAYERS = [
  { count: 9, spread: 900, height: [90, 190], tint: 0.62, scale: 0.5 },
  { count: 8, spread: 700, height: [130, 250], tint: 0.38, scale: 0.8 },
  { count: 6, spread: 520, height: [180, 330], tint: 0.12, scale: 1.15 }
];

export function drawKarst(ctx, cam, sun, time, seed, options) {
  const hy = horizonY(cam);
  for (let l = 0; l < LAYERS.length; l += 1) {
    const layer = LAYERS[l];
    for (let i = 0; i < layer.count; i += 1) {
      const n = hash(seed + l * 31 + i * 7);
      const x = ((n * layer.spread + i * 97 - cam.yaw * (1.4 + l * 0.6)) % 1500) - 220;
      const h = layer.height[0] + hash(seed + i * 13 + l) * (layer.height[1] - layer.height[0]);
      const w = h * (0.20 + hash(seed + i * 3) * 0.16) * layer.scale;
      const base = hy + 14 + l * 10 + hash(seed + i * 11) * 18;
      const body = mix('#0e2230', '#2f6b74', layer.tint + sun * 0.18);
      ctx.save();
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.moveTo(x - w * 1.15, base);
      ctx.bezierCurveTo(x - w * 1.2, base - h * 0.42, x - w * 1.05, base - h * 0.82, x - w * 0.72, base - h * 0.95);
      ctx.quadraticCurveTo(x, base - h * 1.14, x + w * 0.72, base - h * 0.95);
      ctx.bezierCurveTo(x + w * 1.05, base - h * 0.82, x + w * 1.2, base - h * 0.42, x + w * 1.15, base);
      ctx.closePath();
      ctx.fill();
      // A shoulder knob, so the tower is not a cone.
      if (hash(seed + i * 19) > 0.45) {
        const kx = x + w * (hash(seed + i * 23) > 0.5 ? 1.5 : -1.5);
        const kh = h * (0.3 + hash(seed + i * 29) * 0.25);
        ctx.beginPath();
        ctx.moveTo(kx - w * 0.55, base);
        ctx.bezierCurveTo(kx - w * 0.5, base - kh * 0.8, kx - w * 0.3, base - kh, kx, base - kh);
        ctx.bezierCurveTo(kx + w * 0.3, base - kh, kx + w * 0.5, base - kh * 0.8, kx + w * 0.55, base);
        ctx.closePath();
        ctx.fill();
      }
      // Lit edge on the sun side.
      ctx.strokeStyle = `rgba(242,163,60,${(0.10 + sun * 0.22) * (1 - l * 0.2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x + w * 1.05, base - 2);
      ctx.bezierCurveTo(x + w * 0.9, base - h * 0.5, x + w * 0.72, base - h * 0.85, x + w * 0.55, base - h * 0.95);
      ctx.stroke();
      // A dark band of the tower's own rock.
      ctx.fillStyle = 'rgba(6,16,24,0.25)';
      ctx.fillRect(x - w * 0.9, base - h * 0.32, w * 0.5, h * 0.32);
      // A tree line of scrub on the crown.
      ctx.fillStyle = mix(body, '#0a1a20', 0.4);
      for (let k = 0; k < 6; k += 1) {
        const tx = x - w * 0.7 + (k / 6) * w * 1.4;
        const th = 4 + hash(seed + i * 5 + k) * 7;
        ctx.fillRect(tx, base - h * 0.99, 1.4, th);
      }
      // A shrine lamp on the near towers: the rock is inhabited, and the sides of the
      // frame carry light instead of empty air.
      if (l === LAYERS.length - 1 && hash(seed + i * 41) > 0.52) {
        const sx = x + w * (0.1 + hash(seed + i * 43) * 0.5);
        const sy = base - h * (0.28 + hash(seed + i * 47) * 0.2);
        const flick = 0.45 + Math.sin(time * 2.6 + i * 1.7) * 0.28;
        const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, 30);
        g.addColorStop(0, `rgba(255,196,110,${flick.toFixed(3)})`);
        g.addColorStop(1, 'rgba(255,196,110,0)');
        ctx.fillStyle = g;
        ctx.fillRect(sx - 30, sy - 30, 60, 60);
        ctx.fillStyle = '#ffd982';
        ctx.beginPath();
        ctx.arc(sx, sy, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}

export function drawKarstArch(ctx, cam, time) {
  // Heaven's gate: a real arch on the lane, two legs and a top you fly through.
  const p = project({ x: 8, y: 40, z: 460 }, cam);
  if (!p) return;
  const s = p.scale;
  ctx.save();
  ctx.fillStyle = 'rgba(18,40,52,0.92)';
  ctx.beginPath();
  ctx.ellipse(p.x, p.y + 6 * s, 60 * s, 52 * s, 0, Math.PI, Math.PI * 2);
  ctx.ellipse(p.x, p.y + 8 * s, 40 * s, 34 * s, 0, Math.PI * 2, Math.PI);
  ctx.fill();
  ctx.strokeStyle = 'rgba(242,163,60,0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

export function karstTops(cam) {
  return LAYERS.map((l) => l.height[1]);
}

function mix(a, b, t) {
  const pa = hex(a);
  const pb = hex(b);
  return `rgb(${Math.round(pa[0] + (pb[0] - pa[0]) * t)},${Math.round(pa[1] + (pb[1] - pa[1]) * t)},${Math.round(pa[2] + (pb[2] - pa[2]) * t)})`;
}

function hex(s) {
  const n = parseInt(s.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function hash(n) {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
}

export { PALETTE };
