/* theme/india/auto-ride.js */
// Star power is an auto rickshaw: Mario sits inside and drives it until the power runs out.

(function() {
  var M = window.MathuraArt;
  var K = M.kit;
  var W = 48;
  var H = 38;
  var Y = ["#FFF29A", "#FFCC28", "#E8981C", "#B0660F"];
  var G = ["#8AE27A", "#2FA84A", "#1B7A36", "#0F5228"];
  var TICKS = 560;

  function buildBack() {
    var a = new K.Art(W, H);
    a.box(6, 9, 33, 18, "#C4E8F6");
    a.box(9, 18, 8, 5, "#C82838"); a.box(9, 18, 8, 1, "#FF7A7A");
    return a.outline();
  }
  function buildFront(turn) {
    var a = new K.Art(W, H);
    a.form(21, 2, 7, function(t) { return 14 + Math.sqrt(t) * 4; }, Y);
    a.box(3, 8, 36, 2, Y[2]);
    a.box(3, 10, 5, 14, Y[1]); a.box(3, 10, 1, 14, Y[0]);
    a.line(36, 10, 41, 21, Y[1]); a.line(37, 10, 42, 21, Y[2]);
    a.box(2, 22, 42, 8, G[1]); a.box(2, 22, 42, 1, G[0]); a.box(2, 28, 42, 2, G[2]);
    a.box(5, 25, 32, 1, Y[1]);
    a.ball(43, 24, 2.5, 2.5, Y); a.px(43, 23, "#FFFFFF");
    a.box(36, 29, 9, 2, G[2]);
    [11, 38].forEach(function(x) {
      a.ball(x, 32, 5, 5, "#2A2438");
      a.ball(x, 32, 2.5, 2.5, K.STEEL);
      if (turn) a.box(x - 3, 31, 6, 1, K.INK);
      else a.box(x - 1, 29, 1, 6, K.INK);
    });
    return a.outline();
  }
  M.add({
    rideBack: buildBack,
    rideFront1: function() { return buildFront(false); },
    rideFront2: function() { return buildFront(true); }
  });

  function riding(me) {
    return !!me.autoTicks && !window.nokeys && !me.dying;
  }

  // Everything the auto touches is knocked over, not only what touches Mario himself
  function bump(me) {
    var left = me.left - 28;
    var right = me.right + 28;
    window.characters.slice().forEach(function(c) {
      if (c.type !== "enemy" || c.title === "Bowser" || !c.alive || c.dead || c.nostar || c.hidden) return;
      if (c.right > left && c.left < right && c.bottom > me.bottom - 68 && c.top < me.bottom) {
        c.death(c, 2);
        window.scoreEnemyStar(c);
      }
    });
  }

  function update(me) {
    if (!me || !me.autoTicks || window.paused) return;
    me.autoTicks--;
    if (riding(me)) bump(me);
  }

  function draw(context, me, tick) {
    if (!riding(me)) return false;
    // Flashes shortly before the ride ends
    if (me.autoTicks < 80 && Math.floor(me.autoTicks / 6) % 2) return false;
    var moving = Math.abs(me.xvel) > 0.4;
    var w = W * 2;
    var hop = moving && me.resting && Math.floor(tick / 5) % 2 ? 2 : 0;
    var x = Math.round((me.left + me.right) / 2 - w / 2);
    var y = Math.round(me.bottom - H * 2 + 2 - hop);
    var left = !!me.moveleft;
    var layer = function(name) {
      var c = M.get(name).canvas;
      if (!left) return context.drawImage(c, x, y);
      context.save();
      context.translate(x + w, y);
      context.scale(-1, 1);
      context.drawImage(c, 0, 0);
      context.restore();
    };
    layer("rideBack");
    context.save();
    context.beginPath();
    context.rect(x + 8, y + 18, w - 16, 30);
    context.clip();
    context.drawImage(me.canvas, x + (left ? w - 76 : 42), y + 18);
    context.restore();
    layer(moving && Math.floor(tick / 4) % 2 ? "rideFront2" : "rideFront1");
    if (moving && me.resting) {
      var puff = Math.floor(tick / 5) % 4;
      context.fillStyle = "#E8E8F0";
      context.fillRect(left ? x + w + puff * 5 : x - 8 - puff * 5, y + 56 - puff * 4, 8 - puff, 8 - puff);
    }
    if (me.autoTicks > TICKS - 90) window.drawIndiaLabel(context, "PEEP PEEP!", x + w / 2, y - 6, { size: 16, bg: "#1A0F0A", border: "#FFB300" });
    return true;
  }

  window.AutoRide = { start: function(me) { me.autoTicks = TICKS; }, stop: function(me) { me.autoTicks = 0; }, update: update, draw: draw };
})();
