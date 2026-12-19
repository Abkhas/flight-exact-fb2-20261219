// The instrument strip: three brass dials, the throttle quadrant and the annunciator
// row, drawn in one place so the cover, the cockpit and the debrief agree.

import { drawDial, drawAnnunciator, drawThrottle } from './dialRenderer.js';
import { PALETTE, FONT, FONT_MONO } from './config.js';

export function drawInstrumentStrip(ctx, state, y = 548) {
  const h = 640 - y;
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#23343c');
  g.addColorStop(1, '#0d171d');
  ctx.fillStyle = g;
  ctx.fillRect(0, y, 1024, h);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.moveTo(0, y + 0.5);
  ctx.lineTo(1024, y + 0.5);
  ctx.stroke();

  const r = 38;
  const cy = y + 46;
  drawDial(ctx, 74, cy, r, { label: 'SPEED', value: state.speed, min: 0, max: 160, unit: '', red: 0.87 });
  drawDial(ctx, 168, cy, r, { label: 'ALT', value: state.alt, min: 0, max: 600 });
  drawDial(ctx, 262, cy, r, { label: 'HDG', value: state.heading, min: 0, max: 360 });

  drawThrottle(ctx, 312, y + 10, 34, 66, state.throttle, 'THR');
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 11px ${FONT_MONO}`;
  ctx.textAlign = 'center';
  ctx.fillText(`${Math.round(state.throttle * 100)}`, 329, y + 92);

  const ann = [
    ['STALL', state.stall],
    ['GEAR', state.gear],
    ['FLAPS', state.flaps > 0.5],
    ['FUEL', state.fuelLow],
    ['WALL', state.wallNear]
  ];
  ann.forEach(([name, on], i) => {
    drawAnnunciator(ctx, 372 + i * 58, y + 14, 52, 15, name, !!on, name === 'STALL' ? PALETTE.red : PALETTE.amber);
  });

  ctx.textAlign = 'left';
  ctx.fillStyle = '#9db4bd';
  ctx.font = `10px ${FONT}`;
  ctx.fillText('LAST LANTERN AIRLIFT', 372, y + 46);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 12px ${FONT_MONO}`;
  ctx.fillText(`S${String(state.sortie).padStart(2, '0')}  ${state.ladderLabel}`, 372, y + 62);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `10px ${FONT}`;
  ctx.fillText(`RINGS ${state.rings}   CLEAN ${state.clean}`, 372, y + 78);

  // The radio line, in the tower's own hand.
  ctx.fillStyle = 'rgba(10,21,32,0.85)';
  ctx.fillRect(670, y + 12, 342, 30);
  ctx.strokeStyle = 'rgba(242,163,60,0.35)';
  ctx.strokeRect(670.5, y + 12.5, 341, 29);
  if (state.fork) {
    // A priced decision is open: the slot shows the two prices, not the tower, and the
    // fuel the wave off would leave her with.
    ctx.font = `bold 12px ${FONT}`;
    let fx = 680;
    state.fork.forEach((o, i) => {
      if (i > 0) {
        ctx.fillStyle = PALETTE.muted;
        ctx.fillText('|', fx + 6, y + 31);
        fx += 20;
      }
      ctx.fillStyle = o.fatal ? PALETTE.redLight : PALETTE.amber;
      ctx.fillText(`${o.n} ${o.title}`, fx, y + 31);
      fx += ctx.measureText(`${o.n} ${o.title}`).width + 6;
      ctx.fillStyle = PALETTE.redLight;
      ctx.fillText(`${o.price}`, fx, y + 31);
      fx += ctx.measureText(`${o.price}`).width + 8;
    });
    const last = state.fork[state.fork.length - 1];
    ctx.fillStyle = last.fatal ? PALETTE.redLight : PALETTE.muted;
    ctx.font = `bold 10px ${FONT_MONO}`;
    ctx.fillText(`${last.fuelAfter}KG`, fx + 2, y + 31);
  } else {
    ctx.fillStyle = PALETTE.amber;
    ctx.font = `italic 11px ${FONT}`;
    ctx.fillText(`"${state.radio}"`, 680, y + 31);
  }

  // Key strip.
  ctx.fillStyle = '#0a1116';
  ctx.fillRect(0, 640 - 24, 1024, 24);
  ctx.font = `10px ${FONT}`;
  ctx.textAlign = 'left';
  const keys = state.keys ?? [];
  let kx = 10;
  for (const [k, label] of keys) {
    ctx.fillStyle = PALETTE.cream;
    ctx.fillText(k, kx, 640 - 9);
    const w = ctx.measureText(k).width;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(` ${label}`, kx + w, 640 - 9);
    kx += w + ctx.measureText(` ${label}`).width + 22;
    if (kx > 1000) break;
  }
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.amber;
  ctx.fillText(state.hint ?? '', 1014, 640 - 9);
}
