import React, { useState } from 'react';
import FigmaMenu from './FigmaMenu';
import {
  MoveIcon,
  HandIcon,
  FrameIcon,
  RectIcon,
  PenIcon,
  TextIcon,
  CommentIcon,
  ActionsIcon,
  DevIcon,
  ChevronIcon
} from './figmaIcons';

function Tool({ Icon, label, shortcut, isActive, onClick }) {
  return (
    <button
      type="button"
      className={`df-tool-btn ${isActive ? 'active' : ''}`}
      onClick={onClick}
      title={shortcut ? `${label} (${shortcut})` : label}
      aria-label={label}
      aria-pressed={isActive}
    >
      <Icon />
    </button>
  );
}

export default function Toolbar({
  activeTool = 'select',
  onToolChange,
  isEditMode = false,
  isDevMode = false,
  onToggleDevMode,
  onOpenActions,
  onAskToEdit,
  askToEditStatus = 'idle' // 'idle' | 'sending' | 'sent'
}) {
  const [isMoveMenuOpen, setIsMoveMenuOpen] = useState(false);
  const pick = (tool) => () => onToolChange && onToolChange(tool);
  const isHand = activeTool === 'hand';

  return (
    <div className="df-floating-bottom-container" role="region" aria-label="Toolbar">
      <div className="df-bottom-toolbar" role="toolbar" aria-label="Tools">
        <div className="df-tool-group">
          <Tool
            Icon={isHand ? HandIcon : MoveIcon}
            label={isHand ? 'Hand tool' : 'Move'}
            shortcut={isHand ? 'H' : 'V'}
            isActive={isHand || activeTool === 'select'}
            onClick={pick(isHand ? 'hand' : 'select')}
          />
          <button
            type="button"
            className="df-tool-chevron"
            onClick={() => setIsMoveMenuOpen((v) => !v)}
            aria-label="Move tools"
            aria-haspopup="menu"
            aria-expanded={isMoveMenuOpen}
          >
            <ChevronIcon />
          </button>
          {isMoveMenuOpen && (
            <FigmaMenu
              className="above"
              label="Move tools"
              onClose={() => setIsMoveMenuOpen(false)}
              items={[
                { label: 'Move', shortcut: 'V', checked: activeTool === 'select', action: pick('select') },
                { label: 'Hand tool', shortcut: 'H', checked: isHand, action: pick('hand') }
              ]}
            />
          )}
        </div>

        {isEditMode && (
          <>
            <Tool Icon={FrameIcon} label="Frame" shortcut="F" isActive={activeTool === 'frame'} onClick={pick('frame')} />
            <Tool Icon={RectIcon} label="Rectangle" shortcut="R" isActive={activeTool === 'shape'} onClick={pick('shape')} />
            <Tool Icon={PenIcon} label="Pen" shortcut="P" isActive={activeTool === 'pen'} onClick={pick('pen')} />
            <Tool Icon={TextIcon} label="Text" shortcut="T" isActive={activeTool === 'text'} onClick={pick('text')} />
          </>
        )}

        <Tool Icon={CommentIcon} label="Comment" shortcut="C" isActive={activeTool === 'comment'} onClick={pick('comment')} />
        <Tool Icon={ActionsIcon} label="Actions" shortcut="⌘K" isActive={false} onClick={onOpenActions} />

        <div className="df-toolbar-divider" />

        <button
          type="button"
          className={`df-dev-switch ${isDevMode ? 'on' : ''}`}
          role="switch"
          aria-checked={isDevMode}
          onClick={onToggleDevMode}
          title="Dev Mode (Shift+D)"
          aria-label="Dev Mode"
        >
          <span className="df-dev-knob"><DevIcon /></span>
        </button>

        {!isEditMode && (
          <>
            <div className="df-toolbar-divider" />
            <button
              type="button"
              className="df-toolbar-ask-btn"
              onClick={onAskToEdit}
              disabled={askToEditStatus !== 'idle'}
            >
              {askToEditStatus === 'sending'
                ? 'Sending request...'
                : askToEditStatus === 'sent'
                  ? 'Request sent to Naveen'
                  : 'Ask to edit'}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
