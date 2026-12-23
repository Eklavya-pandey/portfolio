/**
 * 1985 NES Pixel Art Engine: Goa-Meets-India Edition
 * Authentic Indian & Goan motifs rendered in strict NES pixel aesthetics.
 * Strict adherence: no em or en dashes in this file.
 */

export const INDIAN_PALETTE = {
  marigold: '#FFB300',
  saffron: '#FF7A00',
  chilliRed: '#D62828',
  indigo: '#2B2D8E',
  peacockTeal: '#00897B',
  indiaGreen: '#138808',
  turmeric: '#E8A200',
  terracotta: '#C65D2E',
  sandstone: '#E6B87A',
  cream: '#FFF1D0',
  deepMaroon: '#7A1F1F',
  outline: '#1A0F0A',

  // Sky & Sea
  skyDay: '#6FC3D9',
  skyHaze: '#FFE9B8',
  seaTealDark: '#004D40',
  seaTealMid: '#00695C',
  seaTealLight: '#00897B',
  seaFoam: '#E0F2F1',

  // Ghats Hills
  ghatsDark: '#1E3F40',
  ghatsMid: '#2E5B5D',
  ghatsMist: '#A7D7C5'
};

// Character Sprite Palette
export const PALETTE = {
  'R': '#D62828', // Chilli Red / Saffron Kurta
  'S': '#FCD8A8', // Skin tone
  'B': '#1A0F0A', // Hair / Outline / Dark Brown
  'O': '#2B2D8E', // Indigo Jeans / Dhoti Pants
  'W': '#FFF1D0', // Cream / White
  'Y': '#FFB300', // Marigold / Gold
  'K': '#1A0F0A', // Deep Outline Black
  'G': '#138808', // India Green
  'L': '#80D010', // Light Leaf Green
  'M': '#C65D2E', // Terracotta
  'P': '#E6B87A', // Sandstone / Tan
  'F': '#FF7A00', // Saffron
  'T': '#00897B'  // Peacock Teal
};

// Fire Player Palette (Pristine Cream Kurta with Saffron Trim)
export const FIRE_PALETTE = {
  ...PALETTE,
  'R': '#FFF1D0',
  'O': '#FF7A00'
};

export const SPRITES = {
  // Kurta-clad Player (Same Mario silhouette & hitboxes)
  MARIO_IDLE: [
    "....RRRRR.......",
    "...RRRRRRRRR....",
    "...BBBSSSKSS....",
    "..BSBSSSSKSSSS..",
    "..BSBBSSSSKKSS..",
    "..BBSSSSSKKKK...",
    "....SSSSSSSS....",
    "...RRROOORRR....",
    "..RRRROOORRRR...",
    "..RRRROOOOOORRR.",
    "..SSROOYOOYORS..",
    "..SSSOOOOOOOSS..",
    "..SSOOOOOOOOSS..",
    "....OOO..OOO....",
    "...BBB....BBB...",
    "..BBBB....BBBB.."
  ],
  MARIO_RUN1: [
    "....RRRRR.......",
    "...RRRRRRRRR....",
    "...BBBSSSKSS....",
    "..BSBSSSSKSSSS..",
    "..BSBBSSSSKKSS..",
    "..BBSSSSSKKKK...",
    "....SSSSSSSS....",
    "....RROOORRR....",
    "...RRROOORRRR...",
    "...RRROOOOOO....",
    "...SSOOYOOYO....",
    "....OOOOOOOO....",
    "...OOOOO..OOO...",
    "..BBBB....BBB...",
    "..BBB......BBB..",
    "................"
  ],
  MARIO_RUN2: [
    "....RRRRR.......",
    "...RRRRRRRRR....",
    "...BBBSSSKSS....",
    "..BSBSSSSKSSSS..",
    "..BSBBSSSSKKSS..",
    "..BBSSSSSKKKK...",
    "....SSSSSSSS....",
    "..RRRROOORRR....",
    ".SSSSROOORRRR...",
    ".SSSRROOOOOOSS..",
    "....OOOYOOYOO...",
    "...OOOOOOOOOO...",
    "..OOOO....OOOO..",
    ".BBBB......BBBB.",
    "................",
    "................"
  ],
  MARIO_JUMP: [
    "....RRRRR...SSS.",
    "...RRRRRRRRRSSS.",
    "...BBBSSSKSSRR..",
    "..BSBSSSSKSSRRR.",
    "..BSBBSSSSKKRRR.",
    "..BBSSSSSKKKRRR.",
    "....SSSSSSSSRR..",
    "..RRRROOORRRR...",
    ".RRRROOOOOOR....",
    ".SSROOOYOOYO....",
    ".SSSOOOOOOOO....",
    "...OOOOOOOOOBB..",
    "..OOOO....OOOBB.",
    ".BBBB......BBB..",
    ".BBB............",
    "................"
  ],
  MARIO_SKID: [
    "....RRRRR.......",
    "...RRRRRRRRR....",
    "...BBBSSSKSS....",
    "..BSBSSSSKSSSS..",
    "..BSBBSSSSKKSS..",
    "..BBSSSSSKKKK...",
    "....SSSSSSSS....",
    "...RRROOORRR....",
    "..RRRROOOOOSS...",
    "..SSROOYOOYOSS..",
    "..SSOOOOOOOO....",
    "...OOOOOOOOO....",
    "...OOOO..OOOO...",
    "....BBBB..BBBB..",
    ".....BBBB..BBB..",
    "................"
  ],

  // Goan Beach Crab (Enemy Variant 1: Walks sideways in Chilli Red & Saffron)
  GOOMBA_1: [
    "..RR......RR....",
    ".RFFR....RFFR...",
    ".RFFR....RFFR...",
    "..RR......RR....",
    "...RRRRRRRR.....",
    "..RFFFFFFFFR....",
    ".RFFWKFFWKFFR...",
    ".RFFWKFFWKFFR...",
    ".RFFFFFFFFFFR...",
    "..RFFFFFFFFR....",
    "...RRRRRRRR.....",
    "..R..RRRR..R....",
    ".R...R..R...R...",
    ".R...R..R...R...",
    "................",
    "................"
  ],
  GOOMBA_2: [
    "..RR......RR....",
    ".RFFR....RFFR...",
    ".RFFR....RFFR...",
    "..RR......RR....",
    "...RRRRRRRR.....",
    "..RFFFFFFFFR....",
    ".RFFWKFFWKFFR...",
    ".RFFWKFFWKFFR...",
    ".RFFFFFFFFFFR...",
    "..RFFFFFFFFR....",
    "...RRRRRRRR.....",
    "...R.RRRR.R.....",
    "..R..R..R..R....",
    "..R..R..R..R....",
    "................",
    "................"
  ],

  // Koopa Turtle with Indian Star Tortoise Motifs
  KOOPA_1: [
    "............KKKK",
    "...........KWWWK",
    "...........KWKWK",
    "...........KSSSS",
    "....KKKKKK.KSSSS",
    "...KYYYYYYKKSS..",
    "..KYKBBBBKYKK...",
    ".KYKBYYYBKYYK...",
    ".KBKBYYYBKBYK...",
    ".KBKBBBBBKBYK...",
    ".KYKBBBBBKYYK...",
    "..WWWWWWWWWW....",
    ".SSSSWWWWSSSS...",
    ".SSSS....SSSS...",
    "................",
    "................"
  ],
  KOOPA_SHELL: [
    "................",
    "................",
    "....KKKKKKKK....",
    "..KYYYYYYYYYYK..",
    ".KYKBBBBBBBBKYK.",
    ".KBKBYYYYYYBKBK.",
    "KBKBYYYYYYYYBKBK",
    "KBKBYYYYYYYYBKBK",
    "KBKBYYYYYYYYBKBK",
    "KYKBBBBBBBBBKYYK",
    ".WWWWWWWWWWWWWW.",
    "..KKKKKKKKKKKK..",
    "................",
    "................",
    "................",
    "................"
  ],

  // Golden Motichoor Ladoo Powerup (replaces Mushroom)
  MUSHROOM: [
    ".....FFFFF......",
    "...FFYYYYYFF....",
    "..FYYYYYYYYYF...",
    ".FYYYYYWWYYYYF..",
    ".FYYYYWWWWYYYF..",
    "FYYYYYWWWWYYYYF.",
    "FYYGGYYYYYYGGYF.",
    "FYYRRYYYYYRRYYF.",
    ".FYYYYYYYYYYYF..",
    "..FFYYYYYYYFF...",
    "...WWWWWWWWW....",
    "...WWWWWWWWW....",
    "....PPPPPPP.....",
    ".....PPPPP......",
    "................",
    "................"
  ],

  // Sacred Indian Hibiscus / Marigold Flower
  FLOWER: [
    "....RRRRRRRR....",
    "..RRRRYYYYRRRR..",
    ".RRRYYWWWWYYRRR.",
    ".RRYWWKKKKWWYRR.",
    ".RRYWWKKKKWWYRR.",
    ".RRRYYWWWWYYRRR.",
    "..RRRRYYYYRRRR..",
    "....RRRRRRRR....",
    ".......GG.......",
    "..GGG..GG..GGG..",
    ".GLLLGGGGGGLLLG.",
    ".GLLLLGGGGLLLLG.",
    "..GLLGGGGGGLLG..",
    "......GGGG......",
    "......GGGG......",
    "................"
  ]
};

