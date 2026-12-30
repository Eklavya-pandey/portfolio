// The whole night is one long picture, drawn pixel by pixel. x runs from the street to the lake,
// y = 0 is the street and FLOOR is the second floor, where the café is.
import { GLYPHS } from './glyphs.js';
export const FLOOR = -160;
export const ROOMS = { stairs: 500, pc: 760, couch: 1230, race: 1590, screen: 1950, cafe: 2360, lake: 2690, end: 3400 };
const CEIL = -278, C = { ink: '#150f26', cream: '#fff1dc', pink: '#ec4f8c', yel: '#ffd84a', cyan: '#5fd0f5', green: '#6fd88a', wood: '#8a5638', woodD: '#5f3828', steel: '#8d8fb0' };
const SKIN = ['#b9764d', '#8f5637', '#d39a6e', '#a5663f'], HAIR = '#1c1320';
export const R = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), w, h); };
const box = (c, x, y, w, h, fill, line = C.ink) => { R(c, x, y, w, h, line); R(c, x + 1, y + 1, w - 2, h - 2, fill); };
const rnd = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

export function sign(c, text, x, y, col, k = 1) {
  c.fillStyle = col;
  for (const ch of text) {
    const g = GLYPHS[ch]; if (!g) { x += 3 * k; continue; }
    g.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '1') c.fillRect(x + i * k, y + j * k, k, k); });
    x += (g[0].length + 1) * k;
  }
  return x;
}
const wide = (t, k = 1) => [...t].reduce((a, ch) => a + (GLYPHS[ch] ? GLYPHS[ch][0].length + 1 : 3) * k, -k);
const mid = (c, t, x, y, col, k = 1) => sign(c, t, Math.round(x - wide(t, k) / 2), y, col, k);

// light made of single dots, the way old games did it
const B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], pool = {};
function glow(c, x, y, r, col, power = .7) {
  const k = `${r}${col}${power}`;
  if (!pool[k]) {
    const g = pool[k] = document.createElement('canvas'); g.width = g.height = r * 2; const q = g.getContext('2d'); q.fillStyle = col;
    for (let j = 0; j < r * 2; j++) for (let i = 0; i < r * 2; i++) { const d = Math.hypot(i - r + .5, j - r + .5) / r; if (d < 1 && (1 - d) ** 1.4 * power * 16 > B[(j % 4) * 4 + i % 4] + .5) q.fillRect(i, j, 1, 1); }
  }
  c.globalAlpha = .4; c.drawImage(pool[k], Math.round(x) - r, Math.round(y) - r); c.globalAlpha = 1;
}
const bolt = (c, x, y, k, col) => [[3, 0, 4], [2, 1, 4], [1, 2, 4], [0, 3, 6], [3, 4, 2], [2, 5, 2], [1, 6, 2], [1, 7, 1]].forEach(([i, j, w]) => R(c, x + i * k, y + j * k, w * k, k, col));

/* people */
const limb = (c, x0, y0, x1, y1, w, col) => { const n = Math.max(1, Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) R(c, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, w, 1, col); };
export function walker(c, x, y, step, o = {}) { // from the side, looking right
  const { skin = SKIN[0], top = C.pink, topD = '#b8336a', pants = '#3b4a8c', bag = C.yel, cap = null, long = false } = o, s = Math.sin(step), hop = Math.abs(s) > .7 ? 1 : 0; y -= hop;
  const leg = (d, col) => { limb(c, x - 2, y - 15, x - 2 + d, y - 3 + hop, 5, col); R(c, x - 2 + d, y - 3 + hop, 7, 3, C.cream); };
  limb(c, x + 1, y - 27, x + 1 - s * 6, y - 17, 3, topD); leg(-s * 6, '#2a3566');
  leg(s * 6, pants);
  if (bag) { R(c, x - 9, y - 29, 6, 13, C.ink); R(c, x - 8, y - 28, 5, 11, bag); R(c, x - 8, y - 22, 5, 1, C.ink); }
  R(c, x - 5, y - 30, 11, 16, C.ink); R(c, x - 4, y - 29, 9, 14, top); R(c, x - 4, y - 17, 9, 2, topD);
  limb(c, x, y - 27, x + s * 6, y - 17, 3, topD); R(c, x + s * 6, y - 17, 3, 3, skin);
  R(c, x - 6, y - 43, 13, 14, C.ink); R(c, x - 5, y - 42, 11, 12, skin); R(c, x + 6, y - 37, 1, 2, skin);
  R(c, x - 5, y - 42, 11, 4, HAIR); R(c, x - 5, y - 42, 5, long ? 15 : 9, HAIR); R(c, x + 3, y - 36, 2, 2, C.ink); R(c, x + 3, y - 32, 3, 1, '#7a3f2c');
  if (cap) { R(c, x - 6, y - 44, 13, 5, cap); R(c, x + 6, y - 40, 5, 2, cap); }
}
function sitter(c, x, y, i, t, phones = C.pink, top) { // from behind, in front of a screen
  const bob = Math.sin(t * 3 + i * 2) > .75 ? 1 : 0, col = top || ['#4b67c9', '#d9663f', '#3f9c7a', '#a64bb8', '#c9a13f'][i % 5]; y += bob;
  R(c, x - 10, y - 1, 20, 14, C.ink); R(c, x - 9, y, 18, 13, col); R(c, x - 3, y - 3, 6, 3, SKIN[i % 4]);
  R(c, x - 7, y - 15, 14, 13, C.ink); R(c, x - 6, y - 14, 12, 11, i % 3 === 1 ? '#3a2018' : HAIR); if (i % 4 === 2) R(c, x - 6, y - 5, 12, 9, HAIR);
  if (phones) { R(c, x - 7, y - 16, 14, 2, phones); R(c, x - 9, y - 11, 3, 6, phones); R(c, x + 6, y - 11, 3, 6, phones); }
}
function front(c, x, y, o = {}) { // facing us
  const { skin = SKIN[2], top = C.pink, long = false, apron = null, up = 0 } = o;
  R(c, x - 5, y - 15, 4, 14, '#2a3566'); R(c, x + 1, y - 15, 4, 14, '#2a3566'); R(c, x - 6, y - 2, 6, 2, C.cream); R(c, x + 1, y - 2, 6, 2, C.cream);
  R(c, x - 8, y - 30, 16, 17, C.ink); R(c, x - 7, y - 29, 14, 15, top); if (apron) { R(c, x - 4, y - 26, 8, 14, apron); }
  R(c, x - 10, y - 28, 3, 11, top); R(c, x - 10, y - 17, 3, 2, skin);
  if (up) { R(c, x + 7, y - 40, 3, 13, top); R(c, x + 7, y - 43, 3, 3, skin); } else { R(c, x + 7, y - 28, 3, 11, top); R(c, x + 7, y - 17, 3, 2, skin); }
  R(c, x - 7, y - 44, 14, 15, C.ink); if (long) R(c, x - 8, y - 42, 16, 17, HAIR); R(c, x - 6, y - 43, 12, 13, skin); R(c, x - 6, y - 43, 12, 4, HAIR); R(c, x - 6, y - 40, 2, 4, HAIR); R(c, x + 4, y - 40, 2, 4, HAIR);
  R(c, x - 3, y - 37, 2, 2, C.ink); R(c, x + 2, y - 37, 2, 2, C.ink); R(c, x - 2, y - 33, 4, 1, '#7a3f2c');
}

