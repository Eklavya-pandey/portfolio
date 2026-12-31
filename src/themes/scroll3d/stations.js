/* One stop on the scroll per entry. Dark and light rooms take turns. */
import { WORK_COMING_SOON } from '../../data/workStatus';
import { PROJECTS } from '../../data/projectsData';

export const EMAIL = 'naveen85pandey@gmail.com';

/* What a project shows on its stop in Work. Projects can also carry their own `stop`. */
const STOPS = {
  amul: {
    title: 'AMUL',
    figure: 'milkcan',
    heading: 'From one pail to your toast. You scroll, the milk runs.',
    did: ['Follow the milk from a village to breakfast', 'Red dots and painted drawings, as on Amul’s hoardings', 'Find a product and see what is in it']
  },
  indigo: {
    title: 'INDIGO',
    figure: 'aeroplane',
    heading: 'What if IndiGo were an anime? You scroll, it flies.',
    did: ['Take off in Delhi by day, land in Mumbai at night', 'Pick a seat and see the view from its window', 'Keep a souvenir boarding pass']
  },
  onestepprint: {
    title: 'ONESTEPPRINT',
    figure: 'printer',
    heading: 'A printing website that scrolls like a print job.',
    did: ['One page became a multi-page site', 'Four CMYK dots carry the story', 'Built together with the developer']
  }
};

/* The Work section: one stop per case study, newest first */
const WORK = WORK_COMING_SOON ? [] : PROJECTS.map((p) => {
  const stop = p.stop || STOPS[p.slug] || {};
  const year = p.date.match(/\d{4}/)?.[0] || p.date;
  return {
    id: p.slug,
    tick: year,
    label: p.name,
    title: stop.title || p.name.toUpperCase(),
    figure: stop.figure || 'desk',
    years: year,
    role: p.tag === 'CONCEPT' ? 'Self-started concept' : `Client work, ${p.services}`,
    heading: stop.heading || p.tagline,
    didTitle: 'What is in it',
    did: stop.did,
    caseSlug: p.slug
  };
});

