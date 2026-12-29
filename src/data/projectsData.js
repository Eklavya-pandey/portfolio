/**
 * Single Authoritative Source of Truth for Projects and Case Studies
 * RULE: One source of truth. Every theme renders from that data. Never copy text into a theme file.
 * A theme changes styling and chrome only; content, copy and section order are identical everywhere.
 */

export const CASE_STUDIES = {
  indigo: {
    slug: 'indigo',
    title: 'IndiGo, if it were an anime',
    header: {
      heroImage: '/assets/projects/indigo/hero.jpg',
      heroWebp: '/assets/projects/indigo/hero.webp',
      heroAlt: 'A painted IndiGo aircraft on the runway in Delhi, under the words The Sky Is IndiGo',
      heroLabel: 'First screen',
      heroPosition: 'center top',
      title: 'IndiGo, if it were an anime',
      meta: {
        date: 'December 2026',
        services: 'Concept, art direction, UI design',
        client: 'None, a self-started concept',
        deliverables: 'A working website'
      }
    },
    links: [
      { label: 'Fly it yourself', href: '/indigo/index.html' },
      { label: 'See the live map', href: '/indigo/live.html' }
    ],
    brief: {
      label: 'BRIEF',
      text: 'IndiGo’s website is made for booking, and it does that job. I wanted to play with the other side: what if the airline looked like an anime, and you flew through its twenty years by scrolling? This is a concept made for fun. IndiGo did not ask for it and was not involved.'
    },
    challenge: {
      label: 'CHALLENGE',
      text: 'Tell twenty years of an airline in one scroll, and keep booking on the first screen.'
    },
    problem: {
      label: 'WHAT I NOTICED',
      heading: 'What I noticed on the real site',
      items: [
        'The first screen has offers and a form, but no aircraft',
        'The twenty-year story is one small card, far down the page',
        'Offers for fares, cards and hotels all come before it'
      ]
    },
    audience: {
      label: 'AUDIENCE',
      items: [
        'People who fly IndiGo and never heard how it began',
        'People who only want to book: the first screen has the real site’s fares, travellers and ways to pay',
        'Anyone on a phone, where the same flight works upright'
      ]
    },
    concept: {
      label: 'CONCEPT',
      title: 'One scroll, one flight.',
      intro: 'You scroll and the aircraft flies, from morning in Delhi to night in Mumbai. Every part of the story has its own place and its own weather.',
      colors: ['#4F9AD8', '#8FC4EC', '#7F7BA6', '#2E3AA8'],
      steps: [
        { num: 1, title: '2006, Delhi:', desc: 'a clear morning. The first aircraft rolls and takes off.' },
        { num: 2, title: '2009 to 2019, above the clouds:', desc: 'the airline grows, so a fleet gathers around the aircraft.' },
        { num: 3, title: '2020 to 2025, the mountains:', desc: 'rain and grey sky for the pandemic and the cancelled flights, with sun in between.' },
        { num: 4, title: 'Today, Kochi to Mumbai:', desc: 'low over the backwaters, then past the Sea Link with the city lit up, and down on the runway at night.' }
      ]
    },
    video: null,
    process: {
      label: 'PROCESS',
      heading: 'How it was made',
      items: [
        { phase: 'Borrow', detail: 'The scroll idea comes from a Vande Bharat train story by swagatux that I admired. I wanted to know if it could carry an airline.' },
        { phase: 'Paint', detail: 'The art was made with an AI image tool from written prompts. The interface uses only IndiGo blue and white, so the paintings carry the colour.' },
        { phase: 'Direct', detail: 'At first the aircraft changed its angle in plain sight, and it looked like a trick. Now each place keeps one angle, and clouds hide the change. Day turns to night behind one of them.' },
        { phase: 'Sound', detail: 'Engines at take-off, wind in the clouds and tyres on the runway follow the scroll. The music turns itself down for them.' },
        { phase: 'Board', detail: 'Search a route, pick a seat and see the view from its window. Then add your name and keep a boarding pass, clearly marked as a souvenir.' },
        { phase: 'Build', detail: 'Built with an AI coding assistant, in Three.js and GSAP. A second page shows IndiGo flights in the air, from open flight data.' }
      ]
    },
    pagesHeading: 'Stops on the way',
    pages: [
      { src: '/assets/projects/indigo/pages/delhi.webp', label: 'Take-off from Delhi' },
      { src: '/assets/projects/indigo/pages/storm.webp', label: 'The hard years' },
      { src: '/assets/projects/indigo/pages/kochi.webp', label: 'Kochi, today' },
      { src: '/assets/projects/indigo/pages/mumbai.webp', label: 'Night landing in Mumbai' },
      { src: '/assets/projects/indigo/pages/seat.webp', label: 'Choose your seat' },
      { src: '/assets/projects/indigo/pages/pass.webp', label: 'A pass to keep' },
      { src: '/assets/projects/indigo/pages/places.webp', label: 'New places to fly' },
      { src: '/assets/projects/indigo/pages/live.webp', label: 'Live flight map' }
    ],
    outcome: {
      label: 'OUTCOME',
      text: 'A working website for laptop and phone, with a full booking card, offers, a seat to choose, a boarding pass to keep and a live flight map. It is a concept, so it has not been tested with travellers.'
    },
    takeaways: {
      label: 'TAKEAWAYS',
      items: [
        'Weather and light tell the story before the words do. Rain explains 2020, and night says the journey is over.',
        'When something has to change, hide the change. People should stay in the scene.',
        'A playful page still needs its boring parts. Fares, offers and flight status are all here.'
      ]
    }
  },
  onestepprint: {
    slug: 'onestepprint',
    title: 'OneStepPrint website redesign',
    header: {
      heroImage: '/assets/projects/onestepprint/hero.jpg',
      heroWebp: '/assets/projects/onestepprint/hero.webp',
      heroAlt: 'OneStepPrint website hero',
      heroPosition: 'center top',
      title: 'OneStepPrint website redesign',
      meta: {
        date: '3 August 2023',
        services: 'UI design and prototyping',
        client: 'Viraj Patel',
        deliverables: 'Multi-page website',
        // company row is empty/hidden
      }
    },
    brief: {
      label: 'BRIEF',
      text: 'Viraj ran a printing business and had a single-page, pamphlet-style website. He wanted a multi-page site with a look and feel that matched printing.'
    },
    challenge: {
      label: 'CHALLENGE',
      text: 'Turn a single page into a multi-page site, and make scrolling feel like watching a print job.'
    },
    problem: {
      label: 'PROBLEM',
      items: [
        'Outdated single-page design',
        'Missing essential information',
        'Overwhelming use of colors',
        'No premium feel'
      ]
    },
    audience: {
      label: 'AUDIENCE',
      items: [
        'Businesses and individuals who need custom printing',
        'Skill levels from beginners to design professionals',
        'Different goals: business cards, promotional materials, personal projects'
      ]
    },
    concept: {
      label: 'CONCEPT',
      title: 'Scroll as a print job.',
      intro: 'Four CMYK color dots travel through the site from start to finish.',
      steps: [
        {
          num: 1,
          title: 'Dots enter:',
          desc: 'as the first section scrolls, the four dots pass through a scanner.'
        },
        {
          num: 2,
          title: 'Products come out:',
          desc: 'the products then pass through the scanner, showing the range of printing work.'
        },
        {
          num: 3,
          title: 'Capabilities:',
          desc: 'scrolling further reveals what the company can do.'
        },
        {
          num: 4,
          title: 'Printer graphics:',
          desc: 'printer visuals appear and match the design.'
        }
      ]
    },
    video: null,
    process: {
      label: 'PROCESS',
      items: [
        {
          phase: 'Research',
          detail: 'Reviewed engagement data. High bounce rates matched the outdated design.'
        },
        {
          phase: 'Competitors',
          detail: 'Compared online printers on design, content and experience.'
        },
        {
          phase: 'Ideation',
          detail: 'Content order, navigation, the scroll story, a palette drawn from print colors, and brand messaging.'
        },
        {
          phase: 'Wireframes',
          detail: 'A multi-page structure with clear navigation and separate pages with detailed information.'
        },
        {
          phase: 'Prototype',
          detail: 'I built the scroll prototype in Figma, so the developer could see exactly how the dots, scanner and products move.'
        },
        {
          phase: 'Build',
          detail: 'I sat with the developer to finish the build.'
        }
      ]
    },
    pages: [
      {
        src: '/assets/projects/onestepprint/pages/section-2.webp',
        label: 'Homepage'
      },
      {
        src: '/assets/projects/onestepprint/pages/section-3.webp',
        label: 'Products'
      },
      {
        src: '/assets/projects/onestepprint/pages/last.webp',
        label: 'Capabilities'
      }
    ],
    outcome: {
      label: 'OUTCOME',
      text: 'Designed, prototyped and built with the developer.'
    },
    takeaways: {
      label: 'TAKEAWAYS',
      items: [
        'Tie the design to what the business actually does, and visitors remember it.',
        'Motion can carry a story, but the content and navigation have to stay clear.',
        'Data and competitor review show where the real problems are.'
      ]
    }
  }
};

