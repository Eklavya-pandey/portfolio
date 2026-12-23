/**
 * 1985 NES Super Mario Platformer Engine
 * Ported directly from Argon with authentic physics, sprites, and Goa elements.
 * Strict adherence: no em or en dashes in this file.
 */

import {
  SPRITES,
  PALETTE,
  FIRE_PALETTE,
  INDIAN_PALETTE,
  drawPixelSprite,
  drawPalmTree,
  drawLotusQBlock,
  drawSandstoneJaliBlock,
  drawRupeeCoin,
  drawIndianGroundTile,
  drawPostBoxPipe,
  drawMatkaPotPipe,
  drawKalashPipe,
  drawIndianFlagpole,
  drawIndianHaveliCastle,
  drawChaiTapri,
  drawAutoRickshaw,
  drawGoanChurch,
  drawHinduTemple,
  drawMughalDome,
  drawWesternGhats,
  drawDhowBoat,
  drawPatangKite,
  drawFlyingBirds,
  drawBougainvilleaBush,
  drawBananaPlant,
  drawMangoTree,
  drawLateriteBlock,
  drawRangoliKolam,
  drawToranGarland,
  drawClayDiya,
  drawIndieDog
} from './pixelSprites';
import { gamingAudio } from '../audio/gamingAudio';

export class PlatformerGame {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.options = options;

    this.onUnlockCase = options.onUnlockCase || (() => {});
    this.onScoreChange = options.onScoreChange || (() => {});
    this.onLevelWin = options.onLevelWin || (() => {});
    this.onGameOver = options.onGameOver || (() => {});

    this.isSunset = options.isSunset || false;
    this.isPaused = false;
    this.isDestroyed = false;

    // Viewport & Scale
    this.TILE = 32;
    this.LEVEL_WIDTH_TILES = 165;
    this.GROUND_ROW = 12; // 12 * 32 = 384px

    // Authentic NES Super Mario Bros Physics Parameters (60Hz Normalized)
    this.PHYS = {
      WALK_ACCEL: 0.16,
      RUN_ACCEL: 0.26,
      RELEASE_DECEL: 0.18,
      SKID_DECEL: 0.44,
      MAX_WALK: 3.3,
      MAX_RUN: 5.5,
      JUMP_VEL_BASE: -10.0,
      JUMP_VEL_SPEED_BONUS: -1.65,
      HOLD_GRAVITY: 0.27,      // Lighter gravity while holding Jump button
      FALL_GRAVITY: 0.78,      // Snappy downward pull when released or falling
      MAX_FALL: 10.5,
      COYOTE_FRAMES: 7,        // Jump slightly after walking off a ledge
      JUMP_BUFFER_FRAMES: 8    // Press jump slightly before landing and still jump
    };

    // Input State
    this.keys = {
      left: false,
      right: false,
      jump: false,
      sprint: false
    };

    // Game State Variables
    this.score = options.initialScore || 0;
    this.coins = options.initialCoins || 6;
    this.lives = 3;
    this.timeLeft = 400;
    this.cameraX = 0;
    this.frameCount = 0;
    this.state = 'PLAYING'; // 'PLAYING', 'FLAGPOLE', 'WIN', 'GAMEOVER'

    // World Entities
    this.blocks = [];
    this.spatialGrid = {};
    this.pipes = [];
    this.enemies = [];
    this.powerups = [];
    this.fireballs = [];
    this.worldCoins = [];
    this.particles = [];
    this.floatingTexts = [];
    this.clouds = [];
    this.hills = [];
    this.bushes = [];
    this.palmTrees = [];
    this.flagpole = null;
    this.castle = null;

    // Player Object
    this.player = {
      x: 178,
      y: (this.GROUND_ROW * this.TILE) - 30,
      vx: 0,
      vy: 0,
      width: 24,
      height: 30,
      powerState: 0, // 0 = Small, 1 = Super (Big), 2 = Fire Mario
      grounded: true,
      facing: 1, // 1 = right, -1 = left
      isSkidding: false,
      coyoteTimer: 0,
      jumpBufferTimer: 0,
      stompCombo: 0,
      invulnerableTimer: 0,
      fireCooldown: 0,
      animFrame: 0,
      animTimer: 0
    };

