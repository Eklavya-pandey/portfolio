import React, { useRef, useSyncExternalStore } from 'react';
import { PROJECTS, WORK_ORDER } from '../designfileData';
import { Chick, Cover, Egg, Goa, Hen } from './drawings';
import { Count, follow, lean, useArrivals, useSlidingPill } from './motion';
import { WORK_COMING_SOON } from '../../../data/workStatus';
import { THEMES, useTheme } from '../../../context/ThemeContext';
import { play } from './sound';
import { Clock, Coin, FryEgg, HatchEggs, HenEggGame, LayingHen, ReadingText, Thing, Toolbox } from './play';

/**
 * The pages on the canvas: a quiet desk with a few things on it that can be moved and played with.
 * ctx: { cls(id, base), act(id, event, page?), direct, isMobile, copied, copyEmail(), openProject(project, event) }
 */
const CV = '/assets/Naveen_Pandey_CV.pdf';
const EMAIL = 'naveen85pandey@gmail.com';
const PHOTO = '/assets/board/naveen.jpg';

/* The light switch in the headline changes every page at once */
let isNight = false;
const listeners = new Set();
const useLights = () => [
  useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => isNight
  ),
  () => {
    isNight = !isNight;
    listeners.forEach((fn) => fn());
  }
];

const NAMES = {
  'stock-trading-app': 'Stock trading app',
  'investment-modules': 'Investment modules',
  'markets-overview': 'Design system and infrastructure',
  'internal-ai-chatbot': 'Internal AI chatbot',
  'distributor-dashboard': 'Distributor invoicing dashboard',
  onestepprint: 'OneStepPrint website redesign',
  'pigeon-edu': 'Pigeon Edu platform revamp',
  'ipo-application-flow': 'IPO application and bidding flow'
};
const RESULTS = {
  'stock-trading-app': 'Android and iOS',
  'investment-modules': 'Conversion 1.2% → 4.4%',
  'markets-overview': '4 apps, one shared system'
};
const byId = (id) => PROJECTS.find((p) => p.id === id);

export function Board({ page, ctx, arrivals, children }) {
  const [night] = useLights();
  const ref = useRef(null);
  useArrivals(ref, arrivals);
  return (
    <div ref={ref} className={`bd ${night ? 'is-night' : ''}`}>
      <div className="bd-light" aria-hidden="true"><i /><i /><i /></div>
      <Header page={page} ctx={ctx} />
      <main data-page={page}>{children}</main>
      <Footer ctx={ctx} withCall={page !== 'contact'} />
    </div>
  );
}

function Header({ page, ctx }) {
  const pill = useSlidingPill();
  return (
    <header id="hdr-group" className={ctx.cls('hdr-group', 'bd-header')} onClick={(e) => ctx.act('hdr-group', e)}>
      <div className="bd-nav">
        <a id="hdr-logo" className={ctx.cls('hdr-logo', 'bd-logo')} href="#home" aria-label="Naveen Pandey, home" onClick={(e) => ctx.act('hdr-logo', e, 'home')}>
          <img src={PHOTO} alt="" />
        </a>
        <nav {...pill} id="hdr-nav" className={ctx.cls('hdr-nav', 'bd-links')} aria-label="Primary" onClick={(e) => ctx.act('hdr-nav', e)}>
          {['work', 'about', 'experience', 'contact'].map((p) => (
            <a key={p} data-nav={p} href={`#${p}`} aria-current={page === p ? 'page' : undefined} onClick={(e) => ctx.act('hdr-nav', e, p)}>
              {p[0].toUpperCase() + p.slice(1)}
            </a>
          ))}
        </nav>
        <a id="hdr-cv" className={ctx.cls('hdr-cv', 'btn is-dark is-small')} href={CV} download="Naveen_Pandey_CV.pdf" onClick={(e) => ctx.act('hdr-cv', e)}>
          <span className="bd-wide">Download CV</span><span className="bd-narrow">CV</span>
        </a>
      </div>
    </header>
  );
}

