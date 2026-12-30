import { el, card } from './parts.js';
import { PRODUCTS, RANGES, USES } from './data.js';

const at = new URLSearchParams(location.search), q = document.querySelector('#q');
let use = at.get('use') in USES ? at.get('use') : '', range = at.get('range') in RANGES ? at.get('range') : '';
q.value = at.get('q') || '';
const [useBox, rangeBox] = document.querySelectorAll('.uses');
const chip = (name, id, text) => el(`<label class="chip"><input type="radio" name="${name}" value="${id}"><span>${text}</span></label>`);
useBox.append(chip('use', '', 'Everything'), ...Object.entries(USES).map(([i, t]) => chip('use', i, t)));
rangeBox.append(chip('range', '', 'All shelves'), ...Object.entries(RANGES).map(([i, r]) => chip('range', i, r.name)));
useBox.querySelector(`[value="${use}"]`).checked = true; rangeBox.querySelector(`[value="${range}"]`).checked = true;

const racks = document.querySelector('.racks');
const plain = s => s.toLowerCase().replace(/(\d)\s+(g|kg|ml|l)\b/g, '$1$2');
function show() {
  const words = plain(q.value).split(/\s+/).filter(Boolean);
  const hits = PRODUCTS.filter(p => (!use || p.use.includes(use)) && (!range || p.range === range) && words.every(w => plain(`${p.name} ${RANGES[p.range].name} ${p.text} ${p.sizes.join(' ')}`).includes(w)));
  racks.replaceChildren(...Object.entries(RANGES).map(([id, r]) => {
    const mine = hits.filter(p => p.range === id); if (!mine.length) return null;
    return el(`<section class="range"><h2>${r.name}</h2><p>${r.line}</p><div class="cards">${mine.map(card).join('')}</div></section>`);
  }).filter(Boolean));
  if (!hits.length) {
    const none = el('<div class="none"><h2>Nothing on this shelf.</h2><p>Try a shorter word, or look at everything again.</p><button class="btn" type="button">Show everything</button></div>');
    none.querySelector('button').onclick = () => { q.value = use = range = ''; useBox.querySelector('input').checked = rangeBox.querySelector('input').checked = true; show(); q.focus(); };
    racks.append(none);
  }
  document.querySelector('.found').textContent = hits.length === PRODUCTS.length ? `${hits.length} products` : `${hits.length} of ${PRODUCTS.length} products`;
  const u = new URLSearchParams(); if (q.value.trim()) u.set('q', q.value.trim()); if (use) u.set('use', use); if (range) u.set('range', range);
  history.replaceState(null, '', u.size ? `?${u}` : location.pathname);
}
q.addEventListener('input', show); q.form.addEventListener('submit', e => e.preventDefault());
useBox.addEventListener('change', e => { use = e.target.value; show(); });
rangeBox.addEventListener('change', e => { range = e.target.value; show(); });
show();
