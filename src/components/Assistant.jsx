import React, { useEffect, useRef, useState } from 'react';
import { ASSISTANT_CV, ASSISTANT_EMAIL, GREETING, QUESTIONS } from '../data/assistantAnswers';
import './assistant.css';

/**
 * A small helper with ready questions and hand-written answers. No AI service and no typing.
 * voice: 0 when Naveen speaks, 1 when a helper speaks about Naveen.
 * onGo(place, slug): opens 'case', 'experience' or 'contact' the way the theme does it.
 * isHidden: true while something else needs the screen.
 */
export default function Assistant({ theme, voice = 1, title, launcher, launcherLabel, isHidden, onOpen, onGo }) {
  const [open, setOpen] = useState(false);
  const [asked, setAsked] = useState([]);
  const [copied, setCopied] = useState('');
  const panel = useRef(null);
  const latest = useRef(null);
  const button = useRef(null);
  const giveFocusBack = useRef(false);

  useEffect(() => {
    if (open) panel.current?.focus({ preventScroll: true });
    else if (giveFocusBack.current) button.current?.focus({ preventScroll: true });
    giveFocusBack.current = false;
  }, [open]);

  useEffect(() => {
    if (!latest.current) return;
    latest.current.focus({ preventScroll: true });
    const log = latest.current.parentElement;
    log.scrollTop = latest.current.offsetTop - log.offsetTop - 8;
  }, [asked]);

  if (isHidden) return null;

  if (!open) {
    return (
      <button
        ref={button}
        type="button"
        className={`as-launch as-launch-${theme}`}
        aria-label={launcherLabel}
        title={launcherLabel}
        onClick={() => {
          onOpen?.();
          setOpen(true);
        }}
      >
        {launcher}
      </button>
    );
  }

  const close = () => {
    giveFocusBack.current = true;
    setOpen(false);
  };
  const run = async ({ go, slug }) => {
    if (go === 'email') {
      try {
        await navigator.clipboard.writeText(ASSISTANT_EMAIL);
        setCopied('Copied');
      } catch {
        setCopied('Could not copy');
      }
      window.setTimeout(() => setCopied(''), 2000);
      return;
    }
    setOpen(false);
    onGo(go, slug);
  };
  const left = QUESTIONS.filter((q) => !asked.includes(q.id) && (!q.later || asked.length > 0));

  return (
    <aside
      ref={panel}
      tabIndex={-1}
      className={`as-panel as-${theme}`}
      aria-label="Questions about Naveen"
      onKeyDown={(e) => {
        if (e.key === 'Escape') close();
        e.stopPropagation(); // the themes have shortcuts of their own
      }}
      onPointerDown={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
    >
      <header>
        <strong>{title}</strong>
        <button type="button" className="as-close" aria-label="Close" onClick={close}>×</button>
      </header>
      <div className="as-log">
        <p className="as-answer">{GREETING[voice]}</p>
        {asked.map((id, i) => {
          const q = QUESTIONS.find((item) => item.id === id);
          return (
            <section key={id} ref={i === asked.length - 1 ? latest : null} tabIndex={-1}>
              <p className="as-ask">{q.ask[voice]}</p>
              <p className="as-answer">{q.answer[voice]}</p>
              {q.actions.length > 0 && (
                <div className="as-actions">
                  {q.actions.map((a) => (a.go === 'cv' ? (
                    <a key={a.label} href={ASSISTANT_CV} target="_blank" rel="noreferrer">{a.label}</a>
                  ) : (
                    <button key={a.label} type="button" onClick={() => run(a)}>
                      <span aria-live={a.go === 'email' ? 'polite' : undefined}>{(a.go === 'email' && copied) || a.label}</span>
                    </button>
                  )))}
                </div>
              )}
            </section>
          );
        })}
      </div>
      {left.length > 0 && (
        <div className="as-pills">
          {left.map((q) => (
            <button key={q.id} type="button" onClick={() => setAsked([...asked, q.id])}>{q.ask[voice]}</button>
          ))}
        </div>
      )}
    </aside>
  );
}

/** The Windows 98 helper: a glass of cutting chai */
export function ChaiHelper({ size = 56 }) {
  return (
    <svg width={size} height={(size * 38) / 28} viewBox="0 0 28 38" shapeRendering="crispEdges" aria-hidden="true">
      <path d="M9 1h2v2H9zM11 3h2v2h-2zM9 5h2v2H9zM16 1h2v2h-2zM18 3h2v2h-2zM16 5h2v2h-2z" fill="#FFFFFF" />
      <path d="M3 10h22l-3 27H6z" fill="#DCEBF0" stroke="#000000" />
      <path d="M4.2 15h19.6l-2.3 21.5H6.5z" fill="#B9713A" />
      <path d="M4.2 15h19.6l-.2 2H4.4z" fill="#D9995F" />
      <path d="M6 12h2l1 22H8z" fill="#FFFFFF" opacity=".6" />
      <path d="M8 19h5v6H8zM15 19h5v6h-5z" fill="#FFFFFF" stroke="#000000" />
      <path d="M11 21h2v3h-2zM15 21h2v3h-2zM8 16h4v1H8zM16 16h4v1h-4zM10 28h1v1h6v-1h1v2h-1v1h-6v-1h-1z" fill="#000000" />
    </svg>
  );
}