/* The other themes, each drawn in its own look */
const OTHER_THEMES = [
  [THEMES.GAMING, 'Super Naveen', 'is-mario', (
    <svg viewBox="0 0 120 64" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="#C84C0C" d="M0 52h120v12H0z" /><path fill="#1C1430" d="M0 52h120v2H0zM20 54h2v10h-2zM50 54h2v10h-2zM80 54h2v10h-2zM110 54h2v10h-2z" />
      <g className="is-moving"><path fill="#1C1430" d="M46 10h28v28H46z" /><path fill="#FFB300" d="M48 12h24v24H48z" /><path fill="#1C1430" d="M55 16h10v3h-10zM63 19h3v5h-3zM58 24h6v3h-6zM58 30h4v3h-4z" /></g>
    </svg>
  )],
  [THEMES.EDITORIAL, 'Futuristic', 'is-future', (
    <svg viewBox="0 0 120 64" fill="none" stroke="#1A1A1A" aria-hidden="true">
      <path strokeOpacity=".25" d="M0 32h120M60 0v64" /><path d="M36 14h48v36H36z" />
      <g className="is-moving"><path stroke="#FF5E1F" strokeWidth="3" d="M32 20v-10h10M88 44v10H78" /></g><circle cx="60" cy="32" r="7" fill="#FF5E1F" stroke="none" />
    </svg>
  )],
  [THEMES.WINDOWS98, 'Windows 98', 'is-win', (
    <svg viewBox="0 0 120 64" shapeRendering="crispEdges" aria-hidden="true">
      <g className="is-moving"><path fill="#1A1A1A" d="M31 11h60v44H31z" /><path fill="#FFF" d="M30 10h59v43H30z" /><path fill="#C0C0C0" d="M31 11h58v42H31z" /><path fill="#000080" d="M33 13h54v9H33z" /><path fill="#C0C0C0" d="M79 15h6v5h-6z" /><path fill="#FFF" d="M33 24h54v27H33z" /><path fill="#000080" d="M38 34h7v7h-7zM47 34h7v7h-7zM56 34h7v7h-7z" /></g>
    </svg>
  )],
  [THEMES.SCROLL3D, '3D Scroll', 'is-three', (
    <svg viewBox="0 0 120 64" fill="none" stroke="#F5F5F0" aria-hidden="true">
      <path strokeOpacity=".3" d="M0 0l38 18v28L0 64M120 0L82 18v28l38 18M38 18h44M38 46h44" />
      <ellipse cx="60" cy="46" rx="24" ry="6" fill="#3A3A3C" stroke="none" />
      <g className="is-moving"><path fill="#3DF07A" stroke="none" d="M60 12l14 7v15l-14 7-14-7V19z" /><path stroke="#0B0B0B" strokeWidth="1.500" d="M46 19l14 7 14-7M60 26v15" /></g>
    </svg>
  )]
];

function Footer({ ctx, withCall }) {
  const { setTheme } = useTheme();
  return (
    <footer>
      <section data-rise id="cta-group" className={ctx.cls('cta-group', `bd-cta ${withCall ? '' : 'is-plain'}`)} onClick={(e) => ctx.act('cta-group', e)}>
        {withCall && (
          <div className="bd-cta-call">
            <div id="cta-headline" className={ctx.cls('cta-headline')} onClick={(e) => ctx.act('cta-headline', e)}>
              <h2>Hiring a fintech designer? Talk to me.</h2>
            </div>
            <div id="cta-email" className={ctx.cls('cta-email')} onClick={(e) => ctx.act('cta-email', e)}>
              <div className="btns">
                <a className="btn is-yolk" href="#contact" onClick={(e) => ctx.act('cta-email', e, 'contact')}>Go to contact</a>
                <button type="button" className="btn is-glass" onClick={(e) => (ctx.direct ? (e.stopPropagation(), ctx.copyEmail()) : undefined)}>
                  {ctx.copied ? 'Copied' : 'Copy my email'}
                </button>
              </div>
            </div>
          </div>
        )}
        <p className="bd-other-title">Same designer, four other websites</p>
        <div className="bd-other">
          {OTHER_THEMES.map(([id, name, look, art]) => (
            <button key={id} type="button" className={look} onClick={(e) => { if (ctx.direct) { e.stopPropagation(); setTheme(id); } }}>
              {art}<span>{name}</span>
            </button>
          ))}
        </div>
        <div className="bd-cta-end">
          <div id="cta-socials" className={ctx.cls('cta-socials', 'bd-socials')} onClick={(e) => ctx.act('cta-socials', e)}>
            <Socials />
          </div>
          <p>© 2026 · Goa, India</p>
        </div>
        <i className="bd-cta-egg" aria-hidden="true"><Egg /></i>
      </section>
    </footer>
  );
}

const Socials = () => (
  <>
    <a href="https://linkedin.com/in/naveen-pandey85/" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
    <a href="https://behance.net/naveen_pandey" target="_blank" rel="noopener noreferrer">Behance ↗</a>
    <a href="https://wa.me/919634746009" target="_blank" rel="noopener noreferrer">WhatsApp ↗</a>
  </>
);

