/* theme/india/loader.js */
// Loading screen: waits for the game and the joke, then scrolls the title screen in from the right.

(function() {
  var loader = document.getElementById("game_loader");
  if(!loader) return;
  var JOKE_MS = 4400; // from the first line to the end of the hop, plus a beat
  var SCROLL_MS = 1200;
  var loaded = false;
  var jokeDone = false;
  var leaving = false;

  // The title screen waits underneath: it must not take focus, taps or keys yet
  function setGameInert(inert) {
    ["game_main", "india_theme_ui"].forEach(function(id) {
      var part = document.getElementById(id);
      if(part) part.inert = inert;
    });
  }

  function leave() {
    if(!loaded || !jokeDone || leaving) return;
    leaving = true;
    if(!loader.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return finish();

    // One steady scroll, as if the camera moved on to the next screen
    var timing = { duration: SCROLL_MS, easing: "linear", fill: "both" };
    var scrolls = ["game_main", "hud_buttons", "data_display", "nes_title_screen"].map(function(id) {
      var part = document.getElementById(id);
      return part && part.animate([{ translate: "100vw 0" }, { translate: "0 0" }], timing);
    }).filter(Boolean);
    loader.animate([{ translate: "0 0" }, { translate: "-100vw 0" }], timing).onfinish = function() {
      scrolls.forEach(function(scroll) { scroll.cancel(); });
      finish();
    };
  }

  function finish() {
    loader.remove();
    window.removeEventListener("keydown", onKey, true);
    setGameInert(false);
    // The score line measures the canvas, which was moving until now
    window.dispatchEvent(new Event("resize"));
  }

  function skip() {
    jokeDone = true;
    leave();
  }

  // Any key or tap skips the joke, and never reaches the game underneath
  function onKey(e) {
    if(e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    skip();
  }

  window.addEventListener("keydown", onKey, true);
  loader.addEventListener("click", skip);
  window.addEventListener("load", function() {
    loaded = true;
    setGameInert(true);
    // Set only now: starting the game clears every earlier timer
    setTimeout(skip, Math.max(0, JOKE_MS - performance.now()));
    leave();
  });
})();
