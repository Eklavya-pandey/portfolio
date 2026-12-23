/** Small synthesised sounds for the things on the desk. Every one follows a click, and they can be muted. */
const KEY = 'fig_sound';
let on = true;
try {
  on = localStorage.getItem(KEY) !== 'off';
} catch {}
let ctx = null;
let out = null;
let hiss = null; // one shared second of noise

export const isSoundOn = () => on;
export function setSoundOn(next) {
  on = next;
  if (!on) stopSizzle(0.05);
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off');
  } catch {}
}

function ready() {
  if (!on) return false;
  if (!ctx) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return false;
    ctx = new Audio();
    out = ctx.createGain();
    out.gain.value = 0.5;
    out.connect(ctx.destination);
    hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = hiss.getChannelData(0);
    for (let i = 0; i < d.length; i += 1) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') ctx.resume();
  return true;
}

/* Rises quickly to its volume, then dies away */
function envelope(volume, at, length, attack = 0.004) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(volume, at + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, at + length);
  return g;
}

/* notes: [frequency, seconds from the start] */
function tone(type, notes, length, volume, { wait = 0, through } = {}) {
  const at = ctx.currentTime + wait;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(notes[0][0], at);
  notes.slice(1).forEach(([f, t]) => osc.frequency.exponentialRampToValueAtTime(f, at + t));
  const g = envelope(volume, at, length);
  if (through) {
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = through;
    f.Q.value = 1.6;
    osc.connect(f).connect(g).connect(out);
  } else osc.connect(g).connect(out);
  osc.start(at);
  osc.stop(at + length + 0.02);
}

function noise(type, notes, length, volume, { wait = 0, attack, q = 1 } = {}) {
  const at = ctx.currentTime + wait;
  const src = ctx.createBufferSource();
  src.buffer = hiss;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.Q.value = q;
  f.frequency.setValueAtTime(notes[0][0], at);
  notes.slice(1).forEach(([v, t]) => f.frequency.exponentialRampToValueAtTime(v, at + t));
  src.connect(f).connect(envelope(volume, at, length, attack)).connect(out);
  src.start(at, Math.random() * 0.3, length + 0.02);
}

const cluck = (wait = 0, pitch = 1) => {
  tone('sawtooth', [[430 * pitch, 0], [300 * pitch, 0.06]], 0.08, 0.5, { wait, through: 950 });
  tone('sawtooth', [[480 * pitch, 0], [760 * pitch, 0.07], [330 * pitch, 0.2]], 0.24, 0.75, { wait: wait + 0.11, through: 1200 });
};
const tok = (wait = 0, volume = 0.4) => {
  tone('sine', [[880, 0], [520, 0.05]], 0.09, volume, { wait });
  tone('triangle', [[190, 0], [90, 0.07]], 0.1, volume, { wait });
};
const clink = (wait = 0, volume = 0.2) => [2150, 3370, 5120].forEach((f, i) => tone('sine', [[f, 0]], 0.5 - i * 0.12, volume / (i + 1), { wait }));

/* Hot butter: thin noise with small random pops, fading as the egg sets */
let pan = null;
let crackles = null;
function sizzle(wait, volume) {
  stopSizzle(0.2);
  if (!crackles) {
    crackles = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    const d = crackles.getChannelData(0);
    let pop = 0;
    for (let i = 0; i < d.length; i += 1) {
      if (Math.random() < 0.0011) pop = 0.35 + Math.random() * 0.65;
      pop *= 0.985;
      d[i] = (Math.random() * 2 - 1) * (0.16 + pop);
    }
  }
  const at = ctx.currentTime + wait;
  const src = ctx.createBufferSource();
  src.buffer = crackles;
  src.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = 'highpass';
  f.frequency.value = 2600;
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(volume, at + 0.12);
  g.gain.exponentialRampToValueAtTime(volume * 0.4, at + 1.6);
  g.gain.exponentialRampToValueAtTime(0.0001, at + 7);
  src.connect(f).connect(g).connect(out);
  src.start(at);
  src.stop(at + 7.1);
  pan = { src, g };
}
export function stopSizzle(fade = 0.25) {
  if (!pan) return;
  const { src, g } = pan;
  pan = null;
  const t = ctx.currentTime;
  g.gain.cancelScheduledValues(t);
  g.gain.setTargetAtTime(0.0001, t, fade / 3);
  try {
    src.stop(t + fade + 0.1);
  } catch {}
}

