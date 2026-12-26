/**
 * useCanvasTransform — Pan/zoom state for the Figma-style infinite canvas.
 * Supports: wheel zoom, space+drag / hand-tool pan, trackpad pinch, Cmd+0 fit, clamped pan.
 */
import { useState, useCallback, useRef, useEffect } from 'react';

const MIN_SCALE = 0.2;
const MAX_SCALE = 3.0;
const ZOOM_STEP = 0.08;
export const FRAME_WIDTH = 1120;
const SIDE_MARGIN = 24;
const TOP_MARGIN = 32;
const TOOLBAR_SPACE_PX = 96;
const COLUMN_BOTTOM_SPACE = 300; // 80px frame margin + 220px column padding under the last frame

/* Real (unscaled) height of the board, measured from the rendered frames column */
const getBoardHeight = () => {
  const column = document.querySelector('.df-frames-column');
  return column ? Math.max(0, column.offsetHeight - COLUMN_BOTTOM_SPACE) : 20000;
};

/* The resting view of a page: full board width, top edge in sight */
export const getFitView = (viewportW) => {
  const availableW = Math.max(240, viewportW - 48);
  const scale = Math.min(1.0, Math.max(0.40, availableW / FRAME_WIDTH));
  return { x: Math.round((viewportW - FRAME_WIDTH * scale) / 2), y: TOP_MARGIN, scale };
};

