import React from 'react';
import { gamingAudio } from '../audio/gamingAudio';

/**
 * Retro NES Pause Menu
 * Strict adherence: no em or en dashes in this file.
 */
export default function MarioPauseMenu({
  onResume,
  onRestartLevel,
  onSelectLevel,
  currentLevel = '1-1',
  isSunset = false,
  onToggleSunset,
  isMuted = false,
  onToggleSound,
  onOpenRecruiter,
  onQuitTitle
}) {
  return (
    <div className="mario-modal-backdrop" onClick={onResume}>
      <div className="mario-pause-box" onClick={(e) => e.stopPropagation()}>
        <div className="mario-pause-header">
          <span className="mario-pause-title">PAUSED</span>
        </div>

        <div className="mario-pause-menu-list">
          <button
            type="button"
            className="mario-pause-btn"
            onClick={() => {
              gamingAudio.playCursor();
              onResume();
            }}
          >
            ▶ RESUME GAME
          </button>

          <button
            type="button"
            className="mario-pause-btn"
            onClick={() => {
              gamingAudio.playCursor();
              onRestartLevel();
            }}
          >
            ↺ RESTART LEVEL
          </button>

          {/* Level Switcher */}
          <div className="mario-pause-level-group">
            <span className="level-group-label">WARP ZONE:</span>
            <div className="level-btn-row">
              <button
                type="button"
                className={`level-pill ${currentLevel === '1-1' ? 'active' : ''}`}
                onClick={() => {
                  gamingAudio.playPipe();
                  onSelectLevel('1-1');
                }}
              >
                1-1 EXP
              </button>
              <button
                type="button"
                className={`level-pill ${currentLevel === '1-2' ? 'active' : ''}`}
                onClick={() => {
                  gamingAudio.playPipe();
                  onSelectLevel('1-2');
                }}
              >
                1-2 PROJ
              </button>
              <button
                type="button"
                className={`level-pill ${currentLevel === '1-3' ? 'active' : ''}`}
                onClick={() => {
                  gamingAudio.playPipe();
                  onSelectLevel('1-3');
                }}
              >
                1-3 SKILLS
              </button>
            </div>
          </div>

          <button
            type="button"
            className="mario-pause-btn"
            onClick={() => {
              gamingAudio.playCursor();
              onToggleSunset();
            }}
          >
            {isSunset ? '☀️ SKY: NOON BLUE' : '🌅 SKY: GOA SUNSET'}
          </button>

          <button
            type="button"
            className="mario-pause-btn"
            onClick={() => {
              onToggleSound();
            }}
          >
            {isMuted ? '🔇 SOUND: OFF' : '🔊 SOUND: ON'}
          </button>

          <button
            type="button"
            className="mario-pause-btn mario-recruiter-highlight"
            onClick={() => {
              gamingAudio.playCursor();
              onOpenRecruiter();
            }}
          >
            📋 RECRUITER MODE (SKIP GAME)
          </button>

          <button
            type="button"
            className="mario-pause-btn"
            onClick={() => {
              gamingAudio.playCursor();
              onQuitTitle();
            }}
          >
            ← TITLE SCREEN
          </button>
        </div>
      </div>
    </div>
  );
}

