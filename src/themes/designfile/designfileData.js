/**
 * Design File Theme — Data Layer (NAVEEN_PORTFOLIO.fig)
 * Reads real content and shared PROJECTS source directly.
 * 5 pages: Home, Work, About, Experience, Contact.
 */
import {
  PROJECTS,
  EXPERIENCES,
  FREELANCE_ROLES,
  EDUCATION,
  CERTIFICATIONS,
  SKILL_GROUPS
} from '../editorial/editorialData';
import { EDITORIAL_CONTENT } from '../editorial/editorialContent';
import { WORK_COMING_SOON } from '../../data/workStatus';
import { portfolioData } from '../../data/portfolioData';

export {
  PROJECTS,
  EXPERIENCES,
  FREELANCE_ROLES,
  EDUCATION,
  CERTIFICATIONS,
  SKILL_GROUPS,
  EDITORIAL_CONTENT,
  portfolioData
};

/* The one finished case study comes first */
const FILTERS = [['ALL', 'All'], ['FINTECH', 'Fintech'], ['DESIGN SYSTEM', 'Design system'], ['AI', 'AI'], ['WEB', 'Web']];
/* A filter earns its place when it leaves something out */
export const WORK_FILTERS = FILTERS.filter(([id]) => {
  const kept = PROJECTS.filter((p) => [p.tag, ...p.categories].some((c) => c.toUpperCase() === id)).length;
  return id === 'ALL' || (kept > 0 && kept < PROJECTS.length);
});
export const WORK_ORDER = [...PROJECTS].sort((a, b) => Number(Boolean(b.hasCaseStudy)) - Number(Boolean(a.hasCaseStudy)));

/* ─── Navigation Pages matching virtual Figma design file structure ─── */
export const PAGES = [
  { id: 'home', label: 'Home', icon: '◆' },
  { id: 'work', label: 'Work', icon: '◆' },
  { id: 'about', label: 'About', icon: '◆' },
  { id: 'experience', label: 'Experience', icon: '◆' },
  { id: 'contact', label: 'Contact', icon: '◆' }
];

/* ─── Dedicated Artboard Frame per Page ─── */
export const PAGE_FRAMES = {
  home: [
    { id: 'frame-home', page: 'home', name: 'Home', tag: '00 // HOME', w: 1120 }
  ],
  work: [
    { id: 'frame-work', page: 'work', name: 'Work', tag: '01 // WORK', w: 1120 }
  ],
  about: [
    { id: 'frame-about', page: 'about', name: 'About', tag: '02 // ABOUT', w: 1120 }
  ],
  experience: [
    { id: 'frame-experience', page: 'experience', name: 'Experience', tag: '03 // EXPERIENCE', w: 1120 }
  ],
  contact: [
    { id: 'frame-contact', page: 'contact', name: 'Contact', tag: '04 // CONTACT', w: 1120 }
  ]
};

/* ─── Layers per page ─── */
/* [id, label, type, children] keeps the tree readable */
const layer = ([id, label, type = 'component', children]) => ({
  id,
  label,
  fullName: label,
  type,
  ...(PROJECTS.some((p) => p.id === id) ? { projectId: id } : {}),
  ...(children ? { children: children.map(layer) } : {})
});
const HEADER = ['hdr-group', 'Navigation', 'frame', [['hdr-logo', 'Photo'], ['hdr-nav', 'Page links', 'frame', [['hdr-nav-work', 'Work'], ['hdr-nav-about', 'About'], ['hdr-nav-experience', 'Experience'], ['hdr-nav-contact', 'Contact']]], ['hdr-cv', 'Download CV']]];
const SOCIALS = (at) => [`${at}-socials`, 'Social links', 'frame', [[`${at}-linkedin`, 'LinkedIn'], [`${at}-behance`, 'Behance'], [`${at}-whatsapp`, 'WhatsApp']]];
const FOOTER = ['cta-group', 'Talk to me', 'frame', [['cta-headline', 'Headline', 'text'], ['cta-email', 'Buttons', 'frame', [['cta-contact', 'Go to contact'], ['cta-copy', 'Copy my email']]], ['cta-theme-gaming', 'Super Naveen'], ['cta-theme-editorial', 'Futuristic'], ['cta-theme-windows98', 'Windows 98'], ['cta-theme-scroll3d', '3D Scroll'], SOCIALS('cta')]];

