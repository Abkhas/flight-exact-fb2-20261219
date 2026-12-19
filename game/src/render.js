// Drawing the bay and the boat. One camera, one projection: the sky, the sun, the wall,
// the karst, the sea, the piers and junks, the lane rings, then the flying boat with its
// spray and prop wash. Every shape is drawn here; no image is loaded.

import { VIEW, PALETTE, FONT } from './config.js';
import { horizonY, project } from './chaseCamera.js';
import { drawSea, drawWake } from './seaRenderer.js';
import { drawKarst, drawKarstArch } from './karstWorld.js';
import { drawRain, drawSpray, drawPropWash, drawLightning, drawFlare } from './rainAndSpray.js';
import { lighthouseSweep, sunHeight } from './rescueCast.js';

export function drawSky(ctx, cam, sun, dusk, time, seed) {
  const hy = horizonY(cam);
  const g = ctx.createLinearGradient(0, 0, 0, Math.max(120, hy));
  g.addColorStop(0, dusk > 0.6 ? '#101f38' : '#173350');
  g.addColorStop(0.45, dusk > 0.6 ? '#3a3550' : '#2a5f70');
  g.addColorStop(0.8, `rgb(${Math.round(150 + sun * 80)},${Math.round(120 + sun * 70)},${Math.round(90 + sun * 40)})`);
  g.addColorStop(1, `rgb(${Math.round(200 + sun * 40)},${Math.round(150 + sun * 60)},${Math.round(90 + sun * 30)})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, Math.max(0, hy) + 2);

  // The sun, low and wide over the karst.
  const sx = 640 - (cam.yaw - 277) * 7;
  const sy = hy - 26 - sun * 44;
  const halo = ctx.createRadialGradient(sx, sy, 0, sx, sy, 190);
  halo.addColorStop(0, 'rgba(255,226,160,0.95)');
  halo.addColorStop(0.25, 'rgba(242,163,60,0.45)');
  halo.addColorStop(1, 'rgba(242,163,60,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sx - 200, sy - 200, 400, 400);
  ctx.fillStyle = '#ffeec2';
  ctx.beginPath();
  ctx.arc(sx, sy, 17, 0, Math.PI * 2);
  ctx.fill();

  // High cloud, thin and streaked.
  for (let i = 0; i < 12; i += 1) {
    const n = hash(seed + i * 3);
    const x = ((n * 1200 - time * 3 + i * 61) % 1200) - 80;
    const y = 30 + hash(seed + i * 7) * (hy * 0.55);
    const w = 90 + hash(seed + i * 11) * 220;
    ctx.fillStyle = `rgba(${dusk > 0.5 ? '120,110,130' : '180,200,205'},${(0.05 + hash(seed + i) * 0.07).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(x, y, w, 6 + hash(seed + i * 5) * 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawWall(ctx, cam, front, time, seed) {
  const hy = horizonY(cam);
  const wallX = 640 + (1 - front.wall) * 190;
  // A soft, ragged leading edge: the wall is rain, not a black shape.
  const g = ctx.createLinearGradient(wallX - 150, 0, 1024, hy);
  g.addColorStop(0, 'rgba(12,26,38,0)');
  g.addColorStop(0.3, 'rgba(12,26,38,0.5)');
  g.addColorStop(0.62, 'rgba(10,22,33,0.86)');
  g.addColorStop(1, 'rgba(7,15,24,0.97)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(wallX - 160, -10);
  ctx.bezierCurveTo(wallX - 40, 50, wallX - 10, 120, wallX + 24, hy - 40);
  ctx.bezierCurveTo(wallX + 44, hy + 10, wallX + 20, hy + 26, wallX + 50, hy + 60);
  ctx.lineTo(1024, hy + 60);
  ctx.lineTo(1024, -10);
  ctx.closePath();
  ctx.fill();

  // A paler rim where the rain starts, so the edge reads as a storm wall.
  ctx.save();
  ctx.strokeStyle = 'rgba(190,210,214,0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(wallX - 150, -10);
  ctx.bezierCurveTo(wallX - 40, 50, wallX - 10, 120, wallX + 24, hy - 40);
  ctx.bezierCurveTo(wallX + 44, hy + 10, wallX + 20, hy + 26, wallX + 50, hy + 60);
  ctx.stroke();
  ctx.restore();

  // The wall's own rain, dense and slanted.
  ctx.save();
  ctx.globalAlpha = 0.3;
  ctx.strokeStyle = '#c4d8dc';
  for (let i = 0; i < 160; i += 1) {
    const x = wallX - 40 + hash(seed + i * 9) * (1024 - wallX + 60);
    const y = hash(seed + i * 4) * (hy + 60);
    ctx.lineWidth = 0.7 + hash(seed + i * 13) * 0.7;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 9 - hash(seed + i) * 6, y + 30 + hash(seed + i * 2) * 26);
    ctx.stroke();
  }
  ctx.restore();


  // The lightning inside the wall, once every few seconds.
  const strike = Math.floor(time / 3.1);
  if (time % 3.1 < 0.22) {
    drawLightning(ctx, wallX + 120 + hash(strike) * 120, 30 + hash(strike + 2) * 60, strike, time);
    ctx.fillStyle = `rgba(230,240,245,${(0.12 - (time % 3.1) * 0.4).toFixed(3)})`;
    ctx.fillRect(0, 0, 1024, 640);
  }
}

export function drawVillage(ctx, cam, bay, time) {
  const v = bay.village;
  const p = project({ x: v.x, y: 0, z: v.z }, cam);
  if (!p || p.depth < 20 || p.depth > 1200) return;
  const s = Math.min(2, 800 / p.depth);
  for (let i = 0; i < v.lights; i += 1) {
    const n = hash(v.z + i * 7.7);
    const x = p.x + (n - 0.5) * 90 * s;
    const y = p.y - 6 * s - hash(v.z + i * 3.1) * 14 * s;
    const flicker = 0.55 + Math.sin(time * 2.2 + i * 1.7) * 0.3;
    const g = ctx.createRadialGradient(x, y, 0, x, y, 14 * s);
    g.addColorStop(0, `rgba(255,214,130,${flicker})`);
    g.addColorStop(1, 'rgba(255,214,130,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 14 * s, y - 14 * s, 28 * s, 28 * s);
    ctx.fillStyle = '#ffd982';
    ctx.beginPath();
    ctx.arc(x, y, 1.2 * s, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawApproachLights(ctx, cam, cx, cz, heading, time) {
  // A lit water lane: two rows of amber edge lights, a white threshold bar and the
  // runway number, all at sea level.
  const rad = (heading * Math.PI) / 180;
  const at = (d, l) => project({
    x: cx + Math.sin(rad) * d + Math.cos(rad) * l,
    y: 0,
    z: cz + Math.cos(rad) * d - Math.sin(rad) * l
  }, cam);
  ctx.save();
  for (let i = 0; i < 16; i += 1) {
    const d = 70 + i * 30;
    const lat = 30 - i * 0.9;
    for (const side of [-1, 1]) {
      const p = at(d, lat * side);
      if (!p || p.depth < 4 || p.depth > 1400) continue;
      const r = Math.max(1.2, 7 * p.scale * 0.06);
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 4);
      g.addColorStop(0, 'rgba(255,214,130,0.95)');
      g.addColorStop(1, 'rgba(255,214,130,0)');
      ctx.fillStyle = g;
      ctx.fillRect(p.x - r * 4, p.y - r * 4, r * 8, r * 8);
      ctx.fillStyle = '#ffe7b0';
      ctx.beginPath();
      ctx.arc(p.x, p.y, r * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Threshold: a bar of white lights and the number.
  const t = at(70, 0);
  if (t && t.depth > 4) {
    const w = Math.max(20, 60 * t.scale * 0.08);
    ctx.fillStyle = 'rgba(246,244,232,0.9)';
    ctx.fillRect(t.x - w / 2, t.y - 1, w, 2.5);
    ctx.fillStyle = 'rgba(246,244,232,0.8)';
    ctx.font = `bold ${Math.max(8, Math.min(18, 20 * t.scale * 0.06))}px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('27', t.x, t.y + 14);
  }
  ctx.restore();
}

export function drawBoat(ctx, x, y, scale, bank, opts = {}) {
  const time = opts.time ?? 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((bank * Math.PI) / 180 * 0.6);
  ctx.scale(scale, scale);
  if (opts.shadow) {
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = '#06131c';
    ctx.beginPath();
    ctx.ellipse(6, 74, 120, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  const cream = '#f3efe2';
  const shade = '#c9c9bd';
  const red = PALETTE.red;

  // Wings: a wide, slightly dihedral plane seen from behind and a little left.
  ctx.fillStyle = cream;
  ctx.beginPath();
  ctx.moveTo(-118, -4);
  ctx.lineTo(-12, -18);
  ctx.lineTo(14, -18);
  ctx.lineTo(118, -6);
  ctx.lineTo(112, 4);
  ctx.lineTo(14, -6);
  ctx.lineTo(-12, -6);
  ctx.lineTo(-112, 6);
  ctx.closePath();
  ctx.fill();
  // Amber wingtip bands.
  ctx.fillStyle = PALETTE.amber;
  ctx.beginPath();
  ctx.moveTo(-118, -4);
  ctx.lineTo(-96, -3);
  ctx.lineTo(-96, 2);
  ctx.lineTo(-112, 6);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(118, -6);
  ctx.lineTo(96, -3);
  ctx.lineTo(96, 2);
  ctx.lineTo(112, 4);
  ctx.closePath();
  ctx.fill();
  // Panel lines.
  ctx.strokeStyle = 'rgba(60,70,70,0.35)';
  ctx.lineWidth = 0.8;
  for (let i = -3; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 26, -14 + Math.abs(i) * 1.2);
    ctx.lineTo(i * 26, -4);
    ctx.stroke();
  }

  // Nacelles and props.
  for (const side of [-1, 1]) {
    const nx = side * 62;
    ctx.fillStyle = '#2a3a3f';
    ctx.beginPath();
    ctx.ellipse(nx, -14, 15, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e9d9ae';
    ctx.beginPath();
    ctx.ellipse(nx, -16, 9, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    // Prop blur: a disc of turning air with three smeared blades and a bright arc.
    const spin = opts.prop ?? time * 40;
    const rpm = opts.rpm ?? 1;
    ctx.save();
    ctx.translate(nx, -16);
    const disc = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
    disc.addColorStop(0, 'rgba(246,232,200,0.34)');
    disc.addColorStop(0.6, 'rgba(246,232,200,0.2)');
    disc.addColorStop(1, 'rgba(246,232,200,0.02)');
    ctx.fillStyle = disc;
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 8, Math.sin(spin) * 0.04, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.62 * rpm;
    ctx.strokeStyle = '#2a2a26';
    ctx.lineWidth = 2.1;
    for (let b = 0; b < 3; b += 1) {
      const a = spin + (b * Math.PI * 2) / 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 24, Math.sin(a) * 7);
      ctx.stroke();
    }
    // The bright edge of the turning disc.
    ctx.globalAlpha = 0.3 * rpm;
    ctx.strokeStyle = '#fff2cc';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 8, Math.sin(spin) * 0.04, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Fuselage: the boat's body, from tail to bow.
  const body = ctx.createLinearGradient(0, -24, 0, 40);
  body.addColorStop(0, '#ffffff');
  body.addColorStop(0.4, cream);
  body.addColorStop(1, shade);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(-18, -22);
  ctx.quadraticCurveTo(-26, 0, -18, 34);
  ctx.quadraticCurveTo(0, 46, 18, 34);
  ctx.quadraticCurveTo(26, 0, 18, -22);
  ctx.quadraticCurveTo(0, -30, -18, -22);
  ctx.closePath();
  ctx.fill();
  // Red cheat line and waterline.
  ctx.fillStyle = red;
  ctx.fillRect(-20, 16, 40, 5);
  ctx.fillStyle = '#8d2a1f';
  ctx.fillRect(-17, 33, 34, 3);
  // Cabin windows and the door.
  ctx.fillStyle = '#0d2a35';
  for (let i = 0; i < 4; i += 1) {
    ctx.fillRect(-13 + i * 8, 2, 5, 6);
  }
  ctx.strokeStyle = '#9aa3a0';
  ctx.strokeRect(8, 6, 8, 16);
  // The red cross on the door: a rescue boat.
  ctx.fillStyle = red;
  ctx.fillRect(10.5, 10, 3, 8);
  ctx.fillRect(8, 12.5, 8, 3);

  // Tail: fin and stabiliser.
  ctx.fillStyle = cream;
  ctx.beginPath();
  ctx.moveTo(-4, -24);
  ctx.lineTo(4, -24);
  ctx.lineTo(9, -56);
  ctx.lineTo(0, -56);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.amber;
  ctx.fillRect(-1, -56, 9, 6);
  ctx.fillStyle = '#8d2a1f';
  ctx.font = 'bold 9px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('07', 2, -34);
  ctx.textAlign = 'left';
  ctx.fillStyle = cream;
  ctx.beginPath();
  ctx.moveTo(-24, -30);
  ctx.lineTo(24, -30);
  ctx.lineTo(24, -25);
  ctx.lineTo(-24, -25);
  ctx.closePath();
  ctx.fill();

  // Floats, on their struts.
  for (const side of [-1, 1]) {
    const fx = side * 44;
    ctx.strokeStyle = '#5c6b6e';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(fx - 12, 28);
    ctx.lineTo(fx - 10, 58);
    ctx.moveTo(fx + 12, 28);
    ctx.lineTo(fx + 10, 58);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(20,30,34,0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(fx - 12, 28);
    ctx.lineTo(fx + 10, 58);
    ctx.stroke();
    const floatGrad = ctx.createLinearGradient(0, 56, 0, 74);
    floatGrad.addColorStop(0, '#e8e6da');
    floatGrad.addColorStop(1, '#9aa5a2');
    ctx.fillStyle = floatGrad;
    ctx.beginPath();
    ctx.moveTo(fx - 18, 63);
    ctx.quadraticCurveTo(fx - 15, 57, fx - 5, 57);
    ctx.lineTo(fx + 10, 57);
    ctx.quadraticCurveTo(fx + 20, 59, fx + 20, 65);
    ctx.quadraticCurveTo(fx + 12, 76, fx - 5, 76);
    ctx.quadraticCurveTo(fx - 16, 73, fx - 18, 63);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = red;
    ctx.fillRect(fx - 14, 66, 30, 3.5);
  }

  // Navigation lights.
  ctx.fillStyle = '#e2664d';
  ctx.beginPath();
  ctx.arc(-112, -1, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7dc27a';
  ctx.beginPath();
  ctx.arc(112, -1, 2.4, 0, Math.PI * 2);
  ctx.fill();
  if (opts.beacon) {
    ctx.fillStyle = `rgba(255,240,200,${0.4 + Math.sin(time * 8) * 0.4})`;
    ctx.beginPath();
    ctx.arc(0, -58, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Motion, in a still frame: rain streaming over the wing, water off the float tails
  // and the smear the air leaves behind her.
  const speed = opts.speed ?? 0;
  const rain = opts.rain ?? 0;
  if (speed > 30 || rain > 0) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.55, 0.18 + speed / 220);
    ctx.strokeStyle = 'rgba(232,244,246,0.75)';
    for (let i = 0; i < 14; i += 1) {
      const n = hash(i * 5.1 + Math.floor(time * 6));
      const t0 = ((time * (1.4 + n) + i * 0.37) % 1);
      const wx = -118 + t0 * 240;
      const wy = -16 - hash(i * 3.3) * 6;
      ctx.lineWidth = 0.9 + n * 0.7;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.lineTo(wx - 7 - speed * 0.05, wy + 2.4);
      ctx.stroke();
    }
    ctx.restore();

    // Water thrown off the floats' tails.
    const sprayPower = opts.spray ?? Math.max(0, (speed - 40) / 90);
    for (const side of [-1, 1]) {
      const fx = side * 44;
      for (let i = 0; i < 7; i += 1) {
        const t0 = ((time * 1.8 + i * 0.17 + side * 0.3) % 1);
        const dx = fx + 14 + t0 * (16 + sprayPower * 18);
        const dy = 64 - Math.sin(t0 * Math.PI) * (5 + sprayPower * 13);
        ctx.fillStyle = `rgba(246,232,200,${(0.5 - t0 * 0.4).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(dx, dy, 0.9 + hash(i * 2.7 + side) * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // The smear of air past the wingtips.
    ctx.save();
    ctx.globalAlpha = Math.min(0.3, speed / 260);
    ctx.strokeStyle = '#e9f2f2';
    ctx.lineWidth = 1.4;
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i += 1) {
        const wob = Math.sin(time * 9 + i * 2) * 1.6;
        ctx.beginPath();
        ctx.moveTo(side * (118 + i * 4), -6 + i * 3 + wob);
        ctx.lineTo(side * (138 + i * 9), -2 + i * 5 + wob);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  ctx.restore();
}

export function drawPiers(ctx, cam, bay, sortie, time, wave, lamps) {
  // A lit pier is a whole small scene: a wet pontoon, a lamp on its post, four people
  // waiting on it, a sampan tied alongside and the lamp's light lying on the water. The
  // lamp's screen position goes into lamps, so the rain can catch its light.
  for (const pier of bay.piers) {
    const p = project({ x: pier.x, y: 0, z: pier.z }, cam);
    if (!p || p.depth < 30 || p.depth > 900) continue;
    const s = Math.min(3.4, 900 / p.depth);
    const w = pier.w * s * 0.5;
    const lit = pier.lit && pier.sortie <= sortie;
    const deck = p.y - 2 * s;
    // A stilt hut at the far end, so the pier reads as a place people live.
    const hx = p.x - w * 1.3;
    const hw = 15 * s;
    const hh = 21 * s;
    ctx.fillStyle = '#1c1a15';
    ctx.fillRect(hx - hw / 2, deck - hh, hw, hh);
    ctx.fillStyle = '#0f1210';
    ctx.beginPath();
    ctx.moveTo(hx - hw * 0.72, deck - hh);
    ctx.lineTo(hx, deck - hh - 5 * s);
    ctx.lineTo(hx + hw * 0.72, deck - hh);
    ctx.closePath();
    ctx.fill();
    if (lit) {
      ctx.fillStyle = 'rgba(255,206,130,0.85)';
      ctx.fillRect(hx - 2.4 * s, deck - hh * 0.62, 4.8 * s, 4.4 * s);
    }

    // The pontoon, with a wet top edge.
    ctx.fillStyle = '#241b14';
    ctx.fillRect(p.x - w, deck, w * 2, Math.max(2, 3.4 * s));
    ctx.fillStyle = 'rgba(201,163,92,0.2)';
    ctx.fillRect(p.x - w, deck, w * 2, Math.max(1, 1.1 * s));
    // Piles down into the water.
    ctx.fillStyle = '#14100c';
    for (let i = 0; i < 3; i += 1) {
      ctx.fillRect(p.x - w + (i * w * 2) / 3, deck + 3 * s, Math.max(1, 1.6 * s), 4 * s);
    }

    // The lamp post and its light.
    const lx = p.x + w - 3 * s;
    const ly = deck - 18 * s;
    ctx.fillStyle = '#3b3a2c';
    ctx.fillRect(lx, ly, Math.max(1, 1.2 * s), 18 * s);
    if (lit) {
      const R = 26 * s;
      const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, R);
      g.addColorStop(0, 'rgba(255,226,160,0.95)');
      g.addColorStop(0.35, 'rgba(255,198,118,0.42)');
      g.addColorStop(1, 'rgba(255,198,118,0)');
      ctx.fillStyle = g;
      ctx.fillRect(lx - R, ly - R, R * 2, R * 2);
      ctx.fillStyle = '#fff2cc';
      ctx.beginPath();
      ctx.arc(lx, ly, Math.max(1.4, 1.3 * s), 0, Math.PI * 2);
      ctx.fill();
      if (lamps) lamps.push({ x: lx, y: ly, r: R * 0.75 });
      // The light lying on the water.
      const pool = ctx.createRadialGradient(lx, p.y + 5 * s, 0, lx, p.y + 5 * s, 20 * s);
      pool.addColorStop(0, 'rgba(255,206,130,0.4)');
      pool.addColorStop(1, 'rgba(255,206,130,0)');
      ctx.fillStyle = pool;
      ctx.beginPath();
      ctx.ellipse(lx, p.y + 5 * s, 20 * s, 6 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // The crew: four figures, one waving, one holding a lantern.
    if (pier.sortie <= sortie) {
      for (let i = 0; i < 4; i += 1) {
        const fx = p.x - w * 0.7 + i * 5.6 * s;
        const fy = deck;
        const bodyW = 4.2 * s;
        ctx.fillStyle = i % 2 ? '#16242c' : '#1d2c33';
        // Body, shoulders and a head clear of them, so a person reads as a person.
        ctx.fillRect(fx - bodyW / 2, fy - 10 * s, bodyW, 10 * s);
        ctx.fillRect(fx - bodyW * 0.72, fy - 10.6 * s, bodyW * 1.44, 2.4 * s);
        ctx.beginPath();
        ctx.arc(fx, fy - 12.8 * s, 2.5 * s, 0, Math.PI * 2);
        ctx.fill();
        // The conical hat, on the middle of them.
        if (i === 2) {
          ctx.fillStyle = '#b89a5e';
          ctx.beginPath();
          ctx.moveTo(fx - 4.2 * s, fy - 13.6 * s);
          ctx.lineTo(fx, fy - 17 * s);
          ctx.lineTo(fx + 4.2 * s, fy - 13.6 * s);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#1d2c33';
        }
        if (wave && i === 0) {
          const a = Math.sin(time * 5 + pier.z) * 0.5;
          ctx.strokeStyle = '#16242c';
          ctx.lineWidth = Math.max(1, 1.4 * s);
          ctx.beginPath();
          ctx.moveTo(fx + 1 * s, fy - 10 * s);
          ctx.lineTo(fx + (4 + a * 3) * s, fy - 16.5 * s);
          ctx.stroke();
        }
        if (lit && i === 3) {
          // A lantern held at arm's length, swinging.
          const sw = Math.sin(time * 2.4 + pier.z * 0.1) * 1.4 * s;
          const gx = fx + 4 * s + sw;
          const gy = fy - 7 * s;
          ctx.strokeStyle = '#16242c';
          ctx.lineWidth = Math.max(1, 1.2 * s);
          ctx.beginPath();
          ctx.moveTo(fx + 1.5 * s, fy - 9 * s);
          ctx.lineTo(gx, gy - 1 * s);
          ctx.stroke();
          const lg = ctx.createRadialGradient(gx, gy, 0, gx, gy, 9 * s);
          lg.addColorStop(0, 'rgba(255,214,130,0.95)');
          lg.addColorStop(1, 'rgba(255,214,130,0)');
          ctx.fillStyle = lg;
          ctx.fillRect(gx - 9 * s, gy - 9 * s, 18 * s, 18 * s);
          if (lamps) lamps.push({ x: gx, y: gy, r: 8 * s });
        }
      }
    }

    // A brazier on the deck, and the smoke off it.
    if (lit) {
      const bx = p.x + w * 0.35;
      const by = deck - 3 * s;
      const flick = 0.5 + Math.sin(time * 7 + pier.z) * 0.2;
      const bg = ctx.createRadialGradient(bx, by, 0, bx, by, 7 * s);
      bg.addColorStop(0, `rgba(255,150,70,${flick.toFixed(3)})`);
      bg.addColorStop(1, 'rgba(255,120,60,0)');
      ctx.fillStyle = bg;
      ctx.fillRect(bx - 7 * s, by - 7 * s, 14 * s, 14 * s);
      ctx.fillStyle = `rgba(255,226,180,${(0.2 + flick * 0.2).toFixed(3)})`;
      for (let i = 0; i < 3; i += 1) {
        const sy = by - (4 + ((time * 6 + i * 4) % 14)) * s;
        ctx.fillRect(bx + Math.sin(time + i) * 2 * s, sy, 2.2 * s, 2.2 * s);
      }
      if (lamps) lamps.push({ x: bx, y: by, r: 6 * s });
    }

    // A sampan tied alongside, its lantern swinging with the swell.
    if (pier.sortie <= sortie + 1) {
      const bx = p.x - w - 7 * s;
      const by = p.y + Math.sin(time * 1.5 + pier.z * 0.05) * 1.2 * s;
      ctx.fillStyle = '#1b1510';
      ctx.beginPath();
      ctx.ellipse(bx, by, 9 * s, 2.6 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(201,163,92,0.28)';
      ctx.lineWidth = Math.max(0.8, 0.9 * s);
      ctx.beginPath();
      ctx.moveTo(bx - 7 * s, by - 2 * s);
      ctx.lineTo(bx + 7 * s, by - 2 * s);
      ctx.stroke();
      if (lit) {
        const gx = bx + 3 * s;
        const gy = by - 6 * s;
        const lg = ctx.createRadialGradient(gx, gy, 0, gx, gy, 8 * s);
        lg.addColorStop(0, 'rgba(255,206,130,0.9)');
        lg.addColorStop(1, 'rgba(255,206,130,0)');
        ctx.fillStyle = lg;
        ctx.fillRect(gx - 8 * s, gy - 8 * s, 16 * s, 16 * s);
        if (lamps) lamps.push({ x: gx, y: gy, r: 7 * s });
      }
    }
  }
}

export function drawJunks(ctx, cam, bay, sortie, time, lamps) {
  for (const junk of bay.junks) {
    const p = project({ x: junk.x, y: 0, z: junk.z }, cam);
    if (!p || p.depth < 25 || p.depth > 900) continue;
    const s = Math.min(3, 1200 / p.depth);
    // The wake she drags, a widening V of white water behind her.
    if (junk.sail) {
      ctx.strokeStyle = 'rgba(246,232,200,0.16)';
      ctx.lineWidth = Math.max(0.8, 0.9 * s);
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(p.x + side * 10 * s, p.y - 1 * s);
        ctx.lineTo(p.x + side * 34 * s, p.y + 9 * s);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(246,232,200,0.12)';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 2 * s, 8 * s, 1.6 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Hull.
    ctx.fillStyle = '#241d17';
    ctx.beginPath();
    ctx.moveTo(p.x - 12 * s, p.y - 4 * s);
    ctx.quadraticCurveTo(p.x, p.y + 4 * s, p.x + 12 * s, p.y - 4 * s);
    ctx.lineTo(p.x + 8 * s, p.y - 6 * s);
    ctx.lineTo(p.x - 8 * s, p.y - 6 * s);
    ctx.closePath();
    ctx.fill();
    // Sail: a battened fan, red-brown.
    if (junk.sail) {
      ctx.fillStyle = 'rgba(150,62,40,0.9)';
      ctx.beginPath();
      ctx.moveTo(p.x - 1 * s, p.y - 8 * s);
      ctx.lineTo(p.x + 2 * s, p.y - 8 * s);
      ctx.lineTo(p.x + 16 * s, p.y - 34 * s);
      ctx.lineTo(p.x - 8 * s, p.y - 32 * s);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = 'rgba(60,30,20,0.6)';
      ctx.lineWidth = 0.8;
      for (let i = 1; i < 5; i += 1) {
        ctx.beginPath();
        ctx.moveTo(p.x - 7 * s, p.y - (32 - i * 6) * s);
        ctx.lineTo(p.x + 15 * s, p.y - (33 - i * 6) * s);
        ctx.stroke();
      }
    }
    // The lantern, bobbing on the swell, with its light lying under her.
    if (junk.lantern) {
      const bob = Math.sin(time * 1.7 + junk.z * 0.02) * 1.6 * s;
      const gx = p.x + 8 * s;
      const gy = p.y - 14 * s + bob;
      const g = ctx.createRadialGradient(gx, gy, 0, gx, gy, 12 * s);
      g.addColorStop(0, 'rgba(255,214,130,0.95)');
      g.addColorStop(1, 'rgba(255,214,130,0)');
      ctx.fillStyle = g;
      ctx.fillRect(gx - 12 * s, gy - 12 * s, 24 * s, 24 * s);
      ctx.fillStyle = '#ffd982';
      ctx.beginPath();
      ctx.arc(gx, gy, Math.max(1, 1.4 * s), 0, Math.PI * 2);
      ctx.fill();
      // Reflection: the lantern broken up on the water beneath her.
      ctx.fillStyle = 'rgba(255,214,130,0.22)';
      for (let i = 0; i < 4; i += 1) {
        const rx = gx + Math.sin(time * 2 + i) * 1.6 * s;
        ctx.fillRect(rx - (3 - i) * s, p.y + (1 + i * 1.6) * s, (6 - i) * s, Math.max(0.8, 0.5 * s));
      }
      if (lamps) lamps.push({ x: gx, y: gy, r: 11 * s });
    }
    if (junk.flare) drawFlare(ctx, p.x - 6 * s, p.y - 20 * s, 0.4 + Math.sin(time * 3 + junk.z) * 0.2);
  }
}

export function drawLighthouse(ctx, cam, bay, time) {
  const l = bay.lighthouse;
  const p = project({ x: l.x, y: 0, z: l.z }, cam);
  if (!p || p.depth < 20) return;
  const s = Math.min(2.2, 900 / p.depth);
  ctx.fillStyle = '#e9e4d4';
  ctx.beginPath();
  ctx.moveTo(p.x - 5 * s, p.y);
  ctx.lineTo(p.x + 5 * s, p.y);
  ctx.lineTo(p.x + 3 * s, p.y - 40 * s);
  ctx.lineTo(p.x - 3 * s, p.y - 40 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.red;
  ctx.fillRect(p.x - 4.4 * s, p.y - 26 * s, 8.8 * s, 5 * s);
  ctx.fillRect(p.x - 3.6 * s, p.y - 36 * s, 7.2 * s, 4 * s);
  // The lamp room.
  ctx.fillStyle = '#ffe6a6';
  ctx.fillRect(p.x - 2.6 * s, p.y - 46 * s, 5.2 * s, 5 * s);
  // The beam: a long cone swept round the bay.
  const angle = (lighthouseSweep(bay, time) * Math.PI) / 180;
  const reach = 150 * s;
  const dir = Math.sin(angle) > 0 ? 1 : -1;
  const g = ctx.createLinearGradient(p.x, p.y - 44 * s, p.x + dir * reach, p.y - 44 * s);
  g.addColorStop(0, 'rgba(255,236,180,0.3)');
  g.addColorStop(1, 'rgba(255,236,180,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(p.x, p.y - 46 * s);
  ctx.lineTo(p.x + dir * reach, p.y - 46 * s - 26 * s);
  ctx.lineTo(p.x + dir * reach, p.y - 46 * s + 22 * s);
  ctx.closePath();
  ctx.fill();
}

export function drawRings(ctx, cam, lane, time) {
  for (const ring of lane.rings) {
    const p = project({ x: ring.x, y: ring.alt, z: ring.z }, cam);
    if (!p || p.depth < 8) continue;
    const r = Math.max(4, ring.radius * p.scale * 0.5);
    if (p.depth > 1400) continue;
    const threaded = ring.threaded;
    ctx.save();
    ctx.strokeStyle = threaded ? 'rgba(125,194,122,0.55)' : 'rgba(242,163,60,0.85)';
    ctx.lineWidth = Math.max(1, r * 0.07);
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.stroke();
    // Four index marks.
    ctx.strokeStyle = 'rgba(246,232,200,0.5)';
    ctx.lineWidth = Math.max(0.8, r * 0.04);
    for (let i = 0; i < 4; i += 1) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      ctx.beginPath();
      ctx.moveTo(p.x + Math.cos(a) * r * 0.82, p.y + Math.sin(a) * r * 0.82);
      ctx.lineTo(p.x + Math.cos(a) * r * 1.18, p.y + Math.sin(a) * r * 1.18);
      ctx.stroke();
    }
    if (p.depth < 700 && !threaded) {
      ctx.fillStyle = 'rgba(246,232,200,0.75)';
      ctx.font = `${Math.max(8, Math.min(18, r * 0.5))}px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(String(ring.index), p.x, p.y + r * 0.2);
    }
    ctx.restore();
  }
}

export function drawPuffs(ctx, cam, world, time) {
  // The bow wave and the floats' white water.
  const f = world.flight;
  const p = project({ x: f.x, y: 0, z: f.z }, cam);
  if (p && f.alt < 8) drawWake(ctx, { x: p.x, y: p.y }, time);
}

export function drawBoatScene(ctx, cam, world, opts) {
  const f = world.flight;
  const p = project({ x: f.x, y: f.alt, z: f.z }, cam);
  if (!p) return null;
  const s = Math.min(3.2, p.scale * 0.42);
  const px = p.x + (opts.dx ?? 0);
  const py = p.y + (opts.dy ?? 0);
  drawBoat(ctx, px, py, s, f.bank + cam.roll, {
    time: opts.time,
    prop: opts.prop,
    beacon: opts.beacon,
    shadow: opts.shadow,
    prop: opts.time * 44
  });
  if (opts.spray) drawSpray(ctx, { x: px, y: py + 30 * s }, opts.time, opts.spray);
  drawPropWash(ctx, px, py + 40 * s, 40 * s, opts.time);
  return { x: px, y: py, s };
}

export function drawSunPath(ctx, sun, time) {
  // A short glitter path under the sun.
  const x = 640;
  for (let i = 0; i < 18; i += 1) {
    const y = 300 + i * 12;
    ctx.fillStyle = `rgba(246,232,200,${(0.16 - i * 0.007) * (0.4 + sun)})`;
    ctx.fillRect(x - 30 + Math.sin(i * 1.7 + time) * 8, y, 60 - i * 2, 2);
  }
}

export function drawVignette(ctx, strength = 0.55) {
  const g = ctx.createRadialGradient(512, 320, 240, 512, 320, 720);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(4,10,16,${strength})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 640);
}

export function drawFrame(ctx) {
  ctx.strokeStyle = 'rgba(201,163,92,0.5)';
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, 0.5, 1023, 639);
}

function hash(n) {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
}

/** One frame of the bay: sky, wall, karst, sea, piers, junks, light, rings, boat, rain. */
export function drawScene(ctx, world, cam, opts = {}) {
  const time = opts.time ?? 0;
  const dusk = opts.dusk ?? 0;
  const sun = opts.sun ?? 0.5 - dusk * 0.35;
  drawSky(ctx, cam, sun, dusk, time, world.seed);
  drawWall(ctx, cam, world.front, time, world.seed);
  drawKarst(ctx, cam, sun, time, world.seed, {});
  drawSea(ctx, cam, world.sea, sun, time, world.seed);
  drawVillage(ctx, cam, world.bay, time);
  if (opts.runway) drawApproachLights(ctx, cam, opts.runway.x, opts.runway.z, opts.runway.heading, time);
  // Every lamp on the water goes into this list, so the rain can catch its light.
  const lamps = [];
  drawPiers(ctx, cam, world.bay, world.sortie.n, time, opts.wave !== false, lamps);
  drawJunks(ctx, cam, world.bay, world.sortie.n, time, lamps);
  drawLighthouse(ctx, cam, world.bay, time);
  if (opts.rings !== false) drawRings(ctx, cam, world.lane, time);
  if (opts.boat !== false) {
    const f = world.flight;
    const p = opts.boatAt ?? project({ x: f.x, y: f.alt, z: f.z }, cam);
    if (p) {
      const s = opts.boatScale ?? Math.min(3.2, p.scale * 0.42);
      drawBoat(ctx, p.x + (opts.dx ?? 0), p.y + (opts.dy ?? 0), s, f.bank + cam.roll, {
        time,
        prop: time * 44,
        rpm: 0.55 + (opts.speed ?? f.speed) / 180,
        beacon: opts.beacon !== false,
        shadow: f.alt < 15,
        speed: opts.speed ?? f.speed,
        rain: opts.rain ?? 0,
        spray: opts.spray
      });
      drawPropWash(ctx, p.x, p.y + 40 * s, 40 * s, time);
      if (f.alt < 12) {
        drawSpray(ctx, { x: p.x, y: p.y + 30 * s }, time, 0.8);
        drawWake(ctx, { x: p.x, y: p.y + 34 * s }, time);
      }
    }
  }
  if (opts.rain) drawRain(ctx, opts.rain, time, 18, world.seed, lamps);
  return world;
}

export { sunHeight };
