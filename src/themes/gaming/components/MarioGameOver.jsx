import React from 'react';
import { gamingAudio } from '../audio/gamingAudio';

/**
 * 8-Bit Game Over Screen
 * Turns game over into an opportunity: "LET'S TALK"
 * Strict adherence: no em or en dashes in this file.
 */
export default function MarioGameOver({
  onRestart,
  onOpenContact,
  onOpenRecruiter
}) {
  return (
    <div className="mario-modal-backdrop">
      <div className="mario-gameover-box">
        <h1 className="mario-gameover-title">GAME OVER</h1>

        <div className="mario-gameover-divider"></div>

        <div className="mario-gameover-message">
          <h2 className="talk-headline">LET'S TALK</h2>
          <p className="talk-sub">
            Naveen Kumar Pandey is available for Product Designer and Lead UX roles.
          </p>
          <div className="talk-highlights">
            <span className="talk-badge">5 Years Experience</span>
            <span className="talk-badge">Fintech & Web Specialist</span>
            <span className="talk-badge">Based in Goa</span>
          </div>
        </div>

        <div className="mario-gameover-actions">
          <button
            type="button"
            className="mario-btn mario-btn-primary"
            onClick={() => {
              gamingAudio.playCoin();
              onOpenContact();
            }}
          >
            ✉ HIRE NAVEEN / CONTACT
          </button>

          <a
            href="/assets/Naveen_Pandey_CV.pdf"
            download="Naveen_Pandey_CV.pdf"
            className="mario-btn mario-btn-secondary"
            onClick={() => gamingAudio.playPowerup()}
          >
            📥 DOWNLOAD CV
          </a>

          <button
            type="button"
            className="mario-btn mario-btn-outline"
            onClick={() => {
              gamingAudio.playJump();
              onRestart();
            }}
          >
            ↺ PLAY AGAIN (LEVEL 1-1)
          </button>

          <button
            type="button"
            className="mario-btn mario-btn-ghost"
            onClick={() => {
              gamingAudio.playCursor();
              onOpenRecruiter();
            }}
          >
            📋 VIEW FULL PORTFOLIO (RECRUITER)
          </button>
        </div>
      </div>
    </div>
  );
}