export const PAGE_LAYERS = {
  home: [
    ['frame-home', 'Home', 'frame', [
      HEADER,
      ['hero-group', 'Desk', 'frame', [
        ['hero-headline', 'Headline', 'text'],
        ['hero-portrait', 'Photo of Naveen'],
        ['hero-switch', 'Light switch'],
        ['hero-tag', 'Role', 'text'],
        ['hero-ctas', 'Buttons', 'frame', [['hero-cta-main', WORK_COMING_SOON ? 'See my experience' : 'View work'], ['hero-cta-cv', 'Download CV']]],
        ['play-hen-egg', 'Hen or egg'],
        ['play-omelette', 'Frying pan'],
        ['desk-note', 'Sticky note'],
        ['desk-chart', 'Conversion folder'],
        ['desk-voice', 'Voice tile'],
        ['desk-clock', 'Clock, Goa time'],
        ['desk-coin', 'Coin']
      ]],
      ['worked-with-group', 'Worked with', 'frame'],
      ['featured-work-group', 'Selected work', 'frame', WORK_COMING_SOON ? undefined : [
        ...PROJECTS.slice(0, 4).map((p) => [p.id, p.name || p.title]),
        ['home-view-all-cta', 'View all work']
      ]],
      ['about-teaser-group', 'Who I am', 'frame', [['about-bio', 'Story', 'text'], ['about-skills', 'Skills'], ['about-more-cta', 'More about me'], ['hero-stats', 'Numbers']]],
      FOOTER
    ]]
  ].map(layer),
  work: [
    ['frame-work', 'Work', 'frame', [
      HEADER,
      ...(WORK_COMING_SOON ? [['work-soon', 'Coming soon', 'frame', [['work-cta-main', 'See my experience'], ['work-cta-cv', 'Download CV']]]] : [
        ['work-header', 'Intro', 'frame', [['work-headline', 'Headline', 'text'], ['work-intro', 'Text', 'text'], ...(WORK_FILTERS.length > 1 ? [['work-filters', 'Filters'], ['work-counter', 'Counter', 'text']] : [])]],
        ['work-grid', 'Projects', 'frame', WORK_ORDER.map((p) => [p.id, p.title.length > 24 ? `${p.title.slice(0, 22)}…` : p.title])]
      ]),
      FOOTER
    ]]
  ].map(layer),
  about: [
    ['frame-about', 'About', 'frame', [
      HEADER,
      ['about-header', 'Intro', 'frame', [['about-hero-title', 'Headline', 'text'], ['about-hero-ctas', 'Buttons', 'frame', [['about-cta-cv', 'Download CV'], ['about-cta-main', WORK_COMING_SOON ? 'See my experience' : 'View work']]], ['about-portrait', 'Polaroid'], ['about-hen', 'Hen sticker']]],
      ['about-whoiam', 'Who I am', 'frame', [['whoiam-prose', 'Story', 'text']]],
      ['about-experience', 'Where I have worked', 'frame', [['about-exp-cta', 'See my experience']]],
      ['about-edu-certs', 'Education and certifications', 'frame', [['about-education', 'Education'], ['about-certifications', '11 certifications']]],
      ['about-skills', 'Skills', 'frame', [['about-toolbox', 'Toolbox'], ['skills-product', 'Product design'], ['skills-research', 'Research and strategy'], ['skills-tools', 'Design tools'], ['skills-ai', 'AI and prototyping'], ['skills-visual', 'Visual and marketing']]],
      FOOTER
    ]]
  ].map(layer),
  experience: [
    ['frame-experience', 'Experience', 'frame', [
      HEADER,
      ['exp-header', 'Intro', 'frame', [['exp-headline', 'Headline', 'text']]],
      ['exp-timeline', 'Timeline', 'frame', [['exp-row-neo', 'Neo Wealth'], ['exp-row-bp', 'BP Equities'], ['exp-row-skydreams', 'Skydreamers Club'], ['exp-row-pigeon', 'Pigeon Edu'], ['exp-row-degree', 'Civil engineering']]],
      ['exp-row-freelance', 'Freelance', 'frame', [['exp-free-1', 'The Souled Store'], ['exp-free-2', 'Plus365'], ['exp-free-3', 'Key Education']]],
      FOOTER
    ]]
  ].map(layer),
  contact: [
    ['frame-contact', 'Contact', 'frame', [
      HEADER,
      ['contact-hero-group', 'Letter desk', 'frame', [['contact-headline', 'Headline', 'text'], ['contact-channels', 'Email and links', 'frame', [['contact-email-link', 'Email'], ['contact-copy', 'Copy'], ['contact-linkedin', 'LinkedIn'], ['contact-behance', 'Behance'], ['contact-whatsapp', 'WhatsApp']]], ['contact-open-cell', 'Sticky note'], ['contact-clock', 'Clock, Goa time'], ['contact-form-box', 'Message form']]]
    ]]
  ].map(layer),
  playground: [
    {
      id: 'frame-playground-hero',
      label: '03 / PLAYGROUND',
      fullName: 'Playground Hero Frame',
      type: 'frame',
      children: [
        { id: 'pg-hero-title', label: 'Headline', fullName: 'Headline: SMALL EXPERIMENTS.', type: 'text' }
      ]
    },
    {
      id: 'frame-playground-fonts',
      label: 'Font Pairing',
      fullName: 'Font Pairing Studio Frame',
      type: 'frame',
      children: [
        { id: 'fonts-specimen-bar', label: 'Specimen Tester', fullName: 'Live Interactive Specimen Tester Input', type: 'component' },
        { id: 'fonts-presets-grid', label: 'Font Presets', fullName: '6 Technical Type Pairings Grid', type: 'component' }
      ]
    },
    {
      id: 'frame-playground-typing',
      label: 'Speed Typing',
      fullName: 'Speed Typing Benchmark Frame',
      type: 'frame',
      children: [
        { id: 'typing-tester', label: 'Typing Test', fullName: 'Speed Typing Test (WPM & Accuracy)', type: 'component' }
      ]
    },
    {
      id: 'frame-playground-ascii',
      label: 'Terminal ASCII',
      fullName: 'Terminal ASCII Art Studio Frame',
      type: 'frame',
      children: [
        { id: 'ascii-generator', label: 'ASCII Canvas', fullName: 'ASCII Art Canvas & Charset Controls', type: 'component' }
      ]
    }
  ]
};

