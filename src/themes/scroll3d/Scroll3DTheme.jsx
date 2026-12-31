import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useTheme, THEMES } from '../../context/ThemeContext';
import WorldInvite from '../../components/WorldInvite';
import CasePanel from './CasePanel';
import { createScene } from './scene';
import { fall, pick, pop, setEffects, setMusic, stopMusic, thud, tick, unlock, whoosh } from './sound';
import { CONTACT, EMAIL, FIRST_WORK, GATE, LAST, STATIONS, caseFromPath, stationFromPath, stepFrom } from './stations';
import './scroll3d.css';

const OTHER_THEMES = [
  [THEMES.GAMING, 'Super Naveen'],
  [THEMES.EDITORIAL, 'Futuristic'],
  [THEMES.WINDOWS98, 'Windows 98'],
  [THEMES.DESIGNFILE, 'Design File']
];

/** 3D Scroll: the career as a row of exhibits, and the case studies in a room of their own. One scroll, one stop. */
export default function Scroll3DTheme() {
  const { switchTheme } = useTheme();
  const canvasRef = useRef(null);
  const sceneRef = useRef(null);
  const first = useRef(stationFromPath(window.location.pathname)).current;
  const indexRef = useRef(first);
  const caseRef = useRef(false);
  const [index, setIndex] = useState(first);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'failed'
  const [caseSlug, setCaseSlug] = useState(() => caseFromPath(window.location.pathname));
  const [opened, setOpened] = useState(false); // the opening is over: words and timeline may come in
  const [music, setMusicOn] = useState(false);
  const [effects, setEffectsOn] = useState(() => localStorage.getItem('s3-effects') !== 'off');
  const [copied, setCopied] = useState(false);
  const [broken, setBroken] = useState(false);
  const [picking, setPicking] = useState(false); // the Themes list
  caseRef.current = Boolean(caseSlug);

  useEffect(() => {
    let gone = false;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    createScene(canvasRef.current, STATIONS, { still, first, onLand: thud, onPick: pick, onFall: fall, onOpen: () => setOpened(true), onLost: () => { setBroken(true); pop(); } })
      .then((scene) => {
        if (gone) {
          scene.destroy();
          return;
        }
        sceneRef.current = scene;
        setStatus('ready');
      })
      .catch((err) => {
        console.warn('3D Scroll could not start', err);
        if (!gone) setStatus('failed');
      });
    return () => {
      gone = true;
      sceneRef.current?.destroy();
      sceneRef.current = null;
      stopMusic();
    };
  }, [first]);

  useEffect(() => {
    setEffects(effects);
    localStorage.setItem('s3-effects', effects ? 'on' : 'off');
  }, [effects]);
  // The first click or key switches the effects on, every button ticks
  useEffect(() => {
    const onDown = (e) => {
      unlock();
      if (e.target.closest?.('button, a')) tick();
    };
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('keydown', unlock);
    return () => {
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('keydown', unlock);
    };
  }, []);
  // No music from a tab nobody looks at
  useEffect(() => {
    const onHide = () => music && setMusic(!document.hidden);
    document.addEventListener('visibilitychange', onHide);
    return () => document.removeEventListener('visibilitychange', onHide);
  }, [music]);

  const goTo = useCallback(async (to, keepAddress) => {
    const from = indexRef.current;
    if (to < 0 || to >= STATIONS.length || to === from) return;
    if (sceneRef.current && !(await sceneRef.current.go(to))) return;
    whoosh(to > from);
    indexRef.current = to;
    setIndex(to);
    setBroken(false);
    const { inWork } = STATIONS[to];
    if (!keepAddress && Boolean(inWork) !== Boolean(STATIONS[from].inWork)) window.history.pushState(null, '', `${inWork ? '/work' : '/'}${window.location.search}`);
  }, []);

  const openCase = (slug) => {
    setCaseSlug(slug);
    window.history.pushState(null, '', `/work/${slug}${window.location.search}`);
  };
  const closeCase = useCallback(() => {
    setCaseSlug(null);
    if (window.location.pathname.startsWith('/work/')) window.history.pushState(null, '', `/work${window.location.search}`);
  }, []);
  useEffect(() => {
    const onPop = () => {
      const path = window.location.pathname;
      const at = stationFromPath(path);
      const slug = caseFromPath(path);
      setCaseSlug(slug);
      // Back and forward also walk in and out of Work
      if (slug) goTo(at, true);
      else if (Boolean(STATIONS[at].inWork) !== Boolean(STATIONS[indexRef.current].inWork)) goTo(at === 0 ? GATE : at, true);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [goTo]);

  // One wheel gesture, swipe or key press moves one stop
  useEffect(() => {
    let quiet = 0;
    let armed = true;
    let touch = null;
    const step = (dir) => goTo(stepFrom(indexRef.current, dir));
    const onWheel = (e) => {
      if (caseRef.current || e.ctrlKey) return;
      e.preventDefault();
      window.clearTimeout(quiet);
      quiet = window.setTimeout(() => (armed = true), 140);
      if (!armed || Math.abs(e.deltaY) < 6) return;
      armed = false;
      step(Math.sign(e.deltaY));
    };
    const onKey = (e) => {
      if (caseRef.current || e.metaKey || e.ctrlKey || e.altKey) return;
      if (['ArrowDown', 'ArrowRight', 'PageDown'].includes(e.key)) step(1);
      else if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) step(-1);
      else if (e.key === 'Home') goTo(STATIONS[indexRef.current].inWork ? FIRST_WORK : 0);
      else if (e.key === 'End') goTo(STATIONS[indexRef.current].inWork ? LAST : CONTACT);
      else return;
      e.preventDefault();
    };
    const onStart = (e) => {
      touch = caseRef.current || e.touches.length > 1 ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };
    const onEnd = (e) => {
      if (!touch || caseRef.current || sceneRef.current?.wasHolding()) return;
      const dy = touch.y - e.changedTouches[0].clientY;
      const dx = touch.x - e.changedTouches[0].clientX;
      touch = null;
      if (Math.abs(dy) > 45 && Math.abs(dy) > Math.abs(dx)) step(Math.sign(dy));
    };
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKey);
    window.addEventListener('touchstart', onStart, { passive: true });
    window.addEventListener('touchend', onEnd);
    return () => {
      window.clearTimeout(quiet);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('touchstart', onStart);
      window.removeEventListener('touchend', onEnd);
    };
  }, [goTo]);

  const toggleMusic = async () => {
    const on = !music;
    setMusicOn(on);
    if ((await setMusic(on)) !== on) setMusicOn(false);
  };
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  const s = STATIONS[index];
  // The line at the bottom shows only the section you are in
  const start = s.inWork ? FIRST_WORK : 0;
  const line = STATIONS.slice(start, s.inWork ? LAST + 1 : CONTACT + 1);
  const next = index === CONTACT ? 0 : stepFrom(index, 1);
  return (
    <div className={`s3 ${s.light ? 'is-light' : ''} is-${status} ${opened || status === 'failed' ? '' : 'is-opening'}`}>
      <canvas ref={canvasRef} className="s3-canvas" aria-hidden="true" />
      {status === 'failed' && <p className="s3-fallback" key={s.title} aria-hidden="true">{s.title}</p>}
      {status === 'loading' && <p className="s3-loading" role="status">Counting dots</p>}
      <header className="s3-top">
        <button type="button" onClick={() => goTo(0)}>Naveen<span className="s3-long">&nbsp;Pandey</span></button>
        <nav aria-label="Main">
          <button type="button" aria-pressed={music} onClick={toggleMusic}>Music {music ? 'on' : 'off'}</button>
          <button type="button" aria-label="Sound effects" aria-pressed={effects} onClick={() => setEffectsOn(!effects)}><span className="s3-long">Effects</span><span className="s3-short">FX</span>&nbsp;{effects ? 'on' : 'off'}</button>
          <button type="button" aria-expanded={picking} onClick={() => setPicking(!picking)}>Themes</button>
          <a className="s3-long" href="/assets/Naveen_Pandey_CV.pdf" target="_blank" rel="noreferrer">CV</a>
          <button type="button" aria-current={s.inWork ? 'true' : undefined} onClick={() => goTo(s.inWork ? index : FIRST_WORK)}>Work</button>
          <button type="button" onClick={() => goTo(CONTACT)}>Contact</button>
        </nav>
      </header>

      <main aria-live="polite">
        <div className={`s3-text ${s.start ? 'is-intro' : ''}`} key={s.id}>
        <div>
          {s.years ? <h1 className="s3-years">{s.years}</h1> : <h1 className="s3-hidden">Naveen Pandey, {s.label}</h1>}
          {s.years && <span className="s3-hidden">{s.label}</span>}
          {s.role && <p className="s3-role">{s.role}</p>}
          <p className="s3-lead">{s.heading}</p>
          {s.text && <p className="s3-body">{s.text}</p>}
          {s.start && (
            <p className="s3-start">
              <button type="button" className="s3-button" onClick={() => goTo(index + 1)}>{s.start} ↓</button>
              <span>or scroll down</span>
            </p>
          )}
        </div>
        {(s.did || s.contact) && (
          <div>
            {s.did && (
              <>
                <h2 className="s3-role">{s.didTitle || 'What I did'}</h2>
                <ul>{s.did.map((d) => <li key={d}>{d}</li>)}</ul>
              </>
            )}
            {s.caseSlug && <button type="button" className="s3-button" onClick={() => openCase(s.caseSlug)}>Read the case study</button>}
            {s.opensWork && <button type="button" className="s3-button" onClick={() => goTo(FIRST_WORK)}>See the work →</button>}
            {s.contact && (
              <div className="s3-contact">
                <button type="button" className="s3-button" onClick={copyEmail}>{copied ? 'Copied' : EMAIL}</button>
                <a href="https://linkedin.com/in/naveen-pandey85/" target="_blank" rel="noreferrer">LinkedIn ↗</a>
                <a href="/assets/Naveen_Pandey_CV.pdf" target="_blank" rel="noreferrer">Download CV ↗</a>
              </div>
            )}
          </div>
        )}
        </div>
      </main>

      <footer className="s3-line">
        <div className="s3-steps">
          <button type="button" className="s3-next" onClick={() => goTo(next)}>
            {index === CONTACT ? 'Back to start ↑' : `Next: ${STATIONS[next].label} ↓`}
          </button>
          {s.inWork && <button type="button" className="s3-next" onClick={() => goTo(GATE)}>← Timeline</button>}
        </div>
        <ol key={s.inWork ? 'work' : 'timeline'} aria-label={s.inWork ? 'Work' : 'Timeline'} style={{ '--at': (index - start + 0.5) / line.length }}>
          {line.map((st, i) => (
            <li key={st.id} data-now={start + i === index ? '' : undefined}>
              <button type="button" aria-label={`${st.label}, ${st.years || st.tick}`} aria-current={start + i === index ? 'step' : undefined} onClick={() => goTo(start + i)}>
                <span>{st.tick}</span>
                <b>{st.label}</b>
              </button>
            </li>
          ))}
        </ol>
      </footer>

      {picking && (
        <aside
          className="s3-broken is-themes"
          aria-label="Other themes"
          onKeyDown={(e) => {
            if (e.key === 'Escape') setPicking(false);
          }}
        >
          <p>Same person, other websites:</p>
          <div>
            {OTHER_THEMES.map(([id, name], i) => (
              <button key={id} type="button" autoFocus={i === 0} onClick={() => switchTheme(id)}>{name}</button>
            ))}
          </div>
          <button type="button" className="s3-broken-close" aria-label="Close" onClick={() => setPicking(false)}>×</button>
        </aside>
      )}
      {broken && !picking && (
        <aside className="s3-broken" role="status">
          <p>You threw away a letter. Fine, try another website of mine:</p>
          <div>
            {OTHER_THEMES.map(([id, name]) => (
              <button key={id} type="button" onClick={() => switchTheme(id)}>{name}</button>
            ))}
          </div>
          <button type="button" className="s3-broken-close" aria-label="Close" onClick={() => setBroken(false)}>×</button>
        </aside>
      )}
      <WorldInvite
        theme={THEMES.SCROLL3D}
        title="Same Naveen, 4 more websites:"
        isBusy={() => Boolean(!opened || caseSlug || picking || broken)}
        isAtEnd={() => index === CONTACT}
      />
      {caseSlug && <CasePanel slug={caseSlug} onClose={closeCase} />}
    </div>
  );
}
