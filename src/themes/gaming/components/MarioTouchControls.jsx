import React from 'react';

/**
 * On-Screen Virtual NES Gamepad for Mobile & Touchscreens
 * Strict adherence: no em or en dashes in this file.
 */
export default function MarioTouchControls({ onVirtualKey }) {
  const handleTouch = (key, isPressed) => (e) => {
    e.preventDefault();
    if (onVirtualKey) {
      onVirtualKey(key, isPressed);
    }
  };

  return (
    <div className="mario-touch-controls">
      {/* Directional Pad Left */}
      <div className="mario-touch-dpad">
        <button
          type="button"
          className="dpad-btn dpad-left"
          onTouchStart={handleTouch('left', true)}
          onTouchEnd={handleTouch('left', false)}
          onMouseDown={handleTouch('left', true)}
          onMouseUp={handleTouch('left', false)}
          aria-label="Move Left"
        >
          ◀
        </button>

        <button
          type="button"
          className="dpad-btn dpad-down"
          onTouchStart={handleTouch('down', true)}
          onTouchEnd={handleTouch('down', false)}
          onMouseDown={handleTouch('down', true)}
          onMouseUp={handleTouch('down', false)}
          aria-label="Crouch or Enter Pipe"
        >
          ▼
        </button>

        <button
          type="button"
          className="dpad-btn dpad-right"
          onTouchStart={handleTouch('right', true)}
          onTouchEnd={handleTouch('right', false)}
          onMouseDown={handleTouch('right', true)}
          onMouseUp={handleTouch('right', false)}
          aria-label="Move Right"
        >
          ▶
        </button>
      </div>

      {/* Action Buttons Right (A: Jump, B: Sprint) */}
      <div className="mario-touch-actions">
        <button
          type="button"
          className="mario-action-btn btn-b"
          onTouchStart={handleTouch('sprint', true)}
          onTouchEnd={handleTouch('sprint', false)}
          onMouseDown={handleTouch('sprint', true)}
          onMouseUp={handleTouch('sprint', false)}
          aria-label="Sprint"
        >
          <span className="btn-letter">B</span>
          <span className="btn-sub">RUN</span>
        </button>

        <button
          type="button"
          className="mario-action-btn btn-a"
          onTouchStart={handleTouch('jump', true)}
          onTouchEnd={handleTouch('jump', false)}
          onMouseDown={handleTouch('jump', true)}
          onMouseUp={handleTouch('jump', false)}
          aria-label="Jump"
        >
          <span className="btn-letter">A</span>
          <span className="btn-sub">JUMP</span>
        </button>
      </div>
    </div>
  );
}

