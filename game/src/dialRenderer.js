// Brass dials: a ring, a cream face, ticks and a needle. Every gauge on the boat is one
// of these with a different range and a different word.

import { PALETTE, FONT } from './config.js';

export function drawDial(ctx, x, y, r, opts) {
  const { label, value, min = 0, max = 100, unit = '', arc = 240, digits = 0, lit = 0.8 } = opts;
  ctx.save();
  ctx.translate(x, y);

  // Brass bezel.
  const bezel = ctx.createLinearGradient(-r, -r, r, r);
  bezel.addColorStop(0, '#e7c887');
  bezel.addColorStop(0.45, PALETTE.brass);
  bezel.addColorStop(1, PALETTE.brassDark);
  ctx.fillStyle = bezel;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  // Face.
  const face = ctx.createRadialGradient(-r * 0.2, -r * 0.25, r * 0.1, 0, 0, r * 0.86);
  face.addColorStop(0, '#fff7e2');
  face.addColorStop(1, '#e6d5ad');
  ctx.fillStyle = face;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.84, 0, Math.PI * 2);
  ctx.fill();

  const start = -Math.PI / 2 - (arc / 2) * (Math.PI / 180);
  const end = -Math.PI / 2 + (arc / 2) * (Math.PI / 180);
  const frac = Math.max(0, Math.min(1, (value - min) / (max - min)));

  // Ticks.
  ctx.strokeStyle = '#3c2f1c';
  for (let i = 0; i <= 10; i += 1) {
    const a = start + ((end - start) * i) / 10;
    const major = i % 5 === 0;
    ctx.lineWidth = major ? 1.8 : 0.9;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r * (major ? 0.6 : 0.68), Math.sin(a) * r * (major ? 0.6 : 0.68));
    ctx.lineTo(Math.cos(a) * r * 0.76, Math.sin(a) * r * 0.76);
    ctx.stroke();
  }

  // A red arc past the safe range, when a gauge has one.
  if (opts.red !== undefined) {
    const ra = start + (end - start) * opts.red;
    ctx.strokeStyle = PALETTE.red;
    ctx.lineWidth = r * 0.06;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.78, ra, end);
    ctx.stroke();
  }

  // Needle.
  const na = start + (end - start) * frac;
  ctx.strokeStyle = lit > 0.4 ? '#1d1a12' : '#4a4335';
  ctx.lineWidth = Math.max(1.2, r * 0.045);
  ctx.beginPath();
  ctx.moveTo(Math.cos(na + Math.PI) * r * 0.12, Math.sin(na + Math.PI) * r * 0.12);
  ctx.lineTo(Math.cos(na) * r * 0.7, Math.sin(na) * r * 0.7);
  ctx.stroke();
  ctx.fillStyle = '#1d1a12';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.08, 0, Math.PI * 2);
  ctx.fill();

  // Label and number.
  ctx.fillStyle = '#2c2415';
  ctx.font = `${Math.max(7, Math.round(r * 0.2))}px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(label, 0, -r * 0.38);
  ctx.font = `bold ${Math.max(9, Math.round(r * 0.3))}px ${FONT}`;
  ctx.fillText(value.toFixed(digits) + (unit ? unit : ''), 0, r * 0.58);

  // Glass.
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.8, Math.PI * 1.05, Math.PI * 1.6);
  ctx.fill();
  ctx.restore();
}

export function drawAnnunciator(ctx, x, y, w, h, text, on, color = PALETTE.amber) {
  ctx.save();
  ctx.fillStyle = on ? color : '#1b2a30';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#3b3a2c';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.fillStyle = on ? '#10161a' : 'rgba(200,215,215,0.35)';
  ctx.font = `bold 8px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + h / 2 + 0.5);
  ctx.restore();
}

export function drawThrottle(ctx, x, y, w, h, value, label) {
  ctx.save();
  ctx.fillStyle = '#1a2a31';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  const knob = h - 12 - value * (h - 24);
  ctx.fillStyle = '#0a0f12';
  ctx.fillRect(x + w * 0.38, y + 6, w * 0.24, h - 12);
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(x + w * 0.3, y + knob, w * 0.4, 7);
  ctx.fillStyle = PALETTE.amber;
  ctx.fillRect(x + w * 0.3, y + knob + 1.5, w * 0.4, 2);
  ctx.fillStyle = '#9db4bd';
  ctx.font = `8px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h - 2);
  ctx.restore();
}