/* what is on the screens: our own little games */
function shooter(c, x, y, w, h, t, n) {
  R(c, x, y, w, h, '#7fb8d8'); R(c, x, y + h * .5, w, Math.ceil(h * .5), '#c9a267'); const m = (t * 9 + n * 17) % (w + 20);
  R(c, x, y + h * .3, Math.max(0, Math.min(w, w * .6 - m * .3)), h * .3, '#a8794c'); const bx = Math.max(0, w - m); if (bx < w - 1) R(c, x + bx, y + h * .4, Math.min(w - bx, 9), h * .35, '#6d8a5c');
  const ex = Math.floor(w * (.5 + .3 * Math.sin(t * .8 + n))); R(c, x + ex, y + h * .42, 2, 5, '#c0392b'); R(c, x + ex, y + h * .42 - 2, 2, 2, '#2b1b14');
  R(c, x + w * .62, y + h - 5, 6, 5, '#3b3550'); if (Math.sin(t * 11 + n * 3) > .8) R(c, x + w * .6 - 1, y + h - 7, 3, 3, C.yel);
  R(c, x + w / 2, y + h / 2 - 2, 1, 5, '#fff'); R(c, x + w / 2 - 2, y + h / 2, 5, 1, '#fff');
}
function road(c, x, y, w, h, t, car, n = 0) {
  const hz = Math.floor(h * .45); ['#3b2468', '#7a3580', '#cc4f86', '#ff8a5c'].forEach((k, i) => R(c, x, y + Math.floor(hz * i / 4), w, Math.ceil(hz / 4) + 1, k));
  const bend = Math.sin(t * .7 + n) * w * .12, sx = x + w / 2 - bend * .6; R(c, Math.max(x, sx - 6), y + hz - 7, 12, 7, C.yel); R(c, Math.max(x, sx - 4), y + hz - 9, 8, 2, C.yel);
  for (let r = hz; r < h; r++) { const z = (r - hz + 1) / (h - hz), hw = Math.min(w / 2 - 1, 2 + z * w * .42), cx = x + w / 2 + bend * (1 - z) ** 2, s = Math.sin(6 / z * 1.6 + t * 14 + n) > 0, l = Math.max(x, cx - hw), q = Math.min(x + w, cx + hw); R(c, x, y + r, w, 1, s ? '#2f7a5a' : '#286a4e'); R(c, l, y + r, Math.round(q - l), 1, s ? '#54506e' : '#4b4764'); R(c, l, y + r, Math.ceil(z * 4), 1, s ? C.pink : C.cream); R(c, q - Math.ceil(z * 4), y + r, Math.ceil(z * 4), 1, s ? C.pink : C.cream); if (s) R(c, cx, y + r, Math.ceil(z * 2), 1, C.cream); }
  const cx = x + w / 2 + Math.sin(t * 1.3 + n) * w * .1; R(c, cx - 8, y + h - 9, 16, 6, car); R(c, cx - 5, y + h - 12, 10, 4, C.ink); R(c, cx - 8, y + h - 4, 4, 3, C.ink); R(c, cx + 4, y + h - 4, 4, 3, C.ink); R(c, cx - 7, y + h - 7, 3, 1, '#ff3b3b'); R(c, cx + 4, y + h - 7, 3, 1, '#ff3b3b');
}
function pitch(c, x, y, w, h, t) {
  for (let i = 0; i < 6; i++) R(c, x + Math.floor(w * i / 6), y, Math.ceil(w / 6), h, i % 2 ? '#3f9c5a' : '#378c50'); R(c, x + w / 2, y, 1, h, '#cfeed6'); box(c, x - 1, y + h / 2 - 7, 7, 14, '#378c50', '#cfeed6'); box(c, x + w - 6, y + h / 2 - 7, 7, 14, '#3f9c5a', '#cfeed6');
  for (let i = 0; i < 8; i++) R(c, x + 8 + (w - 18) * (.5 + .45 * Math.sin(t * .5 + i * 2.1)), y + 4 + (h - 10) * (.5 + .45 * Math.cos(t * .6 + i * 1.7)), 2, 3, i % 2 ? C.pink : C.cream);
  R(c, x + 6 + (w - 12) * (.5 + .42 * Math.sin(t * 1.1)), y + 4 + (h - 8) * (.5 + .4 * Math.cos(t * 1.4)), 2, 2, C.yel);
}
function duel(c, x, y, w, h, t) {
  R(c, x, y, w, h, '#432a6b'); R(c, x, y + h * .35, w, 4, '#6a3f8f'); R(c, x, y + h - 7, w, 7, '#8a5638'); R(c, x + 3, y + 3, w / 2 - 6, 3, C.ink); R(c, x + w / 2 + 3, y + 3, w / 2 - 6, 3, C.ink);
  R(c, x + 3, y + 3, (w / 2 - 6) * (.4 + .3 * Math.sin(t * .4)), 3, C.yel); R(c, x + w / 2 + 3, y + 3, (w / 2 - 6) * (.5 + .3 * Math.cos(t * .3)), 3, C.yel);
  const a = Math.sin(t * 4), f = (px, d, k, hit) => { R(c, px - 3, y + h - 21, 6, 8, k); R(c, px - 2, y + h - 26, 5, 5, SKIN[2]); R(c, px - 3, y + h - 13, 2, 6, C.cream); R(c, px + 1, y + h - 13, 2, 6, C.cream); R(c, d > 0 ? px + 3 : px - 3 - (hit ? 9 : 4), y + h - 20, hit ? 9 : 4, 2, SKIN[2]); };
  f(x + w * .4 + a * 2, 1, '#d63d3d', a > .6); f(x + w * .62 + a, -1, C.cyan, a < -.6);
}
function arena(c, x, y, w, h, t) { // the match on the big screen
  R(c, x, y, w, h, '#2a4a7a'); R(c, x, y + h * .3, w, h * .7, '#3d6a8f');
  for (let i = 0; i < 5; i++) { const k = i * 46 - (t * 6) % 46; R(c, Math.max(x, x + k), y + h * .3 - 12, Math.max(0, Math.min(26, w - k, k + 26)), 12, '#1f3a63'); }
  R(c, x, y + h - 20, w, 20, '#d8b073'); R(c, x, y + h - 20, w, 2, '#f1d39a'); box(c, x + 34, y + h - 38, 22, 20, '#a8794c'); box(c, x + 148, y + h - 34, 26, 16, '#a8794c'); box(c, x + 92, y + h - 30, 16, 12, '#7d8f5a');
  const p = (px, col, d, s) => { const j = Math.max(0, Math.sin(t * 2 + s)) * 6; const by = y + h - 18 - j; R(c, px - 3, by - 13, 7, 8, col); R(c, px - 2, by - 18, 5, 5, SKIN[s % 4]); R(c, px - 3, by - 5, 2, 5, C.ink); R(c, px + 2, by - 5, 2, 5, C.ink); R(c, d > 0 ? px + 3 : px - 8, by - 11, 6, 2, C.ink); };
  p(x + 24 + Math.sin(t) * 4, C.pink, 1, 0); p(x + 70 + Math.sin(t * .8) * 8, C.pink, 1, 2); p(x + 126 + Math.sin(t * .9 + 2) * 8, C.cyan, -1, 1); p(x + 186 + Math.sin(t * 1.1 + 1) * 5, C.cyan, -1, 3);
  const b = (t * 130) % 90; R(c, x + 78 + Math.min(b, 40), y + h - 28, 5, 1, C.yel); if (b > 60) R(c, x + 112 - (b - 60), y + h - 27, 5, 1, C.cream);
  box(c, x + w / 2 - 28, y + 4, 56, 13, C.ink); sign(c, '12', x + w / 2 - 23, y + 7, C.pink); sign(c, '11', x + w / 2 + 12, y + 7, C.cyan); sign(c, '-', x + w / 2 - 2, y + 7, C.cream);
}

