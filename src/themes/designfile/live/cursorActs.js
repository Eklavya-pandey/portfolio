/**
 * What the live cursors do on each page.
 * One teammate spoils something and says why, then Naveen puts it back.
 * change(el, ctx) alters the element and returns a function that animates it back.
 * Every inline style and text is also restored by the engine if the act is interrupted.
 */
import { WORK_COMING_SOON } from '../../../data/workStatus';

export const CAST = {
  Client: '#C2410C',
  Developer: '#15803D',
  Intern: '#C026A3',
  Naveen: '#0B76D1'
};

/* Scale an element, with its live size shown like Figma does */
const scaleBy = (amount, origin) => async (el, ctx) => {
  const apply = (v) => {
    el.style.transformOrigin = origin;
    el.style.transform = `scale(${v})`;
  };
  el.style.position = 'relative';
  el.style.zIndex = '3';
  ctx.showSize(true);
  await ctx.tween(650, (t) => apply(1 + (amount - 1) * t));
  return () => ctx.tween(450, (t) => apply(amount + (1 - amount) * t));
};

/* Zoom a photo inside its own frame */
const zoomPhoto = (amount) => async (el, ctx) => {
  const img = el.querySelector('img');
  if (!img) return null;
  const apply = (v) => {
    img.style.transformOrigin = '50% 30%';
    img.style.transform = `scale(${v})`;
  };
  ctx.keep(img);
  ctx.showValue(() => `${Math.round((parseFloat(img.style.transform.slice(6)) || 1) * 100)}%`);
  await ctx.tween(500, (t) => apply(1 + (amount - 1) * 0.45 * t));
  await ctx.wait(350);
  await ctx.tween(500, (t) => apply(1 + (amount - 1) * (0.45 + 0.55 * t)));
  return () => ctx.tween(500, (t) => apply(amount + (1 - amount) * t));
};

/* Retype the last line of a heading, without letting the page move */
const retype = (text) => async (el, ctx) => {
  const nodes = [...el.childNodes].filter((n) => n.nodeType === 3 && n.nodeValue.trim());
  const node = nodes[nodes.length - 1];
  if (!node) return null;
  const original = node.nodeValue;
  ctx.keepText(node);
  ctx.lockSize(el);
  const type = async (from, to) => {
    let same = 0;
    while (same < from.length && same < to.length && from[same] === to[same]) same += 1;
    for (let i = from.length; i >= same; i -= 1) {
      node.nodeValue = from.slice(0, i);
      await ctx.wait(28);
    }
    for (let i = same; i <= to.length; i += 1) {
      node.nodeValue = to.slice(0, i);
      await ctx.wait(45);
    }
  };
  await type(original, text);
  return () => type(text, original);
};

const comicSans = async (el, ctx) => {
  ctx.lockSize(el);
  el.style.setProperty('font-family', '"Comic Sans MS", "Comic Sans", "Chalkboard SE", cursive', 'important');
  el.style.setProperty('letter-spacing', '-0.06em', 'important');
  el.style.setProperty('font-size', `${parseFloat(getComputedStyle(el).fontSize) * 0.72}px`, 'important');
  ctx.showValue(() => 'Comic Sans MS');
  await ctx.wait(300);
  return async () => {
    ctx.release(el);
    await ctx.wait(200);
  };
};

const squareButtons = async (el, ctx) => {
  const buttons = [...el.querySelectorAll('.btn, .filter-btn')];
  buttons.forEach(ctx.keep);
  let radius = 0;
  const apply = (v) => {
    radius = v;
    buttons.forEach((b) => b.style.setProperty('border-radius', `${v}px`, 'important'));
  };
  ctx.showValue(() => `Radius ${Math.round(radius)}`);
  await ctx.tween(600, (t) => apply(24 * (1 - t)));
  return () => ctx.tween(350, (t) => apply(24 * t));
};

const recolour = (colour, label) => async (el, ctx) => {
  el.style.transition = 'background-color .45s';
  el.style.setProperty('background', colour, 'important');
  ctx.showValue(() => label);
  await ctx.wait(500);
  return async () => {
    ctx.release(el);
    await ctx.wait(150);
  };
};

/* A small nudge, as if someone dragged it by mistake */
const nudge = (dx, dy, angle = 0) => async (el, ctx) => {
  const apply = (t) => {
    el.style.transform = `translate(${dx * t}px, ${dy * t}px) rotate(${angle * t}deg)`;
  };
  el.style.position = 'relative';
  el.style.zIndex = '3';
  ctx.showValue(() => `X ${dx}  Y ${dy}`);
  await ctx.tween(500, apply);
  return () => ctx.tween(350, (t) => apply(1 - t));
};

const comic = {
  who: 'Client',
  change: comicSans,
  note: 'Can we try Comic Sans?',
  reply: 'No.'
};
const footerComic = { ...comic, id: 'footer-comic', find: '#cta-headline h2', label: 'Text' };
const footerButtons = {
  id: 'footer-round',
  who: 'Intern',
  find: '#cta-email .btns',
  label: 'Buttons',
  change: squareButtons,
  note: 'Sharp corners are trending.',
  reply: 'Radius 24. It is a token.'
};
const logo = {
  id: 'logo',
  who: 'Client',
  find: '#hdr-logo',
  label: 'Logo',
  change: scaleBy(1.4, '0 0'),
  note: 'Can we make the logo a bit bigger?',
  reply: 'It was already bigger.'
};

