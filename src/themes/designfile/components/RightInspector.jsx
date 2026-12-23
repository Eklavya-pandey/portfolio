import React, { useState } from 'react';
import FigmaMenu from './FigmaMenu';
import PresentShare from './PresentShare';
import { ChevronIcon, CloseIcon, SearchIcon } from './figmaIcons';
import {
  getProjectById,
  getFrameById,
  getLayerName,
  portfolioData
} from '../designfileData';

export default function RightInspector({
  selectedId,
  selectedMeasure,
  activePage = 'home',
  isEditMode = false,
  isDevMode = false,
  zoom = 1,
  onZoomChange,
  onFitCanvas,
  presentMenu,
  onShareFile,
  activeTab = 'comments', // 'comments' | 'properties' | 'design' | 'prototype' | 'inspect'
  onTabChange,
  comments = [],
  commentFilter = '',
  onCommentFilterChange,
  // Design tab edit props
  canvasBg = '#F5F5F5',
  onCanvasBgChange,
  nodeStyles = {},
  onUpdateStyle,
  onShowToast,
  drawn = null, // the selected element, if the visitor drew it
  layerName = null
}) {
  const [copiedCss, setCopiedCss] = useState(false);
  const [isZoomMenuOpen, setIsZoomMenuOpen] = useState(false);

  const project = selectedId ? getProjectById(selectedId) : null;
  const frame = selectedId && !project ? getFrameById(selectedId, activePage) : null;

  const title = layerName || (project ? project.title : frame ? frame.name : drawn ? drawn.name : getLayerName(selectedId) || selectedId);
  const kind = project ? 'COMPONENT' : drawn ? { rect: 'RECTANGLE', text: 'TEXT', path: 'VECTOR' }[drawn.type] || 'FRAME' : frame ? 'FRAME' : 'LAYER';
  const fillNow = drawn ? { rect: '#D9D9D9', path: '#D9D9D9' }[drawn.type] || '#FFFFFF' : '#FFFFFF';
  const currentStyles = (selectedId && nodeStyles[selectedId]) || {};

  // Measured coordinates
  const measuredW = currentStyles.width || (selectedMeasure?.w ? `${selectedMeasure.w}` : project ? '360' : frame ? '1024' : 'Auto');
  const measuredH = currentStyles.height || (selectedMeasure?.h ? `${selectedMeasure.h}` : project ? '480' : frame ? 'Auto' : 'Auto');
  const measuredX = (selectedMeasure?.x ?? 0) + (currentStyles.x || 0);
  const measuredY = (selectedMeasure?.y ?? 0) + (currentStyles.y || 0);

  // Determine active tab based on mode if not specified
  const effectiveTab = isDevMode
    ? 'inspect'
    : activeTab;

  // Filtered comments for Comments tab
  const filteredComments = comments.filter((c) =>
    commentFilter ? (c.text?.toLowerCase().includes(commentFilter.toLowerCase()) || c.reply?.toLowerCase().includes(commentFilter.toLowerCase())) : true
  );

  // Generate CSS for Dev Mode
  const generateDevModeCss = () => {
    if (!selectedId) {
      return `/* Document Root Canvas */
background: ${canvasBg};
width: 100vw;
height: 100vh;
font-family: 'Inter', sans-serif;`;
    }

    const lines = [
      `/* Element: ${title} */`,
      `width: ${measuredW}${typeof measuredW === 'number' || !isNaN(measuredW) ? 'px' : ''};`,
      `height: ${measuredH}${typeof measuredH === 'number' || !isNaN(measuredH) ? 'px' : ''};`,
      `position: relative;`,
      `transform: translate(${measuredX}px, ${measuredY}px);`
    ];

    if (currentStyles.backgroundColor) lines.push(`background-color: ${currentStyles.backgroundColor};`);
    if (currentStyles.color) lines.push(`color: ${currentStyles.color};`);
    if (currentStyles.fontSize) lines.push(`font-size: ${currentStyles.fontSize}px;`);
    if (currentStyles.fontWeight) lines.push(`font-weight: ${currentStyles.fontWeight};`);
    if (currentStyles.borderRadius) lines.push(`border-radius: ${currentStyles.borderRadius}px;`);
    if (currentStyles.border) lines.push(`border: ${currentStyles.border};`);
    if (currentStyles.opacity !== undefined) lines.push(`opacity: ${currentStyles.opacity};`);
    if (currentStyles.boxShadow) lines.push(`box-shadow: ${currentStyles.boxShadow};`);
    if (currentStyles.display) lines.push(`display: ${currentStyles.display};`);
    if (currentStyles.flexDirection) lines.push(`flex-direction: ${currentStyles.flexDirection};`);
    if (currentStyles.gap) lines.push(`gap: ${currentStyles.gap}px;`);
    if (currentStyles.padding) lines.push(`padding: ${currentStyles.padding}px;`);

    return lines.join('\n');
  };

  const handleCopyCss = () => {
    const css = generateDevModeCss();
    try {
      navigator.clipboard.writeText(css);
      setCopiedCss(true);
      if (onShowToast) onShowToast('CSS copied to clipboard');
      setTimeout(() => setCopiedCss(false), 2000);
    } catch {
      if (onShowToast) onShowToast('Could not copy CSS');
    }
  };

  const updateProp = (prop, val) => {
    if (!selectedId || !onUpdateStyle) return;
    onUpdateStyle(selectedId, { [prop]: val });
  };

  return (
    <aside className="df-right-panel" aria-label="Properties and Inspection Panel">
      {/* 1. Avatar, Present and Share */}
      {presentMenu && (
        <div className="df-right-top-bar">
          <div className="df-avatar-n" title="Naveen (Owner)" aria-label="Naveen, owner">N</div>
          <PresentShare presentMenu={presentMenu} onShareFile={onShareFile} />
        </div>
      )}

      {/* 2. Tabs Bar + Zoom % Dropdown */}
      <div className="df-inspector-tabs-bar">
        <div className="df-inspector-tabs-list" role="tablist">
          {isDevMode ? (
            <button
              type="button"
              className="df-tab-btn active"
              role="tab"
              aria-selected={true}
            >
              Inspect
            </button>
          ) : !isEditMode ? (
            <>
              <button
                type="button"
                className={`df-tab-btn ${effectiveTab === 'comments' ? 'active' : ''}`}
                onClick={() => onTabChange && onTabChange('comments')}
                role="tab"
                aria-selected={effectiveTab === 'comments'}
              >
                Comment
              </button>
              <button
                type="button"
                className={`df-tab-btn ${effectiveTab === 'properties' ? 'active' : ''}`}
                onClick={() => onTabChange && onTabChange('properties')}
                role="tab"
                aria-selected={effectiveTab === 'properties'}
              >
                Properties
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className={`df-tab-btn ${effectiveTab === 'design' ? 'active' : ''}`}
                onClick={() => onTabChange && onTabChange('design')}
                role="tab"
                aria-selected={effectiveTab === 'design'}
              >
                Design
              </button>
              <button
                type="button"
                className={`df-tab-btn ${effectiveTab === 'prototype' ? 'active' : ''}`}
                onClick={() => onTabChange && onTabChange('prototype')}
                role="tab"
                aria-selected={effectiveTab === 'prototype'}
              >
                Prototype
              </button>
            </>
          )}
        </div>

        {/* Zoom % Dropdown */}
        <div style={{ position: 'relative' }}>
          <button
            type="button"
            className="df-zoom-dropdown-trigger"
            onClick={() => setIsZoomMenuOpen((prev) => !prev)}
            aria-label="Zoom preset menu"
            aria-haspopup="true"
          >
            <span>{Math.round(zoom * 100)}%</span>
            <ChevronIcon />
          </button>

          {isZoomMenuOpen && (
            <FigmaMenu
              className="align-right"
              label="Zoom"
              onClose={() => setIsZoomMenuOpen(false)}
              items={[
                { label: 'Zoom to fit', shortcut: '⌘0', action: onFitCanvas },
                ...[0.5, 1, 1.5, 2].map((z) => ({
                  label: `Zoom to ${z * 100}%`,
                  action: () => onZoomChange && onZoomChange(z)
                }))
              ]}
            />
          )}
        </div>
      </div>

      {/* 3. Panel Body Content */}
      <div className="df-inspector-body">
        {/* TAB: DEV MODE INSPECT */}
        {effectiveTab === 'inspect' && (
          <div>
            <div className="df-section-title">Inspect</div>
            <div className="df-prop-row">
              <span className="df-prop-label">TARGET</span>
              <span className="df-prop-value">
                {selectedId ? title : 'Canvas'}
              </span>
            </div>
            <div className="df-prop-row">
              <span className="df-prop-label">LAYOUT</span>
              <span className="df-prop-value">
                {measuredW} × {measuredH} px
              </span>
            </div>
            <div className="df-prop-row">
              <span className="df-prop-label">COORDINATES</span>
              <span className="df-prop-value">
                X: {measuredX}, Y: {measuredY}
              </span>
            </div>

            <div className="df-panel-divider" style={{ margin: '12px 0' }} />

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span className="df-section-title" style={{ margin: 0 }}>CSS</span>
              <button
                type="button"
                className="df-banner-ask-btn"
                style={{ height: '22px', padding: '0 8px', fontSize: '11px' }}
                onClick={handleCopyCss}
              >
                {copiedCss ? 'Copied!' : 'Copy CSS'}
              </button>
            </div>

            <pre
              className="df-dev-code font-mono"
              style={{
                background: 'var(--df-field)',
                border: '1px solid var(--df-panel-border)',
                borderRadius: '6px',
                padding: '10px',
                fontSize: '11px',
                lineHeight: 1.45,
                color: 'var(--df-text-main)',
                overflowX: 'auto',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-all'
              }}
            >
              {generateDevModeCss()}
            </pre>
          </div>
        )}

        {/* TAB: COMMENTS */}
        {effectiveTab === 'comments' && (
          <div className="df-comments-panel-view">
            <div className="df-comments-search-bar">
              <SearchIcon />
              <input
                type="text"
                className="df-comments-search-input"
                placeholder="Search"
                aria-label="Search comments"
                value={commentFilter}
                onChange={(e) => onCommentFilterChange && onCommentFilterChange(e.target.value)}
              />
              {commentFilter && (
                <button
                  type="button"
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--df-text-secondary)', padding: 0 }}
                  onClick={() => onCommentFilterChange && onCommentFilterChange('')}
                >
                  <CloseIcon />
                </button>
              )}
            </div>

            {filteredComments.length === 0 ? (
              <p className="df-comments-empty-text">
                Give feedback, ask a question, or just leave a note of appreciation. Click anywhere in the file to leave a comment.
              </p>
            ) : (
              <div>
                {filteredComments.map((thread) => (
                  <div key={thread.id} className="df-comments-thread-card">
                    <div className="df-thread-author">
                      <span>Visitor</span>
                      <span className="df-thread-time">Just now</span>
                    </div>
                    <div className="df-thread-text">{thread.text}</div>

                    {thread.reply && (
                      <div className="df-thread-reply">
                        <div className="df-reply-avatar">N</div>
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: '11px', fontWeight: 600, color: 'var(--df-text-main)' }}>Naveen</div>
                          <div style={{ fontSize: '12px', color: 'var(--df-text-main)' }}>{thread.reply}</div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB: PROTOTYPE */}
        {effectiveTab === 'prototype' && (
          <div style={{ textAlign: 'center', padding: '40px 16px', color: 'var(--df-text-secondary)' }}>
            <div style={{ fontSize: '24px', marginBottom: '8px' }}>❖</div>
            <p style={{ fontSize: '13px', lineHeight: 1.4 }}>
              Prototype is not available in this file.
            </p>
          </div>
        )}

        {/* TAB: PROPERTIES (VIEW-ONLY) */}
        {effectiveTab === 'properties' && (
          <div>
            {selectedId ? (
              <div>
                <div className="df-section-title">PROPERTIES</div>
                <div className="df-prop-row">
                  <span className="df-prop-label">NAME</span>
                  <span className="df-prop-value" title={title}>
                    {title}
                  </span>
                </div>
                <div className="df-prop-row">
                  <span className="df-prop-label">TYPE</span>
                  <span className="df-prop-value">{kind}</span>
                </div>
                <div className="df-prop-row">
                  <span className="df-prop-label">SIZE</span>
                  <span className="df-prop-value">
                    {measuredW} × {measuredH}
                  </span>
                </div>
                <div className="df-prop-row">
                  <span className="df-prop-label">POSITION</span>
                  <span className="df-prop-value">
                    X: {measuredX}, Y: {measuredY}
                  </span>
                </div>

                {project && (
                  <>
                    <div className="df-panel-divider" style={{ margin: '10px 0' }} />
                    <div className="df-section-title">PROJECT RECORD</div>
                    {project.category && (
                      <div className="df-prop-row">
                        <span className="df-prop-label">CATEGORY</span>
                        <span className="df-prop-value">{project.category}</span>
                      </div>
                    )}
                    {project.role && (
                      <div className="df-prop-row">
                        <span className="df-prop-label">ROLE</span>
                        <span className="df-prop-value">{project.role}</span>
                      </div>
                    )}
                    {project.company && (
                      <div className="df-prop-row">
                        <span className="df-prop-label">COMPANY</span>
                        <span className="df-prop-value">{project.company}</span>
                      </div>
                    )}
                    {project.year && (
                      <div className="df-prop-row">
                        <span className="df-prop-label">YEAR</span>
                        <span className="df-prop-value">{project.year}</span>
                      </div>
                    )}
                  </>
                )}
              </div>
            ) : (
              /* Empty selection Document Block */
              <div>
                <div className="df-section-title">DOCUMENT</div>
                <div className="df-prop-row">
                  <span className="df-prop-label">FILE</span>
                  <span className="df-prop-value">Naveen Portfolio</span>
                </div>
                <div className="df-prop-row">
                  <span className="df-prop-label">DESIGNER</span>
                  <span className="df-prop-value">
                    {portfolioData.profile?.name || 'NAVEEN KUMAR PANDEY'}
                  </span>
                </div>
                <div className="df-prop-row">
                  <span className="df-prop-label">VERSION</span>
                  <span className="df-prop-value">4.0 (Current)</span>
                </div>
                <div className="df-prop-row">
                  <span className="df-prop-label">STATUS</span>
                  <span className="df-prop-value df-status-available">
                    <span
                      className="df-green-dot"
                      style={{
                        display: 'inline-block',
                        width: '7px',
                        height: '7px',
                        borderRadius: '50%',
                        backgroundColor: '#1BC47D',
                        marginRight: '6px',
                        verticalAlign: 'middle',
                        flexShrink: 0
                      }}
                    />
                    Open to roles
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB: DESIGN (EDIT MODE) */}
        {effectiveTab === 'design' && (
          <div>
            {!selectedId ? (
              /* Nothing selected: Document block + Canvas Background */
              <div>
                <div className="df-section-title">DOCUMENT</div>
                <div className="df-prop-row">
                  <span className="df-prop-label">FILE</span>
                  <span className="df-prop-value">Naveen Portfolio</span>
                </div>
                <div className="df-prop-row">
                  <span className="df-prop-label">DESIGNER</span>
                  <span className="df-prop-value">
                    {portfolioData.profile?.name || 'NAVEEN KUMAR PANDEY'}
                  </span>
                </div>
                <div className="df-prop-row">
                  <span className="df-prop-label">VERSION</span>
                  <span className="df-prop-value">4.0 (Current)</span>
                </div>
                <div className="df-prop-row">
                  <span className="df-prop-label">STATUS</span>
                  <span className="df-prop-value df-status-available">
                    <span
                      className="df-green-dot"
                      style={{
                        display: 'inline-block',
                        width: '7px',
                        height: '7px',
                        borderRadius: '50%',
                        backgroundColor: '#1BC47D',
                        marginRight: '6px',
                        verticalAlign: 'middle',
                        flexShrink: 0
                      }}
                    />
                    Open to roles
                  </span>
                </div>

                <div className="df-panel-divider" style={{ margin: '12px 0' }} />

                <div className="df-section-title">PAGE BACKGROUND</div>
                <div className="df-prop-row">
                  <span className="df-prop-label">CANVAS</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <input
                      aria-label="Canvas color picker"
                      type="color"
                      value={canvasBg}
                      onChange={(e) => onCanvasBgChange && onCanvasBgChange(e.target.value)}
                      style={{ width: '22px', height: '22px', padding: 0, border: 'none', cursor: 'pointer', borderRadius: '4px' }}
                    />
                    <input
                      aria-label="Canvas color"
                      type="text"
                      className="df-prop-input"
                      value={canvasBg}
                      onChange={(e) => onCanvasBgChange && onCanvasBgChange(e.target.value)}
                      style={{ width: '75px' }}
                    />
                  </div>
                </div>
              </div>
            ) : (
              /* Selected element design controls */
              <div>
                {/* Header */}
                <div className="df-section-title">
                  {kind}
                </div>
                <div className="df-prop-row">
                  <span className="df-prop-label">NAME</span>
                  <span className="df-prop-value font-bold" title={title}>
                    {title}
                  </span>
                </div>

                <div className="df-panel-divider" style={{ margin: '10px 0' }} />

                {/* Position */}
                <div className="df-section-title">POSITION</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginBottom: '8px' }}>
                  <div className="df-prop-row" style={{ padding: 0 }}>
                    <span className="df-prop-label">X</span>
                    <input
                      aria-label="X position"
                      type="number"
                      className="df-prop-input"
                      value={measuredX}
                      onChange={(e) => updateProp('x', (parseInt(e.target.value) || 0) - (selectedMeasure?.x ?? 0))}
                      style={{ width: '60px' }}
                    />
                  </div>
                  <div className="df-prop-row" style={{ padding: 0 }}>
                    <span className="df-prop-label">Y</span>
                    <input
                      aria-label="Y position"
                      type="number"
                      className="df-prop-input"
                      value={measuredY}
                      onChange={(e) => updateProp('y', (parseInt(e.target.value) || 0) - (selectedMeasure?.y ?? 0))}
                      style={{ width: '60px' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', marginBottom: '8px' }}>
                  <div className="df-prop-row" style={{ padding: 0 }}>
                    <span className="df-prop-label">W</span>
                    <input
                      aria-label="Width"
                      type="text"
                      className="df-prop-input"
                      value={measuredW}
                      onChange={(e) => updateProp('width', e.target.value)}
                      style={{ width: '60px' }}
                    />
                  </div>
                  <div className="df-prop-row" style={{ padding: 0 }}>
                    <span className="df-prop-label">H</span>
                    <input
                      aria-label="Height"
                      type="text"
                      className="df-prop-input"
                      value={measuredH}
                      onChange={(e) => updateProp('height', e.target.value)}
                      style={{ width: '60px' }}
                    />
                  </div>
                </div>

                <div className="df-panel-divider" style={{ margin: '10px 0' }} />

                {/* Auto Layout */}
                {!drawn && (<>
                <div className="df-section-title">AUTO LAYOUT</div>
                <div className="df-prop-row">
                  <span className="df-prop-label">FLOW</span>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    <button
                      type="button"
                      className={`df-tool-btn ${currentStyles.flexDirection === 'column' ? 'active' : ''}`}
                      style={{ width: '26px', height: '26px', fontSize: '11px' }}
                      onClick={() => onUpdateStyle?.(selectedId, { display: 'flex', flexDirection: 'column' })}
                      title="Vertical flow"
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className={`df-tool-btn ${currentStyles.flexDirection === 'row' ? 'active' : ''}`}
                      style={{ width: '26px', height: '26px', fontSize: '11px' }}
                      onClick={() => onUpdateStyle?.(selectedId, { display: 'flex', flexDirection: 'row' })}
                      title="Horizontal flow"
                    >
                      →
                    </button>
                    <button
                      type="button"
                      className={`df-tool-btn ${currentStyles.display === 'grid' ? 'active' : ''}`}
                      style={{ width: '26px', height: '26px', fontSize: '11px' }}
                      onClick={() => updateProp('display', currentStyles.display === 'grid' ? 'flex' : 'grid')}
                      title="Grid flow"
                    >
                      ▦
                    </button>
                  </div>
                </div>
                <div className="df-prop-row">
                  <span className="df-prop-label">GAP</span>
                  <input
                    aria-label="Gap"
                    type="number"
                    className="df-prop-input"
                    value={currentStyles.gap !== undefined ? currentStyles.gap : 16}
                    onChange={(e) => updateProp('gap', parseInt(e.target.value) || 0)}
                    style={{ width: '60px' }}
                  />
                </div>
                <div className="df-prop-row">
                  <span className="df-prop-label">PADDING</span>
                  <input
                    aria-label="Padding"
                    type="number"
                    className="df-prop-input"
                    value={currentStyles.padding !== undefined ? currentStyles.padding : 0}
                    onChange={(e) => updateProp('padding', parseInt(e.target.value) || 0)}
                    style={{ width: '60px' }}
                  />
                </div>

                <div className="df-panel-divider" style={{ margin: '10px 0' }} />

                </>)}

                {/* Appearance */}
                <div className="df-section-title">APPEARANCE</div>
                <div className="df-prop-row">
                  <span className="df-prop-label">OPACITY</span>
                  <input
                    aria-label="Opacity"
                    type="number"
                    min="0"
                    max="100"
                    className="df-prop-input"
                    value={currentStyles.opacity !== undefined ? Math.round(currentStyles.opacity * 100) : 100}
                    onChange={(e) => updateProp('opacity', (parseInt(e.target.value) || 0) / 100)}
                    style={{ width: '60px' }}
                  />
                </div>
                <div className="df-prop-row">
                  <span className="df-prop-label">RADIUS</span>
                  <input
                    aria-label="Radius"
                    type="number"
                    min="0"
                    className="df-prop-input"
                    value={currentStyles.borderRadius !== undefined ? currentStyles.borderRadius : 0}
                    onChange={(e) => updateProp('borderRadius', parseInt(e.target.value) || 0)}
                    style={{ width: '60px' }}
                  />
                </div>

                <div className="df-panel-divider" style={{ margin: '10px 0' }} />

                {/* Fill */}
                <div className="df-section-title">FILL</div>
                <div className="df-prop-row">
                  <span className="df-prop-label">COLOR</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <input
                      aria-label="Fill color picker"
                      type="color"
                      value={currentStyles.backgroundColor || fillNow}
                      onChange={(e) => updateProp('backgroundColor', e.target.value)}
                      style={{ width: '22px', height: '22px', padding: 0, border: 'none', cursor: 'pointer', borderRadius: '4px' }}
                    />
                    <input
                      aria-label="Fill color"
                      type="text"
                      className="df-prop-input"
                      value={currentStyles.backgroundColor || fillNow}
                      onChange={(e) => updateProp('backgroundColor', e.target.value)}
                      style={{ width: '75px' }}
                    />
                  </div>
                </div>

                <div className="df-panel-divider" style={{ margin: '10px 0' }} />

                {/* Stroke */}
                <div className="df-section-title">STROKE</div>
                <div className="df-prop-row">
                  <span className="df-prop-label">BORDER</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <input
                      aria-label="Border color picker"
                      type="color"
                      value={currentStyles.borderColor || '#E6E6E6'}
                      onChange={(e) => onUpdateStyle?.(selectedId, { borderColor: e.target.value, border: `1px solid ${e.target.value}` })}
                      style={{ width: '22px', height: '22px', padding: 0, border: 'none', cursor: 'pointer', borderRadius: '4px' }}
                    />
                    <input
                      aria-label="Border color"
                      type="text"
                      className="df-prop-input"
                      value={currentStyles.borderColor || '#E6E6E6'}
                      onChange={(e) => onUpdateStyle?.(selectedId, { borderColor: e.target.value, border: `1px solid ${e.target.value}` })}
                      style={{ width: '75px' }}
                    />
                  </div>
                </div>

                <div className="df-panel-divider" style={{ margin: '10px 0' }} />

                {/* Typography (for text or general nodes) */}
                {(!drawn || drawn.type === 'text') && (<>
                <div className="df-section-title">TYPOGRAPHY</div>
                <div className="df-prop-row">
                  <span className="df-prop-label">SIZE</span>
                  <input
                    aria-label="Text size"
                    type="number"
                    className="df-prop-input"
                    value={currentStyles.fontSize || (drawn ? 24 : 16)}
                    onChange={(e) => updateProp('fontSize', parseInt(e.target.value) || 14)}
                    style={{ width: '60px' }}
                  />
                </div>
                <div className="df-prop-row">
                  <span className="df-prop-label">COLOR</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <input
                      aria-label="Text color picker"
                      type="color"
                      value={currentStyles.color || '#1E1E1E'}
                      onChange={(e) => updateProp('color', e.target.value)}
                      style={{ width: '22px', height: '22px', padding: 0, border: 'none', cursor: 'pointer', borderRadius: '4px' }}
                    />
                    <input
                      aria-label="Text color"
                      type="text"
                      className="df-prop-input"
                      value={currentStyles.color || '#1E1E1E'}
                      onChange={(e) => updateProp('color', e.target.value)}
                      style={{ width: '75px' }}
                    />
                  </div>
                </div>
                </>)}
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
