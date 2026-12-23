import React, { useState } from 'react';
import { portfolioData } from '../../../data/portfolioData';
import { useTheme, THEMES } from '../../../context/ThemeContext';
import { gamingAudio } from '../audio/gamingAudio';

export const FINTECH_CASE_STUDIES = [
  {
    id: 1,
    tag: "FINTECH PAYMENTS",
    title: "UPI 2.0 One-Tap Checkout",
    metric: "+38% Checkout Conversion",
    summary: "Redesigned recurring mandate and biometric UPI flows for 14M+ monthly active users, cutting payment drop-offs by 38%.",
    deepDiveKey: "nova"
  },
  {
    id: 2,
    tag: "WEALTHTECH UX",
    title: "Gen-Z Mutual Fund and SIP App",
    metric: "4.8 Star App Store / 2.4x SIPs",
    summary: "Gamified goal-based investing and simplified KYC onboarding from 11 steps down to 90 seconds.",
    deepDiveKey: "nova"
  },
  {
    id: 3,
    tag: "NEO-BANKING",
    title: "Cross-Border Freelancer Treasury",
    metric: "$180M+ Annualized GTV",
    summary: "Multi-currency FX wallet, automated FIRA tax compliance, and transparent zero-markup rate calculator.",
    deepDiveKey: null
  },
  {
    id: 4,
    tag: "DESIGN SYSTEM",
    title: "PaisaUI Multi-Brand Token System",
    metric: "60% Faster UI Delivery",
    summary: "Built a WCAG AAA accessible Figma and React token architecture powering 5 consumer and merchant fintech apps.",
    deepDiveKey: null
  },
  {
    id: 5,
    tag: "CREDIT AND LENDING",
    title: "Instant BNPL and MSME Credit Line",
    metric: "-42% Support Tickets",
    summary: "Transparent repayment schedules and interactive EMI sliders that eliminated hidden-fee anxiety.",
    deepDiveKey: null
  },
  {
    id: 6,
    tag: "AI COPILOT UX",
    title: "Conversational CFO and Spend Insights",
    metric: "74% Weekly Retention",
    summary: "Natural-language cashflow forecasting and anomaly detection for high-growth startup founders.",
    deepDiveKey: "onestepprint"
  }
];

/**
 * Hire Me / Contact and Case Studies Portfolio Modal
 * Ported from Argon with two-tab layout and clipboard support.
 * Strict adherence: no em or en dashes in this file.
 */
