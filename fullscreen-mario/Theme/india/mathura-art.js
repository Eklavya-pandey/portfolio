/* theme/india/mathura-art.js */
// Pixel art for the Mathura road. Everything is drawn on small canvases where
// 1 art pixel = 2 screen pixels, the same pixel size as the Mario sprites.

(function() {
  var INK = "#1C1430";
  var STONE = ["#FFE6B0", "#F2C27E", "#D99A58", "#A9683C"];
  var ROSE = ["#FFC9A0", "#EE9468", "#CC6A48", "#8F4434"];
  var CREAM = ["#FFFDF0", "#FBEBC8", "#E5C894", "#BC9562"];
  var LEAF = ["#A6E85C", "#4CBF4A", "#23913F", "#12623A"];
  var WOOD = ["#D9985A", "#A8683A", "#7A4528", "#4E2A1C"];
  var BLUE = ["#8FD8FF", "#3D9BE8", "#2368BE", "#173F86"];
  var GOLD = ["#FFF29A", "#FFC928", "#E8901C", "#A85A14"];
  var STEEL = ["#FFFFFF", "#CBD8E4", "#8FA3B8", "#566880"];

  // -------------------------------------------------------------------------
  // PART 1: SMALL DRAWING KIT
  // -------------------------------------------------------------------------
  function Art(w, h) {
    this.w = w;
    this.h = h;
    this.c = document.createElement("canvas");
    this.c.width = w;
    this.c.height = h;
    this.x = this.c.getContext("2d");
  }
  Art.prototype.px = function(x, y, color) {
    this.x.fillStyle = color;
    this.x.fillRect(Math.round(x), Math.round(y), 1, 1);
  };
  Art.prototype.box = function(x, y, w, h, color) {
    this.x.fillStyle = color;
    this.x.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  // Picks one of 4 tones for a round form; light comes from the top left
  function tone(pal, side) {
    return side < -0.45 ? pal[0] : side < 0.3 ? pal[1] : side < 0.75 ? pal[2] : pal[3];
  }
  // A form given by its half width on every row
  Art.prototype.form = function(cx, top, rows, half, pal) {
    for (var r = 0; r < rows; r++) {
      var hw = half(r / Math.max(1, rows - 1), r);
      for (var x = Math.round(cx - hw); x < Math.round(cx + hw); x++) {
        this.px(x, top + r, tone(pal, (x + 0.5 - cx) / Math.max(1, hw)));
      }
    }
  };
  Art.prototype.ball = function(cx, cy, rx, ry, pal) {
    for (var y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (var x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        var dx = (x + 0.5 - cx) / rx;
        var dy = (y + 0.5 - cy) / ry;
        if (dx * dx + dy * dy <= 1) this.px(x, y, typeof pal === "string" ? pal : tone(pal, dx * 0.6 + dy * 0.8));
      }
    }
  };
  // Onion dome with a gold finial
  Art.prototype.dome = function(cx, base, w, h, pal) {
    this.form(cx, base - h, h, function(t) {
      if (t < 0.22) return 1 + (t / 0.22) * w * 0.17;
      var k = (t - 0.22) / 0.78;
      return w / 2 * (0.38 + 0.68 * Math.sin(Math.min(1, k * 1.25) * Math.PI / 2)) - (k > 0.85 ? (k - 0.85) * w * 0.35 : 0);
    }, pal);
    this.box(cx - 1, base - h - 5, 2, 5, GOLD[1]);
    this.box(cx - 2, base - h - 3, 4, 2, GOLD[1]);
    this.px(cx - 1, base - h - 3, GOLD[0]);
    this.px(cx + 1, base - h - 2, GOLD[2]);
  };
  // Pointed Indian arch, filled
  Art.prototype.arch = function(x, y, w, h, color) {
    var rise = Math.ceil(w * 0.55);
    for (var r = 0; r < h; r++) {
      var hw = r >= rise ? w / 2 : w / 2 * Math.pow(Math.sin((r + 0.8) / rise * Math.PI / 2), 0.8);
      this.box(x + w / 2 - Math.max(1, Math.round(hw)), y + r, Math.max(1, Math.round(hw)) * 2, 1, color);
    }
  };
  Art.prototype.archway = function(x, y, w, h, frame, dark, edge) {
    this.arch(x - 2, y - 3, w + 4, h + 3, edge || INK);
    this.arch(x - 1, y - 2, w + 2, h + 2, frame);
    this.arch(x, y, w, h, dark);
  };
  // Wall with stone courses, light top and shaded right side
  Art.prototype.wall = function(x, y, w, h, pal, course) {
    this.box(x, y, w, h, pal[1]);
    for (var r = course || 6, i = 0; r < h; r += course || 6, i++) {
      for (var c = 0; c < w; c++) if ((c * 7 + i * 13) % 11 < 7) this.px(x + c, y + r, pal[2]);
      for (var j = (i % 2) * 6 + 5; j < w; j += 12) this.box(x + j, y + r - (course || 6) + 1, 1, (course || 6) - 1, pal[2]);
    }
    this.box(x, y, w, 1, pal[0]);
    this.box(x, y, 1, h, pal[0]);
    this.box(x + w - 3, y + 1, 3, h - 1, pal[2]);
    this.box(x + w - 1, y + 1, 1, h - 1, pal[3]);
  };
  // Projecting ledge with small brackets
  Art.prototype.ledge = function(x, y, w, pal) {
    this.box(x, y, w, 1, pal[0]);
    this.box(x, y + 1, w, 1, pal[1]);
    this.box(x, y + 2, w, 1, pal[3]);
    for (var i = 2; i < w - 2; i += 5) {
      this.box(x + i, y + 3, 2, 2, pal[2]);
      this.px(x + i + 1, y + 4, pal[3]);
    }
  };
  Art.prototype.line = function(x0, y0, x1, y1, color) {
    var n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (var i = 0; i <= n; i++) this.px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, color);
  };
  Art.prototype.garland = function(x0, x1, y, sag) {
    for (var x = x0; x <= x1; x++) {
      var t = (x - x0) / (x1 - x0);
      var dy = Math.round(Math.sin(t * Math.PI) * sag);
      this.box(x, y + dy, 1, 2, (x % 4 < 2) ? GOLD[1] : GOLD[2]);
    }
  };
  // Dark outline around everything drawn so far
  Art.prototype.outline = function(color) {
    var img = this.x.getImageData(0, 0, this.w, this.h).data;
    var w = this.w;
    var h = this.h;
    var on = function(x, y) { return x >= 0 && y >= 0 && x < w && y < h && img[(y * w + x) * 4 + 3] > 0; };
    for (var y = 0; y < h; y++) {
      for (var x = 0; x < w; x++) {
        if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) this.px(x, y, color || INK);
      }
    }
    return this;
  };
  // Rows of characters, for animals and small props
  Art.prototype.rows = function(x, y, rows, colors) {
    for (var r = 0; r < rows.length; r++) {
      for (var c = 0; c < rows[r].length; c++) {
        if (colors[rows[r][c]]) this.px(x + c, y + r, colors[rows[r][c]]);
      }
    }
  };

  var FONT = {
    A: "0e11111f111111", B: "1e11111e11111e", C: "0e11101010110e", D: "1e11111111111e", E: "1f10101e10101f",
    F: "1f10101e101010", G: "0e11101711110f", H: "1111111f111111", I: "0e04040404040e", J: "0702020202120c",
    K: "11121418141211", L: "1010101010101f", M: "111b1515111111", N: "11191513111111", O: "0e11111111110e",
    P: "1e11111e101010", Q: "0e11111115120d", R: "1e11111e141211", S: "0f10100e01011e", T: "1f040404040404",
    U: "1111111111110e", V: "11111111110a04", W: "1111111515150a", X: "11110a040a1111", Y: "11110a04040404",
    Z: "1f01020408101f", "4": "02060a121f0202", "0": "0e11131519110e", "&": "0c12140815120d", " ": "00000000000000"
  };
  Art.prototype.text = function(str, x, y, color) {
    for (var i = 0; i < str.length; i++) {
      var g = FONT[str[i]] || FONT[" "];
      for (var r = 0; r < 7; r++) {
        var bits = parseInt(g.substr(r * 2, 2), 16);
        for (var c = 0; c < 5; c++) if (bits & (16 >> c)) this.px(x + i * 6 + c, y + r, color);
      }
    }
  };
  Art.prototype.sign = function(str, cx, y, bg, fg) {
    var w = str.length * 6 + 7;
    var x = Math.round(cx - w / 2);
    this.box(x, y, w, 13, INK);
    this.box(x + 1, y + 1, w - 2, 11, GOLD[1]);
    this.box(x + 2, y + 2, w - 4, 9, bg);
    this.text(str, x + 4, y + 3, fg);
  };
  Art.prototype.awning = function(x, y, w, a, b) {
    for (var i = 0; i < w; i++) {
      var stripe = Math.floor(i / 7);
      var pal = stripe % 2 ? b : a;
      var drop = [0, 1, 2, 2, 2, 1, 0][i % 7];
      this.box(x + i, y, 1, 9 + drop, pal[1]);
      this.box(x + i, y, 1, 2, pal[0]);
      this.box(x + i, y + 7, 1, 2 + drop, pal[2]);
      this.px(x + i, y + 9 + drop, INK);
    }
  };

  // -------------------------------------------------------------------------
  // PART 2: FAR CITY, FAR BANK, CLOUDS, WATER
  // -------------------------------------------------------------------------
  // The other side of the Yamuna: soft colours, no dark outline
  function buildFarBank() {
    var a = new Art(480, 74);
    var S = ["#CFE3EC", "#BBD6E6", "#A6C8DE", "#94BAD6"];
    var G = ["#9CDCB8", "#88D0B0", "#78C4AC", "#6CB8A8"];
    var i;
    for (i = 0; i < 480; i += 22) a.ball(i + 8, 52 - (i * 7 % 5), 15, 13 + (i % 3) * 3, G);
    a.box(0, 56, 480, 10, S[1]);
    for (i = 0; i < 4; i++) {
      a.box(0, 58 + i * 4, 480, 1, S[0]);
      a.box(0, 60 + i * 4, 480, 2, S[2]);
    }
    a.box(0, 72, 480, 2, S[3]);
    [60, 300].forEach(function(x, k) {
      var w = [94, 66][k];
      a.box(x, 32, w, 28, S[1]);
      a.box(x, 32, w, 2, S[0]);
      a.box(x + w - 4, 34, 4, 26, S[2]);
      for (var d = 6; d < w - 10; d += 14) {
        a.arch(x + d, 42, 9, 18, S[3]);
        a.arch(x + d + 1, 44, 7, 16, "#84ACCC");
      }
      [x + 9, x + w / 2, x + w - 9].forEach(function(cx, q) {
        var s = q === 1 ? 20 : 13;
        a.form(cx, 32 - s, s, function(t) { return 1 + (s * 0.52) * Math.sin(Math.min(1, t * 1.2) * Math.PI / 2); }, S);
        a.box(cx - 0.5, 27 - s, 1, 6, S[3]);
      });
    });
    return a;
  }

  function buildCloud(n) {
    var w = 26 + n * 16;
    var a = new Art(w + 4, 30);
    var bumps = n + 1;
    a.box(6, 16, w - 8, 10, "#FFFFFF");
    a.ball(8, 20, 6, 6, "#FFFFFF");
    a.ball(w - 5, 20, 6, 6, "#FFFFFF");
    for (var i = 0; i < bumps; i++) {
      var cx = 13 + i * ((w - 24) / Math.max(1, bumps - 1));
      a.ball(cx, 14 - (i % 2) * 3, 8, 9, "#FFFFFF");
    }
    var d = a.x.getImageData(0, 0, a.w, a.h).data;
    for (var y = 0; y < a.h; y++) {
      for (var x = 0; x < a.w; x++) {
        if (!d[(y * a.w + x) * 4 + 3]) continue;
        if (y >= 23) a.px(x, y, "#6FD3F2");
        else if (y >= 21 && (x + y) % 2) a.px(x, y, "#BDEBFB");
        else if (y > 11 && y < 19 && (x * 5 + y * 3) % 47 === 0) a.box(x, y, 3, 1, "#D8F3FD");
      }
    }
    return a.outline();
  }

  // -------------------------------------------------------------------------
  // PART 3: LANDMARKS
  // -------------------------------------------------------------------------
  function chhatri(a, x, base, w, h, pal) {
    a.ledge(x - 2, base - h * 0.55 - 3, w + 4, pal);
    a.dome(x + w / 2, base - h * 0.55 - 3, w * 0.94, h * 0.5, pal);
    a.box(x, base - h * 0.55, w, h * 0.55, "#6E4A58");
    for (var i = 0; i < 3; i++) {
      var px = x + i * (w - 3) / 2;
      a.box(px, base - h * 0.55 + 2, 3, h * 0.55 - 2, pal[1]);
      a.box(px, base - h * 0.55 + 2, 1, h * 0.55 - 2, pal[0]);
      a.box(px + 2, base - h * 0.55 + 2, 1, h * 0.55 - 2, pal[3]);
    }
    a.box(x - 1, base - 2, w + 2, 2, pal[2]);
  }

  function buildGhat() {
    var a = new Art(172, 112);
    // Gate house
    a.wall(42, 50, 88, 46, STONE);
    a.ledge(38, 46, 96, STONE);
    a.archway(72, 62, 28, 34, STONE[0], "#5A3048");
    a.arch(76, 68, 20, 28, "#3C2038");
    a.box(84, 70, 4, 3, GOLD[1]);
    a.box(85, 64, 1, 6, GOLD[2]);
    a.archway(49, 66, 13, 20, STONE[0], "#6E3F50");
    a.archway(110, 66, 13, 20, STONE[0], "#6E3F50");
    a.garland(72, 86, 58, 4);
    a.garland(86, 100, 58, 4);
    a.garland(44, 72, 53, 5);
    a.garland(100, 128, 53, 5);
    chhatri(a, 70, 46, 32, 40, ROSE);
    chhatri(a, 42, 46, 16, 24, STONE);
    chhatri(a, 114, 46, 16, 24, STONE);
    // Side towers
    a.wall(16, 66, 20, 30, STONE);
    a.wall(136, 66, 20, 30, STONE);
    chhatri(a, 17, 66, 18, 28, ROSE);
    chhatri(a, 137, 66, 18, 28, ROSE);
    // Steps
    for (var s = 0; s < 4; s++) {
      var x = 13 - s * 4;
      a.box(x, 96 + s * 4, 146 + s * 8, 4, STONE[1]);
      a.box(x, 96 + s * 4, 146 + s * 8, 1, STONE[0]);
      a.box(x, 98 + s * 4, 146 + s * 8, 2, STONE[2]);
      for (var j = x + 9 + s * 3; j < x + 140; j += 17) a.box(j, 97 + s * 4, 1, 3, STONE[3]);
    }
    return a.outline();
  }

  function shutter(a, x, y, w, h) {
    a.archway(x, y, w, h, CREAM[0], BLUE[2]);
    a.box(x + 1, y + 5, w / 2 - 1, h - 5, BLUE[1]);
    a.box(x + w / 2 + 1, y + 5, w / 2 - 2, h - 5, BLUE[1]);
    for (var i = y + 6; i < y + h; i += 2) {
      a.box(x + 2, i, w / 2 - 3, 1, BLUE[2]);
      a.box(x + w / 2 + 2, i, w / 2 - 3, 1, BLUE[2]);
    }
    a.box(x + w / 2, y + 3, 1, h - 3, BLUE[3]);
    a.box(x + 1, y + 5, 1, h - 5, BLUE[0]);
  }

  function balcony(a, x, y, w, pal) {
    a.box(x, y, w, 1, pal[0]);
    a.box(x, y + 1, w, 8, pal[2]);
    for (var i = 1; i < w - 1; i += 4) {
      a.box(x + i, y + 2, 2, 5, pal[1]);
      a.px(x + i, y + 3, pal[0]);
      a.px(x + i + 1, y + 5, pal[3]);
    }
    a.ledge(x - 1, y + 8, w + 2, pal);
  }

  function buildHaveli() {
    var a = new Art(122, 118);
    a.wall(8, 22, 106, 94, ROSE, 7);
    // Roof line
    for (var i = 8; i < 112; i += 9) {
      a.box(i, 12, 6, 7, ROSE[1]);
      a.box(i, 12, 6, 1, ROSE[0]);
      a.box(i + 5, 13, 1, 6, ROSE[3]);
    }
    a.ledge(5, 18, 112, CREAM);
    // Upper floor
    shutter(a, 17, 34, 16, 25);
    shutter(a, 89, 34, 16, 25);
    a.box(43, 28, 36, 34, ROSE[2]);
    a.box(43, 28, 36, 1, ROSE[0]);
    shutter(a, 47, 36, 12, 24);
    shutter(a, 63, 36, 12, 24);
    a.ledge(40, 26, 42, CREAM);
    a.dome(61, 26, 30, 14, CREAM);
    balcony(a, 13, 58, 24, CREAM);
    balcony(a, 41, 58, 40, CREAM);
    balcony(a, 85, 58, 24, CREAM);
    // Clothes drying on the balcony
    a.box(88, 60, 6, 9, "#E8407A");
    a.box(88, 60, 1, 9, "#FF8AB0");
    a.box(96, 60, 7, 7, GOLD[1]);
    a.box(96, 65, 7, 1, GOLD[2]);
    // Ground floor
    a.archway(50, 80, 22, 36, CREAM[0], WOOD[3]);
    a.box(52, 91, 8, 25, WOOD[1]);
    a.box(62, 91, 8, 25, WOOD[1]);
    for (var d = 94; d < 114; d += 7) {
      a.box(53, d, 6, 4, WOOD[2]);
      a.box(63, d, 6, 4, WOOD[2]);
      a.px(54, d + 1, GOLD[1]);
      a.px(67, d + 1, GOLD[1]);
    }
    a.garland(48, 74, 80, 5);
    a.archway(20, 86, 14, 22, CREAM[0], "#54304A");
    a.archway(88, 86, 14, 22, CREAM[0], "#54304A");
    for (var g = 0; g < 3; g++) {
      a.box(23 + g * 4, 92, 1, 16, STEEL[2]);
      a.box(91 + g * 4, 92, 1, 16, STEEL[2]);
    }
    a.box(44, 113, 34, 3, CREAM[2]);
    a.box(44, 113, 34, 1, CREAM[0]);
    return a.outline();
  }

  function shopFrame(a, w, h, pal, title, bg, awn) {
    a.wall(4, 14, w - 8, h - 16, pal);
    a.box(9, 30, w - 18, h - 32, "#5B2F3C");
    a.box(9, 30, w - 18, 3, "#3C1E30");
    // Shelves at the back
    a.box(11, 42, w - 22, 1, WOOD[0]);
    a.box(11, 43, w - 22, 1, WOOD[2]);
    a.awning(2, 19, w - 4, awn[0], awn[1]);
    a.sign(title, w / 2, 4, bg, "#FFF6D8");
  }
  function counter(a, w, h) {
    a.box(6, h - 19, w - 12, 17, WOOD[1]);
    a.box(5, h - 21, w - 10, 2, WOOD[0]);
    a.box(5, h - 19, w - 10, 1, WOOD[3]);
    for (var i = 9; i < w - 14; i += 13) {
      a.box(i, h - 16, 10, 11, WOOD[2]);
      a.box(i, h - 16, 10, 1, WOOD[3]);
      a.box(i + 1, h - 14, 8, 8, WOOD[1]);
      a.px(i + 5, h - 11, GOLD[1]);
      a.box(i + 4, h - 10, 3, 1, GOLD[1]);
    }
    a.box(5, h - 4, w - 10, 2, WOOD[3]);
  }
  function pile(a, x, base, n, pal) {
    for (var r = 0; r < n; r++) {
      for (var i = 0; i < n - r; i++) a.ball(x + i * 6 + r * 3 + 3, base - r * 5 - 2.5, 3, 3, pal);
    }
  }

  // Shopkeeper: turban, moustache, kurta
  function shopkeeper(a, x, y, turban, kurta) {
    a.rows(x, y, [
      "...tttt....",
      "..tTtttt...",
      ".ttttTttt..",
      ".kksssskk..",
      ".ksesses...",
      ".ssssssss..",
      "..skkkks...",
      "...ssss....",
      "..cccccc...",
      ".cCccccdc..",
      "ccCccccdcc.",
      "scCccccdcs."
    ], { t: turban[1], T: turban[0], k: INK, s: "#D98E58", e: INK, c: kurta[1], C: kurta[0], d: kurta[2] });
  }

  function buildPeda() {
    var a = new Art(98, 82);
    var sweet = ["#F2C08A", "#C98548", "#9A5A30", "#6E3C24"];
    shopFrame(a, 98, 82, CREAM, "BRIJWASI PEDA", "#B3202C", [["#FFB46A", "#FF7A1C", "#D2540E"], ["#FFFFFF", "#FFF1D0", "#E3C795"]]);
    [14, 22, 30, 68, 76].forEach(function(x) {
      a.box(x, 36, 5, 6, STEEL[1]);
      a.box(x, 36, 5, 1, "#E8407A");
      a.box(x + 4, 37, 1, 5, STEEL[2]);
    });
    shopkeeper(a, 44, 46, ["#FF9AC0", "#E8407A"], ["#FFFFFF", "#F2F2F8", "#C9CEDF"]);
    counter(a, 98, 82);
    a.box(12, 59, 28, 2, STEEL[1]);
    a.box(58, 59, 28, 2, STEEL[1]);
    pile(a, 14, 59, 4, sweet);
    pile(a, 60, 59, 4, [CREAM[0], CREAM[1], CREAM[2], CREAM[3]]);
    return a.outline();
  }

  function buildChai() {
    var a = new Art(90, 82);
    shopFrame(a, 90, 82, STONE, "SHARMA CHAI", "#1F6B4A", [["#FF7A7A", "#E0303A", "#A81C2C"], ["#FFFFFF", "#FFF1D0", "#E3C795"]]);
    [14, 20, 26, 64, 70].forEach(function(x) {
      a.box(x, 37, 4, 5, "#F0A860");
      a.px(x, 37, "#FFFFFF");
      a.box(x + 3, 38, 1, 4, "#B8703A");
    });
    shopkeeper(a, 46, 46, ["#FFFFFF", "#F4F0E4"], ["#9AD0FF", "#4C94E0", "#2A62A8"]);
    counter(a, 90, 82);
    // Stove, flame and kettle
    a.box(15, 56, 18, 5, "#4A4458");
    a.box(15, 56, 18, 1, "#7C7690");
    a.box(19, 54, 10, 2, "#FF7A1C");
    a.box(22, 54, 4, 1, GOLD[0]);
    a.ball(24, 48, 8, 6, STEEL);
    a.box(21, 40, 6, 2, STEEL[2]);
    a.box(23, 38, 2, 2, INK);
    a.line(31, 47, 36, 43, STEEL[2]);
    a.line(31, 48, 36, 44, STEEL[1]);
    // Glasses of chai
    [60, 67, 74].forEach(function(x) {
      a.box(x, 54, 5, 7, "#E89A50");
      a.box(x, 54, 5, 1, "#FFFFFF");
      a.box(x, 55, 1, 6, "#FFD9A8");
      a.box(x + 4, 55, 1, 6, "#A8602C");
    });
    return a.outline();
  }

  function buildKachori() {
    var a = new Art(104, 82);
    shopFrame(a, 104, 82, ROSE, "KACHORI KHATAM", "#7A2A8C", [["#9BEA8A", "#2FA84A", "#1B7434"], ["#FFFFFF", "#FFF1D0", "#E3C795"]]);
    // Clay pots of lassi
    [16, 27, 38].forEach(function(x) {
      a.ball(x + 4, 38, 5, 4, ["#F2A070", "#CC6838", "#9C4826", "#6E2E1C"]);
      a.box(x + 1, 33, 6, 2, "#CC6838");
      a.box(x + 2, 33, 4, 1, "#FFFFFF");
    });
    shopkeeper(a, 48, 46, ["#FFF29A", "#FFC928"], ["#FFC9A0", "#F08A4A", "#B85A28"]);
    counter(a, 104, 82);
    // Big kadhai of kachori
    a.form(28, 53, 8, function(t) { return 15 - t * t * 7; }, ["#8C889C", "#5C5870", "#403C54", "#28243C"]);
    a.box(12, 52, 32, 2, "#8C889C");
    [17, 23, 29, 35].forEach(function(x, i) { a.ball(x + 2, 51 - (i % 2), 3.5, 2.5, GOLD); });
    // The empty tray
    a.box(66, 58, 26, 3, STEEL[1]);
    a.box(66, 58, 26, 1, "#FFFFFF");
    a.box(76, 57, 2, 1, GOLD[2]);
    a.px(84, 57, GOLD[2]);
    return a.outline();
  }

  // Holi lane: two houses, colour on the walls and cloth between them
  function buildHoli() {
    var a = new Art(150, 104);
    a.wall(8, 24, 52, 78, CREAM, 8);
    a.wall(92, 14, 50, 88, ["#C8F2E4", "#8AD8C4", "#58AE9E", "#3A7E78"], 8);
    a.ledge(5, 20, 58, ROSE);
    a.ledge(89, 10, 56, CREAM);
    shutter(a, 16, 34, 13, 20);
    shutter(a, 38, 34, 13, 20);
    balcony(a, 12, 52, 43, WOOD);
    a.archway(100, 26, 12, 20, CREAM[0], "#B0465C");
    a.archway(122, 26, 12, 20, CREAM[0], "#B0465C");
    balcony(a, 96, 44, 42, CREAM);
    a.archway(24, 74, 18, 28, ROSE[1], WOOD[2]);
    a.box(32, 78, 1, 24, WOOD[3]);
    a.archway(108, 68, 20, 34, CREAM[0], BLUE[2]);
    a.box(117, 74, 2, 28, BLUE[3]);
    // Powder on the walls
    var splash = function(cx, cy, r, color, light) {
      for (var i = 0; i < r * r * 5; i++) {
        var ang = i * 2.399;
        var d = Math.sqrt(i / (r * r * 5)) * r * (1 + ((i * 37) % 10) / 22);
        a.px(cx + Math.cos(ang) * d, cy + Math.sin(ang) * d * 0.85, i % 9 ? color : light);
      }
      for (var k = 0; k < 7; k++) a.box(cx + Math.cos(k * 0.9) * r * 1.5, cy + Math.sin(k * 0.9) * r * 1.25, k % 2 + 1, k % 2 + 1, color);
    };
    splash(50, 72, 6, "#F0407E", "#FF9CC0");
    splash(15, 78, 5, "#FFC928", "#FFF29A");
    splash(100, 60, 5, "#F0407E", "#FF9CC0");
    splash(134, 80, 6, "#FF7A1C", "#FFC28A");
    splash(12, 94, 4, "#38B85A", "#A6E85C");
    splash(100, 88, 4, "#8A4CE0", "#C8A4FF");
    // Cloth strips across the lane
    var cols = ["#F0407E", "#FFC928", "#38B85A", "#3D9BE8", "#FF7A1C"];
    [26, 40].forEach(function(y, row) {
      for (var x = 60; x < 92; x++) {
        var sag = Math.round(Math.sin((x - 60) / 32 * Math.PI) * 6);
        a.px(x, y + sag, INK);
        var n = Math.floor((x - 60) / 6);
        if ((x - 60) % 6 < 5) a.box(x, y + sag + 1, 1, 5 - Math.abs((x - 60) % 6 - 2), cols[(n + row * 2) % 5]);
      }
    });
    // Pots of colour in the lane
    [["#F0407E", 64], ["#FFC928", 74], ["#38B85A", 84]].forEach(function(p) {
      a.ball(p[1], 97, 5, 5, ["#F2A070", "#CC6838", "#9C4826", "#6E2E1C"]);
      a.form(p[1], 87, 5, function(t) { return 1 + t * 4; }, [p[0], p[0], p[0], p[0]]);
    });
    return a.outline();
  }

  // Palace gate at the end of the road. 80x80, doorway in the middle.
  function buildGate() {
    var a = new Art(80, 80);
    a.wall(10, 34, 60, 46, STONE);
    a.ledge(7, 30, 66, ROSE);
    a.archway(30, 48, 20, 32, CREAM[0], "#24142C");
    a.archway(16, 42, 8, 13, CREAM[0], "#5A3048");
    a.archway(56, 42, 8, 13, CREAM[0], "#5A3048");
    a.archway(16, 62, 8, 18, CREAM[0], "#5A3048");
    a.archway(56, 62, 8, 18, CREAM[0], "#5A3048");
    a.garland(12, 40, 36, 5);
    a.garland(40, 68, 36, 5);
    a.garland(29, 51, 45, 3);
    a.wall(1, 28, 10, 52, ROSE);
    a.wall(69, 28, 10, 52, ROSE);
    a.dome(6, 27, 11, 11, CREAM);
    a.dome(74, 27, 11, 11, CREAM);
    a.box(24, 26, 32, 4, STONE[1]);
    a.box(24, 26, 32, 1, STONE[0]);
    a.dome(40, 26, 30, 20, ROSE);
    a.dome(19, 30, 11, 9, STONE);
    a.dome(61, 30, 11, 9, STONE);
    return a.outline();
  }

  // -------------------------------------------------------------------------
  // PART 4: TREES, ANIMALS, PROPS
  // -------------------------------------------------------------------------
  function buildTree(big) {
    var w = big ? 74 : 54;
    var h = big ? 86 : 64;
    var a = new Art(w, h);
    var cx = w / 2;
    a.form(cx, h - (big ? 40 : 30), big ? 39 : 29, function(t) { return (big ? 4 : 3) + Math.pow(t, 6) * 5; }, WOOD);
    a.line(cx, h - 32, cx - 11, h - 44, WOOD[2]);
    a.line(cx + 1, h - 32, cx + 12, h - 44, WOOD[3]);
    var blobs = big ? [[18, 34, 15, 12], [56, 34, 15, 12], [37, 40, 20, 11], [27, 20, 16, 13], [47, 19, 16, 13], [37, 13, 14, 10]] : [[13, 27, 11, 9], [41, 27, 11, 9], [27, 30, 14, 8], [20, 16, 12, 10], [34, 15, 12, 10]];
    blobs.forEach(function(b) { a.ball(b[0], b[1] + 1, b[2] + 1, b[3] + 1, LEAF[3]); });
    blobs.forEach(function(b) {
      a.ball(b[0], b[1], b[2], b[3], LEAF);
      for (var i = 0; i < b[2] * 2; i++) {
        var ang = i * 2.399;
        var d = Math.sqrt(i / (b[2] * 2));
        var x = b[0] + Math.cos(ang) * d * (b[2] - 3);
        var y = b[1] + Math.sin(ang) * d * (b[3] - 3);
        a.box(x, y, 2, 1, i % 3 ? LEAF[2] : LEAF[0]);
      }
    });
    // Round golden kadamba flowers
    blobs.forEach(function(b, i) {
      [[-0.45, 0.25], [0.35, -0.3], [0.4, 0.5]].forEach(function(p, k) {
        if ((i + k) % 3 === 2) return;
        a.ball(b[0] + p[0] * b[2], b[1] + p[1] * b[3], 2.5, 2.5, GOLD);
      });
    });
    return a.outline();
  }

  function buildBush() {
    var a = new Art(58, 24);
    [[11, 16, 10, 8], [47, 16, 10, 8], [22, 12, 11, 10], [37, 11, 11, 10]].forEach(function(b) {
      a.ball(b[0], b[1] + 1, b[2], b[3], LEAF[3]);
      a.ball(b[0], b[1], b[2], b[3], LEAF);
    });
    a.box(2, 18, 54, 5, LEAF[2]);
    [[10, 13], [17, 8], [24, 15], [31, 7], [36, 14], [43, 9], [48, 16]].forEach(function(p, i) {
      a.ball(p[0], p[1], 2.5, 2.5, i % 2 ? GOLD : ["#FFC28A", "#FF8A1C", "#D85A10", "#A83A0C"]);
    });
    return a.outline();
  }

  function buildCow() {
    var a = new Art(56, 40);
    var W = ["#FFFFFF", "#FAF0DC", "#DCC8A8", "#B09A80"];
    a.box(9, 26, 5, 12, W[1]); a.box(13, 26, 1, 12, W[2]);
    a.box(18, 27, 4, 11, W[2]);
    a.box(31, 27, 4, 11, W[2]);
    a.box(35, 26, 5, 12, W[1]); a.box(39, 26, 1, 12, W[2]);
    [9, 18, 31, 35].forEach(function(x) { a.box(x, 36, 5, 2, "#54404C"); });
    a.ball(24, 21, 18, 9, W);
    a.ball(35, 14, 6, 6, W);
    a.ball(16, 18, 5, 4, "#C07848");
    a.ball(27, 23, 4, 3, "#C07848");
    a.line(6, 17, 4, 28, W[2]);
    a.ball(4, 30, 2, 3, "#54404C");
    a.form(43, 12, 8, function(t) { return 4 + t * 3; }, W);
    a.ball(46, 14, 7, 6, W);
    a.ball(50, 18, 4, 3, "#F0B8A4");
    a.px(51, 18, INK);
    a.box(47, 12, 2, 2, INK);
    a.px(47, 12, "#FFFFFF");
    a.ball(37, 11, 3.5, 2, "#DCC8A8");
    a.line(42, 8, 40, 3, GOLD[2]); a.line(43, 8, 41, 3, GOLD[1]);
    a.line(49, 8, 51, 3, GOLD[2]); a.line(48, 8, 50, 3, GOLD[1]);
    a.box(45, 9, 2, 2, "#D82838");
    [[39, 16], [38, 19], [38, 22], [40, 25], [43, 26], [46, 24]].forEach(function(p, i) { a.ball(p[0], p[1], 2, 2, i % 2 ? "#FF8A1C" : "#FFC928"); });
    return a.outline();
  }

  function buildPeacock() {
    var a = new Art(58, 50);
    var i;
    // Open fan
    for (var r = 26; r > 8; r -= 1) {
      for (i = 0; i <= 90; i++) {
        var ang = Math.PI + i / 90 * Math.PI;
        a.box(28 + Math.cos(ang) * r, 34 + Math.sin(ang) * r, 2, 2, r > 23 ? LEAF[2] : (i % 10 < 2 ? "#0E7A6E" : r > 14 ? "#17A088" : "#0E7A6E"));
      }
    }
    for (var ring = 0; ring < 2; ring++) {
      for (i = 0; i < 8 - ring; i++) {
        var an = Math.PI + (i + 0.5 + ring * 0.0) / (8 - ring) * Math.PI;
        var rr = ring ? 14 : 21;
        var ex = 29 + Math.cos(an) * rr;
        var ey = 35 + Math.sin(an) * rr;
        a.ball(ex, ey, 2.8, 2.8, GOLD[1]);
        a.ball(ex, ey, 1.8, 1.8, "#2B3FC0");
      }
    }
    var B = ["#7FA8FF", "#2F5BE0", "#2040A8", "#162C78"];
    a.ball(29, 37, 7, 8, B);
    a.form(30, 18, 16, function(t) { return 2.5 + t * 2; }, B);
    a.ball(31, 17, 3.5, 3.5, B);
    a.box(34, 17, 3, 1, GOLD[2]);
    a.px(32, 16, "#FFFFFF");
    a.px(33, 16, INK);
    [28, 31, 34].forEach(function(x) { a.line(31, 13, x, 9, "#162C78"); a.px(x, 9, GOLD[1]); });
    a.box(26, 44, 1, 5, GOLD[3]);
    a.box(32, 44, 1, 5, GOLD[3]);
    a.box(25, 48, 4, 1, GOLD[3]);
    a.box(31, 48, 4, 1, GOLD[3]);
    return a.outline();
  }

  function buildMonkey() {
    var a = new Art(76, 74);
    var F = ["#D8A468", "#A8703C", "#7C4C28", "#54301C"];
    a.wall(4, 42, 68, 30, ROSE, 6);
    a.box(2, 38, 72, 5, STONE[1]);
    a.box(2, 38, 72, 1, STONE[0]);
    a.box(2, 42, 72, 1, STONE[3]);
    // Tail
    for (var t = 0; t < 26; t++) a.box(17 - Math.sin(t / 26 * 3.6) * 9, 36 - t, 2, 2, t % 2 ? F[1] : F[2]);
    a.ball(28, 28, 8, 9, F);
    a.ball(30, 30, 4, 6, "#F0C898");
    a.ball(33, 14, 8, 7.5, F);
    a.ball(26, 13, 2.5, 3, "#F0B098");
    a.ball(35, 16, 5, 5, "#F6C8A8");
    a.box(34, 13, 1, 2, INK);
    a.box(38, 13, 1, 2, INK);
    a.box(34, 18, 5, 1, "#8A2838");
    a.px(39, 17, "#8A2838");
    a.box(22, 34, 7, 4, F[1]);
    a.box(30, 34, 8, 4, F[1]);
    a.box(36, 36, 4, 2, "#F0C898");
    // Arm holding the stolen glasses
    a.line(33, 24, 44, 19, F[1]); a.line(33, 25, 44, 20, F[1]); a.line(33, 26, 44, 21, F[2]);
    a.ball(45, 19, 2, 2, "#F0C898");
    a.ball(50, 14, 4, 4, INK); a.ball(50, 14, 2.6, 2.6, "#A8E8FF");
    a.ball(60, 14, 4, 4, INK); a.ball(60, 14, 2.6, 2.6, "#A8E8FF");
    a.box(54, 13, 3, 1, INK);
    a.px(49, 13, "#FFFFFF");
    a.px(59, 13, "#FFFFFF");
    a.box(5, 50, 66, 20, "#FFF3D2");
    a.box(5, 50, 66, 1, "#FFFFFF");
    a.box(5, 69, 66, 1, "#D0A868");
    a.text("CHASHMA", 17, 52, "#B3202C");
    a.text("SAMBHAL KE", 8, 61, "#1F3F8C");
    return a.outline();
  }

  function buildDog() {
    var a = new Art(36, 18);
    var D = ["#F0C088", "#D08C4C", "#A46430", "#74421F"];
    a.ball(17, 11, 12, 5, D);
    a.ball(27, 11, 5, 4.5, D);
    a.ball(31, 13, 3, 2, "#F6D8B0");
    a.px(33, 12, INK);
    a.box(26, 10, 3, 1, INK);
    a.ball(24, 9, 2, 3, D[3]);
    a.line(5, 11, 3, 14, D[2]); a.line(3, 14, 8, 15, D[1]);
    a.box(10, 14, 8, 2, D[1]);
    a.box(20, 15, 9, 1, D[2]);
    return a.outline();
  }

  function buildAuto() {
    var a = new Art(66, 50);
    var Y = ["#FFF29A", "#FFCC28", "#E8981C", "#B0660F"];
    var G = ["#8AE27A", "#2FA84A", "#1B7A36", "#0F5228"];
    // Cabin openings
    a.box(12, 12, 40, 26, "#3A2440");
    // Roof
    a.form(31, 4, 10, function(t) { return 19 + Math.sqrt(t) * 6; }, Y);
    a.box(7, 13, 50, 2, Y[2]);
    // Back panel, pillar, front
    a.box(6, 14, 9, 25, Y[1]); a.box(6, 14, 2, 25, Y[0]);
    a.box(32, 14, 3, 14, Y[1]); a.box(34, 14, 1, 14, Y[3]);
    a.line(50, 14, 58, 28, Y[1]); a.line(49, 14, 57, 28, Y[2]); a.line(51, 14, 59, 28, Y[0]);
    a.line(47, 15, 54, 27, "#A8E8FF"); a.line(46, 15, 53, 27, "#A8E8FF");
    // Seat and driver bar
    a.box(16, 24, 14, 5, "#C82838"); a.box(16, 24, 14, 1, "#FF7A7A");
    a.line(44, 22, 48, 28, STEEL[2]);
    // Lower body
    a.box(4, 28, 57, 11, G[1]);
    a.box(4, 28, 57, 1, G[0]);
    a.box(4, 36, 57, 3, G[2]);
    a.box(8, 31, 45, 1, Y[1]);
    a.ball(60, 31, 3, 3, Y);
    a.px(60, 30, "#FFFFFF");
    a.box(53, 38, 10, 3, G[2]);
    [15, 53].forEach(function(x) {
      a.ball(x, 42, 7, 6.5, "#2A2438");
      a.ball(x, 42, 3.5, 3.5, STEEL);
      a.px(x, 42, INK);
    });
    return a.outline();
  }

  function buildBoat() {
    var a = new Art(70, 40);
    a.form(35, 27, 9, function(t) { return 32 - t * t * 11; }, WOOD);
    a.box(4, 27, 62, 2, "#E0303A");
    a.box(6, 29, 58, 1, GOLD[1]);
    a.box(20, 10, 1, 17, WOOD[3]);
    a.box(50, 10, 1, 17, WOOD[3]);
    a.form(35, 4, 8, function(t) { return 14 + Math.sqrt(t) * 5; }, ["#FFD08A", "#FF9A2C", "#DC6A14", "#A8460E"]);
    for (var x = 18; x < 53; x += 4) a.box(x, 12, 2, 2, "#FFF1D0");
    a.rows(8, 14, ["..kk...", ".kkkk..", ".ssss..", ".ssss..", "..ww...", ".wwww..", "wwwwww.", "wwwwwww", ".wwww.s", ".wwww..", ".wwww..", ".wwww..", ".wwww.."], { k: INK, s: "#C8804C", w: "#FFFFFF" });
    a.line(15, 8, 2, 38, WOOD[1]);
    return a.outline();
  }

  // Electric pole with insulators; boards: "LOST", "HORN", "MONKEY", "440V", "KITE" or none
  function buildPole(board) {
    var a = new Art(56, 178);
    a.box(26, 4, 4, 173, "#8C7C88");
    a.box(26, 4, 1, 173, "#C8BCC0");
    a.box(29, 4, 1, 173, "#5C4C60");
    for (var i = 60; i < 170; i += 12) a.box(26, i, 4, 1, "#5C4C60");
    a.box(24, 170, 8, 7, "#A89CA0");
    a.box(24, 170, 8, 1, "#D8CCD0");
    [[8, 40, 12], [12, 32, 24]].forEach(function(arm) {
      a.box(arm[0], arm[2], arm[1], 3, WOOD[1]);
      a.box(arm[0], arm[2], arm[1], 1, WOOD[0]);
      [arm[0] + 1, arm[0] + arm[1] - 5].forEach(function(x) {
        a.box(x + 1, arm[2] - 4, 2, 4, CREAM[1]);
        a.box(x, arm[2] - 3, 4, 2, CREAM[0]);
        a.box(x + 3, arm[2] - 3, 1, 2, CREAM[3]);
      });
    });
    a.line(12, 15, 25, 30, WOOD[2]);
    a.line(43, 15, 30, 30, WOOD[2]);
    // Lost poster for the flying chappal
    if (board === "LOST") {
      a.box(11, 78, 34, 36, INK);
      a.box(12, 79, 32, 34, "#FFF6D8");
      a.box(12, 111, 32, 2, "#E0CFA0");
      a.text("LOST", 17, 82, "#B3202C");
      a.box(26, 77, 3, 3, "#E8344A");
      // One chappal seen from above: sole, then the V strap
      var sole = function(t) { return t < 0.12 ? 4 : t < 0.42 ? 6 : t < 0.68 ? 4 : t < 0.92 ? 5 : 3; };
      a.form(28, 90, 22, function(t) { return sole(t) + 1; }, [INK, INK, INK, INK]);
      a.form(28, 91, 20, sole, ["#FFFFFF", "#F4E4C0", "#F4E4C0", "#D8C090"]);
      [0, 1].forEach(function(d) {
        a.line(27, 95 + d, 22, 102 + d, "#2468D8");
        a.line(28, 95 + d, 33, 102 + d, "#2468D8");
      });
      a.box(27, 94, 2, 3, "#1C3C98");
    }
    // The line painted on the back of every truck
    if (board === "HORN") {
      a.box(5, 77, 46, 35, INK);
      a.box(6, 78, 44, 33, "#E8344A");
      a.box(8, 80, 40, 29, "#FFC928");
      a.text("HORN", 17, 82, "#1F5FA8");
      a.text("OK", 23, 91, "#B3202C");
      a.text("PLEASE", 11, 100, "#1F5FA8");
      [[14, 93], [40, 93]].forEach(function(p) {
        a.box(p[0], p[1], 2, 4, "#2A8C4A");
        a.box(p[0] - 1, p[1] + 1, 4, 2, "#2A8C4A");
      });
    }
    // Warning sign just before the monkey
    if (board === "MONKEY") {
      for (var m = 0; m <= 40; m++) {
        var mw = 20 - Math.abs(20 - m);
        a.box(28 - mw, 74 + m, mw * 2 + 1, 1, INK);
        if (mw > 1) a.box(28 - mw + 2, 74 + m, mw * 2 - 3, 1, "#FFC928");
      }
      a.ball(20.5, 92, 3, 3, "#6E3F22");
      a.ball(36.5, 92, 3, 3, "#6E3F22");
      a.ball(28.5, 93, 8, 8, "#6E3F22");
      a.ball(25.5, 92, 3.5, 3.5, "#F4C89A");
      a.ball(31.5, 92, 3.5, 3.5, "#F4C89A");
      a.ball(28.5, 97, 5.5, 3.5, "#F4C89A");
      a.box(25, 91, 2, 3, INK);
      a.box(30, 91, 2, 3, INK);
      a.box(26, 98, 5, 1, INK);
    }
    if (board === "440V") a.sign("440V", 28, 84, "#FFC928", INK);
    if (board === "KITE") {
      for (var y = -8; y <= 8; y++) a.box(43 - (8 - Math.abs(y)), 32 + y, (8 - Math.abs(y)) * 2 + 1, 1, y < 0 ? "#F0407E" : "#FFC928");
      a.line(43, 24, 43, 40, INK);
      [[43, 42], [45, 45], [43, 48], [45, 51]].forEach(function(p, n) { a.box(p[0], p[1], 3, 2, n % 2 ? "#F0407E" : "#38B85A"); });
    }
    return a.outline();
  }

  function buildCrow(flying) {
    var a = new Art(18, 14);
    a.ball(8, 8, 5, 3, ["#6C6888", "#3C3850", "#282438", "#1C1430"]);
    a.ball(13, 5, 2.5, 2.5, "#3C3850");
    a.box(15, 5, 2, 1, GOLD[1]);
    a.px(13, 4, "#FFFFFF");
    a.box(1, 8, 4, 2, "#282438");
    if (flying) a.form(7, 0, 7, function(t) { return 1 + t * 3; }, ["#6C6888", "#3C3850", "#282438", "#1C1430"]);
    else { a.box(7, 11, 1, 2, GOLD[2]); a.box(10, 11, 1, 2, GOLD[2]); }
    return a.outline();
  }

  function buildTrophy() {
    var a = new Art(34, 34);
    [[4, 8], [28, 8]].forEach(function(h, k) {
      for (var t = 0; t < 40; t++) {
        var ang = t / 40 * Math.PI * 2;
        a.box(h[0] + 1 + Math.cos(ang) * 4, h[1] + 3 + Math.sin(ang) * 5, 2, 2, k ? GOLD[2] : GOLD[1]);
      }
    });
    a.form(17, 3, 18, function(t) { return t < 0.55 ? 10 : 10 - Math.pow((t - 0.55) / 0.45, 1.5) * 8; }, GOLD);
    a.box(6, 2, 22, 3, GOLD[0]);
    a.box(6, 4, 22, 1, GOLD[2]);
    a.box(15, 21, 4, 6, GOLD[2]);
    a.box(15, 21, 1, 6, GOLD[1]);
    a.box(10, 27, 14, 4, GOLD[1]);
    a.box(10, 27, 14, 1, GOLD[0]);
    a.box(10, 30, 14, 1, GOLD[3]);
    a.rows(13, 7, ["...w...", "..www..", "wwwwwww", ".wwwww.", ".ww.ww.", ".w...w."], { w: "#FFFFFF" });
    return a.outline();
  }

  function buildPedestal() {
    var a = new Art(42, 22);
    a.box(5, 5, 32, 16, "#B3202C");
    a.box(5, 5, 3, 16, "#E0505C");
    a.box(33, 5, 4, 16, "#7A1420");
    a.box(2, 1, 38, 4, GOLD[1]);
    a.box(2, 1, 38, 1, GOLD[0]);
    a.box(2, 4, 38, 1, GOLD[3]);
    a.box(16, 8, 10, 10, GOLD[1]);
    a.box(20, 9, 2, 8, INK);
    a.box(19, 10, 1, 1, INK);
    a.box(19, 16, 4, 1, INK);
    return a.outline();
  }

  function buildFloor() {
    var a = new Art(16, 16);
    a.box(0, 0, 16, 16, STONE[2]);
    a.box(0, 0, 16, 1, "#FFF3CC");
    a.box(0, 1, 16, 10, STONE[1]);
    a.box(0, 1, 1, 10, STONE[0]);
    a.box(15, 1, 1, 10, STONE[3]);
    a.box(0, 11, 16, 1, INK);
    // Carved lotus
    a.rows(3, 3, ["....b....", "...bbb...", ".b.bbb.b.", "bbbbbbbbb", ".bbbbbbb.", "..bbbbb.."], { b: STONE[3] });
    a.rows(3, 2, ["....l....", "...l.....", ".l.l.....", "l........"], { l: "#FFF3CC" });
    // Bricks below
    a.box(0, 12, 16, 4, ROSE[2]);
    a.box(0, 12, 16, 1, ROSE[1]);
    a.box(7, 12, 1, 4, INK);
    a.box(15, 12, 1, 4, INK);
    a.box(0, 15, 16, 1, ROSE[3]);
    return a;
  }

  // -------------------------------------------------------------------------
  // PICTURES FOR THE POP-UPS (96x60)
  // -------------------------------------------------------------------------
  function pic(top, low) {
    var a = new Art(96, 60);
    a.box(0, 0, 96, 60, top);
    a.box(0, 42, 96, 18, low);
    for (var x = 0; x < 96; x += 4) { a.box(x, 41, 2, 1, low); }
    return a;
  }
  function screen(a, x, y, w, h, bg) {
    a.box(x - 2, y - 2, w + 4, h + 4, INK);
    a.box(x - 1, y - 1, w + 2, h + 2, STEEL[1]);
    a.box(x, y, w, h, bg);
  }
  function candles(a, x, base, list) {
    list.forEach(function(c, i) {
      var col = c[1] > 0 ? "#38C870" : "#F0506C";
      a.box(x + i * 6 + 1, base - c[0] - 7, 1, 13, col);
      a.box(x + i * 6, base - c[0] - 4, 3, 7, col);
    });
  }
  function picTrading() {
    var a = pic("#2B3FA0", "#1C2A78");
    screen(a, 8, 8, 50, 34, "#141432");
    for (var i = 14; i < 40; i += 7) a.box(8, i, 50, 1, "#28285C");
    candles(a, 11, 34, [[0, 1], [4, 1], [2, -1], [7, 1], [11, 1], [9, -1], [14, 1], [18, 1]]);
    a.box(28, 44, 10, 5, STEEL[2]); a.box(22, 49, 22, 2, STEEL[1]);
    screen(a, 68, 10, 18, 38, "#141432");
    candles(a, 71, 28, [[0, -1], [4, 1], [8, 1]]);
    a.box(70, 36, 6, 4, "#38C870"); a.box(78, 36, 6, 4, "#F0506C"); a.box(70, 42, 14, 2, STEEL[2]);
    return a;
  }
  function picPhone() {
    var a = pic("#FF9A5C", "#D8603C");
    screen(a, 38, 6, 22, 44, "#FFFDF0");
    a.box(40, 8, 18, 8, BLUE[1]); a.box(40, 18, 8, 8, GOLD[1]); a.box(50, 18, 8, 8, LEAF[1]);
    a.box(40, 28, 18, 2, STEEL[2]); a.box(40, 32, 12, 2, STEEL[2]); a.box(42, 40, 14, 6, "#E0303A");
    a.line(12, 40, 26, 18, GOLD[1]); a.line(13, 40, 27, 18, GOLD[2]); a.box(10, 40, 4, 4, INK);
    a.box(70, 18, 16, 16, CREAM[0]); a.box(72, 20, 5, 5, "#F0407E"); a.box(79, 20, 5, 5, BLUE[1]); a.box(72, 27, 5, 5, LEAF[1]); a.box(79, 27, 5, 5, GOLD[1]);
    return a;
  }
  function picInvest() {
    var a = pic("#1F8C7C", "#14645C");
    [[12, 10], [22, 17], [32, 24], [42, 33]].forEach(function(b) {
      a.box(b[0] - 1, 49 - b[1], 9, b[1] + 1, INK);
      a.box(b[0], 50 - b[1], 7, b[1] - 1, LEAF[1]); a.box(b[0], 50 - b[1], 2, b[1] - 1, LEAF[0]);
    });
    for (var y = -16; y <= 16; y++) for (var x = -16; x <= 16; x++) if (x * x + y * y < 250) {
      var t = Math.atan2(y, x);
      a.px(72 + x, 28 + y, x * x + y * y > 210 ? INK : t < -0.6 ? GOLD[1] : t < 1.4 ? "#F0407E" : BLUE[1]);
    }
    a.box(70, 26, 5, 5, CREAM[0]);
    return a;
  }
  function picSystem() {
    var a = pic("#7A4CD0", "#5630A0");
    a.box(8, 8, 80, 42, INK); a.box(9, 9, 78, 40, CREAM[0]);
    ["#E0303A", "#FF8A1C", "#FFC928", "#38B85A", "#3D9BE8", "#7A4CD0"].forEach(function(c, i) { a.box(13 + i * 8, 13, 6, 6, INK); a.box(14 + i * 8, 14, 4, 4, c); });
    a.box(13, 24, 22, 8, BLUE[1]); a.box(13, 24, 22, 1, BLUE[0]); a.box(18, 27, 12, 2, "#FFFFFF");
    a.box(13, 36, 22, 8, INK); a.box(14, 37, 20, 6, CREAM[0]); a.box(18, 39, 12, 2, INK);
    a.box(40, 24, 12, 7, LEAF[1]); a.box(47, 25, 4, 5, "#FFFFFF"); a.box(40, 36, 12, 7, STEEL[2]); a.box(41, 37, 4, 5, "#FFFFFF");
    a.box(57, 23, 26, 22, STEEL[1]); a.box(59, 25, 22, 8, "#F0407E"); a.box(59, 36, 16, 2, INK); a.box(59, 40, 11, 2, STEEL[3]);
    return a;
  }
  function picBridge() {
    var a = pic("#7CC6F6", "#2F7FD0");
    a.box(0, 32, 56, 4, INK); a.box(0, 33, 56, 2, "#E0503A");
    [12, 40].forEach(function(x) {
      a.box(x - 1, 8, 6, 44, INK); a.box(x, 9, 4, 42, "#E0503A"); a.box(x, 9, 1, 42, "#FFA080");
      for (var i = 0; i < 5; i++) { a.line(x + 1, 10 + i * 2, x - 14 + i * 3, 32, INK); a.line(x + 3, 10 + i * 2, x + 16 - i * 3, 32, INK); }
    });
    a.box(60, 22, 32, 16, INK); a.box(61, 23, 30, 14, GOLD[1]); a.box(61, 23, 30, 2, GOLD[0]); a.box(61, 35, 30, 2, GOLD[2]);
    a.text("CLICK", 62, 26, INK);
    a.rows(78, 36, ["w", "ww", "www", "wwww", "wwwww", "www", ".ww"], { w: "#FFFFFF" });
    return a;
  }
  function picChai() {
    var a = pic("#FFC070", "#C86838");
    a.box(34, 20, 26, 30, INK);
    a.box(35, 21, 24, 28, "#E89A50"); a.box(35, 21, 24, 4, "#FFF6E0"); a.box(35, 25, 4, 24, "#FFD0A0"); a.box(54, 25, 5, 24, "#B06C34");
    for (var i = 41; i < 54; i += 5) a.box(i, 27, 1, 20, "#C87C3C");
    [40, 47, 54].forEach(function(x, k) { for (var y = 0; y < 12; y++) a.box(x + Math.round(Math.sin(y * 0.8 + k) * 1.5), 5 + y, 2, 1, "#FFFFFF"); });
    [[70, 46], [78, 44]].forEach(function(p) { a.ball(p[0], p[1], 7, 5, INK); a.ball(p[0], p[1], 6, 4, GOLD); });
    return a;
  }
  function picSchool() {
    var a = pic("#58B858", "#2C7C40");
    screen(a, 10, 8, 48, 32, "#1E5A44");
    a.text("ABC", 16, 13, "#FFFFFF"); a.line(16, 26, 50, 26, "#A8D8C0"); a.line(16, 31, 40, 31, "#A8D8C0");
    a.ball(74, 34, 10, 9, ["#E8E8F8", "#B8BCD8", "#8890B8", "#60689C"]); a.ball(68, 22, 6, 6, "#8890B8"); a.box(60, 22, 4, 2, GOLD[2]);
    a.px(66, 21, INK); a.box(62, 14, 13, 2, INK); a.box(65, 12, 7, 2, INK); a.box(75, 16, 1, 5, GOLD[1]);
    a.box(56, 43, 34, 8, INK); a.box(57, 44, 32, 6, "#E0503A"); a.box(59, 46, 30, 3, CREAM[0]);
    return a;
  }
  function picWeb() {
    var a = pic("#F078A8", "#C04880");
    screen(a, 12, 8, 72, 40, "#FFFDF0");
    a.box(12, 8, 72, 6, INK); ["#F0506C", "#FFC928", "#38C870"].forEach(function(c, i) { a.box(14 + i * 4, 10, 2, 2, c); });
    a.box(16, 18, 34, 5, BLUE[2]); a.box(16, 26, 26, 2, STEEL[2]); a.box(16, 30, 30, 2, STEEL[2]); a.box(16, 36, 16, 7, "#F0407E");
    a.box(54, 18, 26, 25, BLUE[0]); a.ball(73, 24, 3, 3, GOLD[1]); a.form(64, 28, 15, function(t) { return t * 9; }, LEAF);
    return a;
  }
  function picTower() {
    var a = pic("#7CC6F6", "#4C8C5C");
    [[14, 24, 18], [36, 8, 24], [66, 18, 18]].forEach(function(b, k) {
      a.box(b[0] - 1, b[1] - 1, b[2] + 2, 53 - b[1], INK);
      a.box(b[0], b[1], b[2], 51 - b[1], [BLUE[2], "#F2C27E", BLUE[1]][k]);
      for (var y = b[1] + 4; y < 46; y += 6) for (var x = b[0] + 3; x < b[0] + b[2] - 3; x += 5) a.box(x, y, 3, 3, k === 1 ? WOOD[2] : "#FFF29A");
    });
    a.box(47, 3, 1, 6, INK); a.box(48, 3, 7, 4, GOLD[1]);
    return a;
  }
  function picMail() {
    var a = pic("#FFC070", "#C86838");
    a.box(22, 13, 52, 34, INK); a.box(23, 14, 50, 32, CREAM[0]);
    a.line(23, 45, 43, 30, CREAM[3]); a.line(72, 45, 52, 30, CREAM[3]);
    a.line(23, 14, 48, 34, INK); a.line(72, 14, 48, 34, INK); a.line(23, 15, 48, 35, CREAM[2]); a.line(72, 15, 48, 35, CREAM[2]);
    a.ball(48, 33, 6, 6, "#E0303A"); a.box(46, 30, 2, 2, "#FF9A9A");
    return a;
  }
  function picEditorial() {
    var a = pic("#F4EFE4", "#F4EFE4");
    a.box(0, 0, 96, 60, "#F4EFE4");
    a.box(6, 5, 84, 1, INK); a.box(6, 8, 20, 1, INK); a.box(70, 8, 20, 1, INK);
    a.x.imageSmoothingEnabled = false;
    var t = new Art(23, 7); t.text("WORK", 0, 0, INK); a.x.drawImage(t.c, 6, 13, 46, 14);
    a.box(58, 13, 32, 34, INK); a.box(59, 14, 30, 32, "#E0503A"); a.ball(74, 28, 8, 8, "#F4EFE4"); a.box(59, 40, 30, 6, INK);
    [32, 35, 38, 41, 44, 47].forEach(function(y, i) { a.box(6, y, 22, 1, "#7C7468"); a.box(31, y, i === 5 ? 12 : 22, 1, "#7C7468"); });
    a.box(6, 53, 84, 1, INK);
    return a;
  }
  function picWindows() {
    var a = pic("#008080", "#008080");
    a.box(0, 0, 96, 60, "#008080");
    [6, 20, 34].forEach(function(y, i) { a.box(5, y, 8, 7, INK); a.box(6, y + 1, 6, 5, ["#FFC928", "#FFFFFF", "#3D9BE8"][i]); a.box(4, y + 9, 10, 1, "#FFFFFF"); });
    a.box(24, 7, 62, 38, INK); a.box(24, 7, 61, 37, "#FFFFFF"); a.box(25, 8, 60, 36, "#C0C0C0");
    a.box(26, 9, 58, 6, "#000080"); a.box(28, 11, 16, 2, "#FFFFFF"); a.box(78, 10, 5, 4, "#C0C0C0"); a.px(80, 11, INK); a.px(81, 12, INK);
    for (var y = 0; y < 4; y++) for (var x = 0; x < 7; x++) {
      a.box(28 + x * 8, 17 + y * 6, 7, 5, "#808080"); a.box(28 + x * 8, 17 + y * 6, 6, 4, "#FFFFFF"); a.box(29 + x * 8, 18 + y * 6, 5, 3, "#C0C0C0");
    }
    a.box(45, 24, 2, 2, "#E0303A"); a.box(61, 30, 2, 2, "#0000FF"); a.box(37, 36, 2, 2, "#008000");
    a.box(0, 51, 96, 9, "#C0C0C0"); a.box(0, 51, 96, 1, "#FFFFFF"); a.box(2, 53, 18, 6, "#FFFFFF"); a.box(3, 54, 17, 5, "#A8A8A8");
    a.box(4, 55, 2, 2, "#E0303A"); a.box(7, 55, 2, 2, "#38B85A"); a.box(11, 56, 7, 1, INK);
    return a;
  }
  function picDesign() {
    var a = pic("#1E1E1E", "#1E1E1E");
    a.box(0, 0, 96, 60, "#1E1E1E");
    a.box(0, 0, 96, 7, "#2C2C2C"); a.box(0, 7, 17, 53, "#2C2C2C"); a.box(79, 7, 17, 53, "#2C2C2C");
    [12, 17, 22, 27, 32].forEach(function(y, i) { a.box(i % 2 ? 6 : 3, y, 9, 1, "#A0A0A0"); a.box(82, y, 10, 2, i % 2 ? "#3D9BE8" : "#606060"); });
    ["#F0506C", "#FF8A1C", "#7A4CD0", "#3D9BE8", "#38C870"].forEach(function(c, i) { a.box(3 + i * 3, 2, 2, 3, c); });
    a.box(22, 13, 32, 38, "#FFFFFF"); a.box(25, 16, 26, 14, "#7A4CD0"); a.box(25, 33, 18, 2, INK); a.box(25, 38, 24, 1, "#A0A0A0"); a.box(25, 41, 22, 1, "#A0A0A0"); a.box(25, 45, 9, 4, "#F0506C");
    a.box(59, 13, 16, 24, "#FFFFFF"); a.box(61, 15, 12, 8, "#FF8A1C"); a.box(61, 26, 12, 1, INK); a.box(61, 29, 8, 1, "#A0A0A0");
    a.box(21, 12, 34, 1, "#3D9BE8"); a.box(21, 51, 34, 1, "#3D9BE8"); a.box(21, 12, 1, 40, "#3D9BE8"); a.box(54, 12, 1, 40, "#3D9BE8");
    [[20, 11], [53, 11], [20, 50], [53, 50]].forEach(function(p) { a.box(p[0], p[1], 3, 3, "#3D9BE8"); a.px(p[0] + 1, p[1] + 1, "#FFFFFF"); });
    a.rows(62, 42, ["r", "rr", "rrr", "rrrr", "rrrrr", "rr", "..r"], { r: "#F0506C" }); a.box(67, 48, 10, 4, "#F0506C");
    return a;
  }
  // 3D Scroll: a face made of dots on a turntable, half night and half day
  function picScroll() {
    var a = pic("#0B0B0C", "#0B0B0C");
    a.box(0, 0, 96, 60, "#0B0B0C"); a.box(72, 0, 24, 60, "#F3F3EF");
    for (var y = 0; y < 60; y += 4) { a.box(60, y, 1, 1, "#F3F3EF"); a.box(64, y, 2, 2, "#F3F3EF"); a.box(68, y, 3, 3, "#F3F3EF"); }
    for (var fy = -17; fy <= 17; fy++) for (var fx = -13; fx <= 13; fx++) {
      if (fx * fx / 169 + fy * fy / 289 > 1 || (fx * 7 + fy * 13 + 400) % 5 < (fx < 0 ? 1 : 3)) continue;
      a.px(40 + fx, 25 + fy, "#F3F3EF");
    }
    a.box(32, 21, 6, 3, "#0B0B0C"); a.box(43, 21, 6, 3, "#0B0B0C"); a.box(34, 22, 2, 1, "#3DF073"); a.box(45, 22, 2, 1, "#3DF073");
    a.box(35, 34, 11, 2, "#0B0B0C");
    a.box(12, 46, 56, 3, "#5A5A5E"); a.box(12, 49, 56, 3, "#2C2C30");
    return a;
  }
  function picRoad() {
    var a = pic("#5CB4F0", "#2F7FD0");
    a.x.imageSmoothingEnabled = false;
    a.x.drawImage(get("ghat").canvas, 5, 1, 86, 56);
    a.box(0, 54, 96, 6, STONE[1]); a.box(0, 54, 96, 1, STONE[0]);
    return a;
  }
  function buildPoster(art) {
    var a = new Art(104, 68);
    a.box(1, 1, 102, 66, WOOD[1]); a.box(1, 1, 102, 1, WOOD[0]); a.box(1, 65, 102, 2, WOOD[3]); a.box(3, 3, 98, 62, INK);
    a.x.drawImage(art.c, 4, 4);
    return a.outline();
  }
  // The room at the end where Mario picks another theme
  function buildRoom() {
    var a = new Art(64, 64);
    a.box(0, 0, 64, 64, "#2A2150");
    for (var y = 0; y < 64; y += 8) for (var x = 0; x < 64; x += 16) {
      var o = y % 16 ? 8 : 0;
      a.box((x + o) % 64, y, 15, 7, (x * 3 + y * 5) % 7 < 2 ? "#3A2E6C" : "#33285F");
      a.box((x + o) % 64, y, 15, 1, "#463A80");
    }
    return a;
  }
  function drawRoom(context, scrollX, w) {
    for (var y = 0; y < 480; y += 128) tile(context, "room", scrollX, y, w);
    ["posterEditorial", "posterWindows", "posterDesign", "posterScroll"].forEach(function(name, i) {
      context.drawImage(get(name).canvas, Math.round((48 + i * 56) * 4 - 104 - scrollX), 104);
    });
    context.drawImage(get("posterRoad").canvas, Math.round(272 * 4 - 104 - scrollX), 104);
  }
  function picBadge(text, pal) {
    var a = pic(CREAM[2], CREAM[3]);
    a.box(28, 8, 40, 42, INK); a.box(29, 9, 38, 40, pal[1]); a.box(29, 9, 38, 3, pal[0]); a.box(29, 46, 38, 3, pal[2]);
    var t = new Art(11, 7); t.text(text, 0, 0, "#FFFFFF");
    a.x.imageSmoothingEnabled = false; a.x.drawImage(t.c, 32, 19, 33, 21);
    return a;
  }

  // -------------------------------------------------------------------------
  // PART 5: PUTTING THE ROAD TOGETHER
  // -------------------------------------------------------------------------
  var made = {};
  var makers = {
    bank: buildFarBank, ghat: buildGhat, haveli: buildHaveli, peda: buildPeda, chai: buildChai,
    kachori: buildKachori, holi: buildHoli, gate: buildGate, tree: function() { return buildTree(false); },
    bigtree: function() { return buildTree(true); }, bush: buildBush, cow: buildCow, peacock: buildPeacock,
    monkey: buildMonkey, dog: buildDog, auto: buildAuto, boat: buildBoat, floor: buildFloor,
    pole: function() { return buildPole(); }, poleLost: function() { return buildPole("LOST"); },
    poleHorn: function() { return buildPole("HORN"); }, poleMonkey: function() { return buildPole("MONKEY"); },
    pole440: function() { return buildPole("440V"); }, poleKite: function() { return buildPole("KITE"); },
    crow: function() { return buildCrow(false); }, crowFly: function() { return buildCrow(true); },
    picTrading: picTrading, picInvest: picInvest, picSystem: picSystem, picBridge: picBridge, picChai: picChai, picPhone: picPhone,
    trophy: buildTrophy, pedestal: buildPedestal, room: buildRoom, posterEditorial: function() { return buildPoster(picEditorial()); }, posterWindows: function() { return buildPoster(picWindows()); },
    posterScroll: function() { return buildPoster(picScroll()); },
    posterDesign: function() { return buildPoster(picDesign()); }, posterRoad: function() { return buildPoster(picRoad()); },
    picSchool: picSchool, picWeb: picWeb, picTower: picTower, picMail: picMail,
    picLinkedin: function() { return picBadge("IN", BLUE); }, picBehance: function() { return picBadge("BE", ["#8FA8FF", "#2F5BE0", "#2040A8", "#162C78"]); },
    cloud1: function() { return buildCloud(1); }, cloud2: function() { return buildCloud(2); }, cloud3: function() { return buildCloud(3); }
  };
  function get(name) {
    if (!made[name]) {
      var art = makers[name]();
      var c = document.createElement("canvas");
      c.width = art.w * 2;
      c.height = art.h * 2;
      var x = c.getContext("2d");
      x.imageSmoothingEnabled = false;
      x.drawImage(art.c, 0, 0, c.width, c.height);
      made[name] = { canvas: c, art: art };
    }
    return made[name];
  }

  // Same data format as the sprites in library.js: every art pixel twice across, one row per art row
  function toSprite(name) {
    var art = get(name).art;
    var src = art.x.getImageData(0, 0, art.w, art.h).data;
    var out = new Uint8ClampedArray(art.w * art.h * 8);
    for (var i = 0; i < art.w * art.h; i++) {
      for (var k = 0; k < 4; k++) out[i * 8 + k] = out[i * 8 + 4 + k] = src[i * 4 + k];
    }
    return out;
  }

  // x = left edge in screen pixels from the start of the road, clear of pipes, ? blocks and the flag
  // Kept sparse like the original: about one landmark and one small thing per screen
  var ROAD = [
    ["ghat", 90], ["cow", 650], ["peda", 1008], ["bigtree", 1330], ["haveli", 1570], ["peacock", 1960],
    ["chai", 2284], ["tree", 2710], ["monkey", 3428], ["auto", 3790], ["kachori", 4264], ["holi", 4644],
    ["bush", 5924], ["bigtree", 6352], ["cow", 6960], ["tree", 7660]
  ];
  var POLES = [[474, "poleLost"], [1280, "poleHorn"], [2030, "pole"], [2680, "poleKite"], [3270, "poleMonkey"], [4030, "pole440"], [4582, "pole"]];
  var CROWS = [{ x: 570 }, { x: 620 }, { x: 2380 }, { x: 3700 }];
  var GROUND = 416;
  var POLE_TOP = GROUND - 356;

  function wireY(t, arm) {
    return POLE_TOP + 16 + arm * 24 + Math.round(Math.sin(t * Math.PI) * 9) * 2;
  }
  function tile(context, name, offset, y, w) {
    var c = get(name).canvas;
    for (var x = -(Math.round(offset) % c.width); x < w; x += c.width) context.drawImage(c, x, y);
  }

  // view: { width, tick, still (reduced motion), paused, playerX (world px) }
  function drawRoad(context, scrollX, view) {
    var w = view.width;
    var i;
    var rect = function(x, y, rw, rh, color) {
      context.fillStyle = color;
      context.fillRect(Math.round(x), y, Math.round(rw), rh);
    };
    context.imageSmoothingEnabled = false;

    // Sky, with a checkered step between the two blues
    rect(0, 0, w, 480, "#5CB4F0");
    rect(0, 236, w, 180, "#7CC6F6");
    context.fillStyle = "#7CC6F6";
    for (i = 0; i < w; i += 4) {
      context.fillRect(i, 232, 2, 2);
      context.fillRect(i + 2, 234, 2, 2);
      if (i % 8 === 0) context.fillRect(i, 226, 2, 2);
    }
    [["cloud2", 90, 150], ["cloud1", 480, 176], ["cloud3", 800, 146]].forEach(function(c) {
      for (var cx = c[1] - (scrollX * 0.12) % 1040; cx < w; cx += 1040) if (cx > -160) context.drawImage(get(c[0]).canvas, Math.round(cx), c[2]);
    });

    // The Yamuna and its far bank
    tile(context, "bank", scrollX * 0.4, 200, w);
    rect(0, 346, w, 134, "#2F7FD0");
    rect(0, 346, w, 4, "#BFE9FF");
    rect(0, 350, w, 14, "#4FA4E8");
    var wave = view.still ? 0 : Math.floor(view.tick / 18) % 4 * 2;
    for (i = 0; i < 4; i += 2) {
      for (var x = -128 - Math.round(scrollX * 0.4 + i * 26) % 128; x < w + 128; x += 128) {
        rect(x + (i % 2 ? wave : -wave), 358 + i * 14, 16 + i * 4, 2, i % 2 ? "#BFE9FF" : "#7CC8F8");
        rect(x + 6 + (i % 2 ? wave : -wave), 360 + i * 14, 8 + i * 4, 2, "#1F5FA8");
      }
    }
    var bob = view.still ? 0 : Math.floor(view.tick / 40) % 2 * 2;
    if (!window.onTitleScreen) for (var bx = 520 - (scrollX * 0.45) % 1500; bx < w; bx += 1500) if (bx > -150) context.drawImage(get("boat").canvas, Math.round(bx), 306 + bob);

    // The title screen stays almost empty, like the original
    if (window.onTitleScreen) {
      (window.solids || []).forEach(function(s) { if (s.title === "Block" || s.title === "Brick") s.hidden = true; });
      context.drawImage(get("tree").canvas, 110, GROUND - get("tree").canvas.height + 2);
      if (w > 800) context.drawImage(get("cow").canvas, w - 230, GROUND - get("cow").canvas.height + 2);
      return;
    }

    // Wires first, then poles
    for (i = 0; i < POLES.length; i++) {
      var next = POLES[i + 1];
      if (next) {
        var span = next[0] - POLES[i][0];
        var from = Math.max(0, Math.floor((scrollX - POLES[i][0]) / 4) * 4);
        var to = Math.min(span, scrollX + w - POLES[i][0]);
        context.fillStyle = INK;
        for (var d = from; d < to; d += 4) {
          context.fillRect(Math.round(POLES[i][0] + d - scrollX), wireY(d / span, 0), 4, 2);
          context.fillRect(Math.round(POLES[i][0] + d - scrollX), wireY(d / span, 1), 4, 2);
        }
      }
      var pole = get(POLES[i][1]).canvas;
      var px = Math.round(POLES[i][0] - scrollX - pole.width / 2);
      if (px > -pole.width && px < w) context.drawImage(pole, px, POLE_TOP);
    }

    for (i = 0; i < ROAD.length; i++) {
      var art = get(ROAD[i][0]).canvas;
      var sx = Math.round(ROAD[i][1] - scrollX);
      if (sx > -art.width && sx < w) context.drawImage(art, sx, GROUND - art.height + 2);
      if (ROAD[i][0] === "chai" && !view.still && sx > -200 && sx < w) {
        var puff = Math.floor(view.tick / 16) % 3;
        rect(sx + 76, GROUND - 96 - puff * 4, 2, 6, "#FFFFFF");
        rect(sx + 80 - puff * 2, GROUND - 104 - puff * 4, 2, 6, "#FFFFFF");
      }
    }

    // Crows sit on the lower wire and fly off when Mario comes close
    CROWS.forEach(function(crow) {
      if (!view.still && Math.abs(view.playerX - crow.x) < 120) crow.away = crow.away || 1;
      if (crow.away && !view.paused) crow.away += 2;
      var y = 0;
      for (var p = 0; p < POLES.length - 1; p++) {
        if (crow.x >= POLES[p][0] && crow.x < POLES[p + 1][0]) y = wireY((crow.x - POLES[p][0]) / (POLES[p + 1][0] - POLES[p][0]), 1);
      }
      var fly = crow.away || 0;
      var cx = Math.round(crow.x - scrollX + fly);
      if (fly < 400 && cx > -40 && cx < w) context.drawImage(get(fly && Math.floor(view.tick / 6) % 2 ? "crowFly" : "crow").canvas, cx, y - 26 - fly);
    });
  }

  // The kit lets the other cities be drawn with the same brushes, see cities-art.js
  window.MathuraArt = {
    get: get, toSprite: toSprite, drawRoad: drawRoad, drawRoom: drawRoom, names: Object.keys(makers),
    add: function(more) { Object.keys(more).forEach(function(k) { makers[k] = more[k]; }); },
    kit: {
      Art: Art, INK: INK, STONE: STONE, ROSE: ROSE, CREAM: CREAM, LEAF: LEAF, WOOD: WOOD, GOLD: GOLD, STEEL: STEEL,
      shopFrame: shopFrame, counter: counter, pile: pile, shopkeeper: shopkeeper
    }
  };
})();
