// Live positions for the map page. The browser asks this server, and the server asks the open flight data services.
// In public only adsb.lol is used: its data has an open licence (ODbL 1.0). It allows 500 requests a day without a key.
// adsb.fi is for personal, non-commercial use, and the routes of adsbdb may not be republished without permission: both only run on your own computer.
// OpenSky Network hears the most, but needs a written agreement for any live page. Ask them before adding it.
const AGENT = { 'User-Agent': 'live-map-concept/1.0', Accept: 'application/json' }, OURS = /^IGO[0-9A-Z]{1,5}$/, wait = ms => new Promise(r => setTimeout(r, ms));
const CIRCLES = [[28.5, 77], [24, 73], [25, 83], [25.5, 91], [18, 76], [18, 84], [11.5, 78]], OPEN = CIRCLES.filter(c => c[1] !== 73);
const get = async (url, ms = 9e3) => { const r = await fetch(url, { headers: AGENT, signal: AbortSignal.timeout(ms) }); if (!r.ok) { const e = new Error(`${new URL(url).host} answered ${r.status}`); e.status = r.status; throw e; } return r.json(); };
function add(all, j) {
  const now = (j.now > 1e12 ? j.now / 1e3 : j.now) || Date.now() / 1e3;
  for (const a of j.ac || j.aircraft || []) { const call = (a.flight || '').trim(); if (!OURS.test(call) || a.lat == null || a.lon == null) continue; all.set(a.hex, { id: a.hex, call, t: now - (a.seen_pos || 0), lon: a.lon, lat: a.lat, alt: typeof a.alt_baro === 'number' ? a.alt_baro * .3048 : null, ground: a.alt_baro === 'ground', v: a.gs == null ? null : a.gs * .5144, track: a.track, climb: a.baro_rate == null ? null : a.baro_rate * .00508 }); }
}
export async function adsbLol() {
  const all = new Map(), done = await Promise.allSettled(OPEN.map(([a, b]) => get(`https://api.adsb.lol/v2/point/${a}/${b}/250`))), good = done.filter(d => d.status === 'fulfilled');
  if (!good.length) throw done[0].reason; good.forEach(d => add(all, d.value)); return { at: Date.now(), source: 'adsb.lol', routes: false, every: 300, flights: [...all.values()] };
}
async function adsbFi() {
  const all = new Map(); let good = 0, last;
  for (const [a, b] of CIRCLES) { try { add(all, await get(`https://opendata.adsb.fi/api/v3/lat/${a}/lon/${b}/dist/250`)); good++; } catch (e) { last = e; if (e.status === 429) break; } await wait(1100); }
  if (!good) throw last; return { at: Date.now(), source: 'adsb.fi', routes: true, every: 90, flights: [...all.values()] };
}

// ---------- on your own computer ----------
let held = null, busy = null, tried = 0;
async function refresh() { tried = Date.now(); try { held = await adsbFi(); } catch (e) { console.warn('[live map]', e.message); held = { ...await adsbLol(), routes: true }; } }
const routes = new Map();
async function route(call) {
  const old = routes.get(call); if (old && Date.now() < old.until) return old.r; let r = null, keep = 36e5;
  try { const f = (await get(`https://api.adsbdb.com/v0/callsign/${call}`)).response?.flightroute, end = a => ({ code: a.iata_code, city: a.municipality, name: a.name, lat: a.latitude, lon: a.longitude }); if (f?.origin && f?.destination) { r = { from: end(f.origin), to: end(f.destination) }; keep = 432e5; } } catch (e) { if (e.status !== 404) keep = 6e4; }
  if (routes.size > 2000) routes.clear(); routes.set(call, { r, until: Date.now() + keep }); return r;
}
export async function feed(req, res, next) {
  const path = (req.url || '').split('?')[0], send = (code, body) => { res.statusCode = code; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.setHeader('Cache-Control', 'no-store'); res.end(JSON.stringify(body)); };
  if (path === '/api/flights') {
    const every = (held?.every || 90) * 1e3;
    if (!held || Date.now() - held.at > every) { if (!busy && Date.now() - tried > (held ? every : 15e3)) busy = refresh().catch(e => console.warn('[live map]', e.message)).finally(() => { busy = null; }); if (busy && !held) await busy; }
    return held ? send(200, held) : send(503, { error: 'The flight data services are not answering.' });
  }
  if (path.startsWith('/api/route/')) { const call = path.slice(11).toUpperCase(); return OURS.test(call) ? send(200, { route: await route(call) }) : send(400, { error: 'Not a call sign' }); }
  next();
}
