import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import {
  FolderIconSmall,
  FileIconSmall,
  ProgramIconSmall,
  SettingsIconSmall,
  ControlPanelIconSmall,
  TaskbarIconSmall,
  FindIconSmall,
  HelpIconSmall,
  RunIconSmall,
  ShutDownIconSmall,
} from './Icons';
import { MinesweeperIconSmall } from '../windows/games/MinesweeperWindow';
import { SolitaireIconSmall } from '../windows/games/SolitaireWindow';
import { FreeCellIconSmall } from '../windows/games/FreeCellWindow';
import { ChessIconSmall } from '../windows/games/ChessWindow';
import { PaintIconSmall } from '../windows/apps/PaintWindow';
import { NotepadIconSmall } from '../windows/apps/NotepadWindow';
import { CalculatorIconSmall } from '../windows/apps/CalculatorWindow';
import { InternetExplorerIconSmall } from '../windows/apps/InternetExplorerWindow';
import { MediaPlayerIconSmall } from '../windows/apps/MediaPlayerWindow';
import { WinampIconSmall } from '../windows/apps/WinampWindow';
import { useSound } from '../../../context/SoundContext';
import { useTheme, THEMES } from '../../../context/ThemeContext';
import { PROJECTS } from '../../../data/projectsData';
import { WORK_COMING_SOON } from '../../../data/workStatus';

const MAIN_ITEMS = [
  { key: 'programs', label: 'Programs', hasSubmenu: true, icon: <FolderIconSmall /> },
  { key: 'documents', label: 'Documents', hasSubmenu: true, icon: <FileIconSmall /> },
  { key: 'settings', label: 'Settings', hasSubmenu: true, icon: <SettingsIconSmall /> },
  { key: 'themes', label: 'Themes', hasSubmenu: true, icon: <ProgramIconSmall /> },
  { key: 'find', label: 'Find', hasSubmenu: true, icon: <FindIconSmall /> },
  { key: 'help', label: 'Help', hasSubmenu: false, icon: <HelpIconSmall /> },
  { key: 'run', label: 'Run...', hasSubmenu: false, icon: <RunIconSmall /> },
  { isSeparator: true },
  { key: 'shutdown', label: 'Shut Down...', hasSubmenu: false, icon: <ShutDownIconSmall /> },
];

const SUBMENUS = {
  programs: [
    { key: 'internetExplorer', label: 'Internet Explorer', icon: <InternetExplorerIconSmall /> },
    { key: 'paint', label: 'Paint', icon: <PaintIconSmall /> },
    { key: 'notepad', label: 'Notepad', icon: <NotepadIconSmall /> },
    { key: 'calculator', label: 'Calculator', icon: <CalculatorIconSmall /> },
    { key: 'mediaPlayer', label: 'Windows Media Player', icon: <MediaPlayerIconSmall /> },
    { key: 'winamp', label: 'Winamp', icon: <WinampIconSmall /> },
    { key: 'minesweeper', label: 'Minesweeper', icon: <MinesweeperIconSmall /> },
    { key: 'solitaire', label: 'Solitaire', icon: <SolitaireIconSmall /> },
    { key: 'freecell', label: 'FreeCell', icon: <FreeCellIconSmall /> },
    { key: 'chess', label: 'Chess', icon: <ChessIconSmall /> },
  ],
  documents: [
    { key: 'resume', label: 'Resume.doc', icon: <FileIconSmall /> },
    { key: 'notepad', label: 'Resume.txt (Notepad)', icon: <NotepadIconSmall /> },
    ...(WORK_COMING_SOON ? [] : PROJECTS.map((p) => ({ key: p.id, label: `Case Study - ${p.name}`, icon: <FileIconSmall /> }))),
    { key: 'made', label: WORK_COMING_SOON ? 'Projects (coming soon)' : 'Projects Overview', icon: <FileIconSmall /> },
  ],
  settings: [
    { key: 'controlPanel', label: 'Control Panel', icon: <ControlPanelIconSmall /> },
    { key: 'taskbar', label: 'Taskbar & Start Menu...', icon: <TaskbarIconSmall /> },
  ],
  themes: [
    { theme: THEMES.GAMING, key: 'theme-gaming', label: 'Super Naveen (Game)', icon: <ProgramIconSmall /> },
    { theme: THEMES.EDITORIAL, key: 'theme-editorial', label: 'Futuristic', icon: <ProgramIconSmall /> },
    { theme: THEMES.DESIGNFILE, key: 'theme-designfile', label: 'Design File', icon: <ProgramIconSmall /> },
    { theme: THEMES.SCROLL3D, key: 'theme-scroll3d', label: '3D Scroll', icon: <ProgramIconSmall /> },
  ],
  find: [
    { key: 'made', label: 'Files or Folders...', icon: <FolderIconSmall /> },
  ],
};

