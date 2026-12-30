import React, { useState, useEffect, useCallback, useRef } from 'react';
import WorldInvite from '../../components/WorldInvite';
import Assistant from '../../components/Assistant';
import './designfile.css';
import '../editorial/editorial.css';
import './styles/figmaShell.css';
import './styles/liveCursors.css';
import LiveCursors from './live/LiveCursors';
import { dealProjects, prefersStill } from './live/canvasFlight';
import { isSoundOn, play, setSoundOn } from './board/sound';

import LeftIconRail from './components/LeftIconRail';
import LeftSidebar, { FILE_NAME } from './components/LeftSidebar';
import RightInspector from './components/RightInspector';
import Toolbar from './components/Toolbar';
import Canvas from './components/Canvas';
import CanvasFrame from './components/CanvasFrame';
import MobileBottomSheet from './components/MobileBottomSheet';
import CommandPalette from './components/CommandPalette';
import FigmaMenu from './components/FigmaMenu';
import PresentShare from './components/PresentShare';
import { ChevronIcon, CloseIcon, DownloadIcon, FigmaMark, SidebarIcon } from './components/figmaIcons';

import useCanvasTransform from './hooks/useCanvasTransform';
import useSelection from './hooks/useSelection';
import { useTheme, THEMES } from '../../context/ThemeContext';
import { getCurrentPage, getActiveCaseStudySlug } from '../editorial/editorialRouter';
import {
  PAGE_FRAMES,
  recordEasterEgg,
  getDiscoveredEasterEggs
} from './designfileData';

const topOf = (selector) => document.querySelector(selector)?.getBoundingClientRect().top ?? Infinity;

