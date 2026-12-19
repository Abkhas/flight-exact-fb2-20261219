// Sound: two engines, rain on the hull, the tower's radio and the ramp's chime. All of it
// is made with oscillators and one noise buffer, so the game loads no audio file.

export function createSound() {
  return {
    ctx: null,
    master: null,
    engineGain: null,
    engineFilter: null,
    oscA: null,
    oscB: null,
    rainGain: null,
    rainFilter: null,
    started: false,
    muted: false,
    volume: 0.55
  };
}

function noiseBuffer(ctx) {
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let seed = 12345;
  for (let i = 0; i < len; i += 1) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    data[i] = (seed / 4294967296) * 2 - 1;
  }
  return buffer;
}

export function startSound(sound) {
  if (sound.started) return sound;
  const Ctx = globalThis.AudioContext ?? globalThis.webkitAudioContext;
  if (!Ctx) return sound;
  const ctx = new Ctx();
  sound.ctx = ctx;
  sound.master = ctx.createGain();
  sound.master.gain.value = sound.volume;
  sound.master.connect(ctx.destination);

  // Engines: two detuned saws through a low-pass that opens with throttle.
  sound.engineFilter = ctx.createBiquadFilter();
  sound.engineFilter.type = 'lowpass';
  sound.engineFilter.frequency.value = 320;
  sound.engineGain = ctx.createGain();
  sound.engineGain.gain.value = 0.0;
  sound.engineFilter.connect(sound.engineGain);
  sound.engineGain.connect(sound.master);
  sound.oscA = ctx.createOscillator();
  sound.oscA.type = 'sawtooth';
  sound.oscA.frequency.value = 68;
  sound.oscB = ctx.createOscillator();
  sound.oscB.type = 'square';
  sound.oscB.frequency.value = 41;
  const bGain = ctx.createGain();
  bGain.gain.value = 0.35;
  sound.oscA.connect(sound.engineFilter);
  sound.oscB.connect(bGain);
  bGain.connect(sound.engineFilter);
  sound.oscA.start();
  sound.oscB.start();

  // Rain: a noise loop through a band-pass.
  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer(ctx);
  noise.loop = true;
  sound.rainFilter = ctx.createBiquadFilter();
  sound.rainFilter.type = 'bandpass';
  sound.rainFilter.frequency.value = 1400;
  sound.rainFilter.Q.value = 0.6;
  sound.rainGain = ctx.createGain();
  sound.rainGain.gain.value = 0.0;
  noise.connect(sound.rainFilter);
  sound.rainFilter.connect(sound.rainGain);
  sound.rainGain.connect(sound.master);
  noise.start();

  sound.started = true;
  return sound;
}

export function setSoundState(sound, state) {
  if (!sound.started || !sound.ctx) return sound;
  const t = sound.ctx.currentTime;
  const throttle = state.throttle ?? 0.5;
  const health = state.health ?? 100;
  const gust = state.gust ?? 10;
  const mute = sound.muted ? 0 : 1;

  // A cooked engine drops the note and loses a little level.
  const base = 62 + throttle * 46 - (health < 60 ? 14 : 0);
  sound.oscA.frequency.setTargetAtTime(base, t, 0.08);
  sound.oscB.frequency.setTargetAtTime(base * 0.62, t, 0.08);
  sound.engineFilter.frequency.setTargetAtTime(240 + throttle * 900, t, 0.1);
  sound.engineGain.gain.setTargetAtTime((0.10 + throttle * 0.16) * mute, t, 0.12);

  sound.rainGain.gain.setTargetAtTime(Math.min(0.22, 0.01 + gust / 220) * mute, t, 0.2);
  sound.rainFilter.frequency.setTargetAtTime(900 + gust * 28, t, 0.2);
  return sound;
}

export function setMuted(sound, muted) {
  sound.muted = muted;
  if (sound.master) sound.master.gain.setTargetAtTime(muted ? 0 : sound.volume, sound.ctx.currentTime, 0.05);
  return sound;
}

export function stopSound(sound) {
  if (!sound.started) return sound;
  try {
    sound.oscA.stop();
    sound.oscB.stop();
    sound.ctx.close();
  } catch {
    // A context already closed: nothing to stop.
  }
  sound.started = false;
  return sound;
}

function blip(sound, freq, dur, type, gain, slideTo) {
  if (!sound.started || sound.muted) return;
  const ctx = sound.ctx;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g);
  g.connect(sound.master);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export function radioClick(sound) {
  blip(sound, 1180, 0.06, 'square', 0.07);
  setTimeout(() => blip(sound, 720, 0.05, 'square', 0.05), 70);
}

export function ringChime(sound, clean) {
  blip(sound, clean ? 880 : 620, 0.22, 'sine', clean ? 0.13 : 0.07);
}

export function splashSound(sound, power) {
  if (!sound.started || sound.muted) return;
  const ctx = sound.ctx;
  const t = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer(ctx);
  const f = ctx.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.setValueAtTime(2600, t);
  f.frequency.exponentialRampToValueAtTime(300, t + 0.5);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(0.12 + power * 0.18, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
  src.connect(f);
  f.connect(g);
  g.connect(sound.master);
  src.start(t, Math.random());
  src.stop(t + 0.8);
}

export function liftChime(sound) {
  [660, 880, 1100].forEach((f, i) => setTimeout(() => blip(sound, f, 0.18, 'triangle', 0.09), i * 110));
}

export function warnHorn(sound) {
  blip(sound, 320, 0.5, 'square', 0.1);
}