    this.bindEvents();
    this.buildLevel();
    this.resize();
  }

  setSunset(val) {
    this.isSunset = val;
  }

  setPaused(val) {
    this.isPaused = val;
  }

  bindEvents() {
    this.handleKeyDown = (e) => {
      if (this.isPaused || this.state !== 'PLAYING') return;

      const code = e.code;
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(code)) {
        e.preventDefault();
      }

      if (code === 'ArrowLeft' || code === 'KeyA') this.keys.left = true;
      if (code === 'ArrowRight' || code === 'KeyD') this.keys.right = true;
      if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW' || code === 'KeyZ') {
        this.triggerJumpInput();
      }
      if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyX') {
        this.triggerSprintInput();
      }
    };

    this.handleKeyUp = (e) => {
      const code = e.code;
      if (code === 'ArrowLeft' || code === 'KeyA') this.keys.left = false;
      if (code === 'ArrowRight' || code === 'KeyD') this.keys.right = false;
      if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW' || code === 'KeyZ') {
        this.keys.jump = false;
      }
      if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyX') {
        this.keys.sprint = false;
      }
    };

    this.handleResize = () => {
      this.resize();
    };

    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('resize', this.handleResize);
  }

  triggerJumpInput() {
    if (!this.keys.jump) {
      this.player.jumpBufferTimer = this.PHYS.JUMP_BUFFER_FRAMES;
    }
    this.keys.jump = true;
  }

  triggerSprintInput() {
    if (!this.keys.sprint) {
      this.tryShootFireball();
    }
    this.keys.sprint = true;
  }

  setVirtualKey(key, isPressed) {
    if (this.isPaused || this.state !== 'PLAYING') return;
    if (key === 'left') this.keys.left = isPressed;
    if (key === 'right') this.keys.right = isPressed;
    if (key === 'jump') {
      if (isPressed) this.triggerJumpInput();
      else this.keys.jump = false;
    }
    if (key === 'sprint') {
      if (isPressed) this.triggerSprintInput();
      else this.keys.sprint = false;
    }
  }

  resize() {
    if (!this.canvas) return;
    const parent = this.canvas.parentElement;
    if (!parent) return;

    const w = parent.clientWidth || 800;
    const h = parent.clientHeight || 450;

    this.canvas.width = w;
    this.canvas.height = h;

    // Uniform 16:9 NES virtual coordinate scaling
    this.scale = h / 448;
    this.viewWidth = w / this.scale;
    this.viewHeight = 448;
  }

  buildLevel() {
    this.blocks = [];
    this.spatialGrid = {};
    this.pipes = [];
    this.enemies = [];
    this.powerups = [];
    this.fireballs = [];
    this.worldCoins = [];
    this.particles = [];
    this.floatingTexts = [];
    this.clouds = [];
    this.kites = [];
    this.skylineBuildings = [];
    this.bushes = [];
    this.palmTrees = [];
    this.midgroundProps = [];
    this.foregroundRangolis = [];
    this.diyas = [];

    const TILE = this.TILE;
    const GROUND_ROW = this.GROUND_ROW;
    const baseY = GROUND_ROW * TILE;

    // 1. Wispy Monsoon Clouds
    for (let i = 0; i < 34; i++) {
      this.clouds.push({
        x: i * 210 + (i % 3) * 40 + 380,
        y: 32 + (i % 3) * 26,
        w: 80 + (i % 2) * 32,
        h: 22 + (i % 2) * 6
      });
    }

    // 2. Drifting Patang Kites
    const kiteColors = ['#FF7A00', '#D62828', '#00897B', '#E0218A'];
    for (let i = 0; i < 22; i++) {
      this.kites.push({
        x: i * 280 + 100,
        y: 40 + (i % 4) * 22,
        color: kiteColors[i % kiteColors.length]
      });
    }

    // 3. Far Skyline Sequence: Church, Temple, Mughal Dome, Western Ghats
    const skylineTypes = ['CHURCH', 'TEMPLE', 'DOME', 'GHATS'];
    for (let i = 0; i < 24; i++) {
      const type = skylineTypes[i % skylineTypes.length];
      this.skylineBuildings.push({
        type,
        x: i * 290 + 40,
        w: type === 'GHATS' ? 240 : 80,
        h: type === 'GHATS' ? 95 : 120
      });
    }

    // 4. Midground Bushes (Bougainvillea & Marigolds on Low Wall)
    for (let i = 0; i < 24; i++) {
      this.bushes.push({
        x: i * 240 + 130,
        w: 70 + (i % 3) * 30
      });
    }

    // 5. Coconut Palm Trees
    this.palmTrees = [
      { x: 120, y: baseY, h: 145 },
      { x: 580, y: baseY, h: 155 },
      { x: 1120, y: baseY, h: 140 },
      { x: 1720, y: baseY, h: 160 },
      { x: 2320, y: baseY, h: 150 },
      { x: 2980, y: baseY, h: 155 },
      { x: 3650, y: baseY, h: 145 },
      { x: 4300, y: baseY, h: 160 }
    ];

    // 6. Midground Roadside Props: Chai Tapri, Auto Rickshaw, Banyan, Shack, Cows, Banana Plants, Mango Trees
    this.midgroundProps = [
      { type: 'CHAI_TAPRI', x: 460, y: baseY },
      { type: 'BANANA', x: 720, y: baseY },
      { type: 'RICKSHAW', x: 860, y: baseY },
      { type: 'MANGO', x: 1140, y: baseY },
      { type: 'BANYAN', x: 1460, y: baseY },
      { type: 'BANANA', x: 1940, y: baseY },
      { type: 'SHACK', x: 2120, y: baseY },
      { type: 'MANGO', x: 2480, y: baseY },
      { type: 'COWS', x: 2780, y: baseY },
      { type: 'BANANA', x: 3280, y: baseY },
      { type: 'RICKSHAW', x: 3540, y: baseY },
      { type: 'MANGO', x: 3880, y: baseY }
    ];

    // 7. Non-Colliding Foreground Rangoli Mandalas on Ground
    [220, 620, 1020, 1420, 1860, 2280, 2860, 3420, 4120].forEach(rx => {
      this.foregroundRangolis.push({ x: rx, y: baseY });
    });

    // 8. Sleeping Indian Indie Dog (curled up near first pipe)
    this.indieDog = {
      x: 26 * TILE + 8,
      y: baseY
    };

    // 9. Clay Diyas on Ledges & Pipe Bases
    this.diyas = [
      { x: 20 * TILE + 4, y: 8 * TILE - 6 },
      { x: 28 * TILE - 18, y: baseY - 6 },
      { x: 36 * TILE - 18, y: baseY - 6 },
      { x: 45 * TILE - 18, y: baseY - 6 },
      { x: 67 * TILE + 8, y: 4 * TILE - 6 },
      { x: 86 * TILE + 8, y: 4 * TILE - 6 },
      { x: 101 * TILE + 8, y: 4 * TILE - 6 },
      { x: 152 * TILE + 26, y: baseY - 6 }
    ];

    const addBlock = (gx, gy, type, content = 'EMPTY', coinsLeft = 1, caseStudyIndex = null) => {
      const isBeach = (gx >= 48 && gx <= 62) || (gx >= 108 && gx <= 118);
      const b = {
        gx,
        gy,
        x: gx * TILE,
        y: gy * TILE,
        w: TILE,
        h: TILE,
        type, // 'GROUND', 'BRICK', 'QUESTION', 'EMPTY_BLOCK', 'HARD'
        content, // 'COIN', 'POWERUP', 'MULTI_COIN', 'EMPTY'
        coinsLeft,
        caseStudyIndex,
        isBeach,
        bounceY: 0,
        bounceVel: 0
      };
      this.blocks.push(b);
      this.spatialGrid[`${gx},${gy}`] = b;
    };

    // 2. Build Ground with World 1-1 Pits
    const pits = [
      { start: 58, end: 59 },
      { start: 78, end: 80 },
      { start: 128, end: 129 }
    ];

    for (let gx = 0; gx < this.LEVEL_WIDTH_TILES; gx++) {
      const inPit = pits.some(p => gx >= p.start && gx <= p.end);
      if (!inPit) {
        addBlock(gx, GROUND_ROW, 'GROUND');
        addBlock(gx, GROUND_ROW + 1, 'GROUND');
      }
    }

    // 3. Question Blocks Unlocking Naveen's 6 Fintech Case Studies
    addBlock(16, 8, 'QUESTION', 'COIN', 1, 0); // Case Study #1: UPI 2.0
    addBlock(20, 8, 'BRICK');
    addBlock(21, 8, 'QUESTION', 'POWERUP', 1, 1); // Case Study #2 + Super Mushroom
    addBlock(22, 8, 'BRICK');
    addBlock(23, 8, 'QUESTION', 'COIN', 1, 2); // Case Study #3: Cross-Border Treasury
    addBlock(24, 8, 'BRICK');
    addBlock(22, 4, 'QUESTION', 'COIN');

    // Classic Trio of Warp Pipes
    this.pipes.push({ x: 28 * TILE, y: (GROUND_ROW - 2) * TILE, w: TILE * 2, h: TILE * 2, label: 'ABOUT' });
    this.pipes.push({ x: 36 * TILE, y: (GROUND_ROW - 3) * TILE, w: TILE * 2, h: TILE * 3, label: 'RESUME' });
    this.pipes.push({ x: 45 * TILE, y: (GROUND_ROW - 4) * TILE, w: TILE * 2, h: TILE * 4, label: 'CONTACT' });
    this.pipes.push({ x: 53 * TILE, y: (GROUND_ROW - 4) * TILE, w: TILE * 2, h: TILE * 4 });

    // Floating Coin Arc between pipes
    [39, 40, 41].forEach(gx => {
      this.worldCoins.push({ x: gx * TILE + 8, y: 6 * TILE + 6, w: 16, h: 22, collected: false });
    });

    // Mid-Level Powerup & High Walkways
    addBlock(64, 8, 'BRICK');
    addBlock(65, 8, 'QUESTION', 'POWERUP', 1, 3); // Case Study #4: PaisaUI Design System
    addBlock(66, 8, 'BRICK');

    for (let gx = 67; gx <= 74; gx++) {
      addBlock(gx, 4, 'BRICK');
      if (gx % 2 === 1) {
        this.worldCoins.push({ x: gx * TILE + 8, y: 2.5 * TILE, w: 16, h: 22, collected: false });
      }
    }

    addBlock(83, 4, 'BRICK');
    addBlock(84, 4, 'BRICK');
    addBlock(85, 4, 'BRICK');
    addBlock(86, 4, 'QUESTION', 'COIN', 1, 4); // Case Study #5: Instant BNPL
    addBlock(86, 8, 'BRICK', 'MULTI_COIN', 8); // Multi-coin brick

    addBlock(92, 8, 'BRICK');
    addBlock(93, 8, 'BRICK');

    // Question Triangle Formation
    addBlock(98, 8, 'QUESTION', 'COIN');
    addBlock(101, 8, 'QUESTION', 'POWERUP', 1, 5); // Case Study #6: AI CFO Copilot
    addBlock(101, 4, 'QUESTION', 'COIN');
    addBlock(104, 8, 'QUESTION', 'COIN');

    // Elevated Bricks
    addBlock(110, 8, 'BRICK');
    for (let gx = 113; gx <= 115; gx++) addBlock(gx, 4, 'BRICK');

    // Staircase Set 1
    for (let step = 0; step < 4; step++) {
      for (let h = 0; h <= step; h++) {
        addBlock(118 + step, GROUND_ROW - 1 - h, 'HARD');
      }
    }
    for (let step = 0; step < 4; step++) {
      for (let h = 0; h < 4 - step; h++) {
        addBlock(124 + step, GROUND_ROW - 1 - h, 'HARD');
      }
    }

    // Final Grand Staircase up to the Flagpole
    for (let step = 0; step < 8; step++) {
      for (let h = 0; h <= step; h++) {
        addBlock(136 + step, GROUND_ROW - 1 - h, 'HARD');
      }
    }
    for (let h = 0; h < 8; h++) {
      addBlock(144, GROUND_ROW - 1 - h, 'HARD');
    }

    // 4. Spawn Enemies (Goombas & Koopas)
    const spawnEnemy = (gx, gy, type = 'GOOMBA') => {
      this.enemies.push({
        x: gx * TILE,
        y: gy * TILE,
        vx: -1.15,
        vy: 0,
        w: 28,
        h: 28,
        type, // 'GOOMBA', 'KOOPA'
        state: 'WALK', // 'WALK', 'SHELL_IDLE', 'SHELL_SLIDE'
        alive: true,
        flipped: false,
        squishedTimer: 0,
        animFrame: 0
      });
    };

    spawnEnemy(21, GROUND_ROW - 1, 'GOOMBA');
    spawnEnemy(32, GROUND_ROW - 1, 'GOOMBA');
    spawnEnemy(41, GROUND_ROW - 1, 'GOOMBA');
    spawnEnemy(42.5, GROUND_ROW - 1, 'GOOMBA');
    spawnEnemy(69, 3, 'GOOMBA');
    spawnEnemy(71, 3, 'GOOMBA');
    spawnEnemy(73, GROUND_ROW - 1, 'KOOPA');
    spawnEnemy(89, GROUND_ROW - 1, 'GOOMBA');
    spawnEnemy(90.5, GROUND_ROW - 1, 'GOOMBA');
    spawnEnemy(99, GROUND_ROW - 1, 'KOOPA');
    spawnEnemy(106, GROUND_ROW - 1, 'GOOMBA');
    spawnEnemy(107.5, GROUND_ROW - 1, 'GOOMBA');
    spawnEnemy(132, GROUND_ROW - 1, 'GOOMBA');
    spawnEnemy(133.5, GROUND_ROW - 1, 'KOOPA');

    // 5. Flagpole & Castle
    this.flagpole = {
      x: 152 * TILE + 12,
      y: (GROUND_ROW - 9) * TILE,
      w: 8,
      h: 9 * TILE,
      flagY: (GROUND_ROW - 9) * TILE + 14,
      reached: false
    };

    this.castle = {
      x: 156 * TILE,
      y: (GROUND_ROW - 5) * TILE,
      w: 5 * TILE,
      h: 5 * TILE
    };
  }

  rectIntersect(ax, ay, aw, ah, bx, by, bw, bh) {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  }

  spawnFloatingText(text, x, y, color = '#ffffff') {
    this.floatingTexts.push({
      text,
      x,
      y,
      vy: -1.3,
      life: 45,
      color
    });
  }

  spawnBrickParticles(x, y) {
    const speeds = [
      { vx: -3.4, vy: -7.5 },
      { vx: 3.4, vy: -7.5 },
      { vx: -2.4, vy: -4.5 },
      { vx: 2.4, vy: -4.5 }
    ];
    speeds.forEach((s, idx) => {
      this.particles.push({
        x: x + 12,
        y: y + 12,
        vx: s.vx,
        vy: s.vy,
        size: 8,
        color: idx % 2 === 0 ? '#E6B87A' : '#C65D2E',
        life: 45
      });
    });
  }

  getNearbySolids(x, y, w, h) {
    const TILE = this.TILE;
    const minGx = Math.floor((x - 16) / TILE);
    const maxGx = Math.ceil((x + w + 16) / TILE);
    const minGy = Math.floor((y - 16) / TILE);
    const maxGy = Math.ceil((y + h + 16) / TILE);

    const solids = [];
    for (let gx = minGx; gx <= maxGx; gx++) {
      for (let gy = minGy; gy <= maxGy; gy++) {
        const b = this.spatialGrid[`${gx},${gy}`];
        if (b) solids.push(b);
      }
    }
    for (let i = 0; i < this.pipes.length; i++) {
      const p = this.pipes[i];
      if (p.x + p.w >= x - 32 && p.x <= x + w + 32) {
        solids.push(p);
      }
    }
    return solids;
  }

  triggerBlockHit(block) {
    if (!block || block.type === 'GROUND' || block.type === 'HARD' || block.type === 'EMPTY_BLOCK') {
      gamingAudio.playBump();
      return;
    }

    // Check if an enemy is standing right on top of this hit block
    this.enemies.forEach(e => {
      if (e.alive && this.rectIntersect(block.x, block.y - 10, block.w, 12, e.x, e.y, e.w, e.h)) {
        e.alive = false;
        e.flipped = true;
        e.vy = -6;
        e.squishedTimer = 45;
        this.score += 100;
        gamingAudio.playKick();
        this.spawnFloatingText('Bug killed (+100)', e.x, e.y, '#ffffff');
      }
    });

    if (block.type === 'QUESTION') {
      block.type = 'EMPTY_BLOCK';
      block.bounceVel = -5;

      if (block.caseStudyIndex !== null && block.caseStudyIndex !== undefined) {
        this.onUnlockCase(block.caseStudyIndex);
        this.spawnFloatingText(`CASE UNLOCKED!`, block.x - 24, block.y - 24, '#80d010');
      }

      if (block.content === 'COIN') {
        gamingAudio.playCoin();
        this.coins++;
        this.score += 200;
        this.spawnFloatingText('+200', block.x + 4, block.y - 12, '#fde047');
        this.spawnBrickParticles(block.x, block.y - 16, '#facc15');
      } else if (block.content === 'POWERUP') {
        gamingAudio.playPowerupSpawn();
        const pType = this.player.powerState === 0 ? 'MUSHROOM' : 'FLOWER';
        this.powerups.push({
          x: block.x + 2,
          y: block.y - 28,
          vx: pType === 'MUSHROOM' ? 1.55 : 0,
          vy: -2,
          w: 28,
          h: 28,
          type: pType
        });
      }
    } else if (block.type === 'BRICK') {
      if (block.content === 'MULTI_COIN' && block.coinsLeft > 0) {
        block.bounceVel = -5;
        block.coinsLeft--;
        gamingAudio.playCoin();
        this.coins++;
        this.score += 200;
        this.spawnFloatingText('+200', block.x + 4, block.y - 12, '#fde047');
        this.spawnBrickParticles(block.x, block.y - 16, '#facc15');
        if (block.coinsLeft <= 0) {
          block.type = 'EMPTY_BLOCK';
        }
      } else if (this.player.powerState > 0) {
        gamingAudio.playBreakBlock();
        this.score += 50;
        this.spawnBrickParticles(block.x, block.y, '#c84c0c');
        delete this.spatialGrid[`${block.gx},${block.gy}`];
        const idx = this.blocks.indexOf(block);
        if (idx !== -1) this.blocks.splice(idx, 1);
      } else {
        block.bounceVel = -5;
        gamingAudio.playBump();
      }
    }

    this.onScoreChange(this.score, this.coins);
  }

  tryShootFireball() {
    if (this.player.powerState !== 2 || this.player.fireCooldown > 0 || this.fireballs.length >= 2) return;
    this.player.fireCooldown = 18;
    gamingAudio.playFireball();
    this.fireballs.push({
      x: this.player.facing === 1 ? this.player.x + this.player.width : this.player.x - 10,
      y: this.player.y + 16,
      vx: this.player.facing * 7.2,
      vy: 2.5,
      r: 5,
      life: 180
    });
  }

  updatePlayer() {
    if (this.player.fireCooldown > 0) this.player.fireCooldown--;

    const maxSpeed = this.keys.sprint ? this.PHYS.MAX_RUN : this.PHYS.MAX_WALK;
    const accel = this.keys.sprint ? this.PHYS.RUN_ACCEL : this.PHYS.WALK_ACCEL;

    this.player.isSkidding = false;

    if (this.keys.left && !this.keys.right) {
      if (this.player.vx > 0.5 && this.player.grounded) {
        this.player.vx -= this.PHYS.SKID_DECEL;
        this.player.isSkidding = true;
      } else {
        this.player.vx -= this.player.grounded ? accel : accel * 0.78;
        this.player.facing = -1;
      }
    } else if (this.keys.right && !this.keys.left) {
      if (this.player.vx < -0.5 && this.player.grounded) {
        this.player.vx += this.PHYS.SKID_DECEL;
        this.player.isSkidding = true;
      } else {
        this.player.vx += this.player.grounded ? accel : accel * 0.78;
        this.player.facing = 1;
      }
    } else {
      if (this.player.grounded) {
        if (Math.abs(this.player.vx) <= this.PHYS.RELEASE_DECEL) {
          this.player.vx = 0;
        } else {
          this.player.vx -= Math.sign(this.player.vx) * this.PHYS.RELEASE_DECEL;
        }
      } else {
        this.player.vx *= 0.985;
      }
    }

    if (Math.abs(this.player.vx) > maxSpeed) {
      this.player.vx = Math.sign(this.player.vx) * Math.max(maxSpeed, Math.abs(this.player.vx) - 0.15);
    }

    // Coyote & Buffer
    if (this.player.grounded) {
      this.player.coyoteTimer = this.PHYS.COYOTE_FRAMES;
      this.player.stompCombo = 0;
    } else if (this.player.coyoteTimer > 0) {
      this.player.coyoteTimer--;
    }

    if (this.player.jumpBufferTimer > 0) {
      this.player.jumpBufferTimer--;
    }

    if (this.player.jumpBufferTimer > 0 && this.player.coyoteTimer > 0) {
      const speedRatio = Math.min(1, Math.abs(this.player.vx) / this.PHYS.MAX_RUN);
      this.player.vy = this.PHYS.JUMP_VEL_BASE + speedRatio * this.PHYS.JUMP_VEL_SPEED_BONUS;
      this.player.grounded = false;
      this.player.coyoteTimer = 0;
      this.player.jumpBufferTimer = 0;
      gamingAudio.playJump(this.player.powerState > 0);
    }

    // Dual Gravity
    if (this.player.vy < 0 && this.keys.jump) {
      this.player.vy += this.PHYS.HOLD_GRAVITY;
    } else {
      this.player.vy += this.PHYS.FALL_GRAVITY;
    }
    if (this.player.vy > this.PHYS.MAX_FALL) this.player.vy = this.PHYS.MAX_FALL;

    // Move X
    this.player.x += this.player.vx;
    if (this.player.x < this.cameraX) {
      this.player.x = this.cameraX;
      if (this.player.vx < 0) this.player.vx = 0;
    }

    const hSolids = this.getNearbySolids(this.player.x, this.player.y, this.player.width, this.player.height);
    for (let i = 0; i < hSolids.length; i++) {
      const s = hSolids[i];
      if (this.rectIntersect(this.player.x, this.player.y, this.player.width, this.player.height, s.x, s.y, s.w, s.h)) {
        if (this.player.vx > 0) {
          this.player.x = s.x - this.player.width;
          this.player.vx = 0;
        } else if (this.player.vx < 0) {
          this.player.x = s.x + s.w;
          this.player.vx = 0;
        }
      }
    }

    // Move Y
    this.player.y += this.player.vy;
    this.player.grounded = false;

    const vSolids = this.getNearbySolids(this.player.x, this.player.y, this.player.width, this.player.height);
    const ceilingHits = [];

    for (let i = 0; i < vSolids.length; i++) {
      const s = vSolids[i];
      if (this.rectIntersect(this.player.x, this.player.y, this.player.width, this.player.height, s.x, s.y, s.w, s.h)) {
        if (this.player.vy >= 0) {
          this.player.y = s.y - this.player.height;
          this.player.vy = 0;
          this.player.grounded = true;
        } else if (this.player.vy < 0) {
          ceilingHits.push(s);
        }
      }
    }

    // Ceiling Bonk & Corner Correction
    if (ceilingHits.length > 0) {
      const playerCenterX = this.player.x + this.player.width / 2;
      ceilingHits.sort((a, b) => {
        const distA = Math.abs((a.x + a.w / 2) - playerCenterX);
        const distB = Math.abs((b.x + b.w / 2) - playerCenterX);
        return distA - distB;
      });

      const hitBlock = ceilingHits[0];
      const overlapLeft = (this.player.x + this.player.width) - hitBlock.x;
      const overlapRight = (hitBlock.x + hitBlock.w) - this.player.x;

      const canNudgeLeft = !this.spatialGrid[`${hitBlock.gx - 1},${hitBlock.gy}`];
      const canNudgeRight = !this.spatialGrid[`${hitBlock.gx + 1},${hitBlock.gy}`];

      if (overlapLeft > 0 && overlapLeft <= 7 && this.player.vx <= 0 && canNudgeLeft) {
        this.player.x = hitBlock.x - this.player.width;
      } else if (overlapRight > 0 && overlapRight <= 7 && this.player.vx >= 0 && canNudgeRight) {
        this.player.x = hitBlock.x + hitBlock.w;
      } else {
        this.player.y = hitBlock.y + hitBlock.h;
        this.player.vy = 0;
        if (hitBlock.type) {
          this.triggerBlockHit(hitBlock);
        } else {
          gamingAudio.playBump();
        }
      }
    }

    // Animation frames
    if (Math.abs(this.player.vx) > 0.15) {
      this.player.animTimer += Math.abs(this.player.vx) * 0.25;
      if (this.player.animTimer >= 2.2) {
        this.player.animFrame = (this.player.animFrame + 1) % 3;
        this.player.animTimer = 0;
      }
    } else {
      this.player.animFrame = 0;
      this.player.animTimer = 0;
    }

    if (this.player.invulnerableTimer > 0) {
      this.player.invulnerableTimer--;
    }

    // Camera follow
    const targetCam = this.player.x - this.viewWidth * 0.35;
    if (targetCam > this.cameraX) {
      this.cameraX = Math.min(targetCam, this.LEVEL_WIDTH_TILES * this.TILE - this.viewWidth);
    }

    // Pit fall
    if (this.player.y > this.viewHeight + 48) {
      this.handlePlayerDeath();
    }

    // Flagpole
    if (this.flagpole && !this.flagpole.reached && this.rectIntersect(this.player.x, this.player.y, this.player.width, this.player.height, this.flagpole.x - 6, this.flagpole.y, 20, this.flagpole.h)) {
      this.flagpole.reached = true;
      this.state = 'FLAGPOLE';
      this.player.vx = 0;
      this.player.vy = 2.5;
      this.score += 1000 + Math.floor(this.timeLeft) * 10;
      gamingAudio.playWinLevel();
      this.spawnFloatingText('GOA 1-1 CLEARED!', this.player.x - 20, this.player.y - 20, '#4ade80');
      this.onScoreChange(this.score, this.coins);
    }
  }

  handlePlayerDamage() {
    if (this.player.invulnerableTimer > 0) return;

    if (this.player.powerState > 0) {
      gamingAudio.playPowerDown();
      this.player.powerState = 0;
      this.player.height = 30;
      this.player.invulnerableTimer = 100;
      this.spawnFloatingText('POWER DOWN!', this.player.x, this.player.y - 10, '#f87171');
    } else {
      this.handlePlayerDeath();
    }
  }

  handlePlayerDeath() {
    gamingAudio.playLoseLife();
    this.lives--;
    if (this.lives <= 0) {
      this.state = 'GAMEOVER';
      this.onGameOver();
    } else {
      this.player.powerState = 0;
      this.player.height = 30;
      this.player.invulnerableTimer = 100;
      this.cameraX = 0;
      this.player.x = 178;
      this.player.y = (this.GROUND_ROW * this.TILE) - 30;
      this.player.vx = 0;
      this.player.vy = 0;
      this.spawnFloatingText('RESPAWN IN GOA 1-1', this.player.x - 10, this.player.y - 20, '#facc15');
    }
  }

  updateWorldEntities() {
    // 1. Block Bounce
    this.blocks.forEach(b => {
      if (b.bounceVel !== 0 || b.bounceY !== 0) {
        b.bounceY += b.bounceVel;
        b.bounceVel += 0.9;
        if (b.bounceY >= 0) {
          b.bounceY = 0;
          b.bounceVel = 0;
        }
      }
    });

    // 2. World Coins
    this.worldCoins.forEach(c => {
      if (!c.collected && this.rectIntersect(this.player.x, this.player.y, this.player.width, this.player.height, c.x, c.y, c.w, c.h)) {
        c.collected = true;
        this.coins++;
        this.score += 200;
        gamingAudio.playCoin();
        this.spawnFloatingText('+200', c.x, c.y, '#fde047');
        this.onScoreChange(this.score, this.coins);
      }
    });

    // 3. Fireballs
    for (let i = this.fireballs.length - 1; i >= 0; i--) {
      const fb = this.fireballs[i];
      fb.x += fb.vx;
      fb.y += fb.vy;
      fb.vy += 0.45;
      fb.life--;

      const solids = this.getNearbySolids(fb.x - fb.r, fb.y - fb.r, fb.r * 2, fb.r * 2);
      let hitWall = false;

      for (let j = 0; j < solids.length; j++) {
        const s = solids[j];
        if (this.rectIntersect(fb.x - fb.r, fb.y - fb.r, fb.r * 2, fb.r * 2, s.x, s.y, s.w, s.h)) {
          if (fb.y - fb.vy <= s.y + 4) {
            fb.y = s.y - fb.r;
            fb.vy = -4.8;
          } else {
            hitWall = true;
          }
        }
      }

      this.enemies.forEach(e => {
        if (e.alive && this.rectIntersect(fb.x - fb.r, fb.y - fb.r, fb.r * 2, fb.r * 2, e.x, e.y, e.w, e.h)) {
          e.alive = false;
          e.flipped = true;
          e.vy = -5.5;
          e.squishedTimer = 40;
          hitWall = true;
          this.score += 200;
          gamingAudio.playKick();
          this.spawnFloatingText('Bug killed (+200)', e.x, e.y, '#fde047');
          this.onScoreChange(this.score, this.coins);
        }
      });

      if (hitWall || fb.life <= 0 || fb.x > this.cameraX + this.viewWidth + 40 || fb.y > this.viewHeight + 20) {
        this.fireballs.splice(i, 1);
      }
    }

    // 4. Powerups
    for (let i = this.powerups.length - 1; i >= 0; i--) {
      const p = this.powerups[i];
      p.vy += 0.45;
      p.x += p.vx;

      const hSolids = this.getNearbySolids(p.x, p.y, p.w, p.h);
      hSolids.forEach(s => {
        if (this.rectIntersect(p.x, p.y, p.w, p.h, s.x, s.y, s.w, s.h)) {
          if (p.vx > 0) p.x = s.x - p.w;
          else if (p.vx < 0) p.x = s.x + s.w;
          p.vx *= -1;
        }
      });

      p.y += p.vy;
      const vSolids = this.getNearbySolids(p.x, p.y, p.w, p.h);
      vSolids.forEach(s => {
        if (this.rectIntersect(p.x, p.y, p.w, p.h, s.x, s.y, s.w, s.h)) {
          if (p.vy > 0) {
            p.y = s.y - p.h;
            p.vy = 0;
          }
        }
      });

      if (this.rectIntersect(this.player.x, this.player.y, this.player.width, this.player.height, p.x, p.y, p.w, p.h)) {
        gamingAudio.playPowerupCollect();
        if (p.type === 'FLOWER') {
          this.player.powerState = 2;
          this.player.height = 48;
          this.spawnFloatingText('FIRE MARIO! +1000', p.x - 20, p.y - 10, '#f97316');
        } else {
          if (this.player.powerState === 0) {
            this.player.y -= 18;
            this.player.height = 48;
          }
          this.player.powerState = Math.max(1, this.player.powerState);
          this.spawnFloatingText('SUPER MARIO! +1000', p.x, p.y - 10, '#4ade80');
        }
        this.score += 1000;
        this.powerups.splice(i, 1);
        this.onScoreChange(this.score, this.coins);
      } else if (p.y > this.viewHeight + 50) {
        this.powerups.splice(i, 1);
      }
    }

    // 5. Enemies
    this.enemies.forEach(e => {
      if (!e.alive) {
        if (e.flipped) {
          e.y += e.vy;
          e.vy += 0.45;
        }
        if (e.squishedTimer > 0) e.squishedTimer--;
        return;
      }

      if (e.x > this.cameraX + this.viewWidth + 140) return;

      e.vy += 0.52;
      e.x += e.vx;

      const hSolids = this.getNearbySolids(e.x, e.y, e.w, e.h);
      for (let i = 0; i < hSolids.length; i++) {
        const s = hSolids[i];
        if (this.rectIntersect(e.x, e.y, e.w, e.h, s.x, s.y, s.w, s.h)) {
          if (e.vx > 0) e.x = s.x - e.w;
          else if (e.vx < 0) e.x = s.x + s.w;
          e.vx *= -1;
          if (e.state === 'SHELL_SLIDE') gamingAudio.playBump();
        }
      }

      e.y += e.vy;
      const vSolids = this.getNearbySolids(e.x, e.y, e.w, e.h);
      for (let i = 0; i < vSolids.length; i++) {
        const s = vSolids[i];
        if (this.rectIntersect(e.x, e.y, e.w, e.h, s.x, s.y, s.w, s.h)) {
          if (e.vy > 0) {
            e.y = s.y - e.h;
            e.vy = 0;
          }
        }
      }

      if (e.state === 'SHELL_SLIDE') {
        this.enemies.forEach(other => {
          if (other !== e && other.alive && this.rectIntersect(e.x, e.y, e.w, e.h, other.x, other.y, other.w, other.h)) {
            other.alive = false;
            other.flipped = true;
            other.vy = -5.5;
            other.squishedTimer = 45;
            this.score += 500;
            gamingAudio.playKick();
            this.spawnFloatingText('Bug killed (+500)', other.x, other.y, '#fde047');
            this.onScoreChange(this.score, this.coins);
          }
        });
      }

      if (this.frameCount % 12 === 0) {
        e.animFrame = (e.animFrame + 1) % 2;
      }

      if (this.rectIntersect(this.player.x, this.player.y, this.player.width, this.player.height, e.x, e.y, e.w, e.h)) {
        const playerBottom = this.player.y + this.player.height;
        const isStomp = this.player.vy > 0 && (playerBottom - this.player.vy <= e.y + 18);

        if (e.type === 'KOOPA' && e.state === 'SHELL_IDLE') {
          const kickRight = (this.player.x + this.player.width / 2) < (e.x + e.w / 2);
          e.state = 'SHELL_SLIDE';
          e.vx = kickRight ? 7.2 : -7.2;
          e.x += kickRight ? 6 : -6;
          gamingAudio.playKick();
          this.score += 400;
          this.spawnFloatingText('Bug killed (+400)', e.x, e.y - 8, '#fde047');
          this.onScoreChange(this.score, this.coins);
        } else if (isStomp) {
          this.player.stompCombo++;
          const pts = 200 * this.player.stompCombo;
          this.score += pts;
          this.player.vy = this.keys.jump ? -10.2 : -7.2;

          if (e.type === 'KOOPA' && e.state === 'WALK') {
            e.state = 'SHELL_IDLE';
            e.vx = 0;
            gamingAudio.playStomp();
          } else if (e.type === 'KOOPA' && e.state === 'SHELL_SLIDE') {
            e.state = 'SHELL_IDLE';
            e.vx = 0;
            gamingAudio.playStomp();
          } else {
            e.alive = false;
            e.squishedTimer = 30;
            gamingAudio.playStomp();
          }
          this.spawnFloatingText(`Bug killed (+${pts})`, e.x, e.y - 8, '#fde047');
          this.onScoreChange(this.score, this.coins);
        } else {
          this.handlePlayerDamage();
        }
      }
    });

    // Clean up dead enemies so they never linger or respawn as images
    this.enemies = this.enemies.filter(e => {
      if (e.alive) return true;
      if (e.flipped && e.y < this.viewHeight + 60) return true;
      if (!e.flipped && e.squishedTimer > 0) return true;
      return false;
    });

    // 6. Particles & Text
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.vy += 0.4;
      pt.life--;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y += ft.vy;
      ft.life--;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }
  }

  updateFlagpoleSequence() {
    if (this.flagpole.flagY < (this.GROUND_ROW - 2) * this.TILE) {
      this.flagpole.flagY += 3.2;
    }
    if (this.player.y + this.player.height < this.GROUND_ROW * this.TILE) {
      this.player.y += 3.2;
    } else {
      this.player.y = this.GROUND_ROW * this.TILE - this.player.height;
      this.player.x += 2.2;
      this.player.facing = 1;
      if (this.frameCount % 6 === 0) this.player.animFrame = (this.player.animFrame + 1) % 3;

      if (this.player.x >= this.castle.x + this.castle.w / 2 - 12) {
        this.state = 'WIN';
        this.onLevelWin();
      }
    }
  }

  update() {
    if (this.isPaused || this.isDestroyed) return;
    this.frameCount++;

    if (this.state === 'PLAYING') {
      this.updatePlayer();
      this.updateWorldEntities();
    } else if (this.state === 'FLAGPOLE') {
      this.updateFlagpoleSequence();
      this.updateWorldEntities();
    }
  }

  render() {
    if (this.isDestroyed || !this.ctx) return;
    const ctx = this.ctx;

    ctx.save();
    ctx.scale(this.scale, this.scale);

    const w = this.viewWidth;
    const h = this.viewHeight;
    const baseY = this.GROUND_ROW * this.TILE;

    // 1. Sky & Sun
    if (this.isSunset) {
      // Stepped pixel stripes (NES style)
      ctx.fillStyle = '#2B1055'; // deep indigo
      ctx.fillRect(0, 0, w, Math.floor(h * 0.22));
      ctx.fillStyle = '#8A2387'; // magenta
      ctx.fillRect(0, Math.floor(h * 0.22), w, Math.floor(h * 0.22));
      ctx.fillStyle = '#FF7A00'; // saffron
      ctx.fillRect(0, Math.floor(h * 0.44), w, Math.floor(h * 0.21));
      ctx.fillStyle = '#FFB300'; // marigold
      ctx.fillRect(0, Math.floor(h * 0.65), w, Math.floor(h * 0.20));
      ctx.fillStyle = '#FFF1D0'; // pale cream near horizon
      ctx.fillRect(0, Math.floor(h * 0.85), w, h - Math.floor(h * 0.85));

      // Big flat saffron disc half dipping into the sea
      const sunX = w * 0.72 - (this.cameraX * 0.05) % (w + 100);
      const sunY = baseY - 28;
      ctx.fillStyle = '#FF7A00';
      ctx.beginPath();
      ctx.arc(sunX, sunY, 32, 0, Math.PI * 2);
      ctx.fill();

      // Sea reflection
      ctx.fillStyle = '#FFB300';
      ctx.fillRect(sunX - 16, baseY - 28, 32, 6);
    } else {
      // Warm Indian morning sky: soft turquoise-blue with pale haze near horizon
      ctx.fillStyle = '#6FC3D9';
      ctx.fillRect(0, 0, w, h);

      // Pale haze band near horizon
      ctx.fillStyle = '#FFE9B8';
      ctx.fillRect(0, baseY - 50, w, 50);

      // Far-away flat orange sun disc with pale halo, no rays
      const sunX = w * 0.72 - (this.cameraX * 0.04) % (w + 100);
      const sunY = h * 0.24;
      ctx.fillStyle = '#FFE9B8';
      ctx.beginPath();
      ctx.arc(sunX, sunY, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FF7A00';
      ctx.beginPath();
      ctx.arc(sunX, sunY, 18, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Wispy Monsoon Clouds (flatter and wider)
    this.clouds.forEach(c => {
      const screenX = Math.floor(c.x - this.cameraX * 0.2);
      if (screenX + c.w < -60 || screenX > w + 60) return;

      const cloudColor = this.isSunset ? '#8A2387' : '#FFFFFF';
      const shadowColor = this.isSunset ? '#2B1055' : '#FFE9B8';

      ctx.fillStyle = cloudColor;
      ctx.beginPath();
      ctx.arc(screenX + 22, c.y + 12, 14, 0, Math.PI * 2);
      ctx.arc(screenX + c.w / 2, c.y + 7, 18, 0, Math.PI * 2);
      ctx.arc(screenX + c.w - 22, c.y + 12, 14, 0, Math.PI * 2);
      ctx.rect(screenX + 10, c.y + 10, c.w - 20, 10);
      ctx.fill();

      // Flat wispy base
      ctx.fillStyle = shadowColor;
      ctx.fillRect(screenX + 14, c.y + 18, c.w - 28, 3);
    });

    // 3. Drifting Patang Kites (Indian Diamond Kites)
    this.kites.forEach((k, idx) => {
      const kx = Math.floor(k.x - this.cameraX * 0.28);
      if (kx < -40 || kx > w + 40) return;
      drawPatangKite(ctx, kx, k.y, k.color, this.frameCount + idx * 25, this.isSunset);
    });

    // 4. Small Flocks of Pixel Crows or Parakeets crossing the sky every 15-20 seconds
    const birdCycle = (this.frameCount * 2.2) % (w + 400);
    const birdX = (w + 100) - birdCycle;
    const birdY = 70 + Math.sin(this.frameCount * 0.03) * 16;
    const isParakeet = Math.floor(this.frameCount / 900) % 2 === 1;
    drawFlyingBirds(ctx, birdX, birdY, this.frameCount, isParakeet, this.isSunset);

    // 5. Arabian Sea Distance Strip (slowest parallax, 0.1x)
    const seaTopY = baseY - 36;
    // 3 stepped teal tones
    ctx.fillStyle = this.isSunset ? '#1A0F2E' : '#004D40';
    ctx.fillRect(0, seaTopY, w, 10);
    ctx.fillStyle = this.isSunset ? '#2B1055' : '#00695C';
    ctx.fillRect(0, seaTopY + 10, w, 12);
    ctx.fillStyle = this.isSunset ? '#3A1448' : '#00897B';
    ctx.fillRect(0, seaTopY + 22, w, 14);

    // Distant white foam line (animated wave)
    ctx.fillStyle = this.isSunset ? '#D47FA6' : '#E0F2F1';
    const waveShift = Math.sin(this.frameCount * 0.04) * 10;
    for (let ox = -30; ox < w + 60; ox += 50) {
      ctx.fillRect(ox + waveShift - (this.cameraX * 0.1) % 50, seaTopY + 14, 24, 2);
    }

    // Goan Fishing Boat (Dhow with triangular lateen sail)
    const boatX = ((w + 300) - (this.cameraX * 0.1 + this.frameCount * 0.2) % (w + 450));
    drawDhowBoat(ctx, boatX, seaTopY + 20, this.isSunset);

    // 6. Far Skyline Layer (Church -> Temple -> Mughal Dome -> Western Ghats, 0.2x)
    this.skylineBuildings.forEach(sb => {
      const screenX = Math.floor(sb.x - this.cameraX * 0.22);
      if (screenX + sb.w < -60 || screenX > w + 60) return;

      if (sb.type === 'CHURCH') {
        drawGoanChurch(ctx, screenX, baseY);
      } else if (sb.type === 'TEMPLE') {
        drawHinduTemple(ctx, screenX, baseY);
      } else if (sb.type === 'DOME') {
        drawMughalDome(ctx, screenX, baseY);
      } else if (sb.type === 'GHATS') {
        drawWesternGhats(ctx, screenX, baseY, sb.w, sb.h, this.isSunset);
      }
    });

    // 7. Midground Bushes (Bougainvillea & Marigolds on Low Wall, 0.5x)
    this.bushes.forEach(bs => {
      const screenX = Math.floor(bs.x - this.cameraX * 0.5);
      if (screenX + bs.w < -60 || screenX > w + 60) return;
      drawBougainvilleaBush(ctx, screenX, baseY, bs.w);
    });

    // 8. Midground Roadside Props: Chai Tapri, Auto Rickshaw, Banyan, Shack, Cows, Banana, Mango (0.5x)
    this.midgroundProps.forEach(mp => {
      const screenX = Math.floor(mp.x - this.cameraX * 0.5);
      if (screenX < -120 || screenX > w + 120) return;

      if (mp.type === 'CHAI_TAPRI') {
        drawChaiTapri(ctx, screenX, baseY);
      } else if (mp.type === 'RICKSHAW') {
        drawAutoRickshaw(ctx, screenX, baseY);
      } else if (mp.type === 'BANYAN') {
        drawBanyanTree(ctx, screenX, baseY);
      } else if (mp.type === 'SHACK') {
        drawGoanBeachShack(ctx, screenX, baseY);
      } else if (mp.type === 'COWS') {
        drawCow(ctx, screenX, baseY, this.frameCount);
      } else if (mp.type === 'BANANA') {
        drawBananaPlant(ctx, screenX, baseY);
      } else if (mp.type === 'MANGO') {
        drawMangoTree(ctx, screenX, baseY);
      }
    });

    // 9. Coconut Palm Trees (0.5x)
    this.palmTrees.forEach(palm => {
      const px = Math.floor(palm.x - this.cameraX * 0.5);
      if (px > -70 && px < w + 70) {
        drawPalmTree(ctx, px, palm.y, palm.h);
      }
    });

    // 10. Flagpole & Rajasthani Haveli / Goan Portuguese Heritage House (1.0x)
    if (this.flagpole) {
      const fx = Math.floor(this.flagpole.x - this.cameraX);
      drawIndianFlagpole(ctx, fx, baseY, this.flagpole.h, this.flagpole.flagY - this.flagpole.y);
    }

    if (this.castle) {
      const cx = Math.floor(this.castle.x - this.cameraX);
      drawIndianHaveliCastle(ctx, cx, baseY);
    }

    // 11. Non-Colliding Foreground Rangoli Mandalas on Ground (1.0x)
    this.foregroundRangolis.forEach(rg => {
      const rx = Math.floor(rg.x - this.cameraX);
      if (rx > -30 && rx < w + 30) {
        drawRangoliKolam(ctx, rx, baseY - 20);
      }
    });

    // 12. Sleeping Indian Street Dog (wakes & wags tail when Naveen gets close)
    if (this.indieDog) {
      const dx = Math.floor(this.indieDog.x - this.cameraX);
      if (dx > -40 && dx < w + 40) {
        const isAwake = Math.abs(this.player.x - this.indieDog.x) < 95;
        drawIndieDog(ctx, dx, baseY, isAwake, this.frameCount);
      }
    }

    // 13. Blocks (Ground, Jali Bricks, Lotus Q-Blocks, Laterite Stone)
    const TILE = this.TILE;
    this.blocks.forEach(b => {
      if (b.x + b.w < this.cameraX - 32 || b.x > this.cameraX + w + 32) return;
      const drawX = Math.floor(b.x - this.cameraX);
      const drawY = Math.floor(b.y + b.bounceY);

      if (b.type === 'GROUND') {
        drawIndianGroundTile(ctx, drawX, drawY, TILE, b.isBeach);
      } else if (b.type === 'BRICK') {
        drawSandstoneJaliBlock(ctx, drawX, drawY, TILE);
      } else if (b.type === 'QUESTION') {
        drawLotusQBlock(ctx, drawX, drawY, TILE, false, this.frameCount);
      } else if (b.type === 'EMPTY_BLOCK') {
        drawLotusQBlock(ctx, drawX, drawY, TILE, true, this.frameCount);
      } else if (b.type === 'HARD') {
        drawLateriteBlock(ctx, drawX, drawY, TILE);
      }
    });

    // 14. Hanging Marigold Toran Garlands under elevated walkways & on pipes
    const walkX = Math.floor(67 * TILE - this.cameraX);
    if (walkX > -180 && walkX < w + 180) {
      drawToranGarland(ctx, walkX, 5 * TILE, 8 * TILE);
    }

    // 15. Warp Pipes (Indian Post Red Pillar Mailbox, Clay Matka, Brass Kalash)
    this.pipes.forEach(p => {
      if (p.x + p.w < this.cameraX - 32 || p.x > this.cameraX + w + 32) return;
      const drawX = Math.floor(p.x - this.cameraX);
      const drawY = Math.floor(p.y);

      if (p.h >= 120) {
        // Red Indian Post pillar mailbox (CONTACT)
        drawPostBoxPipe(ctx, drawX, drawY, p.w, p.h, p.label || 'CONTACT');
      } else if (p.h >= 90) {
        // Brass Kalash with Coconut and Mango Leaves (RESUME)
        drawKalashPipe(ctx, drawX, drawY, p.w, p.h, p.label || 'RESUME');
      } else {
        // Terracotta Matka Clay Pot draped with marigold garland (ABOUT)
        drawMatkaPotPipe(ctx, drawX, drawY, p.w, p.h, p.label || 'ABOUT');
      }

      // Toran garland draped across pipe rim
      drawToranGarland(ctx, drawX, drawY + (p.h >= 120 ? 24 : 14), p.w);
    });

    // 16. Clay Diyas on Ledges & Pipe Bases (with flickering flame & glow in sunset)
    this.diyas.forEach(d => {
      const dyx = Math.floor(d.x - this.cameraX);
      if (dyx > -20 && dyx < w + 20) {
        drawClayDiya(ctx, dyx, Math.floor(d.y), this.frameCount, this.isSunset);
      }
    });

    // 17. World Coins (Gold Rupee Coin with '₹' symbol)
    this.worldCoins.forEach(c => {
      if (c.collected) return;
      const cx = Math.floor(c.x - this.cameraX);
      const cy = Math.floor(c.y);
      if (cx > -20 && cx < w + 20) {
        drawRupeeCoin(ctx, cx, cy, c.w, c.h, this.frameCount);
      }
    });

    // 18. Powerups (Motichoor Ladoo & Sacred Hibiscus/Marigold Flower)
    this.powerups.forEach(p => {
      const px = Math.floor(p.x - this.cameraX);
      const py = Math.floor(p.y);
      if (p.type === 'FLOWER') {
        drawPixelSprite(ctx, SPRITES.FLOWER, px, py, p.w, p.h);
      } else {
        drawPixelSprite(ctx, SPRITES.MUSHROOM, px, py, p.w, p.h);
      }
    });

    // 19. Fireballs
    this.fireballs.forEach(fb => {
      const fbx = Math.floor(fb.x - this.cameraX);
      const fby = Math.floor(fb.y);
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.arc(fbx, fby, fb.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(fbx, fby, fb.r * 0.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // 20. Enemies (Goan Beach Crab & Indian Star Tortoise)
    this.enemies.forEach(e => {
      const ex = Math.floor(e.x - this.cameraX);
      const ey = Math.floor(e.y);
      if (ex < -40 || ex > w + 40) return;

      if (!e.alive) {
        if (e.squishedTimer > 0 && !e.flipped) {
          // Squished flat crab shell pancake
          ctx.fillStyle = '#D62828';
          ctx.fillRect(ex + 2, ey + 20, e.w - 4, 8);
          ctx.fillStyle = '#FF7A00';
          ctx.fillRect(ex + 6, ey + 18, e.w - 12, 3);
          ctx.strokeStyle = '#1A0F0A';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(ex + 2, ey + 20, e.w - 4, 8);
        } else if (e.flipped) {
          // Upside-down falling enemy
          ctx.save();
          ctx.translate(ex + e.w / 2, ey + e.h / 2);
          ctx.scale(1, -1);
          const deadSprite = e.type === 'KOOPA' ? SPRITES.KOOPA_SHELL : SPRITES.GOOMBA_1;
          drawPixelSprite(ctx, deadSprite, -e.w / 2, -e.h / 2, e.w, e.h, false);
          ctx.restore();
        }
        return; // Never draw living sprite if dead!
      }

      if (e.type === 'KOOPA') {
        if (e.state === 'SHELL_IDLE' || e.state === 'SHELL_SLIDE') {
          drawPixelSprite(ctx, SPRITES.KOOPA_SHELL, ex, ey, e.w, e.h, false);
        } else {
          // SPRITES.KOOPA_1 faces right by default.
          // When moving left (vx < 0), flip horizontally so it faces left!
          const flipX = e.vx < 0;
          drawPixelSprite(ctx, SPRITES.KOOPA_1, ex, ey, e.w, e.h, flipX);
        }
      } else {
        const sprite = e.animFrame === 0 ? SPRITES.GOOMBA_1 : SPRITES.GOOMBA_2;
        drawPixelSprite(ctx, sprite, ex, ey, e.w, e.h, false);
      }
    });

    // 21. Player (Kurta-clad Naveen)
    if (this.player.invulnerableTimer === 0 || Math.floor(this.frameCount / 4) % 2 === 0) {
      const px = Math.floor(this.player.x - this.cameraX);
      const py = Math.floor(this.player.y);
      const flip = this.player.facing === -1;
      const palette = this.player.powerState === 2 ? FIRE_PALETTE : PALETTE;

      let sprite = SPRITES.MARIO_IDLE;
      if (!this.player.grounded) {
        sprite = SPRITES.MARIO_JUMP;
      } else if (this.player.isSkidding) {
        sprite = SPRITES.MARIO_SKID;
      } else if (Math.abs(this.player.vx) > 0.15) {
        sprite = this.player.animFrame === 1 ? SPRITES.MARIO_RUN1 : (this.player.animFrame === 2 ? SPRITES.MARIO_RUN2 : SPRITES.MARIO_IDLE);
      }

      drawPixelSprite(ctx, sprite, px, py, this.player.width, this.player.height, flip, palette);
    }

    // 22. Particles
    this.particles.forEach(pt => {
      const ptx = Math.floor(pt.x - this.cameraX);
      const pty = Math.floor(pt.y);
      ctx.fillStyle = pt.color;
      ctx.fillRect(ptx, pty, pt.size, pt.size);
    });

    // 23. Floating Texts (Bug killed +pts)
    ctx.font = '8px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    this.floatingTexts.forEach(ft => {
      const ftx = Math.floor(ft.x - this.cameraX);
      const fty = Math.floor(ft.y);
      ctx.fillStyle = '#000000';
      ctx.fillText(ft.text, ftx + 1, fty + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ftx, fty);
    });

    ctx.restore();
  }

  destroy() {
    this.isDestroyed = true;
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('resize', this.handleResize);
  }
}
