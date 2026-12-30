import { story } from './story.js';
import { snap } from './world.js';
import { EVENTS, PRICES, now, wa } from './data.js';
const $ = q => document.querySelector(q);
story($('.story'));

$('.events').innerHTML = EVENTS.filter(now).map(e => `<li><p class="day"><b>${e.days}</b>${e.month}</p><div><p class="kind">${e.kind}</p><h3>${e.name}</h3><p>${e.text}</p></div><a class="btn ghost" href="${e.go[1]}">${e.go[0]}</a></li>`).join('') || '<li><div><h3>Nothing announced yet</h3><p>Ask the crew what’s showing next.</p></div></li>';
$('.prices').innerHTML = PRICES.map(p => `<div class="slip"><h3>${p.name}</h3><dl>${p.rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>${p.notes.filter(now).map(n => `<p>${n.text}</p>`).join('')}</div>`).join('');

// the pictures of the setups come alive while you can see them
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.querySelectorAll('canvas[data-at]').forEach(cv => {
  const [x, y] = cv.dataset.at.split(',').map(Number); let on = false, last = 0; snap(cv, x, y);
  new IntersectionObserver(e => { on = e[0].isIntersecting; if (on && !calm) requestAnimationFrame(go); }).observe(cv);
  function go(t) { if (!on) return; requestAnimationFrame(go); if (t - last > 80) { last = t; snap(cv, x, y, t / 1000); } }
});

const form = $('#request'), mode = form.elements.mode, day = form.elements.date;
day.min = new Date(Date.now() + 19800000).toISOString().slice(0, 10);
document.querySelectorAll('[data-mode]').forEach(a => a.addEventListener('click', () => { mode.value = a.dataset.mode; swap(); }));
const swap = () => { $('.ps5').hidden = mode.value !== 'PS5'; }; mode.addEventListener('change', swap); swap();
form.addEventListener('submit', e => {
  e.preventDefault(); const d = day.value && new Date(`${day.value}T12:00`).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  open(wa(`Hi GGWP! I’d like to ask about a session.\nSetup: ${mode.value}\nPlayers: ${form.elements.party.value}${d ? `\nPreferred date: ${d}` : ''}\nPlease let me know availability and rates.`), '_blank', 'noopener');
});