export function drawPixelSprite(ctx, sprite, x, y, width, height, flipX = false, customPalette = null) {
  const rows = sprite.length;
  const cols = sprite[0].length;
  const pw = width / cols;
  const ph = height / rows;

  ctx.save();
  if (flipX) {
    ctx.translate(Math.floor(x) + width, Math.floor(y));
    ctx.scale(-1, 1);
  } else {
    ctx.translate(Math.floor(x), Math.floor(y));
  }

  for (let r = 0; r < rows; r++) {
    const rowStr = sprite[r];
    for (let c = 0; c < cols; c++) {
      const ch = rowStr[c];
      if (ch === '.' || ch === ' ') continue;
      const color = (customPalette && customPalette[ch]) || PALETTE[ch] || '#ffffff';
      ctx.fillStyle = color;
      ctx.fillRect(
        Math.floor(c * pw),
        Math.floor(r * ph),
        Math.ceil(pw),
        Math.ceil(ph)
      );
    }
  }
  ctx.restore();
}

/**
 * 1. BLOCKS: Ornate Carved Lotus Marigold Block (? Block)
 */
export function drawLotusQBlock(ctx, x, y, size = 32, isHit = false, frameCount = 0) {
  ctx.save();
  ctx.translate(Math.floor(x), Math.floor(y));

  if (isHit) {
    // Dull terracotta used state with faded lotus
    ctx.fillStyle = '#8C4623';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#682F12';
    ctx.fillRect(2, size - 3, size - 4, 2);
    ctx.fillRect(size - 3, 2, 2, size - 4);

    ctx.strokeStyle = '#1A0F0A';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, size - 2, size - 2);

    // Faded central lotus symbol
    ctx.fillStyle = '#B06846';
    ctx.fillRect(14, 18, 4, 3);
    ctx.fillRect(11, 14, 10, 3);
    ctx.fillRect(13, 10, 6, 3);
    ctx.fillRect(15, 7, 2, 3);
  } else {
    // Ornate marigold carved block with gold border
    const pulseColors = ['#FFB300', '#FF7A00', '#E8A200', '#FFB300'];
    const bodyColor = pulseColors[Math.floor(frameCount / 12) % 4];

    ctx.fillStyle = bodyColor;
    ctx.fillRect(0, 0, size, size);

    // Golden border
    ctx.fillStyle = '#FFF1D0';
    ctx.fillRect(2, 2, size - 4, 2);
    ctx.fillRect(2, 2, 2, size - 4);
    ctx.fillStyle = '#C65D2E';
    ctx.fillRect(2, size - 4, size - 4, 2);
    ctx.fillRect(size - 4, 2, 2, size - 4);

    ctx.strokeStyle = '#1A0F0A';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, size - 2, size - 2);

    // 4 Corner Dots
    ctx.fillStyle = '#1A0F0A';
    ctx.fillRect(4, 4, 2, 2);
    ctx.fillRect(size - 6, 4, 2, 2);
    ctx.fillRect(4, size - 6, 2, 2);
    ctx.fillRect(size - 6, size - 6, 2, 2);

    // Carved Pixel Lotus Symbol in center
    ctx.fillStyle = '#1A0F0A';
    ctx.fillRect(14, 21, 4, 3); // stem
    ctx.fillRect(10, 17, 12, 3); // base petal
    ctx.fillRect(8, 13, 16, 3); // mid petals
    ctx.fillRect(12, 9, 8, 3); // central bud
    ctx.fillRect(15, 6, 2, 3); // tip

    ctx.fillStyle = '#FFF1D0';
    ctx.fillRect(15, 7, 2, 2); // petal highlight
    ctx.fillRect(13, 11, 6, 2);
  }

  ctx.restore();
}

/**
 * 2. BLOCKS: Sandstone Jali Lattice Block with Mango Motif (Brick Block)
 */
export function drawSandstoneJaliBlock(ctx, x, y, size = 32) {
  ctx.save();
  ctx.translate(Math.floor(x), Math.floor(y));

  // Sandstone base
  ctx.fillStyle = '#E6B87A';
  ctx.fillRect(0, 0, size, size);

  // Outer 1px dark border
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, size - 2, size - 2);

  // Geometric Jali diamond lattice carving
  ctx.fillStyle = '#C69455';
  ctx.fillRect(6, 6, 4, 4);
  ctx.fillRect(22, 6, 4, 4);
  ctx.fillRect(14, 14, 4, 4);
  ctx.fillRect(6, 22, 4, 4);
  ctx.fillRect(22, 22, 4, 4);

  // Paisley / Mango motif in corner
  ctx.fillStyle = '#FF7A00';
  ctx.fillRect(24, 4, 4, 2);
  ctx.fillRect(26, 6, 2, 4);

  ctx.restore();
}

/**
 * 3. COINS: Gold Rupee Coin with '₹' Symbol
 */
export function drawRupeeCoin(ctx, x, y, width = 16, height = 22, frame = 0) {
  ctx.save();
  ctx.translate(Math.floor(x), Math.floor(y));

  const coinScale = Math.abs(Math.sin((frame * 0.09) + (Math.PI / 6)));
  const w = Math.max(4, width * coinScale);

  ctx.fillStyle = '#FFB300';
  ctx.fillRect((width - w) / 2, 0, w, height);

  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 1.5;
  ctx.strokeRect((width - w) / 2, 0, w, height);

  // Rupee symbol in center if wide enough
  if (w >= 10) {
    ctx.fillStyle = '#1A0F0A';
    const midX = width / 2;
    ctx.fillRect(midX - 3, 5, 6, 2); // top bar
    ctx.fillRect(midX - 3, 9, 5, 2); // mid bar
    ctx.fillRect(midX - 2, 5, 2, 8); // stem
    ctx.fillRect(midX, 12, 3, 5); // slant
  }

  ctx.restore();
}

