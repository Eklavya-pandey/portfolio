// Flight search and the destinations below. Nothing is sent anywhere: this is a concept, so a search only repeats what was asked and points to the real site.

const CITIES = [['DEL', 'Delhi'], ['IXL', 'Leh'], ['COK', 'Kochi'], ['BOM', 'Mumbai'], ['BLR', 'Bengaluru'], ['MAA', 'Chennai'], ['CCU', 'Kolkata'], ['HYD', 'Hyderabad'], ['GAU', 'Guwahati'], ['BKB', 'Bikaner'], ['GOI', 'Goa'], ['PNQ', 'Pune'], ['SXR', 'Srinagar'], ['AYJ', 'Ayodhya'], ['ATH', 'Athens'], ['LHR', 'London'], ['CAN', 'Guangzhou'], ['AMS', 'Amsterdam'], ['FJR', 'Fujairah'], ['KBV', 'Krabi'], ['SEZ', 'Seychelles'], ['BKK', 'Bangkok']];
const POPULAR = ['GOI', 'BLR', 'DEL', 'SXR', 'BOM', 'HYD', 'IXL', 'PNQ', 'AYJ', 'BKK'];      // the cities goindigo.in shows on its home page
const SCENE = { DEL: 'start', IXL: 'storm', COK: 'today', BOM: 'landing' };      // these places are part of the journey
const PLACES = [['ATH', 1], ['LHR', 1], ['CAN', 1], ['AMS'], ['FJR'], ['KBV'], ['SEZ'], ['BKB']];      // 1: marked as new on goindigo.in on 29 December 2026
const name = c => CITIES.find(x => x[0] === c)[1], iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function flights({ flyTo }) {
  const body = document.body.classList, box = document.querySelector('#search'), f = document.querySelector('#pane-flights'), e = f.elements, tabs = [...box.querySelectorAll('[role=tab]')], book = document.querySelector('.book'), out = f.querySelector('.result'), fly = f.querySelector('.fly'), aboard = f.querySelector('.aboard'), backDay = f.querySelector('.back');
  for (const k of ['from', 'to']) e[k].append(...CITIES.map(([c, n]) => new Option(`${n}, ${c}`, c)));
  e.from.value = 'DEL'; e.to.value = 'IXL'; const d = new Date(); e.depart.min = iso(d); d.setDate(d.getDate() + 1); e.depart.value = iso(d); d.setDate(d.getDate() + 6); e.return.value = iso(d);

  const party = crew(f, () => { out.hidden = true; }), fare = fares(f, party);
  const ask = (on, focus = true) => { body.toggle('asking', on); book.setAttribute('aria-expanded', on); if (on && focus) setTimeout(() => (f.hidden ? box.querySelector('.pane:not([hidden])').querySelector('input:not([type=radio]),a') : e.to).focus({ preventScroll: true }), 60); };
  const leave = () => { ask(false); book.focus({ preventScroll: true }); };
  // Flights, check-in, cards, hotels and cabs share one panel
  const show = (tab, focus) => { for (const x of tabs) { const on = x === tab; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; } if (focus) tab.focus({ preventScroll: true }); tab.scrollIntoView({ block: 'nearest', inline: 'nearest' }); };
  tabs.forEach((x, i) => { x.onclick = () => show(x); x.onkeydown = k => { const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[k.key]; if (n === undefined) return; k.preventDefault(); show(tabs[(n + tabs.length) % tabs.length], true); }; });
  others(box);
  book.onclick = () => ask(!body.contains('asking')); box.querySelector('.close').onclick = leave; document.querySelector('.again').onclick = () => { show(tabs[0]); ask(true); };
  addEventListener('keydown', k => { if (k.key === 'Escape' && body.contains('asking') && !body.contains('aboard')) leave(); });
  f.querySelector('.swap').onclick = () => { [e.from.value, e.to.value] = [e.to.value, e.from.value]; e.to.setCustomValidity(''); out.hidden = true; };
  box.addEventListener('focusin', () => { if (innerWidth <= 900 && body.contains('docked')) ask(true, false); });      // on a phone the short form opens when it is touched
  f.addEventListener('change', () => { const round = e.trip.value === 'round'; backDay.hidden = !round; e.return.required = round; e.return.min = e.depart.value; if (e.return.value < e.depart.value) e.return.value = e.depart.value; e.to.setCustomValidity(''); out.hidden = true; });
  f.addEventListener('invalid', () => { if (body.contains('docked')) ask(true, false); }, true);      // the short form on a phone hides the date, so open it when the date is what is missing
  f.addEventListener('submit', k => {
    k.preventDefault(); if (!fare.fits()) return; if (e.from.value === e.to.value) { e.to.setCustomValidity('Choose a different city to fly to.'); e.to.reportValidity(); return; }
    const day = v => new Date(v + 'T12:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }), trip = e.trip.value;
    out.querySelector('p').textContent = `${name(e.from.value)} to ${name(e.to.value)}, ${day(e.depart.value)}${trip === 'round' ? `, back ${day(e.return.value)}` : ''}, ${party.text()}${fare.text()}. ${trip === 'multi' ? 'More stops can be added on the real site. ' : ''}This concept has no live fares.`;
    const place = c => ({ code: c, name: name(c) }), asked = { from: place(e.from.value), to: place(e.to.value), day: day(e.depart.value), back: aboard }; import('./trip.js'); aboard.onclick = async () => (await import('./trip.js')).board(asked);
    fly.hidden = !SCENE[e.to.value]; fly.textContent = `See ${name(e.to.value)} in the scene`; fly.onclick = () => { ask(false); flyTo(SCENE[e.to.value]); }; out.hidden = false; party.close(); out.scrollIntoView({ block: 'nearest' });
  });

  for (const [list, c, fresh] of [...PLACES.map(([c, n]) => [document.querySelector('#places'), c, n]), ...POPULAR.map(c => [document.querySelector('#cities'), c])]) {
    const li = document.createElement('li'), b = document.createElement('button'), picture = document.createElement('img'), t = document.createElement('b'); b.type = 'button'; t.textContent = name(c); if (fresh) { const s = document.createElement('small'); s.textContent = 'New'; t.append(s); }
    b.append(picture, t); b.setAttribute('aria-label', `Search flights to ${name(c)}${fresh ? ', new destination' : ''}`); b.onclick = () => { show(tabs[0]); e.to.value = c; e.to.setCustomValidity(''); if (e.from.value === c) e.from.value = 'DEL'; out.hidden = true; ask(true); }; li.append(b); list.append(li); picture.alt = ''; picture.loading = 'lazy'; picture.decoding = 'async'; picture.onerror = () => picture.remove(); picture.src = `art/${name(c).toLowerCase()}.webp`; li.className = c.toLowerCase();
  }
}

// check-in, hotels and cabs: each repeats what was asked and points to the real page
const day = v => new Date(v + 'T12:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
function others(box) {
  const later = n => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
  const pane = (id, tell) => { const p = box.querySelector(id), out = p.querySelector('.result'); p.addEventListener('input', () => { out.hidden = true; }); p.addEventListener('submit', k => { k.preventDefault(); const blank = [...p.elements].find(i => i.type === 'text' && !i.value.trim()); if (blank) { blank.value = ''; blank.reportValidity(); return; } out.querySelector('p').textContent = tell(p.elements); out.hidden = false; }); return p.elements; };
  const h = pane('#pane-hotels', e => `${e.where.value}, ${day(e.in.value)} to ${day(e.out.value)}, ${e.who.value}. This concept has no live rooms.`);
  h.in.min = later(0); h.in.value = later(1); h.out.min = h.out.value = later(2); h.in.onchange = () => { if (!h.in.value) return; const d = new Date(h.in.value + 'T12:00'); d.setDate(d.getDate() + 1); h.out.min = iso(d); if (h.out.value < h.out.min) h.out.value = h.out.min; };
  const c = pane('#pane-cabs', e => `${e.way.value === 'drop' ? `${e.place.value} to ${name(e.port.value)} airport` : `${name(e.port.value)} airport to ${e.place.value}`}, ${day(e.day.value)} at ${e.time.value}. This concept has no live cabs.`);
  c.port.append(...CITIES.slice(0, CITIES.findIndex(x => x[0] === 'ATH')).map(([k, n]) => new Option(`${n}, ${k}`, k))); c.day.min = later(0); c.day.value = later(1); box.querySelector('#pane-cabs').addEventListener('change', () => { box.querySelector('.spot').textContent = c.way.value === 'drop' ? 'Pick-up place' : 'Drop-off place'; });
}

// who is flying: the same age groups and limits as goindigo.in, nine people at most
function crew(f, changed) {
  const kinds = [['adult', 'Adults', '12 years and over'], ['senior', 'Senior citizens', 'over 60 years'], ['child', 'Children', '2 to 12 years'], ['infant', 'Infants', '3 days to 2 years']], n = { adult: 1, senior: 0, child: 0, infant: 0 };
  const box = f.querySelector('.crew'), open = f.querySelector('.who'), say = open.querySelector('b'), rows = {}, watch = [];
  const text = () => { const all = n.adult + n.senior + n.child + n.infant, extra = [n.senior && `${n.senior} senior`, n.child && `${n.child} ${n.child > 1 ? 'children' : 'child'}`, n.infant && `${n.infant} infant${n.infant > 1 ? 's' : ''}`].filter(Boolean); return `${all} passenger${all > 1 ? 's' : ''}${extra.length ? ` (${extra.join(', ')})` : ''}`; };
  const fits = (k, v) => { const m = { ...n, [k]: v }, grown = m.adult + m.senior; return v >= 0 && grown + m.child <= 9 && m.infant <= grown && (grown >= 1 || (f.elements.fare.value === 'minor' && m.child >= 1)); };
  const draw = () => { const all = n.adult + n.senior + n.child + n.infant; say.textContent = `${all} passenger${all > 1 ? 's' : ''}`; for (const [k] of kinds) { const [less, out, plus] = rows[k]; out.textContent = n[k]; less.disabled = !fits(k, n[k] - 1); plus.disabled = !fits(k, n[k] + 1); } };
  for (const [k, title, ages] of kinds) {
    const row = document.createElement('div'); row.innerHTML = `<p><b>${title}</b><span>${ages}</span></p><button type="button" aria-label="One less: ${title}">−</button><output aria-live="polite" aria-label="${title}"></output><button type="button" aria-label="One more: ${title}">+</button>`;
    const [less, plus] = row.querySelectorAll('button'); rows[k] = [less, row.querySelector('output'), plus]; const step = d => { n[k] += d; draw(); changed(); watch.forEach(w => w()); }; less.onclick = () => step(-1); plus.onclick = () => step(1); box.append(row);
  }
  const note = document.createElement('p'); note.innerHTML = 'More than nine? Use <a href="https://www.goindigo.in/contact-us.html" target="_blank" rel="noopener">group booking</a> on goindigo.in.'; box.append(note);
  open.onclick = () => { box.hidden = !box.hidden; open.setAttribute('aria-expanded', !box.hidden); if (!box.hidden) box.scrollIntoView({ block: 'nearest' }); }; draw();
  return { n, text, draw, close() { if (box.contains(document.activeElement)) open.focus({ preventScroll: true }); box.hidden = true; open.setAttribute('aria-expanded', false); }, set(m) { Object.assign(n, m); draw(); }, watch: w => watch.push(w) };
}

// special fares, with the terms goindigo.in gives for each
function fares(f, party) {
  const e = f.elements, note = f.querySelector('.term'), terms = { student: '10% off the base fare and 10 kg of extra baggage.', forces: 'For serving and retired defence and paramilitary staff. It cannot be combined with senior citizens.', family: 'For people travelling together. The terms are on goindigo.in.', six: 'Only for travel more than 3 days from today.', minor: 'For a child who flies without an adult.' };
  const wrong = () => { const v = e.fare.value; if (v === 'forces' && party.n.senior) return 'The Armed Forces fare cannot be combined with senior citizens. Remove them or choose another fare.'; if (v === 'six') { const d = new Date(); d.setDate(d.getDate() + 3); if (e.depart.value <= iso(d)) return '6Exclusive needs a departure more than 3 days from today. Choose a later date or another fare.'; } return ''; };
  const show = bad => { const t = bad || terms[e.fare.value] || ''; note.textContent = t; note.hidden = !t; note.classList.toggle('bad', !!bad); };
  e.fare.addEventListener('change', () => { if (e.fare.value === 'minor') party.set({ adult: 0, senior: 0, child: 1, infant: 0 }); else if (!party.n.adult && !party.n.senior) party.set({ adult: 1, child: 0 }); else party.draw(); });
  f.addEventListener('change', () => show(wrong())); party.watch(() => show(wrong())); e.promo.addEventListener('input', () => { f.querySelector('.result').hidden = true; });
  return { fits() { const bad = wrong(); show(bad); if (bad) note.scrollIntoView({ block: 'nearest' }); return !bad; }, text() { const code = e.promo.value.trim().toUpperCase(); return `${e.fare.value ? `, ${e.fare.selectedOptions[0].text} fare` : ''}${e.pay.value === 'mix' ? ', paying with BluChips and cash' : ''}${e.money.value === 'INR' ? '' : `, in ${e.money.value}`}${code ? `, promo code ${code}` : ''}`; } };
}

// the notice above the header, on the first screen only
{ const b = document.querySelector('.alert button'), off = () => document.body.classList.add('calm'); try { if (sessionStorage.getItem('calm')) off(); } catch {} b.onclick = () => { off(); try { sessionStorage.setItem('calm', 1); } catch {} }; }
