// The HUD: the top bar, the mission strip, the goals card, the systems card, the ladder
// badge, the radio box and the four screens (title, turnaround, debrief, pause). Every
// number comes from the state it is handed; nothing here is a picture of a number.

import { PALETTE, FONT, FONT_MONO, VIEW } from './config.js';

const W = VIEW.width;
const H = VIEW.height;

function panel(ctx, x, y, w, h, opts = {}) {
  ctx.save();
  ctx.fillStyle = opts.fill ?? 'rgba(9,22,33,0.86)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = opts.edge ?? 'rgba(201,163,92,0.55)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  // Corner ticks: a plate, not a box.
  ctx.strokeStyle = opts.edge ?? 'rgba(201,163,92,0.55)';
  ctx.beginPath();
  for (const [cx, cy, dx, dy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) {
    ctx.moveTo(cx + dx * 7, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + dy * 7);
  }
  ctx.stroke();
  ctx.restore();
}

function label(ctx, text, x, y, opts = {}) {
  ctx.save();
  ctx.fillStyle = opts.color ?? PALETTE.amber;
  ctx.font = `${opts.weight ?? 'bold'} ${opts.size ?? 10}px ${opts.mono ? FONT_MONO : FONT}`;
  ctx.textAlign = opts.align ?? 'left';
  if (opts.spacing) ctx.letterSpacing = `${opts.spacing}px`;
  ctx.fillText(text, x, y);
  ctx.restore();
}

function big(ctx, text, x, y, size, opts = {}) {
  ctx.save();
  ctx.fillStyle = opts.color ?? PALETTE.cream;
  ctx.font = `bold ${size}px ${FONT_MONO}`;
  ctx.textAlign = opts.align ?? 'left';
  ctx.fillText(text, x, y);
  ctx.restore();
}

export function drawBar(ctx, x, y, w, h, value, max, opts = {}) {
  ctx.save();
  ctx.fillStyle = 'rgba(6,14,20,0.9)';
  ctx.fillRect(x, y, w, h);
  const f = Math.max(0, Math.min(1, value / max));
  const color = opts.color ?? (f > 0.6 ? PALETTE.green : f > 0.3 ? PALETTE.yellow : PALETTE.redLight);
  ctx.fillStyle = color;
  ctx.fillRect(x + 1, y + 1, (w - 2) * f, h - 2);
  // Segment notches, so the bar reads as a gauge.
  ctx.strokeStyle = 'rgba(6,14,20,0.55)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 10; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x + (w * i) / 10, y + 1);
    ctx.lineTo(x + (w * i) / 10, y + h - 1);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(201,163,92,0.35)';
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.restore();
}

export function drawTopBar(ctx, s) {
  ctx.save();
  const g = ctx.createLinearGradient(0, 0, 0, 58);
  g.addColorStop(0, 'rgba(6,14,24,0.96)');
  g.addColorStop(1, 'rgba(11,28,51,0.92)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 58);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.moveTo(0, 58.5);
  ctx.lineTo(W, 58.5);
  ctx.stroke();

  // The boat's name plate.
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 22px ${FONT}`;
  ctx.fillText('LAST LANTERN AIRLIFT', 18, 30);
  ctx.fillStyle = PALETTE.amber;
  ctx.font = `bold 10px ${FONT}`;
  ctx.letterSpacing = '2px';
  ctx.fillText('LINH HAI AU 07  ·  HA LONG BAY', 19, 47);
  ctx.letterSpacing = '0px';

  // The three numbers the pilot flies by, big enough to read from the back of the boat.
  const cols = [
    { k: 'SPEED', v: `${Math.round(s.speed)}`, u: 'KT' },
    { k: 'ALT', v: `${Math.round(s.alt)}`, u: 'FT' },
    { k: 'HDG', v: String(Math.round(s.heading)).padStart(3, '0'), u: '°' }
  ];
  cols.forEach((c, i) => {
    const x = 300 + i * 118;
    label(ctx, c.k, x, 16, { size: 9, color: PALETTE.muted, spacing: 1.5 });
    ctx.fillStyle = PALETTE.cream;
    ctx.font = `bold 27px ${FONT_MONO}`;
    ctx.fillText(c.v, x, 45);
    const w = ctx.measureText(c.v).width;
    ctx.fillStyle = PALETTE.amber;
    ctx.font = `bold 11px ${FONT}`;
    ctx.fillText(c.u, x + w + 4, 44);
  });

  // Right: score, sortie and the landfall clock.
  ctx.textAlign = 'right';
  label(ctx, 'SCORE', W - 18, 16, { size: 9, color: PALETTE.muted, align: 'right', spacing: 1.5 });
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 21px ${FONT_MONO}`;
  ctx.fillText(String(s.score).padStart(6, '0'), W - 18, 39);
  label(ctx, `SORTIE ${s.sortie}/${s.sortieTotal}  ${s.sortieName}`, W - 18, 52, { size: 9, color: PALETTE.amber, align: 'right', spacing: 1 });

  // Landfall clock, left of the score.
  const cx = 690;
  label(ctx, 'LANDFALL', cx, 16, { size: 9, color: PALETTE.muted, spacing: 1.5 });
  ctx.fillStyle = s.landfall < 10 ? PALETTE.redLight : PALETTE.cream;
  ctx.font = `bold 21px ${FONT_MONO}`;
  ctx.fillText(s.landfallText, cx, 39);
  ctx.restore();
}

export function drawMissionStrip(ctx, s) {
  ctx.save();
  ctx.fillStyle = 'rgba(6,16,26,0.82)';
  ctx.fillRect(0, 58, W, 26);
  ctx.strokeStyle = 'rgba(201,163,92,0.3)';
  ctx.beginPath();
  ctx.moveTo(0, 84.5);
  ctx.lineTo(W, 84.5);
  ctx.stroke();

  const items = [
    ['PHASE', `${s.phase}/3`, PALETTE.cream],
    ['FRONT', s.frontName, PALETTE.cream],
    ['GUST', `${s.gust} KT`, s.gust >= 28 ? PALETTE.redLight : PALETTE.cream],
    ['WALL', `${s.wall.toFixed(1)} NM`, s.wall <= 3 ? PALETTE.redLight : PALETTE.cream],
    ['LANE', `${s.laneDone}/${s.laneTotal}`, PALETTE.cream],
    ['RUNWAY', '27', PALETTE.cream]
  ];
  let x = 18;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  for (const [k, v, c] of items) {
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `bold 9px ${FONT}`;
    ctx.fillText(k, x, 76);
    const kw = ctx.measureText(k).width;
    ctx.fillStyle = c;
    ctx.font = `bold 13px ${FONT_MONO}`;
    ctx.fillText(v, x + kw + 6, 76);
    x += kw + 6 + ctx.measureText(v).width + 26;
  }
  // Right end: the ladder and the BINGO call.
  ctx.textAlign = 'right';
  label(ctx, 'LADDER', W - 200, 76, { size: 9, color: PALETTE.muted, align: 'right', spacing: 1.4 });
  ctx.fillStyle = PALETTE.amber;
  ctx.font = `bold 13px ${FONT}`;
  ctx.fillText(`${s.ladder} x${s.ladderMult}`, W - 18, 74);
  if (s.bingo) {
    ctx.fillStyle = PALETTE.red;
    ctx.fillRect(W - 250, 63, 58, 17);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = `bold 10px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('BINGO', W - 221, 75);
  }
  ctx.restore();
}

export function drawGoals(ctx, x, y, w, s) {
  const h = 34 + s.goals.length * 25;
  panel(ctx, x, y, w, h);
  label(ctx, 'SORTIE GOALS', x + 12, y + 20, { size: 9, spacing: 1.6 });
  ctx.save();
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 13px ${FONT_MONO}`;
  ctx.fillText(s.goalsText, x + w - 12, y + 21);
  ctx.restore();
  s.goals.forEach((goal, i) => {
    const gy = y + 34 + i * 25;
    ctx.save();
    ctx.strokeStyle = goal.done ? PALETTE.green : 'rgba(157,180,189,0.55)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(x + 12.5, gy + 1.5, 12, 12);
    if (goal.done) {
      ctx.strokeStyle = PALETTE.green;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + 15, gy + 8);
      ctx.lineTo(x + 18, gy + 11);
      ctx.lineTo(x + 23, gy + 4);
      ctx.stroke();
    }
    ctx.fillStyle = goal.done ? PALETTE.cream : PALETTE.muted;
    ctx.font = `${goal.done ? 'bold ' : ''}12px ${FONT}`;
    ctx.fillText(goal.text, x + 32, gy + 12);
    ctx.restore();
  });
  return h;
}

export function drawSystems(ctx, x, y, w, s) {
  const h = 172;
  panel(ctx, x, y, w, h);
  label(ctx, 'BOAT', x + 12, y + 20, { size: 9, spacing: 1.6 });

  const rows = [
    ['AIRFRAME', s.airframe],
    ['FLOATS', s.float],
    ['ENGINE', s.engine]
  ];
  rows.forEach(([name, v], i) => {
    const ry = y + 32 + i * 22;
    ctx.save();
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `10px ${FONT}`;
    ctx.fillText(name, x + 12, ry + 8);
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.cream;
    ctx.font = `bold 11px ${FONT_MONO}`;
    ctx.fillText(String(v), x + w - 12, ry + 8);
    ctx.restore();
    drawBar(ctx, x + 78, ry, w - 122, 8, v, 100, { color: v > 60 ? PALETTE.green : v > 30 ? PALETTE.yellow : PALETTE.redLight });
  });

  // Fuel.
  const fy = y + 100;
  ctx.save();
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `10px ${FONT}`;
  ctx.fillText('FUEL', x + 12, fy + 8);
  ctx.textAlign = 'right';
  ctx.fillStyle = s.fuelPercent < 15 ? PALETTE.redLight : PALETTE.cream;
  ctx.font = `bold 12px ${FONT_MONO}`;
  ctx.fillText(`${s.fuelPercent}%  ${s.fuelKg}KG`, x + w - 12, fy + 8);
  ctx.restore();
  drawBar(ctx, x + 78, fy, w - 122, 8, s.fuelPercent, 100, { color: s.fuelPercent < 15 ? PALETTE.redLight : PALETTE.amber });

  // Rescued and refits.
  ctx.save();
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `10px ${FONT}`;
  ctx.fillText('RESCUED', x + 12, y + 134);
  ctx.fillText('REFITS', x + 12, y + 154);
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 13px ${FONT_MONO}`;
  ctx.fillText(`${s.rescued}/${s.rescuedTotal}`, x + w - 12, y + 135);
  ctx.fillText(`${s.refits}/${s.refitMax}`, x + w - 12, y + 155);
  ctx.restore();
  return h;
}

export function drawRadioBox(ctx, x, y, w, line, who) {
  panel(ctx, x, y, w, 52, { fill: 'rgba(10,21,32,0.92)' });
  ctx.save();
  ctx.fillStyle = PALETTE.amber;
  ctx.font = `bold 10px ${FONT}`;
  ctx.letterSpacing = '1.5px';
  ctx.fillText(`RADIO  ${who}`, x + 12, y + 18);
  ctx.letterSpacing = '0px';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `italic 13px ${FONT}`;
  const words = line.split(' ');
  let l1 = '';
  let l2 = '';
  for (const word of words) {
    const test = l1 ? `${l1} ${word}` : word;
    if (ctx.measureText(test).width > w - 26) l2 = l2 ? `${l2} ${word}` : word;
    else l1 = test;
  }
  ctx.fillText(l1, x + 12, y + 35);
  if (l2) ctx.fillText(l2, x + 12, y + 48);
  ctx.restore();
}

export function drawLadderBadge(ctx, x, y, s) {
  ctx.save();
  ctx.fillStyle = 'rgba(9,22,33,0.9)';
  ctx.fillRect(x, y, 168, 44);
  ctx.strokeStyle = PALETTE.amber;
  ctx.strokeRect(x + 0.5, y + 0.5, 167, 43);
  ctx.fillStyle = PALETTE.amber;
  ctx.font = `bold 17px ${FONT}`;
  ctx.fillText(s.label ?? s.ladder, x + 10, y + 22);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 11px ${FONT_MONO}`;
  ctx.fillText(`x${s.mult ?? s.ladderMult}`, x + 10, y + 37);
  // Four pips, lit to the grade.
  const grade = s.grade ?? s.ladderGrade ?? 0;
  for (let i = 0; i < 4; i += 1) {
    ctx.fillStyle = i <= grade ? PALETTE.amber : 'rgba(246,232,200,0.18)';
    ctx.fillRect(x + 92 + i * 18, y + 14, 12, 16);
  }
  ctx.restore();
}

export function drawForkPlaque(ctx, s, y = 396) {
  // One giant plate, low in the world: the two priced decisions, numbered, each with the
  // points it costs and the boat it costs. Built to read at a quarter size.
  const options = s.options ?? [];
  const w = 672;
  const x = (W - w) / 2;
  const rowH = 92;
  const h = options.length * rowH + 20;
  ctx.save();
  ctx.fillStyle = 'rgba(7,17,26,0.94)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  ctx.strokeStyle = 'rgba(242,163,60,0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (const [cx, cy, dx, dy] of [[x, y, 1, 1], [x + w, y, -1, 1], [x, y + h, 1, -1], [x + w, y + h, -1, -1]]) {
    ctx.moveTo(cx + dx * 12, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + dy * 12);
  }
  ctx.stroke();

  options.forEach((o, i) => {
    const ry = y + 10 + i * rowH;
    const picked = s.pick === i;
    // The number: a brass tab, big enough to survive a thumbnail.
    ctx.fillStyle = picked ? PALETTE.amber : 'rgba(201,163,92,0.22)';
    ctx.fillRect(x + 16, ry + 8, 56, 56);
    ctx.strokeStyle = PALETTE.amber;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 16.5, ry + 8.5, 55, 55);
    ctx.fillStyle = picked ? PALETTE.ink : PALETTE.cream;
    ctx.font = `bold 40px ${FONT_MONO}`;
    ctx.textAlign = 'center';
    ctx.fillText(String(o.n), x + 44, ry + 50);

    // The decision.
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.cream;
    ctx.font = `bold 34px ${FONT}`;
    ctx.fillText(o.title, x + 88, ry + 44);
    const tw = ctx.measureText(o.title).width;

    // The key that takes it, right after the word.
    if (o.key) {
      const kw = Math.max(24, ctx.measureText(o.key).width + 16);
      ctx.fillStyle = 'rgba(201,163,92,0.28)';
      ctx.fillRect(x + 100 + tw, ry + 22, kw, 24);
      ctx.strokeStyle = 'rgba(242,163,60,0.6)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 100.5 + tw, ry + 22.5, kw - 1, 23);
      ctx.fillStyle = PALETTE.amber;
      ctx.font = `bold 15px ${FONT_MONO}`;
      ctx.textAlign = 'center';
      ctx.fillText(o.key, x + 100 + tw + kw / 2, ry + 39);
      ctx.textAlign = 'left';
    }

    // The cost, right, in points.
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.redLight;
    ctx.font = `bold 40px ${FONT_MONO}`;
    ctx.fillText(`${o.price}`, x + w - 96, ry + 44);
    ctx.fillStyle = PALETTE.amber;
    ctx.font = `bold 16px ${FONT}`;
    ctx.fillText('PTS', x + w - 20, ry + 43);

    // The loss line: the HUD's own numbers, before and after, and what it risks.
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.cream;
    ctx.font = `bold 22px ${FONT_MONO}`;
    ctx.fillText(String(o.loss ?? o.text ?? '').toUpperCase(), x + 88, ry + 76);
    ctx.textAlign = 'right';
    ctx.fillStyle = o.fatal ? PALETTE.redLight : PALETTE.amber;
    ctx.font = `bold 18px ${FONT}`;
    ctx.fillText(String(o.verdict ?? '').toUpperCase(), x + w - 20, ry + 75);

    if (i < options.length - 1) {
      ctx.fillStyle = 'rgba(201,163,92,0.3)';
      ctx.fillRect(x + 16, ry + rowH - 2, w - 32, 1);
    }
  });
  ctx.restore();
}

export function drawCountsStrip(ctx, counts) {
  // The sheet's counts, in one band along the foot of the frame.
  const parts = counts.map(([value, name]) => [`${value} ${name}`, name]);
  ctx.save();
  ctx.font = `bold 24px ${FONT}`;
  const dot = 16;
  let total = 0;
  parts.forEach(([text], i) => {
    total += ctx.measureText(text).width;
    if (i < parts.length - 1) total += dot;
  });
  let x = (W - total) / 2;
  ctx.fillStyle = 'rgba(5,12,20,0.9)';
  ctx.fillRect(0, H - 30, W, 30);
  ctx.strokeStyle = 'rgba(201,163,92,0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, H - 29.5);
  ctx.lineTo(W, H - 29.5);
  ctx.stroke();
  ctx.textAlign = 'left';
  parts.forEach(([text], i) => {
    ctx.fillStyle = PALETTE.cream;
    ctx.fillText(text, x, H - 10);
    x += ctx.measureText(text).width;
    if (i < parts.length - 1) {
      ctx.fillStyle = PALETTE.amber;
      ctx.fillText('·', x + dot / 2 - 3, H - 10);
      x += dot;
    }
  });
  ctx.restore();
}

export function drawTitleScreen(ctx, s) {
  const g = ctx.createRadialGradient(512, 300, 60, 512, 340, 760);
  g.addColorStop(0, 'rgba(6,14,24,0.25)');
  g.addColorStop(1, 'rgba(4,10,18,0.92)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 54px ${FONT}`;
  ctx.letterSpacing = '5px';
  ctx.fillText('LAST LANTERN AIRLIFT', 512, 210);
  ctx.letterSpacing = '0px';
  ctx.fillStyle = PALETTE.amber;
  ctx.font = `bold 14px ${FONT}`;
  ctx.fillText('NINE SORTIES · HA LONG BAY · TYPHOON No. 9', 512, 240);

  ctx.fillStyle = PALETTE.cream;
  ctx.font = `italic 15px ${FONT}`;
  ctx.fillText('Nine people are on the piers. The wall makes landfall in two hours.', 512, 280);

  // A brass plate with the controls.
  panel(ctx, 232, 306, 560, 150);
  ctx.fillStyle = PALETTE.amber;
  ctx.font = `bold 10px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('FLYING', 252, 330);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `12px ${FONT_MONO}`;
  const left = ['W/S  THROTTLE', 'A/D  TURN', 'R/F  TRIM', 'SPACE  FLAPS', 'G  GEAR'];
  const right = ['C  CHART', 'B  BINGO', 'X  WAVE OFF', '1/2  CAMERA', 'P  PAUSE'];
  left.forEach((t, i) => ctx.fillText(t, 252, 350 + i * 20));
  right.forEach((t, i) => ctx.fillText(t, 470, 350 + i * 20));
  ctx.fillStyle = PALETTE.amber;
  ctx.font = `bold 10px ${FONT}`;
  ctx.fillText('RAMP', 690, 330);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `12px ${FONT_MONO}`;
  ctx.fillText('1/2/3  PICK', 690, 350);
  ctx.fillText('ENTER  GO', 690, 370);
  ctx.fillText('S  SAVE', 690, 390);
  ctx.fillText('ESC  BACK', 690, 410);

  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.amber;
  ctx.font = `bold 16px ${FONT}`;
  ctx.fillText('PRESS ENTER TO FLY', 512, 500);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `11px ${FONT}`;
  ctx.fillText(`seed ${s.seed}   ·   board ${s.board}   ·   ${s.best}`, 512, 524);
  ctx.restore();
}

export function drawTurnaroundScreen(ctx, s) {
  // The ramp stays in frame: a band of shade behind the board, not a black sheet.
  const shade = ctx.createLinearGradient(0, 0, 0, 430);
  shade.addColorStop(0, 'rgba(4,10,16,0.88)');
  shade.addColorStop(1, 'rgba(4,10,16,0.55)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, W, 430);

  ctx.save();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 40px ${FONT}`;
  ctx.fillText('TURNAROUND', 40, 56);
  ctx.fillStyle = PALETTE.amber;
  ctx.font = `bold 17px ${FONT}`;
  ctx.letterSpacing = '2px';
  ctx.fillText('PICK 1 OF 3', 42, 84);
  ctx.letterSpacing = '0px';

  // The clock and the board.
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 44px ${FONT_MONO}`;
  ctx.fillText(`${s.minutes} MIN`, W - 40, 56);
  ctx.fillStyle = PALETTE.amber;
  ctx.font = `bold 17px ${FONT}`;
  ctx.fillText(`BOARD ${s.board}   NEXT ${s.next}`, W - 40, 84);
  ctx.textAlign = 'left';

  // Three cards, each priced in points and in clock.
  const cw = 300;
  s.cards.forEach((card, i) => {
    const x = 40 + i * (cw + 22);
    const y = 104;
    panel(ctx, x, y, cw, 196, { fill: 'rgba(10,24,36,0.97)', edge: i === s.pick ? PALETTE.amber : 'rgba(201,163,92,0.5)' });
    if (i === s.pick) {
      ctx.strokeStyle = PALETTE.amber;
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 1.5, y + 1.5, cw - 3, 193);
    }
    ctx.fillStyle = i === s.pick ? PALETTE.amber : 'rgba(201,163,92,0.25)';
    ctx.fillRect(x + 14, y + 14, 40, 40);
    ctx.fillStyle = i === s.pick ? PALETTE.ink : PALETTE.cream;
    ctx.font = `bold 30px ${FONT_MONO}`;
    ctx.textAlign = 'center';
    ctx.fillText(`${i + 1}`, x + 34, y + 44);
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.cream;
    ctx.font = `bold 32px ${FONT}`;
    ctx.fillText(card.title, x + 64, y + 44);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `bold 16px ${FONT}`;
    ctx.fillText(card.sub, x + 14, y + 76);

    // From -> to.
    ctx.fillStyle = PALETTE.cream;
    ctx.font = `bold 40px ${FONT_MONO}`;
    ctx.fillText(String(card.from), x + 14, y + 130);
    ctx.fillStyle = PALETTE.amber;
    ctx.font = `bold 30px ${FONT_MONO}`;
    ctx.fillText('→', x + 118, y + 128);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = `bold 40px ${FONT_MONO}`;
    ctx.fillText(String(card.to), x + 156, y + 130);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `bold 13px ${FONT}`;
    ctx.fillText(card.unit, x + 14, y + 150);

    // Cost and loss: points off the score, minutes off the clock.
    ctx.fillStyle = PALETTE.redLight;
    ctx.font = `bold 30px ${FONT_MONO}`;
    ctx.fillText(`${card.price}`, x + 14, y + 184);
    ctx.fillStyle = PALETTE.amber;
    ctx.font = `bold 14px ${FONT}`;
    ctx.fillText('PTS', x + 80, y + 183);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = `bold 30px ${FONT_MONO}`;
    ctx.fillText(`${card.minutes}`, x + 136, y + 184);
    ctx.fillStyle = PALETTE.amber;
    ctx.font = `bold 14px ${FONT}`;
    ctx.fillText('MIN', x + 202, y + 183);
  });

  // Boat state under the cards.
  panel(ctx, 40, 314, 944, 66, { fill: 'rgba(8,20,30,0.95)' });
  const stats = [
    ['AIRFRAME', `${s.airframe}`],
    ['FLOATS', `${s.float}`],
    ['ENGINE', `${s.engine}`],
    ['FUEL', `${s.fuelPercent}%  ${s.fuelKg}KG`],
    ['REFITS', `${s.refits}/${s.refitMax}`],
    ['CREW', `${s.rescued}/9`]
  ];
  stats.forEach(([k, v], i) => {
    const x = 64 + i * 157;
    label(ctx, k, x, 334, { size: 12, color: PALETTE.muted, spacing: 1.4 });
    ctx.fillStyle = PALETTE.cream;
    ctx.font = `bold 26px ${FONT_MONO}`;
    ctx.fillText(v, x, 366);
  });

  // Key strip.
  ctx.fillStyle = PALETTE.amber;
  ctx.font = `bold 20px ${FONT}`;
  ctx.fillText('1/2/3 PICK      ENTER CONFIRM      S SAVE      ESC BACK', 40, 406);
  ctx.restore();
}

export function drawDebriefScreen(ctx, s) {
  ctx.fillStyle = 'rgba(4,10,16,0.62)';
  ctx.fillRect(0, 0, W, H);

  panel(ctx, 30, 26, 964, 578, { fill: 'rgba(9,21,32,0.96)' });

  ctx.save();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 44px ${FONT}`;
  ctx.fillText(s.headline, 54, 74);
  ctx.fillStyle = PALETTE.amber;
  ctx.font = `bold 18px ${FONT}`;
  ctx.letterSpacing = '2px';
  ctx.fillText(s.subline, 55, 100);
  ctx.letterSpacing = '0px';
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 42px ${FONT_MONO}`;
  ctx.fillText(String(s.score), 966, 74);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `bold 14px ${FONT}`;
  ctx.fillText('SCORE', 966, 96);
  ctx.textAlign = 'left';

  // The touchdown graph: sink rate against time, graded.
  const gx = 54;
  const gy = 124;
  const gw = 400;
  const gh = 150;
  ctx.fillStyle = 'rgba(5,13,20,0.9)';
  ctx.fillRect(gx, gy, gw, gh);
  ctx.strokeStyle = 'rgba(157,180,189,0.25)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i += 1) {
    const y = gy + (gh * i) / 4;
    ctx.beginPath();
    ctx.moveTo(gx, y);
    ctx.lineTo(gx + gw, y);
    ctx.stroke();
    ctx.fillStyle = 'rgba(157,180,189,0.75)';
    ctx.font = `9px ${FONT_MONO}`;
    ctx.fillText(`${320 - i * 80}`, gx + 4, y + 10);
  }
  ctx.fillStyle = PALETTE.amber;
  ctx.font = `bold 10px ${FONT}`;
  ctx.fillText('TOUCHDOWN  FPM SINK', gx, gy - 6);

  const pts = s.graph;
  ctx.strokeStyle = PALETTE.amber;
  ctx.lineWidth = 2;
  ctx.beginPath();
  pts.forEach((p, i) => {
    const x = gx + 12 + p.x * (gw - 24);
    const y = gy + 8 + p.y * (gh - 16);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  pts.forEach((p) => {
    const x = gx + 12 + p.x * (gw - 24);
    const y = gy + 8 + p.y * (gh - 16);
    ctx.fillStyle = p.grade === 'GREASER' ? PALETTE.green : p.grade === 'HARD' ? PALETTE.redLight : PALETTE.cream;
    ctx.beginPath();
    ctx.arc(x, y, p.last ? 5 : 3.2, 0, Math.PI * 2);
    ctx.fill();
  });

  // The last touchdown, called.
  const lx = 486;
  label(ctx, 'LAST TOUCHDOWN', lx, gy - 6, { size: 10, spacing: 1.4 });
  ctx.fillStyle = PALETTE.green;
  ctx.font = `bold 48px ${FONT}`;
  ctx.fillText(s.grade, lx, gy + 36);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 16px ${FONT_MONO}`;
  ctx.fillText(`SINK ${s.sink} FPM   SPEED ${s.touchSpeed} KT`, lx, gy + 62);
  ctx.fillStyle = PALETTE.amber;
  ctx.font = `bold 14px ${FONT_MONO}`;
  ctx.fillText(`RECORDER ${s.code}`, lx, gy + 84);

  // The four bars: rings, clean, fuel, damage.
  const rows = [
    ['RINGS', s.rings, 100],
    ['CLEAN', s.clean, 100],
    ['FUEL', s.fuel, 100],
    ['DAMAGE', s.damage, 100]
  ];
  rows.forEach(([name, v, max], i) => {
    const ry = gy + 100 + i * 20;
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `10px ${FONT}`;
    ctx.fillText(name, lx, ry + 8);
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.cream;
    ctx.font = `bold 11px ${FONT_MONO}`;
    ctx.fillText(String(v), lx + 190, ry + 8);
    ctx.textAlign = 'left';
    drawBar(ctx, lx + 62, ry, 110, 8, v, max, { color: name === 'DAMAGE' ? PALETTE.redLight : PALETTE.green });
  });

  // Feats.
  ctx.fillStyle = PALETTE.amber;
  ctx.font = `bold 10px ${FONT}`;
  ctx.fillText('FEATS', 54, 300);
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 13px ${FONT_MONO}`;
  ctx.fillText(s.featsText, 454, 300);
  ctx.textAlign = 'left';
  const feats = s.feats;
  feats.forEach((f, i) => {
    const fx = 54 + (i % 10) * 88;
    const fy = 312 + Math.floor(i / 10) * 32;
    ctx.fillStyle = f.earned ? PALETTE.amber : 'rgba(157,180,189,0.2)';
    ctx.fillRect(fx, fy, 80, 8);
    ctx.fillStyle = f.earned ? PALETTE.cream : 'rgba(157,180,189,0.45)';
    ctx.font = `9px ${FONT}`;
    const name = f.name.length > 15 ? `${f.name.slice(0, 14)}.` : f.name;
    ctx.fillText(name, fx, fy + 21);
  });

  // The radio's last word and the incident buttons.
  ctx.fillStyle = 'rgba(10,21,32,0.9)';
  ctx.fillRect(54, 404, 400, 54);
  ctx.fillStyle = PALETTE.amber;
  ctx.font = `bold 10px ${FONT}`;
  ctx.fillText(`RADIO  ${s.who}`, 66, 422);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `italic 13px ${FONT}`;
  ctx.fillText(s.radio, 66, 442);

  ctx.fillStyle = PALETTE.muted;
  ctx.font = `10px ${FONT}`;
  ctx.fillText('INCIDENT', 54, 486);
  s.buttons.forEach((b, i) => {
    const bx = 54 + i * 132;
    ctx.fillStyle = 'rgba(12,28,40,0.95)';
    ctx.fillRect(bx, 496, 122, 34);
    ctx.strokeStyle = 'rgba(201,163,92,0.6)';
    ctx.strokeRect(bx + 0.5, 496.5, 121, 33);
    ctx.fillStyle = PALETTE.amber;
    ctx.font = `bold 10px ${FONT_MONO}`;
    ctx.fillText(b.key, bx + 10, 518);
    ctx.fillStyle = PALETTE.cream;
    ctx.font = `bold 11px ${FONT}`;
    ctx.fillText(b.label, bx + 44, 518);
  });

  // Sortie board on the right.
  const bx = 600;
  const by = 430;
  ctx.fillStyle = PALETTE.amber;
  ctx.font = `bold 10px ${FONT}`;
  ctx.fillText('SORTIE BOARD', bx, by - 12);
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `10px ${FONT_MONO}`;
  ctx.fillText(`SEED ${s.seed}`, 966, by - 12);
  ctx.textAlign = 'left';
  s.board.forEach((row, i) => {
    const ry = by + 6 + i * 19;
    ctx.fillStyle = row.grade ? PALETTE.cream : PALETTE.muted;
    ctx.font = `${row.current ? 'bold ' : ''}11px ${FONT_MONO}`;
    ctx.fillText(`${row.n}  ${row.name}`, bx, ry);
    ctx.textAlign = 'right';
    ctx.fillStyle = row.grade ? PALETTE.green : PALETTE.muted;
    ctx.font = `11px ${FONT_MONO}`;
    ctx.fillText(row.grade ?? '—', 966, ry);
    ctx.textAlign = 'left';
  });
  ctx.restore();
}

export function drawPauseScreen(ctx) {
  ctx.fillStyle = 'rgba(4,10,16,0.7)';
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.cream;
  ctx.font = `bold 44px ${FONT}`;
  ctx.fillText('PAUSED', 512, 300);
  ctx.fillStyle = PALETTE.amber;
  ctx.font = `bold 13px ${FONT}`;
  ctx.fillText('P  RESUME      R  RESTART      ESC  TITLE', 512, 336);
  ctx.restore();
}