/**
 * 4. GROUND: Terracotta Mangalore Tiles & Sandstone with Rangoli Strip
 */
export function drawIndianGroundTile(ctx, x, y, size = 32, isBeach = false) {
  ctx.save();
  ctx.translate(Math.floor(x), Math.floor(y));

  if (isBeach) {
    // Beach sand tile
    ctx.fillStyle = '#F0D6A7';
    ctx.fillRect(0, 0, size, size);

    // Sand grain flecks
    ctx.fillStyle = '#D6B87E';
    ctx.fillRect(6, 8, 3, 2);
    ctx.fillRect(18, 16, 2, 3);
    ctx.fillRect(12, 24, 3, 2);

    // Shells & Starfish
    ctx.fillStyle = '#D62828';
    ctx.fillRect(20, 8, 4, 4); // tiny red starfish
    ctx.fillStyle = '#FFF1D0';
    ctx.fillRect(8, 18, 4, 3); // white seashell
  } else {
    // Terracotta Mangalore roof tile pattern
    ctx.fillStyle = '#C65D2E';
    ctx.fillRect(0, 0, size, size);

    // Cream mortar lines
    ctx.fillStyle = '#FFF1D0';
    ctx.fillRect(0, 0, size, 2);
    ctx.fillRect(0, 16, size, 2);
    ctx.fillRect(16, 0, 2, 16);
    ctx.fillRect(8, 16, 2, 16);
    ctx.fillRect(24, 16, 2, 16);

    // Tiny moss pixels
    ctx.fillStyle = '#138808';
    ctx.fillRect(2, 2, 3, 2);
    ctx.fillRect(18, 18, 3, 2);
  }

  // Top edge: Rangoli decorative diamond and dot strip
  ctx.fillStyle = '#FFF1D0';
  ctx.fillRect(0, 0, size, 3);
  ctx.fillStyle = '#D62828';
  ctx.fillRect(4, 1, 3, 2);
  ctx.fillRect(12, 1, 3, 2);
  ctx.fillRect(20, 1, 3, 2);
  ctx.fillRect(28, 1, 3, 2);
  ctx.fillStyle = '#FFB300';
  ctx.fillRect(8, 1, 2, 2);
  ctx.fillRect(16, 1, 2, 2);
  ctx.fillRect(24, 1, 2, 2);

  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(0, 0, size, size);

  ctx.restore();
}

/**
 * 5. PIPES: Indian Post Red Postbox (CONTACT)
 */
