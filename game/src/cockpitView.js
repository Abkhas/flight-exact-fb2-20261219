// The cockpit: the windscreen frame, the wipers, the rain on the glass, the lane ring
// ahead, the checklist card and the downdraught marker. No scene is faked: it all sits
// over the same projected bay.

import { PALETTE, FONT, FONT_MONO } from './config.js';
import { drawDial } from './dialRenderer.js';

export function drawCockpitFrame(ctx, state, time) {
  // The sill and the two pillars, dark with a brass edge.
  ctx.save();
  ctx.fillStyle = '#1a2a31';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(70, 0);
  ctx.quadraticCurveTo(40, 180, 96, 400);
  ctx.lineTo(0, 470);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(1024, 0);
  ctx.lineTo(954, 0);
  ctx.quadraticCurveTo(984, 180, 928, 400);
  ctx.lineTo(1024, 470);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(201,163,92,0.4)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(70, 0);
  ctx.quadraticCurveTo(40, 180, 96, 400);
  ctx.moveTo(954, 0);
  ctx.quadraticCurveTo(984, 180, 928, 400);
  ctx.stroke();
  ctx.restore();

  // Rain on the glass, and the two wipers.
  ctx.save();
  ctx.globalAlpha = 0.5;
  for (let i = 0; i < 90; i += 1) {
    const n = hash(i * 5.3 + 2);
    const x = 100 + n * 820;
    const y = 40 + hash(i * 2.1) * 330;
    const trail = ((time * 60 + i * 37) % 120);
    ctx.strokeStyle = 'rgba(220,236,240,0.35)';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(x, y + trail);
    ctx.lineTo(x + 2, y + trail + 7);
    ctx.stroke();
  }
  ctx.restore();

  // Wipers parked low.
  ctx.strokeStyle = 'rgba(10,15,18,0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(250, 400);
  ctx.lineTo(190, 300);
  ctx.moveTo(770, 400);
  ctx.lineTo(840, 300);
  ctx.stroke();

  // The panel under the windscreen: dark, worn, with a brass lip.
  const panelGrad = ctx.createLinearGradient(0, 430, 0, 640);
  panelGrad.addColorStop(0, '#1d3038');
  panelGrad.addColorStop(0.3, '#152630');
  panelGrad.addColorStop(1, '#0b161d');
  ctx.fillStyle = panelGrad;
  ctx.fillRect(0, 430, 1024, 210);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.moveTo(0, 430.5);
  ctx.lineTo(1024, 430.5);
  ctx.stroke();
  // A rivet line along the lip.
  ctx.fillStyle = 'rgba(201,163,92,0.35)';
  for (let x = 24; x < 1024; x += 48) {
    ctx.beginPath();
    ctx.arc(x, 438, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawChecklist(ctx, x, y, items, opts = {}) {
  // The card the pilot clips to the sill. opts.size lets a shot read at a quarter scale.
  const s = opts.size ?? 10;
  const rowH = Math.round(s * 1.7);
  ctx.save();
  ctx.font = `${s}px ${FONT_MONO}`;
  let w = 0;
  for (const it of items) w = Math.max(w, ctx.measureText(`${it.done ? 'OK ' : '.. '} ${it.text}`).width);
  w = Math.round(Math.max(214, w + 34));
  const titleH = Math.round(s * 2.2);
  ctx.fillStyle = 'rgba(246,232,200,0.92)';
  ctx.fillRect(x, y, w, titleH + 8 + items.length * rowH);
  ctx.fillStyle = '#2c2415';
  ctx.font = `bold ${Math.round(s * 1.1)}px ${FONT}`;
  ctx.fillText('FINAL APPROACH', x + 10, y + Math.round(s * 1.5));
  ctx.font = `${s}px ${FONT_MONO}`;
  items.forEach((it, i) => {
    ctx.fillStyle = it.done ? '#2f6b3a' : '#6b5230';
    ctx.fillText(`${it.done ? 'OK ' : '.. '} ${it.text}`, x + 10, y + titleH + 6 + i * rowH);
  });
  ctx.restore();
}

export function drawLaneRing(ctx, x, y, r, number, state) {
  ctx.save();
  ctx.strokeStyle = state === 'threaded' ? 'rgba(125,194,122,0.9)' : 'rgba(242,163,60,0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(246,232,200,0.25)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.62, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 18px ${FONT_MONO}`;
  ctx.textAlign = 'center';
  ctx.fillText(String(number), x, y + 6);
  ctx.textAlign = 'left';
  ctx.restore();
}

export function drawGoAround(ctx, x, y, fpm, card) {
  // The wave off, priced the way the plaque prices it: points, fuel, and the risk.
  ctx.save();
  ctx.fillStyle = 'rgba(200,64,47,0.92)';
  ctx.fillRect(x, y, 232, 52);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 13px ${FONT}`;
  ctx.fillText('GO AROUND', x + 12, y + 20);
  ctx.font = `11px ${FONT_MONO}`;
  ctx.fillText(`${card?.key ?? 'X'}  ${fpm} fpm  ${card?.price ?? 0} PTS`, x + 12, y + 40);
  ctx.restore();
}

export function drawDowndraught(ctx, x, y, sink) {
  ctx.save();
  ctx.strokeStyle = 'rgba(226,102,77,0.85)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    const ox = x + i * 14;
    ctx.beginPath();
    ctx.moveTo(ox, y - 26);
    ctx.lineTo(ox, y + 26);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(ox - 4, y + 20);
    ctx.lineTo(ox, y + 27);
    ctx.lineTo(ox + 4, y + 20);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 11px ${FONT_MONO}`;
  ctx.textAlign = 'center';
  ctx.fillText(`${sink} fpm`, x + 14, y + 44);
  ctx.textAlign = 'left';
  ctx.restore();
}

export function drawCockpitGauges(ctx, state) {
  const cy = 540;
  const r = 40;
  drawDial(ctx, 330, cy, r, { label: 'SPEED KT', value: state.speed, min: 0, max: 160, red: 0.87 });
  drawDial(ctx, 432, cy, r, { label: 'ALT FT', value: state.alt, min: 0, max: 600 });
  drawDial(ctx, 534, cy, r, { label: 'HDG', value: state.heading, min: 0, max: 360 });

  // The compass card, swung to the heading.
  ctx.save();
  ctx.translate(852, 572);
  ctx.fillStyle = '#0b1419';
  ctx.beginPath();
  ctx.arc(0, 0, 54, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(201,163,92,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 54, 0, Math.PI * 2);
  ctx.stroke();
  ctx.rotate(-(state.heading * Math.PI) / 180);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 9px ${FONT}`;
  ctx.textAlign = 'center';
  for (const [t, a] of [['N', 0], ['E', 90], ['S', 180], ['W', 270]]) {
    ctx.save();
    ctx.rotate((a * Math.PI) / 180);
    ctx.fillText(t, 0, -40);
    ctx.restore();
  }
  ctx.strokeStyle = 'rgba(246,232,200,0.5)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 24; i += 1) {
    ctx.rotate(Math.PI / 12);
    ctx.beginPath();
    ctx.moveTo(0, -48);
    ctx.lineTo(0, -44);
    ctx.stroke();
  }
  ctx.restore();
  ctx.save();
  ctx.fillStyle = PALETTE.amber;
  ctx.beginPath();
  ctx.moveTo(852, 522);
  ctx.lineTo(846, 534);
  ctx.lineTo(858, 534);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // The throttle quadrant.
  ctx.save();
  ctx.fillStyle = '#0b1419';
  ctx.fillRect(694, 510, 46, 104);
  ctx.strokeStyle = 'rgba(201,163,92,0.4)';
  ctx.strokeRect(694.5, 510.5, 45, 103);
  const lever = 606 - state.throttle * 80;
  ctx.fillStyle = PALETTE.cream;
  ctx.fillRect(704, lever, 26, 7);
  ctx.fillStyle = PALETTE.amber;
  ctx.fillRect(704, lever + 1.5, 26, 2);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `8px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('THR', 717, 618);
  ctx.restore();

  // The engine and fuel strip beside the dials.
  ctx.save();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 12px ${FONT_MONO}`;
  ctx.fillText(`THROTTLE ${Math.round(state.throttle * 100)}`, 616, cy - 22);
  ctx.fillText(`FUEL ${state.fuelPercent}%`, 616, cy - 2);
  ctx.fillStyle = PALETTE.amber;
  ctx.font = `bold 13px ${FONT}`;
  ctx.fillText(state.ladderLabel, 616, cy + 20);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `10px ${FONT}`;
  ctx.fillText('LINH HAI AU 07', 616, cy + 38);
  ctx.restore();

  // The panel header and the turn coordinator, so the panel reads as a panel.
  ctx.save();
  ctx.fillStyle = 'rgba(246,232,200,0.12)';
  ctx.fillRect(0, 430, 1024, 22);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 11px ${FONT}`;
  ctx.fillText('LINH HAI AU 07   ·   FINAL APPROACH   ·   RUNWAY 27', 24, 446);
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.amber;
  ctx.fillText('LAST LANTERN AIRLIFT', 1000, 446);
  ctx.restore();

  // Turn coordinator: the ball and the needle.
  ctx.save();
  ctx.fillStyle = '#0b1419';
  ctx.fillRect(862, 456, 96, 40);
  ctx.strokeStyle = 'rgba(201,163,92,0.4)';
  ctx.strokeRect(862.5, 456.5, 95, 39);
  ctx.strokeStyle = PALETTE.cream;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(910, 464);
  ctx.lineTo(910, 488);
  ctx.stroke();
  ctx.fillStyle = '#f6e8c8';
  ctx.beginPath();
  ctx.arc(902 + Math.sin(state.heading * 0.1) * 6, 480, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Two annunciators: gear and the wall.
  const lights = [['GEAR', true, PALETTE.green], ['WALL', true, PALETTE.redLight], ['FUEL', false, PALETTE.amber], ['FLAPS', true, PALETTE.amber]];
  lights.forEach(([name, on, color], i) => {
    ctx.save();
    ctx.fillStyle = on ? color : '#1b2a30';
    ctx.fillRect(596 + i * 62, 458, 56, 18);
    ctx.fillStyle = on ? '#10161a' : 'rgba(200,215,215,0.4)';
    ctx.font = `bold 9px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(name, 624 + i * 62, 471);
    ctx.restore();
  });
}

function hash(n) {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
}
