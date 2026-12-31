/* theme/india/portfolio-world.js */
// One Indian Road playable portfolio upgrade for FullScreenMario (window.THEME === "india").
// Pixel art only. Zero emoji, zero blur, zero smooth gradients. Physics untouched.

(function() {
  if (typeof window === "undefined") return;
  window.THEME = window.THEME || "india";

  var STAGE_META = {
    0: { city: "MATHURA", title: "MATHURA - HOME TOWN", kind: "road" },
    1: { city: "MUMBAI", title: "MUMBAI - ABOUT ME", kind: "mumbai", keys: ["about-1", "about-2", "about-3", "about-4"] },
    2: { city: "MATHURA", title: "MATHURA - HOME TOWN", kind: "road" },
    3: { city: "JAIPUR", title: "JAIPUR - EXPERIENCE", kind: "jaipur", keys: ["exp-1", "exp-2", "exp-3", "exp-4"] },
    4: { city: "MATHURA", title: "MATHURA - HOME TOWN", kind: "road" },
    5: { city: "DELHI", title: "DELHI - WORK", kind: "delhi", keys: ["investment-modules", "stock-trading-app", "onestepprint", "design-system"] },
    6: { city: "MATHURA", title: "MATHURA - HOME TOWN", kind: "road" },
    7: { city: "GOA", title: "GOA - SECRET LAST MISSION", kind: "goa" },
    8: { city: "MATHURA", title: "MATHURA - HOME TOWN", kind: "road" },
    9: { city: "PALACE", title: "PALACE - CONTACT", kind: "palace", keys: ["contact-email", "contact-linkedin", "contact-behance", "contact-whatsapp"] },
    10: { city: "THEMES", title: "CHOOSE YOUR NEXT WORLD", kind: "themes" },
    11: { city: "PALACE", title: "PALACE - CONTACT", kind: "palace", keys: ["contact-email", "contact-linkedin", "contact-behance", "contact-whatsapp"] }
  };

  var ENTRANCE_PIPES = [
    { x: 224, height: 16, loc: 1, title: "ABOUT ME" },
    { x: 464, height: 32, loc: 3, title: "EXPERIENCE" },
    { x: 1048, height: 16, loc: 5, title: "WORK" },
    { x: 1512, height: 16, loc: 7, title: ["SECRET", "LAST MISSION"], secret: true }
  ];

  var EXIT_PIPE_XS = [304, 552, 1120, 1640];

  // The room behind the trophy, see final-boss.js
  var THEME_PIPES = [
    { x: 40, title: ["FUTURISTIC"] },
    { x: 96, title: ["WINDOWS", "98"] },
    { x: 152, title: ["DESIGN", "FILE"] },
    { x: 208, title: ["3D", "SCROLL"] },
    { x: 264, title: ["PLAY", "AGAIN"] }
  ];

  var INFO_CONTENT = {
    "about-1": { label: "WHO?", title: "NAVEEN KUMAR PANDEY", photo: "/assets/me.webp", alt: "Naveen", body: "Senior Product Designer in Goa, India. Trading and wealth, on web and mobile." },
    "about-2": { label: "PLOT TWIST", title: "FROM BRIDGES TO BUTTONS", pic: "picBridge", body: "Engineer turned designer. Now 5 years designing digital products.", facts: [["DEGREE", "B.Tech in Civil Engineering"], ["COLLEGE", "ABES Engineering College, Ghaziabad"], ["YEARS", "2015 to 2019"]] },
    "about-3": { label: "NOW", title: "WHAT I DO", pic: "picPhone", body: "At Neo I led UX for an AI voice-based trading app, built a cross-platform design system, and am now designing a mutual fund portal for the web." },
    "about-4": { label: "MOTTO", title: "MY MOTTO", pic: "picChai", body: "\"I make complicated things look simple. Sometimes I even know why.\"" },

    "exp-1": { label: "2021", title: "PIGEON EDU. TECHNOLOGY", photo: "/assets/logos/pigeon-edu.webp", alt: "Pigeon Edu logo", isLogo: true, body: "Designed educational software interfaces, interactive learning components and digital marketing materials.", facts: [["ROLE", "UI & Graphic Designer"], ["WHEN", "Nov 2021 to Apr 2023"]] },
    "exp-2": { label: "2023", title: "SKYDREAMERS CLUB", photo: "/assets/logos/skydreams.webp", alt: "Skydreamers Club logo", isLogo: true, body: "Conversion-optimised web designs, brand identities and cross-platform mobile apps.", facts: [["ROLE", "UI/UX Designer"], ["WHEN", "May 2023 to Jan 2024"]] },
    "exp-3": { label: "2024", title: "BP EQUITIES PVT. LTD.", photo: "/assets/logos/bp.webp", alt: "BP logo", isLogo: true, body: "Led UI/UX for retail trading platforms, options trading chain, mutual fund flows and thematic baskets.", facts: [["ROLE", "Sr. Executive UI/UX Designer"], ["WHEN", "Feb 2024 to Dec 2025"]] },
    "exp-4": { label: "NOW", title: "NEO WEALTH AND ASSET MANAGEMENT", photo: "/assets/logos/neo.webp", alt: "Neo logo", isLogo: true, body: "An AI voice-based trading app, a mutual fund portal in progress, and two internal tools: invoicing and an AI chatbot.", facts: [["ROLE", "Product Designer"], ["WHEN", "Dec 2025 to present"]] },

    "onestepprint": { label: "ONESTEPPRINT", title: "ONESTEPPRINT REDESIGN", photo: "/assets/projects/onestepprint/hero.webp", alt: "OneStepPrint website hero", tags: ["WEB"], body: "A single-page pamphlet site became a multi-page site where scrolling feels like watching a print job.", facts: [["CLIENT", "Viraj Patel"], ["SERVICES", "UI design and prototyping"]], caseSlug: "onestepprint" },
    // The Work city has four blocks, newest project first (see keys above and maps.js). The one after the finished projects keeps a joke until the next case study is in
    "stock-trading-app": { label: "INDIGO", title: "INDIGO, IF IT WERE AN ANIME", photo: "/assets/projects/indigo/hero.webp", alt: "A painted IndiGo aircraft on the runway", tags: ["CONCEPT", "WEB"], body: "Twenty years of the airline, told as one painted flight. You scroll and it flies. Made for fun, not for IndiGo.", facts: [["CLIENT", "None, self-started"], ["SERVICES", "Concept, art direction, UI design"]], caseSlug: "indigo" },
    "investment-modules": { label: "AMUL", title: "AMUL: FOLLOW THE MILK", photo: "/assets/projects/amul/hero.webp", alt: "A drawn farmer milks her buffalo", tags: ["CONCEPT", "WEB"], body: "From one pail before sunrise to the butter on your toast. You scroll and the milk runs. Made for fun, not for Amul.", facts: [["CLIENT", "None, self-started"], ["SERVICES", "Concept, art direction, UI design"]], caseSlug: "amul" },
    "design-system": { label: "NEXT", title: "COME BACK SOON", pic: "picPhone", body: "The next case study will hide in this block. Until then, my experience is in Jaipur." },

    "contact-email": { label: "EMAIL", title: "EMAIL NAVEEN", pic: "picMail", body: "naveen85pandey@gmail.com", isContact: "email" },
    "contact-linkedin": { label: "LINKEDIN", title: "LINKEDIN", pic: "picLinkedin", body: "linkedin.com/in/naveen-pandey85", link: "https://linkedin.com/in/naveen-pandey85/", linkText: "OPEN LINKEDIN", isContact: "linkedin" },
    "contact-behance": { label: "BEHANCE", title: "BEHANCE", pic: "picBehance", body: "behance.net/naveen_pandey", link: "https://behance.net/naveen_pandey", linkText: "OPEN BEHANCE", isContact: "behance" },
    "contact-whatsapp": { label: "WHATSAPP", title: "WHATSAPP", pic: "picWhatsapp", body: "+91 96347 46009", link: "https://wa.me/919634746009", linkText: "OPEN WHATSAPP", isContact: "whatsapp" }
  };

  // Until the real projects are in, the Work city says so. GamingTheme.jsx adds ?work=ready
  // to the game's address when data/workStatus.js says the work can be shown.
  window.WORK_COMING_SOON = !/[?&]work=ready/.test(window.location.search);
  if (window.WORK_COMING_SOON) {
    STAGE_META[5].title = "DELHI - WORK (COMING SOON)";
    ENTRANCE_PIPES[2].title = ["WORK", "COMING SOON"];
    INFO_CONTENT["investment-modules"] = { label: "WORK?", title: "COMING SOON", pic: "picBridge", body: "The case studies are still under construction. In Delhi, that is normal." };
    INFO_CONTENT["stock-trading-app"] = { label: "TRAFFIC", title: "STUCK IN TRAFFIC", pic: "picWeb", body: "My projects left on time. They are now at a signal, two kilometres away." };
    INFO_CONTENT["onestepprint"] = { label: "CHAI BREAK", title: "THE DESIGNER IS AT CHAI", pic: "picChai", body: "Finished work only, no half plates. It will be served hot." };
    INFO_CONTENT["design-system"] = { label: "NEXT", title: "COME BACK SOON", pic: "picPhone", body: "Real case studies will be hiding in these blocks. Until then, my experience is in Jaipur." };
  }

  // More case studies than blocks: the last block of the Work city lists the rest
  var moreCases = [];
  try {
    var ownBlock = Object.keys(INFO_CONTENT).map(function(k) { return INFO_CONTENT[k].caseSlug; });
    moreCases = Object.keys(window.parent.NAVEEN_CASES || {}).filter(function(slug) { return ownBlock.indexOf(slug) < 0; });
  } catch (e) {}
  if (moreCases.length && !window.WORK_COMING_SOON) {
    INFO_CONTENT["design-system"] = { label: "MORE", title: "MORE WORK", pic: "picPhone", body: "One block was not enough. Pick a case study.", more: moreCases };
  }

  var DEATH_LINES = [
    "ARRE YAAR!",
    "CHAI BREAK?",
    "THODA ADJUST KARO",
    "EK AUR BAAR!"
  ];

  // Runtime state
  var currentLocationIndex = 0;
  var lastRoadCheckpoint = 0;
  var respawnLocation = 0;
  var openedInfoKeys = {};
  var stageShabashShown = {};
  var palaceCelebrationShown = false;
  var palaceEnteredAt = 0;
  var stageBannerText = "";
  var stageBannerUntil = 0;
  var introBannerUntil = 0;
  var secretHintShown = false;
  var deathLineText = "";
  var deathLineUntil = 0;
  var floatingScores = [];
  var worldScrollOffset = 0;
  var tickCount = 0;
  var chappalFrames = null;
  var chappalFrameIdx = 0;
  var fontLoaded = false;
  var reducedMotion = false;
  var infoDialogOpen = false;
  var prevFocusEl = null;

  try {
    reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (e) {}

  try {
    if (document.fonts && document.fonts.load) {
      document.fonts.load("16px 'Press Start 2P'").then(function() { fontLoaded = true; }).catch(function() {});
    }
  } catch (e) {}

  // ---------------------------------------------------------------------------
  // PART 1: PIXEL LABEL SYSTEM
  // ---------------------------------------------------------------------------
  function getCanvasScale() {
    var cv = window.canvas || document.querySelector("#canvas_container canvas");
    if (!cv || !cv.width) return 1;
    var r = cv.getBoundingClientRect();
    return r.width > 0 ? r.width / cv.width : 1;
  }

  function drawIndiaLabel(context, lines, centerX, bottomY, options) {
    if (!context || !lines) return;
    if (typeof lines === "string") lines = [lines];
    if (!lines.length) return;

    var opts = options || {};
    var cv = context.canvas;
    var scale = getCanvasScale();
    var fontSize = opts.size || 16;
    if (fontSize * scale < 9 && !opts.fixedSize) fontSize = 24;
    fontSize = Math.max(8, Math.round(fontSize / 8) * 8);

    context.save();
    context.font = fontSize + "px 'Press Start 2P', monospace";
    context.textAlign = "center";
    context.textBaseline = "bottom";

    var maxW = 0;
    for (var i = 0; i < lines.length; i++) {
      var m = context.measureText(String(lines[i]).toUpperCase()).width;
      if (m > maxW) maxW = m;
    }

    var halfW = Math.ceil(maxW / 2) + 6;
    var drawX = Math.round(centerX);
    if (opts.clamp !== false) {
      if (drawX - halfW < 8) drawX = halfW + 8;
      if (cv && drawX + halfW > cv.width - 8) drawX = cv.width - halfW - 8;
    }

    var lineStep = fontSize + 8;
    var totalH = lines.length * lineStep;
    var minBottom = 48 + totalH;
    var drawBottom = Math.round(bottomY);
    if (drawBottom < minBottom && !opts.allowTop) drawBottom = minBottom;

    if (opts.bg) {
      var padX = 6;
      var padY = 4;
      context.fillStyle = opts.bg;
      context.fillRect(Math.round(drawX - maxW / 2 - padX), Math.round(drawBottom - totalH - padY + 4), Math.round(maxW + padX * 2), Math.round(totalH + padY));
      if (opts.border) {
        context.strokeStyle = opts.border;
        context.lineWidth = 2;
        context.strokeRect(Math.round(drawX - maxW / 2 - padX), Math.round(drawBottom - totalH - padY + 4), Math.round(maxW + padX * 2), Math.round(totalH + padY));
      }
    }

    var color = opts.color || "#FFFFFF";
    var shadow = opts.shadow || "#1A0F0A";
    for (var j = 0; j < lines.length; j++) {
      var txt = String(lines[j]).toUpperCase();
      var ly = Math.round(drawBottom - (lines.length - 1 - j) * lineStep);
      context.fillStyle = shadow;
      context.fillText(txt, drawX + 2, ly + 2);
      context.fillStyle = color;
      context.fillText(txt, drawX, ly);
    }
    context.restore();
  }
  window.drawIndiaLabel = drawIndiaLabel;

  // ---------------------------------------------------------------------------
  // PART 2: SPRITES (Fixed Palette 22..37, Naveen, Cockroach, Crab, Snake, Palace)
  // ---------------------------------------------------------------------------
  function makeCanvas(w, h) {
    var c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    var cx = c.getContext("2d");
    cx.imageSmoothingEnabled = false;
    return c;
  }

  function buildChappalFrames() {
    if (chappalFrames) return chappalFrames;
    var grid = [
      "...111........",
      "..12221.......",
      ".1222221......",
      "122222231.....",
      "1222222331....",
      "12222222331...",
      ".1222222233...",
      "..12222222331.",
      "..133222222331",
      "...13332222321",
      "....1333333321",
      ".....122233221",
      "......1222221.",
      ".......11111.."
    ];
    var colors = { "1": "#1A0F0A", "2": "#FFFFFF", "3": "#2B2D8E" };
    var base = makeCanvas(14, 14);
    var bctx = base.getContext("2d");
    for (var y = 0; y < 14; y++) {
      for (var x = 0; x < 14; x++) {
        var ch = grid[y][x];
        if (colors[ch]) {
          bctx.fillStyle = colors[ch];
          bctx.fillRect(x, y, 1, 1);
        }
      }
    }
    chappalFrames = [0, 90, 180, 270].map(function(deg) {
      var fc = makeCanvas(28, 28);
      var fctx = fc.getContext("2d");
      fctx.imageSmoothingEnabled = false;
      fctx.translate(14, 14);
      fctx.rotate((deg * Math.PI) / 180);
      fctx.drawImage(base, -14, -14, 28, 28);
      return fc;
    });
    return chappalFrames;
  }

  // Draw flying chappal in place of Fireball
  window.drawIndiaChappal = function(context, me) {
    var frames = buildChappalFrames();
    var paused = !!window.paused;
    if (!paused && tickCount % 4 === 0) {
      var dir = me.xvel < 0 ? -1 : 1;
      chappalFrameIdx = (chappalFrameIdx + dir + 4) % 4;
    }
    var frame = frames[chappalFrameIdx];
    var cx = Math.round(me.left + ((me.right - me.left) / 2) - 14);
    var cy = Math.round(me.bottom - 28);
    context.drawImage(frame, cx, cy, 28, 28);
  };

  // After a hit the chappal bounces back, tumbles and falls off the screen, like a beaten enemy
  var chappalHits = [];
  window.addIndiaChappalHit = function(me) {
    var dir = me.thrownLeft ? -1 : 1;
    var landed = !!me.resting;
    chappalHits.push({
      x: (me.left + me.right) / 2 + worldLeft(),
      y: me.bottom - 14,
      hitX: (landed ? (me.left + me.right) / 2 : dir > 0 ? me.right : me.left) + worldLeft(),
      hitY: landed ? me.bottom : me.bottom - 14,
      vx: landed ? dir * 1.5 : -dir * 2.5,
      vy: landed ? -5 : -7,
      dir: landed ? dir : -dir,
      age: 0
    });
  };
  function worldLeft() {
    return (window.gamescreen && window.gamescreen.left) || 0;
  }
  function drawChappalHits(context) {
    var frames = buildChappalFrames();
    for (var i = chappalHits.length - 1; i >= 0; i--) {
      var h = chappalHits[i];
      var frame = frames[((Math.floor(h.age / 4) * h.dir) % 4 + 4) % 4];
      context.drawImage(frame, Math.round(h.x - worldLeft() - 14), Math.round(h.y - 14), 28, 28);
      // Short white whack mark
      if (h.age < 9) {
        var far = 8 + Math.floor(h.age / 3) * 6;
        var hx = Math.round(h.hitX - worldLeft());
        var hy = Math.round(h.hitY);
        [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1.4], [0, 1.4]].forEach(function(d) {
          var px = Math.round((hx + d[0] * far) / 2) * 2;
          var py = Math.round((hy + d[1] * far) / 2) * 2;
          context.fillStyle = "#1A0F0A";
          context.fillRect(px - 4, py - 4, 8, 8);
          context.fillStyle = "#FFFFFF";
          context.fillRect(px - 2, py - 2, 4, 4);
        });
      }
      if (window.paused) continue;
      h.age++;
      h.x += h.vx;
      h.y += h.vy;
      h.vy += 0.5;
      if (h.y > context.canvas.height + 30) chappalHits.splice(i, 1);
    }
  }

  // Connect & upgrade palette-fixed sprites inside library (1..13 -> 22..34)
  function remapIndiaEncodedSprite(encoded) {
    if (!encoded || typeof encoded !== "string" || encoded.indexOf("p[") !== 0) return encoded;
    var end = encoded.indexOf("]");
    if (end < 0) return encoded;
    var palNums = encoded.slice(2, end).split(",").map(function(n) {
      var v = parseInt(n, 10);
      if (isNaN(v) || v === 0) return 0;
      if (v >= 22) return v;
      return v + 21;
    });
    return "p[" + palNums.join(",") + "]" + encoded.slice(end + 1);
  }

  function decodeFixed(encoded) {
    if (typeof spriteUnravel !== "function" || typeof spriteExpand !== "function" || typeof spriteGetArray !== "function") {
      return null;
    }
    return spriteGetArray(spriteExpand(spriteUnravel(remapIndiaEncodedSprite(encoded))));
  }

  function compileFixed(pal, rows) {
    var expectedW = rows[0] ? rows[0].length : 0;
    for (var r = 0; r < rows.length; r++) {
      if (rows[r].length !== expectedW) {
        return null;
      }
    }
    var str = "p[" + pal.join(",") + "]";
    var all = rows.join("");
    var len = all.length;
    var i = 0;
    while (i < len) {
      var rawCh = all[i];
      var ch = (rawCh === "." || rawCh === " ") ? "0" : rawCh;
      var count = 1;
      while (i + count < len) {
        var nextRaw = all[i + count];
        var nextCh = (nextRaw === "." || nextRaw === " ") ? "0" : nextRaw;
        if (nextCh !== ch) break;
        count++;
      }
      if (count >= 4) {
        str += "x" + ch + count + ",";
        i += count;
      } else {
        str += ch;
        i++;
      }
    }
    return decodeFixed(str);
  }

  function decodeRemappedWith(encoded, palOverride) {
    if (!encoded || typeof encoded !== "string" || encoded.indexOf("p[") !== 0) return null;
    var end = encoded.indexOf("]");
    if (end < 0) return null;
    var body = encoded.slice(end + 1);
    if (palOverride && palOverride.length) {
      return decodeFixed("p[" + palOverride.join(",") + "]" + body);
    }
    return decodeFixed(encoded);
  }

  // The original Mario stays. This only paints a checked gamchha around his neck.
  var dressedSprites = [];
  function addGamchha(px, frame) {
    if (!px || dressedSprites.indexOf(px) >= 0) return;
    dressedSprites.push(px);
    var rowSize = 128;
    var rows = px.length / rowSize;
    var big = rows > 16;
    var isSolid = function(x, y) { return px[y * rowSize + x * 8 + 3] > 0; };
    var isSkin = function(x, y) {
      var i = y * rowSize + x * 8;
      return px[i] === 252 && px[i + 1] === 152 && px[i + 2] === 56 && px[i + 3] > 0;
    };
    var paint = function(x, y, dark) {
      if (x < 0 || x > 15 || y < 0 || y >= rows) return;
      var color = dark ? [122, 31, 31, 255] : [255, 201, 40, 255];
      for (var i = 0; i < 8; i++) px[y * rowSize + x * 8 + i] = color[i % 4];
    };
    // The chin is the first wide skin row below the eyes
    var chin = big ? 10 : 6;
    for (var y = big ? 9 : 6; y < (big ? 14 : 9); y++) {
      var skin = 0;
      for (var x = 0; x < 16; x++) if (isSkin(x, y)) skin++;
      if (skin >= 7) { chin = y; break; }
    }
    var neck = chin + 1;
    var thick = big ? 2 : 1;
    var left = 16;
    var right = 0;
    for (var nx = 3; nx < 13; nx++) {
      if (!isSolid(nx, neck) || isSkin(nx, neck) && nx > 11) continue;
      left = Math.min(left, nx);
      right = Math.max(right, nx);
      for (var t = 0; t < thick; t++) paint(nx, neck + t, (nx + t) % 3 === 0);
    }
    if (left > right) return;
    // One end hangs on the chest, the other flies behind him
    var front = Math.round((left + right) / 2) + 1;
    for (var h = 0; h < (big ? 6 : 3); h++) {
      paint(front, neck + thick + h, h % 3 === 2);
      if (big) paint(front + 1, neck + thick + h, h % 3 === 2);
    }
    for (var b = 1; b <= 3; b++) {
      var lift = frame % 2 ? (b > 1 ? 1 : 0) : 0;
      for (var bt = 0; bt < thick; bt++) paint(left - b, neck + bt - lift, b === 2);
    }
  }

  function dressMario(tree) {
    var frame = 0;
    Object.keys(tree || {}).forEach(function(k) {
      if (!tree[k]) return;
      if (tree[k].length !== undefined) addGamchha(tree[k], frame++);
      else if (typeof tree[k] === "object") dressMario(tree[k]);
    });
  }

  // Same original Goomba everywhere, with a local costume in each city
  var costumeArt = {
    mumbai: { top: -4, rows: [
      ".....111111.....",
      "....1222222111..",
      "...12222222221..",
      "...1333333333111",
      "...1111111111111"
    ], colors: { "1": "#1A0F0A", "2": "#E6B87A", "3": "#7A1F1F" } },
    jaipur: { top: -6, rows: [
      "......1111......",
      "....11222211....",
      "...1223322331...",
      "..122332233221..",
      "..123322332231..",
      "..133223322331..",
      "...1111111111..."
    ], colors: { "1": "#1A0F0A", "2": "#E8407A", "3": "#FFC928" } },
    delhi: { top: 4, rows: [
      "..111111111111..",
      "..122111122111..",
      "...1111..1111..."
    ], colors: { "1": "#1A0F0A", "2": "#5EC2D6" } }
  };
  var crabCanvas = null;
  function getCrabCanvas() {
    if (crabCanvas) return crabCanvas;
    var grid = [
      ".111........111.",
      "12221......12221",
      "1211.1....1.1121",
      "1221.131131.1221",
      ".121.131131.121.",
      "..11..1111..11..",
      "...1111221111...",
      "..122222222221..",
      ".12222222222221.",
      ".12232222223221.",
      ".12223333332221.",
      "..122222222221..",
      ".1.1111111111.1.",
      "1.1.11....11.1.1",
      ".1..1......1..1.",
      "...1........1..."
    ];
    var colors = { "1": "#1A0F0A", "2": "#E8482A", "3": "#FFF1D0" };
    crabCanvas = makeCanvas(32, 32);
    paintGrid(crabCanvas.getContext("2d"), grid, colors, 0, 0);
    return crabCanvas;
  }
  function paintGrid(context, grid, colors, left, top) {
    for (var y = 0; y < grid.length; y++) {
      for (var x = 0; x < grid[y].length; x++) {
        if (!colors[grid[y][x]]) continue;
        context.fillStyle = colors[grid[y][x]];
        context.fillRect(left + x * 2, top + y * 2, 2, 2);
      }
    }
  }
  // Called from drawThingOnCanvas. Returns true when it has drawn the whole enemy.
  window.drawIndiaPlayer = function(context, me) {
    return window.AutoRide.draw(context, me, tickCount);
  };
  window.drawIndiaEnemy = function(context, me) {
    var kind = (STAGE_META[currentLocationIndex] || {}).kind;
    if (kind === "goa") {
      context.drawImage(getCrabCanvas(), Math.round(me.left), Math.round(me.top));
      return true;
    }
    return false;
  };
  window.drawIndiaCostume = function(context, me) {
    var art = costumeArt[(STAGE_META[currentLocationIndex] || {}).kind];
    if (art) paintGrid(context, art.rows, art.colors, Math.round(me.left), Math.round(me.top) + art.top * 2);
  };

  function applyPortfolioSprites() {
    if (window.THEME !== "india" || !window.library || !window.library.sprites || !window.IndiaSprites) return;
    var chars = window.library.sprites.characters || {};
    var solids = window.library.sprites.solids || {};
    var scenery = window.library.sprites.scenery || {};
    var isrc = window.IndiaSprites;

    // 1. Coin: gold one-rupee coin, 10x14 (the engine needs exactly this size)
    var coinPal = [0, 22, 25, 30, 23];
    var coinFront = compileFixed(coinPal, [
      "...1111...",
      "..122221..",
      ".12222221.",
      ".12111121.",
      "1222212221",
      "1221111221",
      "1222212221",
      "1221122221",
      "1222122221",
      "1222212221",
      ".12222121.",
      ".13333331.",
      "..133331..",
      "...1111..."
    ]);
    var coinTurn = compileFixed(coinPal, [
      "....11....",
      "...1221...",
      "..122231..",
      "..122231..",
      "..124231..",
      "..124231..",
      "..124231..",
      "..124231..",
      "..124231..",
      "..124231..",
      "..122231..",
      "..122231..",
      "...1331...",
      "....11...."
    ]);
    var coinEdge = compileFixed(coinPal, [
      "....11....",
      "....11....",
      "...1231...",
      "...1231...",
      "...1231...",
      "...1231...",
      "...1231...",
      "...1231...",
      "...1231...",
      "...1231...",
      "...1231...",
      "...1231...",
      "....11....",
      "....11...."
    ]);
    if (chars.Coin && coinFront && coinTurn && coinEdge) {
      chars.Coin = {
        normal: {
          normal: { normal: coinFront, two: coinTurn, three: coinEdge },
          Underworld: { normal: coinFront, two: coinTurn, three: coinEdge }
        },
        anim: { normal: coinFront, anim2: coinTurn, anim3: coinEdge, anim4: coinTurn }
      };
    }

    // 2. Hero: the original Mario with a gamchha. The original enemies stay as they are.
    dressMario(chars.Player);
    // In Mumbai the engine uses its teal underground Goomba; use the normal brown one instead.
    if (chars.Goomba && chars.Goomba.normal) {
      chars.Goomba.Underworld = chars.Goomba.normal;
    }

    // 7. Block -> Turmeric-yellow ? block with lotus corner border + plain terracotta used block
    var qBlockRows1 = [
      "1111111111111111",
      "1422222222222241",
      "1242211111122421",
      "1222113333112221",
      "1222133113312221",
      "1222131221312221",
      "1222111223312221",
      "1222222133122221",
      "1222222131122221",
      "1222222111222221",
      "1222222131222221",
      "1222222131222221",
      "1222222111222221",
      "1242222222222421",
      "1422222222222241",
      "1111111111111111"
    ];
    var qBlockRows2 = [
      "1111111111111111",
      "1322222222222231",
      "1232211111122321",
      "1222114444112221",
      "1222144114412221",
      "1222141221412221",
      "1222111224412221",
      "1222222144122221",
      "1222222141122221",
      "1222222111222221",
      "1222222141222221",
      "1222222141222221",
      "1222222111222221",
      "1232222222222321",
      "1322222222222231",
      "1111111111111111"
    ];
    var usedBlockRows = [
      "1111111111111111",
      "1222222222222221",
      "1232222222222321",
      "1222222222222221",
      "1222222222222221",
      "1222222222222221",
      "1222222222222221",
      "1222222222222221",
      "1222222222222221",
      "1222222222222221",
      "1222222222222221",
      "1222222222222221",
      "1222222222222221",
      "1232222222222321",
      "1222222222222221",
      "1111111111111111"
    ];
    var qb1 = compileFixed([0, 22, 30, 23, 27], qBlockRows1); // turmeric, cream ?, chilli lotus corners
    var qb2 = compileFixed([0, 22, 25, 23, 28], qBlockRows2) || qb1;
    var qbU = compileFixed([0, 22, 24, 23, 27], qBlockRows1) || qb1;
    var qbUsed = compileFixed([0, 22, 28, 29], usedBlockRows);
    if (qb1 && qbUsed && solids.Block) {
      solids.Block = {
        normal: {
          used: qbUsed,
          normal: { normal: qb1, two: qb2, three: qb1 }
        },
        Underworld: {
          used: qbUsed,
          normal: { normal: qbU, two: qb2, three: qbU }
        },
        Castle: {
          used: qbUsed,
          normal: { normal: qbU, two: qb2, three: qbU }
        }
      };
    }

    // 8. Brick -> Terracotta carved flower (jali pattern) + matching shard
    if (isrc.jaliBrick && solids.Brick) {
      var jbO = decodeRemappedWith(isrc.jaliBrick.normal, [0, 22, 28, 24]);
      var jbU = decodeRemappedWith(isrc.jaliBrick.normal, [0, 22, 29, 24]) || jbO;
      var jbC = decodeRemappedWith(isrc.jaliBrick.normal, [0, 22, 28, 25]) || jbO;
      if (jbO) {
        solids.Brick = {
          normal: { normal: jbO, used: qbUsed || jbO },
          Underworld: { normal: jbU, used: qbUsed || jbU },
          Castle: { normal: jbC, used: qbUsed || jbC },
          Alt2: { normal: jbO, used: qbUsed || jbO }
        };
      }
      if (isrc.jaliBrick.shard && chars.BrickShard) {
        var jsO = decodeRemappedWith(isrc.jaliBrick.shard, [0, 22, 28, 24]);
        if (jsO) {
          chars.BrickShard.Overworld = jsO;
          chars.BrickShard.Underworld = jsO;
          chars.BrickShard.Castle = jsO;
        }
      }
    }

    // 9. Flag -> the Indian national flag
    var tiranga = compileFixed([0, 22, 26, 34, 31, 33], [
      "1111111111111111",
      "1222222222222221",
      "1222222222222221",
      "1222222222222221",
      "1333335553333331",
      "1333335353333331",
      "1333335553333331",
      "1444444444444441",
      "1444444444444441",
      "1444444444444441",
      "1111111111111111",
      "................",
      "................",
      "................",
      "................",
      "................"
    ]);
    if (tiranga && scenery.Flag) {
      scenery.Flag = { normal: tiranga, Alt: tiranga, Alt2: tiranga };
    }

    // 9b. Sandstone floor and the palace gate, drawn in mathura-art.js
    if (solids.Floor) solids.Floor.normal = window.MathuraArt.toSprite("floor");
    if (scenery.Castle) scenery.Castle = window.MathuraArt.toSprite("gate");

    // 10. Clear sprite cache for all updated prefixes
    if (window.library.cache) {
      Object.keys(window.library.cache).forEach(function(k) {
        if (/^(Player|Goomba|DeadGoomba|Koopa|Shell|Pirhana|Coin|Mushroom|Fireball|Block|Brick|BrickShard|Flag|Castle|Floor) /.test(k)) {
          delete window.library.cache[k];
        }
      });
    }
  }

  // ---------------------------------------------------------------------------
  // PART 3: FLOATING SCORES
  // ---------------------------------------------------------------------------
  window.addIndiaScoreFloat = function(label, left, top) {
    floatingScores.push({
      label: String(label).toUpperCase(),
      x: Math.round(left + 16),
      y: Math.round(top - 8),
      ticks: 49
    });
  };

  // ---------------------------------------------------------------------------
  // PART 4: BACKGROUNDS (see mathura-art.js and cities-art.js)
  // ---------------------------------------------------------------------------
  // Fish that leap over the bridges of the Experience level, as in the original 2-3.
  // Slower than the original so the four story blocks stay reachable.
  var FISH_ZONE = { from: 850, to: 1210 };
  function leapFish(scrollX) {
    if (window.paused || !window.player || !window.player.alive || tickCount % 75) return;
    var x = (window.player.left + scrollX) / window.unitsize;
    if (x < FISH_ZONE.from || x > FISH_ZONE.to) return;
    var fish = window.ObjectMaker.make("CheepCheep", { red: true });
    var side = Math.floor(tickCount / 75) % 3;
    window.addThing(fish, window.player.left + [-40, 60, 110][side] * window.unitsize, 470);
    fish.xvel = [1.4, 0.4, -1.2][side] * window.unitsize / 4;
    fish.yvel = -window.unitsize * 1.9;
    fish.movement = function(me) {
      window.shiftVert(me, me.yvel);
      me.yvel += window.unitsize / 55;
      if (me.top > 480) me.alive = false;
    };
  }

  window.drawIndiaBackground = function(context) {
    if (window.THEME !== "india") return;
    tickCount++;
    var cv = context.canvas;
    var w = cv.width;
    var meta = STAGE_META[currentLocationIndex] || STAGE_META[0];
    var scrollX = (window.gamescreen && window.gamescreen.left) ? window.gamescreen.left : worldScrollOffset;

    var view = {
      width: w, tick: tickCount, still: reducedMotion, paused: !!window.paused,
      playerX: window.player ? window.player.left + scrollX : -9999
    };
    window.AutoRide.update(window.player);

    if (window.CitiesArt[meta.kind]) window.CitiesArt[meta.kind](context, scrollX, view);
    if (meta.kind === "jaipur") leapFish(scrollX);
    // Keep Naveen below score row in underwater stage
    if (meta.kind === "goa" && window.player && window.player.top < 48) {
      window.player.top = 48;
      if (window.player.yvel < 0) window.player.yvel = 0;
    }
    if (meta.kind === "palace") {
      window.FinalBoss.update();
      // The boss needs the space where the SKIP button sits
      var skip = document.getElementById("btn_india_skip");
      if (skip) skip.style.visibility = scrollX > 1300 ? "hidden" : "";
    }
    if (window.CitiesArt[meta.kind]) return;
    if (meta.kind === "themes") {
      window.MathuraArt.drawRoom(context, scrollX, w);
      return;
    }

    // Main Road (MATHURA), drawn in mathura-art.js
    window.MathuraArt.drawRoad(context, scrollX, view);
  };

  // ---------------------------------------------------------------------------
  // PART 1 & 3 & 4 & 5 & 6: CANVAS OVERLAYS HOOK (END OF refillCanvas)
  // ---------------------------------------------------------------------------
  window.drawIndiaOverlays = function(context) {
    if (window.THEME !== "india" || window.onTitleScreen) return;
    var cv = context.canvas;
    var meta = STAGE_META[currentLocationIndex] || STAGE_META[0];
    var now = Date.now();

    // 1. KADAK CHAI label + 2-frame blocky steam above Mushroom (in scenery or characters)
    var lists = [window.scenery || [], window.characters || []];
    for (var li = 0; li < lists.length; li++) {
      var arr = lists[li];
      for (var i = 0; i < arr.length; i++) {
        var t = arr[i];
        if (t && t.title === "Mushroom" && !t.hidden && t.right > 0 && t.left < cv.width) {
          var cx = Math.round((t.left + t.right) / 2);
          var steamShift = Math.floor(tickCount / 15) % 2 === 0 ? 0 : 2;
          context.fillStyle = "#FFFFFF";
          for (var s = -8; s <= 8; s += 8) {
            context.fillRect(cx + s + steamShift, Math.round(t.top - 10), 2, 6);
            context.fillRect(cx + s - steamShift, Math.round(t.top - 18), 2, 6);
          }
          drawIndiaLabel(context, "KADAK CHAI", cx, t.top - 22, { size: 16 });
        }
      }
    }

    // 2. Funny block signs + infoKey block labels
    var solids = window.solids || [];
    var nearestInfo = null;
    if (getCanvasScale() < 0.6 && window.player) {
      solids.forEach(function(s) {
        if (!s || !s.infoKey || openedInfoKeys[s.infoKey]) return;
        if (!nearestInfo || Math.abs(s.left - window.player.left) < Math.abs(nearestInfo.left - window.player.left)) nearestInfo = s;
      });
    }
    for (var si = 0; si < solids.length; si++) {
      var b = solids[si];
      if (!b || b.right < 0 || b.left > cv.width) continue;
      if (b.funnyLabel && b.funnyTicks > 0) {
        if (!window.paused) b.funnyTicks--;
        drawIndiaLabel(context, b.funnyLabel, (b.left + b.right) / 2, b.top - 14, { size: 16, bg: "#1A0F0A", border: "#FFB300" });
      }
      if (b.infoKey && INFO_CONTENT[b.infoKey] && !openedInfoKeys[b.infoKey] && (!nearestInfo || nearestInfo === b)) {
        drawIndiaLabel(context, INFO_CONTENT[b.infoKey].label, (b.left + b.right) / 2, b.top - 10, { size: 16, clamp: false });
      }
    }

    // 3. Entrance & Exit Pipe signs on Main Road
    if (meta.kind === "road") {
      var gsLeft = (window.gamescreen && window.gamescreen.left) ? window.gamescreen.left : 0;
      var u = window.unitsize || 4;
      // A sign belongs to its pipe: it appears with the pipe and never slides along the screen edge
      ENTRANCE_PIPES.forEach(function(p) {
        var screenX = Math.round(p.x * u - gsLeft + 32);
        if (screenX < 0 || screenX > cv.width) return;
        drawIndiaLabel(context, p.title, screenX, 236, p.secret
          ? { size: 16, clamp: false, bg: "#FFB300", border: "#1A0F0A", color: "#1A0F0A", shadow: "#FFE08A" }
          : { size: 16, clamp: false, bg: "#7A1F1F", border: "#FFB300", color: "#FFF1D0" });
        drawPipeArrow(context, screenX, (window.map_settings.floor - p.height) * u);
      });
      // Players know the flag is the end and run for it, and nobody can walk back to a missed pipe
      var playerX = window.player ? (window.player.left + gsLeft) / u : 0;
      if (!secretHintShown && playerX > 1440 && playerX < 1512) {
        secretHintShown = true;
        stageBannerText = ["WAIT! THE FLAG CAN WAIT", "SECRET MISSION IN THIS PIPE"];
        stageBannerUntil = now + 4000;
      }
    }

    // 4. Palace message on entering Contact room
    if (meta.kind === "palace") {
      var elapsed = now - palaceEnteredAt;
      var lines = elapsed > 2000
        ? ["THANK YOU, NAVEEN!", "NEXT TEAM: MAYBE YOURS?", "HIRE THIS DESIGNER"]
        : ["THANK YOU, NAVEEN!", "ANOTHER OFFICE..."];
      if (window.gamescreen.left < 400) drawIndiaLabel(context, lines, cv.width / 2, 175, { size: 16, bg: "#1A0F0A", border: "#FFB300" });

      if (!palaceCelebrationShown && !infoDialogOpen && allKeysOpened(meta.keys)) {
        palaceCelebrationShown = true;
        openCelebrationDialog();
      }
      window.FinalBoss.draw(context, tickCount, reducedMotion);
    }

    if (meta.kind === "themes") {
      THEME_PIPES.forEach(function(p) {
        drawIndiaLabel(context, p.title, (p.x + 8) * (window.unitsize || 4) - window.gamescreen.left, 304, { size: 16, clamp: false, bg: "#7A1F1F", border: "#FFB300", color: "#FFF1D0" });
      });
    }

    // 5. Floating Score Text
    drawChappalHits(context);
    for (var fi = floatingScores.length - 1; fi >= 0; fi--) {
      var fs = floatingScores[fi];
      drawIndiaLabel(context, fs.label, fs.x, fs.y, { size: 16 });
      if (!window.paused) {
        fs.y -= 1;
        fs.ticks--;
        if (fs.ticks <= 0) floatingScores.splice(fi, 1);
      }
    }

    // 6. Stage Progress in bottom-right corner
    if (meta.keys && meta.keys.length) {
      var opened = meta.keys.filter(function(k) { return !!openedInfoKeys[k]; }).length;
      // Thumbs cover the bottom right corner on touch screens, so the count moves to the middle
      var storyX = window.matchMedia("(hover: none) and (pointer: coarse)").matches ? cv.width / 2 : cv.width - 120;
      drawIndiaLabel(context, "STORY " + opened + "/" + meta.keys.length, storyX, cv.height - 16, { size: 16, bg: "#1A0F0A" });
    }

    // 7. Intro / Stage Banner / Death Line
    if (deathLineUntil > now && deathLineText) {
      drawIndiaLabel(context, deathLineText, cv.width / 2, cv.height / 2, { size: 24, bg: "#7A1F1F", border: "#FFB300" });
    } else if (stageBannerUntil > now && stageBannerText) {
      drawIndiaLabel(context, stageBannerText, cv.width / 2, meta.kind === "themes" ? 98 : Array.isArray(stageBannerText) ? 156 : getCanvasScale() < 0.6 ? 250 : window.isPhoneScreen() ? 156 : 130, { size: 16, bg: "#1A0F0A", border: "#FFB300" });
    } else if (introBannerUntil > now && meta.kind === "road") {
      drawIndiaLabel(context, "ENTER THE PIPES TO KNOW ME", cv.width / 2, 128, { size: 16, bg: "#1A0F0A", border: "#FFB300" });
    }
  };

  // A bouncing arrow over the mouth of a pipe. It steps aside while Naveen stands on the pipe.
  function drawPipeArrow(context, x, pipeTop) {
    var me = window.player;
    if (me && me.right > x - 32 && me.left < x + 32) return;
    var y = Math.round(pipeTop - 42 + (reducedMotion ? 0 : Math.floor(tickCount / 12) % 3 * 4));
    [["#1A0F0A", 2], ["#FFD54A", 0]].forEach(function(layer) {
      var o = layer[1];
      context.fillStyle = layer[0];
      context.fillRect(x - 4 - o, y - o, 8 + o * 2, 12 + o * 2);
      for (var i = 0; i < 6; i++) context.fillRect(x - 12 + i * 2 - o, y + 12 + i * 2 - o, 24 - i * 4 + o * 2, 2 + o * 2);
    });
  }

  function allKeysOpened(keys) {
    if (!keys || !keys.length) return false;
    return keys.every(function(k) { return !!openedInfoKeys[k]; });
  }

  // ---------------------------------------------------------------------------
  // PART 4.2, 4.3 & 4.6: ENGINE WRAPPERS (setLocation, handleEndLevel, death)
  // ---------------------------------------------------------------------------
  function installEngineHooks() {
    if (window.MapsManager && !window.MapsManager.__indiaPortfolioWrapped) {
      var origSetLocation = window.MapsManager.setLocation;
      window.MapsManager.setLocation = function(l) {
        if (typeof l === "string" && l.indexOf("theme:") === 0) {
          var theme = l.slice(6);
          if (theme !== "road") {
            (window.parent && window.parent !== window ? window.parent : window).location.href = "/?theme=" + theme;
            return;
          }
          l = 0;
        }
        var idx = typeof l === "number" ? l : 0;
        var mapObj = window.MapsManager.getMap ? window.MapsManager.getMap() : null;
        var loc = (typeof l === "number" && mapObj && mapObj.locations) ? mapObj.locations[l] : l;
        if (window.map_settings) {
          window.map_settings.underwater = !!(loc && loc.area && loc.area.underwater);
        }
        currentLocationIndex = idx;
        if (idx === 0 || idx === 2 || idx === 4 || idx === 6 || idx === 8) {
          lastRoadCheckpoint = idx;
        }
        var meta = STAGE_META[idx] || STAGE_META[0];
        if (window.StatsHolder && window.StatsHolder.set) {
          window.StatsHolder.set("world", meta.city);
        }
        floatingScores = [];
        chappalHits = [];
        stageBannerText = meta.title;
        stageBannerUntil = meta.kind === "palace" ? 0 : Date.now() + 2000;
        if (meta.kind === "road" && idx === 0 && !window.onTitleScreen && !introBannerUntil) {
          introBannerUntil = Date.now() + 6000;
        }
        // A new run, or a new life before the pipe, gets the hint again
        if (meta.kind === "road") secretHintShown = idx === 8;
        if (meta.kind === "palace") {
          palaceEnteredAt = Date.now();
          window.FinalBoss.reset();
        }
        updateStageButtons();
        window.map_settings.canGoBack = false;
        var moved = origSetLocation.call(window.MapsManager, l);
        if (meta.kind === "themes") {
          // Every pipe is there from the start, and none disappears when it is passed
          window.MapsManager.spawnMap(9999);
          window.map_settings.canGoBack = true;
        }
        // The ledge before the boss bridge is 24 units above the palace floor
        if (idx === 11) window.setBottom(window.player, (window.map_settings.floor - 24) * window.unitsize);
        return moved;
      };
      window.MapsManager.__indiaPortfolioWrapped = true;
    }

    // Override end of main road to enter the Palace (location 9)
    window.handleEndLevel = function() {
      if (window.THEME === "india" && window.MapsManager) {
        window.IndiaWorlds.levelDone(function() { window.MapsManager.setLocation(9); });
      }
    };

    // Death respawn hooks (no Game Over!)
    window.onIndiaPlayerDeath = function() {
      respawnLocation = STAGE_META[currentLocationIndex].kind === "road" ? lastRoadCheckpoint : currentLocationIndex;
      // Losing to the boss puts Mario back just before the bridge
      if (currentLocationIndex === 9 && (window.gamescreen.left + window.player.left) / window.unitsize > 528) respawnLocation = 11;
      deathLineText = DEATH_LINES[Math.floor(Math.random() * DEATH_LINES.length)];
      deathLineUntil = Date.now() + 1500;
      window.IndiaWorlds.died();
    };

    window.restoreIndiaCheckpoint = function() {
      if (window.MapsManager) {
        window.MapsManager.setLocation(respawnLocation);
        window.IndiaWorlds.respawned();
      }
    };

    // Hook blockBump to open infoKey panels & funny ATM coins
    var prevBump = window.blockBump;
    if (prevBump && !prevBump.__indiaInfoWrapped) {
      var wrappedBump = function(me, character) {
        prevBump.call(this, me, character);
        if (window.THEME !== "india" || !me) return;
        if (me.infoKey && INFO_CONTENT[me.infoKey]) {
          openedInfoKeys[me.infoKey] = true;
          openInfoDialog(me.infoKey);
          openContactLink(INFO_CONTENT[me.infoKey]);
          var meta = STAGE_META[currentLocationIndex];
          if (meta && meta.keys && allKeysOpened(meta.keys) && !stageShabashShown[currentLocationIndex]) {
            stageShabashShown[currentLocationIndex] = true;
            window.addIndiaScoreFloat("SHABASH!", me.left, me.top - 16);
          }
        }
      };
      wrappedBump.__indiaInfoWrapped = true;
      window.blockBump = wrappedBump;
    }

    applyPortfolioSprites();
  }

  // ---------------------------------------------------------------------------
  // PART 4.5 & PART 5: HTML DIALOGS (Info Panel, MAP Quick Travel, SHABASH!)
  // ---------------------------------------------------------------------------
  function ensureStyles() {
    if (document.getElementById("india_portfolio_styles")) return;
    var st = document.createElement("style");
    st.id = "india_portfolio_styles";
    st.textContent = [
      ".ip-btn{min-height:44px;padding:8px 14px;background:#7A1F1F;color:#FFF1D0;border:2px solid #FFB300;font-family:'Press Start 2P',monospace;font-size:11px;line-height:1.5;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;text-align:center;box-sizing:border-box}",
      ".ip-btn:hover,.ip-btn:focus-visible{background:#FFB300;color:#1A0F0A;outline:2px solid #FFFFFF}",
      ".ip-btn-alt{background:#1A0F0A;border-color:#FFF1D0}",
      "dialog.ip-dialog.india-dialog{background:#FFF3D6;color:#1C1430;border:4px solid #1C1430;padding:0;width:calc(100vw - 32px);max-width:660px;max-height:88dvh;overflow-y:auto;box-shadow:inset 0 0 0 3px #FFFFFF,0 -4px 0 -0px #FFC928,0 4px 0 0 #FFC928,-4px 0 0 0 #FFC928,4px 0 0 0 #FFC928;text-align:left;box-sizing:border-box}",
      "dialog.ip-dialog.india-dialog[open]{display:block}",
      ".ip-head{position:sticky;top:0;z-index:1;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:6px 6px 6px 16px;background:var(--ip-city,#B3202C);color:#FFFFFF;border-bottom:4px solid #1C1430;font-size:11px;line-height:1.5}",
      ".ip-x{flex:none;width:44px;height:44px;padding:0;background:#FFC928;color:#1C1430;border:3px solid #1C1430;box-shadow:inset 2px 2px 0 #FFF29A,inset -2px -2px 0 #E8901C;font:12px 'Press Start 2P',monospace;cursor:pointer}",
      ".ip-main{display:grid;gap:20px;padding:20px}",
      ".ip-main.has-pic{grid-template-columns:240px minmax(0,1fr)}",
      ".ip-pic{display:block;width:100%;aspect-ratio:8/5;object-fit:cover;object-position:center top;image-rendering:pixelated;border:4px solid #1C1430;box-sizing:border-box;box-shadow:4px 4px 0 #E5C894}",
      "img.ip-pic{image-rendering:auto}",
      "img.ip-pic.is-face{aspect-ratio:1}",
      "img.ip-pic.is-logo{object-fit:contain;object-position:center;padding:14px;background:#FFFFFF}",
      ".ip-dialog h2{margin:0 0 12px;font:16px/1.5 'Press Start 2P',monospace;color:#1C1430;overflow-wrap:break-word}",
      ".ip-dialog p{margin:0;font:16px/1.55 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#1C1430;overflow-wrap:break-word}",
      ".ip-tags{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}",
      ".ip-tags span{padding:5px 7px 4px;background:#1F5FA8;color:#FFFFFF;font-size:9px;line-height:1.3}",
      ".ip-facts{margin:14px 0 0;border-top:2px solid #E5C894}",
      ".ip-facts div{display:grid;grid-template-columns:84px minmax(0,1fr);gap:8px;align-items:baseline;padding:8px 0;border-bottom:2px solid #E5C894}",
      ".ip-facts dt{font-size:9px;color:#8A3A20}",
      ".ip-facts dd{margin:0;font:15px/1.4 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}",
      ".ip-row{display:flex;flex-wrap:wrap;gap:12px;padding:0 20px 20px}",
      ".ip-dialog .ip-btn{flex:1 1 150px;min-height:48px;background:#D8282C;color:#FFFFFF;border:3px solid #1C1430;box-shadow:inset 3px 3px 0 #FF8078,inset -3px -3px 0 #981820}",
      ".ip-dialog .ip-btn-alt{background:#FFFFFF;color:#1C1430;box-shadow:inset -3px -3px 0 #E5C894}",
      ".ip-dialog .ip-btn:hover,.ip-dialog .ip-btn:focus-visible,.ip-x:hover,.ip-x:focus-visible{background:#FFC928;color:#1C1430;box-shadow:inset 3px 3px 0 #FFF29A,inset -3px -3px 0 #E8901C;outline:3px solid #1F5FA8;outline-offset:1px}",
      ".ip-dialog::backdrop{background:rgba(16,12,40,0.72)}",
      ".ip-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}",
      ".ip-list{display:grid;gap:20px}",
      ".ip-list>div+div{border-top:2px solid #E5C894;padding-top:20px}",
      ".ip-list h2{font-size:12px;margin-bottom:8px}",
      ".ip-skip-btn{position:fixed;right:12px;top:calc(var(--hud-h,44px) + 64px);z-index:120;min-height:40px;padding:6px 10px;font-size:9px}",
      "@media (max-width:767px) and (orientation:portrait){.ip-skip-btn{top:auto;bottom:calc(max(18px,var(--safe-bottom,0px)) + 150px)}}",
      "@media (max-height:500px){.ip-skip-btn{top:44px;right:auto;left:50%;transform:translateX(-50%)}}",
      "@media(max-width:600px){.ip-main.has-pic{grid-template-columns:1fr}.ip-main{padding:16px;gap:16px}.ip-row{padding:0 16px 16px}img.ip-pic.is-face{width:160px}.ip-dialog h2{font-size:14px}}",
      "@media(max-width:400px){.ip-main:not(.has-pic) .ip-grid{grid-template-columns:1fr}}",
      // The case study: a wide panel to read, with the way back always in sight
      "dialog.ip-dialog.is-case{max-width:920px;overscroll-behavior:contain}",
      ".is-case .ip-main{padding:28px 32px 40px}",
      ".is-case .ip-row{position:sticky;bottom:0;z-index:1;padding:12px 32px;background:#FFF3D6;border-top:4px solid #1C1430}",
      ".is-case .ip-row .ip-btn{flex:0 1 auto;padding:8px 20px}",
      ".ip-case{display:grid;gap:36px;outline:none}",
      ".ip-case h2{margin:0;font-size:20px;text-wrap:balance}",
      ".ip-case h3{margin:0 0 14px;font:13px/1.6 'Press Start 2P',monospace;color:#8A2430;text-wrap:balance}",
      ".ip-case img{display:block;width:100%;height:auto;border:4px solid #1C1430;box-sizing:border-box;box-shadow:4px 4px 0 #E5C894}",
      ".ip-case .ip-lead{font-size:19px}",
      ".ip-case .ip-lead,.ip-case section>p,.ip-case section>ul{max-width:68ch}",
      ".ip-case ul{margin:12px 0 0;padding:0;list-style:none;display:grid;gap:8px;font:16px/1.5 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}",
      ".ip-case h3+ul{margin-top:0}",
      ".ip-case ul li{position:relative;padding-left:22px}",
      ".ip-case ul li::before{content:'';position:absolute;left:0;top:7px;width:10px;height:10px;box-sizing:border-box;background:#FFC928;border:2px solid #1C1430}",
      ".ip-case .ip-facts{margin:0}",
      ".ip-case .ip-row-links{display:flex;flex-wrap:wrap;gap:12px}",
      ".ip-case .ip-row-links .ip-btn{flex:0 1 auto;padding:8px 18px}",
      ".ip-steps{margin:16px 0 0;padding:0;list-style:none;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}",
      "h3+.ip-steps{margin-top:0}",
      ".ip-steps li{padding:14px 16px;background:#FFFFFF;border:3px solid #1C1430;font:15px/1.5 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}",
      ".ip-steps b{display:block;margin:0 0 6px;font-size:16px;line-height:1.35}",
      ".ip-steps li:last-child:nth-child(odd){grid-column:1/-1}",
      ".ip-shots{display:grid;grid-template-columns:minmax(0,1fr);gap:20px}",
      ".ip-tiles{display:grid;grid-template-columns:repeat(var(--tiles),minmax(0,1fr));gap:20px}",
      ".ip-tiles img{aspect-ratio:16/10;object-fit:cover;object-position:center top}",
      ".ip-case ul.ip-tools b{display:block}",
      ".ip-shots figure,.ip-video{margin:0}",
      ".ip-video{margin:24px 0}.ip-video video{display:block;width:100%;height:auto;background:#000}",
      ".ip-shots figcaption,.ip-video figcaption{margin:10px 0 0;font:15px/1.4 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}",
      "@media(max-height:500px){.is-case .ip-row{position:static}}",
      "@media(max-width:600px){.is-case .ip-main{padding:20px 16px 28px}.is-case .ip-row{padding:12px 16px}.ip-case h2{font-size:16px}.ip-steps{grid-template-columns:1fr}.ip-tiles{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:12px}.ip-tiles figure{flex:0 0 74%;scroll-snap-align:start}}"
    ].join("");
    document.head.appendChild(st);
  }

  function pauseForDialog() {
    prevFocusEl = document.activeElement;
    infoDialogOpen = true;
    if (typeof window.pause === "function") {
      window.pause(false);
    } else {
      window.paused = true;
    }
    if (window.nokeys !== undefined) window.nokeys = 1;
  }

  function resumeFromDialog() {
    infoDialogOpen = false;
    if (typeof window.unpause === "function") {
      window.unpause();
    } else {
      window.paused = false;
    }
    if (window.nokeys !== undefined) window.nokeys = 0;
    if (window.keys) {
      Object.keys(window.keys).forEach(function(k) { window.keys[k] = 0; });
    }
    if (window.player && window.player.keys) {
      Object.keys(window.player.keys).forEach(function(k) { window.player.keys[k] = 0; });
    }
    if (prevFocusEl && typeof prevFocusEl.focus === "function") {
      try { prevFocusEl.focus(); } catch (e) {}
    }
  }

  var CITY_COLORS = { road: "#C04A28", mumbai: "#8A2430", jaipur: "#B8386C", delhi: "#1F5FA8", goa: "#14746C", palace: "#8A2430", themes: "#33285F" };

  // options: head (small line in the top bar), pic (picture html), onClose
  function showModal(id, title, bodyHtml, actionsHtml, options) {
    ensureStyles();
    var existing = document.getElementById(id);
    if (existing) existing.remove();
    var dlg = document.createElement("dialog");
    dlg.id = id;
    var opts = options || {};
    dlg.className = "ip-dialog india-dialog" + (opts.reading ? " is-case" : "");
    dlg.setAttribute("aria-label", title);
    dlg.style.setProperty("--ip-city", CITY_COLORS[(STAGE_META[currentLocationIndex] || STAGE_META[0]).kind]);
    dlg.innerHTML =
      "<div class='ip-head'><span>" + (opts.head || title) + "</span>" +
        "<button type='button' class='ip-x' data-close aria-label='Close'>X</button>" +
      "</div>" +
      "<div class='ip-main" + (opts.pic ? " has-pic" : "") + "'>" + (opts.pic || "") + "<div>" + bodyHtml + "</div></div>" +
      "<div class='ip-row'>" + actionsHtml + "</div>";
    document.body.appendChild(dlg);
    pauseForDialog();
    var closeIt = function() {
      try { dlg.close(); } catch (e) {}
      dlg.remove();
      resumeFromDialog();
      if (opts.onClose) opts.onClose();
    };
    dlg.addEventListener("close", function() {
      if (infoDialogOpen) {
        dlg.remove();
        resumeFromDialog();
        if (opts.onClose) opts.onClose();
      }
    });
    dlg.addEventListener("keydown", function(e) {
      if (opts.reading) {
        // Space and the arrows scroll the page here, and must not reach the game
        e.stopPropagation();
        if (e.key === "Escape") { e.preventDefault(); closeIt(); }
        return;
      }
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        if (e.target.tagName !== "A" && !e.target.hasAttribute("data-keep")) {
          e.preventDefault();
          closeIt();
        }
      }
    });
    dlg.querySelectorAll("[data-close]").forEach(function(b) {
      b.addEventListener("click", closeIt);
    });
    try { dlg.showModal(); } catch (e) { dlg.setAttribute("open", ""); }
    dlg.scrollTop = 0;
    return { dlg: dlg, close: closeIt };
  }

  window.showIndiaDialog = showModal;

  function itemHtml(item) {
    var html = "<h2>" + item.title + "</h2>";
    if (item.tags) html += "<div class='ip-tags'>" + item.tags.map(function(t) { return "<span>" + t + "</span>"; }).join("") + "</div>";
    html += "<p>" + item.body + "</p>";
    if (item.facts) {
      html += "<dl class='ip-facts'>" + item.facts.map(function(f) { return "<div><dt>" + f[0] + "</dt><dd>" + f[1] + "</dd></div>"; }).join("") + "</dl>";
    }
    return html;
  }

  // The case studies live in the portfolio around this frame
  function caseStudy(slug) {
    try { return (window.parent.NAVEEN_CASES || {})[slug] || null; } catch (e) { return null; }
  }

  function esc(text) {
    return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/'/g, "&#39;").replace(/"/g, "&quot;");
  }

  function caseHtml(c) {
    var list = function(items) { return "<ul>" + items.map(function(t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>"; };
    var steps = function(items) { return "<ol class='ip-steps'>" + items.map(function(s) { return "<li><b>" + esc(s[0]) + "</b>" + esc(s[1]) + "</li>"; }).join("") + "</ol>"; };
    var part = function(title, html) { return "<section><h3>" + esc(title) + "</h3>" + html + "</section>"; };
    // The main screens large, the rest as a row of tiles
    var shot = function(p) { return "<figure><img src='" + esc(p.src) + "' alt='' loading='lazy'><figcaption>" + esc(p.label) + "</figcaption></figure>"; };
    var shots = function(pages) {
      var tiles = pages.filter(function(p) { return !p.large; });
      return "<div class='ip-shots'>" + pages.filter(function(p) { return p.large; }).map(shot).join("") + "<div class='ip-tiles' style='--tiles:" + tiles.length + "'>" + tiles.map(shot).join("") + "</div></div>";
    };
    var h = c.header, m = h.meta;
    return "<article class='ip-case' tabindex='-1' autofocus>" +
      "<h2>" + esc(h.title) + "</h2>" +
      "<img src='" + esc(h.heroWebp) + "' alt='" + esc(h.heroAlt) + "'>" +
      "<p class='ip-lead'>" + esc(c.brief.text) + "</p>" +
      (c.links ? "<div class='ip-row-links'>" + c.links.map(function(l) { return "<a class='ip-btn' href='" + esc(l.href) + "' target='_blank' rel='noopener'>" + esc(l.label.toUpperCase()) + "</a>"; }).join("") + "</div>" : "") +
      "<dl class='ip-facts'>" + [["CLIENT", m.client], ["SERVICES", m.services], ["DATE", m.date]].map(function(f) { return "<div><dt>" + f[0] + "</dt><dd>" + esc(f[1]) + "</dd></div>"; }).join("") + "</dl>" +
      (c.video ? "<figure class='ip-video'><video controls muted playsinline preload='none' width='" + c.video.width + "' height='" + c.video.height + "' poster='" + esc(c.video.poster) + "' src='" + esc(c.video.src) + "' aria-label='" + esc(h.title + ": " + c.video.caption) + "'></video><figcaption>" + esc(c.video.caption) + "</figcaption></figure>" : "") +
      part("The challenge", "<p>" + esc(c.challenge.text) + "</p>") +
      part(c.problem.heading || "The problem", list(c.problem.items)) +
      part("Who it is for", list(c.audience.items)) +
      part(c.concept.title, "<p>" + esc(c.concept.intro) + "</p>" + steps(c.concept.steps.map(function(s) { return [s.title.replace(/:$/, ""), s.desc.charAt(0).toUpperCase() + s.desc.slice(1)]; }))) +
      part(c.process.heading || "How it was made", steps(c.process.items.map(function(p) { return [p.phase, p.detail]; }))) +
      (c.tools ? part("Made with", "<ul class='ip-tools'>" + c.tools.map(function(t) { return "<li><b>" + esc(t.name) + "</b> " + esc(t.use) + "</li>"; }).join("") + "</ul>") : "") +
      (c.changes ? part(c.changes.heading, steps(c.changes.items.map(function(x) { return [x.title, x.text]; }))) : "") +
      part(c.pagesHeading || "The pages", shots(c.pages)) +
      part("How it turned out", "<p>" + esc(c.outcome.text) + "</p>") +
      part("What I took from it", list(c.takeaways.items)) +
      "</article>";
  }

  function openCaseStudy(c) {
    showModal("ip_case_dialog", c.header.title, caseHtml(c), "<button type='button' class='ip-btn' data-close>BACK TO GAME</button>", { head: "CASE STUDY", reading: true });
  }

  function openInfoDialog(key) {
    var item = INFO_CONTENT[key];
    if (!item) return;
    var body = itemHtml(item);
    if (item.more) {
      body += "<div class='ip-grid'>" + item.more.map(function(slug) {
        return "<button type='button' class='ip-btn' data-keep data-case='" + esc(slug) + "'>" + esc(caseStudy(slug).header.title.split(",")[0].toUpperCase()) + "</button>";
      }).join("") + "</div>";
    }
    var pic = "";
    if (item.photo) {
      pic = "<img class='ip-pic" + (key === "about-1" ? " is-face" : "") + (item.isLogo ? " is-logo" : "") + "' src='" + item.photo + "' alt='" + item.alt + "'>";
    } else if (item.pic) {
      pic = "<img class='ip-pic' style='image-rendering:pixelated' src='" + window.MathuraArt.get(item.pic).canvas.toDataURL() + "' alt=''>";
    }
    var meta = STAGE_META[currentLocationIndex] || STAGE_META[0];
    var head = meta.title;
    if (meta.keys && meta.keys.indexOf(key) >= 0) head += " " + (meta.keys.indexOf(key) + 1) + "/" + meta.keys.length;
    var actions = "";
    if (item.isContact === "email") {
      actions += "<a class='ip-btn' data-keep href='mailto:naveen85pandey@gmail.com'>EMAIL ME</a>";
      actions += "<button type='button' class='ip-btn ip-btn-alt' data-keep id='ip_copy_email'>COPY EMAIL</button>";
    }
    var study = item.caseSlug && caseStudy(item.caseSlug);
    if (study) {
      actions += "<button type='button' class='ip-btn' data-keep id='ip_open_case'>VIEW CASE STUDY</button>";
    } else if (item.caseSlug) {
      // The game opened on its own, outside the portfolio: the case study page is the only way
      actions += "<a class='ip-btn' data-keep href='/work/" + item.caseSlug + "' target='_blank' rel='noreferrer'>VIEW CASE STUDY</a>";
    }
    if (item.link) {
      actions += "<a class='ip-btn' data-keep href='" + item.link + "' target='_blank' rel='noreferrer'>" + (item.linkText || "OPEN") + "</a>";
    }
    if (item.isContact) {
      actions += "<a class='ip-btn ip-btn-alt' data-keep href='/assets/Naveen_Pandey_CV.pdf' target='_blank' rel='noreferrer'>DOWNLOAD CV</a>";
    }
    actions += "<button type='button' class='ip-btn ip-btn-alt' data-close>CONTINUE</button>";
    var modal = showModal("ip_info_dialog", item.title, body, actions, { head: head, pic: pic });
    var caseBtn = modal.dlg.querySelector("#ip_open_case");
    if (caseBtn) {
      caseBtn.addEventListener("click", function() {
        modal.dlg.remove(); // the game stays paused while one panel takes the place of the other
        openCaseStudy(study);
      });
    }
    modal.dlg.querySelectorAll("[data-case]").forEach(function(btn) {
      btn.addEventListener("click", function() {
        modal.dlg.remove();
        openCaseStudy(caseStudy(btn.getAttribute("data-case")));
      });
    });
    var copyBtn = modal.dlg.querySelector("#ip_copy_email");
    if (copyBtn) {
      copyBtn.addEventListener("click", function() {
        if (navigator.clipboard) navigator.clipboard.writeText("naveen85pandey@gmail.com").catch(function() {});
        copyBtn.textContent = "COPIED!";
      });
    }
  }

  // A contact box goes straight to its link. The panel stays open behind it: the game waits
  // there, and its button still works if the browser blocks the new tab.
  function openContactLink(item) {
    if (!item.isContact) return;
    var open = function() {
      if (item.isContact === "email") window.open("mailto:naveen85pandey@gmail.com", "_self");
      else window.open(item.link, "_blank", "noopener,noreferrer");
    };
    // Phones allow a new tab only once the finger is lifted, and it is often still on JUMP here
    if (!navigator.userActivation || navigator.userActivation.isActive) return open();
    document.addEventListener("touchend", open, { once: true, capture: true });
    setTimeout(function() { document.removeEventListener("touchend", open, true); }, 1500);
  }

  function openMapDialog() {
    ensureStyles();
    var body = "<div class='ip-grid'>" +
      "<button type='button' class='ip-btn' data-keep data-loc='1'>ABOUT ME</button>" +
      "<button type='button' class='ip-btn' data-keep data-loc='3'>EXPERIENCE</button>" +
      "<button type='button' class='ip-btn' data-keep data-loc='5'>" + (window.WORK_COMING_SOON ? "WORK (SOON)" : "WORK") + "</button>" +
      "<button type='button' class='ip-btn' data-keep data-loc='9'>CONTACT</button>" +
      "<button type='button' class='ip-btn' data-keep data-loc='10'>OTHER THEMES</button>" +
      "<button type='button' class='ip-btn ip-btn-alt' data-keep data-loc='0'>BACK TO ROAD</button>" +
    "</div>" +
    "<p style='margin:22px 0 12px;font:10px/1.6 \"Press Start 2P\",\"Press Start\",monospace;text-align:center'>OR LEAVE THE GAME AND SEE ME AS</p><div class='ip-grid'>" +
      [["editorial", "FUTURISTIC"], ["windows98", "WINDOWS 98"], ["designfile", "DESIGN FILE"], ["scroll3d", "3D SCROLL"]].map(function(t) {
        return "<button type='button' class='ip-btn' data-keep data-theme='" + t[0] + "'>" + t[1] + "</button>";
      }).join("") +
    "</div>";
    var modal = showModal("ip_map_dialog", "WHERE TO, BOSS?", body, "<button type='button' class='ip-btn ip-btn-alt' data-close>CLOSE</button>");
    modal.dlg.querySelectorAll("[data-theme]").forEach(function(btn) {
      btn.addEventListener("click", function() {
        (window.parent || window).location.href = "/?theme=" + btn.getAttribute("data-theme");
      });
    });
    modal.dlg.querySelectorAll("[data-loc]").forEach(function(btn) {
      btn.addEventListener("click", function() {
        var target = parseInt(btn.getAttribute("data-loc"), 10);
        modal.close();
        // Picked from the title screen: start the game first so the title goes away
        if (window.onTitleScreen && window.startIndiaGame) window.startIndiaGame();
        if (window.MapsManager) window.MapsManager.setLocation(target);
      });
    });
  }
  window.openIndiaMapDialog = openMapDialog;

  function openCelebrationDialog() {
    var body = "<p>YOU FINISHED MY PORTFOLIO. NOW LET'S BUILD SOMETHING TOGETHER.</p>";
    var actions =
      "<a class='ip-btn' data-keep href='mailto:naveen85pandey@gmail.com'>EMAIL NAVEEN</a>" +
      "<a class='ip-btn ip-btn-alt' data-keep href='https://linkedin.com/in/naveen-pandey85/' target='_blank' rel='noreferrer'>LINKEDIN</a>" +
      "<a class='ip-btn ip-btn-alt' data-keep href='/assets/Naveen_Pandey_CV.pdf' target='_blank' rel='noreferrer'>DOWNLOAD CV</a>" +
      "<button type='button' class='ip-btn ip-btn-alt' data-keep id='ip_play_again'>PLAY AGAIN</button>" +
      "<button type='button' class='ip-btn' data-keep id='ip_back_road'>BACK TO ROAD</button>";
    var modal = showModal("ip_shabash_dialog", "SHABASH!", body, actions);
    var again = modal.dlg.querySelector("#ip_play_again");
    if (again) again.addEventListener("click", function() {
      modal.close();
      palaceCelebrationShown = false;
      openedInfoKeys = {};
      if (window.MapsManager) window.MapsManager.setLocation(0);
    });
    var back = modal.dlg.querySelector("#ip_back_road");
    if (back) back.addEventListener("click", function() {
      modal.close();
      if (window.MapsManager) window.MapsManager.setLocation(0);
    });
  }

  function openSkipReadAll() {
    var meta = STAGE_META[currentLocationIndex];
    if (!meta || !meta.keys) return;
    var html = meta.keys.map(function(k) {
      var item = INFO_CONTENT[k];
      if (!item) return "";
      openedInfoKeys[k] = true;
      return "<div>" + itemHtml(item) + "</div>";
    }).join("");
    showModal("ip_skip_dialog", meta.city + " - FULL SUMMARY", "<div class='ip-list'>" + html + "</div>", "<button type='button' class='ip-btn' data-close>CONTINUE</button>");
  }

  function updateStageButtons() {
    ensureStyles();
    // 1. Add MAP button next to PAUSE in HUD
    var hud = document.getElementById("hud_buttons");
    if (hud && !document.getElementById("btn_india_map")) {
      var mapBtn = document.createElement("button");
      mapBtn.id = "btn_india_map";
      mapBtn.type = "button";
      mapBtn.className = "ip-btn";
      mapBtn.style.minHeight = "30px";
      mapBtn.style.padding = "4px 8px";
      mapBtn.style.fontSize = "9px";
      mapBtn.textContent = "MAP";
      mapBtn.addEventListener("click", openMapDialog);
      hud.appendChild(mapBtn);
    }

    // 2. SKIP: READ ALL button inside each city stage
    var meta = STAGE_META[currentLocationIndex];
    var skipBtn = document.getElementById("btn_india_skip");
    if (meta && meta.keys && meta.keys.length) {
      if (!skipBtn) {
        skipBtn = document.createElement("button");
        skipBtn.id = "btn_india_skip";
        skipBtn.type = "button";
        skipBtn.className = "ip-btn ip-btn-alt ip-skip-btn";
        skipBtn.textContent = "SKIP: READ ALL";
        skipBtn.addEventListener("click", openSkipReadAll);
        document.body.appendChild(skipBtn);
      }
      skipBtn.style.display = "inline-flex";
      skipBtn.style.visibility = "";
    } else if (skipBtn) {
      skipBtn.style.display = "none";
    }
  }

  // Boot & continuously ensure hooks remain wired after FullScreenMario init
  function bootPortfolioWorld() {
    ensureStyles();
    installEngineHooks();
    updateStageButtons();
    // Add QUICK TOUR option on title screen if present
    var menuList = document.querySelector(".india-title-menu, #title_screen .india-btn-row");
    if (menuList && !document.getElementById("menu_opt_tour")) {
      var qt = document.createElement("button");
      qt.id = "menu_opt_tour";
      qt.type = "button";
      qt.className = "ip-btn";
      qt.textContent = "QUICK TOUR";
      qt.addEventListener("click", function() {
        var startBtn = document.getElementById("menu_opt_start");
        if (startBtn) startBtn.click();
        setTimeout(openMapDialog, 150);
      });
      menuList.appendChild(qt);
    }
  }

  // Wrap resetMapsManager so MapsManager.setLocation is wrapped the instant it is created
  var origResetMapsManager = window.resetMapsManager;
  if (typeof origResetMapsManager === "function") {
    window.resetMapsManager = function() {
      var res = origResetMapsManager.apply(this, arguments);
      installEngineHooks();
      return res;
    };
  }

  // Wrap FullScreenMario so hooks install immediately after engine boots
  var origFullScreenMario = window.FullScreenMario;
  if (typeof origFullScreenMario === "function") {
    window.FullScreenMario = function() {
      var res = origFullScreenMario.apply(this, arguments);
      bootPortfolioWorld();
      return res;
    };
  }

  window.addEventListener("DOMContentLoaded", function() {
    bootPortfolioWorld();
    setTimeout(bootPortfolioWorld, 100);
    setTimeout(bootPortfolioWorld, 500);
    setTimeout(bootPortfolioWorld, 1500);
  });
})();
