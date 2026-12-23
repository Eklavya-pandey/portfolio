import React from 'react';
import { WORK_COMING_SOON } from '../../data/workStatus';
import './gaming.css';

/**
 * Super Naveen Bros. // Gaming Theme
 * Powered by FullScreenMario-JSON Engine with Indian Theme Pack (Goa 1-1).
 * Strict adherence: no em or en dashes in this file.
 *
 * The game is always played sideways on phones and tablets. Held upright, gaming.css turns
 * the frame by 90 degrees, so it also works when the phone's rotation is locked.
 */
export default function GamingTheme() {
  return (
    <div className="gaming-stage">
      <div className="gaming-stage__area">
        <iframe
          className="gaming-stage__frame"
          src={`/fullscreen-mario/mario.html${WORK_COMING_SOON ? '' : '?work=ready'}`}
          title="Naveen Portfolio: Goa 1-1"
          allow="autoplay; fullscreen"
        />
        <span className="gaming-stage__safe" aria-hidden="true" />
        <p className="gaming-stage__turn">TURN SIDEWAYS TO PLAY</p>
      </div>
    </div>
  );
}
