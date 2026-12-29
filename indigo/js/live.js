// The live map: a painted India, and every IndiGo aircraft that the open receivers can hear.
import { LAND, RIVERS, AIRPORTS } from './places.js';
const $ = q => document.querySelector(q), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), D = Math.PI / 180, calm = matchMedia('(prefers-reduced-motion: reduce)');
const map = $('#map'), g = map.getContext('2d'), card = $('#card'), q = $('#q'), hits = $('#hits'), INK = '#001b94';
const Y = lat => -Math.log(Math.tan(Math.PI / 4 + clamp(lat, -80, 80) * D / 2)) / D, LAT = y => (2 * Math.atan(Math.exp(-y * D)) - Math.PI / 2) / D;      // Mercator, in degrees, down is plus
const random = s => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// ---------- the painting under it, made once ----------
const BOX = { x0: 48, x1: 117, y0: Y(43), y1: Y(-3) }, FINE = 54, sheet = document.createElement('canvas'); sheet.width = (BOX.x1 - BOX.x0) * FINE; sheet.height = Math.round((BOX.y1 - BOX.y0) * FINE);
const round = (pts, closed) => { const p = new Path2D(), n = pts.length, P = pts.map(([x, y]) => [x, Y(y)]), mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (closed) { p.moveTo(...mid(P[n - 1], P[0])); P.forEach((a, i) => p.quadraticCurveTo(...a, ...mid(a, P[(i + 1) % n]))); p.closePath(); } else { p.moveTo(...P[0]); for (let i = 1; i < n - 1; i++) p.quadraticCurveTo(...P[i], ...mid(P[i], P[i + 1])); p.lineTo(...P[n - 1]); } return p; };
const land = new Path2D(); LAND.forEach(a => land.addPath(round(a, true))); const rivers = RIVERS.map(a => round(a, false));
const picture = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = `art/scene/${src}.webp`; });
let marks = [];
function paint(far) {
  const c = sheet.getContext('2d'), r = random(7), W = sheet.width, H = sheet.height, stroke = (x, y, len, wide, a, color, alpha) => { c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha = alpha; c.fillStyle = color; c.beginPath(); c.ellipse(0, 0, len, wide, 0, 0, 7); c.fill(); c.globalAlpha *= .5; for (let i = 0; i < 3; i++) c.fillRect(len * (.5 + r() * .3), (r() - .5) * wide * 1.5, len * (.3 + r() * .5), wide * .16); c.restore(); }, pick = a => a[r() * a.length | 0];
  const sea = c.createLinearGradient(0, 0, 0, H); sea.addColorStop(0, '#5fa9a8'); sea.addColorStop(.55, '#46959a'); sea.addColorStop(1, '#2f7480'); c.fillStyle = sea; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 1500; i++) stroke(r() * W, r() * H, 60 + r() * 130, 5 + r() * 9, (r() - .5) * .12, pick(['#6db5af', '#3b858d', '#57a2a2', '#2f7480']), .28);
  c.save(); c.scale(FINE, FINE); c.translate(-BOX.x0, -BOX.y0); c.lineJoin = 'round'; for (const [w, a] of [[1.5, .16], [.8, .2], [.34, .34]]) { c.globalAlpha = a; c.strokeStyle = '#c9e6d0'; c.lineWidth = w; c.stroke(land); }      // shallow water along the coast
  c.globalAlpha = 1; c.clip(land); c.setTransform(1, 0, 0, 1, 0, 0);
  const ground = c.createLinearGradient(0, H * .2, 0, H * .9); ground.addColorStop(0, '#f3cfb4'); ground.addColorStop(.35, '#f7d9ac'); ground.addColorStop(.7, '#d8cf95'); ground.addColorStop(1, '#a9bd7e'); c.fillStyle = ground; c.fillRect(0, 0, W, H);
  const at = (lon, lat) => [(lon - BOX.x0) * FINE, (Y(lat) - BOX.y0) * FINE];
  for (let i = 0; i < 6800; i++) { const lon = 48 + r() * 69, lat = -2 + r() * 44, wet = (lat < 21 && lon < 76.2 - (lat - 8) * .12 && lon > 72) || lon > 88 || lat < 11.5, dry = lon < 75 && lat > 23, high = lat > 28.5 + Math.max(0, 80 - lon) * .55 - Math.max(0, lon - 88) * .1; stroke(...at(lon, lat), 26 + r() * 60, 6 + r() * 11, -.35 + (r() - .5) * .5, pick(high ? ['#d9c3cf', '#efd6cf', '#c4b3cf'] : wet ? ['#8fb070', '#a9bd7e', '#7ba06a', '#c5c884'] : dry ? ['#f6cd97', '#fbe0b6', '#eeb98a'] : ['#e9cf97', '#cfc98c', '#f5dcae', '#dcbf87']), .34); }
  c.setTransform(FINE, 0, 0, FINE, -BOX.x0 * FINE, -BOX.y0 * FINE); c.lineCap = 'round'; for (const p of rivers) { c.strokeStyle = '#5fa9a8'; c.globalAlpha = .85; c.lineWidth = .13; c.stroke(p); } c.restore();
  if (far) for (const [lon, lat, wide] of [[73.2, 35.6, 6.6], [92.8, 28.7, 7], [88.2, 29, 7], [83.3, 29.8, 7], [78.3, 32.2, 7.6]]) {      // the Himalaya, from the Leh painting
    const w = wide * FINE, h = w * far.height / far.width * 1.35, s = document.createElement('canvas'); s.width = w; s.height = h; const k = s.getContext('2d'); k.drawImage(far, 0, 0, w, h); k.globalCompositeOperation = 'destination-in'; let m = k.createLinearGradient(0, 0, w, 0); m.addColorStop(0, '#0000'); m.addColorStop(.2, '#000'); m.addColorStop(.8, '#000'); m.addColorStop(1, '#0000'); k.fillStyle = m; k.fillRect(0, 0, w, h); m = k.createLinearGradient(0, h * .4, 0, h); m.addColorStop(0, '#000'); m.addColorStop(1, '#0000'); k.fillStyle = m; k.fillRect(0, 0, w, h); const [x, y] = at(lon, lat); c.globalAlpha = .92; c.drawImage(s, x - w / 2, y - h * .6); c.globalAlpha = 1; }
}

