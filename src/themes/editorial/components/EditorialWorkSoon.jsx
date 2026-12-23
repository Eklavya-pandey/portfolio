import React from 'react';
import { editorialAudio } from '../editorialAudio';
import { EditorialLink } from '../editorialRouter';
import { IconArrow } from './EditorialIcons';

/** Shown in place of the projects until the real case studies are in (see data/workStatus.js) */
export default function EditorialWorkSoon({ withActions = false }) {
  return (
    <div className="editorial-soon">
      <div className="editorial-soon-sheets" aria-hidden="true">
        {['01', '02', '03'].map((n) => (
          <div key={n} className="editorial-soon-sheet">
            <svg viewBox="0 0 100 60" preserveAspectRatio="none"><path d="M0 0L100 60M100 0L0 60" /></svg>
            <span>SHEET {n}</span>
            <b>NOT ISSUED YET</b>
          </div>
        ))}
      </div>
      <div className="editorial-soon-text">
        <h3>Coming soon.</h3>
        <p>The case studies are still on the drawing board. I would rather show you finished work than half of it.</p>
        {withActions && (
          <div className="editorial-soon-actions">
            <EditorialLink href="/about.html" className="editorial-hero-secondary-btn" data-text="SEE MY EXPERIENCE →" onClick={() => editorialAudio.playClick()}>
              <span className="editorial-btn-frame" aria-hidden="true" />
              <span>SEE MY EXPERIENCE</span>
              <IconArrow size={11} />
            </EditorialLink>
          </div>
        )}
      </div>
    </div>
  );
}
