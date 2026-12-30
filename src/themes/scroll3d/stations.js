/* One stop on the scroll per entry. Dark and light rooms take turns. */
import { WORK_COMING_SOON } from '../../data/workStatus';

export const EMAIL = 'naveen85pandey@gmail.com';

export const STATIONS = [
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
  WORK_COMING_SOON ? {
    id: 'onestepprint',
    tick: 'Soon',
    label: 'Work',
    title: 'COMING SOON',
    figure: 'printer',
    years: 'Coming soon',
    role: 'Case studies',
    heading: 'The case studies are still printing. Please do not open the tray.',
    text: 'I would rather show you finished work than half of it. Meanwhile, the next stops are real.'
  } : {
    id: 'onestepprint',
    tick: 'Case',
    label: 'OneStepPrint',
    title: 'ONESTEPPRINT',
    figure: 'printer',
    years: 'Case study',
    role: 'UI design and prototyping, 2023',
    heading: 'A printing website that scrolls like a print job.',
    didTitle: 'What happened',
    did: ['One page became a multi-page site', 'Four CMYK dots carry the story', 'Built together with the developer'],
    caseSlug: 'onestepprint'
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
  ...(WORK_COMING_SOON ? [] : [{
    id: 'amul',
    tick: '2026',
    label: 'Amul',
    title: 'AMUL',
    figure: 'milkcan',
    years: 'Just for fun',
    role: 'Self-started concept, 2026',
    heading: 'From one pail to your toast. You scroll, the milk runs.',
    didTitle: 'What is in it',
    did: ['Follow the milk from a village to breakfast', 'Red dots and painted drawings, as on Amul’s hoardings', 'Find a product and see what is in it'],
    caseSlug: 'amul'
  }, {
    id: 'indigo',
    tick: '2026',
    label: 'IndiGo',
    title: 'INDIGO',
    figure: 'aeroplane',
    years: 'Just for fun',
    role: 'Self-started concept, 2026',
    heading: 'What if IndiGo were an anime? You scroll, it flies.',
    didTitle: 'What is in it',
    did: ['Take off in Delhi by day, land in Mumbai at night', 'Pick a seat and see the view from its window', 'Keep a souvenir boarding pass'],
    caseSlug: 'indigo'
  }]),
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

/* The other themes link here with their own addresses */
export function stationFromPath(path) {
  const slug = path.match(/^\/work\/([\w-]+)/)?.[1];
  const id = slug || (path.startsWith('/contact') ? 'contact' : path.startsWith('/work') ? (WORK_COMING_SOON ? 'onestepprint' : 'amul') : 'intro');
  return Math.max(0, STATIONS.findIndex((s) => s.id === id));
}