// ---------- the view ----------
const HOME = { x0: 67.2, x1: 97.6, y0: Y(36.2), y1: Y(6.6) }, view = { x: 80, y: Y(22), k: 20 }; let W = 1, H = 1, dpr = 1, least = 10, glide = null, touched = false, awake = 0;
const X = lon => (lon - view.x) * view.k + W / 2, V = lat => (Y(lat) - view.y) * view.k + H / 2, wake = (ms = 400) => { awake = Math.max(awake, performance.now() + ms); };
function home() { const top = W < 820 ? 130 : 84, foot = W < 820 ? 70 : 44, k = Math.min((W - 16) / (HOME.x1 - HOME.x0), (H - top - foot) / (HOME.y1 - HOME.y0)); return { x: (HOME.x0 + HOME.x1) / 2, y: (HOME.y0 + HOME.y1) / 2 - (top - foot) / 2 / k, k }; }
function keep() { least = Math.max(home().k * .92, W / (BOX.x1 - BOX.x0), H / (BOX.y1 - BOX.y0)); view.k = clamp(view.k, least, 190); const a = W / 2 / view.k, b = H / 2 / view.k; view.x = clamp(view.x, BOX.x0 + a, BOX.x1 - a); view.y = clamp(view.y, BOX.y0 + b, BOX.y1 - b); }
function flyTo(to) { touched = true; if (calm.matches) { Object.assign(view, to); keep(); wake(); return; } glide = { from: { ...view }, to, t: performance.now() }; wake(1000); }
function zoom(f, x = W / 2, y = H / 2) { glide = null; touched = true; const a = view.x + (x - W / 2) / view.k, b = view.y + (y - H / 2) / view.k; view.k = clamp(view.k * f, least, 190); view.x = a - (x - W / 2) / view.k; view.y = b - (y - H / 2) / view.k; keep(); wake(); }
function size() { W = innerWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2); map.width = W * dpr; map.height = H * dpr; if (!touched) Object.assign(view, home()); keep(); wake(); }