export default function DesignFileTheme() {
  const { setTheme } = useTheme();

  // Mode: View-Only (default) or Edit Mode
  const [isEditMode, setIsEditMode] = useState(() => {
    try {
      return sessionStorage.getItem('fig_edit') === 'true';
    } catch {
      return false;
    }
  });

  const [activeTool, setActiveTool] = useState('select');
  const [activePage, setActivePage] = useState(() => {
    const p = getCurrentPage();
    return p === 'playground' ? 'home' : p;
  });
  const [activeLeftView, setActiveLeftView] = useState('file'); // 'file' | 'assets' | 'variables'
  const [isDevMode, setIsDevMode] = useState(false);
  const [isOutlineMode, setIsOutlineMode] = useState(false);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isBannerDismissed, setIsBannerDismissed] = useState(false);
  // Minimized UI: both panels hide and two small floating bars stay, as in Figma
  const [isMinimized, setIsMinimized] = useState(() => typeof window !== 'undefined' && window.innerWidth < 1360);
  const [showRulers, setShowRulers] = useState(false);
  const [isTopMenuOpen, setIsTopMenuOpen] = useState(false);
  const [isMobileSheetOpen, setIsMobileSheetOpen] = useState(false);

  // Redirect /playground.html to Home in Design File theme
  useEffect(() => {
    if (getCurrentPage() === 'playground') {
      setActivePage('home');
      try {
        window.history.replaceState(null, '', '/index.html?theme=designfile');
      } catch {}
    }
  }, []);

  // Easter Egg States
  const [isShiftAActive, setIsShiftAActive] = useState(false);
  const [isAltHeld, setIsAltHeld] = useState(false);
  const [isLogoScaled, setIsLogoScaled] = useState(false);

  // Toast notification state
  const [toastMessage, setToastMessage] = useState(null);
  const [toastWithLink, setToastWithLink] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  // Ask to edit multi-step animation state
  const [askToEditStatus, setAskToEditStatus] = useState('idle'); // 'idle' | 'sending' | 'sent'
  const [isReloadingOverlay, setIsReloadingOverlay] = useState(false);

  // Right panel tabs: 'comments' | 'properties' | 'design' | 'prototype' | 'inspect'
  const [rightTab, setRightTab] = useState(() => (isEditMode ? 'design' : 'comments'));
  const [commentFilter, setCommentFilter] = useState('');
  const [comments, setComments] = useState([]);

  // Sandbox in-memory overrides & undo/redo history (100 steps)
  const [nodeStyles, setNodeStyles] = useState({});
  const [createdElements, setCreatedElements] = useState([]);
  const [deletedNodeIds, setDeletedNodeIds] = useState([]);
  const [customLayerNames, setCustomLayerNames] = useState({});
  const [hiddenLayerIds, setHiddenLayerIds] = useState([]);
  const [lockedLayerIds, setLockedLayerIds] = useState([]);
  const [canvasBg, setCanvasBg] = useState('#F5F5F5');
  const [hasShownSandboxToast, setHasShownSandboxToast] = useState(false);

  const clipRef = useRef(null);
  const undoStackRef = useRef([]);
  const redoStackRef = useRef([]);

  // Responsive / Mobile (in sync with CSS @media (max-width: 1100px))
  const [windowWidth, setWindowWidth] = useState(() => window.innerWidth);
  const isMobile = windowWidth <= 1100;

  // Reduced motion preference
  const prefersReducedMotion = typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const transformHook = useCanvasTransform();
  const selectionHook = useSelection();
  const selectedId = selectionHook.selectedIds[0] || null;
  const [selectedMeasure, setSelectedMeasure] = useState(null);
  const [enteredId, setEnteredId] = useState(null);
  const [hoveredLayerId, setHoveredLayerId] = useState(null);

  // Window resize tracking
  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Update right inspector tab when switching modes
  useEffect(() => {
    if (isDevMode) {
      setRightTab('inspect');
    } else if (isEditMode) {
      setRightTab((prev) => (prev === 'properties' || prev === 'comments' || prev === 'inspect' ? 'design' : prev));
    } else {
      setRightTab((prev) => (prev === 'design' || prev === 'prototype' || prev === 'inspect' ? 'comments' : prev));
    }
  }, [isEditMode, isDevMode]);

  // Toast dispatcher
  const showToast = useCallback((msg, duration = 2500, withLink = false) => {
    setToastMessage(msg);
    setToastWithLink(withLink);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, duration);
  }, []);

  // Record an edit into in-memory undo stack (up to 100 steps)
  // Changes that belong together (one drag, typing in one field) share a step
  const lastStepRef = useRef({ step: null, at: 0 });
  const pushUndoState = useCallback((step = null) => {
    const last = lastStepRef.current;
    const now = Date.now();
    lastStepRef.current = { step, at: now };
    if (step && step === last.step && (step.startsWith('drag') || now - last.at < 900)) return;
    if (!hasShownSandboxToast) {
      showToast('Sandbox: edits live in this tab only.');
      setHasShownSandboxToast(true);
    }
    const snapshot = {
      nodeStyles,
      createdElements,
      deletedNodeIds,
      customLayerNames,
      canvasBg
    };
    undoStackRef.current = [...undoStackRef.current.slice(-99), snapshot];
    redoStackRef.current = [];
  }, [hasShownSandboxToast, showToast, nodeStyles, createdElements, deletedNodeIds, customLayerNames, canvasBg]);

  // Update element style live
  const handleUpdateStyle = useCallback((id, styles, step) => {
    pushUndoState(step || `${id}:${Object.keys(styles)}`);
    setNodeStyles((prev) => ({
      ...prev,
      [id]: {
        ...(prev[id] || {}),
        ...styles
      }
    }));
  }, [pushUndoState]);

  // Add created shape/frame/text
  const handleAddCreatedElement = useCallback((elem) => {
    pushUndoState();
    setCreatedElements((prev) => [...prev, elem]);
  }, [pushUndoState]);

  // New text of a text layer
  const handleUpdateElement = useCallback((id, patch) => {
    pushUndoState(`${id}:content`);
    setCreatedElements((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  }, [pushUndoState]);

  // Delete element. An empty text that was never typed leaves without a trace
  const handleDeleteElement = useCallback((id, silent = false) => {
    if (!id) return;
    if (silent !== true) pushUndoState();
    setDeletedNodeIds((prev) => [...prev, id]);
    selectionHook.deselect();
    setSelectedMeasure(null);
  }, [pushUndoState, selectionHook]);

  // Duplicate element
  const handleDuplicateElement = useCallback((id) => {
    if (!id) return;
    const existingCreated = createdElements.find((e) => e.id === id);
    if (existingCreated) {
      pushUndoState();
      const copyId = `drawn-copy-${Date.now()}`;
      const copyElem = {
        ...existingCreated,
        id: copyId,
        x: existingCreated.x + 20,
        y: existingCreated.y + 20
      };
      setNodeStyles((prev) => (prev[id] ? { ...prev, [copyId]: prev[id] } : prev));
      setSelectedMeasure({ w: copyElem.w, h: copyElem.h, x: copyElem.x, y: copyElem.y });
      setCreatedElements((prev) => [...prev, copyElem]);
      selectionHook.select(copyId);
    } else {
      showToast('Only layers you draw yourself can be duplicated');
    }
  }, [pushUndoState, createdElements, selectionHook, showToast]);

  // Rename layer
  const handleRenameLayer = useCallback((layerId, newName) => {
    pushUndoState();
    setCustomLayerNames((prev) => ({
      ...prev,
      [layerId]: newName
    }));
  }, [pushUndoState]);

  // Hide/Show layer
  const handleToggleHideLayer = useCallback((layerId) => {
    setHiddenLayerIds((prev) =>
      prev.includes(layerId) ? prev.filter((id) => id !== layerId) : [...prev, layerId]
    );
  }, []);

  // Lock/Unlock layer
  const handleToggleLockLayer = useCallback((layerId) => {
    setLockedLayerIds((prev) =>
      prev.includes(layerId) ? prev.filter((id) => id !== layerId) : [...prev, layerId]
    );
  }, []);

  const handleCopyText = useCallback((text, done) => {
    navigator.clipboard?.writeText(text).then(() => showToast(done), () => showToast('The browser did not allow copying'));
  }, [showToast]);

  const handleInspect = useCallback(() => {
    setIsDevMode(true);
    setIsMinimized(false);
    recordEasterEgg(10);
  }, []);

  // Back to a file that can only be viewed. The edits stay until the tab closes
  const handleStopEditing = useCallback(() => {
    setIsEditMode(false);
    setActiveTool('select');
    try {
      sessionStorage.removeItem('fig_edit');
    } catch {}
    showToast('Back to view only');
  }, [showToast]);

  // Restore Original: clears all edits and history
  const handleRestoreOriginal = useCallback(() => {
    setNodeStyles({});
    setCreatedElements([]);
    setDeletedNodeIds([]);
    setCustomLayerNames({});
    setHiddenLayerIds([]);
    setLockedLayerIds([]);
    setCanvasBg('#F5F5F5');
    undoStackRef.current = [];
    redoStackRef.current = [];
    showToast('Restored original portfolio file');
  }, [showToast]);

  // Switch to the default theme (Super Naveen)
  const handleSwitchToDefault = useCallback(() => {
    try {
      sessionStorage.setItem('naveen_portfolio_theme', THEMES.GAMING);
      localStorage.setItem('naveen_portfolio_theme', THEMES.GAMING);
    } catch {}
    setTheme(THEMES.GAMING);
  }, [setTheme]);

  // Share Action: copies live portfolio URL to clipboard with toast
  const handleShare = useCallback(() => {
    const url = 'https://eklavyadesigns.vercel.app';
    try {
      navigator.clipboard.writeText(url);
      showToast('Link copied. Anyone can view.');
    } catch {
      showToast(`Link: ${url}`);
    }
  }, [showToast]);

  // Copy email to clipboard with toast and "COPIED!" button state
  const handleCopyEmail = useCallback(() => {
    try { navigator.clipboard?.writeText('naveen85pandey@gmail.com'); } catch {}
    setCopiedEmail(true);
    showToast('Email copied to clipboard');
    setTimeout(() => setCopiedEmail(false), 2000);
  }, [showToast]);

  // Fit board to the real canvas viewport (panels already excluded)
  const handleFitCanvas = useCallback(() => {
    const vp = document.querySelector('.df-canvas-viewport');
    transformHook.fitToWidth(
      vp ? vp.clientWidth : window.innerWidth,
      vp ? vp.clientHeight : window.innerHeight
    );
  }, [transformHook]);

  // Blocked Action toast in View-Only mode
  const handleBlockedAction = useCallback(() => {
    if (!isEditMode) {
      showToast('You can only view and comment on this file. Ask to edit', 2500, true);
    }
  }, [isEditMode, showToast]);

  // Ask to Edit Flow (Part 3)
  const handleStartAskToEdit = useCallback(() => {
    if (isEditMode || isMobile) return;

    // 1. Button shows small spinner and "Sending request..." for 0.8s
    setAskToEditStatus('sending');

    setTimeout(() => {
      // 1b. "Request sent to Naveen" for 1s
      setAskToEditStatus('sent');

      setTimeout(() => {
        // 2. Toast with N avatar: "Naveen granted you edit access." for 1.5s
        showToast('Naveen granted you edit access.', 1500);

        setTimeout(() => {
          // 3. Full-screen overlay (white, centered logo with spinner, "Reloading file...") for 1s
          setIsReloadingOverlay(true);

          setTimeout(() => {
            // 4. Edit mode activated!
            setIsReloadingOverlay(false);
            setIsEditMode(true);
            setAskToEditStatus('idle');
            try {
              sessionStorage.setItem('fig_edit', 'true');
            } catch {}
          }, prefersReducedMotion ? 200 : 1000);
        }, 1500);
      }, 1000);
    }, 800);
  }, [isEditMode, isMobile, showToast, prefersReducedMotion]);

  // Comment adding & reply
  const handleAddComment = useCallback((newComment) => {
    setComments((prev) => {
      const idx = prev.findIndex((c) => c.id === newComment.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = newComment;
        return next;
      }
      return [newComment, ...prev];
    });
  }, []);

  // Alt key tracking (Easter Egg 3)
  useEffect(() => {
    if (isMobile) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Alt') {
        setIsAltHeld(true);
      }
    };
    const handleKeyUp = (e) => {
      if (e.key === 'Alt') {
        setIsAltHeld(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [isMobile]);

  // Keyboard Shortcuts (Undo, Redo, Save, Tools, Shift+A, Shift+D, Cmd+Shift+Y, Cmd+0, Cmd+\, Cmd+K)
  useEffect(() => {
    if (isMobile) return;

    const handleKeyDown = (e) => {
      const isInput =
        e.target.tagName === 'INPUT' ||
        e.target.tagName === 'TEXTAREA' ||
        e.target.isContentEditable ||
        e.target.closest?.('.editorial-typing-input, .editorial-specimen-input');

      if (isInput) return;

      // Easter Egg 5: Cmd/Ctrl+S -> "Nothing to save. This is a sandbox."
      if ((e.metaKey || e.ctrlKey) && (e.key === 's' || e.key === 'S')) {
        e.preventDefault();
        showToast('Nothing to save. This is a sandbox.');
        recordEasterEgg(5);
        return;
      }

      // Undo: Cmd/Ctrl+Z (or Redo: Cmd/Ctrl+Shift+Z)
      if ((e.metaKey || e.ctrlKey) && (e.key === 'z' || e.key === 'Z')) {
        e.preventDefault();
        if (e.shiftKey) {
          // Redo
          if (redoStackRef.current.length > 0) {
            const next = redoStackRef.current.pop();
            undoStackRef.current.push({
              nodeStyles,
              createdElements,
              deletedNodeIds,
              customLayerNames,
              canvasBg
            });
            setNodeStyles(next.nodeStyles || {});
            setCreatedElements(next.createdElements || []);
            setDeletedNodeIds(next.deletedNodeIds || []);
            setCustomLayerNames(next.customLayerNames || {});
            if (next.canvasBg) setCanvasBg(next.canvasBg);
          }
          return;
        }

        // Undo
        if (undoStackRef.current.length > 0) {
          const prev = undoStackRef.current.pop();
          redoStackRef.current.push({
            nodeStyles,
            createdElements,
            deletedNodeIds,
            customLayerNames,
            canvasBg
          });
          setNodeStyles(prev.nodeStyles || {});
          setCreatedElements(prev.createdElements || []);
          setDeletedNodeIds(prev.deletedNodeIds || []);
          setCustomLayerNames(prev.customLayerNames || {});
          if (prev.canvasBg) setCanvasBg(prev.canvasBg);
        } else if (isEditMode) {
          showToast('Nothing left to undo');
        } else {
          // Easter Egg 4: When undo history is empty, one more Cmd+Z switches back to default theme
          showToast('Undo: back to default', 1500);
          recordEasterEgg(4);
          setTimeout(() => {
            handleSwitchToDefault();
          }, 1500);
        }
        return;
      }

      // Easter Egg 8: Cmd/Ctrl+Shift+Y -> Outline view
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && (e.key === 'Y' || e.key === 'y')) {
        e.preventDefault();
        setIsOutlineMode((prev) => {
          const next = !prev;
          showToast(next ? 'Outline view on' : 'Outline view off');
          recordEasterEgg(8);
          return next;
        });
        return;
      }

      // Dev Mode Toggle: Shift+D (Easter Egg 10)
      if (e.shiftKey && (e.key === 'D' || e.key === 'd')) {
        e.preventDefault();
        setIsDevMode((prev) => {
          const next = !prev;
          if (next) recordEasterEgg(10);
          return next;
        });
        return;
      }

      // Easter Egg 2: Shift+A (reflow or auto-layout)
      if (e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        if (!selectedId) {
          setIsShiftAActive(true);
          recordEasterEgg(2);
          setTimeout(() => setIsShiftAActive(false), 1500);
        } else if (isEditMode) {
          // Real auto layout applied on selection
          handleUpdateStyle(selectedId, {
            display: 'flex',
            flexDirection: 'row',
            gap: 16
          });
          showToast('Auto layout applied (row, 16px gap)');
        }
        return;
      }

      // Cmd+0: Fit canvas
      if ((e.metaKey || e.ctrlKey) && e.key === '0') {
        e.preventDefault();
        handleFitCanvas();
        showToast('Canvas fitted to screen');
        return;
      }

      // Cmd+\: Toggle panels
      if ((e.metaKey || e.ctrlKey) && (e.key === '\\' || e.code === 'Backslash')) {
        e.preventDefault();
        // Canvas refits by itself when its size changes
        setIsMinimized((prev) => !prev);
        return;
      }

      // Shift+R: Rulers
      if (e.shiftKey && !e.metaKey && !e.ctrlKey && (e.key === 'R' || e.key === 'r')) {
        e.preventDefault();
        setShowRulers((prev) => !prev);
        return;
      }

      // Cmd+K: Command Palette
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen((prev) => !prev);
        return;
      }

      // Cmd/Ctrl+D: Duplicate in edit mode
      if ((e.metaKey || e.ctrlKey) && (e.key === 'd' || e.key === 'D') && !e.shiftKey) {
        if (isEditMode && selectedId) {
          e.preventDefault();
          handleDuplicateElement(selectedId);
          return;
        }
      }

      // Cmd/Ctrl+C and V: copy a drawn layer
      if ((e.metaKey || e.ctrlKey) && isEditMode && e.key === 'c' && selectedId) {
        clipRef.current = selectedId;
        return;
      }
      if ((e.metaKey || e.ctrlKey) && isEditMode && e.key === 'v' && clipRef.current) {
        handleDuplicateElement(clipRef.current);
        return;
      }

      // Delete / Backspace: Remove in edit mode
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (isEditMode && selectedId) {
          e.preventDefault();
          handleDeleteElement(selectedId);
          return;
        }
      }

      // Arrow keys: Nudge in edit mode
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        if (isEditMode && selectedId) {
          e.preventDefault();
          const step = e.shiftKey ? 10 : 1;
          const curStyle = nodeStyles[selectedId] || {};
          let curX = curStyle.x || 0;
          let curY = curStyle.y || 0;
          if (e.key === 'ArrowUp') curY -= step;
          if (e.key === 'ArrowDown') curY += step;
          if (e.key === 'ArrowLeft') curX -= step;
          if (e.key === 'ArrowRight') curX += step;
          handleUpdateStyle(selectedId, { x: curX, y: curY });
          return;
        }
      }

      // Escape key: exit entered state or deselect
      if (e.key === 'Escape') {
        if (isCommandPaletteOpen) setIsCommandPaletteOpen(false);
        else if (activeTool !== 'select') setActiveTool('select');
        else if (enteredId) setEnteredId(null);
        else {
          selectionHook.deselect();
          setSelectedMeasure(null);
        }
        return;
      }

      // Single-key tool switches
      if (e.metaKey || e.ctrlKey || e.altKey) return; // Cmd+R or Cmd+C is not a tool
      const k = e.key.toLowerCase();
      if (k === 'v') setActiveTool('select');
      else if (k === 'h') setActiveTool('hand');
      else if (k === 'c') setActiveTool('comment');
      else if (k === 'f') {
        if (!isEditMode) handleBlockedAction();
        else setActiveTool('frame');
      } else if (k === 'r') {
        if (!isEditMode) handleBlockedAction();
        else setActiveTool('shape');
      } else if (k === 't') {
        if (!isEditMode) handleBlockedAction();
        else setActiveTool('text');
      } else if (k === 'p') {
        if (!isEditMode) handleBlockedAction();
        else setActiveTool('pen');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isMobile,
    activeTool,
    isEditMode,
    isCommandPaletteOpen,
    enteredId,
    selectedId,
    nodeStyles,
    createdElements,
    deletedNodeIds,
    customLayerNames,
    canvasBg,
    showToast,
    handleSwitchToDefault,
    handleUpdateStyle,
    handleDeleteElement,
    handleDuplicateElement,
    handleBlockedAction,
    handleFitCanvas,
    transformHook,
    selectionHook
  ]);

  // Page navigation (uses pushState & preserves ?theme= query param)
  const commitPage = useCallback((safePage) => {
    setActivePage(safePage);
    try {
      const basePath = safePage === 'home' ? '/index.html' : `/${safePage}.html`;
      const params = new URLSearchParams(window.location.search);
      if (!params.get('theme')) params.set('theme', 'designfile');
      const nextUrl = `${basePath}?${params.toString()}`;
      window.history.pushState({ page: safePage }, '', nextUrl);
      window.dispatchEvent(new Event('editorial_navigate'));
    } catch {}
    selectionHook.deselect();
    setSelectedMeasure(null);
    setEnteredId(null);
  }, [selectionHook]);

  const commitCaseStudy = useCallback((slug) => {
    setActivePage('work');
    try {
      window.history.pushState(null, '', slug ? `/work/${slug}` : '/work.html');
      window.dispatchEvent(new Event('editorial_navigate'));
    } catch {}
    selectionHook.deselect();
    setSelectedMeasure(null);
    setEnteredId(null);
  }, [selectionHook]);

  /* Case study in view, kept in step with the address bar */
  const [caseSlug, setCaseSlug] = useState(getActiveCaseStudySlug);
  useEffect(() => {
    const sync = () => setCaseSlug(getActiveCaseStudySlug());
    window.addEventListener('popstate', sync);
    window.addEventListener('editorial_navigate', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('editorial_navigate', sync);
    };
  }, []);

  /* ── Moving between pages: a flight over the canvas, or a short fade on touch layouts ── */
  const [flight, setFlight] = useState(null); // { kind: 'page' | 'case', to, slug, byHand, short, who }
  const [hasClicked, setHasClicked] = useState(false); // the new page has been clicked in the side panel
  const flightCount = useRef(0);

  const travel = useCallback((plan, commit) => {
    if (flight) return;
    if (prefersStill()) {
      commit();
      return;
    }
    if (!isMobile) {
      flightCount.current += 1;
      setIsTopMenuOpen(false);
      setHasClicked(Boolean(plan.byHand));
      setActiveLeftView('file');
      setFlight({ ...plan, short: flightCount.current > 3, who: ['Intern', 'Client', 'Developer'][flightCount.current % 3] });
      return;
    }
    const board = document.querySelector('.df-mobile-viewport');
    const arrive = () => {
      commit();
      requestAnimationFrame(() => {
        if (!board) return;
        board.scrollTop = 0;
        board.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' });
        if (plan.to === 'work' && !plan.slug) dealProjects(board);
      });
    };
    if (!board?.animate) {
      arrive();
      return;
    }
    board.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 130, easing: 'ease-in' }).finished.then(arrive, arrive);
  }, [flight, isMobile]);

  const handlePageChange = useCallback((pageId, byHand = false) => {
    const safePage = PAGE_FRAMES[pageId] ? pageId : 'home';
    if (safePage === activePage) {
      if (safePage === 'work' && getActiveCaseStudySlug()) {
        travel({ kind: 'case', to: 'work', slug: null }, () => commitCaseStudy(null));
      }
      return;
    }
    travel({ kind: 'page', to: safePage, byHand: byHand === true }, () => commitPage(safePage));
  }, [activePage, travel, commitPage, commitCaseStudy]);

  // A page picked in the side panel puts the panel away again, except while editing
  const handlePanelPage = useCallback((pageId) => {
    if (flight) return;
    if (!isEditMode) setIsMinimized(true);
    handlePageChange(pageId, true);
  }, [flight, isEditMode, handlePageChange]);

  const handleOpenCaseStudy = useCallback((slug) => {
    travel({ kind: 'case', to: 'work', slug }, () => commitCaseStudy(slug));
  }, [travel, commitCaseStudy]);

  const handlePanelCase = useCallback((slug) => {
    if (flight) return;
    if (!isEditMode) setIsMinimized(true);
    travel({ kind: 'case', to: 'work', slug, byHand: true }, () => commitCaseStudy(slug));
  }, [flight, isEditMode, travel, commitCaseStudy]);

  const handleFlightSwap = useCallback((f) => commitCaseStudy(f.slug), [commitCaseStudy]);
  const handleFlightEnd = useCallback((f, fit) => {
    if (f.kind === 'page') commitPage(f.to);
    transformHook.setTransform(fit);
    setFlight(null);
  }, [commitPage, transformHook]);

  /* ── Live cursors ── */
  const [showCursors, setShowCursors] = useState(() => {
    try {
      return localStorage.getItem('fig_live_cursors') !== 'off';
    } catch {
      return true;
    }
  });
  const toggleCursors = useCallback(() => {
    setShowCursors((on) => {
      try {
        localStorage.setItem('fig_live_cursors', on ? 'off' : 'on');
      } catch {}
      return !on;
    });
  }, []);
  const [hasSound, setHasSound] = useState(isSoundOn);
  const [chaosKey, setChaosKey] = useState(0);
  const handleUnsupervised = useCallback(() => {
    handleFitCanvas();
    document.querySelector('.df-mobile-viewport')?.scrollTo({ top: 0 });
    // The menu or palette that started this has to close first
    setTimeout(() => setChaosKey((k) => k + 1), 80);
  }, [handleFitCanvas]);

  // Handle browser Back / Forward
  useEffect(() => {
    const handlePop = () => {
      const p = getCurrentPage();
      setFlight(null);
      setActivePage(p === 'playground' ? 'home' : p);
      selectionHook.deselect();
      setSelectedMeasure(null);
      setEnteredId(null);
    };
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, [selectionHook]);

  // Layer selection from sidebar
  const handleSelectLayer = useCallback((layerId) => {
    selectionHook.select(layerId);
    const drawn = createdElements.find((it) => it.id === layerId);
    setTimeout(() => {
      const el = document.getElementById(layerId);
      if (el) {
        setSelectedMeasure({
          w: Math.round(el.offsetWidth),
          h: Math.round(el.offsetHeight),
          x: drawn ? drawn.x : Math.round(el.offsetLeft),
          y: drawn ? drawn.y : Math.round(el.offsetTop)
        });
      }
    }, 20);
  }, [selectionHook, createdElements]);

  // Scale Logo (Easter Egg 6)
  const handleScaleLogo = useCallback(() => {
    setIsLogoScaled(true);
    setTimeout(() => setIsLogoScaled(false), 2000);
  }, []);

  const currentFrames = PAGE_FRAMES[activePage] || PAGE_FRAMES.home;

  // Every other theme is in the main menu, the Present menu and the page footer
  const otherThemes = [
    { label: 'Futuristic', action: () => setTheme(THEMES.EDITORIAL) },
    { label: 'Windows 98', action: () => setTheme(THEMES.WINDOWS98) },
    { label: 'Super Naveen', action: () => setTheme(THEMES.GAMING) },
    { label: '3D Scroll', action: () => setTheme(THEMES.SCROLL3D) }
  ];
  const presentMenu = otherThemes.map((t) => ({ ...t, label: `Present as ${t.label}` }));
  const themeMenu = {
    label: 'Themes',
    items: [{ label: 'Design File', checked: true }, ...otherThemes.map((t) => ({ ...t, checked: false }))]
  };
  const openActions = () => setIsCommandPaletteOpen(true);
  const shownPage = flight && hasClicked ? flight.to : activePage; // the panels follow the click
  const cursorItem = { label: showCursors ? 'Hide multiplayer cursors' : 'Show multiplayer cursors', action: toggleCursors };
  const soundItem = {
    label: hasSound ? 'Mute sound effects' : 'Turn on sound effects',
    action: () => {
      setSoundOn(!hasSound);
      setHasSound(!hasSound);
      play('tick');
    }
  };
  const canRunWild = !isEditMode && !isDevMode && !prefersReducedMotion;
  const unsupervisedItem = { label: 'Leave the client unsupervised', action: handleUnsupervised };
  const downloadCv = { label: 'Download CV', href: '/assets/Naveen_Pandey_CV.pdf' };
  const mainMenu = [
    { label: 'Actions...', shortcut: '⌘K', action: openActions },
    { divider: true },
    { label: 'File', items: [{ label: 'Restore original', action: handleRestoreOriginal }, ...(isEditMode ? [{ label: 'Stop editing', action: handleStopEditing }] : []), downloadCv] },
    {
      label: 'View',
      items: [
        { label: 'Zoom to fit', shortcut: '⌘0', action: handleFitCanvas },
        { label: 'Zoom to 100%', action: transformHook.zoomTo100 },
        { label: showRulers ? 'Hide rulers' : 'Show rulers', shortcut: '⇧R', action: () => setShowRulers((v) => !v) },
        { label: isMinimized ? 'Expand UI' : 'Minimize UI', shortcut: '⌘\\', action: () => setIsMinimized((v) => !v) },
        cursorItem,
        soundItem
      ]
    },
    ...(canRunWild ? [unsupervisedItem] : []),
    { divider: true },
    themeMenu,
    { label: 'Contact Naveen', action: () => handlePageChange('contact') }
  ];
  const mobileMenu = [
    ...Object.keys(PAGE_FRAMES).map((id) => ({
      label: id[0].toUpperCase() + id.slice(1),
      checked: activePage === id,
      action: () => handlePageChange(id)
    })),
    { divider: true },
    cursorItem,
    soundItem,
    ...(canRunWild ? [unsupervisedItem] : []),
    themeMenu
  ];

  return (
    <div className={`df-root ${isMinimized ? 'df-minimized' : ''} ${showRulers ? '' : 'df-no-rulers'}`}>
      {/* 1. Desktop Mode (>= 1101px): Left Rail, Left Panel, Canvas, Right Inspector, Floating Toolbar */}
      {!isMobile ? (
        <>
          {/* Left Icon Rail (64px, White) */}
          <LeftIconRail
            activeView={activeLeftView}
            onViewChange={(v) => {
              setActiveLeftView(v);
            }}
            isLogoScaled={isLogoScaled}
            mainMenu={mainMenu}
          />

          {/* Left Panel (240px, White) */}
          <LeftSidebar
            activePage={shownPage}
            activeCaseSlug={shownPage === 'work' && !flight ? caseSlug : flight?.slug || null}
            onOpenCaseStudy={handlePanelCase}
            onPageChange={handlePanelPage}
            selectedId={selectedId}
            onSelectLayer={handleSelectLayer}
            onHoverLayer={setHoveredLayerId}
            isEditMode={isEditMode}
            activeView={activeLeftView}
            onViewChange={setActiveLeftView}
            onRestoreOriginal={handleRestoreOriginal}
            drawnElements={createdElements.filter((it) => it.page === shownPage && !deletedNodeIds.includes(it.id))}
            hiddenLayerIds={hiddenLayerIds}
            onToggleHideLayer={handleToggleHideLayer}
            lockedLayerIds={lockedLayerIds}
            onToggleLockLayer={handleToggleLockLayer}
            customLayerNames={customLayerNames}
            onRenameLayer={handleRenameLayer}
            onRecordEasterEgg={recordEasterEgg}
            onToggleCollapse={() => setIsMinimized(true)}
          />

          {/* Canvas Area: Dark #2C2C2C, Rulers, Frames & Created Elements */}
          <Canvas
            activePage={activePage}
            activeTool={activeTool}
            transformHook={transformHook}
            selectedId={selectedId}
            selectedMeasure={selectedMeasure}
            enteredId={enteredId}
            hoveredId={hoveredLayerId}
            onSelectId={(id) => selectionHook.select(id)}
            onEnter={(id) => setEnteredId(id)}
            onDeselect={() => {
              selectionHook.deselect();
              setSelectedMeasure(null);
              setEnteredId(null);
            }}
            onMeasure={(id, m) => setSelectedMeasure(m)}
            isAltHeld={isAltHeld}
            isShiftAActive={isShiftAActive}
            isEditMode={isEditMode}
            isDevMode={isDevMode}
            isOutlineMode={isOutlineMode}
            canvasBg={canvasBg}
            onBlockedAction={handleBlockedAction}
            onAskToEdit={handleStartAskToEdit}
            copiedEmail={copiedEmail}
            onCopyEmail={handleCopyEmail}
            onNavigatePage={handlePageChange}
            onOpenCaseStudy={handleOpenCaseStudy}
            flight={flight}
            hasClicked={hasClicked}
            onFlightClick={() => setHasClicked(true)}
            onFlightSwap={handleFlightSwap}
            onFlightEnd={handleFlightEnd}
            comments={comments}
            onAddComment={handleAddComment}
            onRecordEasterEgg={recordEasterEgg}
            nodeStyles={nodeStyles}
            onUpdateStyle={handleUpdateStyle}
            createdElements={createdElements}
            onAddCreatedElement={handleAddCreatedElement}
            onDeleteElement={handleDeleteElement}
            onDuplicateElement={handleDuplicateElement}
            deletedNodeIds={deletedNodeIds}
            onUpdateElement={handleUpdateElement}
            onToolChange={setActiveTool}
            onInspect={handleInspect}
            onCopyText={handleCopyText}
            hiddenLayerIds={hiddenLayerIds}
            lockedLayerIds={lockedLayerIds}
          />

          {/* Minimized UI: file bar on the left, Present and Share on the right */}
          {isMinimized && (
            <>
              <div className="df-mini-bar left">
                <button
                  type="button"
                  className="df-mini-title"
                  onClick={() => setIsTopMenuOpen((v) => !v)}
                  aria-label="Main menu"
                  aria-haspopup="menu"
                  aria-expanded={isTopMenuOpen}
                >
                  <FigmaMark />
                  <span>{FILE_NAME}</span>
                  <ChevronIcon />
                </button>
                <button
                  type="button"
                  className="df-icon-btn"
                  onClick={() => setIsMinimized(false)}
                  title="Expand UI (⌘\\)"
                  aria-label="Expand UI"
                >
                  <SidebarIcon />
                </button>
                {isTopMenuOpen && (
                  <FigmaMenu items={mainMenu} onClose={() => setIsTopMenuOpen(false)} label="Main menu" />
                )}
              </div>
              <div className="df-mini-bar right">
                <div className="df-avatar-n" aria-label="Naveen, owner">N</div>
                <PresentShare presentMenu={presentMenu} onShareFile={handleShare} />
              </div>
            </>
          )}

          {/* Right Inspector Panel (260px, White) */}
          <RightInspector
            selectedId={selectedId}
            selectedMeasure={selectedMeasure}
            activePage={activePage}
            isEditMode={isEditMode}
            isDevMode={isDevMode}
            zoom={transformHook.transform.scale}
            onZoomChange={transformHook.zoomTo}
            onFitCanvas={handleFitCanvas}
            presentMenu={presentMenu}
            onShareFile={handleShare}
            activeTab={rightTab}
            onTabChange={setRightTab}
            comments={comments}
            commentFilter={commentFilter}
            onCommentFilterChange={setCommentFilter}
            canvasBg={canvasBg}
            onCanvasBgChange={setCanvasBg}
            nodeStyles={nodeStyles}
            onUpdateStyle={handleUpdateStyle}
            onShowToast={showToast}
            drawn={createdElements.find((it) => it.id === selectedId)}
            layerName={customLayerNames[selectedId]}
          />

          {/* Floating Bottom Toolbar & Banner (UI3) */}
          <Toolbar
            activeTool={activeTool}
            onToolChange={setActiveTool}
            isEditMode={isEditMode}
            isDevMode={isDevMode}
            onToggleDevMode={() => {
              setIsDevMode((prev) => {
                const next = !prev;
                if (next) recordEasterEgg(10);
                return next;
              });
            }}
            onOpenActions={openActions}
            onAskToEdit={handleStartAskToEdit}
            askToEditStatus={askToEditStatus}
          />
        </>
      ) : (
        /* 2. Mobile Mode (<= 1100px, tested at 375px) */
        <>
          {/* Mobile Top Bar (48px) */}
          <header className="df-mobile-top-bar" role="banner">
            <div className="df-mobile-title-wrap">
              <button
                type="button"
                className="df-mini-title"
                onClick={() => setIsTopMenuOpen((v) => !v)}
                aria-label="Main menu"
                aria-haspopup="menu"
                aria-expanded={isTopMenuOpen}
              >
                <FigmaMark />
                <span>{FILE_NAME}</span>
                <ChevronIcon />
              </button>
              {isTopMenuOpen && (
                <FigmaMenu inline items={mobileMenu} onClose={() => setIsTopMenuOpen(false)} label="Main menu" />
              )}
            </div>

            <div className="df-mobile-actions">
              <a
                href="/assets/Naveen_Pandey_CV.pdf"
                download="Naveen_Pandey_CV.pdf"
                className="df-icon-btn"
                aria-label="Download CV"
                target="_blank"
                rel="noopener noreferrer"
              >
                <DownloadIcon />
              </a>
              <PresentShare presentMenu={presentMenu} touch />
            </div>
          </header>

          {/* In the page flow, so it never covers the header of the board */}
          {!isBannerDismissed && (
            <div className="df-mobile-notice" role="status">
              <span>Editing is available on desktop.</span>
              <button type="button" className="df-icon-btn" onClick={() => setIsBannerDismissed(true)} aria-label="Dismiss">
                <CloseIcon />
              </button>
            </div>
          )}

          {/* Single Column Mobile Flow (compact bottom padding when sheet closed) */}
          <main className="df-mobile-viewport" style={{ paddingBottom: isMobileSheetOpen ? 'calc(50vh + 48px)' : '72px' }}>
            <div className="editorial-theme df-mobile-flow">
              {currentFrames.map((frame) => (
                <CanvasFrame
                  key={frame.id}
                  frame={frame}
                  isSelected={selectedId === frame.id}
                  isEntered={false}
                  selectedChildId={selectedId}
                  selectedMeasure={selectedMeasure}
                  onSelect={(id) => {
                    selectionHook.select(id);
                    setTimeout(() => {
                      const el = document.getElementById(id);
                      if (el) {
                        setSelectedMeasure({
                          w: Math.round(el.offsetWidth),
                          h: Math.round(el.offsetHeight),
                          x: Math.round(el.offsetLeft),
                          y: Math.round(el.offsetTop)
                        });
                      }
                    }, 20);
                  }}
                  onEnter={() => {}}
                  onMeasure={(id, m) => setSelectedMeasure(m)}
                  isMobileLayout={true}
                  isEditMode={false}
                  copiedEmail={copiedEmail}
                  onCopyEmail={handleCopyEmail}
                  onNavigatePage={handlePageChange}
                  onOpenCaseStudy={handleOpenCaseStudy}
                />
              ))}
            </div>
          </main>

          {/* Mobile Bottom Sheet (48px collapsed, 50vh expanded) */}
          <MobileBottomSheet
            activePage={activePage}
            onPageChange={handlePageChange}
            selectedId={selectedId}
            selectedMeasure={selectedMeasure}
            onSelectLayer={handleSelectLayer}
            isOpen={isMobileSheetOpen}
            onToggleOpen={() => setIsMobileSheetOpen((prev) => !prev)}
            comments={comments}
          />
        </>
      )}

      {/* Teammates who drop in on every page */}
      {!prefersReducedMotion && (
        <LiveCursors
          page={activePage === 'work' && caseSlug ? 'case' : activePage}
          paused={!showCursors || Boolean(flight) || isEditMode || isDevMode || isOutlineMode || activeTool !== 'select' || isCommandPaletteOpen || isReloadingOverlay || isMobileSheetOpen}
          chaosKey={chaosKey}
          onUndone={() => showToast('Restored. The invoice is on its way.')}
        />
      )}

      {/* An invite to the other themes, as a comment from Naveen */}
      <WorldInvite
        theme={THEMES.DESIGNFILE}
        title={<><img src="/assets/board/naveen-portrait.jpg" alt="" /><span>Naveen <small>just now</small></span></>}
        isBusy={() => Boolean((activePage === 'work' && caseSlug) || flight || isEditMode || isCommandPaletteOpen || isReloadingOverlay || isMobileSheetOpen || isTopMenuOpen || topOf('.bd-other') < window.innerHeight)} // that row shows the same four themes
        isAtEnd={() => topOf('.bd') < 0 && topOf('.bd-other') < window.innerHeight * 1.8} // a short page starts near its end
      >
        <p>I made this portfolio four other ways too. Want to see one?</p>
      </WorldInvite>

      {/* Ready questions, answered by Naveen in a comment */}
      <Assistant
        theme={THEMES.DESIGNFILE}
        voice={0}
        title={<><img src="/assets/board/naveen-portrait.jpg" alt="" /><span>Naveen</span></>}
        launcher={<><img src="/assets/board/naveen-portrait.jpg" alt="" draggable="false" /><span>Ask me</span></>}
        launcherLabel="Ask Naveen a question"
        isHidden={Boolean(flight || isEditMode || isCommandPaletteOpen || isReloadingOverlay || isMobileSheetOpen || isTopMenuOpen)}
        onGo={(place, slug) => (place === 'case' ? handleOpenCaseStudy(slug) : handlePageChange(place))}
      />

      {/* 3. Command Palette (⌘K) */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onNavigateTo={handlePageChange}
        onResetZoom={transformHook.zoomTo100}
        onFitCanvas={() => {
          handleFitCanvas();
          showToast('Canvas fitted to screen');
        }}
        onShowToast={showToast}
        onScaleLogo={handleScaleLogo}
        onOpenCaseStudy={handleOpenCaseStudy}
        onUnsupervised={canRunWild ? handleUnsupervised : null}
      />

      {/* 4. Full-Screen Simulated Reload Overlay (Ask to Edit Step 3) */}
      {isReloadingOverlay && (
        <div className="df-reload-overlay" role="status" aria-live="assertive">
          <div className="df-rail-logo" style={{ width: '48px', height: '48px' }}>
            <svg viewBox="0 0 38 57" width="36" height="54" fill="none">
              <path d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" fill="#1ABCFE" />
              <path d="M0 47.5a9.5 9.5 0 0 1 9.5-9.5H19v9.5a9.5 9.5 0 1 1-19 0z" fill="#0ACF83" />
              <path d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z" fill="#FF7262" />
              <path d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z" fill="#F24E1E" />
              <path d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z" fill="#A259FF" />
            </svg>
          </div>
          {!prefersReducedMotion && <div className="df-reload-spinner" />}
          <div className="df-reload-text">Reloading file...</div>
        </div>
      )}

      {/* 5. Dark Toasts (#1E1E1E, white text, 8px radius) */}
      <div
        className={`df-toast ${toastMessage ? 'visible' : ''}`}
        role="status"
        aria-live="polite"
      >
        {toastMessage && toastWithLink ? (
          <span>
            You can only view and comment on this file.{' '}
            <a
              className="df-toast-link"
              onClick={(e) => {
                e.preventDefault();
                handleStartAskToEdit();
              }}
            >
              Ask to edit
            </a>
          </span>
        ) : (
          <span>{toastMessage}</span>
        )}
      </div>
    </div>
  );
}
