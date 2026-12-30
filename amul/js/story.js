import { art, DRAWN } from './art.js';

// One long world, seen through a moving window. The milk runs along the ground from the first pail to the breakfast table.
const INK = '#1A1530';
// x: middle of the scene, y: its ground. w, h: how much must fit on a wide screen; pw: on a phone. pan: how far we move while reading, to both sides (end: a different distance at the end)
const S = [
  { x: 0, y: 0, w: 1000, h: 700, pw: 1000, pan: 60, stay: .9, sky: '#1B4DA1', land: '#12336F' },
  { x: 2900, y: 620, w: 1150, h: 560, pw: 1170, pan: 50, stay: 1, sky: '#E2231A', land: '#8E120D' },
  { x: 5900, y: 1240, w: 1560, h: 640, pw: 960, pan: 60, phonePan: 330, stay: 1.2, sky: '#FFC72C', land: '#1C8C4E' },
  { x: 9000, y: 1960, w: 1580, h: 760, pw: 1060, pan: 60, phonePan: 210, end: 540, phoneEnd: 1010, stay: 1.6, sky: '#CFE4FB', land: '#1B4DA1' },
  { x: 14000, y: 2560, w: 1500, h: 760, pw: 1060, pan: 1500, stay: 2, sky: '#141B4A', land: '#0B1033' },
  { x: 18600, y: 3160, w: 1250, h: 860, pw: 900, pan: 330, stay: 1.2, sky: '#FBD9CF', land: '#3A3357' },
  { x: 21600, y: 3960, w: 1040, h: 660, pw: 940, pan: 30, stay: 1, sky: '#FFC72C', land: '#E2231A' },
];
const GAP = .75, END = .8;
let t0 = 0;
for (const s of S) { s.a = t0; s.b = t0 += s.stay; t0 += GAP; }
const TOTAL = t0 - GAP + END;
export const LENGTH = TOTAL;

const ease = k => k * k * (3 - 2 * k), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k;
// the ground is flat in every scene and falls between them
const fall = S.slice(1).map((s, i) => { const m = [1450, 4050, 7170, 11700, 16650, 20100][i]; return { m, from: m - 330, to: m + 330, a: S[i].y, b: s.y }; });
const ground = x => { for (const f of fall) { if (x < f.from) return f.a; if (x < f.to) return mix(f.a, f.b, ease((x - f.from) / 660)); } return S.at(-1).y; };

// where the milk can be: from the pail to the strike it runs and stops; the villages start it again; inside the dairy it is in the pipes
const RUNS = [[45, 2340, 13, 13], [6700, 8364, 11, 22], [9640, 11700, 26, 30], [16650, 21230, 34, 44]];
const PIPE = [212, 184];
const milkY = x => {
  let y = ground(x);
  if (x > 8240 && x < 8400) y -= PIPE[0] * ease(clamp((x - 8240) / 110));
  if (x > 9630 && x < 9800) y -= PIPE[1] * (1 - ease(clamp((x - 9650) / 120)));
  return y;
};

const names = ['farmer-milking', 'village-dawn', 'strike-1946', 'collection-queue', 'dairy-vats', 'butter-table', 'train-engine', 'train-milk-wagon', 'night-bridge', 'city-morning', 'milkman-bicycle', 'breakfast-toast', 'milk-can', 'sun', 'moon', 'paint-texture', 'dots'];
const pics = {};
const load = n => new Promise(done => {
  const i = new Image();
  i.onload = () => {
    if (!DRAWN.has(n)) pics[n] = i;
    else { const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; c.getContext('2d').drawImage(i, 0, 0); pics[n] = c; }
    done();
  };
  i.onerror = done; i.src = art(n);
});