// ---------- the flights ----------
let flights = new Map(), chosen = null, news = null, skew = 0, trouble = false;
const R = 6371, far = (a, b) => { const p = Math.sin((b.lat - a.lat) * D / 2) ** 2 + Math.cos(a.lat * D) * Math.cos(b.lat * D) * Math.sin((b.lon - a.lon) * D / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(p)); };
const nowS = () => (Date.now() + skew) / 1e3; let LOST = 300;
// between two reports an aircraft goes on along its course, for a few minutes at most
function where(f, t = nowS()) { const age = clamp(t - f.t, 0, LOST), d = f.ground || f.v == null || f.track == null ? 0 : f.v * age / 1e3, lat = f.lat + d * Math.cos(f.track * D) / 111.2 || f.lat, lon = f.lon + d * Math.sin(f.track * D) / (111.2 * Math.cos(f.lat * D)) || f.lon, e = f.off ? Math.max(0, 1 - (performance.now() - f.off.at) / 1600) : 0, s = e * e * (3 - 2 * e); return { lat: lat + (f.off ? f.off.lat * s : 0), lon: lon + (f.off ? f.off.lon * s : 0) }; }
const name = f => { const n = f.call.slice(3); return /^\d+$/.test(n) ? `6E ${n}` : f.call; };
async function ask() {
  try {
    const r = await fetch('api/flights', { cache: 'no-store' }); if (!r.ok) throw 0; const j = await r.json(); trouble = false; skew = (Date.parse(r.headers.get('date')) || Date.now()) - Date.now(); LOST = j.every + 210;
    if (!news || news.at !== j.at) { const t = nowS(), next = new Map(); for (const f of j.flights) { const old = flights.get(f.id); f.trail = old ? old.trail : []; if (old && old.t !== f.t) { const a = where(old, t), b = where(f, t); if (far(a, b) < 120 && !calm.matches) f.off = { lat: a.lat - b.lat, lon: a.lon - b.lon, at: performance.now() }; } if (!old || old.t !== f.t) f.trail = [...f.trail, [f.lon, f.lat]].slice(-60); if (old && old.call === f.call) f.route = old.route; next.set(f.id, f); } flights = next; news = j; if (chosen && !flights.has(chosen)) { chosen = null; card.hidden = true; document.body.classList.remove('with'); } wake(1800); }
  } catch { trouble = true; }
  say(); if (chosen) show();
}
function say() {
  const el = $('#count'); if (!news) { el.innerHTML = trouble ? '<b>No live data</b><span>The flight data service is not answering. Trying again soon.</span>' : '<b>Looking for flights</b>'; return; }
  const n = [...flights.values()].filter(f => !f.ground).length, old = Math.round((Date.now() + skew - news.at) / 6e4); el.innerHTML = `<b>${n}+ in the air</b><span>${trouble || old > news.every / 60 + 4 ? `No new positions for ${Math.max(1, old)} min` : old < 1 ? 'Updated just now' : `Updated ${old} min ago`}</span>`;
  $('#credit').innerHTML = `Positions from <a href="https://${news.source}" target="_blank" rel="noopener">${news.source}</a>${news.source === 'adsb.lol' ? ' (<a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener">ODbL</a>)' : ''}${news.routes ? ', routes from <a href="https://www.adsbdb.com" target="_blank" rel="noopener">adsbdb</a>' : ''}. Volunteer receivers miss some aircraft. Not made or endorsed by IndiGo. Not for navigation.`;
}
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), fits = f => { const r = f.route, p = where(f); return r && far(r.from, p) + far(p, r.to) < far(r.from, r.to) * 1.3 + 150; };
// moves the map so that the aircraft stands in the part the card leaves free; without `always` only when the card hides it
function bring(f, always) {
  const p = where(f), c = card.getBoundingClientRect(), v = glide ? glide.to : view, x = (p.lon - v.x) * v.k + W / 2, y = (Y(p.lat) - v.y) * v.k + H / 2, near = 34; if (!always && !(x > c.left - near && x < c.right + near && y > c.top - near && y < c.bottom + near)) return;
  const k = always ? Math.max(view.k, 52) : v.k, beside = W - c.right > 220, midX = beside ? (c.right + W) / 2 : W / 2, midY = beside ? H / 2 : (130 + c.top) / 2; flyTo({ x: p.lon - (midX - W / 2) / k, y: Y(p.lat) - (midY - H / 2) / k, k });
}
async function choose(id, move) {
  const f = flights.get(id); if (!f) return; chosen = id; document.body.classList.add('with'); show(); wake(1200); bring(f, move);
  if (f.route === undefined && news.routes) { try { f.route = (await (await fetch(`api/route/${encodeURIComponent(f.call)}`)).json()).route || null; } catch { f.route = undefined; f.miss = true; } const n = flights.get(id); if (n) n.route = f.route; if (chosen === id) { show(); if (n) bring(n, false); } wake(1200); }
}
function leave() { chosen = null; card.hidden = true; document.body.classList.remove('with'); wake(); map.focus({ preventScroll: true }); }
function show() {
  const f = flights.get(chosen); if (!f) return; const p = where(f), ok = fits(f), r = f.route, feet = f.alt == null ? null : Math.round(f.alt / .3048 / 100) * 100, kmh = f.v == null ? null : Math.round(f.v * 3.6), age = Math.max(0, Math.round(nowS() - f.t)); let way = '';
  if (ok) { const done = far(r.from, p), left = far(p, r.to), min = left / (kmh || 1) * 60, h = Math.floor(min / 60), m = Math.round(min % 60 / 5) * 5; way = `<p class="way">${esc(r.from.city)} to ${esc(r.to.city)}</p><div class="bar"><i style="width:${clamp(done / (done + left) * 100, 2, 98).toFixed(1)}%"></i></div><div class="ends"><span>${esc(r.from.code)}</span><span>${esc(r.to.code)}</span></div><p class="quiet">${f.ground || !kmh || kmh < 250 ? `${Math.round(left).toLocaleString('en-IN')} km to go` : `${Math.round(left).toLocaleString('en-IN')} km to go, about ${m === 60 ? `${h + 1} h` : h ? `${h} h ${m} min` : `${Math.max(5, m)} min`} at this speed`}</p>`; }
  else if (news.routes) way = `<p class="quiet">${f.miss ? 'The route could not be loaded.' : r === undefined ? 'Looking up the route' : 'Route not known for this flight.'}</p>`;
  const does = f.ground ? 'On the ground' : f.climb > 1.5 ? 'Climbing' : f.climb < -1.5 ? 'Descending' : 'Cruising', dir = f.track == null ? '' : ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round(f.track / 45) % 8], had = !card.hidden && card.dataset.id === f.id;
  const inside = `<button class="shut" type="button" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button><h2>${esc(name(f))}</h2>${way}<dl><div><dt>Height</dt><dd>${f.ground ? 'On the ground' : feet == null ? 'Not sent' : `${feet.toLocaleString('en-IN')} ft`}</dd></div><div><dt>Speed</dt><dd>${kmh == null ? 'Not sent' : `${kmh} km/h`}</dd></div><div><dt>Heading</dt><dd>${dir ? dir[0].toUpperCase() + dir.slice(1) : 'Not sent'}</dd></div></dl><p class="quiet">${does}. ${age < 60 ? 'Heard less than a minute ago' : `Last heard ${Math.round(age / 60)} min ago, position estimated since`}.</p>`;
  if (card.dataset.html !== inside) { const held = card.contains(document.activeElement); card.innerHTML = inside; card.dataset.html = inside; card.dataset.id = f.id; card.querySelector('.shut').onclick = leave; if (held) card.querySelector('.shut').focus(); } if (!had) card.hidden = false;
}

