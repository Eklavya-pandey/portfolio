import React, { useEffect, useRef, useState } from 'react';
import { Chick, Egg, Hen } from './drawings';
import { play, stopSizzle } from './sound';

const isStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Something lying on the desk. It can be picked up and put anywhere. */
export function Thing({ id, x, y, tilt = 0, order = 0, depth = 14, className = '', ctx, children }) {
  const ref = useRef(null);
  const at = useRef({ x: 0, y: 0 });
  const grab = useRef(null);
  const canMove = ctx.direct && !ctx.isMobile;

  const onDown = (e) => {
    if (!canMove || e.button !== 0 || ref.current.closest('.panning')) return;
    e.stopPropagation(); // the canvas would start a selection otherwise
    const zoom = ref.current.parentElement.getBoundingClientRect().width / ref.current.parentElement.offsetWidth || 1;
    grab.current = { px: e.clientX, py: e.clientY, zoom, ...at.current, moved: false };
  };
  const onMove = (e) => {
    const g = grab.current;
    if (!g) return;
    const dx = (e.clientX - g.px) / g.zoom;
    const dy = (e.clientY - g.py) / g.zoom;
    if (!g.moved && Math.hypot(dx, dy) < 5) return;
    if (!g.moved) {
      g.moved = true;
      play('pick');
      ref.current.setPointerCapture(e.pointerId);
      ref.current.classList.add('is-held');
      const things = [...ref.current.parentElement.querySelectorAll('.bd-thing')];
      ref.current.style.zIndex = Math.max(...things.map((t) => Number(t.style.zIndex) || 1)) + 1;
    }
    const room = ref.current.parentElement;
    const keep = (v, start, size, max) => Math.min(max - start - size * 0.5, Math.max(-start - size * 0.5, v));
    at.current = {
      x: keep(g.x + dx, ref.current.offsetLeft, ref.current.offsetWidth, room.offsetWidth),
      y: keep(g.y + dy, ref.current.offsetTop, ref.current.offsetHeight, room.offsetHeight)
    };
    ref.current.style.setProperty('--dx', `${at.current.x}px`);
    ref.current.style.setProperty('--dy', `${at.current.y}px`);
  };
  const onUp = () => {
    if (grab.current?.moved) {
      play('drop');
      // The release is not a click on whatever lies on this object
      const swallow = (e) => {
        e.preventDefault();
        e.stopPropagation();
      };
      window.addEventListener('click', swallow, { capture: true, once: true });
      setTimeout(() => window.removeEventListener('click', swallow, true), 60);
    }
    grab.current = null;
    ref.current.classList.remove('is-held');
  };

  return (
    <div
      ref={ref}
      id={id}
      className={ctx.cls(id, `bd-thing ${canMove ? 'can-move' : ''} ${className}`)}
      style={{ left: x, top: y, '--tilt': `${tilt}deg`, '--i': order, '--depth': depth }}
      data-drop=""
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      onDragStart={(e) => e.preventDefault()}
      onClick={(e) => ctx.act(id, e)}
    >
      {children}
    </div>
  );
}

/* ── Hen or egg: tic-tac-toe. The visitor plays the hens. ── */
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const winner = (b) => LINES.find(([i, j, k]) => b[i] && b[i] === b[j] && b[i] === b[k]);

function eggMove(board) {
  const free = board.map((c, i) => (c ? -1 : i)).filter((i) => i >= 0);
  const finish = (who) => free.find((i) => winner(board.map((c, j) => (j === i ? who : c))));
  const random = free[Math.floor(Math.random() * free.length)];
  // It sees every win, but misses a block now and then, so the visitor has a chance
  const block = Math.random() < 0.75 ? finish('hen') : undefined;
  return finish('egg') ?? block ?? (free.includes(4) && Math.random() < 0.6 ? 4 : random);
}