export function drawPostBoxPipe(ctx, x, y, width = 64, height = 128, label = 'CONTACT') {
  ctx.save();
  ctx.translate(Math.floor(x), Math.floor(y));

  // Red Pillar Body
  ctx.fillStyle = '#D62828';
  ctx.fillRect(6, 24, width - 12, height - 24);

  // Shadow right, highlight left
  ctx.fillStyle = '#FF7A00';
  ctx.fillRect(10, 24, 8, height - 24);
  ctx.fillStyle = '#7A1F1F';
  ctx.fillRect(width - 16, 24, 6, height - 24);

  // Rounded Dome Top Cap
  ctx.fillStyle = '#D62828';
  ctx.beginPath();
  ctx.arc(width / 2, 24, width / 2 - 4, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Cream "POST" band
  ctx.fillStyle = '#FFF1D0';
  ctx.fillRect(10, 32, width - 20, 14);

  // Black Mail Slot
  ctx.fillStyle = '#1A0F0A';
  ctx.fillRect(16, 36, width - 32, 5);

  // Body Outline
  ctx.strokeRect(6, 24, width - 12, height - 24);

  // Small pixel text label
  if (label) {
    ctx.font = '7px "Press Start 2P", monospace';
    ctx.fillStyle = '#FFF1D0';
    ctx.textAlign = 'center';
    ctx.fillText(label, width / 2, 70);
  }

  ctx.restore();
}

/**
 * 6. PIPES: Terracotta Matka Clay Pot with Marigold Garland (ABOUT)
 */
export function drawMatkaPotPipe(ctx, x, y, width = 64, height = 64, label = 'ABOUT') {
  ctx.save();
  ctx.translate(Math.floor(x), Math.floor(y));

  // Bulbous terracotta body
  ctx.fillStyle = '#C65D2E';
  ctx.beginPath();
  ctx.arc(width / 2, height / 2 + 6, width / 2 - 6, 0, Math.PI * 2);
  ctx.fill();

  // Lip / rim at top
  ctx.fillStyle = '#FF7A00';
  ctx.fillRect(12, 4, width - 24, 12);
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 2;
  ctx.strokeRect(12, 4, width - 24, 12);

  // Marigold flower garland (toran) draped around neck
  for (let gx = 12; gx <= width - 14; gx += 8) {
    ctx.fillStyle = '#FFB300';
    ctx.beginPath();
    ctx.arc(gx, 18, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FF7A00';
    ctx.fillRect(gx - 2, 16, 4, 4);
  }

  ctx.strokeStyle = '#1A0F0A';
  ctx.stroke();

  if (label) {
    ctx.font = '7px "Press Start 2P", monospace';
    ctx.fillStyle = '#FFF1D0';
    ctx.textAlign = 'center';
    ctx.fillText(label, width / 2, height / 2 + 10);
  }

  ctx.restore();
}

/**
 * 7. PIPES: Brass Kalash with Coconut and Mango Leaves (RESUME)
 */
export function drawKalashPipe(ctx, x, y, width = 64, height = 96, label = 'RESUME') {
  ctx.save();
  ctx.translate(Math.floor(x), Math.floor(y));

  // Brass Pot Body
  ctx.fillStyle = '#FFB300';
  ctx.beginPath();
  ctx.arc(width / 2, height - 34, width / 2 - 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Pot rim
  ctx.fillStyle = '#E8A200';
  ctx.fillRect(16, height - 60, width - 32, 14);
  ctx.strokeRect(16, height - 60, width - 32, 14);

  // Green mango leaves fanning out
  ctx.fillStyle = '#138808';
  ctx.beginPath();
  ctx.moveTo(width / 2, height - 60);
  ctx.lineTo(8, height - 76);
  ctx.lineTo(width / 2 - 6, height - 62);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(width / 2, height - 60);
  ctx.lineTo(width - 8, height - 76);
  ctx.lineTo(width / 2 + 6, height - 62);
  ctx.closePath();
  ctx.fill();

  // Brown coconut on top
  ctx.fillStyle = '#5A3810';
  ctx.beginPath();
  ctx.arc(width / 2, height - 74, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1A0F0A';
  ctx.stroke();

  if (label) {
    ctx.font = '7px "Press Start 2P", monospace';
    ctx.fillStyle = '#1A0F0A';
    ctx.textAlign = 'center';
    ctx.fillText(label, width / 2, height - 30);
  }

  ctx.restore();
}

/**
 * 8. FLAGPOLE: Tricolor Striped Pole with Ashoka Chakra Topper
 */
export function drawIndianFlagpole(ctx, x, y, poleHeight = 250, flagY = 0) {
  ctx.save();
  ctx.translate(Math.floor(x), Math.floor(y));

  // Saffron, White, Green striped pole
  const stripeH = 10;
  for (let py = 0; py < poleHeight; py += stripeH) {
    const cycle = Math.floor(py / stripeH) % 3;
    ctx.fillStyle = cycle === 0 ? '#FF7A00' : (cycle === 1 ? '#FFF1D0' : '#138808');
    ctx.fillRect(0, -poleHeight + py, 6, stripeH);
  }

  // Pole outline
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(0, -poleHeight, 6, poleHeight);

  // Ashoka Chakra blue wheel orb on top
  ctx.fillStyle = '#2B2D8E';
  ctx.beginPath();
  ctx.arc(3, -poleHeight - 6, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFF1D0';
  ctx.beginPath();
  ctx.arc(3, -poleHeight - 6, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2B2D8E';
  ctx.fillRect(2, -poleHeight - 8, 2, 4); // cross spokes
  ctx.fillRect(0, -poleHeight - 6, 6, 2);

  // Indian Mini Tricolor Flag
  const currentFlagY = -poleHeight + Math.min(poleHeight - 34, flagY);
  const flagW = 48;
  const flagH = 30;
  const stripH = 10;

  // Saffron band
  ctx.fillStyle = '#FF7A00';
  ctx.fillRect(6, currentFlagY, flagW, stripH);
  // White band
  ctx.fillStyle = '#FFF1D0';
  ctx.fillRect(6, currentFlagY + stripH, flagW, stripH);
  // India Green band
  ctx.fillStyle = '#138808';
  ctx.fillRect(6, currentFlagY + stripH * 2, flagW, stripH);

  // Ashoka Chakra wheel in white band center
  ctx.fillStyle = '#2B2D8E';
  ctx.beginPath();
  ctx.arc(6 + flagW / 2, currentFlagY + stripH + 5, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFF1D0';
  ctx.beginPath();
  ctx.arc(6 + flagW / 2, currentFlagY + stripH + 5, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(6, currentFlagY, flagW, flagH);

  // Sandstone pedestal base
  ctx.fillStyle = '#E6B87A';
  ctx.fillRect(-14, -16, 34, 16);
  ctx.strokeRect(-14, -16, 34, 16);

  ctx.restore();
}

/**
 * 9. END CASTLE: Rajasthani Haveli / Goan Portuguese Heritage Mansion
 */
export function drawIndianHaveliCastle(ctx, x, y) {
  ctx.save();
  ctx.translate(Math.floor(x), Math.floor(y));

  const castleW = 160;
  const castleH = 150;

  // Whitewashed cream & terracotta walls
  ctx.fillStyle = '#FFF1D0';
  ctx.fillRect(0, -castleH, castleW, castleH);

  // Terracotta plinth base
  ctx.fillStyle = '#C65D2E';
  ctx.fillRect(0, -32, castleW, 32);

  // Deep Maroon Grand Archway Door
  ctx.fillStyle = '#7A1F1F';
  ctx.beginPath();
  ctx.arc(castleW / 2, -56, 22, Math.PI, 0);
  ctx.rect(castleW / 2 - 22, -56, 44, 56);
  ctx.fill();

  // Brass studs on door
  ctx.fillStyle = '#FFB300';
  for (let dy = -48; dy < 0; dy += 12) {
    ctx.fillRect(castleW / 2 - 14, dy, 3, 3);
    ctx.fillRect(castleW / 2 + 10, dy, 3, 3);
  }

  // Jharokha Balconies with Scalloped Arches
  ctx.fillStyle = '#E6B87A';
  ctx.fillRect(20, -110, 36, 42);
  ctx.fillRect(castleW - 56, -110, 36, 42);

  ctx.fillStyle = '#1A0F0A';
  ctx.fillRect(28, -100, 20, 26);
  ctx.fillRect(castleW - 48, -100, 20, 26);

  // Central Grand Jharokha
  ctx.fillStyle = '#C65D2E';
  ctx.fillRect(castleW / 2 - 24, -125, 48, 50);
  ctx.fillStyle = '#FFF1D0';
  ctx.fillRect(castleW / 2 - 16, -115, 32, 34);
  ctx.fillStyle = '#1A0F0A';
  ctx.fillRect(castleW / 2 - 10, -105, 20, 24);

  // Rooftop Chhatri Domes
  const drawChhatri = (cx, cy) => {
    // 4 slim pillars
    ctx.fillStyle = '#E6B87A';
    ctx.fillRect(cx - 12, cy, 3, 16);
    ctx.fillRect(cx + 9, cy, 3, 16);
    // Dome cap
    ctx.fillStyle = '#FFB300';
    ctx.beginPath();
    ctx.arc(cx, cy, 14, Math.PI, 0);
    ctx.fill();
    // Kalash finial
    ctx.fillRect(cx - 1, cy - 18, 2, 6);
  };

  drawChhatri(24, -castleH);
  drawChhatri(castleW - 24, -castleH);
  drawChhatri(castleW / 2, -castleH - 10);

  // Festive Twinkling String Lights / Toran
  for (let lx = 6; lx < castleW - 6; lx += 12) {
    ctx.fillStyle = lx % 24 === 0 ? '#FF7A00' : '#FFB300';
    ctx.beginPath();
    ctx.arc(lx, -castleH + 4, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Castle Outline
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 2;
  ctx.strokeRect(0, -castleH, castleW, castleH);

  ctx.restore();
}

/**
 * 10. MIDGROUND PROPS: Chai Tapri (Tea Stall)
 */
export function drawChaiTapri(ctx, x, y) {
  ctx.save();
  ctx.translate(Math.floor(x), Math.floor(y));

  // Wooden stall base
  ctx.fillStyle = '#8C5A2B';
  ctx.fillRect(0, -32, 64, 32);

  // Corrugated Tin Roof
  ctx.fillStyle = '#78909C';
  ctx.fillRect(-6, -46, 76, 14);
  ctx.fillStyle = '#B0BEC5';
  ctx.fillRect(-4, -46, 72, 3);

  // Bamboo Posts
  ctx.fillStyle = '#D7CCC8';
  ctx.fillRect(4, -32, 4, 32);
  ctx.fillRect(56, -32, 4, 32);

  // Chai Kettle with Steam Puffs
  ctx.fillStyle = '#E0E0E0';
  ctx.fillRect(16, -26, 12, 14); // kettle body
  ctx.fillRect(12, -22, 4, 4);   // spout
  ctx.fillRect(20, -30, 4, 4);   // lid

  // Glass Jars on Shelf
  ctx.fillStyle = '#B2EBF2';
  ctx.fillRect(36, -24, 8, 12);
  ctx.fillRect(46, -24, 8, 12);

  // Hanging "CHAI" sign
  ctx.fillStyle = '#FFB300';
  ctx.fillRect(18, -40, 28, 9);
  ctx.fillStyle = '#1A0F0A';
  ctx.font = '5px "Press Start 2P", monospace';
  ctx.fillText('CHAI', 21, -33);

  // Stacked Clay Matkas
  ctx.fillStyle = '#C65D2E';
  ctx.beginPath();
  ctx.arc(72, -10, 8, 0, Math.PI * 2);
  ctx.arc(84, -8, 6, 0, Math.PI * 2);
  ctx.arc(76, -20, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * 11. MIDGROUND PROPS: Auto Rickshaw (Yellow & Black 3-Wheeler)
 */
export function drawAutoRickshaw(ctx, x, y) {
  ctx.save();
  ctx.translate(Math.floor(x), Math.floor(y));

  // Yellow Roof / Canopy
  ctx.fillStyle = '#FFB300';
  ctx.fillRect(4, -36, 44, 12);

  // Black Lower Body
  ctx.fillStyle = '#1A0F0A';
  ctx.fillRect(0, -24, 48, 18);

  // Windshield & Side open window
  ctx.fillStyle = '#B2EBF2';
  ctx.fillRect(2, -26, 8, 8); // front windshield
  ctx.fillStyle = '#FF7A00';
  ctx.fillRect(12, -24, 26, 10); // passenger seat opening

  // 3 Wheels
  ctx.fillStyle = '#1A0F0A';
  ctx.beginPath();
  ctx.arc(6, -4, 6, 0, Math.PI * 2);  // front wheel
  ctx.arc(38, -4, 6, 0, Math.PI * 2); // rear wheel
  ctx.fill();
  ctx.fillStyle = '#B0BEC5';
  ctx.fillRect(5, -5, 2, 2);
  ctx.fillRect(37, -5, 2, 2);

  // Front Headlight
  ctx.fillStyle = '#FFF1D0';
  ctx.fillRect(0, -18, 3, 4);

  ctx.restore();
}

/**
 * 12. FAR SKYLINE: Goan Portuguese Church
 */
export function drawGoanChurch(ctx, x, y) {
  ctx.save();
  ctx.translate(Math.floor(x), Math.floor(y));

  // Whitewashed cream facade
  ctx.fillStyle = '#FFF1D0';
  ctx.fillRect(0, -90, 70, 90);

  // Stepped Portuguese Baroque Gable
  ctx.beginPath();
  ctx.moveTo(0, -90);
  ctx.lineTo(14, -110);
  ctx.lineTo(35, -125);
  ctx.lineTo(56, -110);
  ctx.lineTo(70, -90);
  ctx.closePath();
  ctx.fill();

  // Terracotta roof trims
  ctx.fillStyle = '#C65D2E';
  ctx.fillRect(-2, -92, 74, 4);

  // Single cross on top
  ctx.fillStyle = '#FFF1D0';
  ctx.fillRect(33, -140, 4, 16);
  ctx.fillRect(27, -134, 16, 4);

  // Red Accent Door
  ctx.fillStyle = '#D62828';
  ctx.beginPath();
  ctx.arc(35, -34, 10, Math.PI, 0);
  ctx.rect(25, -34, 20, 34);
  ctx.fill();

  // Small arched belfry window
  ctx.fillStyle = '#1A0F0A';
  ctx.fillRect(31, -80, 8, 14);

  ctx.restore();
}

/**
 * 13. FAR SKYLINE: Hindu Temple with Shikhara Tower & Saffron Flag
 */
export function drawHinduTemple(ctx, x, y) {
  ctx.save();
  ctx.translate(Math.floor(x), Math.floor(y));

  // Sandstone base mandapa
  ctx.fillStyle = '#E6B87A';
  ctx.fillRect(0, -60, 60, 60);

  // Stepped Shikhara Tower
  for (let ty = 0; ty < 6; ty++) {
    const w = 44 - ty * 6;
    ctx.fillStyle = ty % 2 === 0 ? '#C65D2E' : '#E6B87A';
    ctx.fillRect(30 - w / 2, -60 - (ty + 1) * 10, w, 10);
  }

  // Kalash Finial
  ctx.fillStyle = '#FFB300';
  ctx.fillRect(28, -128, 4, 8);

  // Tiny Saffron Flag
  ctx.fillStyle = '#FF7A00';
  ctx.beginPath();
  ctx.moveTo(32, -134);
  ctx.lineTo(48, -128);
  ctx.lineTo(32, -122);
  ctx.closePath();
  ctx.fill();

  // Temple Door
  ctx.fillStyle = '#1A0F0A';
  ctx.fillRect(22, -32, 16, 32);

  ctx.restore();
}

/**
 * 14. FAR SKYLINE: Mughal Style Dome & Minarets
 */
export function drawMughalDome(ctx, x, y) {
  ctx.save();
  ctx.translate(Math.floor(x), Math.floor(y));

  // Central Sandstone Hall
  ctx.fillStyle = '#E6B87A';
  ctx.fillRect(16, -65, 68, 65);

  // 4 Slim Minarets
  const drawMinaret = (mx) => {
    ctx.fillStyle = '#FFF1D0';
    ctx.fillRect(mx, -100, 6, 100);
    // Minaret cap dome
    ctx.fillStyle = '#FFB300';
    ctx.beginPath();
    ctx.arc(mx + 3, -104, 5, 0, Math.PI * 2);
    ctx.fill();
  };

  drawMinaret(6);
  drawMinaret(24);
  drawMinaret(70);
  drawMinaret(88);

  // Bulbous Central Dome
  ctx.fillStyle = '#FFF1D0';
  ctx.beginPath();
  ctx.arc(50, -85, 24, Math.PI, 0);
  ctx.fill();

  // Finial with Green Crescent Flag
  ctx.fillStyle = '#FFB300';
  ctx.fillRect(49, -118, 2, 10);
  ctx.fillStyle = '#138808';
  ctx.fillRect(51, -122, 8, 6);

  // Archway entrance
  ctx.fillStyle = '#1A0F0A';
  ctx.beginPath();
  ctx.arc(50, -32, 14, Math.PI, 0);
  ctx.rect(36, -32, 28, 32);
  ctx.fill();

  ctx.restore();
}

/**
 * 15. MIDGROUND: Banyan Tree with Hanging Roots
 */
export function drawBanyanTree(ctx, x, y) {
  ctx.save();
  ctx.translate(Math.floor(x), Math.floor(y));

  // Main thick trunk
  ctx.fillStyle = '#6D4C41';
  ctx.fillRect(36, -110, 24, 110);

  // Wide dark-green canopy
  ctx.fillStyle = '#1B5E20';
  ctx.beginPath();
  ctx.arc(48, -130, 60, 0, Math.PI * 2);
  ctx.arc(10, -110, 40, 0, Math.PI * 2);
  ctx.arc(86, -110, 40, 0, Math.PI * 2);
  ctx.fill();

  // Hanging aerial roots down to ground
  ctx.strokeStyle = '#8D6E63';
  ctx.lineWidth = 3;
  const roots = [14, 26, 32, 62, 74, 82];
  roots.forEach(rx => {
    ctx.beginPath();
    ctx.moveTo(rx, -90);
    ctx.lineTo(rx + (rx % 4 - 2), 0);
    ctx.stroke();
  });

  ctx.restore();
}

/**
 * 16. MIDGROUND: Goan Beach Shack with Plastic Chairs
 */
export function drawGoanBeachShack(ctx, x, y) {
  ctx.save();
  ctx.translate(Math.floor(x), Math.floor(y));

  // Thatched Palm Roof
  ctx.fillStyle = '#C8A84C';
  ctx.beginPath();
  ctx.moveTo(-10, -42);
  ctx.lineTo(45, -74);
  ctx.lineTo(100, -42);
  ctx.closePath();
  ctx.fill();

  // Bamboo Posts
  ctx.fillStyle = '#BCAAA4';
  ctx.fillRect(4, -42, 6, 42);
  ctx.fillRect(42, -42, 6, 42);
  ctx.fillRect(80, -42, 6, 42);

  // Shack Bar counter
  ctx.fillStyle = '#8C5A2B';
  ctx.fillRect(10, -24, 70, 24);

  // Hanging "SHACK" sign
  ctx.fillStyle = '#D62828';
  ctx.fillRect(28, -60, 34, 11);
  ctx.fillStyle = '#FFF1D0';
  ctx.font = '6px "Press Start 2P", monospace';
  ctx.fillText('SHACK', 31, -52);

  // Stack of colorful plastic chairs (blue & red)
  ctx.fillStyle = '#D62828';
  ctx.fillRect(88, -18, 12, 18);
  ctx.fillStyle = '#0058F8';
  ctx.fillRect(86, -15, 12, 15);
  ctx.fillStyle = '#FFB300';
  ctx.fillRect(84, -12, 12, 12);

  ctx.restore();
}

/**
 * 17. MIDGROUND: Pair of Cows with 2-Frame Tail Swish
 */
export function drawCow(ctx, x, y, frame = 0) {
  ctx.save();
  ctx.translate(Math.floor(x), Math.floor(y));

  // White / Sacred Cow Body
  ctx.fillStyle = '#FFF1D0';
  ctx.fillRect(8, -26, 32, 18); // torso
  ctx.fillRect(36, -34, 14, 16); // head / neck

  // Black spots
  ctx.fillStyle = '#1A0F0A';
  ctx.fillRect(14, -24, 8, 8);
  ctx.fillRect(26, -20, 6, 6);

  // Horns & Ears
  ctx.fillStyle = '#E6B87A';
  ctx.fillRect(40, -40, 3, 6);
  ctx.fillRect(46, -40, 3, 6);

  // Muzzle
  ctx.fillStyle = '#F8BBD0';
  ctx.fillRect(44, -26, 6, 6);

  // 4 Legs
  ctx.fillStyle = '#FFF1D0';
  ctx.fillRect(12, -8, 4, 8);
  ctx.fillRect(18, -8, 4, 8);
  ctx.fillRect(30, -8, 4, 8);
  ctx.fillRect(36, -8, 4, 8);

  // Tail swish (2 frames)
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 2;
  const swish = Math.floor(frame / 30) % 2 === 0;
  ctx.beginPath();
  ctx.moveTo(8, -22);
  ctx.lineTo(swish ? 2 : 4, -10);
  ctx.stroke();

  ctx.restore();
}

/**
 * 18. MIDGROUND: Goa Coconut Palm Tree with Segmented Trunk & Coconuts
 */
export function drawPalmTree(ctx, x, y, h = 150) {
  ctx.save();
  ctx.translate(Math.floor(x), Math.floor(y));

  // Segmented curved trunk
  const segments = Math.floor(h / 14);
  for (let s = 0; s < segments; s++) {
    const segY = -s * 14;
    const curveOffset = Math.sin(s * 0.22) * 14;
    const trunkW = Math.max(10, 16 - Math.floor(s * 0.4));

    // Warm brown trunk segment with cream ring
    ctx.fillStyle = '#8C5A2B';
    ctx.fillRect(curveOffset - trunkW / 2, segY - 14, trunkW, 14);

    // Segment ridges
    ctx.fillStyle = '#E6B87A';
    ctx.fillRect(curveOffset - trunkW / 2, segY - 3, trunkW, 3);

    // 1px outline
    ctx.strokeStyle = '#1A0F0A';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(curveOffset - trunkW / 2, segY - 14, trunkW, 14);
  }

  const topY = -h;
  const topX = Math.sin(segments * 0.22) * 14;

  // Cluster of 3 brown oval coconuts under fronds
  ctx.fillStyle = '#5A3810';
  ctx.beginPath();
  ctx.arc(topX - 6, topY + 4, 5, 0, Math.PI * 2);
  ctx.arc(topX + 6, topY + 4, 5, 0, Math.PI * 2);
  ctx.arc(topX, topY + 8, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // 6 Arched Palm Fronds fanning out
  const fronds = [
    { dx: -45, dy: 10, cpx: -30, cpy: -24 },
    { dx: -55, dy: -12, cpx: -38, cpy: -36 },
    { dx: -24, dy: -38, cpx: -14, cpy: -44 },
    { dx: 24, dy: -38, cpx: 14, cpy: -44 },
    { dx: 55, dy: -12, cpx: 38, cpy: -36 },
    { dx: 45, dy: 10, cpx: 30, cpy: -24 }
  ];

  fronds.forEach(f => {
    // Leaf base in India Green
    ctx.fillStyle = '#138808';
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(topX + f.cpx, topY + f.cpy, topX + f.dx, topY + f.dy);
    ctx.quadraticCurveTo(topX + f.cpx * 0.7, topY + f.cpy * 0.6, topX, topY);
    ctx.fill();

    // Lime green leaflet highlight
    ctx.strokeStyle = '#80D010';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(topX + f.cpx, topY + f.cpy, topX + f.dx, topY + f.dy);
    ctx.stroke();

    // Dark outline
    ctx.strokeStyle = '#1A0F0A';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });

  ctx.restore();
}

/**
 * 19. FAR SKYLINE: Western Ghats Rolling Hills with Mist Bands
 */
export function drawWesternGhats(ctx, x, y, w = 220, h = 95, isSunset = false) {
  ctx.save();
  ctx.translate(Math.floor(x), Math.floor(y));

  const darkColor = isSunset ? '#1A0F2E' : '#1E3F40';
  const midColor = isSunset ? '#3A1448' : '#2E5B5D';
  const mistColor = isSunset ? '#D47FA6' : '#A7D7C5';

  // Rolling hill curve
  ctx.fillStyle = midColor;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(w * 0.35, -h * 1.3, w * 0.65, -h * 0.7);
  ctx.quadraticCurveTo(w * 0.85, -h * 0.4, w, 0);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Foreground rolling tier
  ctx.fillStyle = darkColor;
  ctx.beginPath();
  ctx.moveTo(w * 0.2, 0);
  ctx.quadraticCurveTo(w * 0.55, -h * 0.85, w * 0.9, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Stepped pixel mist bands nestled in valleys
  ctx.fillStyle = mistColor;
  ctx.fillRect(w * 0.15, -h * 0.35, w * 0.45, 3);
  ctx.fillRect(w * 0.22, -h * 0.42, w * 0.32, 2);
  ctx.fillRect(w * 0.5, -h * 0.25, w * 0.35, 3);

  ctx.restore();
}

/**
 * 20. FAR BACKGROUND: Goan Fishing Boat (Dhow with Triangular Lateen Sail)
 */
export function drawDhowBoat(ctx, x, y, isSunset = false) {
  ctx.save();
  ctx.translate(Math.floor(x), Math.floor(y));

  const hullColor = isSunset ? '#1A0F0A' : '#4E342E';
  const sailColor = isSunset ? '#1A0F0A' : '#FFF1D0';

  // Hull
  ctx.fillStyle = hullColor;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(24, 0);
  ctx.lineTo(20, 6);
  ctx.lineTo(4, 6);
  ctx.closePath();
  ctx.fill();

  // Mast
  ctx.fillStyle = '#1A0F0A';
  ctx.fillRect(10, -18, 2, 18);

  // Triangular Lateen Sail
  ctx.fillStyle = sailColor;
  ctx.beginPath();
  ctx.moveTo(11, -18);
  ctx.lineTo(22, -4);
  ctx.lineTo(6, -4);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.restore();
}

/**
 * 21. SKY: Drifting Patang Kites (Indian Diamond Kites)
 */
export function drawPatangKite(ctx, x, y, color = '#FF7A00', frame = 0, isSunset = false) {
  ctx.save();
  const driftY = Math.sin((frame * 0.05) + x) * 6;
  const tilt = Math.sin((frame * 0.04) + x * 0.5) * 0.15;
  ctx.translate(Math.floor(x), Math.floor(y + driftY));
  ctx.rotate(tilt);

  const mainColor = isSunset ? '#1A0F0A' : color;
  const accentColor = isSunset ? '#1A0F0A' : (color === '#FF7A00' ? '#FFB300' : '#FFF1D0');

  // Diamond Kite Body
  ctx.fillStyle = mainColor;
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(8, 0);
  ctx.lineTo(0, 10);
  ctx.lineTo(-8, 0);
  ctx.closePath();
  ctx.fill();

  // Two-tone split
  if (!isSunset) {
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(8, 0);
    ctx.lineTo(0, 10);
    ctx.closePath();
    ctx.fill();
  }

  // Outline
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Spine and bow cross
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(0, 10);
  ctx.moveTo(-8, 0);
  ctx.quadraticCurveTo(0, -4, 8, 0);
  ctx.stroke();

  // Triangular tail
  ctx.fillStyle = isSunset ? '#1A0F0A' : '#D62828';
  ctx.beginPath();
  ctx.moveTo(-4, 10);
  ctx.lineTo(4, 10);
  ctx.lineTo(0, 16);
  ctx.closePath();
  ctx.fill();

  // Trailing curved 1px kite string (manja)
  ctx.strokeStyle = isSunset ? '#2B1055' : '#FFF1D0';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 10);
  const wave = Math.sin(frame * 0.08) * 8;
  ctx.bezierCurveTo(-10 + wave, 24, 14 - wave, 44, -4, 65);
  ctx.stroke();

  ctx.restore();
}

/**
 * 22. SKY: Small Flocks of Pixel Crows or Parakeets
 */
export function drawFlyingBirds(ctx, x, y, frame = 0, isParakeet = false, isSunset = false) {
  ctx.save();
  ctx.translate(Math.floor(x), Math.floor(y));

  const birdColor = isSunset ? '#1A0F0A' : (isParakeet ? '#138808' : '#1A0F0A');
  const wingUp = Math.floor(frame / 8) % 2 === 0;

  // Flock of 3 birds in gentle V formation
  const birds = [
    { ox: 0, oy: 0 },
    { ox: -14, oy: -8 },
    { ox: -22, oy: 6 }
  ];

  birds.forEach(b => {
    ctx.fillStyle = birdColor;
    const bx = b.ox;
    const by = b.oy;

    // Bird body
    ctx.fillRect(bx, by, 4, 2);

    if (isParakeet && !isSunset) {
      // Tiny red beak
      ctx.fillStyle = '#D62828';
      ctx.fillRect(bx + 4, by, 2, 2);
      ctx.fillStyle = birdColor;
    }

    // Flapping wings (2 frames)
    if (wingUp) {
      ctx.fillRect(bx - 3, by - 3, 2, 3);
      ctx.fillRect(bx + 3, by - 3, 2, 3);
    } else {
      ctx.fillRect(bx - 3, by + 2, 2, 3);
      ctx.fillRect(bx + 3, by + 2, 2, 3);
    }
  });

  ctx.restore();
}

/**
 * 23. MIDGROUND: Bougainvillea and Marigold Bush Clinging to Low Wall
 */
export function drawBougainvilleaBush(ctx, x, y, w = 90) {
  ctx.save();
  ctx.translate(Math.floor(x), Math.floor(y));

  // Low terracotta / sandstone boundary wall
  ctx.fillStyle = '#C65D2E';
  ctx.fillRect(0, -18, w, 18);
  ctx.fillStyle = '#E6B87A';
  ctx.fillRect(0, -20, w, 3);
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(0, -20, w, 20);

  // Overhanging lush green foliage
  ctx.fillStyle = '#138808';
  const lobes = Math.max(3, Math.floor(w / 24));
  for (let i = 0; i < lobes; i++) {
    const lx = 14 + (i * (w - 28)) / (lobes - 1);
    ctx.beginPath();
    ctx.arc(lx, -18, 14, Math.PI, 0, false);
    ctx.fill();
  }

  // Dappled leaf tone
  ctx.fillStyle = '#1B5E20';
  for (let fx = 8; fx < w - 8; fx += 14) {
    ctx.fillRect(fx, -16, 6, 6);
  }

  // Hot Pink Bougainvillea blossoms (#E0218A)
  ctx.fillStyle = '#E0218A';
  for (let bx = 6; bx < w - 6; bx += 10) {
    ctx.fillRect(bx, -24 + (bx % 8), 4, 4);
    ctx.fillRect(bx + 2, -26 + (bx % 8), 3, 3);
  }

  // Golden Marigold blossoms (#FFB300)
  ctx.fillStyle = '#FFB300';
  for (let mx = 12; mx < w - 12; mx += 16) {
    ctx.fillRect(mx, -18, 3, 3);
    ctx.fillRect(mx + 1, -19, 2, 2);
  }

  ctx.restore();
}

/**
 * 24. MIDGROUND: Banana Plant with Broad Leaves and Purple Flower Heart
 */
export function drawBananaPlant(ctx, x, y) {
  ctx.save();
  ctx.translate(Math.floor(x), Math.floor(y));

  // Green stalk
  ctx.fillStyle = '#138808';
  ctx.fillRect(18, -42, 6, 42);
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(18, -42, 6, 42);

  // Broad arching leaves
  const leaves = [
    { dx: -26, dy: -28, cpx: -18, cpy: -48 },
    { dx: 34, dy: -28, cpx: 24, cpy: -48 },
    { dx: -18, dy: -46, cpx: -10, cpy: -64 },
    { dx: 26, dy: -46, cpx: 16, cpy: -64 }
  ];

  leaves.forEach(l => {
    ctx.fillStyle = '#138808';
    ctx.beginPath();
    ctx.moveTo(21, -40);
    ctx.quadraticCurveTo(21 + l.cpx, -40 + l.cpy, 21 + l.dx, -40 + l.dy);
    ctx.quadraticCurveTo(21 + l.cpx * 0.7, -40 + l.cpy * 0.6, 21, -40);
    ctx.fill();

    ctx.strokeStyle = '#80D010';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(21, -40);
    ctx.quadraticCurveTo(21 + l.cpx, -40 + l.cpy, 21 + l.dx, -40 + l.dy);
    ctx.stroke();

    ctx.strokeStyle = '#1A0F0A';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });

  // Hanging stem with purple flower heart
  ctx.strokeStyle = '#138808';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(21, -34);
  ctx.quadraticCurveTo(34, -28, 30, -18);
  ctx.stroke();

  // Conical purple flower bud
  ctx.fillStyle = '#7A1F1F';
  ctx.beginPath();
  ctx.moveTo(26, -18);
  ctx.lineTo(34, -18);
  ctx.lineTo(30, -8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#1A0F0A';
  ctx.stroke();

  ctx.restore();
}

/**
 * 25. MIDGROUND: Mango Tree with Hanging Yellow Mangoes
 */
export function drawMangoTree(ctx, x, y) {
  ctx.save();
  ctx.translate(Math.floor(x), Math.floor(y));

  // Gnarled brown trunk
  ctx.fillStyle = '#6D4C41';
  ctx.fillRect(26, -70, 16, 70);
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(26, -70, 16, 70);

  // Rounded dark green canopy
  ctx.fillStyle = '#1B5E20';
  ctx.beginPath();
  ctx.arc(34, -85, 42, 0, Math.PI * 2);
  ctx.arc(14, -75, 28, 0, Math.PI * 2);
  ctx.arc(54, -75, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Leaf tone highlights
  ctx.fillStyle = '#138808';
  ctx.beginPath();
  ctx.arc(34, -88, 32, 0, Math.PI * 2);
  ctx.fill();

  // Hanging golden mangoes
  const mangoes = [
    { mx: 12, my: -60 },
    { mx: 24, my: -50 },
    { mx: 38, my: -55 },
    { mx: 50, my: -62 }
  ];

  mangoes.forEach(m => {
    ctx.strokeStyle = '#1A0F0A';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(m.mx, m.my - 4);
    ctx.lineTo(m.mx, m.my);
    ctx.stroke();

    ctx.fillStyle = '#FFB300';
    ctx.beginPath();
    ctx.arc(m.mx, m.my + 3, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FF7A00';
    ctx.fillRect(m.mx + 1, m.my + 2, 2, 3);
    ctx.strokeStyle = '#1A0F0A';
    ctx.lineWidth = 1;
    ctx.stroke();
  });

  ctx.restore();
}

/**
 * 26. BLOCKS: Carved Red Laterite Stone Block (Goan Stone)
 */
export function drawLateriteBlock(ctx, x, y, size = 32) {
  ctx.save();
  ctx.translate(Math.floor(x), Math.floor(y));

  // Deep reddish-brown porous base
  ctx.fillStyle = '#8A3319';
  ctx.fillRect(0, 0, size, size);

  // Top and left bevel
  ctx.fillStyle = '#B84B2B';
  ctx.fillRect(2, 2, size - 4, 3);
  ctx.fillRect(2, 2, 3, size - 4);

  // Bottom and right shadow
  ctx.fillStyle = '#5C200E';
  ctx.fillRect(2, size - 5, size - 4, 3);
  ctx.fillRect(size - 5, 2, 3, size - 4);

  // Porous texture: tiny dark pits
  ctx.fillStyle = '#3A1208';
  ctx.fillRect(6, 8, 3, 2);
  ctx.fillRect(18, 7, 2, 3);
  ctx.fillRect(10, 18, 3, 3);
  ctx.fillRect(22, 16, 3, 2);
  ctx.fillRect(14, 25, 2, 2);
  ctx.fillRect(24, 24, 2, 3);

  // 1px dark border
  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, size - 2, size - 2);

  ctx.restore();
}

/**
 * 27. FOREGROUND DECOR: Floor-level 9x9 Rangoli Mandala (Kolam)
 */
export function drawRangoliKolam(ctx, x, y) {
  ctx.save();
  ctx.translate(Math.floor(x), Math.floor(y));

  // White rice flour dots
  ctx.fillStyle = '#FFF1D0';
  ctx.fillRect(8, 0, 2, 2);
  ctx.fillRect(0, 8, 2, 2);
  ctx.fillRect(16, 8, 2, 2);
  ctx.fillRect(8, 16, 2, 2);

  // Diamond petals
  ctx.fillRect(6, 4, 6, 2);
  ctx.fillRect(4, 6, 2, 6);
  ctx.fillRect(12, 6, 2, 6);
  ctx.fillRect(6, 12, 6, 2);

  // Central red kumkum dot
  ctx.fillStyle = '#D62828';
  ctx.fillRect(8, 8, 2, 2);

  // Marigold yellow corner specks
  ctx.fillStyle = '#FFB300';
  ctx.fillRect(4, 4, 2, 2);
  ctx.fillRect(12, 4, 2, 2);
  ctx.fillRect(4, 12, 2, 2);
  ctx.fillRect(12, 12, 2, 2);

  ctx.restore();
}

/**
 * 28. FOREGROUND DECOR: Hanging Marigold Toran Garland
 */
export function drawToranGarland(ctx, x, y, width = 64) {
  ctx.save();
  ctx.translate(Math.floor(x), Math.floor(y));

  const scallops = Math.max(2, Math.floor(width / 16));
  const scallopW = width / scallops;

  for (let i = 0; i < scallops; i++) {
    const sx = i * scallopW;

    // Green string curve
    ctx.strokeStyle = '#138808';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(sx, 0);
    ctx.quadraticCurveTo(sx + scallopW / 2, 7, sx + scallopW, 0);
    ctx.stroke();

    // Marigold flower balls
    ctx.fillStyle = i % 2 === 0 ? '#FFB300' : '#FF7A00';
    ctx.beginPath();
    ctx.arc(sx + scallopW / 2, 7, 3.5, 0, Math.PI * 2);
    ctx.fill();

    // Tiny green mango leaf hanging from dip
    ctx.fillStyle = '#138808';
    ctx.fillRect(sx + scallopW / 2 - 1, 10, 2, 4);
  }

  ctx.restore();
}

/**
 * 29. FOREGROUND DECOR: Clay Diya with 2-Frame Flickering Flame
 */
export function drawClayDiya(ctx, x, y, frame = 0, isSunset = false) {
  ctx.save();
  ctx.translate(Math.floor(x), Math.floor(y));

  // Subtle warm glow halo in sunset mode
  if (isSunset) {
    const glowRadius = 14 + (Math.floor(frame / 6) % 2) * 2;
    ctx.fillStyle = 'rgba(255, 179, 0, 0.22)';
    ctx.beginPath();
    ctx.arc(8, -4, glowRadius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Terracotta pinched diya saucer
  ctx.fillStyle = '#C65D2E';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(16, 0);
  ctx.lineTo(12, 6);
  ctx.lineTo(4, 6);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#1A0F0A';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // 2-frame flickering flame
  const flick = Math.floor(frame / 8) % 2 === 0;

  // Outer orange flame
  ctx.fillStyle = '#FF7A00';
  ctx.beginPath();
  ctx.moveTo(5, 0);
  ctx.lineTo(11, 0);
  ctx.lineTo(flick ? 7 : 9, -8);
  ctx.closePath();
  ctx.fill();

  // Core golden flame
  ctx.fillStyle = '#FFB300';
  ctx.beginPath();
  ctx.moveTo(6, 0);
  ctx.lineTo(10, 0);
  ctx.lineTo(flick ? 8 : 8, -5);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

/**
 * 30. FOREGROUND DECOR: Sleeping Indian Street Dog (wakes & wags tail when approached)
 */
export function drawIndieDog(ctx, x, y, isAwake = false, frame = 0) {
  ctx.save();
  ctx.translate(Math.floor(x), Math.floor(y));

  const coatColor = '#E6B87A';
  const patchColor = '#8C5A2B';

  if (!isAwake) {
    // Sleeping curled up
    ctx.fillStyle = coatColor;
    ctx.beginPath();
    ctx.arc(14, -8, 10, 0, Math.PI * 2);
    ctx.fill();

    // Head resting on paws
    ctx.beginPath();
    ctx.arc(6, -6, 7, 0, Math.PI * 2);
    ctx.fill();

    // Dark brown ear flop
    ctx.fillStyle = patchColor;
    ctx.fillRect(4, -10, 4, 6);

    // Black nose & closed eye slit
    ctx.fillStyle = '#1A0F0A';
    ctx.fillRect(1, -6, 2, 2);
    ctx.fillRect(5, -7, 3, 1);

    // Curled tail
    ctx.strokeStyle = coatColor;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(22, -8, 5, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();

    ctx.strokeStyle = '#1A0F0A';
    ctx.lineWidth = 1;
    ctx.stroke();
  } else {
    // Awake: head up, alert ears, 2-frame wagging tail
    ctx.fillStyle = coatColor;
    ctx.fillRect(10, -14, 16, 12);

    // Head raised
    ctx.beginPath();
    ctx.arc(8, -16, 7, 0, Math.PI * 2);
    ctx.fill();

    // Perked ear
    ctx.fillStyle = patchColor;
    ctx.fillRect(7, -23, 3, 6);

    // Alert open eye & nose
    ctx.fillStyle = '#1A0F0A';
    ctx.fillRect(3, -16, 2, 2);
    ctx.fillRect(7, -18, 2, 2);
    ctx.fillStyle = '#FFF1D0';
    ctx.fillRect(7, -19, 1, 1);

    // Front paws
    ctx.fillStyle = coatColor;
    ctx.fillRect(6, -4, 4, 4);
    ctx.fillRect(18, -4, 4, 4);

    // Wagging tail (2 frames)
    const wag = Math.floor(frame / 10) % 2 === 0;
    ctx.strokeStyle = coatColor;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(26, -10);
    ctx.lineTo(wag ? 32 : 30, wag ? -18 : -12);
    ctx.stroke();

    ctx.strokeStyle = '#1A0F0A';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  ctx.restore();
}
