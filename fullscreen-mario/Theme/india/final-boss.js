/* theme/india/final-boss.js */
// The end of the palace: the final boss is "AI". Mario grabs the axe (or lands five
// fireballs), the boss falls in the lava, and the trophy opens the theme room.

(function() {
  var TAUNTS = [
    ["I DESIGN IN", "3 SECONDS!"],
    ["YOUR JOB", "IS MINE NOW!"],
    ["SIX FINGERS", "IS A FEATURE!"]
  ];
  var ARENA = { left: 600, right: 656 };
  var TROPHY_X = 776;
  var state;

  function reset() {
    state = { phase: "fight", hits: 0, ticks: 0, count: 0 };
  }
  reset();

  function find(list, title) {
    for (var i = 0; i < (list || []).length; i++) if (list[i].title === title && list[i].alive) return list[i];
    return null;
  }
  function worldX(px) {
    return (px + window.gamescreen.left) / window.unitsize;
  }

  function moveBoss(me) {
    if (state.phase !== "fight") return;
    var u = window.unitsize;
    state.ticks++;
    var x = worldX(me.left);
    if (x < ARENA.left) state.dir = 1;
    else if (x > ARENA.right - 16) state.dir = -1;
    me.xvel = (state.dir || -1) * u * 0.1;
    me.moveleft = true;
    if (me.resting && state.ticks % 90 === 0) {
      me.yvel = -u * 0.62;
      me.resting = false;
    }
    if (state.ticks % 170 === 60 && window.player.alive && me.left - window.player.left < 150 * u && me.left > window.player.right) {
      var fire = window.ObjectMaker.make("CastleFireball");
      window.addThing(fire, me.left - 3 * u, me.top + 3 * u);
      fire.xvel = 0;
      fire.movement = function(ball) {
        window.shiftHoriz(ball, -u * 0.42);
        if (ball.right < 0) ball.alive = false;
      };
    }
  }

  function setUpBoss(boss) {
    boss.ready = true;
    boss.deadly = true;
    boss.nocollidechar = false;
    boss.movement = moveBoss;
    boss.death = function(me, big) {
      if (state.phase !== "fight" || !big) return;
      if (++state.hits >= 5 || window.player.star) startFall(me);
    };
  }

  function startFall(boss) {
    state.phase = "fall";
    state.count = 0;
    boss.nocollide = boss.nocollidesolid = true;
    boss.resting = false;
    boss.nofall = false;
    boss.xvel = 0;
    boss.yvel = -window.unitsize * 0.5;
    boss.movement = false;
    if (window.AudioPlayer) window.AudioPlayer.play("Bowser Falls");
  }

  function update() {
    if (window.paused || !window.player || !window.player.alive) return;
    var u = window.unitsize;
    var player = window.player;
    var boss = find(window.characters, "Bowser");
    if (boss && !boss.ready) setUpBoss(boss);
    state.count++;

    if (state.phase === "fight") {
      var axe = find(window.scenery, "Axe");
      if (axe && player.right > axe.left + u && player.bottom <= axe.bottom + 2 * u) {
        axe.alive = false;
        window.scenery.splice(window.scenery.indexOf(axe), 1);
        var chain = find(window.scenery, "CastleChain");
        if (chain) window.scenery.splice(window.scenery.indexOf(chain), 1);
        window.characters.forEach(function(c) { if (c.title === "CastleFireball") c.alive = false; });
        window.nokeys = true;
        player.keys.run = 0;
        player.xvel = 0;
        state.phase = "bridge";
        state.count = 0;
      }
    } else if (state.phase === "bridge") {
      var bridge = find(window.solids, "CastleBridge");
      if (bridge && bridge.width > 4) {
        bridge.width -= 4;
        window.setWidth(bridge, bridge.width);
      } else {
        if (bridge) {
          bridge.alive = false;
          window.solids.splice(window.solids.indexOf(bridge), 1);
        }
        if (boss) startFall(boss);
        else state.phase = "fall";
      }
    } else if (state.phase === "fall") {
      if (state.count > 35) {
        if (boss) boss.alive = false;
        window.nokeys = false;
        state.phase = "won";
        state.count = 0;
      }
    } else if (state.phase === "won") {
      if (worldX(player.right) >= TROPHY_X - 4) {
        state.phase = "trophy";
        state.count = 0;
        window.nokeys = true;
        player.keys.run = 0;
        player.xvel = 0;
        if (window.AudioPlayer) window.AudioPlayer.play("Stage Clear");
      }
    } else if (state.phase === "trophy" && state.count === 65) {
      window.nokeys = false;
      window.MapsManager.setLocation(10);
    }
  }

  // Runs after the characters are drawn
  function draw(context, tick, still) {
    var label = window.drawIndiaLabel;
    var u = window.unitsize;
    var cv = context.canvas;
    var boss = find(window.characters, "Bowser");
    if (boss && boss.left < cv.width && boss.bottom > 0) {
      var cx = (boss.left + boss.right) / 2;
      label(context, "AI", cx, boss.top - 6, { size: 24, bg: "#D8282C", border: "#FFFFFF", clamp: false, allowTop: true });
      var lines = state.phase === "fight" ? TAUNTS[Math.floor(tick / 100) % TAUNTS.length] : ["ERROR 404:", "TASTE NOT FOUND"];
      if (state.phase !== "fight" || tick % 100 < 75) label(context, lines, cx, boss.top - 50, { size: 16, bg: "#FFFFFF", border: "#1C1430", color: "#1C1430", shadow: "transparent" });
    }
    var art = window.MathuraArt.get("trophy").canvas;
    var tx = Math.round(TROPHY_X * u - window.gamescreen.left);
    if (tx > -art.width && tx < cv.width) {
      var lift = state.phase === "trophy" ? Math.min(state.count, 40) : 0;
      context.drawImage(window.MathuraArt.get("pedestal").canvas, tx - 8, 416 - window.MathuraArt.get("pedestal").canvas.height);
      context.drawImage(art, tx, 416 - 44 - art.height - lift);
      context.fillStyle = "#FFFFFF";
      [[-8, 6], [art.width + 4, 20], [6, -10], [art.width - 8, -4]].forEach(function(s, i) {
        if (!still && Math.floor(tick / 12) % 4 !== i) return;
        context.fillRect(tx + s[0] - 4, 416 - 44 - art.height - lift + s[1], 10, 2);
        context.fillRect(tx + s[0], 416 - 48 - art.height - lift + s[1], 2, 10);
      });
    }
    if (state.phase === "won") {
      label(context, state.count < 90 ? ["AI DEFEATED!", "GOOD TASTE WINS"] : ["GRAB YOUR", "TROPHY"], cv.width / 2, 190, { size: 24, bg: "#1A0F0A", border: "#FFB300" });
    } else if (state.phase === "trophy") {
      label(context, ["DESIGNER 1", "AI 0"], cv.width / 2, 190, { size: 24, bg: "#1A0F0A", border: "#FFB300" });
    }
  }

  window.FinalBoss = { reset: reset, update: update, draw: draw, phase: function() { return state.phase; } };
})();
