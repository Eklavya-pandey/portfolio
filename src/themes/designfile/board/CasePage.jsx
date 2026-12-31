import React from 'react';
import { CASE_STUDIES } from '../../../data/projectsData';
import { WORK_COMING_SOON } from '../../../data/workStatus';
import { CaseShots, CaseTools, CaseVideo } from '../../../components/CaseShots';
import { Board } from './pages';
import { ReadingText, Thing } from './play';

/* One dot per step. CMYK by default, the four dots that run through the OneStepPrint site */
const DOTS = ['#00A7E1', '#E5007D', '#FFD500', '#1D1D1F'];

export const hasCase = (slug) => !WORK_COMING_SOON && Boolean(CASE_STUDIES[slug]);

export function CasePage({ slug, ctx, onBack }) {
  const c = CASE_STUDIES[slug];
  const back = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onBack();
  };
  return (
    <Board page="work" ctx={ctx}>
      <section className="bd-section bd-case-top">
        <a className="btn is-small" href="/work.html" onClick={back}>← All work</a>
        <h1 data-rise>{c.title}</h1>
        <p className="bd-tag" data-rise>{c.challenge.text}</p>
        <dl className="bd-facts" data-rise>
          {[['Role', c.header.meta.services], ['Client', c.header.meta.client], ['Date', c.header.meta.date]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
        {c.links && (
          <div className="btns" data-rise>
            {c.links.map((l, i) => <a key={l.href} className={`btn ${i ? '' : 'is-dark'}`} href={l.href} target="_blank" rel="noopener" onClick={(e) => e.stopPropagation()}>{l.label} ↗</a>)}
          </div>
        )}
      </section>

      <section className="bd-section">
        <figure className="bd-browser" data-rise>
          <i aria-hidden="true" /><picture>
            <source srcSet={c.header.heroWebp} type="image/webp" />
            <img src={c.header.heroImage} alt={c.header.heroAlt} />
          </picture>
        </figure>
      </section>

      <section className="bd-section bd-story">
        <h2>The brief</h2>
        <ReadingText>{c.brief.text}</ReadingText>
      </section>

      {c.video && <section className="bd-section"><CaseVideo video={c.video} title={c.header.title} className="bd-video" /></section>}

      <section className="bd-section bd-pair">
        <div className="bd-card" data-rise>
          <h2>{c.problem.heading || 'What was wrong'}</h2>
          <ul className={c.problem.heading ? 'bd-list' : 'bd-crossed'}>{c.problem.items.map((t, i) => <li key={t} style={{ '--i': i }}><span>{t}</span></li>)}</ul>
        </div>
        <div className="bd-card" data-rise style={{ '--i': 1 }}>
          <h2>Who it is for</h2>
          <ul className="bd-list">{c.audience.items.map((t) => <li key={t}>{t}</li>)}</ul>
        </div>
      </section>

      <section className="bd-section">
        <div className="bd-title is-tall" data-rise>
          <h2>{c.concept.title}</h2>
          <p className="bd-tag">{c.concept.intro}</p>
        </div>
        <ol className="bd-press">
          {c.concept.steps.map((s, i) => (
            <li key={s.num} className="bd-card" data-rise style={{ '--i': i, '--dot': (c.concept.colors || DOTS)[i] }}>
              <i aria-hidden="true" />
              <h3>{s.title.replace(':', '')}</h3>
              <p>{s.desc[0].toUpperCase() + s.desc.slice(1)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bd-section">
        <div className="bd-title" data-rise><h2>How it was made</h2></div>
        <ol className="bd-steps">
          {c.process.items.map((s) => <li key={s.phase} data-rise><h3>{s.phase}</h3><p>{s.detail}</p></li>)}
        </ol>
        {c.tools && <CaseTools tools={c.tools} className="bd-tools" />}
      </section>

      {c.changes && (
        <section className="bd-section">
          <div className="bd-title" data-rise><h2>{c.changes.heading}</h2></div>
          <div className="bd-pair bd-changes">
            {c.changes.items.map((x, i) => <div key={x.title} className="bd-card" data-rise style={{ '--i': i % 2 }}><h3>{x.title}</h3><p>{x.text}</p></div>)}
          </div>
        </section>
      )}

      <section className="bd-section">
        <div className="bd-title" data-rise><h2>{c.pagesHeading || 'The pages'}</h2></div>
        <CaseShots
          className="bd-shots"
          pages={c.pages}
          frame={(p) => (
            <figure>
              <div className="bd-browser"><i aria-hidden="true" /><img src={p.src} alt={`${c.title}: ${p.label}`} loading="lazy" /></div>
              <figcaption>{p.label}</figcaption>
            </figure>
          )}
        />
      </section>

      <section className="bd-section">
        <div className="bd-title is-tall" data-rise>
          <h2>What I took from it</h2>
          <p className="bd-tag">{c.outcome.text}</p>
        </div>
        <div className="bd-desk bd-lessons">
          {c.takeaways.items.map((t, i) => (
            <Thing key={t} id={`case-note-${i + 1}`} x={[6, 346, 690][i]} y={[14, 36, 8][i]} tilt={[-3, 2, -2][i]} order={i} className="bd-note is-wide" ctx={ctx}>
              <i className="bd-pin" aria-hidden="true" />{t}
            </Thing>
          ))}
        </div>
        <a className="btn" href="/work.html" onClick={back}>← All work</a>
      </section>
    </Board>
  );
}