// ---------- drawing ----------
const jet = new Path2D('M0-13C1.5-13 2-10.500 2-8L2-3.500 12.500 3.500 12.500 5.600 2 2.600 1.600 8.600 5 11.400 5 12.900 0 11.700-5 12.900-5 11.400-1.600 8.600-2 2.600-12.500 5.600-12.500 3.500-2-3.500-2-8C-2-10.500-1.500-13 0-13Z'), tail = new Path2D('M-1.700 6.500L1.700 6.500 1.600 8.600 5 11.400 5 12.900 0 11.700-5 12.900-5 11.400-1.600 8.600Z M12.500 3.500L12.500 5.600 9.300 4.700 9.300 1.400Z M-12.500 3.500L-12.500 5.600-9.300 4.700-9.300 1.400Z');
const arc = (a, b, n = 48) => { const p = c => [Math.cos(c.lat * D) * Math.cos(c.lon * D), Math.cos(c.lat * D) * Math.sin(c.lon * D), Math.sin(c.lat * D)], A = p(a), B = p(b), w = Math.acos(clamp(A[0] * B[0] + A[1] * B[1] + A[2] * B[2], -1, 1)) || 1e-6; g.beginPath(); for (let i = 0; i <= n; i++) { const t = i / n, s = Math.sin((1 - t) * w) / Math.sin(w), e = Math.sin(t * w) / Math.sin(w), v = A.map((x, k) => x * s + B[k] * e), lat = Math.asin(clamp(v[2], -1, 1)) / D, lon = Math.atan2(v[1], v[0]) / D; g.lineTo(X(lon), V(lat)); } };
let spots = [];
function draw() {
  const k = view.k, t = nowS(); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(sheet, X(BOX.x0), (BOX.y0 - view.y) * k + H / 2, (BOX.x1 - BOX.x0) * k, (BOX.y1 - BOX.y0) * k);
  g.save(); g.translate(W / 2 - view.x * k, H / 2 - view.y * k); g.scale(k, k); g.lineJoin = 'round'; g.lineWidth = 1.7 / k; g.strokeStyle = '#00136e'; g.globalAlpha = .8; g.stroke(land); g.restore();
  const near = k / home().k, sel = flights.get(chosen), grow = clamp(.38 + near * .24, .5, 1.6) * (W < 820 ? .92 : 1);
  for (const m of marks) if (m.img) { const h = m.h * clamp(W / 1100, .62, 1) * clamp(near, 1, 2.6), w = h * m.img.width / m.img.height, x = X(m.lon) + m.dx * h, y = V(m.lat) + m.dy * h; if (x > -w && x < W + w) g.drawImage(m.img, x - w / 2, y - h, w, h); }
  // airports and their names
  const taken = [], names = []; const face = g.font = `650 ${W < 820 ? 13 : 14.5}px "Anek Latin Variable",sans-serif`; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const ends = sel && fits(sel) ? [sel.route.from.code, sel.route.to.code] : [];
  for (const a of AIRPORTS) { const on = ends.includes(a.code); if (a.rank > (near < 1.5 ? 1 : near < 2.8 ? 2 : 3) && !on) continue; const x = X(a.lon), y = V(a.lat); if (x < -80 || x > W + 20 || y < -20 || y > H + 20) continue; const w = g.measureText(a.city).width, left = x + w + 18 > W, b = [left ? x - w - 10 : x, y - 9, w + 12, 18]; g.beginPath(); g.arc(x, y, on ? 5 : 3.4, 0, 7); g.fillStyle = on ? '#6f8bff' : '#fff'; g.fill(); g.lineWidth = 1.8; g.strokeStyle = INK; g.stroke(); if (!on && taken.some(o => b[0] < o[0] + o[2] && o[0] < b[0] + b[2] && b[1] < o[1] + o[3] && o[1] < b[1] + b[3])) continue; taken.push(b); names.push(() => { g.textAlign = left ? 'right' : 'left'; g.lineWidth = 4; g.strokeStyle = '#ffffffd9'; g.strokeText(a.city, x + (left ? -8 : 8), y); g.fillStyle = INK; g.fillText(a.city, x + (left ? -8 : 8), y); }); }
  if (sel && fits(sel)) { const p = where(sel, t); g.lineCap = 'round'; g.lineWidth = 3.2; g.strokeStyle = INK; arc(sel.route.from, p); g.stroke(); g.setLineDash([2, 9]); g.lineWidth = 3.6; arc(p, sel.route.to); g.stroke(); g.setLineDash([]); }
  else if (sel && sel.trail.length > 1) { g.beginPath(); sel.trail.forEach(([x, y]) => g.lineTo(X(x), V(y))); const p = where(sel, t); g.lineTo(X(p.lon), V(p.lat)); g.lineWidth = 3.2; g.strokeStyle = INK; g.stroke(); }
  // shadows first, further away the higher they fly
  spots = []; const list = [...flights.values()].filter(f => f.id !== chosen); if (sel) list.push(sel); const seen = list.map(f => { const p = where(f, t); return { f, x: X(p.lon), y: V(p.lat) }; }).filter(o => o.x > -30 && o.y > -30 && o.x < W + 30 && o.y < H + 30);
  for (const o of seen) { const s = grow * (o.f.ground ? .62 : 1) * (o.f.id === chosen ? 1.4 : 1), up = o.f.ground ? 1 : 3 + (o.f.alt || 0) / 1500; o.s = s; g.save(); g.translate(o.x - up * .7, o.y + up * 1.25); g.rotate((o.f.track || 0) * D); g.scale(s, s); g.globalAlpha = .2; g.fillStyle = '#00136e'; g.fill(jet); g.restore(); }
  for (const o of seen) { const on = o.f.id === chosen; g.save(); g.translate(o.x, o.y); if (on) { g.beginPath(); g.arc(0, 0, 25 * grow, 0, 7); g.fillStyle = '#3d5af16b'; g.fill(); } g.rotate((o.f.track || 0) * D); g.scale(o.s, o.s); if (t - o.f.t > LOST) g.globalAlpha = .45; g.lineWidth = 2.6; g.strokeStyle = INK; g.stroke(jet); g.fillStyle = o.f.ground ? '#cbd7ff' : '#fff'; g.fill(jet); g.fillStyle = INK; g.fill(tail); g.restore(); spots.push(o); }
  g.font = face; g.textBaseline = 'middle'; names.forEach(f => f());
}
let last = 0; function step(now) {
  requestAnimationFrame(step); if (now > awake && now - last < (calm.matches ? 1000 : 120)) return; last = now;
  if (glide) { const u = clamp((now - glide.t) / 900, 0, 1), e = u < .5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2, a = glide.from, b = glide.to; view.k = Math.exp(Math.log(a.k) + (Math.log(b.k) - Math.log(a.k)) * e); view.x = a.x + (b.x - a.x) * e; view.y = a.y + (b.y - a.y) * e; keep(); if (u >= 1) glide = null; }
  draw();
}