/* everything that never moves is painted once */
function house(c, x, w, h, col, dark, n) {
  R(c, x, -h, w, h, C.ink); R(c, x + 1, -h + 1, w - 2, h - 1, col); R(c, x + 1, -h + 1, 5, h - 1, dark); R(c, x - 3, -h - 4, w + 6, 6, C.ink); R(c, x - 2, -h - 3, w + 4, 4, dark);
  for (let k = 0; k < w - 4; k += 7) R(c, x + k, -h - 7, 4, 3, dark);
  for (let f = 0; f * 40 + 88 < h + 14; f++) for (let k = 0; k < Math.floor((w - 12) / 26); k++) {
    const wx = x + 13 + k * 26, wy = -76 - f * 40, on = rnd(n * 9 + f * 3 + k) > .4; // a jharokha: arched window on a little balcony
    R(c, wx - 2, wy - 2, 16, 24, C.ink); R(c, wx + 1, wy - 5, 10, 4, C.ink); R(c, wx + 3, wy - 7, 6, 2, C.ink); R(c, wx, wy, 12, 20, on ? '#ffc861' : '#3a2f5c'); R(c, wx + 2, wy - 3, 8, 3, on ? '#ffc861' : '#3a2f5c'); R(c, wx + 5, wy, 2, 20, C.ink); R(c, wx - 4, wy + 20, 20, 3, C.ink); R(c, wx - 3, wy + 21, 18, 1, C.cream);
  }
  const sw = w - 14; R(c, x + 7, -36, sw, 36, C.ink); R(c, x + 8, -35, sw - 2, 35, '#4a4468'); for (let j = -33; j < 0; j += 4) R(c, x + 8, j, sw - 2, 1, '#38325a');
  for (let k = 0; k < sw + 6; k += 6) { R(c, x + 4 + k, -44, 6, 9, (k / 6) % 2 ? C.cream : [C.pink, C.green, C.cyan, C.yel][n % 4]); R(c, x + 4 + k, -35, 6, 1, C.ink); }
}
function plant(c, x, y, s = 1) { box(c, x - 5, y - 9, 10, 9, '#c0603f'); for (let i = 0; i < 9; i++) limb(c, x - 1, y - 9, x - 9 + i * 2, y - 16 - (4 - Math.abs(i - 4)) * 3 * s, 2, i % 2 ? '#3f9c5a' : '#2f7a4a'); }
function room(c, a, b, wall, strip, tile) {
  R(c, a, CEIL, b - a, FLOOR - CEIL, wall); R(c, a, CEIL, b - a, 4, C.ink); c.save(); c.beginPath(); c.rect(a, CEIL + 4, b - a, 110); c.clip(); for (let x = a + 40; x < b - 20; x += 80) glow(c, x, CEIL + 7, 40, strip, .6); c.restore(); R(c, a, CEIL + 6, b - a, 2, strip); R(c, a, FLOOR, b - a, 7, C.ink); R(c, a, FLOOR + 1, b - a, 4, '#a07fc0');
  R(c, a, FLOOR - 26, b - a, 26, tile); R(c, a, FLOOR - 26, b - a, 1, C.ink); for (let x = a + 8; x < b; x += 24) R(c, x, FLOOR - 26, 1, 26, C.ink + '55');
  R(c, b - 6, CEIL, 12, 58, C.ink); R(c, b - 4, CEIL, 8, 56, '#4a3468'); // the wall to the next room, open at the bottom
}
function paint(c) {
  // the road and the old houses
  R(c, -300, 0, 3800, 80, '#2c2546'); R(c, -300, 0, 3800, 5, '#8a7fa8'); R(c, -300, 5, 3800, 2, C.ink); for (let x = -300; x < 3500; x += 46) R(c, x, 34, 24, 3, '#c9b36a');
  house(c, -262, 84, 124, '#e79a8b', '#c2707a', 1); house(c, -176, 70, 96, '#f0c48a', '#cc9468', 2); house(c, -104, 92, 58, '#a9b6e0', '#7d86bd', 3); house(c, -10, 88, 50, '#f0a37c', '#c97560', 4); house(c, 80, 82, 126, '#e8d3a4', '#bfa178', 5); house(c, 164, 72, 92, '#c59ad4', '#9670ab', 6); house(c, 238, 86, 130, '#f2b48c', '#c98468', 7); house(c, 326, 72, 98, '#9ec8c4', '#6f9c9c', 8);
  for (const x of [54, 232]) { glow(c, x + 12, -72, 38, C.yel, .8); R(c, x, -84, 3, 84, C.ink); R(c, x - 2, -88, 18, 4, C.ink); R(c, x + 8, -84, 8, 3, C.yel); }
  // a chai stall and a scooter
  box(c, 108, -26, 44, 26, C.wood); R(c, 109, -14, 42, 1, C.woodD); R(c, 106, -30, 48, 4, C.ink); R(c, 104, -58, 52, 9, C.ink); for (let k = 0; k < 50; k += 10) { R(c, 105 + k, -57, 5, 8, C.pink); R(c, 110 + k, -57, 5, 8, C.cream); } R(c, 108, -50, 2, 22, C.ink); R(c, 150, -50, 2, 22, C.ink); box(c, 118, -38, 12, 8, C.steel); R(c, 130, -36, 4, 2, C.ink); for (let i = 0; i < 3; i++) R(c, 137 + i * 5, -34, 3, 4, '#c98a4b'); mid(c, 'CHAI', 131, -24, C.yel); front(c, 126, -4, { top: '#e8d3a4', skin: SKIN[1] }); box(c, 108, -26, 44, 26, C.wood); mid(c, 'CHAI', 130, -18, C.yel); box(c, 114, -38, 12, 9, C.steel);
  R(c, 288, -11, 11, 11, C.ink); R(c, 291, -8, 5, 5, C.steel); R(c, 318, -11, 11, 11, C.ink); R(c, 321, -8, 5, 5, C.steel); R(c, 288, -20, 16, 9, C.cyan); R(c, 300, -12, 18, 4, C.cyan); limb(c, 317, -27, 322, -12, 4, C.cyan); R(c, 313, -30, 7, 2, C.ink); R(c, 288, -23, 15, 3, C.ink);
  // the building, cut open where the café is
  R(c, 398, -300, 2294, 300, C.ink); R(c, 400, -298, 2290, 298, '#574076'); R(c, 2690, FLOOR, 810, 160, '#574076'); R(c, 394, -304, 2302, 7, C.ink); R(c, 395, -303, 2300, 4, '#7d5f9c');
  for (let x = 772; x < 3440; x += 58) { R(c, x, -140, 34, 42, C.ink); R(c, x + 2, -138, 30, 38, rnd(x) > .6 ? '#ffc861' : '#332750'); R(c, x + 16, -138, 2, 38, C.ink); R(c, x - 3, -98, 40, 4, '#7d5f9c'); }
  R(c, 760, -84, 2740, 5, '#7d5f9c'); for (let x = 772; x < 3440; x += 116) { R(c, x, -62, 92, 62, C.ink); R(c, x + 2, -60, 88, 60, '#4a4468'); for (let j = -56; j < 0; j += 5) R(c, x + 2, j, 88, 1, '#38325a'); }
  // New Shop
  R(c, 406, -58, 86, 58, C.ink); R(c, 408, -56, 82, 56, '#ffcf73'); for (let s = 0; s < 3; s++) { R(c, 408, -42 + s * 14, 82, 2, C.woodD); for (let k = 0; k < 11; k++) R(c, 411 + k * 7, -50 + s * 14, 5, 8, [C.pink, C.cyan, C.green, '#e07b3f', C.cream][(k + s * 2) % 5]); } R(c, 408, -14, 82, 14, C.wood); R(c, 404, -72, 90, 15, C.ink); R(c, 405, -71, 88, 13, C.cream); mid(c, 'NEW SHOP', 449, -68, '#c0392b');
  glow(c, 449, -108, 72, C.yel, .9); box(c, 404, -128, 90, 46, C.ink, C.yel); mid(c, 'GGWP', 445, -121, C.yel, 3); mid(c, 'GAMING CAFÉ'.replace('É', 'E'), 449, -94, C.pink);
  for (const x of [414, 456]) { R(c, x, -244, 30, 50, C.ink); R(c, x + 2, -242, 26, 46, '#b56bd6'); R(c, x + 14, -242, 2, 46, C.ink); }
  // the stairs
  R(c, 500, -290, 260, 290, '#3a2a58'); R(c, 500, CEIL + 6, 260, 2, C.yel); for (let i = 0; i < 40; i++) { R(c, 500 + i * 6, -4 - i * 4, 260 - i * 6, 4, i % 2 ? '#241a3c' : '#281d42'); R(c, 500 + i * 6, -4 - i * 4, 6, 1, C.yel); } R(c, 740, FLOOR, 20, 160, '#241a3c');
  for (let i = 0; i < 6; i++) { R(c, 520 + i * 40, -40 - i * 26.6, 2, 26, C.steel); } limb(c, 742, -186, 516, -36, 3, C.steel);
  sign(c, '2ND FLOOR', 516, -122, C.cream); R(c, 516, -112, 50, 1, C.yel); box(c, 604, -190, 34, 44, C.pink); bolt(c, 611, -184, 4, C.yel); box(c, 654, -232, 40, 48, '#2a4a7a'); mid(c, 'GOOD', 674, -224, C.cream); mid(c, 'GAME', 674, -214, C.yel); R(c, 662, -202, 24, 10, C.pink); 
  // ten gaming PCs
  room(c, 760, 1230, '#2c1d4a', C.pink, '#3a2a5e'); mid(c, 'SQUAD READY', 996, -266, C.yel, 2);
  R(c, 772, FLOOR - 40, 448, 4, C.ink); R(c, 772, FLOOR - 39, 448, 3, C.wood);
  for (let i = 0; i < 10; i++) { const x = 796 + i * 44; glow(c, x, FLOOR - 70, 30, i > 7 ? C.green : C.cyan, .8); R(c, x - 18, FLOOR - 84, 36, 29, C.ink); R(c, x - 3, FLOOR - 56, 6, 17, C.ink); box(c, x + 13, FLOOR - 36, 12, 24, '#241a3c'); }
  // sofa corner: two PS5 and one PS4
  room(c, 1230, 1590, '#3b1f4a', C.cyan, '#4a2a58'); mid(c, 'PLAYER 2 READY?', 1408, -267, C.cyan, 2);
  for (let i = 0; i < 3; i++) { const x = 1296 + i * 112; glow(c, x, FLOOR - 66, 56, C.cyan, .5); box(c, x - 36, FLOOR - 88, 72, 36, C.ink, C.steel); box(c, x - 40, FLOOR - 42, 80, 12, C.woodD); if (i < 2) { R(c, x + 25, FLOOR - 58, 9, 17, C.ink); R(c, x + 26, FLOOR - 57, 2, 15, '#fff'); R(c, x + 31, FLOOR - 57, 2, 15, '#fff'); R(c, x + 29, FLOOR - 55, 1, 12, C.cyan); } else { R(c, x - 11, FLOOR - 47, 22, 5, '#0c0a18'); R(c, x - 11, FLOOR - 45, 22, 1, C.cyan); } mid(c, i < 2 ? 'PS5' : 'PS4', x, FLOOR - 39, C.cream); }
  // racing
  room(c, 1590, 1950, '#1d2452', C.yel, '#2b3368'); for (let x = 1596; x < 1944; x += 8) for (let j = 0; j < 2; j++) if ((x / 8 + j) % 2 < 1) R(c, x, FLOOR - 34 + j * 4, 8, 4, C.cream); mid(c, 'HEAD TO HEAD', 1768, -267, C.yel, 2);
  for (let i = 0; i < 2; i++) { const x = 1610 + i * 170; glow(c, x + 71, FLOOR - 60, 80, C.pink, .5); box(c, x, FLOOR - 88, 142, 44, C.ink, C.steel); }
  // match night
  room(c, 1950, 2360, '#170f2c', '#6a3fa0', '#241a3c'); R(c, 2040, CEIL + 12, 232, 4, C.steel); R(c, 2046, CEIL + 16, 220, 82, C.ink);
  box(c, 1964, -250, 56, 17, '#c0243f'); mid(c, 'LIVE', 1996, -245, C.cream); R(c, 1970, -244, 5, 5, C.cream); box(c, 2290, -252, 54, 40, '#2a1c48', C.pink); mid(c, 'MATCH', 2317, -246, C.cream); mid(c, 'NIGHT', 2317, -236, C.yel); bolt(c, 2312, -227, 1, C.yel);
  // Maggi, sandwiches and drinks
  room(c, 2360, 2690, '#5b2f3f', '#ff9a56', '#6f3a44'); box(c, 2412, -262, 134, 54, '#1d2b2a', C.wood); sign(c, 'MAGGI', 2424, -257, C.yel, 2); sign(c, 'SANDWICHES', 2424, -239, C.cream); sign(c, 'COLD DRINKS', 2424, -229, C.cyan); bolt(c, 2514, -250, 2, C.pink);
  box(c, 2600, -246, 52, 86, '#d9e8f5'); for (let s = 0; s < 4; s++) { R(c, 2604, -227 + s * 19, 44, 2, C.steel); for (let k = 0; k < 6; k++) { R(c, 2606 + k * 7, -238 + s * 19, 5, 11, [C.pink, '#e07b3f', C.green, C.cyan, '#c0392b'][(k + s) % 5]); R(c, 2607 + k * 7, -240 + s * 19, 3, 2, C.ink); } } glow(c, 2626, -200, 60, C.cyan, .5);
  for (const x of [2440, 2478, 2516]) { R(c, x, CEIL + 4, 1, 14, C.ink); R(c, x - 5, CEIL + 16, 11, 5, C.yel); }
  // the terrace
  R(c, 2690, FLOOR, 720, 8, '#c98a6b'); R(c, 2690, FLOOR, 720, 1, C.cream); for (let x = 2690; x < 3410; x += 18) R(c, x, FLOOR + 1, 1, 7, '#8f5a48'); R(c, 2690, FLOOR + 8, 720, 2, C.ink);
  R(c, 2700, FLOOR - 27, 710, 4, C.ink); R(c, 2700, FLOOR - 26, 710, 2, C.cream); for (let x = 2704; x < 3410; x += 12) { R(c, x, FLOOR - 23, 4, 23, C.cream); R(c, x - 1, FLOOR - 14, 6, 4, C.cream); R(c, x + 3, FLOOR - 23, 1, 23, '#c9a98f'); }
  plant(c, 2716, FLOOR); plant(c, 2850, FLOOR); plant(c, 3150, FLOOR); for (const x of [2706, 2866, 3026, 3186]) { R(c, x, FLOOR - 92, 2, 92, C.ink); for (let i = 1; i < 20; i++) { const u = i / 20, sy = FLOOR - 91 + Math.sin(u * Math.PI) * 18; R(c, x + u * 160, sy, 8, 1, C.ink); if (i % 3 === 0) R(c, x + u * 160, sy + 1, 3, 3, C.yel); } }
  // on the roof
  for (const x of [900, 1500, 2200]) { R(c, x, -332, 34, 28, C.ink); R(c, x + 1, -331, 32, 26, '#2f2a4c'); R(c, x + 4, -336, 26, 5, C.ink); R(c, x + 4, -304, 3, 4, C.ink); } for (const x of [640, 1180, 1800, 2480]) { R(c, x, -340, 1, 38, C.ink); for (let i = 0; i < 4; i++) R(c, x - 9 + i, -338 + i * 5, 19 - i * 2, 1, C.ink); } R(c, 1300, -316, 120, 1, C.ink); R(c, 1300, -316, 1, 14, C.ink); R(c, 1420, -316, 1, 14, C.ink);[C.pink, C.yel, C.cyan, C.cream].forEach((k, i) => R(c, 1312 + i * 26, -315, 15, 12, k));
}
const TOP = 360, LEFT = 300; let still;
export function base() { if (!still) { still = document.createElement('canvas'); still.width = 3720; still.height = TOP + 80; const c = still.getContext('2d'); c.translate(LEFT, TOP); paint(c); } return still; }

