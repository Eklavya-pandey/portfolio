// Calculates the sound of the landing, away from the page so that the picture never waits for it.
const random = seed => { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const TAU = Math.PI * 2;
const low = (hz, rate) => { const a = 1 - Math.exp(-TAU * hz / rate); let y = 0; return v => (y += a * (v - y)); };
const band = (hz, q, rate) => { let a = 0, b = 0; const f = 2 * Math.sin(Math.PI * hz / rate); return v => { a += f * b; b += f * (v - a - b / q); return b; }; };
function finish(y, rate, to) { let top = 0; for (const v of y) top = Math.max(top, Math.abs(v)); const out = Math.round(rate * .06); for (let i = 0; i < y.length; i++) y[i] *= to / top * Math.min(1, (y.length - 1 - i) / out); return y; }

// two short cries of rubber and the weight of the aircraft coming down
const touch = rate => { const n = Math.round(rate * 1.1), y = new Float32Array(n), r = random(5), a = band(1250, 5, rate), b = band(2100, 4, rate), c = low(120, rate); let ph = 0; for (let i = 0; i < n; i++) { const t = i / rate, v = r() * 2 - 1; let cry = 0; for (const [at, g, len] of [[0, 1, .16], [.085, .8, .22]]) if (t > at) { const u = t - at; cry += g * Math.min(1, u / .004) * Math.exp(-u / (len * .42)); } ph += TAU * (980 - 420 * Math.min(1, t / .3)) / rate; const thud = Math.min(1, t / .004) * Math.exp(-t / .13); y[i] = (a(v) * .8 + b(v) * .5 + Math.sin(ph) * .10) * cry + thud * (Math.sin(TAU * (74 - 26 * Math.min(1, t / .2)) * t) * .75 + c(v) * 2.4) + v * .03 * Math.exp(-t / .3); } return finish(y, rate, .9); };

onmessage = ({ data: rate }) => { const y = touch(rate); postMessage(y, [y.buffer]); };
