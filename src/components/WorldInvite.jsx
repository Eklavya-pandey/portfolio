import React, { useEffect, useRef, useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { WORLDS, canInvite, markInviteShown, stopInvites, worldsSeen } from '../utils/worlds';
import './worldInvite.css';

const WAIT = 45; // seconds in the theme
const WAIT_AT_END = 5; // enough once the visitor is near the end
const CALM = 3; // seconds since the last thing that must not be interrupted

const isTyping = () => {
  const el = document.activeElement;
  return Boolean(el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName)));
};

/**
 * One small card per theme that offers the other four. It comes near the end or after a while,
 * once per visit, and closing it stops the invites in every theme.
 * isBusy: true while a case study, dialog or menu is open. isAtEnd: true near the end of the theme.
 */
export default function WorldInvite({ theme, title, className = '', isBusy: themeIsBusy, isAtEnd, children }) {
  const isBusy = () => Boolean(document.querySelector('.as-panel') || themeIsBusy?.()); // the assistant counts too
  const { switchTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const [waiting, setWaiting] = useState(false); // open, but something else needs the screen
  const ask = useRef({});
  ask.current = { isBusy, isAtEnd };

  useEffect(() => {
    if (!canInvite(theme)) return undefined;
    let seconds = 0;
    let calm = 0;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      seconds += 1;
      calm = ask.current.isBusy() || isTyping() ? 0 : calm + 1;
      if (calm < CALM || seconds < (ask.current.isAtEnd?.() ? WAIT_AT_END : WAIT)) return;
      window.clearInterval(timer);
      if (!canInvite(theme)) return;
      markInviteShown(theme);
      setOpen(true);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [theme]);

  useEffect(() => {
    if (!open) return undefined;
    const check = window.setInterval(() => setWaiting(ask.current.isBusy()), 250);
    return () => window.clearInterval(check);
  }, [open]);

  if (!open || waiting || isBusy()) return null;

  const close = () => {
    stopInvites();
    setOpen(false);
  };
  const seen = worldsSeen();

  return (
    <aside
      className={`wi wi-${theme} ${className}`}
      aria-label="Other versions of this portfolio"
      onKeyDown={(e) => {
        if (e.key === 'Escape') close();
        e.stopPropagation(); // the themes have shortcuts of their own
      }}
      onPointerDown={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
    >
      <header>
        <strong>{title}</strong>
        <button type="button" className="wi-close" aria-label="Close" onClick={close}>×</button>
      </header>
      <div className="wi-body">
        <div className="wi-text">{children}</div>
        <div className="wi-list">
          {WORLDS.filter(([id]) => id !== theme).map(([id, name]) => (
            <button key={id} type="button" onClick={() => switchTheme(id)}>
              <span className="wi-pic">
                <img src={`/assets/themes/${id}.webp`} alt="" width="640" height="400" draggable="false" />
                {seen.includes(id) && <i>Seen</i>}
              </span>
              <span>{name}</span>
            </button>
          ))}
        </div>
        <p className="wi-count">{seen.length} of {WORLDS.length} worlds explored</p>
      </div>
    </aside>
  );
}
