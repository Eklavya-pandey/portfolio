/**
 * Two separate things: background music (a track, off until asked for)
 * and small synthesised sound effects (on, and silent until the first click or key).
 */
let ctx = null;
let out = null;
let fx = true;

/* ── Music: the same track as the Futuristic theme ── */
let track = null;
let fade = 0;
export function setMusic(on) {
  if (!track) {
    if (!on) return Promise.resolve(false);
    track = new Audio('/assets/bg-music.mp3');
    track.loop = true;
    track.volume = 0;
  }
  window.clearInterval(fade);
  const goal = on ? 0.4 : 0;
  fade = window.setInterval(() => {
    const next = track.volume + Math.sign(goal - track.volume) * 0.03;
    track.volume = Math.max(0, Math.min(0.4, Math.abs(goal - next) < 0.03 ? goal : next));
    if (track.volume !== goal) return;
    window.clearInterval(fade);
    if (!on) track.pause();
  }, 40);
  return on ? track.play().then(() => true, () => false) : Promise.resolve(false);
}
export function stopMusic() {
  window.clearInterval(fade);
  track?.pause();
  track = null;
}

/* ── Effects ── */
export function setEffects(on) {
  fx = on;
}
/* Browsers only allow sound after a click, a tap or a key */
export function unlock() {
  if (!ctx) {
    const Audio_ = window.AudioContext || window.webkitAudioContext;
    if (!Audio_) return;
    ctx = new Audio_();
    out = ctx.createGain();
    out.gain.value = 0.55;
    out.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
}
const ready = () => fx && ctx && ctx.state === 'running';

function tone({ type = 'sine', from, to = from, len, loud, at = 0 }) {
  const t = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + len);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(loud, t + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
  osc.connect(gain).connect(out);
  osc.start(t);
  osc.stop(t + len + 0.02);
}

/* Dust flying through the room */
export function whoosh(up) {
  if (!ready()) return;
  const t = ctx.currentTime;
  const len = 1.5;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const band = ctx.createBiquadFilter();
  band.type = 'bandpass';
  band.Q.value = 1.4;
  band.frequency.setValueAtTime(up ? 220 : 900, t);
  band.frequency.exponentialRampToValueAtTime(1500, t + 0.65);
  band.frequency.exponentialRampToValueAtTime(up ? 700 : 180, t + len);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.32, t + 0.5);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + len);
  src.connect(band).connect(gain).connect(out);
  src.start(t);
}
/* A letter landing on the tray or on another letter */
export function thud(force) {
  if (!ready()) return;
  tone({ type: 'triangle', from: 150 + Math.random() * 70, to: 58, len: 0.16, loud: 0.3 * force });
  tone({ type: 'square', from: 900 + Math.random() * 300, to: 300, len: 0.03, loud: 0.05 * force });
}
/* A letter leaving the tray */
export function pick() {
  if (ready()) tone({ from: 320, to: 620, len: 0.09, loud: 0.16 });
}
/* Over the edge */
export function fall() {
  if (ready()) tone({ from: 880, to: 110, len: 0.75, loud: 0.14 });
}
/* Buttons */
export function tick() {
  if (ready()) tone({ type: 'triangle', from: 1250, to: 900, len: 0.045, loud: 0.12 });
}
/* A message pops up */
export function pop() {
  if (!ready()) return;
  tone({ from: 523, len: 0.14, loud: 0.13 });
  tone({ from: 784, len: 0.22, loud: 0.13, at: 0.09 });
}
