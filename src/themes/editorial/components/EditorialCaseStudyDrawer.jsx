import React, { useEffect, useRef } from 'react';
import { editorialAudio } from '../editorialAudio';
import EditorialWireframeScrubber from './EditorialWireframeScrubber';
import { EditorialCornerTicks, IconClose } from './EditorialIcons';

export default function EditorialCaseStudyDrawer({
  project,
  allProjects,
  onClose,
  onSelectProject,
  onExpandToFullPage
}) {
  const drawerRef = useRef(null);
  const openerRef = useRef(null);

  useEffect(() => {
    if (!project) return;

    openerRef.current = document.activeElement;
    editorialAudio.playOpen();
    document.body.style.overflow = 'hidden';

    const focusTimer = setTimeout(() => {
      const drawer = drawerRef.current;
      if (!drawer) return;
      const focusable = drawer.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
      if (focusable.length > 0) {
        focusable[0].focus();
      } else {
        drawer.focus();
      }
    }, 0);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        editorialAudio.playClose();
        onClose();
        return;
      }
      if (e.key === 'Tab' && drawerRef.current) {
        const focusable = Array.from(
          drawerRef.current.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
        ).filter((el) => !el.disabled && el.offsetParent !== null);
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first || !drawerRef.current.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (document.activeElement === last || !drawerRef.current.contains(document.activeElement)) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
      if (openerRef.current && typeof openerRef.current.focus === 'function') {
        openerRef.current.focus();
        openerRef.current = null;
      }
    };
  }, [project, onClose]);

  if (!project) return null;

  const projectsList = Array.isArray(allProjects) ? allProjects : [];
  const currentIndex = projectsList.findIndex((p) => p.id === project.id);
  const safeIndex = currentIndex >= 0 ? currentIndex : 0;
  const hasMultipleProjects = projectsList.length > 1;
  const prevProject = hasMultipleProjects
    ? (safeIndex > 0 ? projectsList[safeIndex - 1] : projectsList[projectsList.length - 1])
    : null;
  const nextProject = hasMultipleProjects
    ? (safeIndex < projectsList.length - 1 ? projectsList[safeIndex + 1] : projectsList[0])
    : null;

  const metrics = Array.isArray(project.metrics) ? project.metrics : [];
  const keyDeliverables = Array.isArray(project.keyDeliverables) ? project.keyDeliverables : [];
  const techStack = Array.isArray(project.techStack) ? project.techStack : [];
  const colorPalette = Array.isArray(project.colorPalette) ? project.colorPalette : [];
  const hasOverview = Boolean(project.overview);
  const hasChallengeOrSolution = Boolean(project.challenge || project.solution);
  const hasStackOrPalette = techStack.length > 0 || colorPalette.length > 0;
  const heroImage = project.image || project.cover || '';

  const handleClose = () => {
    editorialAudio.playClose();
    onClose();
  };

  const handleNavigate = (targetProject) => {
    if (!targetProject) return;
    editorialAudio.playClick();
    onSelectProject?.(targetProject);
  };

  return (
    <div className="editorial-drawer-overlay" onClick={handleClose}>
      <aside
        ref={drawerRef}
        tabIndex={-1}
        className="editorial-drawer"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
      >
        <EditorialCornerTicks />
        {/* Drawer Header */}
        <div className="editorial-drawer-header">
          <div className="editorial-drawer-header-left">
            {project.tag && <span className="editorial-card-tag">{project.tag}</span>}
            {projectsList.length > 0 && (
              <span className="editorial-drawer-index">
                {String(safeIndex + 1).padStart(2, '0')} / {String(projectsList.length).padStart(2, '0')}
              </span>
            )}
          </div>

          <div className="editorial-drawer-header-actions">
            {onExpandToFullPage && (
              <button
                type="button"
                className="editorial-drawer-expand-btn"
                onClick={() => {
                  editorialAudio.playClick();
                  onExpandToFullPage(project);
                }}
                title="Expand to full page case study view"
              >
                <span>⛶ FULL PAGE</span>
              </button>
            )}

            <button
              type="button"
              className="editorial-drawer-close-btn"
              onClick={handleClose}
              aria-label="Close Case Study"
            >
              <span>ESC</span> <IconClose size={12} />
            </button>
          </div>
        </div>

        {/* Drawer Content */}
        <div className="editorial-drawer-body">
          {/* Title & Tagline */}
          <div className="editorial-drawer-hero">
            <h2 id="drawer-title" className="editorial-drawer-title">{project.title || 'Project Preview'}</h2>
            {(project.tagline || project.description) && (
              <p className="editorial-drawer-tagline">{project.tagline || project.description}</p>
            )}
          </div>

          {/* Hero Image Showcase */}
          {heroImage && (
            <div className="editorial-drawer-image-wrap">
              <img
                src={heroImage}
                alt={project.imageAlt || project.title || 'Project preview'}
                className="editorial-drawer-image"
              />
              <div className="editorial-drawer-image-badge">
                <span>● PRODUCTION UI</span>
              </div>
            </div>
          )}

          {/* Impact Metrics Grid */}
          {metrics.length > 0 && (
            <div className="editorial-drawer-section">
              <div className="editorial-section-tag">
                <span className="editorial-section-indicator" />
                <span className="editorial-section-title">Measurable Impact</span>
              </div>
              <div className="editorial-drawer-metrics-grid">
                {metrics.map((m, idx) => (
                  <div key={idx} className="editorial-drawer-metric-card">
                    <span className="editorial-drawer-metric-val">{m.val}</span>
                    <span className="editorial-drawer-metric-lbl">{m.lbl}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Overview & Context */}
          {hasOverview && (
            <div className="editorial-drawer-section">
              <div className="editorial-section-tag">
                <span className="editorial-section-indicator" />
                <span className="editorial-section-title">Overview</span>
              </div>
              <p className="editorial-drawer-p">{project.overview}</p>
            </div>
          )}

          {/* Challenge & Solution Grid */}
          {hasChallengeOrSolution && (
            <div className="editorial-drawer-section">
              <div className="editorial-drawer-cs-grid">
                {project.challenge && (
                  <div className="editorial-drawer-cs-box challenge">
                    <div className="editorial-drawer-cs-header">
                      <span className="editorial-drawer-cs-dot challenge-dot" />
                      <span className="editorial-drawer-cs-title">The Challenge</span>
                    </div>
                    <p className="editorial-drawer-cs-desc">{project.challenge}</p>
                  </div>
                )}

                {project.solution && (
                  <div className="editorial-drawer-cs-box solution">
                    <div className="editorial-drawer-cs-header">
                      <span className="editorial-drawer-cs-dot solution-dot" />
                      <span className="editorial-drawer-cs-title">The Solution</span>
                    </div>
                    <p className="editorial-drawer-cs-desc">{project.solution}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Interactive Wireframe Scrubber */}
          {heroImage && (
            <div className="editorial-drawer-section">
              <EditorialWireframeScrubber
                wireframeImage={heroImage}
                highFiImage={heroImage}
                title={`${project.title || 'Project'} // Interactive Wireframe`}
                wireframeLabel="WIREFRAME"
                highFiLabel="PRODUCTION"
              />
            </div>
          )}

          {/* Key Deliverables */}
          {keyDeliverables.length > 0 && (
            <div className="editorial-drawer-section">
              <div className="editorial-section-tag">
                <span className="editorial-section-indicator" />
                <span className="editorial-section-title">Key Deliverables</span>
              </div>
              <ul className="editorial-drawer-list">
                {keyDeliverables.map((item, idx) => (
                  <li key={idx} className="editorial-drawer-list-item">
                    <span className="editorial-drawer-bullet">→</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Tech Stack & Design Tokens */}
          {hasStackOrPalette && (
            <div className="editorial-drawer-section">
              <div className="editorial-section-tag">
                <span className="editorial-section-indicator" />
                <span className="editorial-section-title">Stack & System Tokens</span>
              </div>
              {techStack.length > 0 && (
                <div className="editorial-drawer-tags">
                  {techStack.map((tech, idx) => (
                    <span key={idx} className="editorial-drawer-tag-pill">{tech}</span>
                  ))}
                </div>
              )}

              {colorPalette.length > 0 && (
                <div className="editorial-drawer-palette">
                  <span className="editorial-drawer-palette-lbl">Color Tokens:</span>
                  <div className="editorial-drawer-swatches">
                    {colorPalette.map((color, idx) => (
                      <div
                        key={idx}
                        className="editorial-drawer-swatch"
                        style={{ backgroundColor: color }}
                        title={color}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Drawer Footer Actions & Navigation */}
        <div className="editorial-drawer-footer-wrap">
          {onExpandToFullPage && (
            <button
              type="button"
              className="editorial-drawer-full-cta"
              onClick={() => {
                editorialAudio.playClick();
                onExpandToFullPage(project);
              }}
            >
              <span>⛶ OPEN FULL-PAGE CASE STUDY &amp; KPI SPECS →</span>
            </button>
          )}

          <div className="editorial-drawer-footer">
            {prevProject && (
              <button
                type="button"
                className="editorial-drawer-nav-btn"
                onClick={() => handleNavigate(prevProject)}
              >
                ← PREV
              </button>
            )}

            <a
              href="mailto:naveen.pandey.design@gmail.com?subject=Inquiry%20regarding%20Case%20Study"
              className="editorial-drawer-cta-btn"
            >
              INQUIRE ABOUT THIS PROJECT
            </a>

            {nextProject && (
              <button
                type="button"
                className="editorial-drawer-nav-btn"
                onClick={() => handleNavigate(nextProject)}
              >
                NEXT →
              </button>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
