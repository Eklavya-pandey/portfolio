// Headings, facts and the last words. The scroll sets the time of each GSAP timeline, so they run forwards and backwards with the page.
import { clamp } from './paint.js';

function letters(h) {
  const all = []; h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
  for (const line of h.querySelectorAll('span')) { const t = line.textContent; line.textContent = ''; line.setAttribute('aria-hidden', 'true'); for (const c of t) { if (c === ' ') { line.append('\u00a0'); continue; } const i = document.createElement('i'); i.textContent = c; line.append(i); all.push(i); } } return all;
}
const HID = { yPercent: 150, rotation: 7, filter: 'blur(6px)' }, SEEN = { yPercent: 0, rotation: 0, filter: 'blur(0px)' };

export function words(stage, calm) {
  const G = window.gsap;
  const cards = [...stage.querySelectorAll('.card')].map(e => {
    const h = e.querySelector('h2'), p = e.querySelector('p'), l = letters(h), from = +e.dataset.in, to = +e.dataset.out;
    const tl = G && G.timeline({ paused: true, defaults: { ease: 'none' } })      // 0 to 1 it comes, 1 to 2 it stands, 2 to 3 it goes
      .fromTo(e, { '--k': 0 }, { '--k': 1, duration: .7 }, 0).fromTo(h, { scale: 1.08 }, { scale: 1, duration: 1, ease: 'power3.out' }, 0)
      .fromTo(l, HID, { ...SEEN, duration: .55, ease: 'power3.out', stagger: { amount: .45 } }, 0)
      .fromTo(p, { yPercent: 70, opacity: 0, clipPath: 'inset(-30% 50% -30% 50%)' }, { yPercent: 0, opacity: 1, clipPath: 'inset(-30% -2% -30% -2%)', duration: .5, ease: 'power3.out' }, .45)
      .fromTo(h, { scale: 1 }, { scale: .95, duration: 2, immediateRender: false }, 1)
      .fromTo(l, { yPercent: 0, rotation: 0 }, { yPercent: -150, rotation: -5, duration: .5, ease: 'power2.in', stagger: { amount: .35 }, immediateRender: false }, 2)
      .fromTo(p, { yPercent: 0, opacity: 1 }, { yPercent: -70, opacity: 0, duration: .45, ease: 'power2.in', immediateRender: false }, 2).fromTo(e, { '--k': 1 }, { '--k': 0, duration: .8, immediateRender: false }, 2.2);
    return { e, from, to, tl, last: -1 };
  });
  const notes = [...stage.querySelectorAll('.note')].map(e => { const h = e.querySelector('h3'), s = document.createElement('span'); s.textContent = h.textContent; h.replaceChildren(s); return { e, from: +e.dataset.in, to: +e.dataset.out }; });
  const thanks = stage.querySelector('.thanks'), veil = thanks.querySelector('.veil'), l = letters(thanks.querySelector('h2')), p = thanks.querySelector('p');
  const end = G && G.timeline({ paused: true, defaults: { ease: 'none' } }).fromTo(veil, { opacity: 0 }, { opacity: 1, duration: .55 }, 0).fromTo(l, HID, { ...SEEN, duration: .42, ease: 'power3.out', stagger: { amount: .3 } }, .16).fromTo(p, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .3, ease: 'power3.out' }, .6);
  return (s, total) => {
    for (const c of cards) { const q = clamp((s - c.from) / (c.to - c.from)), on = q > 0 && q < 1; if (q === c.last) continue; c.last = q; c.e.style.visibility = on ? 'visible' : 'hidden'; if (!on) continue; const t = q < .3 ? q / .3 : q < .74 ? 1 + (q - .3) / .44 : 2 + (q - .74) / .26; if (c.tl) c.tl.time(calm.matches ? 1 : t); else c.e.style.setProperty('--k', 1); c.e.style.opacity = calm.matches ? Math.min(1, q / .1, (1 - q) / .1) : 1; }
    for (const n of notes) n.e.classList.toggle('on', s >= n.from && s <= n.to);
    const q = clamp((s - (total - 1)) / .92); thanks.classList.toggle('on', q > 0); if (end && q > 0) end.time(calm.matches ? 1 : q * .92);
    if (!end) veil.style.opacity = q;
  };
}
