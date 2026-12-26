/**
 * Runs the live cursors: they arrive once the visitor has been idle for a while, and leave
 * everything as it was. Plain DOM on purpose, so the canvas does not re-render on every frame.
 */
import { ACTS, CAST } from './cursorActs';

/* How long the visitor has to be idle before the cursors come, on landing and after every action.
   Work is for reading, so there they only show up when nobody seems to be around */
const IDLE_MS = 3000;
const WORK_IDLE_MS = 12000;
const BUSY_EVENTS = ['pointerdown', 'wheel', 'keydown', 'touchmove', 'scroll'];
const GAP_MS = [1800, 3000];
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const rand = (a, b) => a + Math.random() * (b - a);
class Stopped extends Error {}

const ARROW =
  '<svg width="18" height="18" viewBox="0 0 14 14" fill="none"><path d="M1 1L5.5 13L7.8 7.8L13 5.5L1 1Z" fill="currentColor" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/></svg>';

const make = (className, parent, html = '') => {
  const el = document.createElement('div');
  el.className = className;
  el.innerHTML = html;
  parent.appendChild(el);
  return el;
};

export function createCursorElement(name, parent) {
  const el = make('df-live-cursor', parent, `${ARROW}<div class="df-live-tag"><span class="df-live-name"></span><span class="df-live-note"></span></div>`);
  el.style.setProperty('--who', CAST[name]);
  el.querySelector('.df-live-name').textContent = name;
  return el;
}

export default class CursorEngine {
  constructor(layer, { getHost, getPage, onChaosDone }) {
    Object.assign(this, { layer, getHost, getPage, onChaosDone });
    this.cursors = new Map();
    this.boxes = new Set();
    this.saved = new Map();
    this.done = new Set();
    this.pointer = { x: -999, y: -999 };
    this.quietAt = performance.now() + this.idle();
    this.paused = false;
    this.chaos = false;
    this.run = 0;
    this.speed = 1;
    this.alive = true;
    this.frame = this.frame.bind(this);
    this.raf = requestAnimationFrame(this.frame);

    this.onMove = (e) => {
      this.pointer = { x: e.clientX, y: e.clientY };
      // A moving mouse holds off the next visit, but does not chase away an act being watched
      this.quietAt = Math.max(this.quietAt, performance.now() + this.idle());
    };
    this.onBusy = (e) => {
      if (this.chaos) return;
      if (e.type === 'keydown' && ['Shift', 'Alt', 'Meta', 'Control'].includes(e.key)) return;
      this.interrupt();
    };
    window.addEventListener('pointermove', this.onMove, { passive: true });
    BUSY_EVENTS.forEach((t) =>
      window.addEventListener(t, this.onBusy, { passive: true, capture: true })
    );
    this.loop();
  }

  destroy() {
    this.alive = false;
    this.run += 1;
    this.restoreAll();
    cancelAnimationFrame(this.raf);
    window.removeEventListener('pointermove', this.onMove);
    BUSY_EVENTS.forEach((t) =>
      window.removeEventListener(t, this.onBusy, { capture: true })
    );
    this.layer.replaceChildren();
  }

  setPaused(paused) {
    if (paused === this.paused) return;
    this.paused = paused;
    if (paused) this.interrupt();
    else this.quietAt = performance.now() + this.idle();
  }

  idle() {
    return ['work', 'case'].includes(this.getPage()) ? WORK_IDLE_MS : IDLE_MS;
  }

  /* Stop whatever is happening, put the page back and wait for some quiet */
  interrupt(wait = this.idle()) {
    this.quietAt = performance.now() + wait;
    if (!this.cursors.size && !this.saved.size) return;
    this.run += 1;
    this.chaos = false;
    this.speed = 1;
    this.restoreAll();
    this.boxes.forEach((b) => b.el.remove());
    this.boxes.clear();
    this.cursors.forEach((c) => this.dismiss(c));
    this.cursors.clear();
  }

  dismiss(c) {
    c.el.classList.remove('is-in');
    setTimeout(() => c.el.remove(), 260);
  }

  /* ── Page elements: remember, release, restore ── */
  keep = (el) => {
    if (!this.saved.has(el)) this.saved.set(el, { style: el.getAttribute('style') });
  };

  keepText = (node) => {
    if (!this.saved.has(node)) this.saved.set(node, { text: node.nodeValue });
  };

  release = (el) => {
    const was = this.saved.get(el);
    if (!was) return;
    this.saved.delete(el);
    if ('text' in was) el.nodeValue = was.text;
    else if (was.style === null) el.removeAttribute('style');
    else el.setAttribute('style', was.style);
  };

