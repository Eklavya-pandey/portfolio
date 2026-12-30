import { frame, FLOOR, ROOMS as Q } from './world.js';
// where the walker is, and what time it is there
const CLOCK = [[40, 18], [500, 19], [760, 19.9], [995, 20.5], [1230, 21.7], [1410, 22.4], [1590, 23.6], [1770, 24.4], [1950, 25.6], [2150, 26.4], [2360, 27.6], [2520, 28.2], [2690, 29], [2985, 30]];
const START = 40, END = 2985, CUTS = [Q.stairs - 30, Q.pc, Q.couch, Q.race, Q.screen, Q.cafe, Q.lake + 60];
export function story(box) {
  const cv = box.querySelector('canvas'), c = cv.getContext('2d'), says = [...box.querySelectorAll('.say')], clock = box.querySelector('.clock'), title = box.querySelector('.title'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  let W, H, s, x = START, goal = START, shown = -1, last = 0, seen = true, bob = 0;
  const size = () => { const w = cv.parentNode.clientWidth, h = cv.parentNode.clientHeight; s = Math.max(2, Math.round(h / 225)); while (s > 2 && w / s < 200) s--; W = Math.ceil(w / s); H = Math.ceil(h / s); cv.width = W; cv.height = H; cv.style.width = `${W * s}px`; cv.style.height = `${H * s}px`; };
  const read = () => { const r = box.getBoundingClientRect(); goal = START + (END - START) * Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))); };
  const hourAt = p => { const i = Math.max(1, CLOCK.findIndex(k => k[0] >= p)), a = CLOCK[i - 1], b = CLOCK[i]; return a[1] + (b[1] - a[1]) * Math.min(1, Math.max(0, (p - a[0]) / (b[0] - a[0]))); };
  const draw = now => {
    const hour = hourAt(x), py = x < 500 ? 0 : x > 740 ? FLOOR : -Math.ceil((x - 500) / 6) * 4;
    const smooth = x < 500 ? 0 : x > 740 ? FLOOR : (x - 500) / 240 * FLOOR;
    frame(c, W, H, Math.round(x - W * (W < 260 ? .5 : .42)), Math.round(smooth - H * (H > W ? .6 : .66)), hour, calm.matches ? 2 : now / 1000, Math.round(x), py, x / 7);
    const n = CUTS.filter(k => x >= k).length; if (n !== shown) { says.forEach((e, i) => { e.classList.toggle('on', i === n); e.inert = i !== n; }); shown = n; }
    title.classList.toggle('off', x > START + 130);
    const m = Math.round(hour * 60 / 5) * 5 % 1440, h = Math.floor(m / 60), txt = `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; if (clock.textContent !== txt) clock.textContent = txt;
  };
  const tick = now => { requestAnimationFrame(tick); if (!seen || (now - last < 32 && Math.abs(goal - x) < .3)) return; const d = Math.min(60, now - last); last = now; x += calm.matches ? goal - x : (goal - x) * (1 - Math.exp(-d / 110)); if (Math.abs(goal - x) < .2) x = goal; draw(now); };
  size(); read(); x = goal; draw(0); addEventListener('resize', () => { size(); read(); draw(performance.now()); }); addEventListener('scroll', read, { passive: true });
  new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(box); requestAnimationFrame(tick);
  box.at = p => { goal = x = p; draw(3000); }; // for checks
}
