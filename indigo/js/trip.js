// After the search: choose a seat, look out of its window, take a boarding pass home.
import { look, ready, where } from './cabin.js';
import { draw, distance } from './pass.js';
import { clamp } from './paint.js';

const ROWS = 31, LETTERS = ['F', 'E', 'D', 'C', 'B', 'A'], calm = matchMedia('(prefers-reduced-motion: reduce)');
let box, q, trip, seat = { row: 14, letter: 'A' }, art = new Map(), step = 'seat', shade = 0, wish = null, clock = 0, last = 0, frame = 0, seats = {}, waiting = 0, turn = 0, marked = null;
const id = s => s.row + s.letter;

function build() {
  box = document.createElement('dialog'); box.className = 'trip-box'; box.setAttribute('aria-labelledby', 'trip-title');
  box.innerHTML = `<header><div><h2 id="trip-title" tabindex="-1"></h2><p class="when"></p></div><button class="close" type="button" aria-label="Close">×</button></header>
  <section class="pick"><div class="sight"><canvas aria-hidden="true"></canvas><p class="says" role="status"><b></b><span></span></p></div>
    <div class="plan" tabindex="-1"><div class="body"><i class="middle"></i><i class="nose"></i><i class="tail"></i><div class="rows" role="radiogroup" aria-label="Seat, rows 1 to ${ROWS}"></div></div></div>
    <footer><p>Every seat is free. Nothing is booked.</p><button class="next" type="button">Make my boarding pass</button></footer></section>
  <section class="pass" hidden><div class="paper"><canvas role="img"></canvas></div>
    <form><label><span>Name on the pass</span><input name="name" maxlength="28" autocomplete="off" placeholder="Your name"></label><p>Your name stays on this device.</p><div class="does"><button class="share" type="button" hidden>Share</button><button class="save" type="submit">Save picture</button></div><p class="done" role="status"></p><button class="seat-again" type="button">Choose another seat</button></form></section>`;
  document.body.append(box); q = s => box.querySelector(s); const rows = q('.rows');
  for (const l of LETTERS) { for (let r = 1; r <= ROWS; r++) { const b = document.createElement('button'), s = { row: r, letter: l }; b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false'); b.tabIndex = -1; b.setAttribute('aria-label', `${id(s)}, ${where(s).join(', ').toLowerCase()}`); b.dataset.seat = id(s); b.textContent = l; b.onclick = () => choose(s); rows.append(b); seats[id(s)] = b; } if (l === 'D') for (let r = 1; r <= ROWS; r++) { const n = document.createElement('span'); n.textContent = r; n.setAttribute('aria-hidden', 'true'); rows.append(n); } }
  rows.onkeydown = k => { const now = wish || seat, i = LETTERS.indexOf(now.letter), to = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1], Home: [-ROWS, 0], End: [ROWS, 0] }[k.key]; if (!to) return; k.preventDefault(); choose({ row: clamp(now.row + to[0], 1, ROWS), letter: LETTERS[clamp(i + to[1], 0, 5)] }, true); };
  q('.close').onclick = () => box.close(); box.addEventListener('close', () => { cancelAnimationFrame(frame); document.body.classList.remove('aboard'); trip.back?.focus({ preventScroll: true }); });
  box.addEventListener('keydown', k => { if (k.key === 'Escape') k.stopPropagation(); });
  q('.next').onclick = () => show('pass'); q('.seat-again').onclick = () => show('seat');
  q('input').oninput = () => { clearTimeout(waiting); waiting = setTimeout(paint, 90); };
  q('form').onsubmit = async k => { k.preventDefault(); const f = await file(), a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); q('.done').textContent = 'Saved to your downloads.'; };
  q('.share').onclick = async () => { const f = await file(); try { await navigator.share({ files: [f] }); } catch (e) { if (e.name !== 'AbortError') q('.done').textContent = 'Sharing did not work. Save the picture instead.'; } };
  try { q('.share').hidden = !(navigator.canShare && navigator.canShare({ files: [new File(['x'], 'x.png', { type: 'image/png' })] })); } catch { /* no sharing here */ }
  q('.save').classList.toggle('second', !q('.share').hidden); new ResizeObserver(size).observe(q('.sight'));
}
const file = async () => { clearTimeout(waiting); await paint(); return new Promise(ok => q('.paper canvas').toBlob(b => ok(new File([b], `souvenir-${trip.from.code}-${trip.to.code}.png`.toLowerCase(), { type: 'image/png' })), 'image/png')); };
async function paint() { const n = ++turn, own = document.createElement('canvas'), name = q('input').value.trim(); await draw(own, { ...trip, seat: id(seat), spot: where(seat)[0], name }); if (n !== turn) return; const c = q('.paper canvas'); c.width = own.width; c.height = own.height; c.getContext('2d').drawImage(own, 0, 0); c.setAttribute('aria-label', `Souvenir boarding pass. ${name || 'No name yet'}, ${trip.from.name} to ${trip.to.name}, ${trip.day}, seat ${id(seat)}, ${distance(trip.from.code, trip.to.code)} kilometres. Not a ticket.`); }

