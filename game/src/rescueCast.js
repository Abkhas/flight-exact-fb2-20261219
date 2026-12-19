// The bay, its piers and the rescue cast. Everything here moves: junks sail, lanterns
// bob, crews wave, flares burn, the lighthouse sweeps and the sun sinks by sortie.

import { SORTIES } from './config.js';
import { createRandom, range } from './seededRandom.js';

const NAMES = SORTIES.map((s) => s.crew);

export function createCast(seed) {
  const random = createRandom(seed);
  const cast = NAMES.map((name, i) => ({
    name,
    sortie: i + 1,
    rescued: false,
    waving: false,
    x: range(random, -90, 90),
    z: 120 + i * 150,
    wave: 0
  }));
  return { cast, aboard: 0, wavingAt: 0 };
}

export function waveAnimation(c, t) {
  for (const p of c.cast) {
    if (p.waving) p.wave = Math.sin(t * 5 + p.z) * 0.6 + 0.6;
    else p.wave *= 0.9;
  }
  return c;
}

export function rescuePerson(c, name) {
  const p = c.cast.find((p) => p.name === name);
  if (p) {
    p.rescued = true;
    p.waving = false;
    c.aboard = c.cast.filter((q) => q.rescued).length;
  }
  return c;
}

export function waveCrew(c, sortie) {
  for (const p of c.cast) p.waving = !p.rescued && p.sortie <= sortie;
  return c;
}

export function castLedger(c) {
  return {
    rows: c.cast.map((p) => ({ name: p.name, sortie: p.sortie, rescued: p.rescued })),
    rescued: c.cast.filter((p) => p.rescued).length,
    total: c.cast.length
  };
}

export function createBay(seed) {
  const random = createRandom(seed);
  const piers = [];
  for (let i = 0; i < 9; i += 1) {
    piers.push({
      x: range(random, -110, 110),
      z: 90 + i * 165,
      w: 26 + random() * 10,
      lit: i < 3 || i === 8,
      name: SORTIES[i].pier,
      crew: SORTIES[i].crew,
      sortie: i + 1
    });
  }
  const junks = [];
  for (let i = 0; i < 7; i += 1) {
    junks.push({
      x: range(random, -130, 130),
      z: 60 + i * 130 + random() * 40,
      heading: range(random, 0, 360),
      lantern: random() > 0.15,
      sail: random() > 0.4,
      flare: false
    });
  }
  return {
    piers,
    junks,
    lighthouse: { x: 138, z: 210, beam: 0, on: true },
    village: { x: -140, z: 260, lights: 9 },
    birds: { x: 20, z: 150, scatter: 0 }
  };
}

export function stepBay(bay, dt, t) {
  for (const j of bay.junks) {
    if (j.sail) {
      j.z += Math.cos(j.heading * 0.017) * dt * 2.2;
      j.x += Math.sin(j.heading * 0.017) * dt * 1.1;
      if (j.z > 900) j.z = 40;
    }
    j.lanternPhase = Math.sin(t * 1.6 + j.z * 0.01) * 0.5 + 0.5;
  }
  bay.lighthouse.beam = (t * 26) % 360;
  for (const p of bay.piers) p.litPhase = 0.7 + Math.sin(t * 2 + p.z) * 0.3;
  return bay;
}

export function lighthouseSweep(bay, t) {
  return (t * 26) % 360;
}

export function duskForSortie(sortie) {
  // 0 at midday, 1 at the last light of sortie nine.
  return Math.min(1, (sortie - 1) / 8);
}

export function sunHeight(sortie) {
  return 0.42 - duskForSortie(sortie) * 0.36;
}

export function flareAt(bay, sortie) {
  for (const j of bay.junks) j.flare = sortie === 3 && j.z > 300 && j.z < 620;
  return bay;
}

export function litPiers(bay, sortie) {
  return bay.piers.filter((p) => p.lit && p.sortie <= sortie).length;
}

export function bayLine(bay, sortie) {
  return `${litPiers(bay, sortie)} piers lit`;
}