export default function useCanvasTransform() {
  const [transform, setTransform] = useState({ x: 24, y: 32, scale: 0.8 });
  const spaceHeld = useRef(false);
  const isPanning = useRef(false);
  const lastPointer = useRef({ x: 0, y: 0 });
  const viewportRef = useRef({ w: 1200, h: 800 });

  const clampScale = (s) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, s));

  const clampPan = useCallback((x, y, scale, vw, vh) => {
    const w = vw || viewportRef.current.w || 1200;
    const h = vh || viewportRef.current.h || 800;
    const scaledW = FRAME_WIDTH * scale;
    // The page never slides over the canvas: it stays centred, and only a page
    // zoomed wider than the view can be moved sideways, up to its own edges
    const clampedX = scaledW + SIDE_MARGIN * 2 <= w
      ? (w - scaledW) / 2
      : Math.max(w - scaledW - SIDE_MARGIN, Math.min(SIDE_MARGIN, x));
    // The page stops when its own end sits just above the toolbar, never in empty canvas
    const minY = Math.min(TOP_MARGIN, h - TOOLBAR_SPACE_PX - getBoardHeight() * scale);
    const clampedY = Math.max(minY, Math.min(TOP_MARGIN, y));
    return { x: Math.round(clampedX), y: Math.round(clampedY) };
  }, []);

  /* ── Zoom toward a client point ── */
  const zoomAt = useCallback((clientX, clientY, delta, rect) => {
    if (rect) {
      viewportRef.current = { w: rect.width, h: rect.height };
    }
    setTransform(prev => {
      const zoomFactor = delta > 0 ? (1 - ZOOM_STEP) : (1 + ZOOM_STEP);
      const newScale = clampScale(prev.scale * zoomFactor);
      if (newScale === prev.scale) return prev;

      const ratio = newScale / prev.scale;
      const cx = clientX - rect.left;
      const cy = clientY - rect.top;
      const rawX = cx - (cx - prev.x) * ratio;
      const rawY = cy - (cy - prev.y) * ratio;
      const clamped = clampPan(rawX, rawY, newScale, rect?.width, rect?.height);
      return { ...clamped, scale: newScale };
    });
  }, [clampPan]);

  /* ── Wheel handler (zoom with Cmd/Ctrl, or pan) ── */
  const onWheel = useCallback((e, rect) => {
    e.preventDefault();
    if (rect) {
      viewportRef.current = { w: rect.width, h: rect.height };
    }
    if (e.ctrlKey || e.metaKey) {
      zoomAt(e.clientX, e.clientY, e.deltaY > 0 ? 1 : -1, rect);
    } else {
      setTransform(prev => {
        const clamped = clampPan(prev.x - e.deltaX, prev.y - e.deltaY, prev.scale, rect?.width, rect?.height);
        return { ...prev, ...clamped };
      });
    }
  }, [zoomAt, clampPan]);

  /* ── Pointer pan (Space + drag, Hand tool, or middle mouse) ── */
  const onPointerDown = useCallback((e, forcePan = false) => {
    if (forcePan || spaceHeld.current || e.button === 1) {
      isPanning.current = true;
      lastPointer.current = { x: e.clientX, y: e.clientY };
      e.currentTarget.style.cursor = 'grabbing';
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {}
    }
  }, []);

  const onPointerMove = useCallback((e) => {
    if (!isPanning.current) return;
    const dx = e.clientX - lastPointer.current.x;
    const dy = e.clientY - lastPointer.current.y;
    lastPointer.current = { x: e.clientX, y: e.clientY };
    setTransform(prev => {
      const clamped = clampPan(prev.x + dx, prev.y + dy, prev.scale);
      return { ...prev, ...clamped };
    });
  }, [clampPan]);

  const onPointerUp = useCallback((e) => {
    if (isPanning.current) {
      isPanning.current = false;
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {}
      e.currentTarget.style.cursor = '';
    }
  }, []);

  /* ── Keyboard: Space for pan ── */
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable) return;
      if (e.code === 'Space' && !e.repeat) {
        spaceHeld.current = true;
      }
    };
    const handleKeyUp = (e) => {
      if (e.code === 'Space') spaceHeld.current = false;
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  /* ── Public API ── */
  const zoomIn = useCallback(() => {
    setTransform(prev => {
      const scale = clampScale(prev.scale * 1.15);
      const clamped = clampPan(prev.x, prev.y, scale);
      return { ...clamped, scale };
    });
  }, [clampPan]);

  const zoomOut = useCallback(() => {
    setTransform(prev => {
      const scale = clampScale(prev.scale / 1.15);
      const clamped = clampPan(prev.x, prev.y, scale);
      return { ...clamped, scale };
    });
  }, [clampPan]);

  const zoomTo100 = useCallback(() => {
    setTransform(prev => {
      const clamped = clampPan(prev.x, prev.y, 1.0);
      return { ...clamped, scale: 1.0 };
    });
  }, [clampPan]);

  /* Set an exact zoom level, keeping the board inside the viewport */
  const zoomTo = useCallback((nextScale) => {
    setTransform(prev => {
      const scale = clampScale(nextScale);
      const clamped = clampPan(prev.x, prev.y, scale);
      return { ...clamped, scale };
    });
  }, [clampPan]);

  /* Jump to the bottom of the board (End key) */
  const panToBottom = useCallback(() => {
    setTransform(prev => {
      const h = viewportRef.current.h || 800;
      const bottomY = h - TOOLBAR_SPACE_PX - getBoardHeight() * prev.scale;
      const clamped = clampPan(prev.x, Math.min(32, bottomY), prev.scale);
      return { ...prev, ...clamped };
    });
  }, [clampPan]);

  const panBy = useCallback((dx, dy) => {
    setTransform(prev => {
      const clamped = clampPan(prev.x + dx, prev.y + dy, prev.scale);
      return { ...prev, ...clamped };
    });
  }, [clampPan]);

  /**
   * Fit to container width with 24px margin each side (total 48px), real FRAME_WIDTH = 1120.
   */
  const fitToWidth = useCallback((viewportW, viewportH) => {
    if (!viewportW || viewportW <= 0) return;
    viewportRef.current = { w: viewportW, h: viewportH || viewportRef.current.h };
    setTransform(getFitView(viewportW));
  }, []);

  /**
   * Center on a specific frame (using real FRAME_WIDTH = 1120)
   */
  const centerFrame = useCallback((frameTop, viewportW, viewportH) => {
    if (viewportW) {
      viewportRef.current = { w: viewportW, h: viewportH || viewportRef.current.h };
    }
    setTransform(prev => {
      const targetY = 60 - (frameTop || 0) * prev.scale;
      const vw = viewportW || viewportRef.current.w;
      const x = Math.round((vw - FRAME_WIDTH * prev.scale) / 2);
      const clamped = clampPan(x, targetY, prev.scale, vw, viewportH);
      return {
        ...prev,
        ...clamped
      };
    });
  }, [clampPan]);

  const isSpaceHeld = () => spaceHeld.current;
  const isPanningNow = () => isPanning.current;

  return {
    transform,
    setTransform,
    onWheel,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    zoomIn,
    zoomOut,
    zoomTo100,
    zoomTo,
    panBy,
    panToBottom,
    fitToWidth,
    centerFrame,
    isSpaceHeld,
    isPanningNow,
  };
}
