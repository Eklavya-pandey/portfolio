import React from 'react';
import { gamingAudio } from '../audio/gamingAudio';

/**
 * 8-Bit Retro Project & Case Study Dialogue Box
 * Triggered when player hits a ? Block or Award Mushroom.
 * Strict adherence: no em or en dashes in this file.
 */
export default function MarioProjectModal({
  item,
  onClose,
  onOpenDeepDive
}) {
  if (!item) return null;

  const isMushroom = item.type === 'mushroom';
  const data = isMushroom ? item.award : item.project;

  return (
    <div className="mario-modal-backdrop" onClick={onClose}>
      <div className="mario-dialog-box" onClick={(e) => e.stopPropagation()}>
        {/* Header Ribbon */}
        <div className="mario-dialog-header">
          <span className="mario-dialog-icon">{isMushroom ? '🍄' : '⭐'}</span>
          <span className="mario-dialog-title">
            {isMushroom ? 'BONUS AWARD UNLOCKED' : 'PROJECT DISCOVERED'}
          </span>
          <button
            type="button"
            className="mario-dialog-close"
            onClick={() => {
              gamingAudio.playCursor();
              onClose();
            }}
          >
            ✕
          </button>
        </div>

        {/* Content Body */}
        <div className="mario-dialog-body">
          <h2 className="mario-project-title">{data.title}</h2>

          {!isMushroom && (
            <div className="mario-project-meta">
              <span className="meta-item">{data.company}</span>
              <span className="meta-sep">//</span>
              <span className="meta-item">{data.role}</span>
            </div>
          )}

          {!isMushroom && data.metric && (
            <div className="mario-metric-badge">
              <span className="metric-label">KEY IMPACT:</span>
              <span className="metric-val">{data.metric}</span>
            </div>
          )}

          <p className="mario-project-desc">{data.desc}</p>
        </div>

        {/* Action Buttons */}
        <div className="mario-dialog-actions">
          {!isMushroom && data.deepDiveKey && onOpenDeepDive && (
            <button
              type="button"
              className="mario-btn mario-btn-primary"
              onClick={() => {
                gamingAudio.playCoin();
                onOpenDeepDive(data.deepDiveKey);
              }}
            >
              ★ READ CASE STUDY
            </button>
          )}

          <button
            type="button"
            className="mario-btn mario-btn-secondary"
            onClick={() => {
              gamingAudio.playCursor();
              onClose();
            }}
          >
            RESUME GAME [ESC]
          </button>
        </div>
      </div>
    </div>
  );
}

