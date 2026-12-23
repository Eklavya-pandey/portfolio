import React, { useState, useEffect } from 'react';
import { gamingAudio } from '../audio/gamingAudio';

/**
 * Authentic 1985 NES Top HUD Overlay
 * Strict adherence: no em or en dashes in this file.
 */
export default function MarioHUD({
  score = 0,
  coins = 6,
  world = 'GOA 1-1',
  unlockedCount = 0,
  isSunset = false,
  onToggleSunset,
  isMuted = false,
  onToggleSound,
  onOpenRecruiter,
  onOpenCaseStudies,
  onReturnTitle,
  isTitleScreen = false
}) {
  const [timeStr, setTimeStr] = useState('OPEN TO WORK');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const clockStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
      setTimeStr(`${clockStr} IST`);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const displayScore = isTitleScreen
    ? (typeof score === 'string' ? score : '05Y-24P')
    : (score === 0 ? '05Y-24P' : String(score).padStart(6, '0'));

  const displayCoins = String(coins).padStart(2, '0');

  return (
    <header className="mario-hud">
      {/* 4 HUD Columns */}
      <div className="mario-hud-left">
        {/* NAVEEN + EXP / PROJECTS SCORE */}
        <div className="mario-hud-col">
          <span className="mario-hud-label">NAVEEN</span>
          <span className="mario-hud-val">{displayScore}</span>
        </div>

        {/* CASE STUDIES COIN COUNTER */}
        <div className="mario-hud-col mario-coin-col">
          <span className="mario-hud-label">&nbsp;</span>
          <span className="mario-hud-val">
            <span className="mario-coin-icon-pulse"></span>
            x{displayCoins}
          </span>
        </div>

        {/* WORLD -> GOA 1-1 */}
        <div className="mario-hud-col">
          <span className="mario-hud-label">WORLD</span>
          <span className="mario-hud-val">{world}</span>
        </div>

        {/* TIME -> OPEN TO WORK / LIVE CLOCK */}
        <div className="mario-hud-col">
          <span className="mario-hud-label">TIME</span>
          <div className="mario-hud-val time-val">
            <span className="green-live-dot"></span>
            <span>{isTitleScreen ? 'OPEN TO WORK' : timeStr}</span>
          </div>
        </div>
      </div>

      {/* Top-Right Utility Controls */}
      <div className="mario-hud-actions">
        {!isTitleScreen && onReturnTitle && (
          <button
            type="button"
            className="mario-hud-btn"
            onClick={() => {
              gamingAudio.playBump();
              onReturnTitle();
            }}
            title="Return to Title Screen"
          >
            🏠 TITLE
          </button>
        )}

        {onOpenCaseStudies && (
          <button
            type="button"
            className="mario-hud-btn mario-hud-btn-orange"
            onClick={() => {
              gamingAudio.playPowerupSpawn();
              onOpenCaseStudies();
            }}
            title="View Fintech Case Studies"
          >
            💼 WORK ({unlockedCount}/6)
          </button>
        )}

        <a
          href="/fullscreen-mario/mario.html"
          target="_blank"
          rel="noreferrer"
          className="mario-hud-btn"
          title="Play FullScreenMario JSON Engine"
          style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}
        >
          🎮 FSM ENGINE
        </a>

        <button
          type="button"
          className="mario-hud-btn"
          onClick={() => {
            gamingAudio.playBump();
            if (onToggleSunset) onToggleSunset();
          }}
          title="Toggle Goa Sunset / Classic Sky"
        >
          {isSunset ? '☀️ NOON' : '🌅 SUNSET'}
        </button>

        <button
          type="button"
          className="mario-hud-btn"
          onClick={() => {
            if (onToggleSound) onToggleSound();
          }}
          title="Toggle 8-bit Sound"
        >
          {isMuted ? '🔇 MUTED' : '🔊 SFX'}
        </button>

        <button
          type="button"
          className="mario-hud-btn mario-hud-recruiter-btn"
          onClick={() => {
            gamingAudio.playPowerupSpawn();
            if (onOpenRecruiter) onOpenRecruiter();
          }}
          title="Direct Portfolio Dossier for Recruiters"
        >
          📋 RECRUITER
        </button>
      </div>
    </header>
  );
}
