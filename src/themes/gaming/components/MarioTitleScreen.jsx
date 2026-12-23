import React, { useState, useEffect } from 'react';
import MarioHUD from './MarioHUD';
import { gamingAudio } from '../audio/gamingAudio';

/**
 * Authentic 1985 NES Title Screen Overlay
 * Ported directly from Argon with Naveen's Goa portfolio customizations.
 * Strict adherence: no em or en dashes in this file.
 */
export default function MarioTitleScreen({
  onStartGame,
  onOpenContact,
  onOpenRecruiter,
  isSunset = false,
  onToggleSunset,
  isMuted = false,
  onToggleSound
}) {
  const [selectedMenuIndex, setSelectedMenuIndex] = useState(0); // 0 = START, 1 = HIRE ME

  useEffect(() => {
    const handleKeyDown = (e) => {
      const code = e.code;
      if (code === 'ArrowUp' || code === 'KeyW' || code === 'ArrowDown' || code === 'KeyS') {
        setSelectedMenuIndex(prev => {
          const next = prev === 0 ? 1 : 0;
          gamingAudio.playBump();
          return next;
        });
      } else if (code === 'Enter' || code === 'Space') {
        e.preventDefault();
        activateMenuOption();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedMenuIndex]);

  const activateMenuOption = () => {
    if (selectedMenuIndex === 0) {
      gamingAudio.playCoin();
      onStartGame();
    } else {
      gamingAudio.playPowerupSpawn();
      onOpenContact();
    }
  };

  return (
    <div className={`mario-title-screen ${isSunset ? 'sunset-mode' : ''}`}>
      {/* 1985 NES Top HUD */}
      <MarioHUD
        score="05Y-24P"
        coins={6}
        world="GOA 1-1"
        isSunset={isSunset}
        onToggleSunset={onToggleSunset}
        isMuted={isMuted}
        onToggleSound={onToggleSound}
        onOpenRecruiter={onOpenRecruiter}
        isTitleScreen={true}
      />

      {/* Center Title Content */}
      <div className="mario-title-center">
        {/* Authentic 1985 NES Title Signboard */}
        <div className="nes-signboard">
          {/* 4 Corner Rivets */}
          <div className="box-rivet rivet-tl"></div>
          <div className="box-rivet rivet-tr"></div>
          <div className="box-rivet rivet-bl"></div>
          <div className="box-rivet rivet-br"></div>

          <div className="nes-title-text text-super">
            NAVEEN
          </div>
          <div className="nes-title-text text-bros">
            PORTFOLIO.
          </div>
        </div>

        {/* Copyright Line Aligned Right */}
        <div className="mario-copyright-line">
          ©1996 PRODUCT DESIGNER
        </div>

        {/* Interactive Menu with 8-bit Mushroom Cursor */}
        <div className="mario-menu-options">
          {/* Option 0: START (PLAY LEVEL) */}
          <button
            type="button"
            className="menu-option-btn"
            onMouseEnter={() => {
              setSelectedMenuIndex(0);
              gamingAudio.playBump();
            }}
            onClick={() => {
              setSelectedMenuIndex(0);
              activateMenuOption();
            }}
          >
            <span className="cursor-slot">
              {selectedMenuIndex === 0 && (
                <svg className="mushroom-cursor-svg" viewBox="0 0 16 16">
                  <path fill="#d82800" d="M4 1h8v1h2v2h1v6H1V4h1V2h2V1z"/>
                  <path fill="#fcd8a8" d="M5 2h2v2H5V2zm5 0h2v2h-2V2zM2 5h2v3H2V5zm10 0h2v3h-2V5zM4 10h8v4H4v-4z"/>
                  <path fill="#000000" d="M6 11h1v2H6v-2zm3 0h1v2H9v-2z"/>
                </svg>
              )}
            </span>
            <span>START (PLAY LEVEL)</span>
          </button>

          {/* Option 1: HIRE ME / CONTACT */}
          <button
            type="button"
            className="menu-option-btn"
            onMouseEnter={() => {
              setSelectedMenuIndex(1);
              gamingAudio.playBump();
            }}
            onClick={() => {
              setSelectedMenuIndex(1);
              activateMenuOption();
            }}
          >
            <span className="cursor-slot">
              {selectedMenuIndex === 1 && (
                <svg className="mushroom-cursor-svg" viewBox="0 0 16 16">
                  <path fill="#d82800" d="M4 1h8v1h2v2h1v6H1V4h1V2h2V1z"/>
                  <path fill="#fcd8a8" d="M5 2h2v2H5V2zm5 0h2v2h-2V2zM2 5h2v3H2V5zm10 0h2v3h-2V5zM4 10h8v4H4v-4z"/>
                  <path fill="#000000" d="M6 11h1v2H6v-2zm3 0h1v2H9v-2z"/>
                </svg>
              )}
            </span>
            <span>HIRE ME / CONTACT</span>
          </button>
        </div>

        {/* TOP- FINTECH UX Line */}
        <div className="mario-top-score-line">
          TOP- FINTECH UX
        </div>
      </div>

      {/* Scenery at Bottom (Ground, Church, Ghats, Goa Palm Trees, Beach Shack, Kurta Avatar, Kite) */}
      <div className="mario-title-scenery">
        {/* Drifting Patang Kite */}
        <div className="mario-title-kite">
          <svg viewBox="0 0 24 36" className="kite-svg">
            <polygon points="12,2 22,14 12,24 2,14" fill="#FF7A00" stroke="#1A0F0A" strokeWidth="1.5" />
            <polygon points="12,2 22,14 12,24" fill="#FFB300" />
            <line x1="12" y1="2" x2="12" y2="24" stroke="#1A0F0A" strokeWidth="1" />
            <path d="M2,14 Q12,8 22,14" stroke="#1A0F0A" strokeWidth="1" fill="none" />
            <polygon points="9,24 15,24 12,29" fill="#D62828" stroke="#1A0F0A" strokeWidth="1" />
            <path d="M12,29 Q6,33 10,36" stroke="#FFF1D0" strokeWidth="1" fill="none" />
          </svg>
        </div>

        {/* Goa Sunset Sun */}
        {isSunset && <div className="mario-title-sun"></div>}

        {/* Distant Arabian Sea Waves */}
        <div className="mario-title-ocean">
          <div className="mario-ocean-foam"></div>
        </div>

        {/* Whitewashed Goan Portuguese Church Gable */}
        <div className="mario-scenery-church">
          <div className="church-cross"></div>
          <div className="church-gable"></div>
          <div className="church-facade">
            <div className="church-door"></div>
          </div>
        </div>

        {/* Goa Palm Tree Left */}
        <div className="mario-scenery-palm palm-left">
          <div className="palm-trunk"></div>
          <div className="palm-fronds">
            <span className="frond f1"></span>
            <span className="frond f2"></span>
            <span className="frond f3"></span>
            <span className="frond f4"></span>
          </div>
          <div className="palm-coconuts">
            <span></span><span></span>
          </div>
        </div>

        {/* Pixel Naveen Avatar in Kurta & Indigo Dhoti/Jeans */}
        <div className="mario-title-mario">
          <svg className="mario-sprite-svg" viewBox="0 0 16 16">
            {/* Kurta & Cap */}
            <path fill="#D62828" d="M4 0h5v1H3v1h1v1h1v1h4V3h1V2h1V1h1V0H9V0z M3 7h3v1h-3z M9 7h3v1h-3z M2 8h4v1h-4z M8 8h4v1h-4z M2 9h4v1h-4z M8 9h4v1h-4z M2 10h2v1h-2z M10 10h2v1h-2z"/>
            {/* Hair, Mustache & Dark Shoes */}
            <path fill="#1A0F0A" d="M3 2h3v1H3z M2 3h1v1h1v1h2V4H3V3H2z M1 4h1v1h2v1H2V5H1z M1 5h1v1h1v1H1z M3 14h3v1h-3z M8 14h3v1h-3z M2 15h4v1h-4z M8 15h4v1h-4z"/>
            {/* Skin Tone */}
            <path fill="#FCD8A8" d="M6 2h3v1h1v1h2V3H9V2H6z M4 3h1v1h4V3h1v1h2V4h1v2h-1V5h-1v1h-1V5H9v1H6V5H5V4H4z M3 6h7v1H3z M2 10h1v3h-1z M11 10h1v3h-1z M1 11h2v1H1z M11 11h2v1h-2z"/>
            {/* Eyes */}
            <path fill="#1A0F0A" d="M9 2h1v1H9z M9 3h2v1H9z"/>
            {/* Indigo Pants / Dhoti */}
            <path fill="#2B2D8E" d="M5 7h3v1H5z M4 8h5v1H4z M4 9h6v1H4z M3 10h8v1H3z M2 11h10v1H2z M2 12h10v1H2z M3 13h3v1H3z M8 13h3v1H8z"/>
            {/* Golden Marigold Buttons */}
            <path fill="#FFB300" d="M4 10h1v1H4z M9 10h1v1H9z"/>
          </svg>
        </div>

        {/* Goa Beach Shack */}
        <div className="mario-beach-shack">
          <div className="shack-roof"></div>
          <div className="shack-base">
            <span className="shack-sign">GOA HQ</span>
          </div>
        </div>

        {/* Flowering Bougainvillea Bush Right */}
        <div className="mario-bushes">
          <span className="bush-bump b1">
            <span className="boug-blossom bg1"></span>
            <span className="boug-blossom bg2"></span>
          </span>
          <span className="bush-bump b2">
            <span className="boug-blossom bg3"></span>
            <span className="boug-blossom bg4"></span>
          </span>
          <span className="bush-bump b3">
            <span className="boug-blossom bg5"></span>
          </span>
        </div>

        {/* Goa Palm Tree Right */}
        <div className="mario-scenery-palm palm-right">
          <div className="palm-trunk"></div>
          <div className="palm-fronds">
            <span className="frond f1"></span>
            <span className="frond f2"></span>
            <span className="frond f3"></span>
            <span className="frond f4"></span>
          </div>
        </div>

        {/* Repeating Terracotta Mangalore Tile Ground Strip */}
        <div className="mario-ground-strip"></div>
      </div>
    </div>
  );
}