export function story(root) {
  const cv = root.querySelector('canvas'), ctx = cv.getContext('2d', { alpha: false }), words = [...root.querySelectorAll('.say')];
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  root.style.height = '850vh';      // how long the story is to scroll: more is slower
  let W = 0, H = 0, D = 1, seen = true, want = 0, at = null, before = 0, last = '';
  const size = () => { D = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = Math.round(W * D); cv.height = Math.round(H * D); last = ''; };
  new ResizeObserver(() => { size(); if (at !== null) draw(at, performance.now() / 1000); }).observe(cv); size();
  new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(root);
  names.forEach(n => load(n).then(() => { last = ''; }));

  const cam = t => {
    const phone = W < 760 || W / H < .95;
    const zoom = s => phone ? Math.min(W / s.pw, H * .5 / s.h) : Math.min(W * .62 / s.w, H * .74 / s.h);
    let i = S.findIndex(s => t <= s.b + GAP); if (i < 0) i = S.length - 1;
    const s = S[i], n = S[i + 1];
    const place = (s, k) => ({ x: s.x + mix(-(phone && s.phonePan || s.pan), (phone ? s.phoneEnd || s.phonePan : s.end) || s.pan, k), z: zoom(s) });
    let c = place(s, clamp((t - s.a) / s.stay));
    if (t > s.b && n) { const k = ease((t - s.b) / GAP), d = place(n, 0); c = { x: mix(c.x, d.x, k), z: mix(c.z, d.z, k) * (1 - .12 * Math.sin(k * Math.PI)) }; }
    return { ...c, y: ground(c.x), fx: phone ? .5 : .665, fy: phone ? .88 : .86, phone };
  };

  const put = (n, x, y, w, flip) => {
    const p = pics[n]; if (!p) return 0;
    const pw = p.naturalWidth || p.width, h = w * (p.naturalHeight || p.height) / pw;
    if (flip) { ctx.save(); ctx.translate(x, 0); ctx.scale(-1, 1); ctx.drawImage(p, -w / 2, y - h, w, h); ctx.restore(); } else ctx.drawImage(p, x - w / 2, y - h, w, h);
    return h;
  };
  const shape = (f, line = 5) => { if (f) { ctx.fillStyle = f; ctx.fill(); } if (line) { ctx.lineWidth = line; ctx.strokeStyle = INK; ctx.stroke(); } };
  // brush marks of the painted paper, over any flat colour. They belong to the world, so they move with it
  let grain = null;
  const brush = paint => {
    if (!grain) {
      const p = pics['paint-texture']; if (!p) return;
      // grey paper as see-through black: the same result as multiply, without its cost on every frame
      const c = document.createElement('canvas'); c.width = p.naturalWidth; c.height = p.naturalHeight;
      const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(p, 0, 0); const d = g.getImageData(0, 0, c.width, c.height);
      for (let i = 0; i < d.data.length; i += 4) { d.data[i + 3] = 255 - d.data[i]; d.data[i] = d.data[i + 1] = d.data[i + 2] = 0; }
      const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; o.getContext('2d').putImageData(d, 0, 0);
      grain = ctx.createPattern(o, 'repeat');
    }
    ctx.fillStyle = grain; paint();
  };
  let spots = null;
  const dotted = () => {
    if (!spots) { if (!pics.dots) return; spots = ctx.createPattern(pics.dots, 'repeat'); spots.setTransform(new DOMMatrix().scale(1 / 3)); }
    ctx.fillStyle = spots; ctx.fillRect(19500, S[6].y + 44, 5000, 720);
  };
  const disc = (x, y, r, f, line) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); shape(f, line); };

  // an ink line from a brush: thick here, thin there, and the same at the same place in the world
  const hand = x => (Math.sin(x * .013) + Math.sin(x * .031 + 2) + Math.sin(x * .073 + 5)) / 3;
  const ink = (pts, w = 5, seed = 0) => {
    const l = [], r = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1;
      const k = p[0] + p[1] * .7 + seed, h = w * (.56 + .36 * hand(k * 1.7)), o = w * .22 * hand(k * 2.9 + 40);
      l.push([p[0] - dy / n * (h + o), p[1] + dx / n * (h + o)]); r.push([p[0] + dy / n * (h - o), p[1] - dx / n * (h - o)]);
    }
    ctx.beginPath(); l.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); r.reverse().forEach(p => ctx.lineTo(...p)); ctx.closePath(); ctx.fillStyle = INK; ctx.fill();
  };

  // the long, round swells of something thick
  const roll = x => (Math.sin(x * .0155) + .55 * Math.sin(x * .037 + 2)) / 1.55;

  const milk = (from, to, w1, w2, x0, x1, time) => {
    const a = Math.max(from, Math.floor(x0 / 12) * 12), b = Math.min(to, x1); if (b <= a) return;
    const wide = x => mix(w1, w2, (x - from) / (to - from || 1)) * Math.sqrt(clamp(Math.min(x - from, to - x) / 40, .02));
    const mid = [], top = [], low = [];
    for (let x = a; ; x += 12) {
      const q = Math.min(x, b), w = wide(q), sl = (milkY(q + 5) - milkY(q - 5)) / 10, n = Math.hypot(sl, 1), y = milkY(q);
      // slow swells that run along, on an edge that is never quite even
      const h = w * (1 + .24 * roll(q - time * 95) + .07 * roll(q * 2.3 + 300)) * (1 + (b < to - 1 ? .45 * Math.exp(-(((b - q) / (w * 3 + 1)) ** 2)) : 0));
      top.push([q + sl / n * h, y - h / n]); mid.push([q + sl / n * h * .42, y - h * (.4 + .16 * roll(q * 1.4 + 90 - time * 40)) / n]); low.push([q, y + 4 + 1.5 * hand(q * 2 + 700)]);
      if (q === b) break;
    }
    // the front: a heavy round drop
    const nose = [], back = low.slice().reverse();
    let front = () => [];
    if (b < to - 1) {
      const p = top.at(-1), l = low.at(-1), ry = (l[1] - p[1]) / 2, rx = ry * (1.25 + (still.matches ? 0 : .08 * Math.sin(time * 2.4))), cy = p[1] + ry;
      const at = t => [mix(p[0], l[0], (t + 1.571) / 3.142) + rx * Math.cos(t) * (1 + .1 * Math.sin(t)), cy + ry * Math.sin(t)];
      for (let i = 1; i < 20; i++) nose.push(at(-1.571 + i / 20 * 3.142));
      // where the shade turns up into the drop
      front = (m, t0) => { const e = at(t0), o = []; for (let i = 1; i <= 8; i++) { const k = i / 8; o.push([(1 - k) ** 2 * m[0] + 2 * k * (1 - k) * mix(m[0], e[0], .75) + k * k * e[0], (1 - k) ** 2 * m[1] + 2 * k * (1 - k) * (m[1] + ry * .12) + k * k * e[1]]); } for (let i = 1; i <= 10; i++) o.push(at(mix(t0, 1.571, i / 10))); return o; };
    }
    const edge = [...top, ...nose, ...back];
    const path = p => { ctx.beginPath(); p.forEach((q, i) => i ? ctx.lineTo(...q) : ctx.moveTo(...q)); ctx.closePath(); };
    path(edge); ctx.fillStyle = '#fffdf8'; ctx.fill();
    ctx.save(); ctx.clip();
    // two thin washes in the shade, the second one smaller and darker, as watercolour dries
    const deep = mid.map((p, i) => [mix(p[0], low[i][0], .5), mix(p[1], low[i][1], .5 + .22 * roll(p[0] * 1.3 + 20))]);
    ctx.fillStyle = 'rgba(126,164,205,.32)'; path([...mid, ...front(mid.at(-1), -.45), ...back]); ctx.fill();
    ctx.fillStyle = 'rgba(92,128,178,.24)'; path([...deep, ...front(deep.at(-1), .3), ...back]); ctx.fill();
    ctx.globalAlpha = .45; path(edge); brush(() => ctx.fill()); ctx.globalAlpha = 1;
    ctx.restore();
    // short pen strokes that drift with the milk
    const drift = time * 26;
    for (let k = Math.floor((a - drift) / 190); k * 190 + drift < b; k++) {
      const f = Math.abs(Math.sin(k * 91.7)), x = k * 190 + drift + f * 90, len = 26 + f * 44; if (x < from + 40 || x + len > Math.min(b, to - 40)) continue;
      const pts = []; for (let i = 0; i <= 5; i++) { const q = x + len * i / 5, w = wide(q), sl = (milkY(q + 5) - milkY(q - 5)) / 10, n = Math.hypot(sl, 1), h = w * (.5 + .16 * f + .1 * Math.sin(i * .7)); pts.push([q + sl / n * h, milkY(q) - h / n]); }
      ctx.globalAlpha = .55; ink(pts, 1.7, k * 50); ctx.globalAlpha = 1;
    }
    ink([...top, ...nose], 5.4); ink(low, 5, 500);
  };

  const scene = {
    0: (c, time) => {
      ctx.fillStyle = '#FFC72C'; ctx.fillRect(-3000, -96, 7000, 110);
      brush(() => ctx.fillRect(-3000, -96, 7000, 110));
      for (const x of [-1840, 60, 1960]) put('village-dawn', x + c.x * .35, 4, 1901);
    },
    1: () => { put('strike-1946', 2900, S[1].y + 25, 1010); },
    2: () => { put('milk-can', 4960, S[2].y + 8, 96); put('collection-queue', 5900, S[2].y + 8, 1560); },
    3: () => { put('dairy-vats', 9000, S[3].y + 8, 1330); },
    4: (c, time) => {
      const y = S[4].y; ctx.fillStyle = '#fff';
      for (let i = 0; i < 90; i++) { const x = 11300 + i * 83 + (c.x - 14000) * .8, q = (i * 7919 % 97) / 97, r = 3 + (i * 31 % 5), sy = y - 330 - q * 1500;
        // keep the stars out of the words
        const px = W * c.fx + (x - c.x) * c.z, py = H * c.fy + (sy - c.y) * c.z; if (px < W * (c.phone ? 1 : .44) && py < H * (c.phone ? .46 : .62)) continue;
        ctx.beginPath(); ctx.arc(x, sy, r, 0, 7); ctx.fill(); }
      put('moon', c.x + (c.phone ? 260 : 520), y - (c.phone ? 640 : 560), 170);
      ctx.fillStyle = '#1E2A6B'; ctx.beginPath(); ctx.moveTo(10500, y + 20);
      for (let x = 10500; x < 18000; x += 40) ctx.lineTo(x, y - 90 - 60 * Math.sin((x - c.x * .6) * .0031) - 34 * Math.sin((x - c.x * .6) * .0083)); ctx.lineTo(18000, y + 20); ctx.fill(); brush(() => ctx.fill());
      for (let x = 10240; x < 17700; x += 1478) put('night-bridge', x + 740, y + 496, 1480);
      // the milk becomes the rails
      const l = Math.max(11690, Math.floor((c.x - 2600) / 24) * 24), rail = d => { const p = []; for (let x = l; x <= Math.min(16660, c.x + 2600); x += 24) p.push([x, y + d + 1.6 * hand(x * 2 + d * 60)]); return p; };
      const up = rail(-8), down = rail(8);
      if (up.length > 1) { ctx.beginPath(); up.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); down.slice().reverse().forEach(p => ctx.lineTo(...p)); ctx.fillStyle = '#fffdf8'; ctx.fill(); ctx.globalAlpha = .45; brush(() => ctx.fill()); ctx.globalAlpha = 1; ink(up, 4.4); ink(down, 4.4, 300); }
      const head = c.x + (c.phone ? 60 : 260);
      put('train-engine', head, y - 3, 900);
      for (let i = 0; i < 5; i++) put('train-milk-wagon', head - 786 - i * 674, y - 3, 675);
    },
    5: (c) => {
      const y = S[5].y; put('sun', c.x + (c.phone ? 350 : 560), y - (c.phone ? 540 : 830), 190);
      put('city-morning', 18600 + 480, y + 2, 1960); put('city-morning', 18600 + 2436, y + 2, 1960, true);
      put('milkman-bicycle', c.x + (c.phone ? 40 : 60) + (c.x - 18600) * .5, y - 26, 430);
    },
    6: () => {
      const y = S[6].y; ctx.fillStyle = '#fff';
      ctx.fillRect(19500, y + 44, 5000, 720); dotted();
      ctx.globalAlpha = .4; brush(() => ctx.fillRect(19500, y + 44, 5000, 720)); ctx.globalAlpha = 1; ctx.fillStyle = INK; ctx.fillRect(19500, y + 38, 5000, 6);
    },
  };

  const draw = (t, time) => {
    const c = cam(t), z = c.z, vw = W / z, vh = H / z, x0 = c.x - vw * c.fx, y0 = c.y - vh * c.fy, x1 = x0 + vw;
    ctx.setTransform(D * z, 0, 0, D * z, -x0 * z * D, -y0 * z * D);
    for (let i = 0; i < S.length; i++) {
      const l = i ? fall[i - 1].m : -9000, r = i < S.length - 1 ? fall[i].m : 40000;
      if (r < x0 - 200 || l > x1 + 200) continue;
      ctx.save(); ctx.beginPath(); ctx.moveTo(l - 60, y0 - 9); ctx.lineTo(l + 22, y0 + vh * .33); ctx.lineTo(l - 14, y0 + vh * .6); ctx.lineTo(l + 34, y0 + vh + 9); ctx.lineTo(r + 34, y0 + vh + 9); ctx.lineTo(r - 14, y0 + vh * .6); ctx.lineTo(r + 22, y0 + vh * .33); ctx.lineTo(r - 60, y0 - 9); ctx.closePath(); ctx.clip();
      ctx.fillStyle = S[i].sky; ctx.fillRect(x0 - 5, y0 - 5, vw + 10, vh + 10); brush(() => ctx.fillRect(x0 - 5, y0 - 5, vw + 10, vh + 10));
      const land = () => { ctx.beginPath(); ctx.moveTo(x0 - 20, y0 + vh + 20); const edge = []; for (let x = Math.floor(x0 / 16) * 16 - 32; x < x1 + 40; x += 16) edge.push([x, ground(x)]); edge.forEach(p => ctx.lineTo(...p)); ctx.lineTo(x1 + 40, y0 + vh + 20); ctx.closePath(); shape(S[i].land, 0); brush(() => ctx.fill()); ink(edge, 6, 90); };
      if (i === 0 || i === 6) { land(); if (i === 0) { scene[0](c, time); ctx.beginPath(); ctx.rect(x0 - 9, y0 - 9, vw + 18, vh + 18); ctx.clip(); land(); put('farmer-milking', 0, 16, 930); } else scene[6](c, time); }
      else if (i === 3) { land(); }
      else if (i === 4) { scene[4](c, time); }
      else { land(); scene[i](c, time); }
      ctx.restore();
    }
    // one white line through everything
    const lead = x1 - vw * .1, first = clamp(t / .5), head = t < S[0].b ? mix(45, lead, first * first) : lead;
    const show = still.matches ? 0 : time;
    if (S[3].x > x0 - 1600 && S[3].x < x1 + 1600) scene[3](c, time);
    for (const [a, b, w, v] of RUNS) milk(a, b, w, v, x0 - 60, Math.min(x1 + 60, head), show);
    // the butter from the churn, on its table; the milk runs on between the legs
    if (x1 > 9700 && x0 < 10500) put('butter-table', 10050, S[3].y + 16, 440);
    if (x1 > 21000) put('breakfast-toast', 21600, S[6].y + 86, 880);
    // the last wave fills the page with milk
    const f = clamp((t - S.at(-1).b) / END);
    if (f > 0) {
      ctx.setTransform(D, 0, 0, D, 0, 0); const lvl = mix(H + 40, -50, ease(f));
const line = (d, k) => { const p = []; for (let x = -24; x <= W + 30; x += 12) p.push([x, lvl + d + 15 * roll(x * .8 + show * 60 + k) + 4 * roll(x * 2.1 - show * 40 + k)]); return p; };
      const fill = (p, c) => { ctx.beginPath(); ctx.moveTo(-24, H + 60); p.forEach(q => ctx.lineTo(...q)); ctx.lineTo(W + 30, H + 60); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); };
      const crest = line(0, 0); fill(crest, '#fff');
      // a thin wash under the crest, then clean white, so the page below begins without a seam
      fill(line(16, 60), 'rgba(126,164,205,.3)'); fill(line(30, 140), '#fff'); ink(crest, 4.6);
    }
    words.forEach((w, i) => {
      const s = S[i], o = i ? clamp((t - s.a + .24) / .2) : 1, u = clamp((s.b + (i === 6 ? .3 : .2) - t) / .2), v = Math.min(o, u);
      w.style.opacity = v; w.style.visibility = v ? 'visible' : 'hidden'; w.style.translate = `0 ${(1 - o) * 26 - (1 - u) * 26}px`;
    });
  };

  const tick = ms => {
    requestAnimationFrame(tick); if (!seen) return;
    const box = root.getBoundingClientRect(); want = clamp(-box.top / (box.height - innerHeight)) * TOTAL;
    at = at === null || still.matches ? want : Math.abs(want - at) < .0006 ? want : mix(at, want, 1 - Math.exp(-Math.min(ms - before, 200) / 95)); before = ms;
    const key = still.matches ? at + ':' + W + H + Object.keys(pics).length : '';
    if (key && key === last) return; last = key;
    draw(at, ms / 1000);
  };
  requestAnimationFrame(tick);
  root.ready = true; window.__story = { jump: t => scrollTo(0, root.offsetTop + t / TOTAL * (root.offsetHeight - innerHeight)), S, TOTAL };
}