const ALL_PROJECTS = [
  {
    id: 'indigo',
    slug: 'indigo',
    name: 'IndiGo',
    tag: 'CONCEPT',
    category: 'concept',
    categories: ['Web', 'Concept'],
    title: 'IndiGo, if it were an anime',
    tagline: 'A playful concept: twenty years of the airline, told as one painted flight.',
    description: 'A playful concept: twenty years of the airline, told as one painted flight.',
    problemLine: 'You scroll and the aircraft flies, from its first morning in Delhi to a night landing in Mumbai.',
    metric: null,
    stats: null,
    role: 'Concept, art direction, UI design',
    services: 'Concept, art direction, UI design',
    shortRole: 'Art direction',
    date: 'December 2026',
    client: 'Self-started',
    company: '',
    cover: '/assets/projects/indigo/hero.jpg',
    image: '/assets/projects/indigo/hero.webp',
    imagePosition: 'center top',
    imageAlt: 'A painted IndiGo aircraft on the runway in Delhi',
    caseStudyUrl: '/work/indigo',
    hasCaseStudy: true,
    cardLabel: 'VIEW CASE STUDY'
  },
  {
    id: 'stock-trading-app',
    tag: 'FINTECH',
    category: 'fintech',
    categories: ['Fintech', 'Mobile'],
    title: 'STOCK TRADING APP',
    tagline: 'AI voice-based stock trading on Android and iOS, with market data, portfolio and charts kept easy to read.',
    description: 'An AI voice-based trading app for Android and iOS.',
    image: '/editorial/project1.png',
    imageAlt: 'Stock Trading App interface mockup showing candlestick charts and trade orders',
    stats: [
      { val: '3 mo', lbl: 'DURATION' },
      { val: 'Mobile', lbl: 'PLATFORM' },
      { val: 'UI/UX', lbl: 'ROLE' },
      { val: '6', lbl: 'SCREENS' }
    ],
    company: '',
    year: '',
    caseStudyUrl: null,
    hasCaseStudy: false,
    cardLabel: null
  },
  {
    id: 'investment-modules',
    tag: 'FINTECH',
    category: 'fintech',
    categories: ['Fintech', 'Web'],
    title: 'INVESTMENT MODULES',
    tagline: 'Mutual Funds discovery, Option Chain terminal, and WealthBasket thematic investment journeys.',
    description: 'Investors had no single place to discover funds, options and baskets.',
    image: '/editorial/project2.png',
    imagePosition: 'left top',
    imageAlt: 'Investment Modules dashboard mockup with analytics and SIP calculators',
    stats: [
      { val: '3', lbl: 'MODULES' },
      { val: 'Web/App', lbl: 'PLATFORM' },
      { val: '+266%', lbl: 'CONVERSION' },
      { val: 'BP Equities', lbl: 'CLIENT' }
    ],
    company: '',
    year: '',
    caseStudyUrl: null,
    hasCaseStudy: false,
    cardLabel: null
  },
  {
    id: 'markets-overview',
    tag: 'DESIGN SYSTEM',
    category: 'design-system',
    categories: ['Design System', 'Fintech', 'Web'],
    title: 'DESIGN SYSTEM & INFRASTRUCTURE',
    tagline: 'Unified multi-platform financial data visualization architecture powering 4 distinct investor applications.',
    description: 'Four investor apps, four inconsistent interfaces.',
    image: '/editorial/project3.png',
    imagePosition: 'center top',
    imageAlt: 'Design System & Infrastructure component library and token explorer mockup',
    stats: [
      { val: '20', lbl: 'VARIANTS' },
      { val: 'FII/DII', lbl: 'DATA' },
      { val: '4', lbl: 'APPS SYNCED' },
      { val: '140+', lbl: 'DESIGN TOKENS' }
    ],
    company: '',
    year: '',
    caseStudyUrl: null,
    hasCaseStudy: false,
    cardLabel: null
  },
  {
    id: 'internal-ai-chatbot',
    tag: 'AI',
    category: 'ai',
    categories: ['AI', 'Internal Tool'],
    title: 'INTERNAL AI CHATBOT',
    tagline: 'AI support chatbot, live inside the company, that answers what it can and hands over to a person when it should.',
    description: 'AI support chatbot, live inside the company, that answers what it can and hands over to a person when it should.',
    image: '/editorial/project1.png',
    imageAlt: 'Internal AI Chatbot conversational UI mockup with streaming responses',
    stats: [
      { val: '94%', lbl: 'INTENT ACCURACY' },
      { val: '-42%', lbl: 'ESCALATION' },
      { val: '<200ms', lbl: 'STREAMING' },
      { val: 'Neo', lbl: 'LOCATION' }
    ],
    company: '',
    year: '',
    caseStudyUrl: null,
    hasCaseStudy: false,
    cardLabel: null
  },
  {
    id: 'distributor-dashboard',
    tag: 'FINTECH',
    category: 'fintech',
    categories: ['Fintech', 'Internal Tool'],
    title: 'DISTRIBUTOR INVOICING DASHBOARD',
    tagline: 'Institutional commission tracking, automated partner invoicing, and client onboarding MIS analytics.',
    description: 'Institutional commission tracking, automated partner invoicing, and client onboarding MIS analytics.',
    image: '/editorial/project2.png',
    imagePosition: 'left top',
    imageAlt: 'Distributor Invoicing Dashboard financial data grid mockup',
    stats: [
      { val: '1,200+', lbl: 'PARTNERS' },
      { val: '24h', lbl: 'INVOICE CYCLE' },
      { val: 'MIS', lbl: 'ANALYTICS' },
      { val: 'Desktop', lbl: 'PLATFORM' }
    ],
    company: '',
    year: '',
    caseStudyUrl: null,
    hasCaseStudy: false,
    cardLabel: null
  },
  {
    id: 'onestepprint',
    slug: 'onestepprint',
    name: 'OneStepPrint',
    tag: 'WEB',
    category: 'web',
    categories: ['Web'],
    title: 'OneStepPrint website redesign',
    tagline: 'Scroll-led storytelling site for an online printing business.',
    description: 'Scroll-led storytelling site for an online printing business.',
    problemLine: 'A single-page pamphlet site needed to become a multi-page, immersive experience.',
    metric: null, // No metric chip, number or stat
    stats: null,
    role: 'UI design and prototyping',
    services: 'UI design and prototyping',
    date: '3 August 2023',
    client: 'Viraj Patel',
    company: '', // Hide company row everywhere
    cover: '/assets/projects/onestepprint/hero.jpg',
    image: '/assets/projects/onestepprint/hero.jpg',
    imagePosition: 'center top',
    imageAlt: 'OneStepPrint website hero',
    caseStudyUrl: '/work/onestepprint',
    hasCaseStudy: true,
    cardLabel: 'VIEW CASE STUDY'
  },
  {
    id: 'pigeon-edu',
    tag: 'WEB',
    category: 'web',
    categories: ['Web'],
    title: 'PIGEON EDU PLATFORM REVAMP',
    tagline: 'Educational software interface, interactive learning components, and student analytics dashboard.',
    description: 'Educational software interface, interactive learning components, and student analytics dashboard.',
    image: '/editorial/project2.png',
    imageAlt: 'Pigeon Edu platform revamp mockup',
    stats: [
      { val: '15K+', lbl: 'STUDENTS' },
      { val: 'Web/App', lbl: 'PLATFORM' },
      { val: 'UI/UX', lbl: 'ROLE' },
      { val: 'EdTech', lbl: 'DOMAIN' }
    ],
    company: '',
    year: '',
    caseStudyUrl: null,
    hasCaseStudy: false,
    cardLabel: null
  },
  {
    id: 'ipo-application-flow',
    tag: 'FINTECH',
    category: 'fintech',
    categories: ['Fintech'],
    title: 'IPO APPLICATION & BIDDING FLOW',
    tagline: 'High-speed retail IPO subscription flow with seamless UPI 2.0 autopay mandate verification.',
    description: 'High-speed retail IPO subscription flow with seamless UPI 2.0 autopay mandate verification.',
    image: '/editorial/project1.png',
    imageAlt: 'IPO Application & Bidding flow mockup',
    stats: [
      { val: 'UPI 2.0', lbl: 'PAYMENT' },
      { val: '3 Steps', lbl: 'FLOW' },
      { val: 'Retail', lbl: 'AUDIENCE' },
      { val: 'Shipped', lbl: 'STATUS' }
    ],
    company: '',
    year: '',
    caseStudyUrl: null,
    hasCaseStudy: false,
    cardLabel: null
  }
];

// Only finished case studies are shown. Give a project a case study and `hasCaseStudy: true`, and every theme picks it up.
export const PROJECTS = ALL_PROJECTS.filter((p) => p.hasCaseStudy);

export function getProjectBySlug(slug) {
  if (!slug) return null;
  const normalized = slug.toLowerCase().trim();
  return PROJECTS.find(p => p.id === normalized || p.slug === normalized) || null;
}

export function getCaseStudy(slug) {
  if (!slug) return null;
  const normalized = slug.toLowerCase().trim();
  return CASE_STUDIES[normalized] || null;
}
