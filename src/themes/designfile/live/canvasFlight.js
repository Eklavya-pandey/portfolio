/**
 * Camera moves between pages: out of one frame, across the canvas, into the next.
 */
import { createCursorElement } from './cursorEngine';

export const PAGE_GAP = 1120 + 260;
const FRAME_W = 1120;
const clamp01 = (t) => Math.min(1, Math.max(0, t));
const inOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const quad = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/* Same maths as CSS cubic-bezier() */
const bezier = (x1, y1, x2, y2) => (x) => {
  if (x <= 0 || x >= 1) return clamp01(x);
  const at = (a, b, t) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 24; i += 1) {
    const mid = (lo + hi) / 2;
    if (at(x1, x2, mid) < x) lo = mid;
    else hi = mid;
  }
  return at(y1, y2, (lo + hi) / 2);
};
/* Leaves fast and lands softly; the dive in waits a moment, then commits */
const zoomOutEase = bezier(0.55, 0, 0.18, 1);
const zoomInEase = bezier(0.75, 0, 0.12, 1);

/* Seconds: the slide starts before the zoom out has settled, then the view holds for a beat */
export const TIMING = {
  full: { out: 0.55, panAt: 0.45, pan: 0.6, zoomAt: 1.2, zoom: 0.6 },
  short: { out: 0.35, panAt: 0.2, pan: 0.38, zoomAt: 0.55, zoom: 0.35 }
};
export const flightLength = (k) => (k.zoomAt + k.zoom) * 1000;

/* Move between two cameras so that everything on screen travels in straight lines */
const blend = (from, to, t) => {
  const scale = Math.exp(Math.log(from.scale) + (Math.log(to.scale) - Math.log(from.scale)) * t);
  const k = Math.abs(from.scale - to.scale) < 0.001 ? t : (scale - from.scale) / (to.scale - from.scale);
  return { scale, x: from.x + (to.x - from.x) * k, y: from.y + (to.y - from.y) * k };
};

/* The view from above: the frame centred, its top edge in sight */
export const overview = (w, h, scale) => ({ scale, x: (w - FRAME_W * scale) / 2, y: h * 0.2 });

export const prefersStill = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function animate(ms, step, isStopped) {
  return new Promise((resolve) => {
    const start = performance.now();
    const tick = (now) => {
      const t = isStopped() ? 1 : clamp01((now - start) / ms);
      step(t);
      if (t < 1) requestAnimationFrame(tick);
      else resolve();
    };
    requestAnimationFrame(tick);
  });
}

export const pageCamera = (from, fit, view, dx, k) => (t) => {
  const s = t * (k.zoomAt + k.zoom);
  const far = overview(view.w, view.h, view.scale);
  const out = blend(from, far, zoomOutEase(clamp01(s / k.out)));
  const pan = quad(clamp01((s - k.panAt) / k.pan)) * dx;
  const into = clamp01((s - k.zoomAt) / k.zoom);
  const cam = into > 0 ? blend(far, fit, zoomInEase(into)) : out;
  return { ...cam, x: cam.x - pan * cam.scale };
};

export const zoomCamera = (from, to) => {
  const curve = to.scale < from.scale ? zoomOutEase : zoomInEase;
  return (t) => blend(from, to, curve(t));
};

/* One cursor travels to an element and clicks it */
export async function clickWithCursor(root, el, name, isStopped) {
  if (!el || isStopped()) return;
  const cursor = createCursorElement(name, root);
  cursor.classList.add('is-in', 'is-pilot');
  const from = { x: window.innerWidth * 0.55, y: window.innerHeight * 0.62 };
  await animate(620, (t) => {
    const r = el.getBoundingClientRect();
    const k = inOut(t);
    const x = from.x + (r.left + Math.min(r.width * 0.6, 200) - from.x) * k;
    const y = from.y + (r.top + r.height * 0.55 - from.y) * k;
    cursor.style.transform = `translate(${x}px, ${y}px)`;
  }, isStopped);
  el.classList.add('is-pressed-by-cursor');
  await animate(170, () => {}, isStopped);
  el.classList.remove('is-pressed-by-cursor');
  setTimeout(() => cursor.remove(), 120);
}

/* Project cards arrive as a fanned deck, then take their places */
let hasDealt = false;
export function dealProjects(host) {
  if (hasDealt || !host || prefersStill()) return;
  const cards = [...host.querySelectorAll('main[data-page="work"] article.proj')].slice(0, 4);
  if (cards.length < 2 || !cards[0].animate) return;
  hasDealt = true;
  const base = cards[0].offsetTop;
  const centre = cards[0].parentElement.offsetWidth / 2;
  cards.forEach((card, i) => {
    const spread = i - (cards.length - 1) / 2;
    const fan = `translate(${centre - card.offsetLeft - card.offsetWidth / 2 + spread * 150}px, ${base - card.offsetTop + 90 + Math.abs(spread) * 16}px) rotate(${spread * 7}deg) scale(.62)`;
    card.style.position = 'relative';
    card.style.zIndex = String(5 + i);
    const run = card.animate(
      [
        { transform: fan, opacity: 0, offset: 0 },
        { transform: fan, opacity: 1, offset: 0.2 },
        { transform: fan, opacity: 1, offset: 0.48, easing: 'cubic-bezier(.65,0,.2,1)' },
        { transform: 'none', opacity: 1, offset: 1 }
      ],
      { duration: 1500 + i * 90, fill: 'backwards' }
    );
    const clean = () => {
      card.style.position = '';
      card.style.zIndex = '';
    };
    run.finished.then(clean, clean);
  });
}
