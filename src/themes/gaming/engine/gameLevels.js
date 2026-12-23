/**
 * Game Level Definitions: 1-1, 1-2, 1-3
 * Grounded in Naveen Kumar Pandey's real portfolio and resume.
 * Strict adherence: no em or en dashes in this file.
 */

export const GAME_LEVELS = {
  '1-1': {
    id: '1-1',
    world: 'GOA 1-1',
    title: 'LEVEL 1-1: EXPERIENCE',
    subtitle: 'Fintech Product Design Journey in Goa',
    theme: 'beach',
    width: 2400,
    groundY: 380,
    spawnX: 60,
    spawnY: 340,
    pits: [
      { start: 720, width: 80 },
      { start: 1380, width: 90 }
    ],
    // Question Blocks containing Projects
    qBlocks: [
      {
        id: 'q-stock-app',
        x: 200,
        y: 260,
        type: 'project',
        project: {
          id: 'stock-trading-app',
          title: 'Stock Trading App',
          company: 'Neo Wealth',
          role: 'Product Designer',
          metric: '42% retention uplift',
          desc: 'End-to-end mobile trading experience with real-time portfolio tracking and clean market depth data.',
          deepDiveKey: 'nova'
        }
      },
      {
        id: 'q-option-chain',
        x: 320,
        y: 260,
        type: 'project',
        project: {
          id: 'option-chain',
          title: 'Option Chain Terminal',
          company: 'BP Equities',
          role: 'Lead UX Designer',
          metric: '3.8x faster order execution',
          desc: 'High-density web trading terminal featuring real-time Greeks, multi-leg strategy builder, and instant risk analysis.',
          deepDiveKey: null
        }
      },
      {
        id: 'q-mushroom-award',
        x: 352,
        y: 260,
        type: 'mushroom',
        award: {
          title: 'SUPER MUSHROOM: 11x CERTIFIED',
          desc: '11 Industry Certifications in UX Research, Interaction Design, Enterprise Design Thinking, and AI.'
        }
      },
      {
        id: 'q-mutual-funds',
        x: 580,
        y: 240,
        type: 'project',
        project: {
          id: 'mutual-funds',
          title: 'Mutual Funds & SIP',
          company: 'BP Equities',
          role: 'UI/UX Designer',
          metric: '+65% SIP completion rate',
          desc: 'Simplified fund discovery, interactive SIP calculator, and seamless zero-drop checkout journey.',
          deepDiveKey: null
        }
      },
      {
        id: 'q-wealth-basket',
        x: 880,
        y: 250,
        type: 'project',
        project: {
          id: 'wealth-basket',
          title: 'WealthBasket Thematic Portfolios',
          company: 'BP Equities',
          role: 'Product Designer',
          metric: 'Over 100k active users',
          desc: 'Curated stock baskets and automated quarterly rebalancing for beginner and retail investors.',
          deepDiveKey: null
        }
      },
      {
        id: 'q-dashboard',
        x: 1140,
        y: 260,
        type: 'project',
        project: {
          id: 'distributor-dashboard',
          title: 'Distributor Dashboard',
          company: 'Neo Wealth',
          role: 'UI/UX Designer',
          metric: '85% daily active partners',
          desc: 'Enterprise portal for commission tracking, real-time client onboarding, and automated regulatory MIS reports.',
          deepDiveKey: null
        }
      },
      {
        id: 'q-ai-bot',
        x: 1280,
        y: 250,
        type: 'project',
        project: {
          id: 'ai-support-chatbot',
          title: 'AI Support Chatbot',
          company: 'Neo Wealth',
          role: 'Interaction Designer',
          metric: '70% routine queries automated',
          desc: 'Conversational support interface with dynamic intent mapping, escalation triggers, and sentiment analysis.',
          deepDiveKey: null
        }
      },
      {
        id: 'q-onestep',
        x: 1620,
        y: 240,
        type: 'project',
        project: {
          id: 'onestepprint',
          title: 'OneStepPrint Redesign',
          company: 'Viraj Patel',
          role: 'UI Design & Prototyping',
          metric: 'CMYK print-run experience',
          desc: 'Turned a single pamphlet into a dynamic multi-page website where scrolling feels like watching a real print run.',
          deepDiveKey: 'onestepprint'
        }
      }
    ],
    // Brick Blocks containing Tools
    brickBlocks: [
      { id: 'b-figma', x: 232, y: 260, tool: 'Figma (Design System & Auto-Layout)' },
      { id: 'b-figjam', x: 264, y: 260, tool: 'FigJam (User Flows & Workshops)' },
      { id: 'b-cursor', x: 296, y: 260, tool: 'Cursor AI & Web Dev' },
      { id: 'b-xd', x: 612, y: 240, tool: 'Adobe XD & Interactive Prototyping' },
      { id: 'b-react', x: 912, y: 250, tool: 'React & Design Tokens' },
      { id: 'b-tokens', x: 1172, y: 260, tool: 'Design Tokens & Documentation' },
      { id: 'b-miro', x: 1312, y: 250, tool: 'Miro & Cross-Functional Alignment' }
    ],
    // Coins containing Skills
    coins: [
      { id: 'c-ux-strat', x: 160, y: 260, skill: 'UX Strategy' },
      { id: 'c-ia', x: 420, y: 200, skill: 'Information Architecture' },
      { id: 'c-wireframe', x: 450, y: 170, skill: 'Wireframing' },
      { id: 'c-prototype', x: 480, y: 200, skill: 'Prototyping' },
      { id: 'c-testing', x: 680, y: 220, skill: 'Usability Testing' },
      { id: 'c-systems', x: 820, y: 220, skill: 'Design Systems' },
      { id: 'c-flows', x: 1040, y: 230, skill: 'User Journey Mapping' },
      { id: 'c-microcopy', x: 1220, y: 230, skill: 'UX Microcopy' },
      { id: 'c-metrics', x: 1540, y: 210, skill: 'Conversion Optimization' },
      { id: 'c-fintech', x: 1700, y: 210, skill: 'Fintech Compliance & UX' }
    ],
    // Green Pipes as Portals
    pipes: [
      { id: 'pipe-about', x: 440, y: 310, height: 70, label: 'ABOUT', target: 'about' },
      { id: 'pipe-resume', x: 980, y: 300, height: 80, label: 'RESUME', target: 'resume' },
      { id: 'pipe-contact', x: 1480, y: 290, height: 90, label: 'CONTACT', target: 'contact' }
    ],
    // Goombas (Bugs to stomp)
    goombas: [
      { id: 'g-bug1', x: 380, y: 356, label: 'BAD UX', speed: -1, minX: 300, maxX: 430 },
      { id: 'g-bug2', x: 780, y: 356, label: 'HIGH CHURN', speed: 1, minX: 740, maxX: 860 },
      { id: 'g-bug3', x: 1200, y: 356, label: 'CONFUSING FLOW', speed: -1, minX: 1100, maxX: 1270 },
      { id: 'g-bug4', x: 1600, y: 356, label: 'SCOPE CREEP', speed: 1, minX: 1520, maxX: 1700 }
    ],
    // Scenery Elements
    palmTrees: [
      { x: 100, y: 380, h: 140 },
      { x: 520, y: 380, h: 155 },
      { x: 1080, y: 380, h: 135 },
      { x: 1740, y: 380, h: 160 }
    ],
    // Finish Flagpole & Castle
    flagpole: { x: 2020, y: 380, poleHeight: 200 },
    castle: { x: 2120, y: 380 }
  },

  '1-2': {
    id: '1-2',
    world: 'GOA 1-2',
    title: 'LEVEL 1-2: PROJECTS DEEP DIVE',
    subtitle: 'Underground Trading Architecture & Scalable Systems',
    theme: 'underground',
    width: 2000,
    groundY: 380,
    spawnX: 60,
    spawnY: 340,
    pits: [
      { start: 600, width: 80 },
      { start: 1200, width: 90 }
    ],
    qBlocks: [
      {
        id: 'q-nova-deep',
        x: 240,
        y: 250,
        type: 'project',
        project: {
          id: 'stock-trading-app',
          title: 'Nova Invest Concept',
          company: 'Fintech Portfolio Project',
          role: 'Lead UX Strategist',
          metric: 'Clean Market Visualizations',
          desc: 'High-clarity design system for investment metrics, reducing cognitive load on complex financial charts.',
          deepDiveKey: 'nova'
        }
      },
      {
        id: 'q-onestep-deep',
        x: 480,
        y: 250,
        type: 'project',
        project: {
          id: 'onestepprint',
          title: 'OneStepPrint Deep Dive',
          company: 'Viraj Patel',
          role: 'UI & Motion Prototyping',
          metric: 'Interactive Print Storytelling',
          desc: 'Scroll interactions that simulate paper feeding, CYMK color registration, and finishing processes.',
          deepDiveKey: 'onestepprint'
        }
      },
      {
        id: 'q-mushroom-award-2',
        x: 720,
        y: 250,
        type: 'mushroom',
        award: {
          title: '5 YEARS EXPERIENCE',
          desc: 'Proven track record of designing high-volume fintech and responsive web applications since 2020.'
        }
      }
    ],
    brickBlocks: [
      { id: 'b-auto-layout', x: 272, y: 250, tool: 'Advanced Auto-Layout 5.0' },
      { id: 'b-design-tokens', x: 304, y: 250, tool: 'Token Studio & Style Dictionary' },
      { id: 'b-accessibility', x: 512, y: 250, tool: 'WCAG 2.2 AA Contrast & A11y' }
    ],
    coins: [
      { id: 'c-tokens', x: 180, y: 250, skill: 'Variable Tokens' },
      { id: 'c-heuristics', x: 380, y: 220, skill: 'Heuristic Evaluation' },
      { id: 'c-motion', x: 680, y: 200, skill: 'Micro-Interactions' },
      { id: 'c-handoff', x: 920, y: 230, skill: 'Developer Handoff' }
    ],
    pipes: [
      { id: 'pipe-lvl1', x: 400, y: 310, height: 70, label: 'TO 1-1', target: 'level-1-1' },
      { id: 'pipe-resume2', x: 840, y: 300, height: 80, label: 'RESUME', target: 'resume' },
      { id: 'pipe-contact2', x: 1350, y: 290, height: 90, label: 'CONTACT', target: 'contact' }
    ],
    goombas: [
      { id: 'g-bug5', x: 340, y: 356, label: 'LEGACY CODE', speed: -1, minX: 250, maxX: 380 },
      { id: 'g-bug6', x: 800, y: 356, label: 'SLOW LATENCY', speed: 1, minX: 720, maxX: 880 }
    ],
    palmTrees: [],
    flagpole: { x: 1720, y: 380, poleHeight: 200 },
    castle: { x: 1820, y: 380 }
  },

  '1-3': {
    id: '1-3',
    world: 'GOA 1-3',
    title: 'LEVEL 1-3: SKILLS & AWARDS',
    subtitle: 'Athletic Canopy of Certifications and Design Leadership',
    theme: 'athletic',
    width: 2200,
    groundY: 380,
    spawnX: 60,
    spawnY: 340,
    pits: [
      { start: 500, width: 90 },
      { start: 1000, width: 100 }
    ],
    qBlocks: [
      {
        id: 'q-cert-1',
        x: 260,
        y: 250,
        type: 'mushroom',
        award: {
          title: 'ENTERPRISE DESIGN THINKING CO-CREATOR',
          desc: 'IBM Certified in Enterprise Design Thinking methodologies and facilitation.'
        }
      },
      {
        id: 'q-cert-2',
        x: 640,
        y: 230,
        type: 'mushroom',
        award: {
          title: 'UX FOUNDATIONS: INTERACTION DESIGN',
          desc: 'Certified by LinkedIn Learning in Human-Centered Interaction Design.'
        }
      },
      {
        id: 'q-cert-3',
        x: 1150,
        y: 240,
        type: 'mushroom',
        award: {
          title: 'AI PROTOTYPING & WORKFLOWS',
          desc: 'Advanced modern AI toolchain integration for accelerated product design.'
        }
      }
    ],
    brickBlocks: [
      { id: 'b-figma-adv', x: 292, y: 250, tool: 'Component Architecture' },
      { id: 'b-audit', x: 672, y: 230, tool: 'Accessibility Audits' },
      { id: 'b-strategy', x: 1182, y: 240, tool: 'Design Strategy' }
    ],
    coins: [
      { id: 'c-wire3', x: 180, y: 250, skill: 'Information Architecture' },
      { id: 'c-prot3', x: 380, y: 200, skill: 'Rapid Prototyping' },
      { id: 'c-lead3', x: 800, y: 220, skill: 'Design Mentorship' },
      { id: 'c-qual3', x: 1350, y: 210, skill: 'Quantitative Testing' }
    ],
    pipes: [
      { id: 'pipe-resume3', x: 880, y: 300, height: 80, label: 'RESUME', target: 'resume' },
      { id: 'pipe-contact3', x: 1450, y: 290, height: 90, label: 'CONTACT', target: 'contact' }
    ],
    goombas: [
      { id: 'g-bug7', x: 420, y: 356, label: '404 BUG', speed: -1, minX: 350, maxX: 480 },
      { id: 'g-bug8', x: 1240, y: 356, label: 'BAD CONTRAST', speed: 1, minX: 1180, maxX: 1320 }
    ],
    palmTrees: [
      { x: 120, y: 380, h: 150 },
      { x: 740, y: 380, h: 165 },
      { x: 1600, y: 380, h: 145 }
    ],
    flagpole: { x: 1860, y: 380, poleHeight: 200 },
    castle: { x: 1960, y: 380 }
  }
};

