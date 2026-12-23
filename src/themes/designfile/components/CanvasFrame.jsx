import React, { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { getActiveCaseStudySlug } from '../../editorial/editorialRouter';
import { CasePage, hasCase } from '../board/CasePage';
import { AboutPage, ContactPage, ExperiencePage, HomePage, WorkPage } from '../board/pages';

/* ── 8 Decorative Handles (Figma exact) ── */
function SelectionHandles({ width, height }) {
  return (
    <div className="df-handles-layer" aria-hidden="true">
      <div className="df-handle tl" />
      <div className="df-handle tc" />
      <div className="df-handle tr" />
      <div className="df-handle ml" />
      <div className="df-handle mr" />
      <div className="df-handle bl" />
      <div className="df-handle bc" />
      <div className="df-handle br" />
      {width && height && (
        <div className="df-dim-pill font-mono">
          {width} × {height}
        </div>
      )}
    </div>
  );
}

export default function CanvasFrame({
  frame,
  isSelected,
  isEntered,
  selectedChildId,
  selectedMeasure,
  hoveredId,
  onSelect,
  onEnter,
  onMeasure,
  isAltHeld,
  isShiftAActive,
  hasSeenInteractionHint,
  copiedEmail,
  onCopyEmail,
  onOpenCaseStudy,
  onNavigatePage,
  isMobileLayout = false,
  isEditMode = false,
  lockedLayerIds = []
}) {
  const frameRef = useRef(null);
  const [frameDimensions, setFrameDimensions] = useState({ w: 1024, h: 480 });
  const [workFilter, setWorkFilter] = useState('ALL');
  const [contactCopied, setContactCopied] = useState(false);
  const [activeCaseStudySlug, setActiveCaseStudySlug] = useState(() => getActiveCaseStudySlug());

  useEffect(() => {
    const handleNav = () => {
      setActiveCaseStudySlug(getActiveCaseStudySlug());
    };
    window.addEventListener('popstate', handleNav);
    window.addEventListener('editorial_navigate', handleNav);
    return () => {
      window.removeEventListener('popstate', handleNav);
      window.removeEventListener('editorial_navigate', handleNav);
    };
  }, []);

  const handleContactCopy = (e) => {
    if (e) e.preventDefault();
    if (navigator.clipboard) {
      navigator.clipboard.writeText('naveen85pandey@gmail.com');
    }
    setContactCopied(true);
    if (onCopyEmail) onCopyEmail();
    setTimeout(() => setContactCopied(false), 2000);
  };

  // Measure frame height to hug content dynamically
  useLayoutEffect(() => {
    if (!frameRef.current) return;
    const updateSize = () => {
      if (frameRef.current) {
        const w = frameRef.current.offsetWidth || 1024;
        const h = frameRef.current.offsetHeight || 480;
        setFrameDimensions({ w, h });
        if (isSelected && !selectedChildId) {
          onMeasure(frame.id, { w, h, x: 0, y: frameRef.current.offsetTop || 0 });
        }
      }
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(frameRef.current);
    return () => ro.disconnect();
  }, [frame.id, isSelected, selectedChildId, onMeasure, workFilter]);

  // Click & Double-click interaction rules
  const handleFrameClick = (e) => {
    if (isEntered) return;
    e.stopPropagation();
    if (lockedLayerIds.includes(frame.id)) return;
    onSelect(frame.id);
  };

  const handleFrameDoubleClick = (e) => {
    e.stopPropagation();
    onEnter(frame.id);
  };

  const handleCardClick = (cardId, cardEl, e) => {
    if (e.metaKey || e.ctrlKey) {
      // Cmd/Ctrl+click on a link opens it
      return;
    }
    if (isEntered || ((!isEditMode || isMobileLayout) && e.target?.closest('a, button, input, textarea, select'))) {
      // Content is interactive on first click in view mode & on mobile
      e.stopPropagation();
      return;
    }
    e.preventDefault();
    if (lockedLayerIds.includes(cardId)) return; // the layer behind it gets the click
    e.stopPropagation();
    onSelect(cardId);

    // Measure card for synchronized pill and Properties panel size
    if (cardEl) {
      const w = cardEl.offsetWidth || 360;
      const h = cardEl.offsetHeight || 500;
      const x = cardEl.offsetLeft || 0;
      const y = cardEl.offsetTop || 0;
      onMeasure(cardId, { w, h, x, y });
    }
  };

  /* ── What the pages need from the canvas ── */
  const isElemSelected = (id) => selectedChildId === id;
  const getElemClass = (id, baseClass = '') =>
    `${baseClass} df-selectable-card ${isElemSelected(id) ? 'df-selected' : ''}`.trim();

  const directInteract = !isEditMode || isMobileLayout || isEntered;

  const handleAction = (layerId, e, navTarget) => {
    // Cmd/Ctrl+click follows a link in edit mode, as in Figma
    if (directInteract || e.metaKey || e.ctrlKey) {
      if (navTarget) {
        e.preventDefault();
        e.stopPropagation();
        onNavigatePage && onNavigatePage(navTarget);
        return;
      }
      const interactive = e.target?.closest('a, button, input, textarea, select, label');
      if (interactive) {
        e.stopPropagation();
        return;
      }
    }
    handleCardClick(layerId, e.currentTarget, e);
  };

  const openProject = (project, e) => {
    if (!directInteract) {
      handleCardClick(project.id, e.currentTarget, e);
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    const slug = project.slug || project.id;
    if (onOpenCaseStudy) {
      onOpenCaseStudy(slug);
      return;
    }
    setActiveCaseStudySlug(slug);
    try {
      window.history.pushState(null, '', `/work/${slug}`);
      window.dispatchEvent(new Event('editorial_navigate'));
    } catch {}
  };

  const ctx = {
    cls: getElemClass,
    act: handleAction,
    direct: directInteract,
    isMobile: isMobileLayout,
    copied: contactCopied || copiedEmail,
    copyEmail: handleContactCopy,
    openProject
  };

  const renderWork = () => {
    if (hasCase(activeCaseStudySlug)) {
      return (
        <div className="df-case-study-artboard">
          <CasePage
            slug={activeCaseStudySlug}
            ctx={ctx}
            onBack={() => {
              if (onOpenCaseStudy) {
                onOpenCaseStudy(null);
                return;
              }
              setActiveCaseStudySlug(null);
              try {
                window.history.pushState(null, '', '/work.html');
                window.dispatchEvent(new Event('editorial_navigate'));
              } catch {}
            }}
          />
        </div>
      );
    }

    return <WorkPage ctx={ctx} filter={workFilter} setFilter={setWorkFilter} />;
  };

  const renderContent = () => {
    switch (frame.id) {
      case 'frame-work':
        return renderWork();
      case 'frame-about':
        return <AboutPage ctx={ctx} />;
      case 'frame-experience':
        return <ExperiencePage ctx={ctx} />;
      case 'frame-contact':
        return <ContactPage ctx={ctx} />;
      default:
        return <HomePage ctx={ctx} />;
    }
  };

  const isEdFrame = ['frame-home', 'frame-work', 'frame-about', 'frame-experience', 'frame-contact'].includes(frame.id);

  if (isMobileLayout) {
    return (
      <div
        id={frame.id}
        ref={frameRef}
        className={`df-mobile-frame-section ${isEdFrame ? 'has-ed-frame' : ''} ${isSelected ? 'selected' : ''}`}
        onClick={handleFrameClick}
      >
        {isSelected && !selectedChildId && (
          <SelectionHandles
            width={selectedMeasure && isSelected ? selectedMeasure.w : frameDimensions.w}
            height={selectedMeasure && isSelected ? selectedMeasure.h : frameDimensions.h}
          />
        )}
        <div className={`df-frame-inner mobile-inner ${isEdFrame ? 'has-ed-frame' : ''}`}>
          {renderContent()}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`df-canvas-frame-container ${isEdFrame ? 'has-ed-frame' : ''}`}
      style={{
        width: frame.w || 1120,
        marginBottom: 80,
        position: 'relative'
      }}
    >
      {/* Frame label above frame: name left, size right, mono 11px #6B6B6B */}
      <div className="df-frame-header-label font-mono">
        <span className="df-frame-title">{frame.name}</span>
        <span className="df-frame-dims">{frameDimensions.w} × {frameDimensions.h}</span>
      </div>

      {/* Frame Body: white fill, 1px #D0D0D0 border, sharp corners */}
      <div
        ref={frameRef}
        id={frame.id}
        className={`df-canvas-frame ${isEdFrame ? 'has-ed-frame' : ''} ${isSelected ? 'selected' : ''} ${isEntered ? 'entered' : ''}`}
        data-fig-node="frame"
        onClick={handleFrameClick}
        onDoubleClick={handleFrameDoubleClick}
        tabIndex={0}
      >
        {/* Selection outline & 8 decorative handles */}
        {isSelected && !selectedChildId && (
          <SelectionHandles
            width={selectedMeasure && isSelected && !selectedChildId ? selectedMeasure.w : frameDimensions.w}
            height={selectedMeasure && isSelected && !selectedChildId ? selectedMeasure.h : frameDimensions.h}
          />
        )}

        {/* Hint Pill: "Double-click to interact" on first selection */}
        {isEditMode && !isEntered && (isSelected || selectedChildId) && !hasSeenInteractionHint && (
          <div className="df-interact-hint-pill font-mono" aria-live="polite">
            Double-click to use the page
          </div>
        )}

        {/* Entered state badge */}
        {isEntered && (
          <div className="df-entered-badge font-mono" aria-live="polite">
            Entered (Esc to exit)
          </div>
        )}

        {/* Real Content Inner Wrapper */}
        <div className={`df-frame-inner ${isEdFrame ? 'has-ed-frame' : ''} ${isEntered ? 'interactive-mode' : 'select-mode'}`}>
          {renderContent()}
        </div>
      </div>
    </div>
  );
}
