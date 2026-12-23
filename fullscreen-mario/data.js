/* data.js */
// Stores and displays HUD data using StatsHoldr

function resetStatsHolder() {
  window.StatsHolder = new StatsHoldr({
    prefix: "FullScreenMario",
    containers: [
      [ "table", {
        "id": "data_display",
        "className": "display",
        "style": {
          "width": (gamescreen.right + 14) + "px"
        }
      }],
      [
        "tr"
      ]
    ],
    defaults: {
      "element": "td"
    },
    "separator": "<br />",
    values: {
      "power": {
        value_default: 1,
        store_locally: false
      },
      "traveled": { value_default: 0 },
      "score": {
        display_key: "NAVEEN",
        value_default: 0,
        digits: 6,
        has_element: true,
        modularity: 100000,
        on_modular: gainLife
      },
      "coins": {
        display_key: "RUPEES",
        value_default: 0,
        digits: 2,
        has_element: true,
        modularity: 100,
        on_modular: gainLife
      },
      "world": {
        display_key: (typeof window !== "undefined" && window.THEME === "india") ? "CITY" : "WORLD",
        value_default: (typeof window !== "undefined" && window.THEME === "india") ? "INDIA" : "1-1",
        has_element: true
      },
      "time": {
        display_key: "TIME",
        value_default: "OPEN TO WORK",
        has_element: true,
        minimum: 0,
        on_minimum: function() { killPlayer(player, true); }
      },
      "lives": {
        value_default: 3,
        store_locally: false,
        has_element: false
      }
    }
  });
  
  body.appendChild(StatsHolder.makeContainer());
}

function getIndiaClockString() {
  var d = new Date();
  var h = d.getHours();
  var m = d.getMinutes();
  var s = d.getSeconds();
  return (h < 10 ? "0" : "") + h + ":" + (m < 10 ? "0" : "") + m + ":" + (s < 10 ? "0" : "") + s;
}

// Starts the interval of updating data time
function startDataTime() {
  if(typeof window !== "undefined" && window.THEME === "india") {
    StatsHolder.set("time", getIndiaClockString());
    return;
  }
  var areaTime = MapsManager.getArea().time;
  if(typeof areaTime === "number") {
    StatsHolder.set("time", areaTime);
  } else {
    StatsHolder.set("time", areaTime || 400);
  }
}

function updateDataTime() {
  if(typeof window !== "undefined" && window.THEME === "india") {
    StatsHolder.set("time", getIndiaClockString());
    return;
  }
  if(window.notime) return;
  var curTime = StatsHolder.get("time");
  if(typeof curTime === "number" && curTime > 0) {
    StatsHolder.decrease("time", 1);
  }
}

function score(me, amount, appears, customLabel) {
  if(amount <= 0) return;
  if(arguments.length == 1) return score(player, me);
  
  if(appears) {
    var label = customLabel || ("Bug killed (+" + amount + ")");
    if(typeof window !== "undefined" && window.THEME === "india") {
      if(!customLabel) {
        // Mario himself is never a bug: points he earns directly (the flag) get a cheer
        // and enemies knocked away by the auto get out of its way
        label = (me && me.player ? "SHABASH! (+" : player.star ? "SIDE PLEASE! (+" : "BUG FIXED! (+") + amount + ")";
      }
      if(typeof window.addIndiaScoreFloat === "function") {
        window.addIndiaScoreFloat(label, me ? me.left : player.left, me ? me.top : player.top);
      }
    } else {
      var text = addText(label, me.left, me.top);
      text.yvel = -unitsized4;
      TimeHandler.addEvent(killScore, 49, text);
    }
  }
  
  amount += StatsHolder.get("score");
  while(amount > 100000) {
    gainLife();
    amount = amount % 100000;
  }
  
  StatsHolder.set("score", amount);
}

// Each power-up says what it gives, floating above Mario
var INDIA_ITEM_LABELS = {
  Mushroom: "KADAK CHAI! (+1000)",
  FireFlower: "CHAPPAL POWER! (+1000)",
  Mushroom1Up: "LADOO! EXTRA LIFE"
};
function getIndiaItemLabel(item) {
  if(typeof window === "undefined" || window.THEME !== "india" || !item) return;
  return INDIA_ITEM_LABELS[String(item.title).split(" ")[0]];
}

function killScore(text) {
  if(body.contains(text)) {
    body.removeChild(text);
  }
  killNormal(text);
  deleteThing(text, texts, texts.indexOf(text));
}

function findScore(lev) {
  if(lev < 10) return [100, 200, 400, 500, 800, 1000, 2000, 4000, 5000, 8000][lev];
  gainLife();
}

function gainLife(num, nosound) {
  if(typeof(num) != "number") num = 1;
  StatsHolder.increase("lives", num);
  if(!nosound && window.AudioPlayer) AudioPlayer.play("Gain Life");
}
