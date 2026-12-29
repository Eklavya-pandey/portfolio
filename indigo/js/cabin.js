// The cabin: what one sees from a seat. A painted wall with windows, and behind them the place the flight goes to.
import { clamp, mix, ease, random } from './paint.js';

const OWN = { wall: 'art/cabin/wall.webp', wing: 'art/cabin/wing.webp' };
const kept = new Map();
export const picture = src => { if (!kept.has(src)) kept.set(src, new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { kept.delete(src); ok(null); }; i.src = src; })); return kept.get(src); };
const scene = n => `art/scene/${n}.webp`, card = n => `art/${n}.webp`;
// strips: [painting, height, where it stands, how fast it goes by, distance to the next one, every second one mirrored]   all in parts of the window's height
const PLACE = {
  DEL: { ground: ['#aeb4b8', '#8d9398'], grass: 1, at: .70, strips: [[scene('delhi-tower'), .62, .72, .5, 4.2], [scene('delhi-terminal'), .30, .72, .55, 2.1]] },
  IXL: { at: 1, strips: [[scene('leh-far'), .40, .66, .10], [scene('leh-middle'), .52, .90, .22], [scene('leh-near'), .46, 1.14, .5]] },
  COK: { ground: ['#4f9c9d', '#1d5f70'], waves: 1, at: .60, strips: [[scene('kochi-bank'), .34, .63, .3]], front: [[scene('kochi-houseboat'), .15, .78, .6, 2.6]] },
  BOM: { ground: ['#6fa9c4', '#2c6787'], waves: 1, at: .64, strips: [[scene('mumbai-skyline'), .46, .65, .2, 0, 1], [scene('mumbai-sea-link'), .40, .74, .4, 3]] },
  ATH: { card: card('athens') }, LHR: { card: card('london') }, CAN: { card: card('guangzhou') }, AMS: { card: card('amsterdam') }, FJR: { card: card('fujairah') }, KBV: { card: card('krabi') }, SEZ: { card: card('seychelles') }, BKB: { card: card('bikaner') },
  GOI: { card: card('goa') }, BLR: { card: card('bengaluru') }, HYD: { card: card('hyderabad') }, SXR: { card: card('srinagar') }, PNQ: { card: card('pune') }, AYJ: { card: card('ayodhya') }, BKK: { card: card('bangkok') }
};
const ABOVE = { at: 1, clouds: 1 };      // no painting of this city yet: high over the clouds
const missing = new Set();
export const place = code => missing.has(code) ? ABOVE : PLACE[code] || ABOVE;
export async function ready(code) { const p = place(code), all = [scene('clouds'), ...(p.card ? [p.card] : []), ...[...(p.strips || []), ...(p.front || [])].map(s => s[0]), ...Object.values(OWN)]; const got = await Promise.all(all.map(picture)); if (p.card && !got[1]) missing.add(code); got[0] = daylight(got[0]); return new Map(all.map((s, i) => [s, got[i]])); }

// the clouds are painted in greys, so that every scene can light them its own way: here it is a clear day
let bright = null;
function daylight(img) {
  if (!img || bright) return bright; const c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * img.height / img.width); const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, c.width, c.height); const d = g.getImageData(0, 0, c.width, c.height), p = d.data, D = [164, 182, 202], M = [221, 231, 240];
  for (let i = 0; i < p.length; i += 4) if (p[i + 3]) { const v = p[i] / 255, a = ease(.12, .46, v), b = ease(.44, .82, v); for (let k = 0; k < 3; k++) p[i + k] = mix(mix(D[k], M[k], a), 255, b); } g.putImageData(d, 0, 0); bright = document.createElement('canvas'); bright.width = c.width; bright.height = c.height; bright.getContext('2d').drawImage(c, 0, 0); return bright;      // a second one, because the first lives in slow memory
}
const INK = '#0b1450';
function clouds(g, img, w, h, t, list) { if (!img) return; const W = img.width / 2, H = img.height / 2; for (const [x, y, s, v, n] of list) { const cw = h * s, ch = cw * H / W, span = w + cw * 1.2, at = ((x * span + t * v * h) % span + span) % span - cw * 1.1; if (at < w && at + cw > 0) g.drawImage(img, n % 2 * W, (n > 1 ? 1 : 0) * H, W, H, at, y * h - ch / 2, cw, ch); } }
const SKY = (() => { const r = random(12); return Array.from({ length: 20 }, (_, i) => [r(), .10 + r() * .34, .5 + r() * .6, .012 + i * .001, Math.floor(r() * 4)]); })();
const SEA = (() => { const r = random(31); return Array.from({ length: 60 }, (_, i) => [r(), .50 + i / 60 * .62, .7 + i / 60 * 1.2, .02 + i / 60 * .08, Math.floor(r() * 4)]); })();

