import React, { useState } from 'react';
import { MinimizeIcon, MaximizeIcon, RestoreIcon, CloseIcon } from './Icons';

export default function WindowControls({
  isMaximized = false,
  onMinimize,
  onMaximize,
  onClose,
  showMinimize = true,
  showMaximize = true,
  allowMaximize = true,
  showClose = true,
}) {
  const [pressedBtn, setPressedBtn] = useState(null);

  const defaultBtnShadow =
    '2px 2px 0px #DFDFDF inset, -2px -2px 0px #7F7F7F inset, 1px 1px 0px white inset, -1px -1px 0px black inset';
  const pressedBtnShadow =
    '1px 1px 0px #000000 inset, -1px -1px 0px #FFFFFF inset, 2px 2px 0px #808080 inset, -2px -2px 0px #DFDFDF inset';

  const getStyle = (type, disabled = false) => ({
    width: '16px',
    height: '16px',
    padding: '0',
    background: '#C0C0C0',
    boxShadow: disabled ? defaultBtnShadow : (pressedBtn === type ? pressedBtnShadow : defaultBtnShadow),
    justifyContent: 'center',
    alignItems: 'center',
    display: 'flex',
    cursor: disabled ? 'default' : 'pointer',
    boxSizing: 'border-box',
    border: 'none',
    outline: 'none',
    flexShrink: 0,
  });

  return (
    <div
      className="WindowButtons"
      style={{ justifyContent: 'center', alignItems: 'center', gap: '2px', display: 'flex' }}
    >
      {showMinimize && (
        <button
          type="button"
          aria-label="Minimize window"
          className="ButtonWindowButton win-btn-minimize"
          style={getStyle('min')}
          onMouseDown={() => setPressedBtn('min')}
          onMouseUp={() => setPressedBtn(null)}
          onMouseLeave={() => setPressedBtn(null)}
          onTouchStart={() => setPressedBtn('min')}
          onTouchEnd={() => setPressedBtn(null)}
          onClick={(e) => {
            e.stopPropagation();
            if (onMinimize) onMinimize();
          }}
          title="Minimize"
        >
          <span className="UtillityIcons" style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
            <MinimizeIcon />
          </span>
        </button>
      )}

      {showMaximize && (
        <button
          type="button"
          disabled={!allowMaximize}
          aria-label={isMaximized ? 'Restore window' : 'Maximize window'}
          className={`ButtonWindowButton win-btn-maximize ${!allowMaximize ? 'disabled' : ''}`}
          style={getStyle('max', !allowMaximize)}
          onMouseDown={() => {
            if (allowMaximize) setPressedBtn('max');
          }}
          onMouseUp={() => setPressedBtn(null)}
          onMouseLeave={() => setPressedBtn(null)}
          onTouchStart={() => {
            if (allowMaximize) setPressedBtn('max');
          }}
          onTouchEnd={() => setPressedBtn(null)}
          onClick={(e) => {
            e.stopPropagation();
            if (allowMaximize && onMaximize) onMaximize();
          }}
          title={allowMaximize ? (isMaximized ? 'Restore' : 'Maximize') : ''}
        >
          <span className="UtillityIcons" style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
            {isMaximized ? <RestoreIcon /> : <MaximizeIcon fill={allowMaximize ? 'black' : '#808080'} />}
          </span>
        </button>
      )}

      {showClose && (
        <button
          type="button"
          aria-label="Close window"
          className="ButtonWindowButton win-btn-close"
          style={getStyle('close')}
          onMouseDown={() => setPressedBtn('close')}
          onMouseUp={() => setPressedBtn(null)}
          onMouseLeave={() => setPressedBtn(null)}
          onTouchStart={() => setPressedBtn('close')}
          onTouchEnd={() => setPressedBtn(null)}
          onClick={(e) => {
            e.stopPropagation();
            if (onClose) onClose();
          }}
          title="Close"
        >
          <span className="UtillityIcons" style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
            <CloseIcon />
          </span>
        </button>
      )}
    </div>
  );
}
