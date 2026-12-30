import React from 'react';
import './caseShots.css';

/* The pictures of a case study, the same idea in every theme: the main screens large, the rest as a row of small tiles.
   A phone gets the tiles as a row to swipe. frame(page) draws one picture in the style of the theme. */
export function CaseShots({ pages, frame, className = '' }) {
  const large = pages.filter((p) => p.large);
  const tiles = pages.filter((p) => !p.large);
  return (
    <div className={`case-shots ${className}`}>
      {large.map((p) => <div key={p.src} className="case-large">{frame(p)}</div>)}
      {tiles.length > 0 && (
        <div className="case-tiles" style={{ '--tiles': tiles.length }}>
          {tiles.map((p) => <div key={p.src} className="case-tile">{frame(p)}</div>)}
        </div>
      )}
    </div>
  );
}

/* What it was made with */
export function CaseTools({ tools, className = '' }) {
  return (
    <ul className={`case-tools ${className}`}>
      {tools.map((t) => <li key={t.name}><b>{t.name}</b><span>{t.use}</span></li>)}
    </ul>
  );
}