// ---------- hands ----------
const at = (x, y, reach) => { let best = null, d = reach; for (const o of spots) { const e = Math.hypot(o.x - x, o.y - y); if (e < d) { d = e; best = o; } } return best; }, fingers = new Map(); let moved = 0, spread = 0;
map.addEventListener('pointerdown', e => { map.setPointerCapture(e.pointerId); fingers.set(e.pointerId, [e.clientX, e.clientY]); if (fingers.size === 1) moved = 0; else moved = 99; const p = [...fingers.values()]; spread = p[1] ? Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]) : 0; glide = null; });
map.addEventListener('pointermove', e => {
  const was = fingers.get(e.pointerId); if (!was) { map.classList.toggle('over', !!at(e.clientX, e.clientY, 20)); return; } const n = fingers.size, dx = e.clientX - was[0], dy = e.clientY - was[1]; moved += Math.hypot(dx, dy); fingers.set(e.pointerId, [e.clientX, e.clientY]); if (moved < 6) return; touched = true; map.classList.add('drag'); view.x -= dx / n / view.k; view.y -= dy / n / view.k;
  if (n > 1) { const p = [...fingers.values()], s = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]); if (spread) zoom(s / spread, (p[0][0] + p[1][0]) / 2, (p[0][1] + p[1][1]) / 2); spread = s; } keep(); wake(); });