/* The timeline: the career, in order */
const TIMELINE = [
  {
    id: 'intro',
    tick: 'Hi',
    label: 'Intro',
    title: 'NAVEEN',
    figure: 'portrait',
    heading: 'Senior product designer,\ncivil engineer by degree.',
    text: 'I design trading and wealth apps at Neo in Goa. These are the places that got me here, in order, from 2015 to now.',
    start: 'Start at 2015'
  },
  {
    id: 'abes',
    tick: '2015–19',
    label: 'ABES',
    title: 'ENGINEER',
    figure: 'bridge',
    years: '2015 — 2019',
    role: 'B.Tech in Civil Engineering, ABES Engineering College',
    heading: 'I studied how to stop bridges from falling down. Then I found buttons.',
    didTitle: 'What stayed with me',
    did: ['Every load needs a path', 'Check that it holds before anyone walks on it']
  },
  {
    id: 'pigeon',
    tick: '2021–23',
    label: 'Pigeon Edu',
    title: 'PIGEON EDU',
    figure: 'classroom',
    years: '2021 — 2023',
    role: 'UI & Graphic Designer, Bengaluru',
    heading: 'Online classes for real students. No pigeons were taught.',
    did: ['Dashboard design', 'Study material design for 2,000+ students']
  },
  {
    id: 'skydreams',
    tick: '2023–24',
    label: 'Skydreamers Club',
    title: 'SKYDREAMERS CLUB',
    figure: 'megaphone',
    years: '2023 — 2024',
    role: 'UI/UX Designer, Mumbai',
    heading: 'A digital marketing agency. Five clients, one megaphone, no shouting.',
    did: ['Web design for 5 clients', '100% approval at first launch', 'Responsive design, prototyping and developer handoff']
  },
  {
    id: 'bp',
    tick: '2024–25',
    label: 'BP Equities',
    title: 'BP EQUITIES',
    figure: 'bull',
    years: '2024 — 2025',
    role: 'Sr. Executive UI/UX Designer, Mumbai',
    heading: 'Conversion went from 1.2% to 4.4%. The bull was pleased.',
    did: ['Designed the Mutual Funds, Option Chain and WealthBasket modules', 'Designed landing pages alongside the product', '40K → 61K Instagram followers']
  },
  {
    id: 'freelance',
    tick: 'Freelance',
    label: 'On the side',
    title: 'FREELANCE',
    figure: 'desk',
    years: 'On the side',
    role: 'Product Designer, powered by chai',
    heading: 'Three engagements, one laptop, too many cups.',
    didTitle: 'For whom',
    did: ['The Souled Store', 'Plus365 (Abu Dhabi)', 'Key Education Foundation']
  },
  {
    id: 'neo',
    tick: '2025–now',
    label: 'Neo Wealth',
    title: 'NEO WEALTH',
    figure: 'phone',
    years: '2025 — now',
    role: 'Product Designer, Goa',
    heading: 'A trading app you can talk to. It even listens.',
    did: ['AI voice-based trading app for Android and iOS', 'Mutual fund portal for the web, in progress', 'Design system across web and mobile', 'Two internal tools: invoicing, and an AI chatbot now live in the company']
  },
  WORK_COMING_SOON ? {
    id: 'work',
    tick: 'Soon',
    label: 'Work',
    title: 'COMING SOON',
    figure: 'printer',
    years: 'Coming soon',
    role: 'Case studies',
    heading: 'The case studies are still printing. Please do not open the tray.',
    text: 'I would rather show you finished work than half of it. Meanwhile, the next stop is real.'
  } : {
    id: 'work',
    tick: 'Work',
    label: 'Case studies',
    title: 'WORK',
    figure: 'gallery',
    years: 'The work',
    role: `${WORK.length} case studies`,
    heading: 'The projects have a room of their own. Mind the step.',
    didTitle: 'What is inside',
    did: ['Websites and apps for real clients', 'Concepts I made for myself'],
    opensWork: true
  },
  {
    id: 'contact',
    tick: 'Now',
    label: 'Contact',
    title: 'SAY HELLO',
    figure: 'portrait',
    heading: 'Open to full-time roles and select contracts.',
    text: 'Your project could be the next stop on this line.',
    contact: true
  }
].map((s, i) => ({ ...s, light: i % 2 === 1 && s.figure !== 'portrait' })); // the photo is made of light, so it needs the dark

/* The scene knows one row of stops: first the timeline, then Work */
export const STATIONS = [...TIMELINE, ...WORK.map((s, i) => ({ ...s, inWork: true, light: i % 2 === 1 }))];
export const GATE = TIMELINE.findIndex((s) => s.id === 'work');
export const CONTACT = TIMELINE.length - 1;
export const FIRST_WORK = WORK.length ? TIMELINE.length : GATE;
export const LAST = STATIONS.length - 1;

/* One step on. Work is a side room: both of its ends lead back to the timeline. */
export function stepFrom(index, dir) {
  if (!STATIONS[index].inWork) return Math.min(CONTACT, Math.max(0, index + dir));
  if (index === FIRST_WORK && dir < 0) return GATE;
  if (index === LAST && dir > 0) return CONTACT;
  return index + dir;
}

/* The other themes link here with their own addresses */
export function stationFromPath(path) {
  const slug = path.match(/^\/work\/([\w-]+)/)?.[1];
  const found = slug ? STATIONS.findIndex((s) => s.caseSlug === slug) : -1;
  if (found >= 0) return found;
  if (path.startsWith('/contact')) return CONTACT;
  return path.startsWith('/work') ? FIRST_WORK : 0;
}

/* The case study an address opens, if there is one */
export function caseFromPath(path) {
  const slug = path.match(/^\/work\/([\w-]+)/)?.[1];
  return STATIONS.some((s) => slug && s.caseSlug === slug) ? slug : null;
}
