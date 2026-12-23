import React from 'react';

/* Ink drawings used across the board: black line, white fill, one yolk yellow. */
const INK = '#1D1D1F';
const YOLK = '#FFC928';

export function Hen({ young = false }) {
  return (
    <svg viewBox="0 0 60 60" aria-hidden="true">
      <g fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {!young && <path d="M43 30c4-7 10-9 13-6-3 1-3 3-2 5-3 0-4 2-3 5-3 0-4 2-5 5z" fill={INK} />}
        <path d={young ? 'M21 11c-1-5 4-7 6-2' : 'M17 14c-3-5 2-9 5-5 0-6 7-7 8-1 4-4 9 1 5 7z'} fill={young ? 'none' : INK} />
        <path d="M17 20c0-7 5-10 11-9 6 1 8 6 8 11 1 6 10 5 11 15 1 10-7 15-16 15S14 47 15 37c0-7 3-9 2-17z" fill="#fff" />
        <path d="M17 20l-9 4 9 4z" fill={YOLK} />
        <path d="M16 29c-3 1-4 6-1 7 2 0 3-3 2-7z" fill={INK} />
        <path d="M27 35c1 7 9 9 14 3M31 37l1 3M36 39l1 2M22 43l1 2M20 38l1 2M27 53v5m-3 0h6M35 52v6m-3 0h6" />
        <circle cx="24.500" cy="20" r="2.600" fill={INK} />
        <circle cx="23.700" cy="19.200" r=".6" fill="#fff" stroke="none" />
      </g>
    </svg>
  );
}

export function Egg() {
  return (
    <svg viewBox="0 0 60 60" aria-hidden="true">
      <path d="M31 6c10 0 19 17 18 29-1 13-9 19-19 19S12 47 12 35C12 23 21 6 31 6z" fill={YOLK} stroke={INK} strokeWidth="2.200" />
      <path d="M46 43c-3 7-9 10-16 10-5 0-9-1-12-4 11 3 21 1 28-6z" fill={INK} />
      <path d="M41 42l3-3M36 45l5-5M31 46l4-4" stroke={INK} strokeWidth="1.600" strokeLinecap="round" />
      <path d="M21 25c1-5 4-9 7-11" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" />
    </svg>
  );
}

/* Halfway through growing up: the first is still in its shell */
export function Chick({ hatching = false }) {
  return (
    <svg viewBox="0 0 60 60" aria-hidden="true">
      <g fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {!hatching && <path d="M25 50v6m-4 0h7M35 50v6m-4 0h7" />}
        <path d="M30 11c-2-5 1-7 3-5M30 11c-1-3-4-5-6-3" />
        <circle cx="30" cy="31" r="20" fill={YOLK} />
        <path d="M13 26l-7 4 8 3z" fill="#fff" />
        <circle cx="21" cy="26" r="2.300" fill={INK} />
        {hatching
          ? <path d="M9 34l6 5 6-5 6 5 6-5 6 5 6-5 5 4c1 11-8 19-20 19S8 46 9 34z" fill="#fff" />
          : <path d="M30 34c3 7 12 6 14-1" />}
      </g>
    </svg>
  );
}

/* Sun over the sea in Goa, or the moon once the lights are off */
export function Goa({ night }) {
  return (
    <svg viewBox="0 0 96 64" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="96" height="64" fill={night ? '#1E2A4A' : '#FFD9A0'} />
      <circle className="bd-sun" cx="48" cy="36" r="14" fill={night ? '#F6F1DD' : '#FF7A3D'} />
      <rect y="40" width="96" height="24" fill={night ? '#16203A' : '#2F8FA8'} />
      <path d="M36 45h24M40 50h16M44 55h8" stroke={night ? '#F6F1DD' : '#FFD9A0'} strokeWidth="2" strokeLinecap="round" />
      <path d="M80 64c0-16-1-24-6-33m0 0c-7-3-12 0-14 4 5-2 9-2 14-4zm0 0c0-7 5-10 11-9-3 4-7 6-11 9zm0 0c6-2 11 1 13 6-4-3-8-4-13-6z" fill="none" stroke={INK} strokeWidth="2.500" strokeLinejoin="round" />
    </svg>
  );
}

const line = { fill: 'none', stroke: INK, strokeWidth: 4, strokeLinecap: 'round', strokeLinejoin: 'round' };