const lift = e => { if (!fingers.delete(e.pointerId)) return; spread = 0; map.classList.remove('drag'); if (e.type === 'pointerup' && moved < 6 && !fingers.size) { const o = at(e.clientX, e.clientY, e.pointerType === 'mouse' ? 20 : 30); if (o) choose(o.f.id); else if (chosen) leave(); } }; map.addEventListener('pointerup', lift); map.addEventListener('pointercancel', lift);
map.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-clamp(e.deltaY * (e.deltaMode ? 20 : 1), -120, 120) * (e.ctrlKey ? .012 : .0028)), e.clientX, e.clientY); }, { passive: false });
map.addEventListener('keydown', e => { const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (m) { touched = true; view.x += m[0] * 80 / view.k; view.y += m[1] * 80 / view.k; keep(); wake(); } else if (e.key === '+' || e.key === '=') zoom(1.4); else if (e.key === '-') zoom(1 / 1.4); else return; e.preventDefault(); });
const nudge = f => flyTo({ x: view.x, y: view.y, k: clamp(view.k * f, least, 190) }); $('#in').onclick = () => nudge(1.7); $('#out').onclick = () => nudge(1 / 1.7); $('#all').onclick = () => { flyTo(home()); };
addEventListener('keydown', e => { if (e.key === 'Escape' && !hits.hidden) shut(); else if (e.key === 'Escape' && chosen) leave(); });

