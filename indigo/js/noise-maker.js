// Calculates the sounds of the flight, away from the page so that the picture never waits for it.
const random = seed => { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const TAU = Math.PI * 2, SECONDS = 5;
// noise through filters that ends where it began, so it can go round for ever: the filters run over it twice and only the second round is kept
function bed(rate, seed, make) { const n = Math.round(rate * SECONDS), r = random(seed), raw = Float32Array.from({ length: n }, () => r() * 2 - 1), out = new Float32Array(n), f = make(rate); for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) out[i] = f(raw[i], i / n * SECONDS); return level(out, .2); }
function level(x, to) { let mean = 0, e = 0, top = 0; for (const v of x) mean += v; mean /= x.length; for (const v of x) e += (v - mean) ** 2; const g = to / (Math.sqrt(e / x.length) || 1); for (let i = 0; i < x.length; i++) { x[i] = (x[i] - mean) * g; top = Math.max(top, Math.abs(x[i])); } if (top > .95) for (let i = 0; i < x.length; i++) x[i] *= .95 / top; return x; }
const low = (hz, rate) => { const a = 1 - Math.exp(-TAU * hz / rate); let y = 0; return v => (y += a * (v - y)); };
const band = (hz, q, rate) => { let a = 0, b = 0; const f = 2 * Math.sin(Math.PI * hz / rate); return v => { a += f * b; b += f * (v - a - b / q); return b; }; };

const BEDS = {
  // the push you feel more than hear.  The saturation gives it overtones, so a phone can play it as well
  rumble: rate => { const a = low(95, rate), b = low(150, rate); return v => Math.tanh(b(a(v)) * 34) + .0 * v; },
  roar: rate => { const a = low(900, rate), b = low(1500, rate), c = low(140, rate); return v => { const x = b(a(v)); return x - c(x); }; },
  air: rate => { const a = band(620, 1.1, rate), b = band(1500, .9, rate); return v => a(v) + b(v) * .35; },
  rain: rate => { const c = low(1800, rate), d = low(7000, rate); return v => { const x = d(v); return x - c(x); }; },
  // the fan: whole numbers of waves in the round, so it has no seam either
  fan: rate => { const parts = [[620, .5], [1240, .34], [1862, .2], [2480, .3], [2486, .22], [3724, .08]].map(([f, g]) => [Math.round(f * SECONDS) / SECONDS * TAU, g]), a = low(500, rate); return (v, t) => { let y = 0; for (const [w, g] of parts) y += Math.sin(w * t) * g; return y * (1 + .18 * Math.sin(TAU * 7 / SECONDS * t) + .10 * Math.sin(TAU * 19 / SECONDS * t)) + a(v) * .9; }; }
};
const SHOTS = {
  // two short cries of rubber and the weight of the aircraft coming down
  touch: rate => { const n = Math.round(rate * 1.1), y = new Float32Array(n), r = random(5), a = band(1250, 5, rate), b = band(2100, 4, rate), c = low(120, rate); let ph = 0; for (let i = 0; i < n; i++) { const t = i / rate, v = r() * 2 - 1; let cry = 0; for (const [at, g, len] of [[0, 1, .16], [.085, .8, .22]]) if (t > at) { const u = t - at; cry += g * Math.min(1, u / .004) * Math.exp(-u / (len * .42)); } ph += TAU * (980 - 420 * Math.min(1, t / .3)) / rate; const thud = Math.min(1, t / .004) * Math.exp(-t / .13); y[i] = (a(v) * .8 + b(v) * .5 + Math.sin(ph) * .10) * cry + thud * (Math.sin(TAU * (74 - 26 * Math.min(1, t / .2)) * t) * .75 + c(v) * 2.4) + v * .03 * Math.exp(-t / .3); } return finish(y, rate, .9); },
  // the wheels come out or go in: a motor, then the lock
  gear: rate => { const n = Math.round(rate * 1.9), y = new Float32Array(n), r = random(9), a = band(420, 3, rate), b = low(700, rate), c = band(260, 6, rate); for (let i = 0; i < n; i++) { const t = i / rate, v = r() * 2 - 1, on = Math.min(1, t / .18) * Math.min(1, Math.max(0, 1.4 - t) / .12), k = t - 1.38; y[i] = on * (a(v) * .5 + Math.sin(TAU * (212 * t + 9 * t * t)) * .07 + Math.sin(TAU * (424 * t + 18 * t * t)) * .04) + (k > 0 ? Math.min(1, k / .002) * Math.exp(-k / .07) * (c(v) * 1.6 + b(v) * .9 + Math.sin(TAU * 96 * k) * .6) : 0); } return finish(y, rate, .8); }
};
function finish(y, rate, to) { let top = 0; for (const v of y) top = Math.max(top, Math.abs(v)); const out = Math.round(rate * .06); for (let i = 0; i < y.length; i++) y[i] *= to / top * Math.min(1, (y.length - 1 - i) / out); return y; }


onmessage = ({ data: rate }) => {
  let k = 1; const send = (name, loop, ch) => postMessage({ name, loop, ch }, ch.map(c => c.buffer));
  for (const n in BEDS) send(n, true, n === 'fan' ? [bed(rate, k++, BEDS[n])] : [bed(rate, k++, BEDS[n]), bed(rate, 40 + k++, BEDS[n])]);
  for (const n in SHOTS) send(n, false, [SHOTS[n](rate)]);
  postMessage(null);
};