/* everything that moves; x0 and x1 are what the camera can see */
export function live(c, t, x0, x1) {
  const see = (a, b) => b > x0 && a < x1;
  if (see(100, 160)) for (let i = 0; i < 3; i++) R(c, 120 + Math.sin(t * 2 + i) * 2, -42 - ((t * 7 + i * 5) % 15), 1, 2, C.cream);
  for (let i = 0; i < 10; i++) { const x = 796 + i * 44; if (!see(x - 22, x + 26)) continue;
    [shooter, pitch, shooter, duel, shooter][i % 5](c, x - 16, FLOOR - 82, 32, 25, t, i);
    for (let k = 0; k < 4; k++) R(c, x + 16, FLOOR - 33 + k * 5, 6, 2, `hsl(${(t * 60 + i * 36 + k * 40) % 360} 85% 62%)`); for (let k = 0; k < 9; k++) R(c, x - 9 + k * 2, FLOOR - 42, 1, 1, `hsl(${(t * 90 + k * 40) % 360} 85% 65%)`);
    if (i !== 6) sitter(c, x, FLOOR - 40, i, t, i % 2 ? C.cyan : C.pink); R(c, x - 11, FLOOR - 35, 22, 28, C.ink); R(c, x - 10, FLOOR - 34, 20, 26, '#33264f'); R(c, x - 5, FLOOR - 34, 10, 26, i % 2 ? '#c93a72' : '#d6a92c'); R(c, x - 1, FLOOR - 8, 3, 6, C.ink); R(c, x - 8, FLOOR - 3, 17, 2, C.ink);
  }
  for (let i = 0; i < 3; i++) { const x = 1296 + i * 112; if (!see(x - 50, x + 50)) continue;
    [pitch, duel, (a, b, d, e, f, g) => road(a, b, d, e, f, g, C.cyan, 4)][i](c, x - 34, FLOOR - 86, 68, 32, t);
    sitter(c, x - 15, FLOOR - 26, i * 2 + 1, t, null); sitter(c, x + 15, FLOOR - 26, i * 2 + 2, t + 1, null); R(c, x - 40, FLOOR - 21, 80, 21, C.ink); R(c, x - 39, FLOOR - 20, 78, 17, ['#c93a72', '#4b67c9', '#c93a72'][i]); R(c, x, FLOOR - 20, 1, 14, C.ink); R(c, x - 39, FLOOR - 6, 78, 2, '#00000044');
  }
  for (let i = 0; i < 2; i++) { const x = 1610 + i * 170; if (!see(x, x + 150)) continue; const k = i ? C.yel : C.pink, j = Math.sin(t * 17 + i) > .4 ? 1 : 0;
    road(c, x + 2, FLOOR - 86, 138, 40, t * 1.1, k, i * 3); R(c, x + 47, FLOOR - 86, 2, 40, C.ink); R(c, x + 94, FLOOR - 86, 2, 40, C.ink); sign(c, i ? '2ND' : '1ST', x + 6, FLOOR - 82, C.cream);
    const y = FLOOR - j; R(c, x + 24, FLOOR - 5, 92, 4, C.ink); R(c, x + 25, FLOOR - 4, 90, 2, k); // rig, seat, driver, wheel, pedals
    limb(c, x + 30, y - 42, x + 38, y - 10, 9, C.ink); limb(c, x + 32, y - 41, x + 40, y - 11, 6, k); R(c, x + 38, y - 14, 26, 9, C.ink); R(c, x + 39, y - 13, 24, 6, k);
    limb(c, x + 60, y - 18, x + 84, y - 8, 6, '#3b4a8c'); R(c, x + 48, y - 19, 18, 6, '#3b4a8c'); R(c, x + 85, y - 12, 4, 8, C.cream); R(c, x + 90, FLOOR - 16, 3, 12, C.steel);
    limb(c, x + 42, y - 33, x + 48, y - 18, 11, i ? '#3f9c7a' : '#4b67c9'); R(c, x + 41, y - 47, 13, 13, C.ink); R(c, x + 42, y - 46, 11, 11, SKIN[i]); R(c, x + 42, y - 46, 11, 4, HAIR); R(c, x + 42, y - 46, 5, 9, HAIR); R(c, x + 50, y - 41, 2, 2, C.ink); R(c, x + 44, y - 48, 3, 9, k);
    R(c, x + 53, y - 29, 17, 3, SKIN[i]); limb(c, x + 73, y - 35, x + 69, y - 22, 3, C.ink); R(c, x + 74, y - 28, 14, 3, C.steel); R(c, x + 86, y - 27, 4, 24, C.steel);
  }
  if (see(1950, 2360)) { arena(c, 2048, CEIL + 18, 216, 78, t); c.globalAlpha = .1; c.fillStyle = '#cfe6ff'; c.beginPath(); c.moveTo(2156, FLOOR - 2); c.lineTo(2048, CEIL + 18); c.lineTo(2264, CEIL + 18); c.fill(); c.globalAlpha = 1;
    for (let i = 0; i < 9; i++) { const x = 1984 + i * 42, u = Math.sin(t * 5 + i * 1.7) > .6; if (u && i % 3 === 1) { R(c, x - 14, FLOOR - 58, 4, 20, SKIN[i % 4]); R(c, x + 10, FLOOR - 58, 4, 20, SKIN[i % 4]); } sitter(c, x, FLOOR - 36 - (u && i % 3 === 1 ? 4 : 0), i, t, null); box(c, x - 12, FLOOR - 26, 24, 20, '#4a3468'); R(c, x - 10, FLOOR - 6, 2, 6, C.ink); R(c, x + 8, FLOOR - 6, 2, 6, C.ink); } }
  if (see(2360, 2690)) { front(c, 2470, FLOOR - 16, { top: C.pink, apron: C.cream, skin: SKIN[0], up: Math.sin(t * 1.5) > 0 }); front(c, 2530, FLOOR - 16, { top: C.yel, long: true, apron: C.cream });
    box(c, 2410, FLOOR - 36, 160, 36, C.wood); R(c, 2406, FLOOR - 40, 168, 5, C.ink); R(c, 2407, FLOOR - 39, 166, 3, C.cream); for (let x = 2414; x < 2566; x += 14) R(c, x, FLOOR - 33, 1, 31, C.woodD);
    for (const x of [2422, 2446]) { R(c, x, FLOOR - 47, 18, 7, C.ink); R(c, x + 1, FLOOR - 46, 16, 5, '#e8453c'); R(c, x + 2, FLOOR - 49, 14, 3, C.yel); for (let i = 0; i < 4; i++) { R(c, x + 3 + i * 4, FLOOR - 50 + i % 2, 2, 1, '#e0a52c'); R(c, x + 4 + i * 3 + Math.sin(t * 2 + i) * 2, FLOOR - 54 - ((t * 8 + i * 6) % 18), 1, 3, C.cream); } }
    for (const x of [2492, 2508]) { R(c, x, FLOOR - 44, 13, 4, C.ink); R(c, x + 1, FLOOR - 47, 11, 2, '#e0a860'); R(c, x + 1, FLOOR - 45, 11, 1, C.green); R(c, x + 1, FLOOR - 44, 11, 2, '#e0a860'); } R(c, 2546, FLOOR - 52, 7, 12, C.ink); R(c, 2547, FLOOR - 51, 5, 10, '#e07b3f'); R(c, 2550, FLOOR - 57, 1, 6, C.cream);
  }
  if (see(2900, 3130)) { front(c, 3060, FLOOR - 1, { top: C.cyan, skin: SKIN[2], up: Math.sin(t * 3) > 0 }); front(c, 3084, FLOOR - 1, { top: C.yel, long: true, skin: SKIN[0] }); front(c, 3108, FLOOR - 1, { top: '#3f9c7a', skin: SKIN[1], up: Math.sin(t * 3 + 2) > 0 }); }
}

