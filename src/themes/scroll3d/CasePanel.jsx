import React, { useEffect, useRef } from 'react';
import { CASE_STUDIES } from '../../data/projectsData';
import { CaseShots, CaseTools, CaseVideo } from '../../components/CaseShots';

/** A case study that slides over the room, so the visitor never loses their place. */
export default function CasePanel({ slug, onClose }) {
  const ref = useRef(null);
  const c = CASE_STUDIES[slug];

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  if (!c) return null;
  const { header, links, brief, video, challenge, problem, audience, concept, process, tools, changes, pages, outcome, takeaways } = c;
  const close = () => {
    ref.current.classList.add('is-leaving');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setTimeout(() => ref.current?.close(), still ? 0 : 320);
  };
  return (
    <dialog
      ref={ref}
      className="s3-case"
      aria-labelledby="s3-case-title"
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => e.target === ref.current && close()}
    >
      <div className="s3-case-bar">
        <span>Case study</span>
        <button type="button" onClick={close}>Close ×</button>
      </div>
      <article>
        <h2 id="s3-case-title">{header.title}</h2>
        <picture>
          <source srcSet={header.heroWebp} type="image/webp" />
          <img src={header.heroImage} alt={header.heroAlt} />
        </picture>
        <dl>
          <div><dt>Client</dt><dd>{header.meta.client}</dd></div>
          <div><dt>Services</dt><dd>{header.meta.services}</dd></div>
          <div><dt>Date</dt><dd>{header.meta.date}</dd></div>
        </dl>
        <p className="s3-case-lead">{brief.text}</p>
        {links && <p className="s3-case-links">{links.map((l) => <a key={l.href} href={l.href} target="_blank" rel="noopener">{l.label} ↗</a>)}</p>}
        <CaseVideo video={video} title={header.title} className="s3-case-video" />
        <section>
          <h3>{problem.heading || 'Challenge'}</h3>
          <div>
            <p>{challenge.text}</p>
            <ul>{problem.items.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
        </section>
        <section>
          <h3>Audience</h3>
          <ul>{audience.items.map((t) => <li key={t}>{t}</li>)}</ul>
        </section>
        <section className="s3-case-concept">
          <h3>{concept.title}</h3>
          <div>
            <p>{concept.intro}</p>
            <ol>
              {concept.steps.map((step, i) => (
                <li key={step.num} style={{ '--dot': (concept.colors || ['#0DAEED', '#ED1A85', '#FAD10D', 'currentColor'])[i % 4] }}>
                  <b>{step.title.replace(/:$/, '')}</b>
                  <span>{step.desc.charAt(0).toUpperCase() + step.desc.slice(1)}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>
        <CaseShots
          className="s3-shots"
          pages={pages}
          frame={(page) => <figure><img src={page.src} alt={`${header.title}: ${page.label}`} loading="lazy" /><figcaption>{page.label}</figcaption></figure>}
        />
        <section>
          <h3>Process</h3>
          <ul className="s3-case-steps">
            {process.items.map((p) => <li key={p.phase}><b>{p.phase}</b><span>{p.detail}</span></li>)}
          </ul>
        </section>
        {tools && <section><h3>Made with</h3><CaseTools tools={tools} /></section>}
        {changes && (
          <section>
            <h3>{changes.heading}</h3>
            <ul>{changes.items.map((x) => <li key={x.title}><b>{x.title}</b><span>{x.text}</span></li>)}</ul>
          </section>
        )}
        <section>
          <h3>Outcome</h3>
          <div>
            <p>{outcome.text}</p>
            <ul>{takeaways.items.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
        </section>
      </article>
    </dialog>
  );
}