const COVERS = {
  'stock-trading-app': (
    <g {...line}>
      <rect x="196" y="46" width="176" height="350" rx="30" fill="#fff" />
      <path d="M262 64h44" />
      {[[224, 214, 60], [252, 190, 54], [280, 204, 46], [308, 160, 62], [336, 128, 58]].map(([x, y, h], i) => (
        <g key={x}>
          <path d={`M${x + 8} ${y - 14}v${h + 28}`} />
          <rect x={x} y={y} width="16" height={h} rx="3" fill={i === 0 || i === 2 ? '#fff' : YOLK} />
        </g>
      ))}
      <rect x="220" y="318" width="128" height="40" rx="20" fill={INK} />
      <path d="M284 330v16M270 335v6M298 335v6M256 337v2M312 337v2" stroke="#fff" />
      <path d="M410 138c0-16 12-28 28-28h72c16 0 28 12 28 28v26c0 16-12 28-28 28h-52l-34 26 4-32c-11-5-18-13-18-22z" fill="#fff" />
      {[436, 452, 468, 484, 500, 516].map((x, i) => <path key={x} d={`M${x} ${150 - [6, 16, 24, 12, 20, 8][i]}v${[12, 32, 48, 24, 40, 16][i]}`} />)}
    </g>
  ),
  'investment-modules': (
    <g {...line}>
      <path d="M210 208c0-90 48-146 110-146s110 56 110 146" />
      {[[262, 176], [320, 158], [378, 178], [292, 134], [350, 126]].map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y} r="32" fill={YOLK} />
          <path d={`M${x - 11} ${y - 13}h22M${x - 11} ${y - 4}h22M${x - 9} ${y - 13}c18 0 18 18 0 18l15 14`} strokeWidth="3.500" />
        </g>
      ))}
      <path d="M176 202h288l-32 146c-2 10-10 16-20 16H228c-10 0-18-6-20-16z" fill="#fff" />
      <path d="M190 252h260M200 304h240M254 204l14 158M320 204v158M386 204l-14 158" />
    </g>
  ),
  'markets-overview': (
    <g {...line}>
      <rect x="118" y="86" width="250" height="168" rx="14" fill="#fff" />
      <rect x="214" y="146" width="250" height="168" rx="14" fill="#fff" />
      <rect x="432" y="120" width="104" height="204" rx="20" fill="#fff" />
      <path d="M118 118h250M214 178h250M462 138h44" />
      <rect x="142" y="140" width="52" height="28" rx="14" fill={YOLK} />
      <rect x="240" y="204" width="84" height="44" rx="22" fill={YOLK} />
      <circle cx="302" cy="226" r="15" fill="#fff" />
      <path d="M350 214h86M350 238h56M240 278h196" />
      <rect x="456" y="172" width="56" height="30" rx="15" fill={YOLK} />
      <circle cx="497" cy="187" r="9" fill="#fff" />
      <path d="M456 226h56M456 248h36M456 282h56" />
    </g>
  ),
  'internal-ai-chatbot': (
    <g {...line}>
      <path d="M140 120c0-18 14-32 32-32h176c18 0 32 14 32 32v60c0 18-14 32-32 32H214l-44 36 4-37c-20-2-34-14-34-31z" fill="#fff" />
      <circle cx="216" cy="150" r="9" fill={INK} /><circle cx="260" cy="150" r="9" fill={INK} /><circle cx="304" cy="150" r="9" fill={INK} />
      <path d="M500 232c0-18-14-32-32-32H332c-18 0-32 14-32 32v44c0 18 14 32 32 32h100l46 38-6-39c17-3 28-15 28-31z" fill={YOLK} />
      <path d="M336 240h128M336 270h80" />
      <circle cx="528" cy="150" r="26" fill="#fff" />
      <path d="M486 226c2-26 18-40 42-40s40 14 42 40" fill="#fff" />
      <path d="M404 118c24-20 52-22 78-6m0 0l-4-18m4 18l-18 4" />
    </g>
  ),
  'distributor-dashboard': (
    <g {...line}>
      <path d="M206 58h194l48 48v262l-22-14-22 14-22-14-22 14-22-14-22 14-22-14-22 14-22-14-22 14-22-14V58z" fill="#fff" />
      <path d="M400 58v48h48M238 106h78M238 150h176M238 186h176M238 222h176M238 262h90" />
      <rect x="350" y="246" width="66" height="34" rx="6" fill={YOLK} />
      <circle cx="466" cy="308" r="50" fill={YOLK} />
      <path d="M444 308l16 16 30-34" strokeWidth="7" />
    </g>
  ),
  'pigeon-edu': (
    <g {...line}>
      <path d="M166 318h300v40H166zM190 278h260v40H190z" fill="#fff" />
      <path d="M190 278h260v40H190z" fill={YOLK} />
      <path d="M150 226c44 2 62-14 78-46 14-28 34-46 66-50 4-34 28-54 58-50 32 4 48 30 42 60-4 22-4 34-4 52 0 48-36 80-92 80-54 0-96-20-148-46z" fill="#fff" />
      <path d="M394 112l42 12-42 12z" fill={YOLK} />
      <circle cx="366" cy="112" r="8" fill={INK} />
      <path d="M218 204c30 40 78 44 112 4M250 210l8 14M280 216l4 14M306 206l6 12M300 272v8M326 268v12" />
      <path d="M286 74l70-28 72 28-72 28z" fill={INK} />
      <path d="M414 80v40" /><circle cx="414" cy="126" r="7" fill={YOLK} />
    </g>
  ),
  'ipo-application-flow': (
    <g {...line}>
      <path d="M320 62c-56 0-88 40-88 96v66l-30 44h236l-30-44v-66c0-56-32-96-88-96z" fill={YOLK} />
      <path d="M320 62V42M288 268c0 22 14 36 32 36s32-14 32-36" />
      <path d="M262 160c0-34 16-58 40-66" stroke="#fff" strokeWidth="8" />
      <path d="M178 118c-16 28-18 64-4 94M148 100c-26 42-28 94-6 132M462 118c16 28 18 64 4 94M492 100c26 42 28 94 6 132" />
      <path d="M176 350h288" /><circle cx="176" cy="350" r="13" fill={INK} /><circle cx="320" cy="350" r="13" fill={INK} /><circle cx="464" cy="350" r="13" fill="#fff" />
    </g>
  )
};

export function Cover({ project }) {
  if (project.hasCaseStudy) {
    return <span className="bd-browser"><i /><img src="/assets/projects/onestepprint/hero.webp" alt="OneStepPrint website" loading="lazy" /></span>;
  }
  return <svg viewBox="100 20 460 370" aria-hidden="true">{COVERS[project.id]}</svg>;
}
