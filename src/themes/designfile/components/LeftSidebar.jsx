import { WORK_COMING_SOON } from '../../../data/workStatus';
import React, { useState, useEffect, useRef } from 'react';
import FigmaMenu from './FigmaMenu';
import {
  ChevronIcon,
  CollapseLayersIcon,
  ComponentIcon,
  EyeIcon,
  EyeOffIcon,
  LayerIcon,
  LockIcon,
  SidebarIcon,
  UnlockIcon
} from './figmaIcons';
import {
  PAGES,
  PAGE_LAYERS,
  VERSION_HISTORY,
  ASSETS_COMPONENTS,
  VARIABLES_TOKENS,
  PROJECTS
} from '../designfileData';

export const FILE_NAME = 'Naveen Portfolio';

export default function LeftSidebar({
  activePage = 'home',
  activeCaseSlug = null,
  onOpenCaseStudy,
  onPageChange,
  selectedId,
  onSelectLayer,
  onHoverLayer,
  isEditMode = false,
  activeView = 'file',
  onViewChange,
  onRestoreOriginal,
  drawnElements = [],
  hiddenLayerIds = [],
  onToggleHideLayer,
  lockedLayerIds = [],
  onToggleLockLayer,
  customLayerNames = {},
  onRenameLayer,
  onRecordEasterEgg,
  isCollapsed = false,
  onToggleCollapse
}) {
  const [collapsedGroups, setCollapsedGroups] = useState({});
  const [isFileMenuOpen, setIsFileMenuOpen] = useState(false);
  const [isVersionDropdownOpen, setIsVersionDropdownOpen] = useState(false);
  const [editingLayerId, setEditingLayerId] = useState(null);
  const [editNameValue, setEditNameValue] = useState('');
  const [isPagesOpen, setIsPagesOpen] = useState(true);

  const versionRef = useRef(null);

  // Close menus on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (versionRef.current && !versionRef.current.contains(e.target)) {
        setIsVersionDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleGroup = (groupId, e) => {
    e.stopPropagation();
    setCollapsedGroups((prev) => ({
      ...prev,
      [groupId]: !prev[groupId]
    }));
  };

  const handleStartRename = (nodeId, currentLabel, e) => {
    if (!isEditMode) return;
    e.stopPropagation();
    setEditingLayerId(nodeId);
    setEditNameValue(currentLabel);
  };

  const handleFinishRename = () => {
    if (editingLayerId && onRenameLayer) {
      editNameValue.trim() && onRenameLayer(editingLayerId, editNameValue.trim());
    }
    setEditingLayerId(null);
  };

  const handleRenameKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleFinishRename();
    } else if (e.key === 'Escape') {
      setEditingLayerId(null);
    }
  };

  const handleOpenVersionHistory = () => {
    setIsVersionDropdownOpen((prev) => !prev);
    setIsFileMenuOpen(false);
    if (onRecordEasterEgg) {
      onRecordEasterEgg(9); // Easter Egg 9: Version history
    }
  };

  const renderLayerNodes = (nodes, depth = 0) => {
    if (!nodes || nodes.length === 0) return null;

    return nodes.map((node) => {
      const isSelected = selectedId === node.id || selectedId === node.projectId;
      const hasChildren = node.children && node.children.length > 0;
      const isGroupCollapsed = !!collapsedGroups[node.id];
      const indentPx = 4 + depth * 16; // Exact 16px per level indent step
      const isHidden = hiddenLayerIds.includes(node.id) || hiddenLayerIds.includes(node.projectId);
      const isLocked = lockedLayerIds.includes(node.id) || lockedLayerIds.includes(node.projectId);
      const displayName = customLayerNames[node.id] || node.label;

      return (
        <div key={node.id} className="df-layer-group">
          <div
            className={`df-layer-row ${node.type} ${isSelected ? 'selected' : ''}`}
            style={{ paddingLeft: `${indentPx}px` }}
            onClick={() => {
              if (isLocked) return;
              onSelectLayer && onSelectLayer(node.projectId || node.id);
            }}
            onMouseEnter={() => onHoverLayer && onHoverLayer(node.projectId || node.id)}
            onMouseLeave={() => onHoverLayer && onHoverLayer(null)}
            role="treeitem"
            aria-selected={isSelected}
            title={node.fullName || displayName}
          >
            {hasChildren ? (
              <button
                type="button"
                className={`df-layer-arrow ${isGroupCollapsed ? 'collapsed' : ''}`}
                onClick={(e) => toggleGroup(node.id, e)}
                aria-label={isGroupCollapsed ? 'Expand group' : 'Collapse group'}
              >
                <ChevronIcon />
              </button>
            ) : (
              <span className="df-layer-arrow-spacer" aria-hidden="true" />
            )}

            <span className={`df-layer-glyph ${node.type}`}>
              <LayerIcon type={node.type} />
            </span>

            {editingLayerId === node.id ? (
              <input
                type="text"
                className="df-prop-input"
                style={{ height: '22px', fontSize: '12px', flex: 1, textAlign: 'left' }}
                value={editNameValue}
                onChange={(e) => setEditNameValue(e.target.value)}
                onBlur={handleFinishRename}
                onKeyDown={handleRenameKeyDown}
                autoFocus
                onClick={(e) => e.stopPropagation()}
              />
            ) : (
              <span
                className="df-layer-title"
                onDoubleClick={(e) => handleStartRename(node.id, displayName, e)}
                style={{ opacity: isHidden ? 0.4 : 1 }}
              >
                {displayName}
              </span>
            )}

            {/* Hover actions (Eye & Lock in edit mode only) */}
            {isEditMode && (
              <div className="df-layer-hover-actions">
                <button
                  type="button"
                  className="df-layer-action-btn"
                  title={isHidden ? 'Show layer' : 'Hide layer'}
                  aria-label={isHidden ? 'Show layer' : 'Hide layer'}
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleHideLayer && onToggleHideLayer(node.projectId || node.id);
                  }}
                >
                  {isHidden ? <EyeOffIcon /> : <EyeIcon />}
                </button>
                <button
                  type="button"
                  className="df-layer-action-btn"
                  title={isLocked ? 'Unlock layer' : 'Lock layer'}
                  aria-label={isLocked ? 'Unlock layer' : 'Lock layer'}
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleLockLayer && onToggleLockLayer(node.projectId || node.id);
                  }}
                >
                  {isLocked ? <LockIcon /> : <UnlockIcon />}
                </button>
              </div>
            )}
          </div>

          {hasChildren && !isGroupCollapsed && (
            <div className="df-layer-nested" role="group">
              {renderLayerNodes(node.children, depth + 1)}
            </div>
          )}
        </div>
      );
    });
  };

  // What the visitor draws lies on top, so it is listed first
  const currentLayers = [
    ...drawnElements.map((it) => ({ id: it.id, label: (it.type === 'text' && it.text) || it.name, type: { path: 'vector', text: 'text' }[it.type] || 'frame' })).reverse(),
    ...(PAGE_LAYERS[activePage] || PAGE_LAYERS.home)
  ];

  const collapseAllLayers = () => {
    const groups = currentLayers.flatMap((n) => n.children || []).filter((n) => n.children?.length);
    const allClosed = groups.every((g) => collapsedGroups[g.id]);
    setCollapsedGroups(allClosed ? {} : Object.fromEntries(groups.map((g) => [g.id, true])));
  };

  return (
    <aside className={`df-left-panel ${isCollapsed ? 'collapsed' : ''}`} aria-label="Left Sidebar">
      {/* 1. Header: file name + chevron, project line and minimize button */}
      <header className="df-left-header">
        <div className="df-left-header-row">
          <div className="df-file-title-wrap">
            <button
              type="button"
              className="df-file-title-btn"
              onClick={() => setIsFileMenuOpen((prev) => !prev)}
              aria-haspopup="menu"
              aria-expanded={isFileMenuOpen}
            >
              <span className="df-file-title-text">{FILE_NAME}</span>
              <ChevronIcon />
            </button>
            {isFileMenuOpen && (
              <FigmaMenu
                label="File"
                onClose={() => setIsFileMenuOpen(false)}
                items={[
                  { label: 'Show version history', action: handleOpenVersionHistory },
                  { label: 'Restore original', action: onRestoreOriginal },
                  { divider: true },
                  { label: 'Download CV', href: '/assets/Naveen_Pandey_CV.pdf' }
                ]}
              />
            )}
          </div>
          {onToggleCollapse && (
            <button
              type="button"
              className="df-icon-btn"
              onClick={onToggleCollapse}
              title="Minimize UI (⌘\\)"
              aria-label="Minimize UI"
            >
              <SidebarIcon />
            </button>
          )}
        </div>
        <div className="df-file-sub" ref={versionRef}>
          <span>Drafts</span>
          {/* Version chip (Easter Egg 9) */}
          <button type="button" className="df-version-chip-v4" onClick={handleOpenVersionHistory} title="Version history">
            v4.0
          </button>
          {isVersionDropdownOpen && (
            <div className="df-version-history-dropdown" role="dialog" aria-label="Version history">
              <div className="df-version-history-title">Version history</div>
              {VERSION_HISTORY.map((ver) => (
                <div key={ver.version} className="df-version-entry">
                  <div>
                    <span className="df-version-tag">{ver.version}</span>
                    <span className="df-version-period">{ver.period}</span>
                  </div>
                  <div className="df-version-company">{ver.company}</div>
                  <div className="df-version-desc">{ver.desc}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </header>

      {/* 2. BODY CONTENT: 'file' (Pages & Layers), 'assets' (Components), or 'variables' (Tokens) */}
      {activeView === 'assets' ? (
        <div className="df-assets-panel-view">
          <div className="df-section-heading" style={{ marginBottom: '12px' }}>
            Assets
          </div>
          {ASSETS_COMPONENTS.map((item) => (
            <div key={item.id} className="df-assets-item-card">
              <div className="df-assets-item-header"><ComponentIcon /> {item.name}</div>
              <div className="df-assets-item-preview">{item.preview}</div>
              <div style={{ fontSize: '10px', color: 'var(--df-text-secondary)', marginTop: '4px' }}>{item.type}</div>
            </div>
          ))}
        </div>
      ) : activeView === 'variables' ? (
        <div className="df-variables-panel-view">
          <div className="df-section-heading" style={{ marginBottom: '12px' }}>
            Variables
          </div>
          {VARIABLES_TOKENS.map((token, i) => (
            <div key={i} className="df-prop-row" style={{ borderBottom: '1px solid var(--df-panel-border)', padding: '6px 0' }}>
              <span className="df-prop-label" style={{ textTransform: 'none', fontSize: '11px' }}>
                {token.name}
              </span>
              <span className="df-prop-value" style={{ fontSize: '11px', color: 'var(--df-blue-text)', fontWeight: 500 }}>
                {token.value}
              </span>
            </div>
          ))}
        </div>
      ) : (
        /* Standard Pages & Layers View */
        <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
          {/* PAGES Section */}
          <div className="df-panel-section df-pages-section">
            <div className="df-section-heading-row">
              <button
                type="button"
                className={`df-section-toggle ${isPagesOpen ? '' : 'closed'}`}
                onClick={() => setIsPagesOpen((v) => !v)}
                aria-expanded={isPagesOpen}
              >
                <ChevronIcon />
                Pages
              </button>
            </div>
            <ul className="df-page-nav-list" role="tablist" hidden={!isPagesOpen}>
              {PAGES.map((page) => {
                const isActive = activePage === page.id && !(page.id === 'work' && activeCaseSlug);
                const row = (
                  <li
                    key={page.id}
                    id={`df-page-${page.id}`}
                    className={`df-page-nav-item ${isActive ? 'active' : ''}`}
                    onClick={() => onPageChange && onPageChange(page.id)}
                    role="tab"
                    aria-selected={isActive}
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onPageChange && onPageChange(page.id);
                      }
                    }}
                  >
                    <span className="df-page-nav-label">{page.label}</span>
                  </li>
                );
                if (page.id !== 'work' || !onOpenCaseStudy || WORK_COMING_SOON) return row;
                return [
                  row,
                  ...PROJECTS.filter((p) => p.hasCaseStudy).map((p) => {
                    const slug = p.slug || p.id;
                    const isOpen = activeCaseSlug === slug;
                    const open = () => !isOpen && onOpenCaseStudy(slug);
                    return (
                      <li
                        key={slug}
                        id={`df-page-case-${slug}`}
                        className={`df-page-nav-item is-case ${isOpen ? 'active' : ''}`}
                        onClick={open}
                        role="tab"
                        aria-selected={isOpen}
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            open();
                          }
                        }}
                      >
                        <span className="df-page-nav-label">{p.name || p.title.split(' ')[0]}</span>
                      </li>
                    );
                  })
                ];
              })}
            </ul>
          </div>

          <div className="df-panel-divider" />

          {/* LAYERS Section */}
          <div
            className="df-panel-section df-layers-section"
            style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}
          >
            <div className="df-section-heading-row">
              <div className="df-section-heading">Layers</div>
              <button
                type="button"
                className="df-icon-btn"
                onClick={collapseAllLayers}
                title="Collapse layers"
                aria-label="Collapse layers"
              >
                <CollapseLayersIcon />
              </button>
            </div>
            <div className="df-layers-tree" role="tree">
              {renderLayerNodes(currentLayers, 0)}
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
