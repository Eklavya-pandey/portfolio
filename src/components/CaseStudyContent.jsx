import React, { useState } from 'react';
import { CASE_STUDIES, PROJECTS, getProjectBySlug } from '../data/projectsData';
import { CaseShots, CaseTools } from './CaseShots';

/**
 * Universal Fixed Case Study Component
 * RULE: One source of truth. Every theme renders from that data.
 * The content, copy, and section order are identical everywhere.
 * Styling and chrome change per theme:
 *  - 'editorial': Futuristic technical editorial / blueprint theme
 *  - 'win98': Authentic Windows 98 desktop document & beveled window chrome
 */
export default function CaseStudyContent({
  slug = 'onestepprint',
  project: passedProject,
  allProjects = PROJECTS,
  onBack,
  onSelectProject,
  theme = 'editorial',
  themeClass = 'editorial-cs-theme',
  backHref = '/work.html',
  showTopBackBar = false
}) {
  const [heroAvailable, setHeroAvailable] = useState(true);
  const [videoAvailable, setVideoAvailable] = useState(true);

  // Fetch single source data
  const data = CASE_STUDIES[slug] || {};
  const project =
    passedProject ||
    getProjectBySlug(slug) ||
    allProjects?.find((p) => p.id === slug || p.slug === slug) ||
    {};

  // Current index & next/prev navigation
  const currentId = project.id || project.slug || slug;
  const projectList = allProjects && allProjects.length > 0 ? allProjects : PROJECTS;
  const currentIndex = projectList.findIndex((p) => p.id === currentId || p.slug === currentId);
  const validIndex = currentIndex >= 0 ? currentIndex : 0;
  const prevProject =
    validIndex > 0 ? projectList[validIndex - 1] : projectList[projectList.length - 1];
  const nextProject =
    validIndex < projectList.length - 1 ? projectList[validIndex + 1] : projectList[0];

  // Dynamic continuous section numbering counter
  let sectionCounter = 1;

  // Title & Header info
  const title = data.title || project.title || 'Case Study';
  const tag = project.tag || (data.header?.meta?.services?.includes('UI') ? 'WEB' : 'CASE STUDY');
  const tagline = project.tagline || data.challenge?.text || project.description || '';

  // Quick specifications table values - sentence case
  const specRole =
    data.header?.meta?.services || project.services || project.role || 'UI design and prototyping';
  const specDuration =
    data.header?.meta?.date || project.date || project.stats?.[0]?.val || '3 August 2023';
  const specPlatform =
    data.header?.meta?.client || project.client || project.stats?.[1]?.val || 'Viraj Patel';
  const specDeliverables =
    data.header?.meta?.deliverables || project.stats?.[3]?.val || 'Design System';

  // KPI Metrics list (only rendered if verified metrics exist)
  const metricsList = project.metrics || data.metrics || null;
  const hasMetrics = Array.isArray(metricsList) && metricsList.length > 0;

  // Process / Deliverables list
  const rawProcess = data.process?.items || project.keyDeliverables || [];
  const deliverablesList = Array.isArray(rawProcess) ? rawProcess : [];
  const hasDeliverables = deliverablesList.length > 0;

  const handleBackClick = (e) => {
    if (onBack) {
      e.preventDefault();
      onBack();
    }
  };

  const heroImageSrc =
    data.header?.heroImage ||
    project.image ||
    project.cover ||
    '/assets/projects/onestepprint/hero.jpg';

  const effectiveTheme =
    theme === 'win98' || themeClass?.includes('win98')
      ? 'win98'
      : 'editorial';

  /* ══════════════════════════════════════════════════════════════
     1. FUTURISTIC (EDITORIAL) THEME RENDERER
     ══════════════════════════════════════════════════════════════ */
  const renderEditorial = () => {
    let edSectionCount = 1;
    const showDeliverablesSpec = specDeliverables && specDeliverables.trim().toLowerCase() !== specRole.trim().toLowerCase();
    return (
      <article className={`case-study-article-root ${themeClass}`}>
        {/* 1. CASE STUDY HERO HEADER */}
        <header className="editorial-cs-header">
          <div className="editorial-cs-meta-strip">
            <span className="editorial-card-tag">{tag}</span>
            <span className="editorial-cs-index">
              {String(validIndex + 1).padStart(2, '0')} / {String(projectList.length).padStart(2, '0')}
            </span>
          </div>

          <h1 className="editorial-cs-title">{title}</h1>
          {tagline && <p className="editorial-cs-tagline">{tagline}</p>}

          {/* Quick Specification Table (hide Deliverables if identical to Role) */}
          <div className="editorial-cs-spec-table">
            <div className="editorial-cs-spec-item">
              <span className="editorial-cs-spec-lbl">ROLE</span>
              <span className="editorial-cs-spec-val">{specRole}</span>
            </div>
            <div className="editorial-cs-spec-item">
              <span className="editorial-cs-spec-lbl">DATE / DURATION</span>
              <span className="editorial-cs-spec-val">{specDuration}</span>
            </div>
            <div className="editorial-cs-spec-item">
              <span className="editorial-cs-spec-lbl">CLIENT / PLATFORM</span>
              <span className="editorial-cs-spec-val">{specPlatform}</span>
            </div>
            {showDeliverablesSpec && (
              <div className="editorial-cs-spec-item">
                <span className="editorial-cs-spec-lbl">DELIVERABLES</span>
                <span className="editorial-cs-spec-val">{specDeliverables}</span>
              </div>
            )}
          </div>
        </header>

        {data.links && (
          <div className="editorial-cs-links">
            {data.links.map((l) => <a key={l.href} href={l.href} target="_blank" rel="noopener" className="editorial-cs-action-btn">{l.label} ↗</a>)}
          </div>
        )}

        {/* 2. HERO VISUAL MOCKUP FRAME */}
        <div className="editorial-cs-image-frame">
          <div className="editorial-cs-image-banner">
            <span>{data.header?.heroLabel || 'Homepage'}</span>
          </div>
          {heroAvailable && (
            <picture>
              {data.header?.heroWebp && (
                <source srcSet={data.header.heroWebp} type="image/webp" />
              )}
              <img
                src={heroImageSrc}
                alt={data.header?.heroAlt || project.imageAlt || `${title} hero showcase`}
                className="editorial-cs-hero-img"
                style={{
                  width: '100%',
                  objectFit: 'cover',
                  objectPosition: data.header?.heroPosition || project.imagePosition || 'center top',
                  display: 'block'
                }}
                onError={() => setHeroAvailable(false)}
              />
            </picture>
          )}
        </div>

        {/* 3. MEASURABLE IMPACT & KPI RESULTS (Section rendered only if metrics exist) */}
        {hasMetrics && (
          <section className="editorial-cs-section">
            <div className="editorial-cs-section-label">
              <span className="editorial-cs-num">0{edSectionCount++}</span>
              <h2 className="editorial-cs-section-heading">Measurable Impact & KPI Results</h2>
            </div>

            <div className="editorial-cs-metrics-grid">
              {metricsList.map((m, idx) => (
                <div key={idx} className="editorial-cs-metric-card">
                  <span className="editorial-cs-metric-val">{m.val}</span>
                  <span className="editorial-cs-metric-lbl">{m.lbl}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 4. CONTEXT & DESIGN STRATEGY */}
        <section className="editorial-cs-section">
          <div className="editorial-cs-section-label">
            <span className="editorial-cs-num">0{edSectionCount++}</span>
            <h2 className="editorial-cs-section-heading">Context & Design Strategy</h2>
          </div>

          {/* Executive Overview */}
          {(data.brief?.text || project.overview || project.description) && (
            <div className="editorial-cs-prose-block">
              <h3 className="editorial-cs-subheading">EXECUTIVE OVERVIEW</h3>
              <p className="editorial-cs-text">
                {data.brief?.text || project.overview || project.description}
              </p>
            </div>
          )}

          {/* 2-Column Comparison Grid: Challenge & Friction vs Architecture & Solution */}
          <div className="editorial-cs-comparison-grid">
            {/* Challenge Box */}
            <div className="editorial-cs-box challenge-box">
              <div className="editorial-cs-box-header">
                <span className="editorial-cs-box-dot challenge-dot" />
                <h3 className="editorial-cs-box-title">{data.problem?.heading ? 'The challenge' : 'The Challenge & Friction Points'}</h3>
              </div>
              {(data.challenge?.text || project.challenge) && (
                <p className="editorial-cs-box-desc">
                  {data.challenge?.text || project.challenge}
                </p>
              )}
              {data.problem?.heading && <h4 className="editorial-cs-box-sub">{data.problem.heading}</h4>}
              {data.problem?.items && data.problem.items.length > 0 && (
                <ul className="editorial-cs-box-bullets challenge-bullets">
                  {data.problem.items.map((item, idx) => (
                    <li key={idx} className="editorial-cs-bullet-item">
                      {item}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Architecture / Solution Box (intro only; steps listed once in Concept block below) */}
            <div className="editorial-cs-box solution-box">
              <div className="editorial-cs-box-header">
                <span className="editorial-cs-box-dot solution-dot" />
                <h3 className="editorial-cs-box-title">The Architecture & Solution</h3>
              </div>
              {(data.concept?.intro || project.solution) && (
                <p className="editorial-cs-box-desc">
                  {data.concept?.intro || project.solution}
                </p>
              )}
            </div>
          </div>

          {/* Separate Who it's for block (styled like Challenge/Solution boxes) */}
          {data.audience?.items && data.audience.items.length > 0 && (
            <div className="editorial-cs-box editorial-cs-audience-box">
              <div className="editorial-cs-box-header">
                <span className="editorial-cs-box-dot solution-dot" />
                <h3 className="editorial-cs-box-title">Who it&apos;s for</h3>
              </div>
              <ul className="editorial-cs-box-bullets solution-bullets">
                {data.audience.items.map((item, idx) => (
                  <li key={idx} className="editorial-cs-bullet-item">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Concept Architecture: Scroll as a print job */}
          {data.concept && (
            <div className="editorial-cs-concept-block">
              <span className="editorial-cs-concept-tag">CONCEPT:</span>
              <h3 className="editorial-cs-concept-title">
                {data.concept.title || 'Scroll as a print job.'}
              </h3>
              <p className="editorial-cs-concept-intro">
                {data.concept.intro || 'Four CMYK color dots travel through the site from start to finish.'}
              </p>

              <div className="editorial-cs-concept-cards-list">
                {data.concept.steps?.map((step) => (
                  <div key={step.num} className="editorial-cs-concept-step-card">
                    <span className="editorial-cs-concept-step-num">{step.num}</span>
                    <div className="editorial-cs-concept-step-content">
                      <strong className="editorial-cs-concept-step-title">{step.title}</strong>{' '}
                      <span className="editorial-cs-concept-step-desc">{step.desc}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Interactive Screen Demo / Video Frame */}
          {videoAvailable && data.video?.src && (
            <div className="editorial-cs-image-frame editorial-cs-video-frame">
              <div className="editorial-cs-image-banner">
                <span>
                  {data.video.caption || 'Scroll walkthrough'}
                </span>
              </div>
              <video
                className="editorial-cs-video"
                controls
                muted
                playsInline
                preload="metadata"
                poster={data.video.poster || data.header?.heroImage}
                onError={() => setVideoAvailable(false)}
              >
                <source src={data.video.src} type="video/mp4" />
              </video>
            </div>
          )}
        </section>

        {/* 5. KEY DELIVERABLES & SHIPPED ARCHITECTURE */}
        {hasDeliverables && (
          <section className="editorial-cs-section">
            <div className="editorial-cs-section-label">
              <span className="editorial-cs-num">0{edSectionCount++}</span>
              <h2 className="editorial-cs-section-heading">{data.process?.heading || 'Key Deliverables & Shipped Architecture'}</h2>
            </div>

            <div className="editorial-cs-deliverables-grid">
              {deliverablesList.map((item, idx) => (
                <div key={idx} className="editorial-cs-deliverable-item">
                  <span className="editorial-cs-deliverable-badge">0{idx + 1}</span>
                  <div className="editorial-cs-deliverable-content">
                    {item.phase && (
                      <strong className="editorial-cs-deliverable-phase">{item.phase}: </strong>
                    )}
                    <span className="editorial-cs-deliverable-text">{item.detail || item}</span>
                  </div>
                </div>
              ))}
            </div>
            {data.tools && <CaseTools tools={data.tools} className="editorial-cs-tools" />}
          </section>
        )}

        {data.changes && (
          <section className="editorial-cs-section">
            <div className="editorial-cs-section-label">
              <span className="editorial-cs-num">0{edSectionCount++}</span>
              <h2 className="editorial-cs-section-heading">{data.changes.heading}</h2>
            </div>
            <div className="editorial-cs-deliverables-grid is-pairs">
              {data.changes.items.map((item) => (
                <div key={item.title} className="editorial-cs-deliverable-item">
                  <div className="editorial-cs-deliverable-content">
                    <strong className="editorial-cs-deliverable-phase">{item.title}</strong>
                    <span className="editorial-cs-deliverable-text">{item.text}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 6. PRODUCTION PAGES & DESIGN SHOWCASE */}
        {Array.isArray(data.pages) && data.pages.length > 0 && (
          <section className="editorial-cs-section">
            <div className="editorial-cs-section-label">
              <span className="editorial-cs-num">0{edSectionCount++}</span>
              <h2 className="editorial-cs-section-heading">{data.pagesHeading || 'Production Pages & Design Showcase'}</h2>
            </div>

            <CaseShots
              pages={data.pages}
              frame={(page) => (
                <div className="editorial-cs-page-card">
                  <div className="editorial-cs-page-banner">
                    <span className="editorial-cs-page-banner-label">{page.label}</span>
                  </div>
                  <img src={page.src} alt={page.label} loading="lazy" width="1600" height="1000" className="editorial-cs-page-img" />
                </div>
              )}
            />
          </section>
        )}

        {/* 7. OUTCOME & KEY TAKEAWAYS */}
        {(data.outcome || data.takeaways) && (
          <section className="editorial-cs-section">
            <div className="editorial-cs-section-label">
              <span className="editorial-cs-num">0{edSectionCount++}</span>
              <h2 className="editorial-cs-section-heading">Outcome & Key Takeaways</h2>
            </div>

            {data.outcome && (
              <div className="editorial-cs-outcome-card">
                <span className="editorial-cs-outcome-badge">Outcome</span>
                <p className="editorial-cs-outcome-text">{data.outcome.text}</p>
              </div>
            )}

            {data.takeaways?.items && data.takeaways.items.length > 0 && (
              <div className="editorial-cs-takeaways-grid">
                {data.takeaways.items.map((item, idx) => (
                  <div key={idx} className="editorial-cs-takeaway-card">
                    <span className="editorial-cs-takeaway-num">0{idx + 1}</span>
                    <p className="editorial-cs-takeaway-text">{item}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* 8. PAGINATION & NAVIGATION */}
        {prevProject && nextProject && (
          <section className={`editorial-cs-pagination ${prevProject === nextProject ? 'is-single' : ''}`}>
            {prevProject !== nextProject && (
              <button
                type="button"
                className="editorial-cs-nav-card prev-card"
                onClick={() => onSelectProject?.(prevProject)}
              >
                <span className="editorial-cs-nav-dir">← PREVIOUS CASE STUDY</span>
                <span className="editorial-cs-nav-name">{prevProject.title}</span>
                <span className="editorial-cs-nav-tag">{prevProject.tag || 'CASE STUDY'}</span>
              </button>
            )}

            <button
              type="button"
              className="editorial-cs-nav-card next-card"
              onClick={() => onSelectProject?.(nextProject)}
            >
              <span className="editorial-cs-nav-dir">NEXT CASE STUDY →</span>
              <span className="editorial-cs-nav-name">{nextProject.title}</span>
              <span className="editorial-cs-nav-tag">{nextProject.tag || 'CASE STUDY'}</span>
            </button>
          </section>
        )}

        {/* 9. BOTTOM CALL TO ACTION */}
        <section className="editorial-bottom-cta">
          <div className="editorial-cta-content">
            <span className="editorial-cta-label">● INITIATE DIALOGUE</span>
            <h2 className="editorial-cta-headline">
              LET'S BUILD COMPLEX<br />PRODUCTS USABLE.
            </h2>
            <div className="editorial-cta-actions">
              <a
                href="mailto:naveen85pandey@gmail.com?subject=Project%20Inquiry%20from%20Portfolio"
                className="editorial-cta-btn"
                data-text="Inquire About Project"
              >
                Inquire About Project
              </a>
              <button
                type="button"
                className="editorial-cs-back-home-btn"
                onClick={handleBackClick}
              >
                ← Back to All Projects
              </button>
            </div>
          </div>
        </section>
      </article>
    );
  };

  /* ══════════════════════════════════════════════════════════════
     2. WINDOWS 98 THEME RENDERER
     ══════════════════════════════════════════════════════════════ */
  const renderWin98 = () => {
    return (
      <div
        className="win98-cs-root"
        style={{
          background: '#FFFFFF',
          color: '#000000',
          fontFamily: "'MS W98 UI', 'Segoe UI', Tahoma, sans-serif",
          padding: '20px 24px',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
          minHeight: '100%'
        }}
      >
        {/* Top Retro Action Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingBottom: '12px',
            borderBottom: '1px solid rgba(0, 0, 0, 0.15)'
          }}
        >
          <button
            type="button"
            onClick={handleBackClick}
            className="win98-btn"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              background: '#C0C0C0',
              borderTop: '2px solid #FFF',
              borderLeft: '2px solid #FFF',
              borderRight: '2px solid #000',
              borderBottom: '2px solid #000',
              padding: '3px 12px',
              fontSize: '12px',
              fontWeight: 'bold',
              cursor: 'pointer',
              fontFamily: 'inherit',
              boxShadow: 'none'
            }}
          >
            [ &lt; Back to Work ]
          </button>
          <span className="win98-cs-path" style={{ fontSize: '12px', color: '#595959', fontFamily: 'monospace' }}>
            {`C:\\PORTFOLIO\\WORK\\${slug.toUpperCase()}.DOC`}
          </span>
        </div>

        {/* Header & Badges */}
        <div>
          <div
            style={{
              padding: '2px 8px',
              background: '#C0C0C0',
              boxShadow: '-1px -1px 0px 1px white, 1px 1px 0px rgba(0, 0, 0, 0.40)',
              display: 'inline-block',
              fontSize: '12px',
              fontWeight: 700,
              color: '#000080',
              letterSpacing: '1px',
              marginBottom: '8px'
            }}
          >
            {tag} // PORTFOLIO CASE STUDY
          </div>

          <h1
            style={{
              margin: '0 0 6px 0',
              fontSize: '24px',
              fontWeight: 700,
              color: 'black',
              letterSpacing: '1px',
              fontFamily: 'inherit'
            }}
          >
            {title}
          </h1>

          {tagline && (
            <p
              style={{
                margin: '0 0 16px 0',
                fontSize: '12px',
                color: '#555555',
                lineHeight: '18px',
                maxWidth: '680px'
              }}
            >
              {tagline}
            </p>
          )}

          {/* 4-Column Specification Sheet (Win98 Fieldset) */}
          <fieldset
            style={{
              border: '2px groove #C0C0C0',
              padding: '12px 16px',
              margin: 0,
              background: '#ECE9D8'
            }}
          >
            <legend
              style={{
                fontSize: '12px',
                fontWeight: 'bold',
                color: '#000080',
                padding: '0 4px'
              }}
            >
              PROJECT SPECIFICATIONS
            </legend>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: '12px'
              }}
            >
              <div>
                <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#595959' }}>ROLE</div>
                <div style={{ fontSize: '12px', color: 'black', marginTop: '2px' }}>{specRole}</div>
              </div>
              <div>
                <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#595959' }}>DATE</div>
                <div style={{ fontSize: '12px', color: 'black', marginTop: '2px' }}>{specDuration}</div>
              </div>
              <div>
                <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#595959' }}>CLIENT</div>
                <div style={{ fontSize: '12px', color: 'black', marginTop: '2px' }}>{specPlatform}</div>
              </div>
              <div>
                <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#595959' }}>DELIVERABLES</div>
                <div style={{ fontSize: '12px', color: 'black', marginTop: '2px' }}>{specDeliverables}</div>
              </div>
            </div>
          </fieldset>
        </div>

        {data.links && (
          <div className="win98-cs-links">
            {data.links.map((l) => <a key={l.href} href={l.href} target="_blank" rel="noopener">{l.label}</a>)}
          </div>
        )}

        {/* Hero Banner Inset Frame */}
        <div
          style={{
            boxShadow: '1px 1px 0px 1px rgba(0, 0, 0, 0.40) inset, -1px -1px 0px white inset',
            background: '#DFDFDF',
            padding: '3px'
          }}
        >
          <div
            style={{
              background: '#000080',
              color: '#FFFFFF',
              padding: '3px 8px',
              fontSize: '12px',
              fontWeight: 'bold',
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: '3px'
            }}
          >
            <span>{data.header?.heroLabel || 'Homepage'}</span>
          </div>
          <img
            src={heroImageSrc}
            alt={`${title} hero`}
            style={{
              width: '100%',
              height: 'auto',
              display: 'block',
              objectFit: 'contain'
            }}
          />
        </div>

        {/* 01 // CONTEXT & DESIGN STRATEGY */}
        <fieldset
          style={{
            border: '2px groove #C0C0C0',
            padding: '16px',
            margin: 0
          }}
        >
          <legend
            style={{
              fontSize: '12px',
              fontWeight: 'bold',
              color: '#000080',
              padding: '0 6px'
            }}
          >
            01 // CONTEXT &amp; DESIGN STRATEGY
          </legend>

          {/* Executive Overview */}
          {(data.brief?.text || project.overview) && (
            <div style={{ marginBottom: '14px' }}>
              <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#595959', marginBottom: '4px' }}>
                BRIEF / EXECUTIVE OVERVIEW
              </div>
              <p style={{ margin: 0, fontSize: '12px', lineHeight: '18px', color: 'black' }}>
                {data.brief?.text || project.overview}
              </p>
            </div>
          )}

          {/* 2-Column Problem & Architecture */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '14px',
              marginBottom: '16px'
            }}
          >
            {/* Left: Challenge */}
            <div
              style={{
                background: '#F8F8F8',
                border: '1px solid #808080',
                padding: '12px'
              }}
            >
              <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#800000', marginBottom: '6px' }}>
                {data.problem?.heading ? 'THE CHALLENGE' : <>CHALLENGE &amp; FRICTION POINTS</>}
              </div>
              {(data.challenge?.text || project.challenge) && (
                <p style={{ fontSize: '12px', lineHeight: '16px', margin: '0 0 8px 0' }}>
                  {data.challenge?.text || project.challenge}
                </p>
              )}
              {data.problem?.heading && <p style={{ fontSize: '12px', fontWeight: 'bold', margin: '0 0 4px 0' }}>{data.problem.heading}</p>}
              {data.problem?.items && data.problem.items.length > 0 && (
                <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '12px', lineHeight: '18px' }}>
                  {data.problem.items.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              )}
            </div>

            {/* Right: Architecture & Audience */}
            <div
              style={{
                background: '#F8F8F8',
                border: '1px solid #808080',
                padding: '12px'
              }}
            >
              <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#000080', marginBottom: '6px' }}>
                THE ARCHITECTURE &amp; AUDIENCE
              </div>
              {(data.concept?.intro || project.solution) && (
                <p style={{ fontSize: '12px', lineHeight: '16px', margin: '0 0 8px 0' }}>
                  {data.concept?.intro || project.solution}
                </p>
              )}
              {data.audience?.items && data.audience.items.length > 0 && (
                <ul style={{ margin: 0, paddingLeft: '16px', fontSize: '12px', lineHeight: '18px' }}>
                  {data.audience.items.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Concept Architecture: Scroll as a print job */}
          {data.concept && (
            <div
              style={{
                background: '#ECE9D8',
                border: '1px solid #808080',
                padding: '14px',
                marginTop: '12px'
              }}
            >
              <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#000080', marginBottom: '4px' }}>
                CONCEPT: {data.concept.title.replace(/\.$/, '').toUpperCase()}
              </div>
              <p style={{ fontSize: '12px', color: '#444', margin: '0 0 12px 0' }}>
                {data.concept.intro}
              </p>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '8px' }}>
                {data.concept.steps?.map((step) => (
                  <div
                    key={step.num}
                    style={{
                      background: '#FFFFFF',
                      borderTop: '1px solid #FFF',
                      borderLeft: '1px solid #FFF',
                      borderRight: '1px solid #808080',
                      borderBottom: '1px solid #808080',
                      padding: '8px 12px',
                      display: 'flex',
                      gap: '10px',
                      alignItems: 'baseline'
                    }}
                  >
                    <span style={{ color: '#000080', fontWeight: 'bold', fontSize: '12px' }}>
                      [{step.num}]
                    </span>
                    <span style={{ fontSize: '12px' }}>
                      <strong>{step.title}</strong> {step.desc}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Video Walkthrough (if present) */}
          {videoAvailable && data.video?.src && (
            <div
              style={{
                marginTop: '14px',
                boxShadow: '1px 1px 0px 1px rgba(0, 0, 0, 0.40) inset, -1px -1px 0px white inset',
                background: '#DFDFDF',
                padding: '3px'
              }}
            >
              <div
                style={{
                  background: '#000080',
                  color: '#FFFFFF',
                  padding: '3px 8px',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: '3px'
                }}
              >
                <span>DEMO.MP4 - WINDOWS MEDIA PLAYER</span>
                <span>WALKTHROUGH</span>
              </div>
              <video
                controls
                muted
                playsInline
                preload="metadata"
                poster={data.video.poster || data.header?.heroImage}
                style={{ width: '100%', display: 'block', maxHeight: '360px', background: '#000' }}
                onError={() => setVideoAvailable(false)}
              >
                <source src={data.video.src} type="video/mp4" />
              </video>
            </div>
          )}
        </fieldset>

        {/* 02 // KEY DELIVERABLES & SHIPPED ARCHITECTURE */}
        {hasDeliverables && (
          <fieldset
            style={{
              border: '2px groove #C0C0C0',
              padding: '16px',
              margin: 0
            }}
          >
            <legend
              style={{
                fontSize: '12px',
                fontWeight: 'bold',
                color: '#000080',
                padding: '0 6px'
              }}
            >
              02 // {(data.process?.heading || 'Key deliverables & shipped architecture').toUpperCase()}
            </legend>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '10px'
              }}
            >
              {deliverablesList.map((item, idx) => (
                <div
                  key={idx}
                  style={{
                    background: '#ECE9D8',
                    borderTop: '2px solid #FFF',
                    borderLeft: '2px solid #FFF',
                    borderRight: '2px solid #808080',
                    borderBottom: '2px solid #808080',
                    padding: '10px'
                  }}
                >
                  <div style={{ color: '#000080', fontWeight: 'bold', fontSize: '12px', marginBottom: '2px' }}>
                    0{idx + 1}
                  </div>
                  <div style={{ fontWeight: 'bold', fontSize: '12px', marginBottom: '4px' }}>
                    {item.phase}
                  </div>
                  <div style={{ fontSize: '12px', lineHeight: '15px', color: '#333' }}>
                    {item.detail || item}
                  </div>
                </div>
              ))}
            </div>
            {data.tools && <CaseTools tools={data.tools} className="is-win98" />}
          </fieldset>
        )}

        {data.changes && (
          <fieldset style={{ border: '2px groove #C0C0C0', padding: '16px', margin: 0 }}>
            <legend style={{ fontSize: '12px', fontWeight: 'bold', color: '#000080', padding: '0 6px' }}>
              03 // {data.changes.heading.toUpperCase()}
            </legend>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(max(min(100%, 230px), 34%), 1fr))', gap: '10px' }}>
              {data.changes.items.map((item) => (
                <div key={item.title} style={{ background: '#FFFFE1', border: '1px solid #808080', padding: '10px' }}>
                  <div style={{ fontWeight: 'bold', fontSize: '12px', marginBottom: '4px' }}>{item.title}</div>
                  <div style={{ fontSize: '12px', lineHeight: '16px', color: '#333' }}>{item.text}</div>
                </div>
              ))}
            </div>
          </fieldset>
        )}

        {/* 03 // PRODUCTION PAGES & DESIGN SHOWCASE */}
        {Array.isArray(data.pages) && data.pages.length > 0 && (
          <fieldset
            style={{
              border: '2px groove #C0C0C0',
              padding: '16px',
              margin: 0
            }}
          >
            <legend
              style={{
                fontSize: '12px',
                fontWeight: 'bold',
                color: '#000080',
                padding: '0 6px'
              }}
            >
              {data.changes ? '04' : '03'} // {(data.pagesHeading || 'Production pages & design showcase').toUpperCase()}
            </legend>

            <CaseShots
              className="is-win98"
              pages={data.pages}
              frame={(page) => (
                <div style={{ boxShadow: '1px 1px 0px 1px rgba(0, 0, 0, 0.40) inset, -1px -1px 0px white inset', background: '#DFDFDF', padding: '3px' }}>
                  <div style={{ background: '#000080', color: '#FFFFFF', padding: '3px 8px', fontSize: '12px', fontWeight: 'bold', marginBottom: '3px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{page.label}</div>
                  <img src={page.src} alt={page.label} loading="lazy" />
                </div>
              )}
            />
          </fieldset>
        )}

        {/* 04 // OUTCOME & KEY TAKEAWAYS */}
        {(data.outcome || data.takeaways) && (
          <fieldset
            style={{
              border: '2px groove #C0C0C0',
              padding: '16px',
              margin: 0
            }}
          >
            <legend
              style={{
                fontSize: '12px',
                fontWeight: 'bold',
                color: '#000080',
                padding: '0 6px'
              }}
            >
              {data.changes ? '05' : '04'} // OUTCOME &amp; KEY TAKEAWAYS
            </legend>

            {data.outcome && (
              <div
                style={{
                  background: '#FFFFE1',
                  border: '1px solid #808080',
                  padding: '10px 14px',
                  marginBottom: '12px'
                }}
              >
                <strong style={{ color: '#000080', fontSize: '12px' }}>Outcome: </strong>
                <span style={{ fontSize: '12px' }}>{data.outcome.text}</span>
              </div>
            )}

            {data.takeaways?.items && data.takeaways.items.length > 0 && (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '10px'
                }}
              >
                {data.takeaways.items.map((item, idx) => (
                  <div
                    key={idx}
                    style={{
                      background: '#FFFFFF',
                      border: '1px solid #808080',
                      padding: '10px'
                    }}
                  >
                    <div style={{ color: '#000080', fontWeight: 'bold', fontSize: '12px', marginBottom: '4px' }}>
                      0{idx + 1}
                    </div>
                    <div style={{ fontSize: '12px', lineHeight: '15px' }}>{item}</div>
                  </div>
                ))}
              </div>
            )}
          </fieldset>
        )}

        {/* Bottom Navigation */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingTop: '16px',
            borderTop: '1px solid rgba(0, 0, 0, 0.15)'
          }}
        >
          <button
            type="button"
            onClick={handleBackClick}
            className="win98-btn"
            style={{
              background: '#C0C0C0',
              borderTop: '2px solid #FFF',
              borderLeft: '2px solid #FFF',
              borderRight: '2px solid #000',
              borderBottom: '2px solid #000',
              padding: '5px 16px',
              fontSize: '12px',
              fontWeight: 'bold',
              cursor: 'pointer',
              fontFamily: 'inherit',
              boxShadow: 'none'
            }}
          >
            [ &lt; Back to all Projects ]
          </button>
          <span style={{ fontSize: '12px', color: '#595959' }}>
            {title} · Case Study
          </span>
        </div>
      </div>
    );
  };

  /* ══════════════════════════════════════════════════════════════
     THEME DISPATCHER
     ══════════════════════════════════════════════════════════════ */
  if (effectiveTheme === 'win98') {
    return renderWin98();
  }
  return renderEditorial();
}
