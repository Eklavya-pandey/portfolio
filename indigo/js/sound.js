// Background music, and the switch for all sound. It starts by itself where the browser allows that; most browsers wait for the first tap, click or key, so then it starts there.
// The button always shows what is really happening, and whoever pauses the music stays without it, also on the next visit.
const button = document.querySelector('.sound'), music = new Audio(), LOUD = .55; let ramp = 0, up1 = 0, room = 1, flight = null, wanted = true, paused = false;
const store = (box, k, v) => { try { return v === undefined ? box().getItem(k) : box().setItem(k, v); } catch { return null; } }, local = () => localStorage, visit = () => sessionStorage;
wanted = store(local, 'music') !== 'off'; music.loop = true; music.preload = wanted ? 'auto' : 'none'; music.src = 'audio/theme.m4a';
const from = Number(store(visit, 'music-at')) || 0; if (from) music.addEventListener('loadedmetadata', () => { if (from < music.duration) music.currentTime = from; }, { once: true });      // goes on where the other page left off

const volume = () => { music.volume = Math.min(1, LOUD * up1 * room); };
// the sounds of the flight share the switch.  hear() joins them in; make room() with 0 to 1 when they get loud
export const hear = f => { flight = f; if (!music.paused) f.wake(); };
export const roomFor = k => { const to = 1 - .5 * k; if (Math.abs(to - room) < .004) return; room += (to - room) * .08; volume(); };

const show = () => { const on = !music.paused; button.classList.toggle('on', on); button.setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on'); button.title = on ? 'Turn sound off' : 'Turn sound on'; };
const rise = () => { cancelAnimationFrame(ramp); const t0 = performance.now(); up1 = 0; volume(); const up = now => { const k = up1 = Math.min(1, Math.max(0, now - t0) / 300); volume(); if (k < 1 && !music.paused) ramp = requestAnimationFrame(up); }; ramp = requestAnimationFrame(up); };
const HANDS = ['pointerup', 'click', 'keydown'], first = e => { if (!button.contains(e.target)) start(); }, wait = on => HANDS.forEach(n => (on ? addEventListener : removeEventListener)(n, first, true));
async function start() { if (!wanted || !music.paused || document.hidden) return; if (navigator.userActivation?.hasBeenActive) flight?.wake(); try { await music.play(); wait(false); if (!wanted) { music.pause(); return; } rise(); flight?.wake(); } catch { /* the browser wants a tap first */ } }

button.addEventListener('click', () => { wanted = music.paused; store(local, 'music', wanted ? 'on' : 'off'); if (wanted) start(); else { wait(false); music.pause(); } });
for (const n of ['play', 'pause', 'error']) music.addEventListener(n, show); music.addEventListener('pause', () => flight?.sleep());
document.addEventListener('visibilitychange', () => { if (document.hidden) { paused = !music.paused; music.pause(); } else if (paused) { paused = false; start(); } });      // quiet while another tab is open
addEventListener('pagehide', () => store(visit, 'music-at', music.currentTime.toFixed(1)));
show(); if (wanted) { wait(true); start(); }
