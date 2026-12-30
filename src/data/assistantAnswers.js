import { PROJECTS } from './projectsData';
import { portfolioData } from './portfolioData';

/* What the assistant can say. Every answer is written here by hand, so it can never make anything up.
   Each text has two voices: [Naveen speaking, a helper speaking about Naveen].
   go: 'case' | 'experience' | 'contact' | 'email' | 'cv' */
const CASES = PROJECTS.filter((p) => p.hasCaseStudy);
const { email } = portfolioData.profile;

export const GREETING = [
  'Hi, I’m Naveen. What would you like to know?',
  'Hi, I know my way around here. What would you like to know?'
];

export const QUESTIONS = [
  CASES.length > 0 && {
    id: 'work',
    ask: ['Show me the case studies', 'Show me the case studies'],
    answer: ['Here they are. Which one do you want to read?', 'Here they are. Which one do you want to read?'],
    actions: CASES.map((p) => ({ label: p.title, go: 'case', slug: p.slug }))
  },
  {
    id: 'about',
    ask: ['What do you do?', 'What does Naveen do?'],
    answer: [
      'I’m a senior product designer in Goa with 5 years of experience. Now I design for Neo Wealth: an AI voice-based trading app, a mutual fund portal and an invoicing dashboard.',
      'Naveen is a senior product designer in Goa with 5 years of experience. The work now is at Neo Wealth: an AI voice-based trading app, a mutual fund portal and an invoicing dashboard.'
    ],
    actions: [{ label: 'See the experience', go: 'experience' }, { label: 'Open the CV', go: 'cv' }]
  },
  {
    id: 'contact',
    ask: ['How can I contact you?', 'How can I contact Naveen?'],
    answer: [`Write to me at ${email}.`, `Write to ${email}.`],
    actions: [{ label: 'Copy the email', go: 'email' }, { label: 'More ways to contact', go: 'contact' }]
  },
  {
    id: 'tools',
    later: true, // offered once the visitor has asked something
    ask: ['Which tools do you use?', 'Which tools does Naveen use?'],
    answer: [
      'Figma, Photoshop, Illustrator and InDesign for design. Cursor, Lovable and Framer for prototypes.',
      'Figma, Photoshop, Illustrator and InDesign for design. Cursor, Lovable and Framer for prototypes.'
    ],
    actions: []
  }
].filter(Boolean);

export const ASSISTANT_EMAIL = email;
export const ASSISTANT_CV = '/assets/Naveen_Pandey_CV.pdf';