function choose(s, focus) {
  const b = seats[id(s)]; if (marked) { marked.setAttribute('aria-checked', 'false'); marked.tabIndex = -1; } marked = b; b.setAttribute('aria-checked', 'true'); b.tabIndex = 0; if (focus) b.focus({ preventScroll: true });
  const plan = q('.plan'), x = b.getBoundingClientRect(), p = plan.getBoundingClientRect(); if (plan.scrollWidth > plan.clientWidth && (x.left < p.left + 40 || x.right > p.right - 40)) plan.scrollBy({ left: x.left - p.left - p.width / 2, behavior: calm.matches || !focus && !frame ? 'instant' : 'smooth' });
  const [side, at] = where(s); q('.says b').textContent = id(s); q('.says span').textContent = `${side} seat, ${at}`;
  if (id(s) === id(seat) || calm.matches || !frame) { seat = s; wish = null; } else wish = s;      // the blind goes down, the seat changes, the blind goes up
}
function size() { const v = q('.sight'), c = q('.sight canvas'), k = Math.min(devicePixelRatio || 1, 2); c.width = Math.round(v.clientWidth * k); c.height = Math.round(v.clientHeight * k); see(); }
function see() { const c = q('.sight canvas'); if (c.width && c.height && art.size) look(c.getContext('2d'), c.width, c.height, { code: trip.to.code, art, seat, t: clock, shade, narrow: c.width < c.height * 1.5 }); }
function fly(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now; frame = requestAnimationFrame(fly); if (step !== 'seat') return; clock += calm.matches ? 0 : dt;
  if (wish) { shade += dt / .16; if (shade >= 1) { shade = 1; seat = wish; wish = null; } } else shade = Math.max(0, shade - dt / .32);
  if (!calm.matches || id(seat) + shade !== fly.was) see(); fly.was = id(seat) + shade;
}
function show(s) {
  step = s; if (wish) { seat = wish; wish = null; } q('.pick').hidden = s !== 'seat'; q('.pass').hidden = s !== 'pass'; q('.done').textContent = ''; const t = q('#trip-title'); t.textContent = s === 'seat' ? 'Choose your seat' : 'Your boarding pass';
  if (s === 'pass') { paint(); if (matchMedia('(pointer:fine)').matches) q('input').focus({ preventScroll: true }); else t.focus({ preventScroll: true }); if (window.gsap && !calm.matches) gsap.fromTo(q('.paper canvas'), { y: 60, rotation: 3, opacity: 0 }, { y: 0, rotation: -1.2, opacity: 1, duration: .7, ease: 'power3.out' }); } else { t.focus({ preventScroll: true }); shade = 0; }
}
// from, to: { code, name }.  day: as it is written.  back: what gets the focus when the box closes
export async function board(asked) {
  if (!box) build(); trip = asked; q('.when').textContent = `${trip.from.name} to ${trip.to.name}, ${trip.day}`; document.body.classList.add('aboard'); box.showModal(); show('seat'); choose(seat); art = await ready(trip.to.code); if (!box.open) return; shade = calm.matches ? 0 : 1; size(); last = performance.now(); cancelAnimationFrame(frame); frame = requestAnimationFrame(fly);
  const plan = q('.plan'), b = seats[id(seat)], r = q('.rows'), fits = r.offsetWidth < plan.clientWidth; plan.scrollLeft = fits ? r.offsetLeft - (plan.clientWidth - r.offsetWidth) / 2 : r.offsetLeft + b.offsetLeft - plan.clientWidth / 2;
}