  restoreAll() {
    [...this.saved.keys()].forEach(this.release);
  }

  /* ── Timing: every wait stops cleanly when the run was interrupted ── */
  check(run) {
    if (run !== this.run || !this.alive) throw new Stopped();
  }

  async wait(ms, run) {
    await new Promise((r) => setTimeout(r, ms * this.speed));
    this.check(run);
  }

  tween(ms, step, run) {
    return new Promise((resolve, reject) => {
      const start = performance.now();
      const tick = (now) => {
        if (run !== this.run || !this.alive) return reject(new Stopped());
        const t = Math.min(1, Math.max(0, (now - start) / (ms * this.speed)));
        step(ease(t));
        return t < 1 ? requestAnimationFrame(tick) : resolve();
      };
      requestAnimationFrame(tick);
    });
  }

  /* ── The visible part of the board, away from the floating bars ── */
  area() {
    const host = this.getHost();
    if (!host) return null;
    const r = host.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    const small = r.width < 700;
    const touch = window.innerWidth <= 1100;
    return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, small, padTop: touch ? 8 : 64, padBottom: touch ? 60 : 88 };
  }

  isVisible(el, a) {
    const r = el.getBoundingClientRect();
    if (r.width < 8 || r.height < 8) return false;
    const top = Math.max(r.top, a.top + a.padTop);
    const bottom = Math.min(r.bottom, a.bottom - a.padBottom);
    return bottom - top > Math.min(r.height * 0.75, 200) && r.left < a.right - 60 && r.right > a.left + 60;
  }

  isUnderPointer(el) {
    const r = el.getBoundingClientRect();
    const { x, y } = this.pointer;
    return x > r.left && x < r.right && y > r.top && y < r.bottom;
  }

  find(act, a) {
    const host = this.getHost();
    return [...host.querySelectorAll(act.find)].find((el) => this.isVisible(el, a) && !this.isUnderPointer(el));
  }

  nextAct(a) {
    const acts = ACTS[this.getPage()] || [];
    const ready = acts.map((act) => ({ act, el: this.find(act, a) })).filter((x) => x.el);
    if (!ready.length) return null;
    let fresh = ready.filter((x) => !this.done.has(x.act.id));
    if (!fresh.length) {
      ready.forEach((x) => x.act.id !== this.lastId && this.done.delete(x.act.id));
      fresh = ready.filter((x) => !this.done.has(x.act.id));
      if (!fresh.length) fresh = ready;
    }
    return fresh[0];
  }

  /* ── Cursors ── */
  edgePoint(a) {
    const right = Math.random() > 0.5;
    return { x: right ? a.right - 30 : a.left + 20, y: rand(a.top + a.padTop, a.bottom - a.padBottom) };
  }

  cursor(name, a) {
    let c = this.cursors.get(name);
    if (!c) {
      const el = createCursorElement(name, this.layer);
      c = { name, el, note: el.querySelector('.df-live-note'), ...this.edgePoint(a), press: 1 };
      this.cursors.set(name, c);
      requestAnimationFrame(() => el.classList.add('is-in'));
    }
    c.el.style.zIndex = '2';
    return c;
  }

  leave(name) {
    const c = this.cursors.get(name);
    if (!c) return;
    this.cursors.delete(name);
    this.dismiss(c);
  }

  async move(c, target, run, ms) {
    const from = { x: c.x, y: c.y };
    const end = target();
    const far = Math.hypot(end.x - from.x, end.y - from.y);
    const bend = Math.min(70, far * 0.14) * (Math.random() > 0.5 ? 1 : -1);
    await this.tween(ms || Math.min(1200, 420 + far * 0.9), (t) => {
      const to = target();
      const arc = Math.sin(Math.PI * t) * bend;
      c.x = from.x + (to.x - from.x) * t + (arc * (to.y - from.y)) / (far || 1);
      c.y = from.y + (to.y - from.y) * t - (arc * (to.x - from.x)) / (far || 1);
    }, run);
  }

  async click(c, run) {
    await this.tween(70, (t) => (c.press = 1 - 0.2 * t), run);
    await this.tween(110, (t) => (c.press = 0.8 + 0.2 * t), run);
  }

  async say(c, text, run) {
    c.el.classList.add('is-talking');
    for (let i = 1; i <= text.length; i += 1) {
      c.note.textContent = text.slice(0, i);
      await this.wait(24, run);
    }
  }

  hush(c) {
    c.el.classList.remove('is-talking');
    c.note.textContent = '';
  }

  /* A quiet spot in the margins, never close to the visitor's own pointer */
  restSpot(a) {
    for (let i = 0; i < 12; i += 1) {
      const p = {
        x: Math.random() > 0.5 ? rand(a.right - 150, a.right - 110) : rand(a.left + 14, a.left + 60),
        y: rand(a.top + a.padTop + 20, a.bottom - a.padBottom - 40)
      };
      if (Math.hypot(p.x - this.pointer.x, p.y - this.pointer.y) > 160) return p;
    }
    return { x: a.left + 20, y: a.bottom - a.padBottom - 40 };
  }

  select(el, name, label) {
    const box = {
      target: el,
      el: make('df-live-box', this.layer, '<span class="df-live-label"></span><i></i><i></i><i></i><i></i><span class="df-live-value"></span>'),
      value: null
    };
    box.el.style.setProperty('--who', CAST[name]);
    box.el.querySelector('.df-live-label').textContent = label;
    this.boxes.add(box);
    return box;
  }

  deselect(box) {
    this.boxes.delete(box);
    box.el.remove();
  }

  context(el, box, run) {
    return {
      wait: (ms) => this.wait(ms, run),
      tween: (ms, step) => this.tween(ms, step, run),
      keep: this.keep,
      keepText: this.keepText,
      release: this.release,
      lockSize: (node) => {
        const s = getComputedStyle(node);
        node.style.boxSizing = 'border-box';
        node.style.height = s.height;
        node.style.whiteSpace = 'nowrap';
      },
      showSize: () => {
        box.value = () => {
          const m = new DOMMatrix(getComputedStyle(el).transform);
          return `${Math.round(el.offsetWidth * m.a)} × ${Math.round(el.offsetHeight * m.d)}`;
        };
      },
      showValue: (fn) => {
        box.value = fn;
      }
    };
  }

  /* Where a cursor holds an element: near its lower right, inside the visible area */
  grip(el, fx = 0.72, fy = 0.7) {
    return () => {
      const a = this.area();
      const r = el.getBoundingClientRect();
      if (!a) return { x: r.left, y: r.top };
      return {
        x: Math.min(a.right - 40, Math.max(a.left + 10, r.left + Math.min(r.width * fx, 420))),
        y: Math.min(a.bottom - a.padBottom - 50, Math.max(a.top + 10, r.top + Math.min(r.height * fy, 260)))
      };
    };
  }

  async play({ act, el }, a, run) {
    this.done.add(act.id);
    this.lastId = act.id;
    /* On a phone the photo sits inside the headline, so the cursors carry their label above it */
    const above = a.small && act.above;
    const actor = this.cursor(act.who, a);
    actor.el.classList.toggle('is-above', !!above);
    if (!a.small) {
      const naveen = this.cursor('Naveen', a);
      this.move(naveen, () => naveen.rest || (naveen.rest = this.restSpot(a)), run).catch(() => {});
    }
    await this.move(actor, above ? this.grip(el, 0.72, 0.2) : this.grip(el), run);
    await this.click(actor, run);
    this.keep(el);
    let box = this.select(el, act.who, above ? '' : act.label);
    box.quiet = above;
    await this.wait(350, run);
    const undo = await act.change(el, this.context(el, box, run));
    const value = box.value;
    if (a.small) box.value = null; // no room for both the value and the comment
    await this.say(actor, act.note, run);
    await this.wait(1700, run);

    if (a.small) this.leave(act.who);
    const naveen = this.cursor('Naveen', a);
    naveen.rest = null;
    naveen.el.classList.toggle('is-above', !!above);
    await this.move(naveen, above ? this.grip(el, 0.18, 0.2) : this.grip(el, 0.18, 0.74), run);
    this.hush(actor);
    if (!a.small) this.move(actor, ((spot) => () => spot)(this.restSpot(a)), run).catch(() => {});
    await this.click(naveen, run);
    this.deselect(box);
    box = this.select(el, 'Naveen', above ? '' : act.label);
    box.value = above ? null : value;
    if (undo) await undo();
    this.restoreAll();
    box.value = null;
    await this.say(naveen, act.reply, run);
    await this.wait(1500, run);
    this.hush(naveen);
    this.deselect(box);
    await this.move(naveen, ((spot) => () => spot)(this.restSpot(a)), run);
    /* Two on screen at most: the next teammate takes this one's place */
    if (a.small) this.leave('Naveen');
    else this.leave(act.who);
  }

  async wander(a, run) {
    const list = [...this.cursors.values()];
    if (!list.length) return this.wait(600, run);
    const c = list[Math.floor(Math.random() * list.length)];
    const spot = this.restSpot(a);
    return this.move(c, () => spot, run, 1400);
  }

  isBusy() {
    const f = document.activeElement;
    const typing = f && (f.matches('input, textarea, select') || f.isContentEditable);
    const root = document.documentElement;
    const boot = document.getElementById('nd-boot-overlay');
    const booting = window.__nd_boot_active || (boot && !root.matches('.nd-boot-skip, .nd-boot-hidden') && getComputedStyle(boot).display !== 'none');
    return this.paused || this.chaos || document.hidden || typing || booting || performance.now() < this.quietAt;
  }

  async loop() {
    while (this.alive) {
      const a = this.area();
      if (!a || this.isBusy()) {
        await new Promise((r) => setTimeout(r, 200));
        continue;
      }
      const run = this.run;
      try {
        const next = this.nextAct(a);
        if (next) await this.play(next, a, run);
        else await this.wander(a, run);
        await this.wait(rand(...GAP_MS) / 2, run);
        await this.wander(a, run);
        await this.wait(rand(...GAP_MS) / 2, run);
      } catch (e) {
        if (!(e instanceof Stopped)) {
          console.warn('Live cursors stopped an act', e);
          this.interrupt();
        }
      }
    }
  }

  /* ── "Leave the client unsupervised": nobody fixes anything until the visitor does ── */
  async startChaos() {
    this.interrupt(0);
    this.run += 1;
    this.chaos = true;
    this.speed = 0.55;
    const run = this.run;
    try {
      await this.wait(500, run);
      const a = this.area();
      const seen = new Set();
      const list = (ACTS[this.getPage()] || []).filter((act) => act.id !== 'home-facts');
      const team = ['Client', 'Intern', 'Developer'];
      const jobs = list
        .map((act) => ({ act, el: this.getHost().querySelector(act.find) }))
        .filter(({ el }) => el && !seen.has(el) && seen.add(el));
      const work = async (name) => {
        const c = this.cursor(name, a);
        for (const { act, el } of jobs.filter((j) => j.act.who === name)) {
          this.keep(el);
          const visible = this.isVisible(el, a);
          if (visible) {
            await this.move(c, this.grip(el), run);
            await this.click(c, run);
          }
          const box = this.select(el, name, act.label);
          await act.change(el, this.context(el, box, run));
          if (visible) {
            await this.say(c, act.note, run);
            await this.wait(900, run);
            this.hush(c);
          }
          this.deselect(box);
        }
        const spot = this.restSpot(a);
        await this.move(c, () => spot, run);
      };
      await Promise.all(team.filter((n) => jobs.some((j) => j.act.who === n)).map(work));
      this.onChaosDone();
    } catch (e) {
      if (!(e instanceof Stopped)) throw e;
    }
  }

  undoChaos() {
    this.interrupt();
  }

  /* ── Draw: boxes follow their element, cursors stay inside the board ── */
  frame() {
    if (!this.alive) return;
    this.raf = requestAnimationFrame(this.frame);
    const a = this.area();
    if (!a) return;
    if (!this.cursors.size && !this.boxes.size) return;
    Object.assign(this.layer.style, {
      left: `${a.left}px`,
      top: `${a.top}px`,
      width: `${a.right - a.left}px`,
      height: `${a.bottom - a.top}px`
    });
    this.boxes.forEach((b) => {
      const r = b.target.getBoundingClientRect();
      b.el.style.transform = `translate(${r.left - a.left}px, ${r.top - a.top}px)`;
      b.el.style.width = `${r.width}px`;
      b.el.style.height = `${r.height}px`;
      b.el.classList.toggle('is-low', r.top - a.top < 22);
      const v = b.el.lastElementChild;
      const text = b.value && !b.quiet ? b.value() : '';
      if (v.textContent !== text) v.textContent = text;
    });
    this.cursors.forEach((c) => {
      const tag = c.el.lastElementChild;
      const w = tag.offsetWidth + 16;
      if (c.el.classList.contains('is-above')) {
        tag.style.left = `${Math.max(a.left + 6 - c.x, Math.min(0, a.right - 6 - c.x - tag.offsetWidth))}px`;
      } else if (tag.style.left) tag.style.left = '';
      c.el.classList.toggle('is-left', c.x + w > a.right - 6 && c.x - w > a.left);
      c.el.style.transform = `translate(${c.x - a.left}px, ${c.y - a.top}px) scale(${c.press})`;
    });
  }
}
