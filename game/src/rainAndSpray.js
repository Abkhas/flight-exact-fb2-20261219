// Rain and spray: slanted rain in three depths, spray thrown from the floats, prop wash
// and the flare smoke. All of it is seeded, so a frame is the same every time.

export function drawRain(ctx, intensity, time, wind, seed, lamps = []) {
  if (intensity <= 0) return;
  const slant = -0.55 + wind * 0.02;
  for (let layer = 0; layer < 3; layer += 1) {
    const count = Math.round(30 + intensity * 60 * (1 + layer * 0.5));
    const alpha = 0.10 + layer * 0.07;
    const len = 12 + layer * 16;
    ctx.strokeStyle = `rgba(220,236,240,${alpha.toFixed(3)})`;
    ctx.lineWidth = 0.6 + layer * 0.4;
    ctx.beginPath();
    for (let i = 0; i < count; i += 1) {
      const n = hash(seed + i * 17 + layer * 101);
      const x = ((n * 1200 + time * (140 + layer * 120)) % 1200) - 100;
      const y = ((hash(seed + i * 31 + layer) * 900 + time * (520 + layer * 260)) % 720) - 40;
      ctx.moveTo(x, y);
      ctx.lineTo(x + slant * len, y + len);
    }
    ctx.stroke();
  }

  // Rain catching the light: the streaks inside a lamp's reach burn warm and bright, so
  // the dark sides of the frame are not empty air.
  for (const lamp of lamps) {
    const n = Math.round(10 + lamp.r * 0.16);
    ctx.lineWidth = 1.1;
    for (let i = 0; i < n; i += 1) {
      const a = hash(seed + i * 7.3 + lamp.x * 0.11) * Math.PI * 2;
      const d = Math.sqrt(hash(seed + i * 3.1 + lamp.y * 0.07)) * lamp.r;
      const x = lamp.x + Math.cos(a) * d * 1.3;
      const y = lamp.y + Math.sin(a) * d * 0.8 + ((time * 240 + i * 43) % (lamp.r * 1.2));
      const fade = 1 - d / lamp.r;
      ctx.strokeStyle = `rgba(255,232,186,${(0.62 * fade * intensity).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + slant * 11, y + 11 + intensity * 5);
      ctx.stroke();
    }
  }
}

export function drawSpray(ctx, boat, time, power) {
  if (!boat) return;
  const n = Math.round(10 + power * 18);
  for (let i = 0; i < n; i += 1) {
    const t0 = (i / n) * 1.4 + time * 0.6;
    const spread = (hash(i * 3.3) - 0.5) * 90 * power;
    const lift = Math.sin((t0 % 1) * Math.PI) * (10 + power * 26);
    const x = boat.x + spread * (0.4 + (t0 % 1));
    const y = boat.y + 12 - lift;
    const r = 1 + hash(i * 7.7) * 3.2 * (1 - (t0 % 1) * 0.5);
    ctx.fillStyle = `rgba(246,232,200,${(0.5 - (t0 % 1) * 0.35).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawPropWash(ctx, x, y, r, time) {
  ctx.save();
  ctx.globalAlpha = 0.12;
  ctx.fillStyle = '#f6e8c8';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.ellipse(x, y + i * 4, r * (1 + i * 0.25), r * 0.22 * (1 + i * 0.2), Math.sin(time + i) * 0.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawFlare(ctx, x, y, life) {
  ctx.save();
  ctx.globalAlpha = 0.85 * (1 - life * 0.5);
  const g = ctx.createRadialGradient(x, y, 0, x, y, 26);
  g.addColorStop(0, 'rgba(255,210,120,0.95)');
  g.addColorStop(0.4, 'rgba(226,102,77,0.55)');
  g.addColorStop(1, 'rgba(226,102,77,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f6e8c8';
  ctx.beginPath();
  ctx.arc(x, y - 2, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawLightning(ctx, x, y, seed, t) {
  ctx.save();
  ctx.strokeStyle = `rgba(246,240,220,${0.55 + Math.sin(t * 40) * 0.25})`;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x, y);
  let cx = x;
  let cy = y;
  for (let i = 0; i < 9; i += 1) {
    cx += (hash(seed + i) - 0.5) * 34;
    cy += 18 + hash(seed + i * 3) * 16;
    ctx.lineTo(cx, cy);
  }
  ctx.stroke();
  ctx.strokeStyle = 'rgba(246,240,220,0.22)';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();
}

function hash(n) {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
}