const SOUNDS = {
  tick: () => noise('bandpass', [[2600, 0]], 0.03, 0.5, { q: 2 }),
  pick: () => tone('sine', [[300, 0], [520, 0.06]], 0.09, 0.22),
  drop: () => {
    tone('triangle', [[170, 0], [70, 0.1]], 0.14, 0.5);
    noise('lowpass', [[900, 0]], 0.05, 0.3);
  },
  hen: () => cluck(0, 0.95 + Math.random() * 0.15),
  egg: () => tok(),
  win: () => {
    cluck(0.15);
    [523, 659, 784, 1047].forEach((f, i) => tone('triangle', [[f, 0]], 0.28, 0.35, { wait: 0.45 + i * 0.1 }));
  },
  lose: () => [392, 370, 349, 262].forEach((f, i) => tone('triangle', [[f, 0], [f * 0.96, 0.2]], i === 3 ? 0.55 : 0.22, 0.38, { wait: 0.2 + i * 0.2 })),
  draw: () => [440, 440].forEach((f, i) => tone('triangle', [[f, 0]], 0.18, 0.3, { wait: 0.2 + i * 0.2 })),
  paper: () => noise('bandpass', [[1400, 0], [3800, 0.16]], 0.22, 0.35, { attack: 0.05 }),
  // The four steps of breakfast, timed to the drawing
  crack: () => {
    [0, 0.05, 0.12].forEach((wait, i) => noise('highpass', [[1800 + i * 700, 0]], 0.035, 0.7, { wait }));
    tone('sine', [[340, 0], [95, 0.12]], 0.16, 0.5, { wait: 0.26 });
    sizzle(0.32, 0.5);
  },
  flip: () => {
    noise('bandpass', [[350, 0], [1500, 0.22], [500, 0.5]], 0.52, 0.4, { attack: 0.16 });
    noise('lowpass', [[1100, 0]], 0.09, 0.8, { wait: 0.62 });
    sizzle(0.64, 0.6);
  },
  serve: () => {
    stopSizzle(0.3);
    noise('bandpass', [[500, 0], [1100, 0.3]], 0.4, 0.25, { attack: 0.14 });
    clink(0.6, 0.26);
  },
  fresh: () => {
    stopSizzle(0.1);
    tone('triangle', [[610, 0]], 0.25, 0.25);
    tok(0.12, 0.25);
  },
  light: () => {
    noise('bandpass', [[3200, 0]], 0.018, 0.8, { q: 1.5 });
    tone('square', [[210, 0], [120, 0.02]], 0.035, 0.2, { wait: 0.03 });
  },
  coin: () => {
    for (let i = 0; i < 9; i += 1) tone('sine', [[2700 + (i % 2) * 260, 0]], 0.09, 0.13, { wait: i * 0.075 });
    clink(0.86, 0.2);
    clink(0.98, 0.09);
  },
  lay: () => {
    cluck();
    tone('sine', [[260, 0], [640, 0.07]], 0.1, 0.4, { wait: 0.36 });
    tok(0.62, 0.2);
  },
  hatch: () => {
    [0, 0.07].forEach((wait) => noise('highpass', [[2200, 0]], 0.035, 0.6, { wait }));
    [0.18, 0.3, 0.46].forEach((wait) => tone('sine', [[2300, 0], [3300, 0.04], [2500, 0.09]], 0.1, 0.25, { wait }));
  },
  tools: () => [0, 0.05, 0.09, 0.16, 0.2].forEach((wait, i) => {
    noise('bandpass', [[1500 + ((i * 977) % 2400), 0]], 0.05, 0.5, { wait, q: 5 });
    tone('triangle', [[500 + ((i * 613) % 900), 0]], 0.08, 0.14, { wait });
  })
};

export function play(name) {
  try {
    if (ready()) SOUNDS[name]();
  } catch (err) {
    console.warn('Sound could not play', err);
  }
}
