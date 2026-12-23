import React from 'react';

/**
 * Super Naveen Bros. // Gaming Theme
 * Powered by FullScreenMario-JSON Engine with Indian Theme Pack (Goa 1-1).
 * Strict adherence: no em or en dashes in this file.
 */
export default function GamingTheme() {
  return (
    <div style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', overflow: 'hidden', background: '#000', zIndex: 9999 }}>
      <iframe
        src="/fullscreen-mario/mario.html"
        title="Naveen Portfolio: Goa 1-1"
        style={{ width: '100%', height: '100%', border: 'none', display: 'block' }}
        allow="autoplay"
      />
    </div>
  );
}