/* the sky */
const HOURS = [[18, '#3b2a6b', '#c04a86', '#ffa25c'], [19.6, '#1d1646', '#5a2b78', '#c9507f'], [22, '#0f0d2b', '#1b1643', '#3a2768'], [26, '#0b0a22', '#14113a', '#2a1d58'], [28.3, '#14133c', '#3a2a6c', '#85457f'], [30, '#4a63b8', '#ee92a2', '#ffd884']];
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u);
export function sky(c, W, H, hour, horizon) {
  let i = HOURS.findIndex(h => h[0] >= hour); if (i < 1) i = hour <= 18 ? 1 : HOURS.length - 1;
  const a = HOURS[i - 1], b = HOURS[i], u = Math.min(1, Math.max(0, (hour - a[0]) / (b[0] - a[0]))), s = [1, 2, 3].map(k => mix(hex(a[k]), hex(b[k]), u)), N = 15, end = Math.max(60, horizon), at = k => { k = Math.min(1, k / N); return `rgb(${(k < .5 ? mix(s[0], s[1], k * 2) : mix(s[1], s[2], k * 2 - 1)).map(Math.round)})`; };
  for (let y = 0; y < H; y += 2) { const k = y / end * N, f = Math.floor(k); R(c, 0, y, W, 2, at(f)); if (k - f > .62) { c.fillStyle = at(f + 1); for (let x = (y / 2 % 2) * 2; x < W; x += 4) c.fillRect(x, y, 2, 1); } }
  const night = Math.min(1, Math.max(0, (hour - 18.6) / 1.4), Math.max(0, (29.6 - hour) / 1.2)); if (night > 0) { c.globalAlpha = night; for (let k = 0; k < 90; k++) R(c, rnd(k + 1) * W, rnd(k + 200) * end * .85, k % 9 ? 1 : 2, k % 9 ? 1 : 2, k % 5 ? '#cfc6ff' : C.yel); c.globalAlpha = 1; }
}
const disc = (c, x, y, r, col) => { for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r - j * j)); R(c, x - w, y + j, w * 2 + 1, 1, col); } };
const ridge = (c, W, y, off, a, f, n, col) => { c.fillStyle = col; for (let x = 0; x < W; x += 2) { const w = x + off, h = Math.round((Math.sin(w * f + n) + Math.sin(w * f * 2.3 + n * 2) * .5 + 1.5) * a / 2) * 2; c.fillRect(x, y - h, 2, h + 60); } };
export function far(c, W, camX, camY, hour, t) {
  if (camX < 520) { const y = -60 - camY; disc(c, 250 - camX * .25, y - 66 + (hour - 18) * 70, 20, '#ffe08a'); ridge(c, W, y, camX * .3, 14, .021, 1, '#8a3f86'); ridge(c, W, y + 14, camX * .45, 12, .03, 4, '#5e2f70'); }
  if (camX + W > 2690) { const y = FLOOR - 50 - camY, L = Math.round(W * .5 + (2960 - camX - W / 2) * .5), up = Math.min(1, Math.max(0, (hour - 28.6) / 1.4));
    disc(c, L - 46, y - 8 - up * 46, 22, '#fff0a8'); glow(c, L - 46, y - 8 - up * 46, 70, '#fff0a8', .6); ridge(c, W, y, camX * .25, 17, .018, 2, '#a8628e'); ridge(c, W, y + 6, camX * .35, 12, .027, 5, '#7a4a80');
    R(c, 0, y + 2, W, 200, '#7f8fd0'); for (let j = 0; j < 46; j += 3) { const w = 10 + rnd(j) * 40; for (let k = 0; k < 6; k++) R(c, (rnd(j * 7 + k) * (W + 60) + Math.sin(t + j) * 4) - 30, y + 4 + j, w, 1, k % 2 ? '#ffd8a0' : '#6a78bd'); }
    const P = (x, w, h, d) => { R(c, L + x, y + 6 - h, w, h, '#fff6e6'); R(c, L + x + w - 3, y + 6 - h, 3, h, '#e3b9a8'); for (let k = 4; k < w - 4; k += 7) { R(c, L + x + k, y + 9 - h, 3, 5, '#8a5a86'); if (h > 22) R(c, L + x + k, y + 18 - h, 3, 5, '#8a5a86'); } if (d) { const q = L + x + w / 2; R(c, q - 6, y - h + 2, 12, 5, '#fff6e6'); R(c, q - 5, y - h - 1, 10, 3, '#fff6e6'); R(c, q - 3, y - h - 3, 6, 2, '#fff6e6'); R(c, q, y - h - 7, 1, 4, C.ink); } R(c, L + x + 2, y + 8, w - 4, 5, '#cfc3e0'); };
    P(-62, 34, 15, 0); P(-34, 26, 24, 1); P(-10, 44, 18, 0); P(8, 12, 30, 1); P(32, 28, 24, 1); P(58, 30, 14, 0); R(c, L - 70, y + 6, 166, 2, '#8a5a68'); }
}
// one picture of a room, for the sections below the story
export function snap(cv, x, y, t = 4) { const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, -x, -y); c.drawImage(base(), -LEFT, -TOP); live(c, t, x, x + cv.width); }
export function frame(c, W, H, camX, camY, hour, t, px, py, step) {
  c.setTransform(1, 0, 0, 1, 0, 0); sky(c, W, H, hour, (camX < 700 ? -60 : FLOOR - 50) - camY); far(c, W, camX, camY, hour, t);
  c.setTransform(1, 0, 0, 1, -camX, -camY); const sx = Math.max(0, camX + LEFT), dx = sx - LEFT; c.drawImage(base(), sx, 0, W + 2, TOP + 80, dx, -TOP, W + 2, TOP + 80); R(c, camX, 80, W, H, C.ink); live(c, t, camX, camX + W); walker(c, px, py, step);
}