export const ACTS = {
  home: [
    {
      id: 'home-photo',
      who: 'Client',
      find: '#hero-portrait',
      above: true,
      label: 'Image',
      change: zoomPhoto(1.55),
      note: 'Can you zoom in? A bit more. More.',
      reply: 'That is close enough.'
    },
    {
      id: 'home-name',
      who: 'Intern',
      find: '#hero-name',
      label: 'Text',
      change: retype('Naveen_v2'),
      note: 'Renamed it. Just to be safe.',
      reply: 'That is my name, not a file name.'
    },
    logo,
    {
      id: 'home-round',
      who: 'Intern',
      find: '#hero-ctas',
      label: 'Buttons',
      change: squareButtons,
      note: 'Sharp corners are trending.',
      reply: 'Radius 24. It is a token.'
    },
    {
      id: 'home-chart',
      who: 'Client',
      find: '#desk-chart .bd-bars',
      label: 'Chart',
      change: scaleBy(1.3, '50% 100%'),
      note: 'Can we make it go up more?',
      reply: 'That is not how data works.'
    },
    {
      id: 'home-game',
      who: 'Developer',
      find: '#play-hen-egg .bd-game',
      label: 'Frame',
      change: nudge(12, -8, 3),
      note: 'I have been testing this for an hour.',
      reply: 'Back to work.'
    },
    {
      id: 'home-project',
      who: 'Developer',
      find: '#stock-trading-app .mockup-frame, #investment-modules .mockup-frame, #markets-overview .mockup-frame',
      label: 'Image',
      change: zoomPhoto(1.25),
      note: 'Which breakpoint is this?',
      reply: 'All of them.'
    },
    {
      id: 'home-bio',
      who: 'Client',
      find: '#about-bio h2',
      label: 'Text',
      change: comicSans,
      note: 'Can we try Comic Sans?',
      reply: 'No.'
    },
    footerComic,
    footerButtons
  ],
  work: [
    {
      id: 'work-title',
      who: 'Intern',
      find: 'main[data-page="work"] h1',
      label: 'Text',
      change: retype(WORK_COMING_SOON ? 'My work is still hatching copy 4' : 'Selected work copy 4'),
      note: 'I made a backup.',
      reply: 'We have version history.'
    },
    {
      id: 'work-filters',
      who: 'Intern',
      find: '.filter-row',
      label: 'Filters',
      change: squareButtons,
      note: 'Sharp corners are trending.',
      reply: 'Radius 24. It is a token.'
    },
    {
      id: 'work-cover',
      who: 'Client',
      find: 'main[data-page="work"] .proj .mockup-frame',
      label: 'Image',
      change: zoomPhoto(1.35),
      note: 'Can it pop more?',
      reply: 'It pops exactly enough.'
    },
    {
      id: 'work-number',
      who: 'Developer',
      find: 'main[data-page="work"] .proj .proj-go',
      label: 'Button',
      change: nudge(12, 6),
      note: 'It looked easy in Figma.',
      reply: 'Back on the grid.'
    },
    logo,
    footerComic,
    footerButtons
  ],
  about: [
    {
      id: 'about-photo',
      who: 'Client',
      find: '.about-hero .portrait-frame',
      label: 'Image',
      change: zoomPhoto(1.55),
      note: 'Can you zoom in? A bit more. More.',
      reply: 'That is close enough.'
    },
    {
      id: 'about-title',
      who: 'Intern',
      find: '#about-hero-title',
      label: 'Text',
      change: retype('Senior product designer v9'),
      note: 'Final version. For now.',
      reply: 'It was final before you came.'
    },
    {
      id: 'about-specs',
      who: 'Developer',
      find: '#about-whoiam .spec-table',
      label: 'Table',
      change: nudge(12, 6),
      note: 'It looked easy in Figma.',
      reply: 'Back on the grid.'
    },
    {
      id: 'about-role',
      who: 'Developer',
      find: '#about-education, #about-certifications, #skills-product, #skills-tools',
      label: 'Frame',
      change: nudge(-10, 6),
      note: 'Is this 24 or 25 pixels?',
      reply: '24. It is always 24.'
    },
    logo
  ],
  experience: [
    {
      id: 'exp-yellow',
      who: 'Client',
      find: '#exp-row-neo .bd-result, #exp-row-bp .bd-result',
      label: 'Tag',
      change: recolour('#F4FF00', '#F4FF00'),
      note: 'Can the yellow be more yellow?',
      reply: 'It was as yellow as it gets.'
    },
    {
      id: 'exp-title',
      who: 'Intern',
      find: '#exp-headline',
      label: 'Text',
      change: retype('From intern to CEO'),
      note: 'Fixed the ending.',
      reply: 'Finish your internship first.'
    },
    {
      id: 'exp-role',
      who: 'Developer',
      find: '.bd-stage .bd-card',
      label: 'Frame',
      change: nudge(-10, 6),
      note: 'Is this 24 or 25 pixels?',
      reply: '24. It is always 24.'
    },
    {
      id: 'exp-hen',
      who: 'Client',
      find: '.bd-stage-art i',
      label: 'Hen',
      change: scaleBy(1.35, '50% 100%'),
      note: 'Can the hen be bigger?',
      reply: 'She prefers her real size.'
    },
    logo
  ],
  contact: [
    {
      id: 'contact-form',
      who: 'Developer',
      find: '#contact-form-box',
      label: 'Form',
      change: nudge(10, 6),
      note: 'Done by tomorrow.',
      reply: 'Which tomorrow?'
    },
    { ...comic, id: 'contact-title', find: '#contact-headline h1', label: 'Text' },
    {
      id: 'contact-open',
      who: 'Client',
      find: '#contact-open-cell',
      label: 'Frame',
      change: recolour('#F4FF00', '#F4FF00'),
      note: 'Can the yellow be more yellow?',
      reply: 'It was as yellow as it gets.'
    },
    logo
  ],
  case: [
    { ...comic, id: 'case-title', find: '.df-case-study-artboard h1', label: 'Text' }
  ]
};
