import React, { useEffect, useRef, useState } from 'react';
import CursorEngine from './cursorEngine';

/**
 * The layer that holds the live cursors, for both the canvas and the phone layout.
 * chaosKey: raise it to let the client work unsupervised.
 */
export default function LiveCursors({ page, paused, chaosKey = 0, onUndone }) {
  const layerRef = useRef(null);
  const engineRef = useRef(null);
  const pageRef = useRef(page);
  const [chaos, setChaos] = useState('off'); // 'off' | 'working' | 'done'
  pageRef.current = page;

  useEffect(() => {
    const engine = new CursorEngine(layerRef.current, {
      getHost: () => document.querySelector('.df-canvas-viewport, .df-mobile-viewport'),
      getPage: () => pageRef.current,
      onChaosDone: () => setChaos('done')
    });
    engineRef.current = engine;
    return () => engine.destroy();
  }, []);

  useEffect(() => {
    engineRef.current?.setPaused(paused);
    if (paused) setChaos('off');
  }, [paused]);

  // A new page starts clean, then waits for a quiet moment
  useEffect(() => {
    engineRef.current?.interrupt();
    setChaos('off');
  }, [page]);

  useEffect(() => {
    if (!chaosKey) return;
    setChaos('working');
    engineRef.current?.startChaos();
  }, [chaosKey]);

  const undo = () => {
    engineRef.current?.undoChaos();
    setChaos('off');
    if (onUndone) onUndone();
  };
  const undoRef = useRef(undo);
  undoRef.current = undo;

  // While the client is at it, ⌘Z and Esc bring the page back (before the canvas reads them)
  useEffect(() => {
    if (chaos === 'off') return undefined;
    const onKey = (e) => {
      const isUndo = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z';
      if (!isUndo && e.key !== 'Escape') return;
      e.preventDefault();
      e.stopImmediatePropagation();
      undoRef.current();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [chaos]);

  return (
    <>
      <div ref={layerRef} className="df-live-layer" aria-hidden="true" />
      {chaos !== 'off' && (
        <div className="df-chaos-bar" role="status">
          <span>{chaos === 'working' ? 'The client is making a few changes...' : 'The client is happy. Are you?'}</span>
          <button type="button" onClick={undo}>Undo everything</button>
        </div>
      )}
    </>
  );
}
