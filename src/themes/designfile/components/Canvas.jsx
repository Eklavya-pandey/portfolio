import React, { useRef, useState, useEffect, useLayoutEffect } from 'react';
import { flushSync } from 'react-dom';
import { PAGES, PAGE_FRAMES, COMMENT_NOTES } from '../designfileData';
import { getFitView } from '../hooks/useCanvasTransform';
import { PACE, PAGE_GAP, animate, clickWithCursor, dealProjects, overview, quad, zoomCamera } from '../live/canvasFlight';
import CanvasFrame from './CanvasFrame';
import Drawn, { layerCss, penPath } from './Drawn';

/* What can be picked on the canvas: drawn elements, layers of the page, or the frame itself */
const PICKABLE = '[data-fig-node], .df-selectable-card[id]';
const CLOSE_AT = 10; // px on the screen: this near to the first pen point closes the shape

/* FigJam-style dots: they pan and zoom with the board, but keep their size.
   A finer grid fades in between them while zooming in, so they never crowd or thin out. */
const DOT_GAP = 28;
const placeDots = (layer, cam) => {
  if (!layer) return;
  const level = Math.log2(cam.scale) - Math.floor(Math.log2(cam.scale));
  const gap = DOT_GAP * 2 ** level; // 28 to 56px on screen
  [gap, gap / 2].forEach((g, i) => {
    const { style } = layer.children[i];
    style.backgroundSize = `${g}px ${g}px`;
    style.backgroundPosition = `${(cam.x - g / 4) % g}px ${(cam.y - g / 4) % g}px`;
  });
  layer.children[1].style.opacity = Math.min(1, Math.max(0, (level - 0.3) / 0.25));
};
const isDark = (hex) => {
  const n = parseInt(String(hex).replace('#', ''), 16) || 0;
  return (n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11 < 128;
};

export default function Canvas({
  activePage = 'home',
  activeTool = 'select',
  transformHook,
  selectedId,
  selectedMeasure,
  enteredId,
  hoveredId,
  onSelectId,
  onEnter,
  onDeselect,
  onMeasure,
  isAltHeld,
  isShiftAActive,
  isEditMode = false,
  isDevMode = false,
  isOutlineMode = false,
  canvasBg = '#F5F5F5',
  onBlockedAction,
  onAskToEdit,
  hasSeenInteractionHint,
  copiedEmail,
  onCopyEmail,
  onNavigatePage,
  onOpenCaseStudy,
  flight = null,
  hasClicked = false, // the page has been clicked in the panel
  onFlightClick,
  onFlightSwap,
  onFlightEnd,
  comments = [],
  onAddComment,
  onRecordEasterEgg,
  nodeStyles = {},
  onUpdateStyle,
  createdElements = [],
  onAddCreatedElement,
  onDeleteElement,
  onDuplicateElement,
  onUpdateElement,
  onToolChange,
  onInspect,
  onCopyText,
  hiddenLayerIds = [],
  lockedLayerIds = [],
  deletedNodeIds = []
}) {
  const containerRef = useRef(null);
  const lastLeft = useRef(0); // where the canvas began on screen before the panels moved
  const [viewportSize, setViewportSize] = useState({ w: 0, h: 0 });

  const {
    transform,
    onWheel,
    onPointerDown: onTransformPointerDown,
    onPointerMove: onTransformPointerMove,
    onPointerUp: onTransformPointerUp,
    isSpaceHeld
  } = transformHook;

  // Track viewport size for accurate ruler ticks and initial fit (ResizeObserver reacts to panel toggles too)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateSize = () => {
      if (containerRef.current) {
        lastLeft.current = containerRef.current.getBoundingClientRect().left;
        setViewportSize({
          w: containerRef.current.clientWidth,
          h: containerRef.current.clientHeight
        });
      }
    };
    updateSize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateSize) : null;
    if (ro) ro.observe(el);
    window.addEventListener('resize', updateSize);
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', updateSize);
    };
  }, []);

  // Attach native non-passive wheel listener so preventDefault() never warns
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const wheelHandler = (e) => {
      onWheel(e, el.getBoundingClientRect());
    };
    el.addEventListener('wheel', wheelHandler, { passive: false });
    return () => el.removeEventListener('wheel', wheelHandler);
  }, [onWheel]);

  // Keyboard scrolling on the board when focus is not inside an input/control
  useEffect(() => {
    const handleBoardKey = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) return;
      if (isEditMode && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) return;
      if (e.key === 'PageDown') {
        e.preventDefault();
        transformHook.panBy?.(0, -Math.max(240, (viewportSize.h || 600) * 0.8));
      } else if (e.key === 'PageUp') {
        e.preventDefault();
        transformHook.panBy?.(0, Math.max(240, (viewportSize.h || 600) * 0.8));
      } else if (e.key === 'Home') {
        e.preventDefault();
        transformHook.fitToWidth(viewportSize.w, viewportSize.h);
      } else if (e.key === 'End') {
        e.preventDefault();
        transformHook.panToBottom?.();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        transformHook.panBy?.(0, -80);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        transformHook.panBy?.(0, 80);
      }
    };
    window.addEventListener('keydown', handleBoardKey);
    return () => window.removeEventListener('keydown', handleBoardKey);
  }, [isEditMode, viewportSize.w, viewportSize.h, transformHook]);

  // Fit to width on mount once viewport size is known
  useEffect(() => {
    if (viewportSize.w > 0 && viewportSize.h > 0) {
      transformHook.fitToWidth(viewportSize.w, viewportSize.h);
    }
  }, [activePage, viewportSize.w, viewportSize.h]);

  /* ── Flight between pages: the camera is moved directly, without a render per frame ── */
  const boardRef = useRef(null);
  const dotsRef = useRef(null);
  const flightCamera = useRef(null);
  const flightCallbacks = useRef({});
  flightCallbacks.current = { onFlightClick, onFlightSwap, onFlightEnd };
  const [flightStage, setFlightStage] = useState('strip'); // 'strip' (all pages side by side) | 'single'
  const cssTransform = (t) => `translate3d(${t.x}px, ${t.y}px, 0) scale(${t.scale})`;

  useLayoutEffect(() => {
    if (flight || !boardRef.current) return;
    boardRef.current.style.transform = cssTransform(transform);
    placeDots(dotsRef.current, transform);
  });

  useLayoutEffect(() => {
    if (!flight) return undefined;
    let cancelled = false;
    let skipped = false;
    const root = containerRef.current.closest('.df-root');
    const view = { w: containerRef.current.clientWidth, h: containerRef.current.clientHeight, scale: flight.short ? 0.42 : 0.3 };
    const fit = getFitView(view.w);
    const isStopped = () => cancelled || skipped;
    const put = (cam) => {
      if (cancelled || !boardRef.current) return;
      flightCamera.current = cam;
      boardRef.current.style.transform = cssTransform(cam);
      placeDots(dotsRef.current, cam);
      boardRef.current.style.setProperty('--far', 1 / cam.scale);
    };
    // Any click, key or scroll jumps straight to the end
    const skip = (e) => {
      if (e.type === 'keydown' && ['Shift', 'Alt', 'Meta', 'Control'].includes(e.key)) return;
      if (e.type !== 'wheel') e.preventDefault();
      e.stopPropagation();
      if (e.type === 'pointerdown' && !skipped) {
        // The rest of this press must not land on the page that just arrived
        const swallow = (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
        };
        window.addEventListener('click', swallow, { capture: true, once: true });
        setTimeout(() => window.removeEventListener('click', swallow, true), 700);
      }
      skipped = true;
    };
    const types = ['pointerdown', 'mousedown', 'click', 'keydown', 'wheel'];
    types.forEach((t) => window.addEventListener(t, skip, true));
    // Hiding the panel widens the canvas: the page must not jump sideways with it
    const start = { ...transform, x: transform.x + lastLeft.current - containerRef.current.getBoundingClientRect().left };
    put(start);
    if (flight.byHand) root.dataset.visit = 'out'; // the panel was used, so it slides away now

    const fly = async () => {
      await animate(34, () => {}, isStopped); // let the other pages draw first
      const pace = flight.short ? PACE.short : PACE.full;
      const isPage = flight.kind === 'page';
      const order = PAGES.map((p) => p.id);
      const dx = isPage ? (order.indexOf(flight.to) - order.indexOf(activePage)) * PAGE_GAP : 0;
      const far = overview(view.w, view.h, view.scale);
      const out = zoomCamera(start, far);
      const into = zoomCamera(far, fit);

      // 1. Step back. The panel comes in if it is not on screen
      await animate(pace.out, (t) => {
        if (t > 0.35 && !cancelled && !flight.byHand) root.dataset.visit = 'in';
        put(out(t));
      }, isStopped);

      // 2. A teammate clicks the page in the panel, unless the visitor just did that
      if (!flight.byHand && (isPage || flight.slug)) {
        const row = document.getElementById(isPage ? `df-page-${flight.to}` : `df-page-case-${flight.slug}`);
        const target = row?.offsetParent ? row : boardRef.current?.querySelector(`article[id="${flight.slug}"]`);
        await clickWithCursor(root, target, flight.who, isStopped, pace);
      }
      if (cancelled) return;
      flushSync(() => {
        flightCallbacks.current.onFlightClick?.();
        if (!isPage) {
          setFlightStage('single');
          flightCallbacks.current.onFlightSwap?.(flight);
        }
      });

      // 3. Across to the page, then in, while the panel leaves
      const beside = (cam, t) => ({ ...cam, x: cam.x - quad(t) * dx * cam.scale });
      if (isPage) await animate(pace.pan, (t) => put(beside(far, t)), isStopped);
      if (cancelled) return;
      root.dataset.visit = 'out';
      let dealt = false;
      await animate(pace.zoom, (t) => {
        put(beside(into(t), 1));
        if (!dealt && isPage && t > 0.2 && t < 1 && flight.to === 'work') {
          dealt = true;
          dealProjects(boardRef.current);
        }
      }, isStopped);
      if (cancelled) return;
      flightCallbacks.current.onFlightEnd?.(flight, fit);
    };
    fly();
    return () => {
      cancelled = true;
      delete root.dataset.visit;
      setFlightStage('strip');
      boardRef.current?.style.removeProperty('--far');
      types.forEach((t) => window.removeEventListener(t, skip, true));
    };
  }, [flight]);

  // Project cards also arrive as a deck when the visit starts on Work
  useEffect(() => {
    if (activePage === 'work' && !flight) dealProjects(containerRef.current);
  }, []);

  // Comment pin placement draft card state
  const [commentDraft, setCommentDraft] = useState(null); // { x, y, text }
  const commentInputRef = useRef(null);
  const shouldFocusComment = useRef(false);
  const [commentRotationIndex, setCommentRotationIndex] = useState(0);

  // Context Menu state (Easter Egg 7)
  const [contextMenu, setContextMenu] = useState({
    visible: false,
    x: 0,
    y: 0,
    targetId: null
  });

  // Interactive Node Dragging in Edit Mode
  const [draggingNode, setDraggingNode] = useState(null); // { id, startX, startY, origX, origY, moved, corner? }
  const [typingId, setTypingId] = useState(null);
  const [pen, setPen] = useState(null); // { points, tip, pulling }
  const isMaking = isEditMode && ['frame', 'shape', 'text', 'pen'].includes(activeTool);

  // Interactive Shape Creation in Edit Mode (F, R)
  const [drawingShape, setDrawingShape] = useState(null); // { type, startX, startY, currentX, currentY }

  const frames = PAGE_FRAMES[activePage] || PAGE_FRAMES.home;
  const isStrip = Boolean(flight) && flightStage === 'strip';
  const shownFrames = isStrip ? PAGES.flatMap((p) => PAGE_FRAMES[p.id]) : frames;
  const activeIndex = PAGES.findIndex((p) => p.id === activePage);

  const handleMouseMove = () => {
    // Easter Egg 3: measuring with Alt held
    if (isAltHeld && onRecordEasterEgg) onRecordEasterEgg(3);
  };

  // Close context menu on outside click or escape
  useEffect(() => {
    const handleCloseContext = () => setContextMenu((prev) => ({ ...prev, visible: false }));
    window.addEventListener('click', handleCloseContext);
    return () => window.removeEventListener('click', handleCloseContext);
  }, []);

  // Context Menu handler (Easter Egg 7)
  const handleContextMenu = (e) => {
    e.preventDefault();
    if (!containerRef.current) return;

    // Detect target element under click
    const elem = document.elementFromPoint(e.clientX, e.clientY);
    const nodeEl = elem ? elem.closest(PICKABLE) : null;
    const targetId = nodeEl?.id || null;
    if (targetId) pickNode(nodeEl);

    setContextMenu({
      visible: true,
      x: Math.min(e.clientX, window.innerWidth - 208),
      y: Math.min(e.clientY, window.innerHeight - 250),
      targetId
    });

    if (onRecordEasterEgg) {
      onRecordEasterEgg(7); // Easter Egg 7: Context Menu
    }
  };

  const toCanvas = (e) => {
    const rect = containerRef.current.getBoundingClientRect();
    return {
      x: Math.round((e.clientX - rect.left - transform.x) / transform.scale),
      y: Math.round((e.clientY - rect.top - transform.y) / transform.scale)
    };
  };

  const pickNode = (el) => {
    onSelectId?.(el.id);
    const drawn = createdElements.find((it) => it.id === el.id);
    onMeasure?.(el.id, {
      w: Math.round(el.offsetWidth),
      h: Math.round(el.offsetHeight),
      x: drawn ? drawn.x : Math.round(el.offsetLeft),
      y: drawn ? drawn.y : Math.round(el.offsetTop)
    });
  };

  const addElement = (elem) => {
    const id = `drawn-${elem.type}-${Date.now()}`;
    onAddCreatedElement?.({ ...elem, id, page: activePage });
    onSelectId?.(id);
    onMeasure?.(id, { w: elem.w, h: elem.h, x: elem.x, y: elem.y });
    onToolChange?.('select'); // as in Figma: one drawing, then back to Move
    return id;
  };

  /* ── Pen ── */
  const finishPen = (closed = false) => {
    if (!pen) return;
    setPen(null);
    if (pen.points.length < 2) return;
    const reach = pen.points.flatMap((p) => [[p.x, p.y], [p.x + (p.hx || 0), p.y + (p.hy || 0)], [p.x - (p.hx || 0), p.y - (p.hy || 0)]]);
    const xs = reach.map((r) => r[0]);
    const ys = reach.map((r) => r[1]);
    const x = Math.min(...xs);
    const y = Math.min(...ys);
    addElement({
      type: 'path',
      name: 'Vector',
      closed,
      x,
      y,
      w: Math.max(2, Math.max(...xs) - x),
      h: Math.max(2, Math.max(...ys) - y),
      points: pen.points.map((p) => ({ ...p, x: p.x - x, y: p.y - y }))
    });
  };
  const finishPenRef = useRef(null);
  finishPenRef.current = finishPen;
  useEffect(() => {
    if (activeTool !== 'pen') finishPenRef.current();
    if (activeTool !== 'comment') setCommentDraft(null);
  }, [activeTool]);
  // Enter and Escape finish a pen drawing, Escape also drops a half-drawn shape
  useEffect(() => {
    if (!pen && !drawingShape) return undefined;
    const onKey = (e) => {
      if (e.key !== 'Enter' && e.key !== 'Escape') return;
      e.preventDefault();
      e.stopPropagation();
      setDrawingShape(null);
      finishPenRef.current();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [pen, drawingShape]);

  const hold = (e) => {
    try {
      containerRef.current.setPointerCapture(e.pointerId);
    } catch {}
  };

  // Canvas Pointer Down: Pan, Comment drop, Create Tool, or Selection
  const handlePointerDown = (e) => {
    // If context menu is open, close it
    if (contextMenu.visible) {
      setContextMenu((prev) => ({ ...prev, visible: false }));
    }

    // Space held, Hand tool, or middle click: Canvas Pan
    if (isSpaceHeld() || e.button === 1 || activeTool === 'hand') {
      onTransformPointerDown(e, activeTool === 'hand');
      return;
    }

    if (e.button !== 0) return;
    const { x: canvasX, y: canvasY } = toCanvas(e);

    // Comment Tool (C)
    if (activeTool === 'comment') {
      setCommentDraft({
        x: canvasX,
        y: canvasY,
        text: ''
      });
      shouldFocusComment.current = true;
      return;
    }

    // Creation Tools in View-Only mode -> Blocked Action!
    if (!isEditMode && (activeTool === 'frame' || activeTool === 'shape' || activeTool === 'text' || activeTool === 'pen')) {
      if (onBlockedAction) onBlockedAction();
      return;
    }

    // Creation Tools in Edit Mode
    if (isEditMode) {
      if (activeTool === 'frame' || activeTool === 'shape') {
        setDrawingShape({
          type: activeTool === 'frame' ? 'frame' : 'rect',
          startX: canvasX,
          startY: canvasY,
          currentX: canvasX,
          currentY: canvasY
        });
        hold(e);
        return;
      }

      if (activeTool === 'pen') {
        e.preventDefault();
        const first = pen?.points[0];
        if (pen && pen.points.length > 1 && Math.hypot(first.x - canvasX, first.y - canvasY) * transform.scale < CLOSE_AT) {
          finishPen(true);
          return;
        }
        const last = pen?.points[pen.points.length - 1];
        // The second press of a double click ends the line
        if (last && Math.hypot(last.x - canvasX, last.y - canvasY) * transform.scale < 4) {
          finishPen();
          return;
        }
        setPen({ points: [...(pen?.points || []), { x: canvasX, y: canvasY }], tip: null, pulling: true });
        hold(e);
        return;
      }

      if (activeTool === 'text') {
        e.preventDefault(); // the press would take the focus away from the new text
        setTypingId(addElement({ type: 'text', name: 'Text', x: canvasX, y: canvasY - 16, w: 60, h: 32, text: '' }));
        return;
      }
    }

    // Check if clicked element is a selectable node (data-fig-node)
    const elem = document.elementFromPoint(e.clientX, e.clientY);
    // Inside an entered frame the page works like a website, nothing is picked or moved
    if (enteredId && elem?.closest(`[id="${enteredId}"]`)) return;
    let nodeEl = elem ? elem.closest(PICKABLE) : null;
    while (nodeEl && lockedLayerIds.includes(nodeEl.id)) nodeEl = nodeEl.parentElement?.closest(PICKABLE);

    if (nodeEl?.id) {
      const id = nodeEl.id;
      pickNode(nodeEl);

      // Drag to Move in Edit Mode. The page frame itself stays where it is, unless it was picked first
      const isPageFrame = frames.some((f) => f.id === id);
      if (isEditMode && (!isPageFrame || selectedId === id)) {
        const currentStyle = nodeStyles[id] || {};
        setDraggingNode({ id, startX: e.clientX, startY: e.clientY, origX: currentStyle.x || 0, origY: currentStyle.y || 0, moved: false });
      }
    } else {
      // Background click
      if (onDeselect) onDeselect();
    }
  };

  const handleDoubleClick = (e) => {
    if (!isEditMode || activeTool !== 'select') return;
    const text = document.elementFromPoint(e.clientX, e.clientY)?.closest('.df-drawn.is-text');
    if (!text) return;
    e.stopPropagation();
    setTypingId(text.id);
  };

  const handleResizeStart = (e, id, corner, box) => {
    e.stopPropagation();
    e.preventDefault();
    hold(e);
    setDraggingNode({ id, corner, startX: e.clientX, startY: e.clientY, box, moved: true });
  };

  /* The corner of the shape under the pointer. Shift keeps it square */
  const cornerAt = (e) => {
    const { startX, startY } = drawingShape;
    const at = toCanvas(e);
    let dx = at.x - startX;
    let dy = at.y - startY;
    if (e.shiftKey) {
      const side = Math.max(Math.abs(dx), Math.abs(dy));
      dx = side * (dx < 0 ? -1 : 1);
      dy = side * (dy < 0 ? -1 : 1);
    }
    return { currentX: startX + dx, currentY: startY + dy };
  };

  const handlePointerMove = (e) => {
    onTransformPointerMove(e);
    handleMouseMove(e);

    // Update Drawing Shape
    if (drawingShape) {
      const corner = cornerAt(e);
      setDrawingShape((prev) => prev && { ...prev, ...corner });
    }

    // The line follows the pointer, a held press bends it
    if (pen) {
      const at = toCanvas(e);
      setPen((prev) => {
        if (!prev) return prev;
        if (!prev.pulling) return { ...prev, tip: at };
        const points = [...prev.points];
        const last = points[points.length - 1];
        const far = Math.hypot(at.x - last.x, at.y - last.y) * transform.scale > 4;
        points[points.length - 1] = { x: last.x, y: last.y, hx: far ? at.x - last.x : 0, hy: far ? at.y - last.y : 0 };
        return { ...prev, points, tip: null };
      });
    }

    // Moving and resizing in Edit Mode
    if (draggingNode) {
      const { id, startX, startY, corner, box } = draggingNode;
      if (!draggingNode.moved && Math.hypot(e.clientX - startX, e.clientY - startY) < 4) return;
      if (!draggingNode.moved) {
        setDraggingNode((prev) => prev && { ...prev, moved: true });
        hold(e); // keeps the move going outside the canvas, and keeps the release from clicking the page
      }
      const dx = Math.round((e.clientX - startX) / transform.scale);
      const dy = Math.round((e.clientY - startY) / transform.scale);
      const step = `drag-${id}-${startX}-${startY}`; // one drag is one undo step
      if (!corner) {
        onUpdateStyle?.(id, { x: draggingNode.origX + dx, y: draggingNode.origY + dy }, step);
        return;
      }
      const w = Math.max(8, box.w + (corner.includes('r') ? dx : -dx));
      const h = Math.max(8, box.h + (corner.startsWith('b') ? dy : -dy));
      onUpdateStyle?.(id, {
        width: w,
        height: h,
        x: corner.includes('l') ? box.x + box.w - w : box.x,
        y: corner.startsWith('t') ? box.y + box.h - h : box.y
      }, step);
    }
  };

  const handlePointerUp = (e) => {
    onTransformPointerUp(e);

    // Focus the new comment box once the press has ended, so the canvas does not take focus back
    if (shouldFocusComment.current) {
      shouldFocusComment.current = false;
      commentInputRef.current?.focus({ preventScroll: true });
    }

    // Finalize drawing shape in Edit Mode
    if (drawingShape) {
      const { startX, startY } = drawingShape;
      const { currentX, currentY } = cornerAt(e); // where the press really ended
      const minX = Math.min(startX, currentX);
      const minY = Math.min(startY, currentY);
      const w = Math.abs(currentX - startX);
      const h = Math.abs(currentY - startY);
      const isClick = Math.max(w, h) * transform.scale < 4; // a plain click makes a 100 × 100 shape
      addElement({
        type: drawingShape.type,
        name: drawingShape.type === 'frame' ? 'Frame' : 'Rectangle',
        x: minX,
        y: minY,
        w: isClick ? 100 : Math.max(2, w),
        h: isClick ? 100 : Math.max(2, h)
      });
      setDrawingShape(null);
    }
    if (pen?.pulling) setPen((prev) => prev && { ...prev, pulling: false });

    if (draggingNode) {
      setDraggingNode(null);
    }
  };

  // Submit Comment Draft
  const handlePostComment = () => {
    if (!commentDraft || !commentDraft.text.trim()) {
      setCommentDraft(null);
      return;
    }

    const newCommentId = `comment-${Date.now()}`;
    const commentObj = {
      id: newCommentId,
      page: activePage,
      x: commentDraft.x,
      y: commentDraft.y,
      text: commentDraft.text.trim(),
      reply: null,
      timestamp: Date.now()
    };

    if (onAddComment) onAddComment(commentObj);
    setCommentDraft(null);

    // 1 second after posting, Naveen replies with next note in rotation (Easter Egg 1)
    setTimeout(() => {
      const nextNote = COMMENT_NOTES[commentRotationIndex % COMMENT_NOTES.length];
      setCommentRotationIndex((prev) => prev + 1);

      if (onAddComment) {
        onAddComment({
          ...commentObj,
          reply: nextNote
        });
      }

      if (onRecordEasterEgg) {
        onRecordEasterEgg(1); // Easter Egg 1: Naveen's reply
      }
    }, 1000);
  };

  /* ── Rulers in Screen Pixels matching zoom & pan ── */
  const renderHorizontalRuler = () => {
    if (!viewportSize.w) return null;
    const ticks = [];
    const minC = Math.floor((-transform.x) / transform.scale / 100) * 100 - 100;
    const maxC = Math.ceil((viewportSize.w - transform.x) / transform.scale / 100) * 100 + 100;

    for (let c = minC; c <= maxC; c += 50) {
      const screenX = Math.round(transform.x + c * transform.scale);
      if (screenX < 0 || screenX > viewportSize.w) continue;
      const isMajor = c % 100 === 0;

      ticks.push(
        <div
          key={`h-${c}`}
          className={`df-ruler-tick h ${isMajor ? 'major' : ''}`}
          style={{ left: `${screenX}px` }}
        >
          {isMajor && (
            <span
              className="df-ruler-num font-mono"
              style={{
                position: 'absolute',
                top: '2px',
                left: '3px',
                fontSize: '10px',
                lineHeight: 1,
                color: 'var(--df-text-secondary)',
                userSelect: 'none'
              }}
            >
              {c}
            </span>
          )}
        </div>
      );
    }
    return ticks;
  };

  const renderVerticalRuler = () => {
    if (!viewportSize.h) return null;
    const ticks = [];
    const minC = Math.floor((-transform.y) / transform.scale / 100) * 100 - 100;
    const maxC = Math.ceil((viewportSize.h - transform.y) / transform.scale / 100) * 100 + 100;

    for (let c = minC; c <= maxC; c += 50) {
      const screenY = Math.round(transform.y + c * transform.scale);
      if (screenY < 0 || screenY > viewportSize.h) continue;
      const isMajor = c % 100 === 0;

      ticks.push(
        <div
          key={`v-${c}`}
          className={`df-ruler-tick v ${isMajor ? 'major' : ''}`}
          style={{ top: `${screenY}px` }}
        >
          {isMajor && (
            <span
              className="df-ruler-num font-mono"
              style={{
                position: 'absolute',
                left: '2px',
                top: '2px',
                fontSize: '10px',
                lineHeight: 1,
                color: 'var(--df-text-secondary)',
                transform: 'rotate(-90deg)',
                transformOrigin: 'left top',
                userSelect: 'none',
                whiteSpace: 'nowrap'
              }}
            >
              {c}
            </span>
          )}
        </div>
      );
    }
    return ticks;
  };

  return (
    <main
      className={`df-canvas-area ${isOutlineMode ? 'df-outline-mode' : ''}`}
      style={{ background: canvasBg }}
      aria-label="Figma Infinite Canvas"
      onContextMenu={handleContextMenu}
    >
      {/* 20px Rulers with #F5F5F5 light background and 10px #6B6B6B numbers */}
      <div className="df-ruler-corner" aria-hidden="true" />
      <div className="df-ruler df-ruler-top" aria-hidden="true">
        <div className="df-ruler-track">
          {renderHorizontalRuler()}
        </div>
      </div>
      <div className="df-ruler df-ruler-left" aria-hidden="true">
        <div className="df-ruler-track">
          {renderVerticalRuler()}
        </div>
      </div>

      {/* Main Interactive Canvas Area */}
      <div
        ref={containerRef}
        className={`df-canvas-viewport ${isSpaceHeld() || activeTool === 'hand' ? 'panning' : ''}`}
        data-tool={activeTool}
        data-making={isMaking || undefined}
        style={{ background: canvasBg }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onDoubleClick={handleDoubleClick}
        tabIndex={0}
      >
        <div ref={dotsRef} className={`df-canvas-dots ${isDark(canvasBg) ? 'is-on-dark' : ''}`} aria-hidden="true">
          <i />
          <i />
        </div>
        <div
          ref={boardRef}
          className={`df-canvas-transform ${flight ? 'df-flying' : ''}`}
          style={{
            transform: cssTransform((flight && flightCamera.current) || transform),
            transformOrigin: '0 0'
          }}
        >
          <style>{layerCss(nodeStyles, shownFrames.map((f) => f.id), createdElements.map((it) => it.id), hiddenLayerIds, deletedNodeIds)}</style>
          {/* Vertical frames column */}
          <div
            className="df-frames-column"
            style={{
              width: frames[0]?.w || 1120,
              display: 'flex',
              flexDirection: 'column',
              gap: 80,
              paddingTop: 32,
              paddingBottom: 220
            }}
          >
            {shownFrames.map((frame) => {
              if (deletedNodeIds.includes(frame.id)) return null;

              const isFrameSelected = selectedId === frame.id;
              const isFrameEntered = enteredId === frame.id;
              const frameStyle = nodeStyles[frame.id] || {};
              const isNeighbour = frame.page !== activePage;
              const isTarget = flight && frame.page === (hasClicked ? flight.to : activePage);
              const place = isNeighbour
                ? {
                    position: 'absolute',
                    top: 32,
                    left: (PAGES.findIndex((p) => p.id === frame.page) - activeIndex) * PAGE_GAP
                  }
                : null;

              return (
                <div
                  key={frame.id}
                  className={isTarget ? 'df-flight-target' : undefined}
                  aria-hidden={isNeighbour || undefined}
                  style={{
                    ...place,
                    transform: frameStyle.x || frameStyle.y ? `translate(${frameStyle.x || 0}px, ${frameStyle.y || 0}px)` : undefined,
                    opacity: frameStyle.opacity !== undefined ? frameStyle.opacity : undefined
                  }}
                >
                  <CanvasFrame
                    frame={frame}
                    isSelected={isFrameSelected}
                    isEntered={isFrameEntered}
                    selectedChildId={selectedId}
                    selectedMeasure={selectedMeasure}
                    hoveredId={hoveredId}
                    onSelect={(id) => onSelectId && onSelectId(id)}
                    onEnter={(id) => onEnter && onEnter(id)}
                    onMeasure={(id, measure) => onMeasure && onMeasure(id, measure)}
                    isAltHeld={isAltHeld}
                    isShiftAActive={isShiftAActive}
                    hasSeenInteractionHint={hasSeenInteractionHint}
                    copiedEmail={copiedEmail}
                    onCopyEmail={onCopyEmail}
                    onNavigatePage={onNavigatePage}
                    onOpenCaseStudy={onOpenCaseStudy}
                    isEditMode={isEditMode}
                    lockedLayerIds={lockedLayerIds}
                  />
                </div>
              );
            })}

            {/* Custom Created Elements in Edit Mode */}
            {createdElements
              .filter((elem) => elem.page === activePage && !isStrip && !deletedNodeIds.includes(elem.id))
              .map((elem) => (
                <Drawn
                  key={elem.id}
                  elem={elem}
                  style={nodeStyles[elem.id]}
                  scale={transform.scale}
                  isSelected={selectedId === elem.id}
                  isTyping={typingId === elem.id}
                  onType={(id, text) => {
                    if (text.trim()) onUpdateElement?.(id, { text });
                    else onDeleteElement?.(id, true);
                  }}
                  onTypeEnd={() => setTypingId(null)}
                  onResizeStart={handleResizeStart}
                />
              ))}

            {pen && (
              <svg className="df-pen-draft" style={{ '--one': `${1 / transform.scale}px` }} aria-hidden="true">
                <path d={penPath(pen.tip ? [...pen.points, pen.tip] : pen.points)} />
                {pen.points.map((p, i) => (
                  <circle key={i} cx={p.x} cy={p.y} r={(i ? 3.5 : 5) / transform.scale} />
                ))}
              </svg>
            )}

            {/* Drawing Preview in Edit Mode */}
            {drawingShape && (
              <div
                style={{
                  position: 'absolute',
                  left: `${Math.min(drawingShape.startX, drawingShape.currentX)}px`,
                  top: `${Math.min(drawingShape.startY, drawingShape.currentY)}px`,
                  width: `${Math.abs(drawingShape.currentX - drawingShape.startX)}px`,
                  height: `${Math.abs(drawingShape.currentY - drawingShape.startY)}px`,
                  border: '1px dashed #0D99FF',
                  background: 'rgba(13, 153, 255, 0.1)',
                  pointerEvents: 'none'
                }}
              />
            )}

            {/* Dropped Comment Pins */}
            {comments.filter((it) => it.page === activePage && !isStrip).map((comment) => (
              <div
                key={comment.id}
                className="df-comment-bubble-pin"
                style={{
                  position: 'absolute',
                  left: `${comment.x}px`,
                  top: `${comment.y}px`,
                  zIndex: 300
                }}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="df-comment-pin-head">
                  <span className="df-comment-dot">●</span>
                  <span className="df-comment-author">Visitor</span>
                </div>
                <div className="df-comment-bubble-body">
                  {comment.text}
                </div>
                {comment.reply && (
                  <div className="df-thread-reply" style={{ marginTop: '6px', paddingTop: '6px', borderTop: '1px solid var(--df-panel-border)' }}>
                    <div className="df-reply-avatar">N</div>
                    <div style={{ flex: 1, fontSize: '11px' }}>
                      <strong>Naveen:</strong> {comment.reply}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {/* Comment Draft Popover */}
            {commentDraft && (
              <div
                className="df-comment-card-popover"
                style={{
                  position: 'absolute',
                  left: `${commentDraft.x}px`,
                  top: `${commentDraft.y}px`,
                  background: 'var(--df-panel-bg)',
                  border: '1px solid var(--df-panel-border)',
                  borderRadius: '8px',
                  boxShadow: '0 4px 18px rgba(0,0,0,0.15)',
                  padding: '10px',
                  width: '240px',
                  zIndex: 350
                }}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => e.stopPropagation()}
              >
                <textarea
                  ref={commentInputRef}
                  aria-label="Add a comment"
                  className="df-prop-input"
                  style={{ width: '100%', height: '56px', textAlign: 'left', marginBottom: '8px', resize: 'none' }}
                  placeholder="Add a comment... (Enter to post)"
                  value={commentDraft.text}
                  onChange={(e) => setCommentDraft((prev) => ({ ...prev, text: e.target.value }))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handlePostComment();
                    } else if (e.key === 'Escape') {
                      setCommentDraft(null);
                    }
                  }}
                />
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px' }}>
                  <button
                    type="button"
                    style={{ background: 'transparent', border: 'none', color: 'var(--df-text-secondary)', fontSize: '11px', cursor: 'pointer' }}
                    onClick={() => setCommentDraft(null)}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="df-banner-ask-btn"
                    style={{ height: '24px', padding: '0 10px', fontSize: '11px' }}
                    onClick={handlePostComment}
                  >
                    Post
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Context Menu (Easter Egg 7) */}
      {contextMenu.visible && (
        <div
          className="df-context-menu"
          style={{ top: `${contextMenu.y}px`, left: `${contextMenu.x}px` }}
          role="menu"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className="df-menu-item"
            role="menuitem"
            onClick={() => {
              setContextMenu((prev) => ({ ...prev, visible: false }));
              const el = contextMenu.targetId && document.getElementById(contextMenu.targetId);
              onCopyText?.(el ? el.innerText.trim() : window.location.href, el ? 'Text copied' : 'Link copied');
            }}
          >
            <span>Copy</span>
            <span className="font-mono" style={{ fontSize: '10px', color: 'var(--df-text-secondary)' }}>⌘C</span>
          </button>

          <button
            type="button"
            className="df-menu-item"
            role="menuitem"
            onClick={() => {
              setContextMenu((prev) => ({ ...prev, visible: false }));
              const el = document.getElementById(contextMenu.targetId || frames[0].id);
              const look = window.getComputedStyle(el);
              const names = ['width', 'height', 'padding', 'display', 'gap', 'color', 'background-color', 'border-radius', 'font-family', 'font-size', 'font-weight', 'line-height'];
              onCopyText?.(names.map((n) => `${n}: ${look.getPropertyValue(n)};`).join('\n'), 'CSS copied');
            }}
          >
            <span>Copy as CSS</span>
          </button>

          <button
            type="button"
            className="df-menu-item"
            role="menuitem"
            onClick={() => {
              setContextMenu((prev) => ({ ...prev, visible: false }));
              onInspect?.();
            }}
          >
            <span>Inspect</span>
            <span className="font-mono" style={{ fontSize: '10px', color: 'var(--df-text-secondary)' }}>⇧D</span>
          </button>

          {isEditMode && (
            <>
              <div className="df-menu-divider" />
              <button
                type="button"
                className="df-menu-item"
                role="menuitem"
                onClick={() => {
                  setContextMenu((prev) => ({ ...prev, visible: false }));
                  if (contextMenu.targetId) onDuplicateElement?.(contextMenu.targetId);
                }}
              >
                <span>Duplicate</span>
                <span className="font-mono" style={{ fontSize: '10px', color: 'var(--df-text-secondary)' }}>⌘D</span>
              </button>

              <button
                type="button"
                className="df-menu-item"
                role="menuitem"
                onClick={() => {
                  setContextMenu((prev) => ({ ...prev, visible: false }));
                  if (contextMenu.targetId) onDeleteElement?.(contextMenu.targetId);
                }}
              >
                <span>Delete</span>
                <span className="font-mono" style={{ fontSize: '10px', color: 'var(--df-text-secondary)' }}>Del</span>
              </button>
            </>
          )}

          <div className="df-menu-divider" />

          {/* Last item: "Hire this designer" -> opens Contact page and selects its first frame */}
          <button
            type="button"
            className="df-menu-item"
            role="menuitem"
            style={{ color: 'var(--df-blue-text)', fontWeight: 600 }}
            onClick={() => {
              setContextMenu((prev) => ({ ...prev, visible: false }));
              if (onNavigatePage) {
                onNavigatePage('contact');
                if (onSelectId) onSelectId('frame-contact');
              }
            }}
          >
            <span>Hire this designer</span>
            <span>→</span>
          </button>
        </div>
      )}
    </main>
  );
}