export default function MarioRecruiterDrawer({
  isOpen,
  onClose,
  initialTab = 'HIRE',
  unlockedCases = new Set(),
  onPlayLevel,
  onOpenDeepDive
}) {
  const { setTheme } = useTheme();
  const [activeTab, setActiveTab] = useState(initialTab);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleCopyEmail = () => {
    const email = 'naveen85pandey@gmail.com';
    if (navigator.clipboard) {
      navigator.clipboard.writeText(email);
    }
    gamingAudio.playCoin();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mario-modal-backdrop" onClick={onClose}>
      <div className="mario-portfolio-modal" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header Tabs */}
        <div className="modal-header-tabs">
          <div className="tab-btn-group">
            <button
              type="button"
              className={`tab-btn ${activeTab === 'HIRE' ? 'active' : ''}`}
              onClick={() => {
                gamingAudio.playBump();
                setActiveTab('HIRE');
              }}
            >
              HIRE ME / CONTACT
            </button>
            <button
              type="button"
              className={`tab-btn ${activeTab === 'WORK' ? 'active' : ''}`}
              onClick={() => {
                gamingAudio.playBump();
                setActiveTab('WORK');
              }}
            >
              CASE STUDIES ({FINTECH_CASE_STUDIES.length})
            </button>
          </div>

          <button
            type="button"
            className="modal-close-icon"
            onClick={() => {
              gamingAudio.playBump();
              onClose();
            }}
            aria-label="Close Modal"
          >
            ✕
          </button>
        </div>

        {/* TAB 1: HIRE ME / ABOUT NAVEEN */}
        {activeTab === 'HIRE' && (
          <div className="tab-content-pane hire-tab">
            <div className="hire-card-hero">
              <div>
                <div className="hero-name-role">NAVEEN // SENIOR PRODUCT DESIGNER</div>
                <div className="hero-sub-location">📍 GOA, INDIA // FINTECH, PAYMENTS & DESIGN SYSTEMS</div>
              </div>
              <span className="open-to-work-badge">● OPEN TO WORK</span>
            </div>

            <p className="hire-intro-p">
              Crafting high-conversion Fintech experiences, zero-friction onboarding flows, and scalable design systems. Hit the <span className="text-orange">? blocks</span> in <span className="text-gold">GOA 1-1</span> to unlock case studies or connect directly below!
            </p>

            {/* Contact Action Row */}
            <div className="contact-action-row">
              <button
                type="button"
                className="contact-pill-btn"
                onClick={handleCopyEmail}
              >
                <div>
                  <div className="pill-small-label">EMAIL ADDRESS</div>
                  <div className="pill-main-val">{copied ? 'COPIED TO CLIPBOARD!' : 'naveen85pandey@gmail.com'}</div>
                </div>
                <span className="copy-icon">📋</span>
              </button>

              <a
                href="https://linkedin.com/in/naveen-pandey"
                target="_blank"
                rel="noopener noreferrer"
                className="contact-pill-btn"
              >
                <div>
                  <div className="pill-small-label">LINKEDIN / SOCIAL</div>
                  <div className="pill-main-val">linkedin.com/in/naveen-pandey</div>
                </div>
                <span className="copy-icon">↗</span>
              </a>
            </div>

            {/* Specialties & Power-Ups */}
            <div className="specialties-box">
              <div className="specialties-title">SPECIALTIES & POWER-UPS</div>
              <div className="specialties-tags">
                <span className="spec-tag">Fintech UX</span>
                <span className="spec-tag">UPI & Payments</span>
                <span className="spec-tag">Design Systems</span>
                <span className="spec-tag">WealthTech</span>
                <span className="spec-tag">B2B SaaS Dashboards</span>
                <span className="spec-tag">Prototyping</span>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="hire-tab-footer">
              <a
                href="/assets/Naveen_Pandey_CV.pdf"
                download="Naveen_Pandey_CV.pdf"
                className="retro-btn-yellow"
                onClick={() => gamingAudio.playPowerupCollect()}
              >
                📥 DOWNLOAD CV (PDF)
              </a>

              {onPlayLevel && (
                <button
                  type="button"
                  className="retro-btn"
                  onClick={() => {
                    gamingAudio.playCoin();
                    onPlayLevel();
                  }}
                >
                  PLAY GOA 1-1 LEVEL
                </button>
              )}
            </div>

            {/* Switch Theme Section */}
            <div className="theme-switch-drawer-row">
              <span className="switch-caption">SWITCH THEME:</span>
              <button type="button" className="switch-pill" onClick={() => setTheme(THEMES.WINDOWS98)}>WIN98</button>
              <button type="button" className="switch-pill" onClick={() => setTheme(THEMES.EDITORIAL)}>EDITORIAL</button>
            </div>
          </div>
        )}

        {/* TAB 2: FINTECH UX CASE STUDIES GRID */}
        {activeTab === 'WORK' && (
          <div className="tab-content-pane work-tab">
            <div className="case-studies-grid">
              {FINTECH_CASE_STUDIES.map(cs => {
                const isUnlocked = unlockedCases.has(cs.id);
                return (
                  <div key={cs.id} className={`case-study-card ${isUnlocked ? 'unlocked' : ''}`}>
                    <div className="card-top">
                      <div className="card-tag-row">
                        <span className="cs-tag">#0{cs.id} // {cs.tag}</span>
                        <span className={`cs-badge ${isUnlocked ? 'badge-unlocked' : 'badge-locked'}`}>
                          {isUnlocked ? '★ UNLOCKED' : 'IN GOA 1-1'}
                        </span>
                      </div>
                      <h4 className="cs-title">{cs.title}</h4>
                      <p className="cs-summary">{cs.summary}</p>
                    </div>

                    <div className="card-bottom">
                      <div className="cs-metric">IMPACT: {cs.metric}</div>
                      {cs.deepDiveKey && onOpenDeepDive && (
                        <button
                          type="button"
                          className="view-deep-btn"
                          onClick={() => {
                            gamingAudio.playCoin();
                            onOpenDeepDive(cs.deepDiveKey);
                          }}
                        >
                          VIEW CASE STUDY →
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
