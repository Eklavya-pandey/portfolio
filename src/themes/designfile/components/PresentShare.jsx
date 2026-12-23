import React, { useState } from 'react';
import FigmaMenu from './FigmaMenu';
import { ChevronIcon, PlayIcon } from './figmaIcons';

/** Play button (opens "Present as") and Share, used by the right panel, the minimized UI and phones */
export default function PresentShare({ presentMenu, onShareFile, touch = false }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <div className="df-top-actions-cluster">
      <div className="df-present-wrap">
        <button
          type="button"
          className={`df-play-btn ${isOpen ? 'open' : ''}`}
          onClick={() => setIsOpen((v) => !v)}
          title="Present"
          aria-label="Present"
          aria-haspopup="menu"
          aria-expanded={isOpen}
        >
          <PlayIcon />
          <ChevronIcon />
        </button>
        {isOpen && (
          <FigmaMenu
            items={presentMenu}
            onClose={() => setIsOpen(false)}
            inline={touch}
            label="Present as"
            className="align-right"
          />
        )}
      </div>
      {onShareFile && (
        <button type="button" className="df-share-btn" onClick={onShareFile}>
          Share
        </button>
      )}
    </div>
  );
}