function ProjectCard({ project, ctx, as: Tag = 'article', to, rise, order = 0 }) {
  const result = RESULTS[project.id];
  return (
    <Tag
      id={project.id}
      className={ctx.cls(project.id, `proj ${project.hasCaseStudy ? 'has-case' : ''}`)}
      onClick={(e) => (project.hasCaseStudy ? ctx.openProject(project, e) : ctx.act(project.id, e, to))}
      onPointerMove={ctx.isMobile ? undefined : follow}
      {...(rise ? { 'data-rise': '', style: { '--i': order % 2 } } : {})}
    >
      <div className="proj-head">
        <div>
          <h3>{NAMES[project.id]}</h3>
          <p>{project.problemLine || project.description}</p>
        </div>
        {(project.hasCaseStudy || to) && (
          <button type="button" className="proj-go" aria-label={project.hasCaseStudy ? `Read the ${NAMES[project.id]} case study` : `See ${NAMES[project.id]} in Work`} onClick={(e) => (project.hasCaseStudy ? ctx.openProject(project, e) : ctx.act(project.id, e, to))}>
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12m-5-5l5 5-5 5" /></svg>
          </button>
        )}
      </div>
      <div className={`mockup-frame is-${project.id}`}><Cover project={project} /></div>
      <p className="proj-foot">
        <span>{project.categories.join(', ')}</span>
        <span>{result || (project.hasCaseStudy ? 'Case study' : 'Case study coming soon')}</span>
      </p>
      {!ctx.isMobile && (
        <span className="bd-peek" aria-hidden="true">
          <svg viewBox="0 0 20 20"><path d="M2 2l6 16 2.500-6.500L17 9z" /></svg>
          {project.hasCaseStudy ? 'Read the case study' : to ? 'See it in Work' : 'Coming soon'}
        </span>
      )}
    </Tag>
  );
}

