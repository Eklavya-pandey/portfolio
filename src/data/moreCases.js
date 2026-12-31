/**
 * The shorter case studies, written once here and turned into the same shape as the ones in projectsData.js.
 * A page is a name (shown as a grey rectangle) or [name, picture].
 */
export const todo = (what) => `[To add] ${what}`;

/* A grey rectangle with the name of the picture that goes there */
const box = (label, w = 1600, h = 1000) => `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#D9D9DC"/><rect x="24" y="24" width="${w - 48}" height="${h - 48}" fill="none" stroke="#77777D" stroke-width="6" stroke-dasharray="28 20"/><g font-family="Arial, sans-serif" text-anchor="middle" fill="#3A3A3F"><text x="${w / 2}" y="${h / 2 - 10}" font-size="84" font-weight="700">${label}</text><text x="${w / 2}" y="${h / 2 + 90}" font-size="60">${w} x ${h}</text></g></svg>`
)}`;

/* A page is a name (still a grey rectangle) or [name, picture] */
const shots = (pages) => pages.map((p, i) => {
  const [label, src = box(label)] = [].concat(p);
  return i ? { src, label } : { src, label, large: true };
});

export const FIGMA_PS = [{ name: 'Figma', use: 'Interface design' }, { name: 'Photoshop', use: 'Picture editing' }];

export const MORE = [
  {
    slug: 'bandra-streets',
    stop: { title: 'BANDRA STREETS', figure: 'shirt', did: ['A grey city, and clothes in full colour', 'A wall of street photos', 'New shirts hanging in a local train'] },
    name: 'Bandra Streets', tag: 'CONCEPT', categories: ['Web', 'E-commerce', 'Concept'],
    title: 'Bandra Streets, a clothing website',
    tagline: 'Loud printed shirts on the grey streets of Mumbai.',
    problemLine: 'The city stays black and white, so the clothes do the shouting.',
    services: 'UI design', date: '2023', client: 'None, a self-started concept', deliverables: 'Website design',
    details: { platform: 'Web', focus: 'Fashion, E-commerce, Scroll', note: 'Please mind the gap between the shirts.' },
    hero: 'Homepage, first screen', heroSrc: '/assets/projects/bandra-streets/home.webp',
    brief: 'A concept website for a clothing brand named after Bandra, the Mumbai suburb. The brand sells bright printed shirts, and the city is the backdrop.',
    challenge: 'Make a clothing website feel like a walk through the city, and keep the clothes easy to find.',
    problem: ['Many clothing websites show shirts on plain white and look alike', 'Loud prints fight with a colourful page', 'A street brand needs the street in the picture'],
    audience: ['Young people who wear prints loudly', 'Mumbai people who will know the skyline and the train', 'Shoppers who look at the whole outfit before one shirt'],
    concept: {
      title: 'Hit the street.', intro: 'The city is drawn in black and white. Only the clothes are in full colour.', colors: ['#E3222B', '#1B1B1F', '#F0A020', '#8D8D92'],
      steps: [
        ['The skyline', 'the logo stands over a grey Mumbai, then the models step in front of it.'],
        ['The looks', 'a wall of street photos, large and small.'],
        ['New arrivals', 'the shirts hang inside a local train.'],
        ['Style story', 'one look and the words behind it, marked with red brush strokes.']
      ]
    },
    process: [
      ['Backdrop', 'The skyline and streets were turned grey, so they sit behind the clothes.'],
      ['Colour', 'Red brush strokes are the one accent. The rest of the colour comes from the prints.'],
      ['Movement', 'The page was put together as a short video, to show how the parts follow each other.']
    ],
    tools: FIGMA_PS,
    outcome: 'A homepage design and a short video of it. It is a concept I made for myself, so the brand and the shop are not real.',
    takeaways: [
      'Taking colour away from the page gives it back to the product.',
      'A place people know can do the work of a long introduction.',
      'A video explains a scrolling page better than still pictures.'
    ],
    pages: [
      ['Hit the street', '/assets/projects/bandra-streets/street.webp'],
      ['New arrivals on the train', '/assets/projects/bandra-streets/train.webp'],
      ['The looks', '/assets/projects/bandra-streets/looks.webp'],
      ['Style story', '/assets/projects/bandra-streets/story.webp']
    ],
    video: { src: '/assets/projects/bandra-streets/video.mp4', poster: '/assets/projects/bandra-streets/street.webp', caption: 'The page in motion, 29 seconds', width: 1024, height: 572 }
  },
  {
    slug: 'shashank-mani',
    stop: { title: 'SHASHANK MANI', figure: 'stage', did: ['Clear pages for his work, events and blog', 'Tested with people who use the website', 'Live at shashankmani.in'] },
    name: 'Shashank Mani', tag: 'WEB', categories: ['Web'],
    title: 'Shashank Mani, website redesign',
    tagline: 'A website that shows his work and brings people into it.',
    problemLine: 'The old website was hard to find your way around. The new one tells one clear story.',
    services: 'UI design', date: 'July 2023', client: 'Shashank Mani', deliverables: 'Website redesign',
    details: { platform: 'Web', focus: 'Redesign, Social causes, Events', note: 'Less menu, more movement.' },
    hero: 'Homepage, first screen', heroSrc: '/assets/projects/shashank-mani/home.webp',
    brief: 'Shashank Mani is passionate about social movement and wanted a website that not only reflects his work, but also engages and informs his audience.',
    challenge: 'Improve the user experience of the website and its visual appeal, while keeping its core message.',
    problem: [
      'Navigation was not clear, so his causes, events and initiatives were hard to find',
      'The design was outdated and did not follow modern web standards, which kept people from engaging',
      'Content was not organised the same way everywhere, so visitors could not see the full scope of his work'
    ],
    audience: ['We started with user research to understand his audience', 'We looked at who visits the website and what interests them', 'We looked at what they expect and need from it'],
    concept: {
      title: 'One tree, one story.', intro: 'The website opens on a banyan tree and tells his story as you scroll, in deep blue and warm yellow.', colors: ['#252250', '#F3D67F', '#FFFFFF'],
      steps: [
        ['Structure', 'a clear order of pages and sections, so his work, upcoming events, blog posts and ways to get involved are easy to reach.'],
        ['Look', 'clean and modern, with colours and pictures that fit his causes and bring visitors closer to his mission.'],
        ['Words', 'shorter and more engaging, worked out closely with Shashank Mani.']
      ]
    },
    process: [
      ['Research', 'Who the visitors are, and what they expect and need.'],
      ['Design', 'A new structure, a new look and clearer content.'],
      ['Prototype', 'Wireframes and prototypes, so Shashank Mani could review the changes before they were built.'],
      ['Test', 'Usability testing with a small group of people who use the website, then changes based on their feedback.']
    ],
    tools: [{ name: 'Figma', use: 'Interface design' }],
    pages: [
      ['The opening screen', '/assets/projects/shashank-mani/home.webp'],
      ['Who he is', '/assets/projects/shashank-mani/thinker.webp'],
      ['His story', '/assets/projects/shashank-mani/spirit.webp'],
      ['The middle of India', '/assets/projects/shashank-mani/middle.webp']
    ],
    video: { src: '/assets/projects/shashank-mani/video.mp4', poster: '/assets/projects/shashank-mani/thinker.webp', caption: 'A scroll through the website, 1 minute 46 seconds', width: 1280, height: 718 },
    links: [{ label: 'Visit the website', href: 'https://www.shashankmani.in/' }],
    outcome: 'The redesign improved the user experience and brought the website up to modern standards, while keeping its core message. It is live at shashankmani.in.',
    takeaways: ['Clear content helps a person connect with their audience', 'Designing around the user matters just as much on a website for a cause']
  }
];

/* Newest first */
const ORDER = ['better-life', 'roomantique', 'wardrobe', 'bandra-streets', 'one-click-capital', 'neko', 'shashank-mani'];
export const newestFirst = (list) => [...list].sort((a, b) => ORDER.indexOf(a.slug) - ORDER.indexOf(b.slug));

export const toCase = (d) => ({
  slug: d.slug,
  title: d.title,
  header: {
    heroImage: d.heroSrc || box(d.hero),
    heroWebp: d.heroSrc || box(d.hero),
    heroAlt: d.heroSrc ? `${d.name}: ${d.hero}` : `${d.name}: picture to come`,
    heroLabel: d.hero,
    heroPosition: 'center top',
    title: d.title,
    meta: { date: d.date, services: d.services, client: d.client, deliverables: d.deliverables }
  },
  brief: { label: 'BRIEF', text: d.brief },
  challenge: { label: 'CHALLENGE', text: d.challenge },
  problem: { label: 'PROBLEM', heading: 'The problem', items: d.problem },
  audience: { label: 'AUDIENCE', items: d.audience },
  concept: { label: 'CONCEPT', ...d.concept, steps: d.concept.steps.map(([title, desc], i) => ({ num: i + 1, title: `${title}:`, desc })) },
  video: d.video || null,
  ...(d.links ? { links: d.links } : {}),
  process: { label: 'PROCESS', heading: 'How it was made', items: d.process.map(([phase, detail]) => ({ phase, detail })) },
  tools: d.tools,
  pagesHeading: 'The screens',
  pages: shots(d.pages),
  outcome: { label: 'OUTCOME', text: d.outcome || todo('how it ended: launched, handed to a developer, and any real result') },
  takeaways: { label: 'TAKEAWAYS', items: d.takeaways || [todo('one to three things you learned')] }
});

export const toProject = (d) => ({
  id: d.slug,
  slug: d.slug,
  name: d.name,
  tag: d.tag,
  category: d.tag.toLowerCase(),
  categories: d.categories,
  title: d.title,
  tagline: d.tagline,
  description: d.tagline,
  problemLine: d.problemLine,
  metric: null,
  stats: null,
  role: d.services,
  services: d.services,
  shortRole: 'UI design',
  date: d.date,
  client: d.tag === 'CONCEPT' ? 'Self-started' : d.client,
  company: '',
  details: d.details,
  stop: d.stop,
  cover: d.heroSrc || box(d.hero),
  image: d.heroSrc || box(d.hero),
  imagePosition: 'center top',
  imageAlt: d.heroSrc ? `${d.name}: ${d.hero}` : `${d.name}: picture to come`,
  caseStudyUrl: `/work/${d.slug}`,
  hasCaseStudy: true,
  cardLabel: 'VIEW CASE STUDY'
});
