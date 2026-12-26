import React, { useRef, useState, useEffect } from 'react';
import Window from '../components/Window';
import { FolderIconSmall } from '../components/Icons';
import { portfolioData } from '../../../data/portfolioData';

function Section({ title, children }) {
  return (
    <section>
      <h2 className="cv-heading">{title}</h2>
      {children}
    </section>
  );
}

// Dates sit in their own column, so the roles read straight down
function Entry({ period, title, place }) {
  return (
    <div className="cv-entry">
      <div className={`cv-period ${period.includes('Present') ? 'is-current' : ''}`}>{period}</div>
      <div>
        <h3 className="cv-role">{title}</h3>
        <div className="cv-italic">{place}</div>
      </div>
    </div>
  );
}

export default function ResumeWindow({
  isOpen,
  isActive,
  isMaximized,
  zIndex,
  position,
  onFocus,
  onMinimize,
  onMaximize,
  onClose,
}) {
  const { profile, experience, highlights, education, freelanceClients } = portfolioData;

  const docRef = useRef(null);
  const trackRef = useRef(null);
  const [thumbTop, setThumbTop] = useState(0);

  const updateThumbPosition = () => {
    if (!docRef.current || !trackRef.current) return;
    const doc = docRef.current;
    const track = trackRef.current;
    const scrollMax = doc.scrollHeight - doc.clientHeight;
    if (scrollMax <= 0) {
      setThumbTop(0);
      return;
    }
    const trackHeight = track.clientHeight;
    const thumbHeight = 80;
    const availableTrack = trackHeight - thumbHeight;
    if (availableTrack <= 0) return;

    const ratio = doc.scrollTop / scrollMax;
    setThumbTop(ratio * availableTrack);
  };

  const handleScrollUp = () => {
    if (docRef.current) docRef.current.scrollTop -= 40;
  };

  const handleScrollDown = () => {
    if (docRef.current) docRef.current.scrollTop += 40;
  };

  const handleThumbMouseDown = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const startY = e.clientY;
    const startTop = thumbTop;

    const handleMouseMove = (moveEv) => {
      if (!docRef.current || !trackRef.current) return;
      const track = trackRef.current;
      const trackHeight = track.clientHeight;
      const thumbHeight = 80;
      const availableTrack = trackHeight - thumbHeight;
      if (availableTrack <= 0) return;

      const deltaY = moveEv.clientY - startY;
      const nextTop = Math.max(0, Math.min(availableTrack, startTop + deltaY));
      setThumbTop(nextTop);

      const ratio = nextTop / availableTrack;
      const scrollMax = docRef.current.scrollHeight - docRef.current.clientHeight;
      docRef.current.scrollTop = ratio * scrollMax;
    };

    const handleMouseUp = () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  };

  const handleTrackClick = (e) => {
    if (!docRef.current || !trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const clickY = e.clientY - rect.top;
    const trackHeight = trackRef.current.clientHeight;
    const thumbHeight = 80;
    const availableTrack = trackHeight - thumbHeight;
    if (availableTrack <= 0) return;

    const targetRatio = Math.max(0, Math.min((clickY - thumbHeight / 2) / availableTrack, 1));
    const scrollMax = docRef.current.scrollHeight - docRef.current.clientHeight;
    docRef.current.scrollTop = targetRatio * scrollMax;
  };

  return (
    <Window
      id="resume-window"
      title="Proof - Resume"
      icon={<FolderIconSmall />}
      isOpen={isOpen}
      isActive={isActive}
      isMaximized={isMaximized}
      zIndex={zIndex}
      position={position}
      defaultWidth={760}
      defaultHeight={700}
      hasMenu={true}
      hasStatusBar={true}
      statusText="Page 1 of 1  |  RESUME.EXE"
      onFocus={onFocus}
      onMinimize={onMinimize}
      onMaximize={onMaximize}
      onClose={onClose}
    >
      <div
        className="ClientWrapper"
        style={{
          alignSelf: 'stretch',
          flex: 1,
          paddingTop: '4px',
          paddingBottom: '4px',
          paddingLeft: '4px',
          background: '#C0C0C0',
          overflow: 'hidden',
          display: 'flex',
          boxSizing: 'border-box',
        }}
      >
        {/* Document Area */}
        <div
          ref={docRef}
          id="resume-doc-area"
          className="DocumentArea"
          style={{
            flex: 1,
            alignSelf: 'stretch',
            paddingLeft: '24px',
            paddingRight: '24px',
            paddingTop: '20px',
            paddingBottom: '20px',
            background: 'white',
            overflowY: 'auto',
            outline: '1px solid #808080',
            flexDirection: 'column',
            gap: '24px',
            display: 'flex',
            boxSizing: 'border-box',
          }}
          onScroll={updateThumbPosition}
        >
          <header>
            <h1 className="cv-name">{profile.name.toUpperCase()}</h1>
            <p className="cv-title">{profile.title}</p>
            <p className="cv-muted">{profile.focus}</p>
            <p className="cv-intro">
              5 years of experience building fintech platforms, web experiences and mobile products.
            </p>
            <p className="cv-muted cv-italic">&quot;The official version of events.&quot;</p>
          </header>

          <Section title="Experience">
            {experience.map((job) => (
              <Entry key={job.id} period={job.period} title={job.role} place={job.company} />
            ))}
          </Section>

          {Array.isArray(highlights) && highlights.length > 0 && (
            <Section title="Selected Highlights">
              <div className="cv-stats">
                {highlights.map((hl) => (
                  <div key={hl.id}>
                    <div className="cv-stat">{hl.stat || hl.metric}</div>
                    <div className="cv-muted">{hl.label || hl.description}</div>
                  </div>
                ))}
              </div>
            </Section>
          )}

          <Section title="Education">
            {education.map((edu) => (
              <Entry key={edu.id} period={edu.period} title={edu.degree} place={edu.institution} />
            ))}
          </Section>

          <Section title="Freelance">
            <ul className="cv-list">
              {freelanceClients.map((client) => (
                <li key={client}>{client}</li>
              ))}
            </ul>
          </Section>
        </div>

        {/* Custom Retro Scrollbar */}
        <div
          id="resume-scrollbar"
          className="Scrollbar"
          style={{
            width: '16px',
            alignSelf: 'stretch',
            background: '#DFDFDF',
            overflow: 'hidden',
            flexDirection: 'column',
            display: 'flex',
            flexShrink: 0,
          }}
        >
          <div
            id="resume-scroll-up"
            style={{
              alignSelf: 'stretch',
              height: '16px',
              background: '#C0C0C0',
              outline: '1px solid white',
              outlineOffset: '-1px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '12px',
              color: 'black',
            }}
            onClick={handleScrollUp}
          >
            ▲
          </div>

          <div
            ref={trackRef}
            id="resume-scroll-track"
            style={{
              alignSelf: 'stretch',
              flex: 1,
              position: 'relative',
              background: '#DFDFDF',
              cursor: 'pointer',
            }}
            onClick={handleTrackClick}
          >
            <div
              id="resume-scroll-thumb"
              style={{
                width: '14px',
                height: '80px',
                left: '1px',
                top: `${thumbTop}px`,
                position: 'absolute',
                background: '#C0C0C0',
                boxShadow: '-1px -1px 0px white, 1px 1px 0px #666666',
                cursor: 'grab',
              }}
              onMouseDown={handleThumbMouseDown}
              onClick={(e) => e.stopPropagation()}
            />
          </div>

          <div
            id="resume-scroll-down"
            style={{
              alignSelf: 'stretch',
              height: '16px',
              background: '#C0C0C0',
              outline: '1px solid white',
              outlineOffset: '-1px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '12px',
              color: 'black',
            }}
            onClick={handleScrollDown}
          >
            ▼
          </div>
        </div>
      </div>
    </Window>
  );
}