/* ══ Home ══ */
export function HomePage({ ctx }) {
  const [night, toggleLights] = useLights();
  return (
    <Board page="home" ctx={ctx}>
      <section id="hero-group" className={ctx.cls('hero-group', 'bd-hero')} onPointerMove={ctx.isMobile ? undefined : lean} onClick={(e) => ctx.act('hero-group', e)}>
        <div className="bd-hero-text">
          <h1 id="hero-headline" className={ctx.cls('hero-headline')} onClick={(e) => ctx.act('hero-headline', e)}>
            <span data-rise="" style={{ '--i': 0 }} className="bd-line">
              Hi, I’m{' '}
              <a id="hero-portrait" className={ctx.cls('hero-portrait', 'bd-inline bd-face')} href="#about" aria-label="Read my story" onClick={(e) => ctx.act('hero-portrait', e, 'about')}>
                <img src={PHOTO} alt="" />
              </a>{' '}
              <span id="hero-name">Naveen</span>,
            </span>{' '}
            <span data-rise="" style={{ '--i': 1 }} className="bd-line">
              a product{' '}
              <button id="hero-switch" type="button" role="switch" aria-checked={!night} aria-label="Lights" className={ctx.cls('hero-switch', 'bd-inline bd-switch')} onClick={(e) => { if (ctx.direct) { e.stopPropagation(); play('light'); toggleLights(); } else ctx.act('hero-switch', e); }}>
                <i><svg viewBox="0 0 24 24" aria-hidden="true">{night ? <path d="M19 14.500A8 8 0 0 1 9.500 5a7.500 7.500 0 1 0 9.500 9.500z" /> : <><circle cx="12" cy="12" r="4" /><path d="M12 3v2m0 14v2M3 12h2m14 0h2M5.600 5.600L7 7m10 10l1.400 1.400M18.400 5.600L17 7M7 17l-1.400 1.400" /></>}</svg></i>
              </button>{' '}
              designer
            </span>{' '}
            <span data-rise="" style={{ '--i': 2 }} className="bd-line">
              based in <span className="bd-inline bd-place"><Goa night={night} /></span> Goa.
            </span>
          </h1>
          <p data-rise style={{ '--i': 3 }} id="hero-tag" className={ctx.cls('hero-tag', 'bd-tag')} onClick={(e) => ctx.act('hero-tag', e)}>
            Senior product designer for trading and wealth apps.
          </p>
          <div data-rise style={{ '--i': 4 }} id="hero-ctas" className={ctx.cls('hero-ctas', 'btns')} onClick={(e) => ctx.act('hero-ctas', e)}>
            {WORK_COMING_SOON
              ? <a className="btn is-dark" href="#experience" onClick={(e) => ctx.act('hero-ctas', e, 'experience')}>See my experience</a>
              : <a className="btn is-dark" href="#work" onClick={(e) => ctx.act('hero-ctas', e, 'work')}>View work</a>}
            <a className="btn" href={CV} download="Naveen_Pandey_CV.pdf" onClick={(e) => ctx.act('hero-ctas', e)}>Download CV</a>
          </div>
        </div>

        <Thing id="desk-note" x={38} y={62} tilt={-5} order={5} depth={26} className="bd-note" ctx={ctx}>
          <i className="bd-pin" aria-hidden="true" />
          Currently at Neo Wealth, making a trading app you can talk to.
        </Thing>
        <Thing id="desk-voice" x={268} y={34} tilt={8} order={7} depth={12} ctx={ctx}>
          <div className="bd-tile is-dark" role="img" aria-label="Voice trading"><span className="bd-voice">{[10, 22, 34, 18, 28, 12].map((h, i) => <i key={i} style={{ height: h, animationDelay: `${i * -0.23}s` }} />)}</span></div>
        </Thing>
        <Thing id="desk-clock" x={762} y={30} tilt={-7} order={8} depth={16} ctx={ctx}><Clock /></Thing>
        <Thing id="desk-chart" x={912} y={78} tilt={5} order={6} depth={30} className="bd-folder" ctx={ctx}>
          <p>Conversion at BP Equities</p>
          <div className="bd-bars">
            <span><i style={{ height: 24 }} /><b>1.2%</b></span>
            <span><i className="is-up" style={{ height: 88 }} /><b>4.4%</b></span>
          </div>
        </Thing>
        <Thing id="play-hen-egg" x={50} y={376} tilt={3} order={9} depth={18} className="is-game" ctx={ctx}><HenEggGame /></Thing>
        <Thing id="play-omelette" x={798} y={420} order={10} depth={20} className="is-fry" ctx={ctx}><FryEgg /></Thing>
        <Thing id="desk-coin" x={516} y={630} tilt={0} order={11} depth={36} ctx={ctx}><Coin /></Thing>
      </section>

      <section id="worked-with-group" className={ctx.cls('worked-with-group', 'bd-clients')} onClick={(e) => ctx.act('worked-with-group', e)}>
        <p>Worked with</p>
        <ul>{['Neo Wealth', 'BP Equities', 'Skydreams', 'Pigeon Edu', 'The Souled Store'].map((c) => <li key={c}>{c}</li>)}</ul>
      </section>

      <section id="featured-work-group" className={ctx.cls('featured-work-group', 'bd-section')} onClick={(e) => ctx.act('featured-work-group', e)}>
        {WORK_COMING_SOON ? <WorkSoon as="h2" /> : <>
        <div className="bd-title" data-rise>
          <h2>Selected work</h2>
          <a id="home-view-all-cta" className={ctx.cls('home-view-all-cta', 'btn')} href="#work" onClick={(e) => ctx.act('home-view-all-cta', e, 'work')}>View all work</a>
        </div>
        <div className="bd-projects">
          {['onestepprint', 'stock-trading-app', 'investment-modules', 'markets-overview'].map((id, i) => <ProjectCard key={id} project={byId(id)} ctx={ctx} as="div" to="work" rise order={i} />)}
        </div>
        </>}
      </section>

      <section id="about-teaser-group" className={ctx.cls('about-teaser-group', 'bd-section bd-story')} onClick={(e) => ctx.act('about-teaser-group', e)}>
        <div id="about-bio" className={ctx.cls('about-bio')} onClick={(e) => ctx.act('about-bio', e)}>
          <h2>Who I am</h2>
          <ReadingText>
            I design trading and wealth products
            <span className="bd-inline bd-mini is-dark"><span className="bd-voice"><i style={{ height: 12 }} /><i style={{ height: 26 }} /><i style={{ height: 18 }} /></span></span>
            as one system: research the flow, build it once in the design system
            <span className="bd-inline bd-mini is-parts"><i /><i /><i /></span>
            and QA it against the build. At BP Equities, that took conversion from 1.2% to 4.4%.
            <span className="bd-inline bd-mini is-egg"><Egg /></span>
          </ReadingText>
        </div>
        <div className="bd-story-foot">
          <ul id="about-skills" className={ctx.cls('about-skills', 'bd-chips')} onClick={(e) => ctx.act('about-skills', e)}>
            {['Figma', 'Interaction design', 'Design QA', 'UX research', 'Product strategy'].map((s) => <li key={s}>{s}</li>)}
          </ul>
          <a id="about-more-cta" className={ctx.cls('about-more-cta', 'btn is-dark')} href="#about" onClick={(e) => ctx.act('about-more-cta', e, 'about')}>More about me</a>
        </div>
        <ul id="hero-stats" className={ctx.cls('hero-stats', 'bd-stats')} onClick={(e) => ctx.act('hero-stats', e)}>
          <li><Count to={5} />years of experience</li>
          <li><Count to={10} suffix="+" />projects shipped</li>
          <li><Count to={4} />investor apps on one design system</li>
        </ul>
      </section>
    </Board>
  );
}

/* ══ Work ══ */
function WorkSoon({ as: Heading, children }) {
  return (
    <div className="bd-soon" data-rise>
      <div>
        <p className="bd-soon-tag">Coming soon</p>
        <Heading>My work is still hatching.</Heading>
        <p className="bd-tag">I would rather show you finished case studies than half of one, so they are staying warm a little longer.</p>
        {children}
      </div>
      <HatchEggs />
    </div>
  );
}