// ---------- search ----------
let found = [], mark = -1; const shut = () => { hits.hidden = true; q.setAttribute('aria-expanded', 'false'); q.removeAttribute('aria-activedescendant'); };
function look() {
  const s = q.value.trim().toUpperCase().replace(/\s+/g, ' '), n = s.replace(/[^0-9A-Z]/g, '').replace(/^6E/, '').replace(/^IGO/, ''), every = /^(6E|IGO)$/.test(s.replace(/[^0-9A-Z]/g, '')); if (!s) return shut();
  const F = [...flights.values()].filter(f => (n || every) && f.call.slice(3).startsWith(n)).sort((a, b) => a.call.length - b.call.length || (a.call < b.call ? -1 : 1)).slice(0, 6), A = AIRPORTS.filter(a => a.city.toUpperCase().startsWith(s) || a.code.startsWith(s)).slice(0, 4);
  found = [...A.map(a => ({ go: () => { if (chosen) leave(); flyTo({ x: a.lon, y: Y(a.lat), k: 95 }); }, t: a.city, d: a.code })), ...F.map(f => ({ go: () => choose(f.id, true), t: name(f), d: f.ground ? 'On the ground' : f.alt == null ? 'In the air' : `${(Math.round(f.alt / .3048 / 100) * 100).toLocaleString('en-IN')} ft` }))]; mark = found.length ? 0 : -1; list();
}
function list() { hits.innerHTML = found.length ? found.map((h, i) => `<li role="option" id="h${i}" aria-selected="${i === mark}"><b>${esc(h.t)}</b><span>${esc(h.d)}</span></li>`).join('') : '<li class="none" role="option" aria-selected="false" aria-disabled="true">No match in the air now. Try a number like 6E 323, or a city.</li>'; hits.hidden = false; q.setAttribute('aria-expanded', 'true'); if (mark >= 0) q.setAttribute('aria-activedescendant', `h${mark}`); else q.removeAttribute('aria-activedescendant'); }
const take = i => { const h = found[i]; if (!h) return; shut(); q.value = h.t; map.focus({ preventScroll: true }); h.go(); };
q.addEventListener('input', look); q.addEventListener('focus', () => { q.select(); if (q.value) look(); }); q.addEventListener('blur', () => setTimeout(shut, 120));
q.addEventListener('keydown', e => { if (hits.hidden || !found.length) return; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { mark = (mark + (e.key === 'ArrowDown' ? 1 : -1) + found.length) % found.length; list(); e.preventDefault(); } });
hits.addEventListener('pointerdown', e => { e.preventDefault(); const li = e.target.closest('li[id]'); if (li) take(+li.id.slice(1)); }); $('#find').addEventListener('submit', e => { e.preventDefault(); if (hits.hidden) look(); if (!hits.hidden) take(Math.max(0, mark)); });

// ---------- begin ----------
size(); addEventListener('resize', size); paint(null); requestAnimationFrame(step);
Promise.all([picture('leh-far'), picture('delhi-tower'), picture('mumbai-gateway'), picture('kochi-houseboat'), picture('kochi-palm-1')]).then(([hills, tower, gate, boat, palm]) => { paint(hills); marks = [{ img: tower, lon: 77.1, lat: 28.57, dx: -.42, dy: -.02, h: 58 }, { img: gate, lon: 72.87, lat: 19.09, dx: -.95, dy: .3, h: 40 }, { img: boat, lon: 76.4, lat: 10.15, dx: -2.9, dy: .5, h: 24 }, { img: palm, lon: 80.17, lat: 12.99, dx: .75, dy: 1.15, h: 46 }]; wake(); });
document.fonts.ready.then(() => wake()); ask(); let tick = 0; setInterval(() => { if (document.hidden) return; tick++; if (tick % (news ? 6 : 2) === 0) ask(); else { say(); if (chosen) show(); } }, 5000); document.addEventListener('visibilitychange', () => { if (!document.hidden) { ask(); wake(); } });
