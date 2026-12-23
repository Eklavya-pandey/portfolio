import React, { useState } from 'react';
import FigmaMenu from './FigmaMenu';
import { FigmaMark, FileIcon, AssetsIcon, VariablesIcon } from './figmaIcons';

const VIEWS = [
  { id: 'file', label: 'File', Icon: FileIcon },
  { id: 'assets', label: 'Assets', Icon: AssetsIcon },
  { id: 'variables', label: 'Variables', Icon: VariablesIcon }
];

export default function LeftIconRail({ activeView = 'file', onViewChange, isLogoScaled = false, mainMenu }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <aside className="df-icon-rail" aria-label="Navigation bar">
      <div className="df-rail-logo-wrap">
        <button
          type="button"
          className={`df-rail-logo ${isLogoScaled ? 'scaled' : ''} ${isMenuOpen ? 'open' : ''}`}
          onClick={() => setIsMenuOpen((v) => !v)}
          title="Main menu"
          aria-label="Main menu"
          aria-haspopup="menu"
          aria-expanded={isMenuOpen}
        >
          <FigmaMark />
        </button>
        {isMenuOpen && <FigmaMenu items={mainMenu} onClose={() => setIsMenuOpen(false)} label="Main menu" />}
      </div>

      {VIEWS.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          className={`df-rail-btn ${activeView === id ? 'active' : ''}`}
          onClick={() => onViewChange && onViewChange(id)}
          aria-pressed={activeView === id}
        >
          <span className="df-rail-icon"><Icon /></span>
          <span className="df-rail-label">{label}</span>
        </button>
      ))}
    </aside>
  );
}