/* ─── Easter Egg E2 Comment Notes (Exact cycling sequence) ─── */
export const COMMENT_NOTES = [
  'Hire me? Yes.',
  'Yes, the ticker is intentional.',
  'Case studies coming soon.'
];

/* ─── Version History (Resume Facts Only — Easter Egg 9) ─── */
export const VERSION_HISTORY = [
  {
    version: 'v4.0',
    period: 'Dec 2025 to present',
    company: 'Neo Wealth and Asset Management',
    desc: 'AI voice-based trading app, mutual fund portal (in progress), cross-platform design system.'
  },
  {
    version: 'v3.0',
    period: 'Feb 2024 to Dec 2025',
    company: 'BP Equities',
    desc: 'Mutual Funds, Option Chain and WealthBasket modules, conversion 1.2% to 4.4%.'
  },
  {
    version: 'v2.0',
    period: 'May 2023 to Jan 2024',
    company: 'Skydreamers Club',
    desc: '5 client web projects, 100% first-launch approval.'
  },
  {
    version: 'v1.0',
    period: 'Nov 2021 to Apr 2023',
    company: 'Pigeon Edu Technology',
    desc: 'Website and sales dashboard, study material for 2,000+ students.'
  }
];

/* ─── Assets: Real Components (Read-only list in edit mode) ─── */
export const ASSETS_COMPONENTS = [
  { id: 'btn-primary', name: 'Primary Button', category: 'Buttons', preview: 'VIEW WORK →', type: 'CTA button with arrow icon' },
  { id: 'btn-secondary', name: 'Secondary Button', category: 'Buttons', preview: 'DOWNLOAD CV', type: 'Outlined technical button' },
  { id: 'card-project', name: 'Project Card', category: 'Cards', preview: 'Case Study Card', type: 'Crosshatch cover, 2x2 metrics, preview link' },
  { id: 'chip-tag', name: 'Tag Chip', category: 'Tags', preview: 'FIGMA', type: 'Mono uppercase tech badge' },
  { id: 'header-section', name: 'Section Header', category: 'Typography', preview: '01 // FEATURED_WORK', type: 'Technical section indicator line' }
];

