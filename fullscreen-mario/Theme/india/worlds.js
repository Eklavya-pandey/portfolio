/* theme/india/worlds.js */
// Invites from the game to the other four themes: a strip on the title screen, one after the
// second death and one after the flag. Closing an invite stops the rest for this visit.
// The storage keys are shared with src/utils/worlds.js.
(function() {
  var WORLDS = [["designfile", "DESIGN FILE"], ["scroll3d", "3D SCROLL"], ["editorial", "FUTURISTIC"], ["windows98", "WINDOWS 98"]];
  var DEATHS_BEFORE_INVITE = 2;
  var deaths = 0;
  var shown = {};

  function seen() {
    try {
      return JSON.parse(localStorage.getItem("naveen_worlds_seen")) || [];
    } catch (e) {
      return [];
    }
  }
  function stopped() {
    try {
      return sessionStorage.getItem("naveen_invites_off") === "1";
    } catch (e) {
      return false;
    }
  }
  function stop() {
    try { sessionStorage.setItem("naveen_invites_off", "1"); } catch (e) {}
  }
  function count() {
    var list = seen();
    return Math.max(1, WORLDS.filter(function(w) { return list.indexOf(w[0]) >= 0; }).length + 1);
  }
  function cards() {
    var list = seen();
    return WORLDS.map(function(w) {
      var been = list.indexOf(w[0]) >= 0;
      return "<button type='button' class='iw-card' data-keep data-world='" + w[0] + "'>" +
        "<span class='iw-pic'><img src='/assets/themes/" + w[0] + ".webp' alt='' width='640' height='400'>" + (been ? "<i>SEEN</i>" : "") + "</span>" +
        "<b>" + w[1] + "</b></button>";
    }).join("");
  }
  function wire(root) {
    root.querySelectorAll("[data-world]").forEach(function(btn) {
      btn.addEventListener("click", function(e) {
        e.stopPropagation(); // a click on the title screen starts the game
        (window.parent || window).location.href = "/?theme=" + btn.getAttribute("data-world");
      });
    });
  }

  // Returns false when there is nothing to show, so the game just goes on
  function open(kind, title, line, after) {
    if (shown[kind] || stopped() || !window.showIndiaDialog || document.querySelector("dialog.india-dialog[open]")) return false;
    shown[kind] = true;
    var openedAt = Date.now();
    var modal = window.showIndiaDialog("iw_" + kind, title,
      "<p>" + line + "</p><div class='iw-grid'>" + cards() + "</div><p class='iw-count'>" + count() + " OF 5 WORLDS EXPLORED</p>",
      "<button type='button' class='ip-btn' data-close>KEEP PLAYING</button>",
      { onClose: function() { stop(); if (after) after(); } });
    // A key still held from the game must not close it
    modal.dlg.addEventListener("keydown", function(e) {
      if (e.repeat || Date.now() - openedAt < 700) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    }, true);
    wire(modal.dlg);
    modal.dlg.querySelector(".ip-btn").focus();
    return true;
  }

  window.IndiaWorlds = {
    died: function() { deaths++; },
    // Called once the player is back at the checkpoint
    respawned: function() {
      if (deaths < DEATHS_BEFORE_INVITE) return;
      setTimeout(function() {
        open("tough", "TOUGH LEVEL?", "Try another world. Same Naveen, no enemies.");
      }, 350);
    },
    levelDone: function(next) {
      if (!open("done", "LEVEL DONE! NEXT WORLD?", "The palace is next. Or see the same portfolio in another world.", next)) next();
    }
  };

  function addTitleStrip() {
    var title = document.getElementById("nes_title_screen");
    if (!title || document.getElementById("iw_title")) return;
    var strip = document.createElement("nav");
    strip.id = "iw_title";
    strip.setAttribute("aria-label", "Other worlds");
    strip.innerHTML = "<p>NOT A GAMER?<span>SAME NAVEEN, 4 MORE WORLDS</span></p><div>" + cards() + "</div>";
    strip.addEventListener("click", function(e) { e.stopPropagation(); });
    wire(strip);
    title.appendChild(strip);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addTitleStrip);
  else addTitleStrip();
})();