// the world outside, over the whole width w.  t: seconds, already with the direction of flight in it
export function outside(g, code, art, w, h, t, sun = .8, eye = null) {
  const p = place(code), k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, '#4f9ad8'); k.addColorStop(.42, '#9ccbee'); k.addColorStop(.75, '#e3f1fa'); g.fillStyle = k; g.fillRect(0, 0, w, h);
  if (p.card) { const i = art.get(p.card); if (i) { const wide = eye ? eye.w : w, mid = eye ? eye.x : w / 2, s = Math.max(wide * 1.08 / i.width, h * 1.08 / i.height), W = i.width * s, H = i.height * s; g.drawImage(i, mid - W / 2 + (W - wide) * .42 * Math.sin(t * .12), (h - H) * (i.height > i.width ? .33 : .45), W, H); } return; }
  if (sun !== null) { g.fillStyle = '#fff7d6'; g.beginPath(); g.arc(sun * w, h * .17, h * .07, 0, 7); g.fill(); }
  const sky = art.get(scene('clouds')); clouds(g, sky, w, h, t, SKY); if (p.clouds) { clouds(g, sky, w, h, t, SEA); return; }
  const strip = ([src, tall, foot, v, gap, turned]) => { const i = art.get(src); if (!i) return; const H = h * tall, W = H * i.width / i.height, step = gap ? gap * h : W, n0 = Math.floor((-t * v * h * .09 - W) / step); for (let n = n0; ; n++) { const x = n * step + t * v * h * .09; if (x > w) break; if (x + W < 0) continue; g.save(); g.translate(x + (n & 1 && turned ? W : 0), h * foot - H); if (n & 1 && turned) g.scale(-1, 1); g.drawImage(i, -.5, 0, W + 1, H); g.restore(); } };
  const land = () => { if (!p.ground) return; const y = p.at * h, f = g.createLinearGradient(0, y, 0, h); f.addColorStop(0, p.ground[0]); f.addColorStop(1, p.ground[1]); g.fillStyle = f; g.fillRect(0, y, w, h - y); if (p.grass) { g.fillStyle = '#8ca06a'; g.fillRect(0, y, w, h * .035); g.fillStyle = '#ffffffcc'; g.fillRect(0, h * .84, w, h * .012); }
    if (p.waves) { const r = random(7); g.lineCap = 'round'; for (let i = 0; i < 70; i++) { const q = r(), Y = y + (h - y) * q * q + 3, L = h * (.05 + q * .28) * (.5 + r()), span = w + L * 2, x = ((r() * span + t * h * (.02 + q * .07)) % span + span) % span - L; g.strokeStyle = r() > .45 ? '#ffffff55' : '#0d3f5a30'; g.lineWidth = 1 + q * h * .012; g.beginPath(); g.moveTo(x, Y); g.quadraticCurveTo(x + L / 2, Y - h * .006, x + L, Y); g.stroke(); } } };
  if (p.ground && code !== 'BOM') land(); p.strips.forEach((s, i) => { if (code === 'BOM' && i === 1) land(); strip(s); }); (p.front || []).forEach(strip);
}

// the wing, for someone on the left side, where the nose is on the right.  x: left edge of the window, row 15 sits right behind it
function wing(g, art, x, w, h, row) {
  const own = art.get(OWN.wing); if (!own || row < 8) return; const go = clamp((row - 15) * .034, -.24, .46), W = w * (1.34 + Math.max(0, -go) * 1.6), H = W * own.height / own.width; g.drawImage(own, x + w * (go > 0 ? go - .10 : go * 1.2 - .10), h * 1.02 - H, W, H);
}

