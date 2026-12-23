/* theme/india/cities-art.js */
// Mumbai, Jaipur, Delhi, Goa and the palace, in the same pixel style as mathura-art.js:
// a calm sky, one soft far layer without outlines, and a few outlined things on the ground.

(function() {
  var M = window.MathuraArt;
  var K = M.kit;
  var Art = K.Art;
  var INK = K.INK;
  var STONE = K.STONE;
  var ROSE = K.ROSE;
  var CREAM = K.CREAM;
  var GOLD = K.GOLD;
  var STEEL = K.STEEL;
  var RED = ["#FF8A7A", "#E0303A", "#B01C2C", "#74121E"];
  var GROUND = 416;

  function rect(context, x, y, w, h, color) {
    context.fillStyle = color;
    context.fillRect(Math.round(x), y, Math.round(w), h);
  }
  // Flat bands of colour with a checkered step between them: [[top, color], ...]
  function sky(context, w, bands) {
    bands.forEach(function(b, i) {
      rect(context, 0, b[0], w, 480 - b[0], b[1]);
      if (!i) return;
      context.fillStyle = b[1];
      for (var x = 0; x < w; x += 4) {
        context.fillRect(x, b[0] - 4, 2, 2);
        context.fillRect(x + 2, b[0] - 2, 2, 2);
        if (x % 8 === 0) context.fillRect(x, b[0] - 10, 2, 2);
      }
    });
  }
  function repeat(context, name, start, y, every, offset, w) {
    var c = M.get(name).canvas;
    for (var x = start - Math.round(offset) % every - every; x < w; x += every) if (x > -c.width) context.drawImage(c, x, y);
  }
  // Things that stand on the ground: [name, x in screen pixels from the start of the level]
  function props(context, list, scrollX, w) {
    list.forEach(function(p) {
      var c = M.get(p[0]).canvas;
      var x = Math.round(p[1] - scrollX);
      if (x > -c.width && x < w) context.drawImage(c, x, GROUND - c.height + 2);
    });
  }
  // Landmarks behind the action are washed with the sky colour so they stay in the background
  function haze(a, color) {
    a.x.globalCompositeOperation = "source-atop";
    a.x.fillStyle = color;
    a.x.fillRect(0, 0, a.w, a.h);
    return a;
  }
  function ripples(context, scrollX, view, top, light, dark) {
    var wave = view.still ? 0 : Math.floor(view.tick / 18) % 4 * 2;
    for (var i = 0; i < 3; i++) {
      for (var x = -128 - Math.round(scrollX * 0.3 + i * 46) % 128; x < view.width + 128; x += 128) {
        rect(context, x + (i % 2 ? wave : -wave), top + i * 20, 18 + i * 4, 2, light);
        rect(context, x + 6 + (i % 2 ? wave : -wave), top + 2 + i * 20, 10 + i * 4, 2, dark);
      }
    }
  }

  // -------------------------------------------------------------------------
  // MUMBAI: Marine Drive at night, dark like the underground level it is built on
  // -------------------------------------------------------------------------
  function buildMumbaiFar() {
    var a = new Art(480, 110);
    var S = ["#4C5FAE", "#3D4F9C", "#33438A", "#2B3978"];
    var x = 0;
    var i = 0;
    var heights = [44, 62, 36, 78, 52, 30, 68, 48, 88, 40, 58, 34, 72, 46, 60];
    while (x < 476) {
      var bw = Math.min(480 - x, 26 + (i * 11) % 18);
      var bh = heights[i % heights.length];
      a.box(x, 104 - bh, bw - 3, bh, i % 2 ? S[2] : S[1]);
      a.box(x, 104 - bh, bw - 3, 1, S[0]);
      a.box(x + bw - 6, 105 - bh, 3, bh, S[3]);
      if (i % 4 === 3) { a.box(x + 7, 96 - bh, 8, 8, S[2]); a.box(x + 10, 88 - bh, 1, 8, S[0]); }
      for (var wy = 110 - bh; wy < 98; wy += 8) {
        for (var wx = x + 4; wx < x + bw - 9; wx += 7) if ((wx * 5 + wy * 3 + i) % 7 < 2) a.box(wx, wy, 2, 3, "#D9B46A");
      }
      x += bw;
      i++;
    }
    // The Queen's Necklace
    a.box(0, 104, 480, 6, S[3]);
    a.box(0, 104, 480, 1, S[0]);
    for (x = 4; x < 480; x += 12) { a.box(x, 101, 2, 2, "#FFE08A"); a.box(x, 103, 1, 2, S[0]); }
    return a;
  }
  function buildSeaLink() {
    var a = new Art(260, 96);
    var c = "#6478C4";
    a.box(0, 78, 260, 3, c);
    a.box(0, 81, 260, 1, "#46589E");
    [80, 180].forEach(function(x) {
      a.line(x - 7, 95, x, 8, c); a.line(x - 6, 95, x + 1, 8, c);
      a.line(x + 9, 95, x + 2, 8, c); a.line(x + 8, 95, x + 1, 8, c);
      for (var i = 0; i < 7; i++) {
        a.line(x, 14 + i * 5, x - 12 - i * 6, 78, "#50629F");
        a.line(x + 2, 14 + i * 5, x + 14 + i * 6, 78, "#50629F");
      }
    });
    for (var p = 14; p < 260; p += 40) if (Math.abs(p - 80) > 14 && Math.abs(p - 180) > 14) a.box(p, 82, 4, 14, "#46589E");
    return a;
  }
  function buildGateway() {
    var a = new Art(92, 86);
    a.wall(8, 26, 76, 58, STONE);
    a.ledge(5, 23, 82, STONE);
    a.wall(26, 14, 40, 10, STONE, 5);
    a.ledge(24, 12, 44, STONE);
    [27, 59].forEach(function(x) { a.box(x, 5, 6, 8, STONE[1]); a.box(x, 5, 1, 8, STONE[0]); a.box(x + 4, 5, 2, 8, STONE[3]); a.dome(x + 3, 6, 7, 4, STONE); });
    a.dome(46, 12, 18, 7, STONE);
    a.archway(32, 34, 28, 50, STONE[0], "#4A2C50");
    a.arch(36, 40, 20, 44, "#2C1B3C");
    a.archway(13, 50, 12, 34, STONE[0], "#4A2C50");
    a.archway(67, 50, 12, 34, STONE[0], "#4A2C50");
    for (var i = 0; i < 4; i++) { a.box(14 + i * 3, 38, 1, 6, STONE[3]); a.box(68 + i * 3, 38, 1, 6, STONE[3]); }
    return a.outline();
  }
  function wheels(a, xs, y, r) {
    xs.forEach(function(x) {
      a.ball(x, y, r, r - 0.5, "#2A2438");
      a.ball(x, y, r / 2, r / 2, STEEL);
      a.px(x, y, INK);
    });
  }
  function buildTaxi() {
    var a = new Art(66, 32);
    var B = ["#6A6484", "#3A3450", "#2A2438", "#1C1828"];
    a.form(31, 3, 11, function(t) { return 13 + t * 6; }, GOLD);
    a.box(18, 6, 11, 8, "#9FE0F6"); a.box(32, 6, 12, 8, "#9FE0F6");
    a.box(18, 6, 11, 1, "#FFFFFF"); a.box(32, 6, 12, 1, "#FFFFFF");
    a.box(29, 4, 3, 10, GOLD[2]);
    a.box(5, 14, 56, 10, B[1]); a.box(5, 14, 56, 1, B[0]); a.box(5, 22, 56, 2, B[3]);
    a.box(5, 17, 56, 2, GOLD[1]);
    a.box(26, 1, 10, 3, CREAM[1]);
    a.box(59, 16, 3, 3, GOLD[0]); a.box(4, 16, 2, 3, RED[1]);
    a.box(33, 20, 4, 1, STEEL[1]);
    wheels(a, [17, 49], 25, 5.5);
    return a.outline();
  }
  function buildBus() {
    var a = new Art(84, 62);
    a.box(4, 4, 76, 50, RED[1]);
    a.box(4, 4, 76, 2, RED[0]); a.box(4, 4, 1, 50, RED[0]);
    a.box(77, 5, 3, 49, RED[2]); a.box(4, 50, 76, 4, RED[2]);
    a.box(4, 28, 76, 2, CREAM[0]); a.box(4, 30, 76, 1, RED[3]);
    [9, 33].forEach(function(y) {
      for (var x = 8; x < 62; x += 14) {
        a.box(x, y, 11, 11, INK); a.box(x + 1, y + 1, 9, 9, "#FFE9A0"); a.box(x + 1, y + 1, 9, 2, "#FFFFFF");
      }
    });
    // Faces at the windows
    [[24, 14], [52, 14], [38, 38]].forEach(function(p, i) { a.ball(p[0] + 3, p[1] + 2, 3, 3, "#D98E58"); a.box(p[0], p[1] - 1, 6, 2, i % 2 ? RED[3] : INK); });
    a.box(65, 9, 12, 15, INK); a.box(66, 10, 10, 13, "#9FE0F6");
    a.box(65, 33, 12, 13, INK); a.box(66, 34, 10, 11, "#9FE0F6");
    a.box(28, 22, 26, 5, CREAM[0]); a.box(30, 24, 22, 1, RED[2]);
    a.box(77, 47, 3, 3, GOLD[0]);
    wheels(a, [20, 64], 54, 6);
    return a.outline();
  }
  function buildVada() {
    var a = new Art(76, 70);
    K.shopFrame(a, 76, 70, CREAM, "VADA PAV", "#B3202C", [["#FFF29A", "#FFC928", "#E8901C"], ["#FFFFFF", "#FFF1D0", "#E3C795"]]);
    K.shopkeeper(a, 40, 35, ["#FFFFFF", "#F4F0E4"], ["#A6E85C", "#4CBF4A", "#23913F"]);
    K.counter(a, 76, 70);
    K.pile(a, 12, 48, 4, GOLD);
    [54, 61].forEach(function(x) { a.box(x, 42, 5, 6, RED[1]); a.box(x + 1, 40, 2, 2, RED[2]); a.box(x, 42, 1, 6, RED[0]); });
    return a.outline();
  }
  function buildTrain() {
    var a = new Art(300, 22);
    for (var c = 0; c < 4; c++) {
      var x = c * 75;
      a.box(x, 1, 73, 18, "#7C86B8"); a.box(x, 1, 73, 1, "#A4ACD4"); a.box(x, 12, 73, 3, "#8E4A70");
      for (var i = 0; i < 6; i++) a.box(x + 4 + i * 11, 4, 7, 6, "#FFE08A");
      a.box(x + 8, 19, 10, 2, "#2B3978"); a.box(x + 54, 19, 10, 2, "#2B3978");
    }
    return a;
  }
  var MUMBAI = [["gateway", 38], ["taxi", 372], ["bus", 1500], ["taxi", 1960], ["taxi", 2716], ["vada", 3022]];
  function drawMumbai(context, scrollX, view) {
    var w = view.width;
    sky(context, w, [[0, "#1F2A66"], [150, "#28367A"], [230, "#32438C"]]);
    context.fillStyle = "#8FA0DC";
    for (var s = 0; s < 40; s++) {
      if (!view.still && (Math.floor(view.tick / 40) + s) % 9 === 0) continue;
      context.fillRect(Math.round((s * 397 + s * s * 31) % 1400 - (scrollX * 0.05) % 20), 58 + (s * s * 37 + s * 11) % 120, 2, 2);
    }
    repeat(context, "mumbaiFar", 0, 140, 960, scrollX * 0.2, w);
    // A local train passes along the shore now and then
    var tx = (view.tick * 3) % 3600 - 620;
    if (!view.still && tx < w) context.drawImage(M.get("train").canvas, tx, 306);
    rect(context, 0, 346, w, 134, "#223070");
    rect(context, 0, 346, w, 2, "#7F92D8");
    ripples(context, scrollX, view, 358, "#4C62B4", "#1A2558");
    for (var g = 14 - Math.round(scrollX * 0.2) % 48; g < w; g += 48) rect(context, g, 350, 2, 10, "#A08A60");
    repeat(context, "seaLink", 640, 180, 1500, scrollX * 0.35, w);
    rect(context, 0, 416, w, 64, INK);
    props(context, MUMBAI, scrollX, w);
  }

  // -------------------------------------------------------------------------
  // JAIPUR: the pink city at sunset, with balloons and kites
  // -------------------------------------------------------------------------
  function buildJaipurFar() {
    var a = new Art(480, 118);
    var H = ["#F6A98C", "#EE9A84", "#E68C7E", "#DC7E78"];
    var P = ["#F09A8A", "#E58880", "#D87678", "#C86870"];
    var i;
    a.ball(70, 118, 130, 62, H[1]);
    a.ball(330, 118, 170, 74, H[1]);
    a.ball(478, 118, 80, 50, H[1]); a.ball(-2, 118, 80, 50, H[1]);
    // Fort wall climbing along the hill
    for (i = 250; i < 420; i++) {
      var top = Math.round(118 - 74 * Math.sqrt(Math.max(0, 1 - Math.pow((i - 330) / 170, 2)))) - 5;
      a.box(i, top, 1, 9, H[3]);
      if (i % 5 < 3) a.box(i, top - 2, 1, 2, H[3]);
    }
    [268, 312, 356, 400].forEach(function(x) {
      var y = Math.round(118 - 74 * Math.sqrt(1 - Math.pow((x - 330) / 170, 2)));
      a.box(x - 7, y - 17, 14, 22, P[1]); a.box(x - 7, y - 17, 1, 22, P[0]); a.box(x + 4, y - 17, 3, 22, P[3]);
      a.form(x, y - 25, 8, function(t) { return 1 + 6 * Math.sin(Math.min(1, t * 1.2) * Math.PI / 2); }, P);
      a.arch(x - 2, y - 10, 5, 9, "#B85A68");
    });
    return a;
  }
  // Hawa Mahal
  function buildHawa() {
    var a = new Art(150, 128);
    var P = ["#FFC4AC", "#F29A8C", "#DC7A7A", "#B45866"];
    var tiers = [[5, 98, 140, 30], [5, 74, 140, 25], [17, 52, 116, 23], [33, 32, 84, 21], [51, 15, 48, 18]];
    tiers.forEach(function(t, k) {
      a.wall(t[0], t[1], t[2], t[3], P, 8);
      a.ledge(t[0] - 2, t[1] - 2, t[2] + 4, CREAM);
      var n = Math.floor(t[2] / 16);
      var step = t[2] / n;
      for (var i = 0; i < n; i++) {
        var x = Math.round(t[0] + i * step + step / 2 - 4);
        if (k === 0 && i === Math.floor(n / 2)) continue;
        a.archway(x, t[1] + 9, 8, t[3] - 13, CREAM[0], "#8A4058");
        a.box(x, t[1] + t[3] - 9, 8, 2, CREAM[1]);
        a.box(x + 3, t[1] + 12, 1, t[3] - 21, P[2]);
      }
    });
    a.archway(67, 107, 14, 21, CREAM[0], "#5A2C48");
    [9, 141].forEach(function(x) { a.dome(x, 72, 13, 9, P); });
    [23, 127].forEach(function(x) { a.dome(x, 50, 13, 9, P); });
    [40, 110].forEach(function(x) { a.dome(x, 30, 13, 9, P); });
    [57, 75, 93].forEach(function(x, i) { a.dome(x, 13, i === 1 ? 15 : 11, i === 1 ? 8 : 6, P); });
    return haze(a.outline("#A04A5C"), "rgba(248, 172, 150, 0.42)");
  }
  function buildBalloon(pal) {
    var a = new Art(40, 56);
    a.ball(20, 19, 17, 17, pal[0]);
    a.form(20, 28, 14, function(t) { return 15 - t * 11; }, pal[0]);
    [-9, 0, 9].forEach(function(o) {
      for (var y = 3; y < 40; y++) {
        var hw = y < 28 ? 17 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 19) / 17, 2))) : 15 - (y - 28) / 14 * 11;
        a.box(20 + o / 17 * hw - 2, y, 4, 1, pal[1]);
      }
    });
    a.line(16, 42, 17, 48, K.WOOD[3]); a.line(24, 42, 23, 48, K.WOOD[3]);
    a.box(16, 48, 9, 6, K.WOOD[1]); a.box(16, 48, 9, 1, K.WOOD[0]);
    return a.outline("#A04A5C");
  }
  function buildKite(color, other) {
    var a = new Art(20, 34);
    for (var y = 0; y < 18; y++) {
      var hw = y < 9 ? y : 17 - y;
      a.box(10 - hw, y + 1, hw, 1, color); a.box(10, y + 1, hw, 1, other);
    }
    for (var i = 0; i < 4; i++) a.box(8 + i % 2 * 2, 20 + i * 3, 3, 2, i % 2 ? color : other);
    return a.outline();
  }
  function buildCamel() {
    var a = new Art(72, 60);
    var C = ["#FFE0A8", "#E8B870", "#C89048", "#94622C"];
    [[15, 1], [22, 2], [40, 2], [47, 1]].forEach(function(l) {
      a.box(l[0], 34, 4, 23, C[l[1]]); a.box(l[0] + 3, 34, 1, 23, C[3]); a.box(l[0] - 1, 55, 6, 3, C[3]);
    });
    a.ball(33, 30, 21, 9, C);
    a.ball(32, 20, 10, 10, C);
    a.line(12, 27, 9, 40, C[2]); a.box(8, 40, 3, 4, C[3]);
    // Neck and head
    a.form(56, 12, 24, function(t) { return 3 + t * 2; }, C);
    a.box(50, 28, 7, 6, C[1]);
    a.ball(60, 10, 8, 4.5, C);
    a.box(64, 10, 5, 4, C[1]);
    a.box(53, 4, 2, 4, C[2]);
    a.box(60, 8, 2, 2, INK); a.px(60, 8, "#FFFFFF");
    a.box(65, 13, 4, 1, INK);
    // Saddle cloth, tassels and garland
    a.box(22, 20, 21, 12, RED[1]); a.box(22, 20, 21, 1, RED[0]); a.box(22, 24, 21, 2, GOLD[1]); a.box(22, 30, 21, 2, "#2368BE");
    for (var i = 22; i < 43; i += 4) a.box(i, 32, 2, 3, i % 8 ? GOLD[1] : "#E8407A");
    a.garland(51, 60, 18, 3);
    return a.outline();
  }
  var JAIPUR = [["camel", 210], ["camel", 5080]];
  function drawJaipur(context, scrollX, view) {
    var w = view.width;
    sky(context, w, [[0, "#F48C9C"], [110, "#F8A294"], [190, "#FCBC90"], [270, "#FFD698"]]);
    context.fillStyle = "#FFF0B8";
    var sun = M.get("sun").canvas;
    context.drawImage(sun, Math.round(w * 0.62 - scrollX * 0.02), 170);
    repeat(context, "jaipurFar", 0, 180, 960, scrollX * 0.12, w);
    rect(context, 0, 412, w, 68, "#DC7E78");
    var bob = view.still ? 0 : Math.round(Math.sin(view.tick / 60) * 4) * 2;
    repeat(context, "balloonA", 300, 84 + bob, 1300, scrollX * 0.18, w);
    repeat(context, "balloonB", 900, 128 - bob, 1300, scrollX * 0.18, w);
    repeat(context, "hawa", 420, 416 - 256, 1500, scrollX * 0.35, w);
    var sway = view.still ? 0 : Math.round(Math.sin(view.tick / 35) * 3) * 2;
    repeat(context, "kiteA", 700 + sway, 96, 1100, scrollX * 0.3, w);
    repeat(context, "kiteB", 60 - sway, 128, 1100, scrollX * 0.3, w);
    rect(context, 0, 416, w, 64, INK);
    props(context, JAIPUR, scrollX, w);
  }

  // -------------------------------------------------------------------------
  // DELHI: a hazy winter day at India Gate
  // -------------------------------------------------------------------------
  function buildDelhiFar() {
    var a = new Art(480, 118);
    var S = ["#EFDCC4", "#E4CAB0", "#D8B8A0", "#CAA692"];
    var G = ["#C4D8A8", "#B2CC9C", "#A2BE94", "#94B08C"];
    var i;
    for (i = 0; i < 480; i += 20) a.ball(i + 8, 108 - (i * 7 % 5), 14, 13 + (i % 3) * 3, G);
    // Red Fort
    var F = ["#F2BCA4", "#E8A894", "#DA9486", "#C88078"];
    a.box(20, 76, 170, 42, F[1]); a.box(20, 76, 170, 1, F[0]);
    for (i = 20; i < 188; i += 6) a.box(i, 72, 4, 4, F[1]);
    for (i = 30; i < 180; i += 14) a.arch(i, 94, 7, 14, F[3]);
    [28, 78, 132, 182].forEach(function(x, k) {
      a.box(x - 9, 60, 18, 58, F[1]); a.box(x - 9, 60, 1, 58, F[0]); a.box(x + 5, 60, 4, 58, F[2]);
      a.box(x - 11, 58, 22, 2, F[0]);
      a.form(x, 46, 12, function(t) { return 1 + 7 * Math.sin(Math.min(1, t * 1.2) * Math.PI / 2); }, S);
      a.box(x - 0.5, 41, 1, 6, F[3]);
      a.arch(x - 3, 70, 6, 12, F[3]);
    });
    // Qutub Minar
    a.form(400, 14, 104, function(t) { return 4 + t * 8; }, F);
    [14, 32, 52, 78].forEach(function(y, k) { a.box(393 - k * 1.5, y, 14 + k * 3, 3, F[0]); a.box(394 - k * 1.5, y + 3, 12 + k * 3, 1, F[3]); });
    a.box(0, 112, 480, 6, G[2]);
    return a;
  }
  function buildIndiaGate() {
    var a = new Art(132, 142);
    a.wall(18, 34, 96, 106, STONE, 8);
    a.ledge(14, 31, 104, STONE);
    a.wall(28, 19, 76, 13, STONE, 6);
    a.ledge(25, 16, 82, STONE);
    a.wall(44, 8, 44, 9, STONE, 5);
    a.box(52, 5, 28, 3, STONE[1]); a.box(52, 5, 28, 1, STONE[0]);
    a.archway(44, 58, 44, 82, STONE[0], "#8A6A78");
    a.arch(49, 65, 34, 75, "#BFD8E4");
    a.archway(24, 92, 12, 34, STONE[0], "#8A6A78");
    a.archway(96, 92, 12, 34, STONE[0], "#8A6A78");
    for (var i = 0; i < 5; i++) { a.box(48 + i * 8, 40, 5, 6, STONE[2]); a.box(48 + i * 8, 40, 5, 1, STONE[3]); }
    a.box(22, 86, 18, 2, STONE[2]); a.box(92, 86, 18, 2, STONE[2]);
    return haze(a.outline("#96704E"), "rgba(206, 220, 214, 0.38)");
  }
  function buildMomo() {
    var a = new Art(76, 72);
    K.shopFrame(a, 76, 72, ["#FFF0A0", "#FFD23A", "#E8A41C", "#A86C14"], "MOMO", "#B3202C", [["#FF7A7A", "#E0303A", "#A81C2C"], ["#FFFFFF", "#FFF1D0", "#E3C795"]]);
    K.shopkeeper(a, 44, 37, ["#FF7A7A", "#E0303A"], ["#FFFFFF", "#F2F2F8", "#C9CEDF"]);
    K.counter(a, 76, 72);
    // Steamer stack
    [0, 6, 12].forEach(function(y) { a.box(12, 45 - y, 22, 5, STEEL[1]); a.box(12, 45 - y, 22, 1, STEEL[0]); a.box(12, 49 - y, 22, 1, STEEL[3]); });
    a.ball(23, 32, 9, 3, STEEL);
    [56, 62].forEach(function(x) { a.box(x, 45, 4, 5, RED[1]); a.box(x, 45, 4, 1, RED[0]); });
    return a.outline();
  }
  function buildBarrier() {
    var a = new Art(76, 46);
    a.box(10, 24, 4, 20, STEEL[2]); a.box(62, 24, 4, 20, STEEL[2]);
    a.box(6, 42, 12, 2, STEEL[3]); a.box(58, 42, 12, 2, STEEL[3]);
    for (var x = 4; x < 72; x++) for (var y = 0; y < 8; y++) a.px(x, 28 + y, (x + y) % 14 < 7 ? GOLD[1] : INK);
    a.box(4, 6, 68, 21, GOLD[1]); a.box(4, 6, 68, 1, GOLD[0]); a.box(4, 25, 68, 2, GOLD[2]);
    a.text("KAAM", 26, 8, INK);
    a.text("CHALU HAI", 11, 17, INK);
    [8, 68].forEach(function(p) { a.ball(p, 4, 3, 3, RED); });
    return a.outline();
  }
  var DELHI = [["momo", 330], ["auto", 1200], ["tree", 1580], ["momo", 1900], ["cow", 2440], ["barrier", 2780], ["momo", 3110], ["tree", 3500], ["dog", 3800]];
  function drawDelhi(context, scrollX, view) {
    var w = view.width;
    sky(context, w, [[0, "#8CC4E4"], [130, "#A8D2E4"], [220, "#C8DEDC"], [300, "#E4E4CC"]]);
    repeat(context, "cloud2", 120, 92, 1040, scrollX * 0.08, w);
    repeat(context, "cloud1", 640, 128, 1040, scrollX * 0.08, w);
    repeat(context, "delhiFar", 0, 172, 960, scrollX * 0.2, w);
    rect(context, 0, 400, w, 80, "#A2BE94");
    repeat(context, "indiaGate", 560, 416 - 282, 1700, scrollX * 0.4, w);
    rect(context, 0, 416, w, 64, INK);
    props(context, DELHI, scrollX, w);
  }

  // -------------------------------------------------------------------------
  // GOA: under the sea
  // -------------------------------------------------------------------------
  function buildReef() {
    var a = new Art(480, 90);
    var c = ["#2F93A8", "#28879E", "#227B94"];
    [[30, 44], [110, 66], [170, 40], [260, 74], [330, 46], [420, 60]].forEach(function(r, i) {
      a.ball(r[0], 92, 42 + i % 3 * 10, r[1] * 0.7, c[i % 2]);
      for (var k = 0; k < 4; k++) {
        var x = r[0] - 18 + k * 12;
        for (var y = 0; y < 26 + k % 2 * 12; y++) a.box(x + Math.sin(y / 5 + k) * 2.5, 92 - r[1] * 0.6 - y, 3, 1, c[2]);
      }
    });
    a.box(0, 84, 480, 6, c[1]);
    return a;
  }
  function buildRay() {
    var a = new Art(90, 150);
    for (var y = 0; y < 150; y++) {
      if (y > 90 && (y % 2)) continue;
      a.box(60 - y * 0.38, y, 16 + y * 0.1, 1, y > 90 ? "#4DB4C4" : "#56BECC");
    }
    return a;
  }
  function buildWeed() {
    var a = new Art(36, 60);
    [[8, 36, 0], [17, 52, 2], [27, 42, 4]].forEach(function(s) {
      for (var y = 0; y < s[1]; y++) {
        var x = s[0] + Math.sin(y / 6 + s[2]) * 3;
        a.box(x, 58 - y, 4, 1, K.LEAF[1]); a.px(x, 58 - y, K.LEAF[0]); a.px(x + 3, 58 - y, K.LEAF[2]);
        if (y % 9 === 4) a.box(x + (y % 18 === 4 ? 4 : -3), 57 - y, 3, 2, K.LEAF[2]);
      }
    });
    return a.outline();
  }
  function buildFan(pal) {
    var a = new Art(50, 44);
    for (var i = -4; i <= 4; i++) {
      var x1 = 25 + i * 5;
      var y1 = 6 + Math.abs(i) * 3;
      a.line(25, 40, x1, y1, pal[2]); a.line(26, 40, x1 + 1, y1, pal[1]);
      a.ball(x1 + 0.5, y1, 3, 3, pal);
      a.ball(25 + i * 3, 21 + Math.abs(i), 2.5, 2.5, pal);
    }
    a.box(22, 36, 7, 6, pal[2]); a.box(22, 36, 7, 1, pal[0]);
    return a.outline();
  }
  // The scooter somebody rented and never returned
  function buildScooter() {
    var a = new Art(66, 46);
    var P = ["#BFF4E4", "#5FD0B4", "#34A08C", "#1C6C64"];
    a.form(18, 18, 18, function(t) { return 8 + Math.sin(t * Math.PI) * 6; }, P);
    a.box(24, 31, 24, 4, P[1]); a.box(24, 34, 24, 1, P[3]);
    a.box(43, 12, 5, 22, P[1]); a.box(43, 12, 1, 22, P[0]); a.box(47, 12, 1, 22, P[3]);
    a.box(9, 14, 19, 4, "#7A4528"); a.box(9, 14, 19, 1, "#D9985A");
    a.ball(46, 9, 4.5, 4, STEEL); a.line(40, 6, 46, 9, INK); a.line(40, 7, 45, 10, INK);
    a.form(52, 26, 7, function(t) { return 6 + t * 2; }, P);
    wheels(a, [17, 53], 38, 6.5);
    a.rows(28, 18, [".w..w..w.", "rrwrrwrrw", "rrrrrrrrr"], { w: "#FFFFFF", r: "#FF8A7A" });
    a.box(3, 40, 60, 5, "#F0D49A"); a.box(3, 40, 60, 1, "#FFF0C0");
    return a.outline();
  }
  function buildChest() {
    var a = new Art(50, 34);
    a.form(25, 4, 10, function(t) { return 17 + Math.sqrt(t) * 4; }, K.WOOD);
    a.box(4, 14, 42, 17, K.WOOD[1]); a.box(4, 14, 42, 2, INK); a.box(4, 28, 42, 3, K.WOOD[2]);
    for (var i = 0; i < 7; i++) a.ball(9 + i * 5.3, 14, 3, 2.5, GOLD);
    [8, 38].forEach(function(x) { a.box(x, 5, 4, 26, GOLD[2]); a.box(x, 5, 1, 26, GOLD[0]); });
    a.box(22, 17, 6, 6, GOLD[1]); a.box(24, 19, 2, 3, INK);
    return a.outline();
  }
  function buildHull() {
    var a = new Art(130, 34);
    a.form(64, 1, 24, function(t) { return 60 * Math.pow(1 - t, 0.32); }, RED);
    for (var y = 1; y < 8; y++) a.box(5, y, 119, 1, y < 4 ? CREAM[1] : "#2F6FC0");
    a.box(62, 24, 4, 8, K.WOOD[2]);
    return a.outline();
  }
  var GOA = [["weed", 40], ["fanA", 500], ["scooter", 910], ["weed", 1240], ["chest", 1490], ["fanB", 1840], ["weed", 2420], ["fanA", 2750], ["chest", 3080], ["weed", 3420], ["fanB", 3580]];
  function drawGoa(context, scrollX, view) {
    var w = view.width;
    sky(context, w, [[0, "#3FB4C4"], [140, "#349FB6"], [260, "#2C8CA8"], [350, "#247A98"]]);
    repeat(context, "ray", 80, 60, 620, scrollX * 0.15, w);
    repeat(context, "ray", 420, 60, 930, scrollX * 0.15, w);
    repeat(context, "reef", 0, 416 - 180, 960, scrollX * 0.25, w);
    var lap = view.still ? 0 : Math.floor(view.tick / 20) % 4 * 4;
    rect(context, 0, 0, w, 52, "#8ED8F0");
    for (var x = -16 + lap; x < w; x += 16) { rect(context, x, 52, 8, 4, "#8ED8F0"); rect(context, x, 56, 8, 2, "#FFFFFF"); rect(context, x + 8, 52, 8, 2, "#FFFFFF"); }
    repeat(context, "hull", 420, 40, 1700, scrollX * 0.4, w);
    // Bubbles
    for (var b = 0; b < 7; b++) {
      var by = 400 - (view.still ? b * 47 : (view.tick * 1 + b * 97) % 330);
      var bx = Math.round((b * 211 - scrollX * 0.5) % w + w) % w;
      rect(context, bx, by, 6, 6, "#A8E8F4"); rect(context, bx + 2, by + 2, 4, 4, "#5CC0D0");
    }
    rect(context, 0, 416, w, 64, "#123A54");
    props(context, GOA, scrollX, w);
  }

  // -------------------------------------------------------------------------
  // PALACE: the durbar hall
  // -------------------------------------------------------------------------
  function buildHall() {
    var a = new Art(160, 172);
    var W = ["#F2DCC0", "#E6CAA8", "#D6B48E", "#BC9470"];
    var N = ["#7A5AA0", "#5C4488", "#48366E", "#382A58"];
    a.box(0, 0, 160, 172, W[1]);
    for (var y = 0; y < 150; y += 12) for (var x = 0; x < 160; x += 20) if ((x * 3 + y * 7) % 5 < 2) a.box(x + (y % 24 ? 10 : 0), y + 10, 14, 1, W[2]);
    // Window onto the evening, with a jaali rail
    a.archway(54, 32, 52, 106, W[0], N[1], W[3]);
    a.arch(58, 38, 44, 100, "#F0A088");
    for (y = 38; y < 90; y++) for (x = 58; x < 102; x++) {
      var p = a.x.getImageData(x, y, 1, 1).data;
      if (p[0] === 240) a.px(x, y, y < 66 ? "#8C78B8" : (y < 70 && (x + y) % 2) ? "#8C78B8" : "#D08CA0");
    }
    a.box(58, 112, 44, 26, "#C87C80");
    a.form(80, 90, 22, function(t) { return 1 + 11 * Math.sin(Math.min(1, t * 1.2) * Math.PI / 2); }, "#A86478");
    a.box(79, 85, 1, 6, "#A86478");
    a.box(68, 112, 24, 26, "#A86478");
    a.box(54, 122, 52, 2, W[0]); a.box(54, 124, 52, 14, W[2]);
    for (x = 56; x < 104; x += 6) { a.box(x, 126, 4, 4, N[2]); a.box(x, 132, 4, 4, N[2]); }
    // Curtains
    [[48, 1], [98, -1]].forEach(function(c) {
      for (y = 30; y < 138; y++) {
        var cw = y < 92 ? 14 - (y - 30) * 0.12 : 6 + (y - 92) * 0.12;
        var cx = c[1] > 0 ? c[0] : c[0] + 14 - cw;
        a.box(cx, y, cw, 1, RED[2]); a.box(cx + cw * 0.3, y, 2, 1, RED[1]); a.box(cx + cw - 2, y, 1, 1, RED[3]);
      }
      a.box(c[0] + (c[1] > 0 ? 0 : 6), 90, 8, 3, GOLD[1]);
    });
    a.box(46, 28, 68, 3, GOLD[2]); a.box(46, 28, 68, 1, GOLD[0]);
    // Column
    a.box(0, 0, 9, 160, W[0]); a.box(9, 0, 4, 160, W[2]); a.box(147, 0, 9, 160, W[1]); a.box(147, 0, 2, 160, W[3]); a.box(156, 0, 4, 160, W[0]);
    a.box(143, 24, 17, 5, W[0]); a.box(0, 24, 17, 5, W[0]); a.box(143, 29, 17, 1, W[3]); a.box(0, 29, 17, 1, W[3]);
    a.box(143, 142, 17, 10, W[2]); a.box(0, 142, 17, 10, W[2]); a.box(143, 142, 17, 1, W[0]); a.box(0, 142, 17, 1, W[0]);
    // Dado and carpet
    a.box(0, 152, 160, 12, W[2]); a.box(0, 152, 160, 1, W[0]);
    for (x = 4; x < 160; x += 12) a.box(x, 156, 6, 4, W[3]);
    a.box(0, 164, 160, 8, RED[2]); a.box(0, 164, 160, 1, GOLD[1]); a.box(0, 170, 160, 1, GOLD[2]);
    return a;
  }
  function buildLamp() {
    var a = new Art(38, 42);
    a.box(18, 0, 2, 18, GOLD[2]);
    a.ball(19, 19, 4, 4, GOLD);
    a.line(19, 24, 5, 26, GOLD[1]); a.line(19, 24, 33, 26, GOLD[1]); a.line(19, 25, 5, 27, GOLD[2]); a.line(19, 25, 33, 27, GOLD[2]);
    [5, 19, 33].forEach(function(x) { a.box(x - 2, 25, 5, 7, "#FFF6C8"); a.box(x - 2, 25, 5, 1, GOLD[1]); a.box(x - 1, 32, 3, 2, GOLD[1]); });
    a.ball(19, 36, 2, 3, "#9FE0F6");
    return a.outline();
  }
  function drawPalace(context, scrollX, view) {
    var w = view.width;
    rect(context, 0, 0, w, 480, "#4A2038");
    repeat(context, "hall", 0, 72, 320, scrollX * 0.3, w);
    repeat(context, "lamp", -38, 96, 640, scrollX * 0.3, w);
    rect(context, 0, 416, w, 64, INK);
  }

  M.add({
    mumbaiFar: buildMumbaiFar, seaLink: buildSeaLink, gateway: buildGateway, taxi: buildTaxi, bus: buildBus, vada: buildVada, train: buildTrain,
    jaipurFar: buildJaipurFar, hawa: buildHawa, camel: buildCamel,
    sun: function() { var a = new Art(50, 50); a.ball(25, 25, 24, 24, "#FFE8A8"); a.ball(25, 25, 20, 20, "#FFF4C8"); return a; },
    balloonA: function() { return buildBalloon(["#FF6E7A", "#FFE08A"]); }, balloonB: function() { return buildBalloon(["#6AB4E8", "#FFF4DC"]); },
    kiteA: function() { return buildKite("#E8407A", "#FFC928"); }, kiteB: function() { return buildKite("#2FA84A", "#FFFFFF"); },
    delhiFar: buildDelhiFar, indiaGate: buildIndiaGate, momo: buildMomo, barrier: buildBarrier,
    reef: buildReef, ray: buildRay, weed: buildWeed, scooter: buildScooter, chest: buildChest, hull: buildHull,
    fanA: function() { return buildFan(["#FFB0B8", "#FF6E8A", "#D8406A", "#982850"]); }, fanB: function() { return buildFan(GOLD); },
    hall: buildHall, lamp: buildLamp
  });
  window.CitiesArt = { mumbai: drawMumbai, jaipur: drawJaipur, delhi: drawDelhi, goa: drawGoa, palace: drawPalace };
})();