const FILTERS = [['ALL', 'All'], ['FINTECH', 'Fintech'], ['DESIGN SYSTEM', 'Design system'], ['AI', 'AI'], ['WEB', 'Web']];

export function WorkPage({ ctx, filter, setFilter }) {
  if (WORK_COMING_SOON) {
    return (
      <Board page="work" ctx={ctx}>
        <section id="work-soon" className={ctx.cls('work-soon', 'bd-section is-soon-page')} onClick={(e) => ctx.act('work-soon', e)}>
          <WorkSoon as="h1">
            <div className="btns">
              <a className="btn is-dark" href="#experience" onClick={(e) => ctx.act('work-soon', e, 'experience')}>See my experience</a>
              <a className="btn" href={CV} download="Naveen_Pandey_CV.pdf" onClick={(e) => ctx.act('work-soon', e)}>Download CV</a>
            </div>
          </WorkSoon>
        </section>
      </Board>
    );
  }
  const shown = WORK_ORDER.filter((p) => filter === 'ALL' || [p.tag, ...p.categories].some((c) => c.toUpperCase() === filter));
  return (
    <Board page="work" ctx={ctx} arrivals={filter}>
      <section id="work-header" className={ctx.cls('work-header', 'bd-section bd-intro')} onClick={(e) => ctx.act('work-header', e)}>
        <h1 data-rise id="work-headline" className={ctx.cls('work-headline')} onClick={(e) => ctx.act('work-headline', e)}>
          <span className="bd-stack" aria-hidden="true">
            {['pigeon-edu', 'stock-trading-app', 'investment-modules'].map((id) => <i key={id} className={`is-${id}`}><Cover project={byId(id)} /></i>)}
          </span>
          Selected work
        </h1>
        <p id="work-intro" className={ctx.cls('work-intro', 'bd-tag')} onClick={(e) => ctx.act('work-intro', e)}>Trading apps, investment modules, design systems and internal tools.</p>
        <div id="work-filters" className={ctx.cls('work-filters', 'filter-row')} role="group" aria-label="Filter projects">
          {FILTERS.map(([id, label]) => (
            <button key={id} type="button" className="filter-btn" aria-pressed={filter === id} onClick={(e) => { e.stopPropagation(); setFilter(id); }}>{label}</button>
          ))}
        </div>
        <p id="work-counter" className={ctx.cls('work-counter', 'bd-small')} role="status">Showing {shown.length} of {PROJECTS.length} projects</p>
      </section>
      <section id="work-grid" className={ctx.cls('work-grid', 'bd-section bd-projects')}>
        {shown.map((p, i) => <ProjectCard key={p.id} project={p} ctx={ctx} rise={i > 3} order={i} />)}
      </section>
    </Board>
  );
}