export default function StartMenu({ isOpen, onClose, onSelectItem, showBanner = true }) {
  const { playSound } = useSound();
  const { setTheme } = useTheme();
  const [activeSubmenu, setActiveSubmenu] = useState(null);
  const [highlightedIndex, setHighlightedIndex] = useState(null);
  const [highlightedSubIndex, setHighlightedSubIndex] = useState(null);
  const menuRef = useRef(null);
  const submenuRef = useRef(null);
  const [submenuTop, setSubmenuTop] = useState(0);

  // Open each flyout level with its row, moved up when it would run past the taskbar
  useLayoutEffect(() => {
    const flyout = submenuRef.current;
    const row = document.getElementById(`menu-item-${activeSubmenu}`);
    if (!flyout || !row) return;
    const listTop = flyout.parentElement.getBoundingClientRect().top;
    const lowest = menuRef.current.getBoundingClientRect().bottom - flyout.offsetHeight - listTop;
    setSubmenuTop(Math.max(4 - listTop, Math.min(row.offsetTop - 2, lowest)));
  }, [activeSubmenu]);

  useEffect(() => {
    if (!isOpen) {
      setActiveSubmenu(null);
      setHighlightedIndex(null);
      setHighlightedSubIndex(null);
      return;
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        if (activeSubmenu) {
          setActiveSubmenu(null);
          setHighlightedSubIndex(null);
        } else {
          if (onClose) onClose();
        }
        return;
      }

      const actionableIndices = MAIN_ITEMS.map((item, idx) => (!item.isSeparator ? idx : null)).filter(
        (i) => i !== null
      );

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (activeSubmenu && SUBMENUS[activeSubmenu]) {
          const subLen = SUBMENUS[activeSubmenu].length;
          setHighlightedSubIndex((prev) => (prev === null || prev >= subLen - 1 ? 0 : prev + 1));
        } else {
          setHighlightedIndex((prev) => {
            if (prev === null) return actionableIndices[0];
            const currentPos = actionableIndices.indexOf(prev);
            const nextPos = (currentPos + 1) % actionableIndices.length;
            const nextIdx = actionableIndices[nextPos];
            const item = MAIN_ITEMS[nextIdx];
            if (item && item.hasSubmenu) {
              setActiveSubmenu(item.key);
              setHighlightedSubIndex(null);
            } else {
              setActiveSubmenu(null);
            }
            return nextIdx;
          });
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (activeSubmenu && SUBMENUS[activeSubmenu]) {
          const subLen = SUBMENUS[activeSubmenu].length;
          setHighlightedSubIndex((prev) => (prev === null || prev <= 0 ? subLen - 1 : prev - 1));
        } else {
          setHighlightedIndex((prev) => {
            if (prev === null) return actionableIndices[actionableIndices.length - 1];
            const currentPos = actionableIndices.indexOf(prev);
            const nextPos = (currentPos - 1 + actionableIndices.length) % actionableIndices.length;
            const nextIdx = actionableIndices[nextPos];
            const item = MAIN_ITEMS[nextIdx];
            if (item && item.hasSubmenu) {
              setActiveSubmenu(item.key);
              setHighlightedSubIndex(null);
            } else {
              setActiveSubmenu(null);
            }
            return nextIdx;
          });
        }
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (!activeSubmenu && highlightedIndex !== null) {
          const item = MAIN_ITEMS[highlightedIndex];
          if (item && item.hasSubmenu && SUBMENUS[item.key]) {
            setActiveSubmenu(item.key);
            setHighlightedSubIndex(0);
          }
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (activeSubmenu) {
          setActiveSubmenu(null);
          setHighlightedSubIndex(null);
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (activeSubmenu && highlightedSubIndex !== null && SUBMENUS[activeSubmenu]) {
          const subItem = SUBMENUS[activeSubmenu][highlightedSubIndex];
          if (subItem) handleItemClick(subItem.key);
        } else if (highlightedIndex !== null) {
          const item = MAIN_ITEMS[highlightedIndex];
          if (item && !item.isSeparator) {
            handleItemClick(item.key);
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, activeSubmenu, highlightedIndex, highlightedSubIndex, onClose]);

  if (!isOpen) return null;

  const handleItemClick = (key) => {
    const picked = SUBMENUS.themes.find((t) => t.key === key);
    if (picked) {
      playSound('logoff');
      onClose?.();
      setTimeout(() => setTheme(picked.theme), 700);
      return;
    }
    playSound('ding');
    if (onSelectItem) onSelectItem(key);
    if (onClose) onClose();
  };

  const itemStyle = {
    alignSelf: 'stretch',
    paddingTop: '5px',
    paddingBottom: '5px',
    paddingLeft: '6px',
    paddingRight: '12px',
    overflow: 'hidden',
    justifyContent: 'space-between',
    alignItems: 'center',
    display: 'flex',
    cursor: 'pointer',
    userSelect: 'none',
    boxSizing: 'border-box',
    minHeight: '24px',
  };

  const labelStyle = {
    flex: '1 1 0',
    marginLeft: '6px',
    color: 'black',
    fontSize: '12px',
    fontFamily: "'MS W98 UI', 'Segoe UI', Tahoma, sans-serif",
    fontWeight: 400,
    wordWrap: 'break-word',
    whiteSpace: 'nowrap',
  };

  return (
    <div
      ref={menuRef}
      id="start-menu"
      data-layer="start-menu"
      className="StartMenu"
      style={{
        boxSizing: 'border-box',
        width: '200px',
        padding: '3px',
        left: '2px',
        bottom: '28px',
        position: 'fixed',
        background: '#C0C0C0',
        boxShadow:
          '1px 1px 0px white inset, -1px -1px 0px black inset, 2px 2px 0px #DFDFDF inset, -2px -2px 0px #808080 inset',
        overflow: 'visible',
        justifyContent: 'flex-start',
        alignItems: 'stretch',
        display: 'inline-flex',
        zIndex: 10002,
        userSelect: 'none',
      }}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Brand Strip: Matches exact Naveen 96 reference */}
      {showBanner && <div
        data-layer="brand-strip"
        className="BrandStrip"
        style={{
          width: '21px',
          alignSelf: 'stretch',
          position: 'relative',
          background: 'linear-gradient(180deg, #000080 0%, #000046 100%)',
          overflow: 'hidden',
          flexShrink: 0,
          minHeight: '197px',
        }}
      >
        <div
          data-layer="Naveen"
          className="Naveen"
          style={{
            position: 'absolute',
            bottom: '8px',
            left: '17px',
            transform: 'rotate(-90deg)',
            transformOrigin: 'bottom left',
            color: '#AAAAAA',
            fontSize: '13px',
            fontFamily: "'MS W98 UI', 'Segoe UI', Tahoma, sans-serif",
            fontWeight: 700,
            whiteSpace: 'nowrap',
          }}
        >
          Naveen
        </div>
        <div
          data-layer="96"
          style={{
            position: 'absolute',
            bottom: '76px',
            left: '17px',
            transform: 'rotate(-90deg)',
            transformOrigin: 'bottom left',
            color: 'white',
            fontSize: '15px',
            fontFamily: "'MS W98 UI', 'Segoe UI', Tahoma, sans-serif",
            fontWeight: 700,
            whiteSpace: 'nowrap',
          }}
        >
          96
        </div>
      </div>}

      {/* Main Menu Items */}
      <div
        data-layer="menu-items"
        className="MenuItems"
        style={{
          flex: '1 1 0',
          alignSelf: 'stretch',
          paddingTop: '2px',
          paddingBottom: '2px',
          overflow: 'visible',
          flexDirection: 'column',
          justifyContent: 'flex-start',
          alignItems: 'flex-start',
          display: 'flex',
          position: 'relative',
        }}
      >
        {MAIN_ITEMS.map((item, idx) => {
          if (item.isSeparator) {
            return (
              <div
                key={`sep-${idx}`}
                data-layer="separator"
                className="Separator"
                style={{
                  alignSelf: 'stretch',
                  paddingLeft: '4px',
                  paddingRight: '4px',
                  paddingTop: '3px',
                  paddingBottom: '3px',
                  overflow: 'hidden',
                  flexDirection: 'column',
                  display: 'flex',
                }}
              >
                <div style={{ height: '1px', background: '#808080' }} />
                <div style={{ height: '1px', background: 'white' }} />
              </div>
            );
          }

          const isHighlighted = highlightedIndex === idx || activeSubmenu === item.key;

          return (
            <div
              key={item.key}
              id={`menu-item-${item.key}`}
              data-layer={`menu-item-${item.key}`}
              className={`MenuItem${item.key.charAt(0).toUpperCase() + item.key.slice(1)} menu-item-hover ${
                isHighlighted ? 'is-selected' : ''
              }`}
              style={itemStyle}
              role="menuitem"
              tabIndex={0}
              aria-haspopup={item.hasSubmenu ? 'menu' : undefined}
              aria-expanded={item.hasSubmenu ? activeSubmenu === item.key : undefined}
              onClick={(e) => {
                if (item.hasSubmenu) {
                  e.stopPropagation();
                  setActiveSubmenu(item.key);
                  setHighlightedSubIndex(null);
                  return;
                }
                handleItemClick(item.key);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  if (item.hasSubmenu) {
                    setActiveSubmenu(item.key);
                    setHighlightedSubIndex(0);
                  } else {
                    handleItemClick(item.key);
                  }
                }
              }}
              onMouseEnter={() => {
                if (typeof window !== 'undefined' && window.innerWidth <= 768) return;
                setHighlightedIndex(idx);
                if (item.hasSubmenu) {
                  setActiveSubmenu(item.key);
                  setHighlightedSubIndex(null);
                } else {
                  setActiveSubmenu(null);
                  setHighlightedSubIndex(null);
                }
              }}
            >
              <div
                style={{
                  width: '16px',
                  height: '16px',
                  position: 'relative',
                  flexShrink: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {item.icon}
              </div>
              <div style={labelStyle}>{item.label}</div>
              {item.hasSubmenu ? (
                <div
                  style={{
                    color: 'black',
                    fontSize: '12px',
                    fontFamily: "'MS W98 UI', Tahoma, sans-serif",
                    lineHeight: '1',
                  }}
                >
                  ▶
                </div>
              ) : null}
            </div>
          );
        })}

        {/* Submenu Flyout */}
        {activeSubmenu && SUBMENUS[activeSubmenu] && (
          <div
            ref={submenuRef}
            id={`submenu-${activeSubmenu}`}
            className="StartSubmenu"
            style={{
              position: 'absolute',
              left: '100%',
              top: `${submenuTop}px`,
              minWidth: '170px',
              maxHeight: 'calc(100vh - 36px)',
              overflowY: 'auto',
              background: '#C0C0C0',
              boxShadow:
                '1px 1px 0px white inset, -1px -1px 0px black inset, 2px 2px 0px #DFDFDF inset, -2px -2px 0px #808080 inset',
              padding: '2px',
              zIndex: 10005,
              display: 'flex',
              flexDirection: 'column',
              boxSizing: 'border-box',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {typeof window !== 'undefined' && window.innerWidth <= 768 && (
              <button
                type="button"
                className="submenu-item submenu-back-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveSubmenu(null);
                  setHighlightedSubIndex(null);
                }}
                style={{
                  padding: '6px 12px 6px 6px',
                  display: 'flex',
                  alignItems: 'center',
                  cursor: 'pointer',
                  minHeight: '32px',
                  boxSizing: 'border-box',
                  gap: '6px',
                  border: 'none',
                  borderBottom: '1px solid #808080',
                  background: '#DFDFDF',
                  fontSize: '12px',
                  fontWeight: 700,
                  color: '#000000',
                  textAlign: 'left',
                  width: '100%',
                }}
              >
                ← Back
              </button>
            )}
            {SUBMENUS[activeSubmenu].map((subItem, sIdx) => {
              const isSubHighlighted = highlightedSubIndex === sIdx;
              return (
                <div
                  key={`${subItem.key}-${sIdx}`}
                  id={`subitem-${subItem.key}`}
                  className={`submenu-item ${isSubHighlighted ? 'is-selected' : ''}`}
                  style={{
                    padding: '4px 12px 4px 6px',
                    display: 'flex',
                    justifyContent: 'flex-start',
                    alignItems: 'center',
                    cursor: 'pointer',
                    minHeight: '24px',
                    boxSizing: 'border-box',
                    gap: '6px',
                  }}
                  onClick={() => handleItemClick(subItem.key)}
                  onMouseEnter={() => setHighlightedSubIndex(sIdx)}
                >
                  <div
                    style={{
                      width: '16px',
                      height: '16px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {subItem.icon}
                  </div>
                  <span
                    style={{
                      fontSize: '12px',
                      fontFamily: "'MS W98 UI', 'Segoe UI', Tahoma, sans-serif",
                      color: 'black',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {subItem.label}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