/* ─── Variables: Real Tokens (Read-only list in edit mode) ─── */
export const VARIABLES_TOKENS = [
  { name: 'Color / Yolk', value: '#FFC928', group: 'Color' },
  { name: 'Color / Selection Blue', value: '#0D99FF', group: 'Color' },
  { name: 'Color / Ink', value: '#1D1D1F', group: 'Color' },
  { name: 'Color / Secondary Muted', value: '#6B6B6B', group: 'Color' },
  { name: 'Color / Border Subtle', value: '#E6E6E6', group: 'Color' },
  { name: 'Color / Canvas', value: '#F5F5F5', group: 'Color' },
  { name: 'Typography / Display H1', value: '72px / 1.12', group: 'Typography' },
  { name: 'Typography / Section H2', value: '44px / 1.1', group: 'Typography' },
  { name: 'Typography / Body Regular', value: '16px / 1.5', group: 'Typography' },
  { name: 'Typography / Chrome UI', value: '13px / 1.4', group: 'Typography' },
  { name: 'Typography / Mono Meta', value: '11px / 1.2', group: 'Typography' },
  { name: 'Spacing / XS', value: '4px', group: 'Spacing' },
  { name: 'Spacing / S', value: '8px', group: 'Spacing' },
  { name: 'Spacing / M', value: '16px', group: 'Spacing' },
  { name: 'Spacing / L', value: '24px', group: 'Spacing' },
  { name: 'Spacing / XL', value: '48px', group: 'Spacing' },
  { name: 'Spacing / Frame Gap', value: '80px', group: 'Spacing' }
];

/* ─── 10 Easter Egg Definitions for Discovery Counter ─── */
export const EASTER_EGG_DEFS = [
  { id: 1, name: "Naveen's Reply", hint: "Drop a comment on the canvas and wait for a response." },
  { id: 2, name: "Auto-Layout Preview", hint: "Try pressing Shift+A without anything selected." },
  { id: 3, name: "Distance Measurement", hint: "Hold Alt while hovering over an element." },
  { id: 4, name: "Zero-History Undo", hint: "Try undoing (Cmd+Z) when the history is completely empty." },
  { id: 5, name: "Save Attempt", hint: "Try saving your edits with Cmd+S." },
  { id: 6, name: "Make Logo Bigger", hint: "Ask the ⌘K command menu to make something bigger." },
  { id: 7, name: "Context Menu", hint: "Right-click anywhere on the design canvas." },
  { id: 8, name: "Outline View", hint: "Toggle wireframe outline mode with Cmd+Shift+Y." },
  { id: 9, name: "Version History", hint: "Inspect the file version chip in the header." },
  { id: 10, name: "Dev Mode", hint: "Inspect code by toggling Dev Mode with Shift+D." }
];

/* ─── Helper: Get Project by ID ─── */
export function getProjectById(id) {
  if (!id) return null;
  return PROJECTS.find((p) => p.id === id) || null;
}

/* ─── Helper: Get Frame by ID ─── */
export function getFrameById(frameId, page = 'home') {
  const frames = PAGE_FRAMES[page] || PAGE_FRAMES.home;
  const match = frames.find((f) => f.id === frameId);
  if (match) return match;
  for (const pageKey of Object.keys(PAGE_FRAMES)) {
    const found = PAGE_FRAMES[pageKey]?.find((f) => f.id === frameId);
    if (found) return found;
  }
  return null;
}

/* ─── Easter Eggs Storage Helpers (sessionStorage) ─── */
export function getDiscoveredEasterEggs() {
  try {
    const raw = sessionStorage.getItem('fig_easter_eggs');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function recordEasterEgg(id) {
  try {
    const current = getDiscoveredEasterEggs();
    if (!current.includes(id)) {
      const next = [...current, id];
      sessionStorage.setItem('fig_easter_eggs', JSON.stringify(next));
      window.dispatchEvent(new CustomEvent('fig_egg_found', { detail: { id, all: next } }));
      return next;
    }
    return current;
  } catch {
    return [];
  }
}

/* The name a layer has in the Layers panel */
export const getLayerName = (id) => {
  let name = null;
  const walk = (nodes) => nodes.forEach((n) => {
    if (n.id === id) name = n.label;
    if (n.children) walk(n.children);
  });
  Object.values(PAGE_LAYERS).forEach(walk);
  return name;
};