/* ══ About ══ */
const ROLES = [
  { id: 'neo', dates: 'Dec 2025 – Present', company: 'Neo Wealth and Asset Management', role: 'Product Designer, Goa', result: '2 internal tools', did: ['AI voice-based trading app for Android and iOS.', 'Mutual fund portal for the web, in progress.', 'Design system across web and mobile.', 'Two internal tools: invoicing, and an AI chatbot now live in the company.'], with: ['Figma', 'Design systems', 'Conversation design', 'Interaction design', 'UX research', 'iOS / Android'] },
  { id: 'bp', dates: 'Feb 2024 – Dec 2025', company: 'BP Equities', role: 'Sr. Executive UI/UX Designer, Mumbai', result: '1.2% → 4.4% conversion', did: ['Designed the Mutual Funds, Option Chain and WealthBasket modules.', 'Designed landing pages alongside the product.', '40K → 61K Instagram followers.'], with: ['Figma', 'Mutual funds', 'Option chain', 'WealthBasket', 'Landing pages'] },
  { id: 'skydreams', dates: 'May 2023 – Jan 2024', company: 'Skydreams', role: 'Product Designer, Mumbai', result: '100% first-launch approval', did: ['Web design for 5 clients.', 'Responsive design, prototyping and developer handoff.'], with: ['Figma', 'Web design', 'Responsive design', 'Prototyping', 'Developer handoff'] },
  { id: 'pigeon', dates: 'Nov 2021 – Apr 2023', company: 'Pigeon Edu Technology', role: 'UI & Graphic Designer, Bengaluru', result: '2,000+ students', did: ['Dashboard design.', 'Study material design for 2,000+ students.'], with: ['Figma', 'Adobe Photoshop', 'Illustrator', 'Dashboard design', 'Study material design'] },
  { id: 'freelance', dates: 'Freelance', company: 'Freelance', role: 'Product Designer', result: '3 engagements', did: ['The Souled Store', 'Plus365 (Abu Dhabi)', 'Key Education Foundation'], with: [] }
];
const Bridge = () => (
  <svg className="bd-bridge" viewBox="0 0 240 90" aria-hidden="true"><path d="M4 66h232M40 66v20m160-20v20M20 66l30-40h140l30 40M50 26v40m35-40v40m35-40v40m35-40v40m35-40v40M50 26l35 40 35-40 35 40 35-40" /></svg>
);
const CERTS = ['PMI: Becoming an AI-First Product Leader', 'PMI: Technical Product Management', 'PMI: Product Management First Steps', 'PMI: Product Strategy & Roadmap', 'Google (Udacity): Product Design', 'Product School: AI Micro-Certification', 'Outskill: Generative AI Mastermind', 'FutureLearn: Digital Skills, User Experience', 'Coursera: Low-Fidelity Prototype', 'Infosys Springboard: HTML5, The Language', 'Simplilearn: Introduction to Front End Development'];
const SKILLS = [
  ['product', 'Product design', ['Product strategy', 'UX strategy', 'Product discovery', 'Interaction design', 'Information architecture', 'User flows', 'Prototyping', 'UI design', 'Wireframes']],
  ['research', 'Research and strategy', ['Design QA', 'Functional QA', 'UX research', 'Stakeholder interviewing', 'Feature scoping']],
  ['tools', 'Design tools', ['Figma', 'Adobe Photoshop', 'Illustrator', 'InDesign', 'HTML & CSS', 'Postman']],
  ['ai', 'AI and prototyping tools', ['Cursor', 'Lovable', 'Framer']],
  ['visual', 'Visual and marketing design', ['Branding', 'Content design', 'Social & email campaign design']]
];