// the opening in the painted wall: its middle, width and height.  PANEL: how much of the painting stands side by side
const HOLE = [448, 602.5, 276, 429], PANEL = 600, panel = { key: '', c: null };
// the view from a seat.  seat: { row, letter }, shade: 0 open to 1 closed, W and H: the size of the canvas
export function look(g, W, H, { code, art, seat, t, shade = 0, narrow }) {
  const left = 'ABC'.includes(seat.letter), far = { A: 0, F: 0, B: 1, E: 1, C: 2, D: 2 }[seat.letter], near = [1, .80, .64][far], way = left ? -1 : 1;
  const h = Math.min(H * (narrow ? .56 : .64), W * (narrow ? .92 : .5)) * near, w = h * HOLE[2] / HOLE[3], cx = W * (narrow ? .5 : .66), cy = H * (narrow ? .585 : .49), u = h / HOLE[3], gap = PANEL * u, xs = []; for (let x = cx - Math.ceil(cx / gap + 1) * gap; x < W + gap; x += gap) if (narrow || x - w * 1.25 > W * .27) xs.push(x);      // the left part of the wall is for the seat's number
  const wall = art.get(OWN.wall), top = cy - HOLE[1] * u, tall = 1200 * u; g.fillStyle = '#e8eff4'; g.fillRect(0, 0, W, H);
  // first the world in every opening, then the wall over it
  g.save(); g.beginPath(); for (const x of xs) g.roundRect(x - w * .54, cy - h * .53, w * 1.08, h * 1.06, w * .3); g.clip(); g.translate(0, cy - h / 2); outside(g, code, art, W, h, t * way + 400, left ? null : cx / W + .02, { x: cx, w: w * 1.08 }); g.restore();
  xs.forEach(x => { const own = Math.abs(x - cx) < 1, down = (own ? shade : place(code).card ? 1 : 0) * h * 1.04; g.save(); g.beginPath(); g.roundRect(x - w * .54, cy - h * .53, w * 1.08, h * 1.06, w * .3); g.clip();
    g.save(); g.translate(x, cy - h / 2); if (!left) g.scale(-1, 1); wing(g, art, -w / 2, w, h, seat.row + Math.round((cx - x) / gap) * (left ? 1 : -1)); g.restore();
    const s = g.createLinearGradient(x - w / 2, cy - h / 2, x + w / 2, cy + h / 2); s.addColorStop(0, '#ffffff40'); s.addColorStop(.3, '#ffffff00'); s.addColorStop(.62, '#ffffff00'); s.addColorStop(.63, '#ffffff1f'); s.addColorStop(.75, '#ffffff00'); g.fillStyle = s; g.fillRect(x - w, cy - h, w * 2, h * 2);
    if (down > 1) { const y = cy - h * .53 + down; g.fillStyle = '#e4ebf2'; g.fillRect(x - w, cy - h, w * 2, y - cy + h); g.fillStyle = '#b8c6d6'; g.fillRect(x - w, y - h * .035, w * 2, h * .035); g.fillStyle = INK; g.fillRect(x - w, y, w * 2, Math.max(1, h * .006)); } g.restore(); });
  if (wall) {      // the wall stands still, so it is put together once for every size
    const key = [W, H, near, narrow].join(); if (panel.key !== key) { panel.key = key; const c = panel.c = panel.c || document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; for (const x of xs) q.drawImage(wall, HOLE[0] - PANEL / 2, 0, PANEL, 1200, x - gap / 2, top, gap + 1, tall); const end = xs[0] - gap / 2; if (end > 0) q.drawImage(wall, 20, 0, 120, 1200, 0, top, end + 1, tall);
      q.strokeStyle = '#0b145030'; q.lineWidth = Math.max(1, H * .003); for (const x of xs) { q.beginPath(); q.moveTo(x - gap / 2, 0); q.lineTo(x - gap / 2, H); q.stroke(); } }
    g.drawImage(panel.c, 0, 0);
  }
  // sitting further in, the neighbours' seats stand in front of the window
  for (let i = 0; i < far; i++) { const sw = H * (.30 + i * .09), x = cx + way * -1 * H * (.30 - i * .10) - sw / 2 + (i ? H * .12 * way : 0), y = H * (.70 + (far - 1 - i) * -.03 + i * .06), f = g.createLinearGradient(x, y, x + sw, H); f.addColorStop(0, '#2a42b8'); f.addColorStop(1, '#0a1c78'); g.fillStyle = f; g.strokeStyle = INK; g.lineWidth = Math.max(2, H * .006); g.beginPath(); g.roundRect(x, y + H * .11, sw, H, sw * .16); g.fill(); g.stroke(); g.beginPath(); g.roundRect(x + sw * .10, y, sw * .80, H * .17, sw * .15); g.fillStyle = '#3f5ad2'; g.fill(); g.stroke(); g.strokeStyle = '#ffffff40'; g.beginPath(); g.moveTo(x + sw * .22, y + H * .045); g.lineTo(x + sw * .78, y + H * .045); g.stroke(); }
}
export const where = ({ row, letter }) => { const side = { A: 'Window', F: 'Window', B: 'Middle', E: 'Middle', C: 'Aisle', D: 'Aisle' }[letter]; return [side, row < 8 ? 'in front of the wing' : row < 21 ? 'over the wing' : 'behind the wing']; };
