import React, { useEffect, useState } from 'react';
import { editorialAudio } from '../editorialAudio';
import { IconClose } from './EditorialIcons';
import CaseStudyContent from '../../../components/CaseStudyContent';

/**
 * Editorial Case Study Page
 * Wraps the single-source CaseStudyContent with Editorial chrome,
 * reading progress bar, share actions, and theme styling.
 */
export default function EditorialCaseStudyPage({
  project,
  allProjects,
  onBack,
  onSelectProject,
  mode,
  toggleMode,
  showToast
}) {
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    editorialAudio?.playOpen?.();
    window.scrollTo({ top: 0, behavior: 'instant' });
    setScrollProgress(0);
  }, [project?.id]);

  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (totalScroll > 0) {
        const current = (window.scrollY / totalScroll) * 100;
        setScrollProgress(Math.min(100, Math.max(0, current)));
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onBack?.();
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onBack]);

  if (!project) return null;

  const slug = project.slug || project.id || 'onestepprint';

  const handleShare = () => {
    editorialAudio?.playSuccess?.();
    const url = window.location.href;
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(url);
    }
    showToast?.({
      title: 'LINK COPIED',
      message: 'Direct case study link copied to clipboard'
    });
  };

  return (
    <article className="editorial-cs-page">
      {/* Reading Progress Indicator */}
      <div
        className="editorial-reading-progress"
        style={{ width: `${scrollProgress}%` }}
        role="progressbar"
        aria-valuenow={Math.round(scrollProgress)}
        aria-valuemin="0"
        aria-valuemax="100"
      />

      {/* Sticky Case Study Navigation Bar */}
      <nav className="editorial-cs-sticky-bar">
        <div className="editorial-cs-sticky-left">
          <button
            type="button"
            className="editorial-cs-back-btn"
            onClick={onBack}
            title="Return to Work (Esc)"
          >
            ← ALL WORK
          </button>
          <span className="editorial-cs-divider">/</span>
          <span className="editorial-cs-breadcrumb-id">{project.tag || 'CASE STUDY'}</span>
          <span className="editorial-cs-divider">/</span>
          <span className="editorial-cs-breadcrumb-nav">
            <a
              href="/work.html"
              onClick={(e) => {
                e.preventDefault();
                onBack?.();
              }}
              className="editorial-cs-breadcrumb-link"
              title="Back to Work"
            >
              Work
            </a>
            <span className="editorial-cs-breadcrumb-sep"> &gt; </span>
            <span className="editorial-cs-breadcrumb-current">
              {project.id === 'onestepprint' ? 'OneStepPrint website redesign' : project.title}
            </span>
          </span>
        </div>

        <div className="editorial-cs-sticky-right">
          <button
            type="button"
            className="editorial-cs-action-btn"
            onClick={handleShare}
            title="Copy direct link to this case study"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
              <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
            </svg>
            <span>SHARE</span>
          </button>

          <button
            type="button"
            className="editorial-cs-action-btn editorial-cs-mode-btn"
            onClick={toggleMode}
            title={`Switch to ${mode === 'blueprint' ? 'Paper' : 'Blueprint'} Mode`}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {mode === 'blueprint' ? (
                <>
                  <circle cx="12" cy="12" r="5" />
                  <line x1="12" y1="1" x2="12" y2="3" />
                  <line x1="12" y1="21" x2="12" y2="23" />
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                  <line x1="1" y1="12" x2="3" y2="12" />
                  <line x1="21" y1="12" x2="23" y2="12" />
                </>
              ) : (
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              )}
            </svg>
            <span>{mode === 'blueprint' ? 'PAPER' : 'BLUEPRINT'}</span>
          </button>

          <button
            type="button"
            className="editorial-cs-close-btn"
            onClick={onBack}
            title="Close Case Study"
            aria-label="Close Case Study"
          >
            <IconClose size={12} />
          </button>
        </div>
      </nav>

      <div className="editorial-cs-content-wrap">
        <CaseStudyContent
          slug={slug}
          project={project}
          allProjects={allProjects}
          onBack={onBack}
          onSelectProject={onSelectProject}
          themeClass="editorial-cs-theme"
          backHref="/work.html"
        />
      </div>
    </article>
  );
}