export function AboutPage({ ctx }) {
  return (
    <Board page="about" ctx={ctx}>
      <section id="about-header" className={ctx.cls('about-header', 'bd-section about-hero')} onClick={(e) => ctx.act('about-header', e)}>
        <div>
          <h1 data-rise id="about-hero-title" className={ctx.cls('about-hero-title')} onClick={(e) => ctx.act('about-hero-title', e)}>Senior product designer</h1>
          <p data-rise className="bd-tag">5 years designing fintech for web and mobile, from an AI voice-based trading app to mutual funds and wealth dashboards.</p>
          <div id="about-hero-ctas" className={ctx.cls('about-hero-ctas', 'btns')} onClick={(e) => ctx.act('about-hero-ctas', e)}>
            <a className="btn is-dark" href={CV} download="Naveen_Pandey_CV.pdf" onClick={(e) => ctx.act('about-hero-ctas', e)}>Download CV</a>
            {WORK_COMING_SOON
              ? <a className="btn" href="#experience" onClick={(e) => ctx.act('about-hero-ctas', e, 'experience')}>See my experience</a>
              : <a className="btn" href="#work" onClick={(e) => ctx.act('about-hero-ctas', e, 'work')}>View work</a>}
          </div>
        </div>
        <div className="bd-desk">
          <Thing id="about-portrait" x={92} y={10} tilt={4} className="bd-polaroid" ctx={ctx}>
            <i className="bd-tape" aria-hidden="true" />
            <div className="portrait-frame"><img src={PHOTO} alt="Naveen Pandey" /></div>
            <p>Me, on a deadline.</p>
          </Thing>
          <Thing id="about-hen" x={14} y={300} tilt={-6} order={2} ctx={ctx}><LayingHen /></Thing>
        </div>
      </section>

      <section id="about-whoiam" className={ctx.cls('about-whoiam', 'bd-section bd-story')} onClick={(e) => ctx.act('about-whoiam', e)}>
        <div id="whoiam-prose" className={ctx.cls('whoiam-prose')} onClick={(e) => ctx.act('whoiam-prose', e)}>
          <h2>Who I am</h2>
          <ReadingText>I design trading and wealth products as one system: research the flow, build it once in the design system, and QA it against the build. At BP Equities, that took conversion from 1.2% to 4.4%.</ReadingText>
        </div>
        <dl className="spec-table">
          {[['Location', 'Goa, India'], ['Domain', 'Fintech'], ['Focus', 'Trading and wealth, design systems, internal tools'], ['Availability', 'Open to full-time roles and select contracts']].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
      </section>

      <section id="about-experience" className={ctx.cls('about-experience', 'bd-section')} onClick={(e) => ctx.act('about-experience', e)}>
        <div className="bd-title" data-rise>
          <h2>Where I have worked</h2>
          <a id="about-exp-cta" className={ctx.cls('about-exp-cta', 'btn')} href="#experience" onClick={(e) => ctx.act('about-exp-cta', e, 'experience')}>See my experience</a>
        </div>
        <ul className="bd-places">
          {ROLES.slice(0, 4).map((r) => <li key={r.id} data-rise><b>{r.company}</b><span>{r.role}</span><span>{r.dates}</span></li>)}
        </ul>
      </section>

      <section id="about-edu-certs" className={ctx.cls('about-edu-certs', 'bd-section bd-learn')} onClick={(e) => ctx.act('about-edu-certs', e)}>
        <div data-rise id="about-education" className={ctx.cls('about-education', 'bd-card')} onClick={(e) => ctx.act('about-education', e)}>
          <h2>Education</h2>
          <h3>B.Tech Civil Engineering</h3>
          <p>ABES Engineering College, Ghaziabad</p>
          <p className="bd-small">2015 – 2019</p>
          <Bridge />
        </div>
        <div data-rise style={{ '--i': 1 }} id="about-certifications" className={ctx.cls('about-certifications', 'bd-card')} onClick={(e) => ctx.act('about-certifications', e)}>
          <h2>Certifications</h2>
          <ul className="bd-certs">{CERTS.map((c) => <li key={c}>{c}</li>)}</ul>
          <p className="bd-small">Need verification? Reach me on <a href="https://linkedin.com/in/naveen-pandey85/" target="_blank" rel="noopener noreferrer">LinkedIn</a>.</p>
        </div>
      </section>

      <section id="about-skills" className={ctx.cls('about-skills', 'bd-section')} onClick={(e) => ctx.act('about-skills', e)}>
        <div className="bd-title" data-rise><h2>Skills</h2></div>
        <div className="bd-skills">
        <Toolbox />
        <div>
        {SKILLS.map(([id, title, items]) => (
          <div data-rise key={id} id={`skills-${id}`} className={ctx.cls(`skills-${id}`, 'bd-skill')} onClick={(e) => ctx.act(`skills-${id}`, e)}>
            <h3>{title}</h3>
            <ul className="bd-chips">{items.map((s) => <li key={s}>{s}</li>)}</ul>
          </div>
        ))}
        </div>
        </div>
      </section>
    </Board>
  );
}

/* ══ Experience ══ */
const GROWTH = {
  neo: [<Hen />, 'Running the coop'],
  bp: [<Hen young />, 'Found my wings'],
  skydreams: [<Chick />, 'First steps'],
  pigeon: [<Chick hatching />, 'Hatched']
};

export function ExperiencePage({ ctx }) {
  const free = ROLES[4];
  return (
    <Board page="experience" ctx={ctx}>
      <section id="exp-header" className={ctx.cls('exp-header', 'bd-section bd-intro')} onClick={(e) => ctx.act('exp-header', e)}>
        <span className="bd-growth" aria-hidden="true">{[<Egg />, <Chick hatching />, <Chick />, <Hen young />, <Hen />].map((d, i) => <i key={i} data-drop="" style={{ '--i': i * 2 }}>{d}</i>)}</span>
        <h1 data-rise id="exp-headline" className={ctx.cls('exp-headline')} onClick={(e) => ctx.act('exp-headline', e)}>From civil engineer to product designer</h1>
        <p data-rise className="bd-tag">One engineering degree, four companies and five years of designing for people who trade, invest and study.</p>
      </section>

      <section id="exp-timeline" className={ctx.cls('exp-timeline', 'bd-section bd-timeline')} onClick={(e) => ctx.act('exp-timeline', e)}>
        {ROLES.slice(0, 4).map((r) => (
          <article key={r.id} data-rise id={`exp-row-${r.id}`} className={ctx.cls(`exp-row-${r.id}`, 'bd-stage')} onClick={(e) => ctx.act(`exp-row-${r.id}`, e)}>
            <div className="bd-stage-art" aria-hidden="true"><i>{GROWTH[r.id][0]}</i><p>{GROWTH[r.id][1]}</p></div>
            <div className="bd-card bd-role">
              <div>
                <p className="bd-small">{r.dates}</p>
                <h2>{r.company}</h2>
                <p>{r.role}</p>
              </div>
              <ul className="bd-list">{r.did.map((d) => <li key={d}>{d}</li>)}</ul>
              <p className="bd-role-foot"><span className="bd-result">{r.result}</span><span className="bd-small">{r.with.join(', ')}</span></p>
            </div>
          </article>
        ))}
        <article data-rise id="exp-row-degree" className={ctx.cls('exp-row-degree', 'bd-stage')} onClick={(e) => ctx.act('exp-row-degree', e)}>
          <div className="bd-stage-art" aria-hidden="true"><i><Egg /></i><p>Just an egg</p></div>
          <div className="bd-degree">
            <p className="bd-small">2015 – 2019</p>
            <h2>B.Tech Civil Engineering</h2>
            <p>ABES Engineering College, Ghaziabad</p>
            <Bridge />
          </div>
        </article>
      </section>

      <section id="exp-row-freelance" className={ctx.cls('exp-row-freelance', 'bd-section')} onClick={(e) => ctx.act('exp-row-freelance', e)}>
        <div className="bd-title" data-rise><h2>Also freelance</h2></div>
        <div className="bd-desk bd-lessons">
          {free.did.map((d, i) => (
            <Thing key={d} id={`exp-free-${i + 1}`} x={[10, 350, 690][i]} y={[18, 40, 12][i]} tilt={[-3, 2, -2][i]} order={i} className="bd-note is-wide" ctx={ctx}>
              <i className="bd-pin" aria-hidden="true" />{d}
            </Thing>
          ))}
        </div>
      </section>
    </Board>
  );
}

/* ══ Contact ══ */
export function ContactPage({ ctx }) {
  const [status, setStatus] = React.useState('');
  const send = (e) => {
    e.preventDefault();
    const f = e.currentTarget.elements;
    const value = (name) => f[name]?.value?.trim() || '';
    const subject = encodeURIComponent(`Portfolio Inquiry from ${value('name') || 'Visitor'}`);
    const body = encodeURIComponent(`From: ${value('name')} (${value('email')})\n${value('engagement') ? `Type: ${value('engagement')}\n` : ''}\n${value('message')}`);
    window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
    setStatus('Opening your email app with your message filled in. Please press Send there.');
  };
  return (
    <Board page="contact" ctx={ctx}>
      <section id="contact-hero-group" className={ctx.cls('contact-hero-group', 'bd-section bd-write')} onClick={(e) => ctx.act('contact-hero-group', e)}>
        <div>
          <div id="contact-headline" className={ctx.cls('contact-headline')} onClick={(e) => ctx.act('contact-headline', e)}>
            <h1 data-rise>Hiring a fintech designer? Talk to me.</h1>
          </div>
          <p className="bd-tag">Senior product designer for trading and wealth products, design systems and internal tools. Open to full-time roles and select contracts.</p>
          <div id="contact-channels" className={ctx.cls('contact-channels', 'bd-channels')} onClick={(e) => ctx.act('contact-channels', e)}>
            <div className="btns">
              <a className="btn is-dark" href={`mailto:${EMAIL}`}>{EMAIL}</a>
              <button type="button" className="btn" onClick={(e) => { e.stopPropagation(); ctx.copyEmail(); }}>{ctx.copied ? 'Copied' : 'Copy'}</button>
            </div>
            <p className="bd-small">Goa, India (UTC +5:30)</p>
            <div className="bd-socials"><Socials /></div>
          </div>
          <div className="bd-desk is-low">
            <Thing id="contact-open-cell" x={0} y={16} tilt={-3} className="bd-note is-wide" ctx={ctx}>
              <i className="bd-pin" aria-hidden="true" />
              What to expect:
              <ul>
                <li>Reply within 24h</li>
                <li>Overlap with EU and US mornings</li>
                <li>Open to remote and hybrid</li>
              </ul>
            </Thing>
            <Thing id="contact-clock" x={330} y={40} tilt={6} ctx={ctx}><Clock /></Thing>
          </div>
        </div>
        <div data-rise style={{ '--i': 2 }} id="contact-form-box" className={ctx.cls('contact-form-box', 'bd-letter')} onClick={(e) => ctx.act('contact-form-box', e)}>
          <i className="bd-tape" aria-hidden="true" />
          <h2>Send a message</h2>
          <form onSubmit={send}>
            <label htmlFor="ed-name">Name or company</label>
            <input id="ed-name" name="name" autoComplete="name" type="text" required />
            <label htmlFor="ed-email">Email</label>
            <input id="ed-email" name="email" autoComplete="email" type="email" required />
            <label htmlFor="ed-engagement">What is it about? (optional)</label>
            <select id="ed-engagement" name="engagement" defaultValue="">
              <option value="" disabled>Choose one</option>
              <option value="full-time">Full-time role</option>
              <option value="contract">Contract</option>
              <option value="freelance">Freelance project</option>
              <option value="consulting">Consulting</option>
              <option value="hi">Just saying hi</option>
            </select>
            <label htmlFor="ed-msg">Message</label>
            <textarea id="ed-msg" name="message" rows={5} required />
            <button type="submit" className={`btn is-dark bd-send ${status ? 'is-sent' : ''}`}>
              Send message
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11l18-8-6 18-4-7zM11 14L21 3" /></svg>
            </button>
            <p className="bd-small" role="status">{status || 'Opens your email app to send.'}</p>
          </form>
        </div>
      </section>
    </Board>
  );
}
