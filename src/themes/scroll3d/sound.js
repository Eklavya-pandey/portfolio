/** Small synthesised sounds, off until the visitor asks for them. */
let ctx = null;
let out = null;
let on = false;

export function setSound(next) {
  on = next;
  if (on && !ctx) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    ctx = new Audio();
    out = ctx.createGain();
    out.gain.value = 0.5;
    out.connect(ctx.destination);
  }
  if (on) ctx?.resume();
  else ctx?.suspend();
}

/* Dust flying through the room */
export function whoosh(up) {
  if (!on || !ctx) return;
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

/* A letter landing on the table */
export function thud(force) {
  if (!on || !ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(150 + Math.random() * 70, t);
  osc.frequency.exponentialRampToValueAtTime(58, t + 0.12);
  gain.gain.setValueAtTime(0.22 * force, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
  osc.connect(gain).connect(out);
  osc.start(t);
  osc.stop(t + 0.18);
}