export function HenEggGame() {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [turn, setTurn] = useState('hen');
  const line = winner(board);
  const over = Boolean(line) || board.every(Boolean);

  useEffect(() => {
    if (turn !== 'egg' || over) return undefined;
    const t = setTimeout(() => {
      play('egg');
      setBoard((b) => {
        const i = eggMove(b);
        return b.map((c, j) => (j === i ? 'egg' : c));
      });
      setTurn('hen');
    }, 650);
    return () => clearTimeout(t);
  }, [turn, over]);

  const result = line ? (board[line[0]] === 'hen' ? 'win' : 'lose') : over ? 'draw' : null;
  useEffect(() => {
    if (!result) return undefined;
    play(result);
    // Time to read who won, then a fresh round
    const t = setTimeout(() => {
      play('paper');
      setBoard(Array(9).fill(null));
      setTurn('hen');
    }, 3000);
    return () => clearTimeout(t);
  }, [result]);

  const status = line
    ? board[line[0]] === 'hen' ? 'The hen came first.' : 'The egg came first.'
    : over ? 'Still nobody knows.' : turn === 'hen' ? 'Your turn' : 'Egg is thinking';

  return (
    <div className="bd-game" role="group" aria-label="Hen or egg, a game of tic-tac-toe">
      <i className="bd-tape" aria-hidden="true" />
      <p className="bd-game-status" role="status">{status}</p>
      <div className="bd-grid">
        <svg className="bd-grid-ink" viewBox="0 0 180 180" aria-hidden="true">
          <path d="M61 5c-2 40 1 110-2 171M62 8c1 60-2 120 0 164M121 3c1 62-2 118 0 173M119 7c-1 50 2 100 1 167M4 60c60 2 110-2 172 1M8 62c50-1 120 1 166-1M3 121c62-2 114 1 174-2M7 119c60 2 110 0 168 1" />
        </svg>
        {board.map((cell, i) => (
          <button
            key={i}
            type="button"
            className={line?.includes(i) ? 'is-win' : ''}
            aria-label={`Row ${Math.floor(i / 3) + 1}, column ${(i % 3) + 1}: ${cell || 'empty'}`}
            aria-disabled={Boolean(cell) || over || turn !== 'hen'}
            onClick={() => {
              if (cell || over || turn !== 'hen') return;
              play('hen');
              setBoard(board.map((c, j) => (j === i ? 'hen' : c)));
              setTurn('egg');
            }}
          >
            {cell === 'hen' && <Hen />}
            {cell === 'egg' && <Egg />}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── Fry, flip, serve ── */
const TAP = window.matchMedia('(hover: none)').matches ? 'Tap' : 'Click';
const STEPS = [
  { text: `${TAP} to fry.`, sound: 'crack', label: 'Crack the egg into the pan' },
  { text: `${TAP} to flip.`, sound: 'flip', label: 'Flip the omelette' },
  { text: `${TAP} to serve.`, sound: 'serve', label: 'Serve it on the plate' },
  { text: 'Breakfast is served.', sound: 'fresh', label: 'Cook another egg' }
];

export function FryEgg() {
  const [step, setStep] = useState(0);
  const busy = useRef(false);
  useEffect(() => () => stopSizzle(), []);
  const next = () => {
    if (busy.current) return;
    busy.current = true;
    setTimeout(() => (busy.current = false), isStill() ? 0 : 800);
    play(STEPS[step].sound);
    setStep((step + 1) % 4);
  };
  return (
    <button type="button" className={`bd-fry is-${step}`} aria-label={STEPS[step].label} onClick={next}>
      <span className="bd-fry-text" role="status">{STEPS[step].text}</span>
      <svg viewBox="0 0 340 330" aria-hidden="true">
        <path className="bd-fry-arrow" d="M58 34c-10 14-6 30 8 34 14 4 22-10 12-17-11-7-24 6-14 22 5 9 15 14 26 18m-10-14l11 14-17 3" />
        <g className="bd-plate">
          <ellipse cx="262" cy="268" rx="70" ry="54" fill="#fff" stroke="#1D1D1F" strokeWidth="2.500" />
          <ellipse cx="262" cy="266" rx="50" ry="37" fill="none" stroke="#1D1D1F" strokeWidth="1.600" />
        </g>
        <g className="bd-pan">
          <path d="M210 152l88-34c12-4 24 0 28 9 3 10-3 20-15 23l-92 24z" fill="#fff" stroke="#1D1D1F" strokeWidth="2.500" />
          <circle cx="308" cy="134" r="6" fill="#F5F5F5" stroke="#1D1D1F" strokeWidth="2.200" />
          <path d="M222 160l76-28" stroke="#1D1D1F" strokeWidth="1.400" />
          <circle cx="134" cy="186" r="96" fill="#fff" stroke="#1D1D1F" strokeWidth="2.800" />
          <path d="M224 220c-16 42-60 68-106 60" fill="none" stroke="#1D1D1F" strokeWidth="5" strokeLinecap="round" />
          <circle cx="134" cy="184" r="80" fill="#FCFCFA" stroke="#1D1D1F" strokeWidth="1.800" />
          <path d="M78 146c8-14 20-24 34-28" fill="none" stroke="#1D1D1F" strokeWidth="1.600" strokeLinecap="round" />
        </g>
        <g className="bd-bubbles" fill="none" stroke="#1D1D1F" strokeWidth="1.600">
          <circle cx="80" cy="160" r="4" /><circle cx="186" cy="148" r="3" /><circle cx="196" cy="206" r="4.500" /><circle cx="94" cy="234" r="3.500" /><circle cx="152" cy="248" r="4" />
        </g>
        <g className="bd-food">
          <g className="bd-side-raw">
            <path className="bd-white" d="M128 128c22-8 34 8 50 14 20 8 24 28 14 44-6 10 0 22-10 34-14 16-32 6-48 14-20 8-42 0-46-20-3-12-16-18-14-36 2-16 16-18 24-30 7-10 16-15 30-20z" fill="#fff" stroke="#1D1D1F" strokeWidth="2.400" />
            <circle cx="134" cy="184" r="26" fill="#FFC928" stroke="#1D1D1F" strokeWidth="2.400" />
            <path d="M118 178c2-7 7-11 13-12" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" />
          </g>
          <g className="bd-side-done">
            <path d="M128 128c22-8 34 8 50 14 20 8 24 28 14 44-6 10 0 22-10 34-14 16-32 6-48 14-20 8-42 0-46-20-3-12-16-18-14-36 2-16 16-18 24-30 7-10 16-15 30-20z" fill="#FFC928" stroke="#1D1D1F" strokeWidth="2.400" />
            <path d="M106 168c6-8 14-6 20-12M148 156c8 0 12 6 18 8M112 206c8 6 18 2 24 8M156 198c6-4 12-2 16-8M136 182c4 2 8 2 12 0" stroke="#A85B12" strokeWidth="5" strokeLinecap="round" fill="none" />
          </g>
        </g>
        <g className="bd-shell" stroke="#1D1D1F" strokeWidth="2.400" strokeLinejoin="round">
          <path className="bd-shell-a" d="M134 148c-14 0-26 20-26 38l9-6 9 8 9-8 9 8 9-8 7 6c0-18-12-38-26-38z" fill="#FFC928" />
          <path className="bd-shell-b" d="M108 186l9-6 9 8 9-8 9 8 9-8 7 6c0 18-10 30-26 30s-26-12-26-30z" fill="#FFC928" />
          <path className="bd-shell-b" d="M157 200c-4 8-12 14-23 14-7 0-13-2-17-6 14 3 29 1 40-8z" fill="#1D1D1F" />
        </g>
      </svg>
    </button>
  );
}

/* ── Small working objects ── */
export function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);
  const goa = new Date(now.getTime() + 330 * 60000); // UTC +5:30, no summer time
  const [h, m, s] = [goa.getUTCHours(), goa.getUTCMinutes(), goa.getUTCSeconds()];
  const hand = (angle, length, width, colour = '#1D1D1F') => (
    <line x1="50" y1="50" x2="50" y2={50 - length} stroke={colour} strokeWidth={width} strokeLinecap="round" transform={`rotate(${angle} 50 50)`} />
  );
  return (
    <div className="bd-tile" role="img" aria-label={`It is ${h}:${String(m).padStart(2, '0')} in Goa`}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="44" fill="#fff" stroke="#1D1D1F" strokeWidth="5" />
        {Array.from({ length: 12 }, (_, i) => <line key={i} x1="50" y1="13" x2="50" y2={i % 3 ? 17 : 21} stroke="#1D1D1F" strokeWidth="2.500" transform={`rotate(${i * 30} 50 50)`} />)}
        {hand((h % 12) * 30 + m / 2, 20, 5)}
        {hand(m * 6, 29, 4)}
        {hand(s * 6, 32, 2, '#F04E37')}
        <circle cx="50" cy="50" r="4" fill="#F04E37" />
      </svg>
    </div>
  );
}

export function Coin() {
  const [turns, setTurns] = useState(0);
  return (
    <button type="button" className="bd-coin" aria-label={`Flip the coin. It shows ${turns % 2 ? 'an egg' : 'a rupee sign'}`} onClick={() => { play('coin'); setTurns(turns + 1); }}>
      <span style={{ transform: `rotateY(${turns * 900}deg)` }}>
        <b>₹</b>
        <b><Egg /></b>
      </span>
    </button>
  );
}

/** Tap the hen and she lays an egg */
export function LayingHen() {
  const [eggs, setEggs] = useState(0);
  return (
    <button type="button" className="bd-sticker" aria-label={`Hen. ${eggs} ${eggs === 1 ? 'egg' : 'eggs'} so far`} onClick={() => { play(eggs < 4 ? 'lay' : 'hen'); setEggs(eggs < 4 ? eggs + 1 : 0); }}>
      <span key={eggs} className={eggs ? 'is-laying' : ''}><Hen /></span>
      {Array.from({ length: eggs }, (_, i) => <i key={i} style={{ left: -34 + i * 40 }}><Egg /></i>)}
    </button>
  );
}

const HATCHED = ['Tap an egg. It might be a case study.', 'A chick. Not a case study.', 'Also a chick.', 'Three chicks. The case studies need a little longer.'];

/** Stands in for the projects while they are being prepared */
export function HatchEggs() {
  const [open, setOpen] = useState([]);
  return (
    <div className="bd-hatch">
      <div>
        {[0, 1, 2].map((i) => (
          <button key={i} type="button" className={open.includes(i) ? 'is-open' : ''} aria-label={open.includes(i) ? 'A chick' : `Egg ${i + 1}, tap to hatch`} onClick={() => { play(open.includes(i) ? 'egg' : 'hatch'); setOpen(open.includes(i) ? open : [...open, i]); }}>
            {open.includes(i) ? <Chick hatching /> : <Egg />}
          </button>
        ))}
      </div>
      <p role="status">{HATCHED[open.length]}</p>
    </div>
  );
}

/* Adobe's logos are whole tiles, the others are marks on a tile */
const TOOLS = [
  ['Figma', 'figma', '#FFFFFF'],
  ['Photoshop', 'photoshop', '#001E36', true],
  ['Illustrator', 'illustrator', '#330000', true],
  ['InDesign', 'indesign', '#49021F', true],
  ['HTML & CSS', 'html5', '#FFFFFF'],
  ['Postman', 'postman', '#FFFFFF'],
  ['Cursor', 'cursor', '#14120B'],
  ['Lovable', 'lovable', '#FFFFFF'],
  ['Framer', 'framer', '#FFFFFF']
];

/** The toolbox bursts open under the pointer, or on a tap */
export function Toolbox({ ctx }) {
  const [open, setOpen] = useState(false);
  return (
    <button type="button" id="about-toolbox" className={ctx.cls('about-toolbox', `bd-toolbox ${open ? 'is-open' : ''}`)} aria-expanded={open} aria-label="My toolbox" onClick={(e) => { if (!ctx.direct) { ctx.act('about-toolbox', e); return; } e.stopPropagation(); play('tools'); setOpen(!open); }}>
      <span className="bd-toolbox-back" />
      {TOOLS.map(([name, file, colour, isTile], i) => {
        const a = ((i / (TOOLS.length - 1)) * 126 - 153) * (Math.PI / 180);
        const far = i % 2 ? 198 : 136;
        return <i key={name} title={name} className={isTile ? 'is-tile' : undefined} style={{ background: colour, '--x': `${Math.cos(a) * far}px`, '--y': `${Math.sin(a) * far}px`, '--r': `${(i - 4) * 7}deg`, '--i': i }}><img src={`/assets/tools/${file}.svg`} alt="" draggable="false" /></i>;
      })}
      <span className="bd-toolbox-front">Toolbox</span>
    </button>
  );
}

/** Grey words turn black as they come up the screen */
export function ReadingText({ children }) {
  const ref = useRef(null);
  useEffect(() => {
    const words = [...ref.current.querySelectorAll('.bd-word')];
    if (isStill() || typeof IntersectionObserver === 'undefined') {
      words.forEach((w) => w.classList.add('is-read'));
      return undefined;
    }
    const io = new IntersectionObserver(
      (items) => items.forEach((it) => it.target.classList.toggle('is-read', it.isIntersecting || it.boundingClientRect.top < it.rootBounds.bottom)),
      { rootMargin: '0px 0px -34% 0px' }
    );
    words.forEach((w) => io.observe(w));
    return () => io.disconnect();
  }, []);
  return (
    <p ref={ref} className="bd-reading">
      {React.Children.map(children, (part) =>
        typeof part === 'string'
          ? part.split(/(\s+)/).map((w, i) => (w.trim() ? <span key={i} className="bd-word">{w}</span> : ' '))
          : <span className="bd-word">{part}</span>
      )}
    </p>
  );
}
