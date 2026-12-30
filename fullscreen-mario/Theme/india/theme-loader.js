/* theme/india/theme-loader.js */
// Portfolio HUD overlays, Classic Mario Sunset toggle, UI modals and controls for Naveen Portfolio

(function() {
  window.THEME = window.THEME || "india"; // One-line switch: change "india" to "classic" to revert Indian power-ups
  window.onTitleScreen = true;

  function decodeIndiaSprite(encoded) {
    return spriteGetArray(spriteExpand(spriteUnravel(encoded)));
  }

  function applyIndiaPowerupSprites() {
    if(
      window.THEME !== "india" ||
      !window.library ||
      !window.library.sprites ||
      !window.library.sprites.characters ||
      !window.IndiaSprites ||
      typeof spriteUnravel !== "function" ||
      typeof spriteExpand !== "function" ||
      typeof spriteGetArray !== "function"
    ) {
      return;
    }

    var chars = window.library.sprites.characters;
    if(window.IndiaSprites.chaiGlass) {
      chars.Mushroom = {
        normal: decodeIndiaSprite(window.IndiaSprites.chaiGlass.f1),
        two: decodeIndiaSprite(window.IndiaSprites.chaiGlass.f2)
      };
    }
    if(window.IndiaSprites.chappal) {
      chars.FireFlower = {
        normal: decodeIndiaSprite(window.IndiaSprites.chappal.f1),
        two: decodeIndiaSprite(window.IndiaSprites.chappal.f2)
      };
    }
    if(window.IndiaSprites.fireChilli) {
      chars.Fireball = {
        normal: decodeIndiaSprite(window.IndiaSprites.fireChilli.f1),
        two: decodeIndiaSprite(window.IndiaSprites.fireChilli.f2),
        three: decodeIndiaSprite(window.IndiaSprites.fireChilli.f3),
        four: decodeIndiaSprite(window.IndiaSprites.fireChilli.f4)
      };
    }
    if(window.IndiaSprites.rickshaw) {
      chars.Star = {
        normal: decodeIndiaSprite(window.IndiaSprites.rickshaw.f1),
        two: decodeIndiaSprite(window.IndiaSprites.rickshaw.f2),
        three: decodeIndiaSprite(window.IndiaSprites.rickshaw.f3),
        four: decodeIndiaSprite(window.IndiaSprites.rickshaw.f4)
      };
    }
    if(window.IndiaSprites.ladoo) {
      chars.Mushroom1Up = decodeIndiaSprite(window.IndiaSprites.ladoo);
    }

    var solids = window.library.sprites.solids;
    if(solids && window.IndiaSprites.urn) {
      var urnTopArr = decodeIndiaSprite(window.IndiaSprites.urn.top);
      var urnBodyArr = decodeIndiaSprite(window.IndiaSprites.urn.body);
      if(solids.Pipe) {
        var pipeMulti = (typeof SpriteMultiple === "function")
          ? new SpriteMultiple("vertical")
          : { type: "vertical", multiple: true };
        pipeMulti.top = urnTopArr;
        pipeMulti.middle = urnBodyArr;
        solids.Pipe.normal = pipeMulti;
      }
      if(solids.PipeVertical) {
        solids.PipeVertical.normal = urnBodyArr;
      }
      if(solids.Floor && window.IndiaSprites.terracottaPaver) {
        solids.Floor.normal = decodeIndiaSprite(window.IndiaSprites.terracottaPaver);
      }
    }

    var scenery = window.library.sprites.scenery;
    if(scenery && window.IndiaSprites.tajMahal) {
      scenery.Castle = decodeIndiaSprite(window.IndiaSprites.tajMahal);
    }

    if(window.library.cache) {
      var prefixes = ["Mushroom ", "Mushroom1Up ", "FireFlower ", "Fireball ", "Star ", "Pipe ", "PipeVertical ", "Floor ", "Castle "];
      Object.keys(window.library.cache).forEach(function(key) {
        for(var i = 0; i < prefixes.length; i++) {
          if(key.indexOf(prefixes[i]) === 0) {
            delete window.library.cache[key];
            break;
          }
        }
      });
    }
  }

  var originalResetLibrary = window.resetLibrary;
  window.resetLibrary = function() {
    if(originalResetLibrary) originalResetLibrary.apply(this, arguments);
    applyIndiaPowerupSprites();
  };

  // The page around the game knows where the camera hole and the home bar are. When the
  // phone is upright the game lies on its side, so the sides swap.
  function readSafeAreas() {
    var probe = null;
    try { probe = window.parent !== window && window.parent.document.querySelector(".gaming-stage__safe"); } catch(err) {}
    if(!probe) return;
    var pad = window.parent.getComputedStyle(probe);
    var turned = pad.getPropertyValue("--turned").trim() === "1";
    var sides = turned
      ? { left: pad.paddingTop, right: pad.paddingBottom, top: pad.paddingRight, bottom: pad.paddingLeft }
      : { left: pad.paddingLeft, right: pad.paddingRight, top: pad.paddingTop, bottom: pad.paddingBottom };
    Object.keys(sides).forEach(function(side) {
      document.documentElement.style.setProperty("--safe-" + side, sides[side]);
    });
  }

  // Phones only: hide the browser bars and keep the game sideways. iPhones do not allow it,
  // there the game simply fills the space it gets.
  function goFullscreen() {
    var top = window;
    try { if(window.parent.document) top = window.parent; } catch(err) {}
    var page = top.document.documentElement;
    if(!window.matchMedia("(hover: none) and (pointer: coarse)").matches || window.innerHeight > 500) return;
    if(!page.requestFullscreen || top.document.fullscreenElement) return;
    page.requestFullscreen({ navigationUI: "hide" }).then(function() {
      if(top.screen.orientation && top.screen.orientation.lock) return top.screen.orientation.lock("landscape");
    }).catch(function() {});
  }

  function alignHudToCanvas() {
    readSafeAreas();
    if(window.fitGameScreen) window.fitGameScreen();
    var hudBar = document.getElementById("hud_buttons");
    if(hudBar) {
      // On a phone held sideways the bar is gone and its buttons float in the corners
      var barH = window.matchMedia("(max-height:500px)").matches ? 0 : Math.ceil(hudBar.getBoundingClientRect().height) || 44;
      document.documentElement.style.setProperty("--hud-h", barH + "px");
    }
    var cv = window.canvas || document.querySelector("#canvas_container canvas");
    var hud = document.getElementById("data_display");
    if(!cv || !hud) return;
    if(!cv.hasAttribute("tabindex")) cv.setAttribute("tabindex", "-1");
    var rect = cv.getBoundingClientRect();
    if(rect.width > 0) {
      var topOffset = Math.max(4, Math.min(8, Math.round(rect.height * 0.025)));
      hud.style.top = Math.round(rect.top + topOffset) + "px";
      hud.style.left = Math.round(rect.left) + "px";
      hud.style.right = "auto";
      hud.style.transform = "none";
      hud.style.width = Math.round(rect.width) + "px";
      hud.style.maxWidth = Math.round(rect.width) + "px";
      // Keep the score line clear of the corner buttons when they sit over the canvas
      var cornerBtn = document.getElementById("btn_pause");
      var overlap = hudBar && !hudBar.getBoundingClientRect().height && cornerBtn ? Math.max(0, cornerBtn.getBoundingClientRect().right + 4 - rect.left) : 0;
      hud.style.padding = overlap ? "0 " + Math.round(overlap) + "px" : "";
    }
  }
  window.addEventListener("resize", alignHudToCanvas);
  window.addEventListener("orientationchange", function() {
    setTimeout(alignHudToCanvas, 80);
  });

  // Live real-time clock under TIME when India theme is active
  var lastIndiaClock = "";
  function syncIndiaClock() {
    if(window.THEME !== "india" || !window.StatsHolder || typeof window.getIndiaClockString !== "function") return;
    var nowStr = window.getIndiaClockString();
    if(nowStr !== lastIndiaClock) {
      lastIndiaClock = nowStr;
      StatsHolder.set("time", nowStr);
    }
  }
  setInterval(syncIndiaClock, 500);

  // Hook setMap to update HUD World and real-time clock without altering Classic Mario HUD
  var originalSetMap = window.setMap;
  window.setMap = function(name) {
    if(!name) name = [1, 1];
    originalSetMap(name);
    window.currentmap = name;
    if(window.THEME === "india" && window.StatsHolder) {
      var worldLabel = "MATHURA";
      StatsHolder.set("world", worldLabel);
      lastIndiaClock = "";
      syncIndiaClock();
    }
    setTimeout(alignHudToCanvas, 0);
  };

  // Hook block bump to show project card if projectKey exists in India theme
  var originalBlockBump = window.blockBump;
  window.blockBump = function(me, character) {
    originalBlockBump(me, character);
    if(window.THEME === "india" && me.projectKey === "onestepprint" && !window.WORK_COMING_SOON) {
      showProjectModal(me.projectKey);
    }
  };

  // Hook endLevel handler to progress cleanly and show Hire Me modal at end of 1-3 in India theme
  window.handleEndLevel = function() {
    var cur = window.currentmap || (window.MapsManager && MapsManager.getMapName()) || [1, 1];
    var world = cur[0] || 1;
    var stage = cur[1] || 1;

    if(window.THEME === "india" && world === 1 && stage === 3) {
      showCelebrationModal();
    } else if(stage < 4) {
      setMap([world, stage + 1]);
    } else {
      setMap([1, 1]);
    }
  };

  // 5. UI Overlays: Title Screen, Modals, Pause, Controls
  var releaseTouchControls = function() {};
  function injectThemeUI() {
    if(document.getElementById("india_theme_ui")) return;

    document.body.classList.add("india-on-title");

    // Place the subtle below-stage portrait hint cleanly inside <main id="game_main"> when available
    var gameMain = document.getElementById("game_main");
    if(gameMain && !document.getElementById("india_mobile_deck_hint")) {
      var deckHint = document.createElement("div");
      deckHint.id = "india_mobile_deck_hint";
      deckHint.className = "india-mobile-deck-hint";
      deckHint.setAttribute("aria-hidden", "true");
      deckHint.innerText = "TAP ? BLOCKS FOR CASE STUDIES | SLIDE D-PAD | B RUN | A JUMP";
      gameMain.appendChild(deckHint);
    }

    // The menu cursor is a tiny mushroom, like the original title screen
    var mushroomCursor = '<svg class="nes-opt-cursor" viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true">' +
      '<path fill="#D8282C" d="M2 0h4v1h1v1h1v2H0V2h1V1h1z"/>' +
      '<path fill="#FFF1D0" d="M3 1h2v1H3zM1 2h1v1H1zM6 2h1v1H6zM1 4h6v3H6v1H2V7H1z"/>' +
      '<path fill="#1C1430" d="M2 5h1v1H2zM5 5h1v1H5z"/></svg>';

    var container = document.createElement("div");
    container.id = "india_theme_ui";
    container.innerHTML = `
      <!-- HUD Top Bar above Canvas so HUD stays unobstructed -->
      <header id="hud_buttons" aria-label="Portfolio Game Controls">
        <div id="hud_brand">NAVEEN PORTFOLIO</div>
        <div id="hud_actions">
          <button type="button" id="btn_pause" class="hud-btn hud-btn-pause" title="Pause Game (P)" aria-pressed="false">PAUSE</button>
          <button type="button" id="btn_sound" class="hud-btn hud-btn-sound" title="Turn the sound on or off (M)">SOUND ON</button>
          <button type="button" id="btn_recruiter" class="hud-btn hud-btn-recruiter" title="Recruiter Dossier">RECRUITER DOSSIER</button>
          <button type="button" id="btn_exit_portfolio" class="hud-btn hud-btn-themes" title="Choose another theme">THEMES</button>
        </div>
      </header>

      <!-- NES Authentic Title Screen Signboard Overlay -->
      <div id="nes_title_screen">
        <div class="nes-title-panel">
          <div class="nes-title-banner">
            <h1 class="nes-title-h1"><span>SUPER</span> <span>NAVEEN</span></h1>
          </div>
          <div class="nes-title-sub">(C)1996 PRODUCT DESIGNER</div>

          <nav class="nes-title-nav" aria-label="Portfolio Menu">
            <button type="button" id="menu_opt_start" class="nes-title-option" data-selected="true">
              ${mushroomCursor}<span>START GAME</span>
            </button>
            <button type="button" id="menu_opt_contact" class="nes-title-option" data-selected="false">
              ${mushroomCursor}<span>HIRE ME</span>
            </button>
          </nav>
        </div>
      </div>

      <!-- Recruiter Dossier Dialog -->
      <dialog id="modal_recruiter" class="india-dialog india-dialog--amber" closedby="any" aria-labelledby="recruiter_dialog_title">
        <div class="india-modal-box">
          <div class="india-modal-header">
            <h2 id="recruiter_dialog_title" class="india-modal-title">NAVEEN KUMAR PANDEY</h2>
            <button type="button" id="btn_close_recruiter" class="india-modal-close" aria-label="Close Recruiter Dossier">[X]</button>
          </div>
          <div class="india-dialog-sub">Senior Product Designer (Trading &amp; Wealth) | 5 Years Experience</div>

          <h3 class="india-section-label">CAREER TIMELINE</h3>
          <div class="india-timeline-card india-timeline-card--teal">
            <div class="india-job-head"><h4>Neo Wealth &amp; Asset Management</h4><span>Dec 2025 - Present</span></div>
            <div class="india-job-role">Product Designer</div>
            <p>AI voice-based trading app, mutual fund portal (in progress), internal AI chatbot, cross-platform design system.</p>
          </div>
          <div class="india-timeline-card india-timeline-card--orange">
            <div class="india-job-head"><h4>BP Equities Pvt. Ltd.</h4><span>Feb 2024 - Dec 2025</span></div>
            <div class="india-job-role">Sr. Executive UI/UX Designer</div>
            <p>MOR Trading App, Options Chain terminal, Mutual Fund flows. Lifted conversion from 1.2% to 4.4%.</p>
          </div>
          <div class="india-timeline-card india-timeline-card--green">
            <div class="india-job-head"><h4>Skydreamers Club</h4><span>May 2023 - Jan 2024</span></div>
            <div class="india-job-role">UI/UX Designer</div>
            <p>5 client digital web &amp; mobile applications.</p>
          </div>

          <h3 class="india-section-label" style="margin-top:18px;">KEY METRICS &amp; SKILLS</h3>
          <div class="india-grid-2">
            <div class="india-metric-box">
              <h4 class="accent-teal">Conversion</h4>
              <p><b class="india-metric-big">+266%</b> (1.2% -&gt; 4.4%)</p>
              <h4 class="accent-teal">Tools</h4>
              <p>Figma, FigJam, Claude, Framer.</p>
            </div>
            <div class="india-metric-box">
              <h4 class="accent-amber">Core Skills</h4>
              <p>Fintech UX, Design Systems, Prototyping, UX Research, Accessibility.</p>
            </div>
          </div>

          <div class="india-btn-row">
            <a class="india-action-btn india-btn-teal" href="mailto:naveen85pandey@gmail.com">EMAIL NAVEEN</a>
            <a class="india-action-btn india-btn-indigo" href="https://linkedin.com/in/naveen-pandey85/" target="_blank" rel="noreferrer">LINKEDIN</a>
          </div>
        </div>
      </dialog>

      <!-- Project Case Study Dialog -->
      <dialog id="modal_project" class="india-dialog india-dialog--orange" closedby="any" aria-labelledby="proj_modal_title">
        <div class="india-modal-box is-compact">
          <div class="india-modal-header">
            <h2 id="proj_modal_title" class="india-modal-title">PROJECT TITLE</h2>
            <button type="button" id="btn_close_project" class="india-modal-close" aria-label="Close Case Study">[X]</button>
          </div>
          <div id="proj_modal_metrics" class="india-proj-metrics">METRICS</div>
          <div id="proj_modal_desc" class="india-proj-desc">Summary details...</div>
          <div class="india-btn-row">
            <button type="button" id="btn_resume_from_project" class="india-action-btn india-btn-teal">CONTINUE LEVEL</button>
            <a id="proj_modal_link" class="india-action-btn india-btn-brick" href="https://eklavyadesigns.vercel.app" target="_blank" rel="noreferrer">VIEW STUDY</a>
          </div>
        </div>
      </dialog>

      <!-- Pause Overlay Dialog -->
      <dialog id="pause_overlay" class="india-dialog india-dialog--amber" closedby="any" aria-labelledby="pause_dialog_title">
        <div class="india-modal-box is-centered">
          <div class="india-modal-header">
            <h2 id="pause_dialog_title" class="india-modal-title">PAUSED</h2>
            <button type="button" id="btn_close_pause" class="india-modal-close" aria-label="Resume Game">[X]</button>
          </div>
          <p class="india-dialog-body">CHAI BREAK. TAKE YOUR TIME.</p>
          <p class="india-dialog-body india-controls-desktop">ARROWS OR WASD: MOVE<br>UP OR SPACE: JUMP<br>DOWN: ENTER A PIPE<br>M: SOUND ON OR OFF</p>
          <p class="india-dialog-body india-controls-touch">ARROWS: MOVE<br>A: JUMP, B: RUN<br>DOWN: ENTER A PIPE</p>
          <p class="india-credit">ENGINE BY JOSH GOLDBERG</p>
          <div class="india-btn-row">
            <button type="button" id="btn_resume_pause" class="india-action-btn india-btn-teal">RESUME</button>
            <button type="button" id="btn_restart_pause" class="india-action-btn india-btn-brick">RESTART LEVEL</button>
          </div>
        </div>
      </dialog>

      <!-- Victory / Hire Me Celebration Dialog -->
      <dialog id="modal_celebration" class="india-dialog india-dialog--amber" closedby="none" aria-labelledby="celebration_dialog_title">
        <div class="india-modal-box is-centered">
          <h2 id="celebration_dialog_title" class="india-modal-title india-title-hero">SHABASH!</h2>
          <div class="india-dialog-sub india-sub-orange">PALACE REACHED</div>
          <p class="india-dialog-body">
            Thank you for exploring my interactive portfolio.<br>
            I am currently open to high-impact Senior Product Design roles in Fintech and Digital Products.
          </p>
          <div class="india-btn-row">
            <a class="india-action-btn india-btn-teal" href="mailto:naveen85pandey@gmail.com">EMAIL NAVEEN</a>
            <a class="india-action-btn india-btn-indigo" href="https://linkedin.com/in/naveen-pandey85/" target="_blank" rel="noreferrer">LINKEDIN PROFILE</a>
            <button type="button" id="btn_restart_game" class="india-action-btn india-btn-brick">PLAY AGAIN</button>
          </div>
        </div>
      </dialog>

      <!-- Game Over / Let's Talk Dialog -->
      <dialog id="modal_gameover" class="india-dialog india-dialog--danger" closedby="none" aria-labelledby="gameover_dialog_title">
        <div class="india-modal-box is-centered">
          <h2 id="gameover_dialog_title" class="india-modal-title india-title-danger">GAME OVER</h2>
          <div class="india-dialog-sub india-sub-amber">LET'S TALK ABOUT YOUR NEXT PRODUCT</div>
          <p class="india-dialog-body">
            Ran out of lives in Goa, but always ready to craft great UX.<br>
            Reach out for Senior Product Design roles, consulting, or collaborations.
          </p>
          <div class="india-btn-row">
            <a class="india-action-btn india-btn-teal" href="mailto:naveen85pandey@gmail.com">EMAIL NAVEEN</a>
            <a class="india-action-btn india-btn-indigo" href="https://linkedin.com/in/naveen-pandey85/" target="_blank" rel="noreferrer">LINKEDIN</a>
            <button type="button" id="btn_gameover_restart" class="india-action-btn india-btn-brick">PLAY AGAIN</button>
          </div>
        </div>
      </dialog>

      <!-- Mobile Touch Controls (Thumb-Sliding D-Pad & Ergonomic B/A Buttons) -->
      <div id="mobile_controls" aria-label="Touch Controls">
        <div id="dpad_cluster" class="touch-group dpad-cluster" role="group" aria-label="Directional Pad">
          <div class="dpad-lr-row">
            <button type="button" id="btn_touch_left" class="arcade-pad-btn dpad-btn" aria-label="Move Left"><svg class="pad-arrow" viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M5 0h1v8H5V7H4V6H3V5H2V3h1V2h1V1h1z"/></svg></button>
            <button type="button" id="btn_touch_right" class="arcade-pad-btn dpad-btn" aria-label="Move Right"><svg class="pad-arrow" viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M2 0h1v1h1v1h1v1h1v2H5v1H4v1H3v1H2z"/></svg></button>
          </div>
          <button type="button" id="btn_touch_down" class="arcade-pad-btn dpad-btn dpad-down" aria-label="Crouch or enter a pipe"><svg class="pad-arrow" viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M0 2h8v1H7v1H6v1H5v1H3V5H2V4H1V3H0z"/></svg></button>
        </div>
        <div id="action_cluster" class="touch-group action-cluster" role="group" aria-label="Action Buttons">
          <button type="button" id="btn_touch_b" class="arcade-pad-btn action-btn action-btn-b" aria-label="Sprint or Fireball">
            <span>B</span><span class="pad-sublabel">RUN</span>
          </button>
          <button type="button" id="btn_touch_a" class="arcade-pad-btn action-btn action-btn-a" aria-label="Jump">
            <span>A</span><span class="pad-sublabel">JUMP</span>
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(container);

    // Ensure HUD bar resize updates layout variables and HUD real-time clock ticks immediately
    var hudBar = document.getElementById("hud_buttons");
    if(hudBar && window.ResizeObserver) {
      new ResizeObserver(alignHudToCanvas).observe(hudBar);
    }
    requestAnimationFrame(alignHudToCanvas);
    syncIndiaClock();

    // Flag touch-capable devices so CSS reveals #mobile_controls once gameplay begins
    if(('ontouchstart' in window) || navigator.maxTouchPoints > 0 || (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) || window.innerWidth < 768) {
      document.body.classList.add("india-touch-device");
    }

    // THEMES opens the room behind the trophy, where every pipe leads to another theme
    document.getElementById("btn_exit_portfolio").addEventListener("click", function(e) {
      e.currentTarget.blur(); // so the jump key does not press it again
      if(window.onTitleScreen) startGame();
      if(window.MapsManager) window.MapsManager.setLocation(10);
    });

    var touchResetters = [];
    function releaseAllTouch() {
      for(var i = 0; i < touchResetters.length; i++) {
        touchResetters[i]();
      }
    }
    releaseTouchControls = releaseAllTouch;

    function updatePauseButtonState(isOpen) {
      var btn = document.getElementById("btn_pause");
      if(!btn) return;
      btn.innerText = isOpen ? "RESUME" : "PAUSE";
      btn.setAttribute("aria-pressed", isOpen ? "true" : "false");
    }

    function openDialog(id) {
      releaseAllTouch();
      var dlg = document.getElementById(id);
      if(!dlg) return;

      var openDialogs = document.querySelectorAll("dialog.india-dialog[open]");
      for(var i = 0; i < openDialogs.length; i++) {
        if(openDialogs[i] !== dlg) {
          openDialogs[i].dataset.suppressUnpause = "1";
          if(typeof openDialogs[i].close === "function") openDialogs[i].close();
          else openDialogs[i].removeAttribute("open");
        }
      }

      if(!window.paused && typeof pause === "function") {
        pause(true);
      }

      if(!dlg.open) {
        if(typeof dlg.showModal === "function") {
          dlg.showModal();
        } else {
          dlg.setAttribute("open", "");
        }
      }
      if(id === "pause_overlay") {
        updatePauseButtonState(true);
      }
    }

    function closeDialog(id, suppressUnpause) {
      var dlg = document.getElementById(id);
      if(!dlg || !dlg.open) return;
      if(suppressUnpause) dlg.dataset.suppressUnpause = "1";
      if(typeof dlg.close === "function") dlg.close();
      else dlg.removeAttribute("open");
    }

    // Press+release outside backdrop fallback for browsers without closedby="any"
    function enableDialogBackdropDismiss(dlg) {
      var box = dlg.querySelector(".india-modal-box");
      var pressedOutside = false;
      function isOutside(e) {
        if(!box) return e.target === dlg;
        var r = box.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      }
      dlg.addEventListener("pointerdown", function(e) { pressedOutside = isOutside(e); });
      dlg.addEventListener("pointerup", function(e) {
        if(pressedOutside && isOutside(e) && dlg.open) dlg.close();
        pressedOutside = false;
      });
    }

    function attachDismissDialog(id) {
      var dlg = document.getElementById(id);
      if(!dlg) return;
      enableDialogBackdropDismiss(dlg);
      dlg.addEventListener("close", function() {
        var suppressed = dlg.dataset.suppressUnpause === "1";
        delete dlg.dataset.suppressUnpause;
        if(id === "pause_overlay") {
          updatePauseButtonState(false);
        }
        if(!suppressed && !document.querySelector("dialog.india-dialog[open]") && !window.onTitleScreen && window.paused && typeof unpause === "function") {
          unpause(true);
        }
        if(!window.onTitleScreen && !document.querySelector("dialog.india-dialog[open]") && window.canvas && typeof window.canvas.focus === "function") {
          try { window.canvas.focus({ preventScroll: true }); } catch(err) {}
        }
      });
    }

    attachDismissDialog("modal_recruiter");
    attachDismissDialog("modal_project");
    attachDismissDialog("pause_overlay");

    // Non-dismissible dialogs (Victory & Game Over) require explicit button choice
    ["modal_celebration", "modal_gameover"].forEach(function(id) {
      var dlg = document.getElementById(id);
      if(!dlg) return;
      dlg.addEventListener("cancel", function(e) {
        e.preventDefault();
      });
    });

    // Global Pause toggle wired to HUD PAUSE button and triggers.js KeyDownPause (P)
    window.toggleIndiaPause = function() {
      var pauseDlg = document.getElementById("pause_overlay");
      if(window.onTitleScreen) return;
      if(pauseDlg && pauseDlg.open) {
        closeDialog("pause_overlay", false);
        return;
      }
      var otherOpen = document.querySelector("dialog.india-dialog[open]");
      if(otherOpen) return;
      openDialog("pause_overlay");
    };

    document.getElementById("btn_pause").addEventListener("click", function() {
      window.toggleIndiaPause();
    });
    // The sound button and the M key share one switch, so the label always follows it
    var soundBtn = document.getElementById("btn_sound");
    function showSoundState() {
      soundBtn.textContent = window.IndiaSFX && IndiaSFX.getMuted() ? "SOUND OFF" : "SOUND ON";
    }
    soundBtn.addEventListener("click", function(e) {
      if(window.IndiaSFX) IndiaSFX.toggleMute();
      if(e.detail) soundBtn.blur(); // or the next Space would press it again instead of jumping
    });
    window.addEventListener("naveen_sound", showSoundState);
    showSoundState();
    document.getElementById("btn_close_pause").addEventListener("click", function() {
      closeDialog("pause_overlay", false);
    });
    document.getElementById("btn_resume_pause").addEventListener("click", function() {
      closeDialog("pause_overlay", false);
    });
    document.getElementById("btn_restart_pause").addEventListener("click", function() {
      closeDialog("pause_overlay", true);
      updatePauseButtonState(false);
      var cur = window.currentmap || [1, 1];
      window.onTitleScreen = false;
      document.body.classList.remove("india-on-title");
      if(window.paused && typeof unpause === "function") unpause(true);
      setMap([cur[0] || 1, cur[1] || 1]);
    });

    // Recruiter Dossier Modal
    document.getElementById("btn_recruiter").addEventListener("click", function() {
      openDialog("modal_recruiter");
    });
    document.getElementById("btn_close_recruiter").addEventListener("click", function() {
      closeDialog("modal_recruiter", false);
    });

    // Project Modal
    document.getElementById("btn_close_project").addEventListener("click", function() {
      closeDialog("modal_project", false);
    });
    document.getElementById("btn_resume_from_project").addEventListener("click", function() {
      closeDialog("modal_project", false);
    });

    // Celebration Restart
    document.getElementById("btn_restart_game").addEventListener("click", function() {
      closeDialog("modal_celebration", true);
      window.onTitleScreen = false;
      document.body.classList.remove("india-on-title");
      if(window.paused && typeof unpause === "function") unpause(true);
      setMap([1, 1]);
    });

    // Game Over / Let's Talk Handler
    window.handleGameOver = function() {
      releaseAllTouch();
      if(window.AudioPlayer) {
        AudioPlayer.pauseTheme();
        AudioPlayer.play("Game Over");
      }
      openDialog("modal_gameover");
    };

    document.getElementById("btn_gameover_restart").addEventListener("click", function() {
      closeDialog("modal_gameover", true);
      if(window.StatsHolder) StatsHolder.set("lives", 3);
      window.onTitleScreen = false;
      document.body.classList.remove("india-on-title");
      window.gameon = true;
      if(window.paused && typeof unpause === "function") unpause(true);
      setMap([1, 1]);
    });

    // Title Screen Menu Handlers
    var selectedOption = 0; // 0 = start, 1 = contact
    function updateMenuSelection() {
      var optStart = document.getElementById("menu_opt_start");
      var optContact = document.getElementById("menu_opt_contact");
      if(optStart) optStart.setAttribute("data-selected", selectedOption === 0 ? "true" : "false");
      if(optContact) optContact.setAttribute("data-selected", selectedOption === 1 ? "true" : "false");
    }

    document.getElementById("menu_opt_start").addEventListener("click", function(e) {
      e.stopPropagation();
      selectedOption = 0;
      updateMenuSelection();
      startGame();
    });
    document.getElementById("menu_opt_start").addEventListener("focus", function() {
      selectedOption = 0;
      updateMenuSelection();
    });
    document.getElementById("menu_opt_contact").addEventListener("click", function(e) {
      e.stopPropagation();
      selectedOption = 1;
      updateMenuSelection();
      openDialog("modal_recruiter");
    });
    document.getElementById("menu_opt_contact").addEventListener("focus", function() {
      selectedOption = 1;
      updateMenuSelection();
    });
    document.getElementById("nes_title_screen").addEventListener("click", function(e) {
      if(e.target && e.target.closest && e.target.closest("#menu_opt_contact")) return;
      selectedOption = 0;
      updateMenuSelection();
      startGame();
    });

    window.startIndiaGame = startGame;
    function startGame() {
      if(!window.onTitleScreen) return;
      goFullscreen();
      window.onTitleScreen = false;
      document.body.classList.remove("india-on-title");
      var titleScreen = document.getElementById("nes_title_screen");
      if(titleScreen) titleScreen.style.display = "none";
      setMap([1, 1]);
      setTimeout(alignHudToCanvas, 0);
      if(window.IndiaSFX) IndiaSFX.play("Game Start");
      if(window.AudioPlayer) AudioPlayer.playTheme();
      if(window.canvas && typeof window.canvas.focus === "function") {
        try { window.canvas.focus({ preventScroll: true }); } catch(err) {}
      }
    }

    window.addEventListener("keydown", function(e) {
      // Allow P to close an open Pause dialog cleanly
      var pauseDlg = document.getElementById("pause_overlay");
      if(pauseDlg && pauseDlg.open && (e.keyCode === 80 || (e.key && e.key.toLowerCase() === "p"))) {
        e.preventDefault();
        closeDialog("pause_overlay", false);
        return;
      }

      if(!window.onTitleScreen) return;
      if(document.querySelector("dialog.india-dialog[open]")) return;

      if(e.keyCode === 38 || e.keyCode === 87) { // Up
        selectedOption = 0;
        updateMenuSelection();
      } else if(e.keyCode === 40 || e.keyCode === 83) { // Down
        selectedOption = 1;
        updateMenuSelection();
      } else if(e.keyCode === 13 || e.keyCode === 32) { // Enter or Space
        var active = document.activeElement;
        if(active && (active.tagName === "BUTTON" || active.tagName === "A")) return;
        e.preventDefault();
        if(selectedOption === 0) startGame();
        else openDialog("modal_recruiter");
      }
    });

    // Smooth thumb-sliding D-Pad tracker on #dpad_cluster
    function wireThumbSlideDpad() {
      var cluster = document.getElementById("dpad_cluster");
      var btnLeft = document.getElementById("btn_touch_left");
      var btnRight = document.getElementById("btn_touch_right");
      var btnDown = document.getElementById("btn_touch_down");
      if(!cluster || !btnLeft || !btnRight || !btnDown) return;

      var dirConfig = {
        left:  { btn: btnLeft,  code: 37, active: false },
        right: { btn: btnRight, code: 39, active: false },
        down:  { btn: btnDown,  code: 40, active: false }
      };
      var pointerDirs = {}; // id -> "left"|"right"|"down"|null
      var activePointerSeen = false;

      function pipeKey(isDown, code) {
        if(!window.InputWriter) return;
        InputWriter.pipe(isDown ? "onkeydown" : "onkeyup", "keyCode")({ keyCode: code });
      }

      function syncDpadOutputs() {
        var wanted = { left: false, right: false, down: false };
        var ids = Object.keys(pointerDirs);
        for(var i = 0; i < ids.length; i++) {
          var d = pointerDirs[ids[i]];
          if(d && wanted.hasOwnProperty(d)) wanted[d] = true;
        }
        var order = ["left", "right", "down"];
        // Release deactivated directions first so opposite KeyUp never clobbers newly pressed KeyDown
        for(var r = 0; r < order.length; r++) {
          var k1 = order[r];
          if(dirConfig[k1].active && !wanted[k1]) {
            dirConfig[k1].active = false;
            dirConfig[k1].btn.classList.remove("is-touch-active");
            dirConfig[k1].btn.classList.remove("is-pressed");
            pipeKey(false, dirConfig[k1].code);
          }
        }
        for(var p = 0; p < order.length; p++) {
          var k2 = order[p];
          if(!dirConfig[k2].active && wanted[k2]) {
            dirConfig[k2].active = true;
            dirConfig[k2].btn.classList.add("is-touch-active");
            dirConfig[k2].btn.classList.add("is-pressed");
            pipeKey(true, dirConfig[k2].code);
          }
        }
      }

      // A finger that starts on left/right keeps steering until it is lifted, however far it
      // drifts, and never slides into "down" by accident. Down has to be pressed on its own.
      function hitTestDir(clientX, clientY, previous) {
        var lr = btnLeft.getBoundingClientRect();
        var rr = btnRight.getBoundingClientRect();
        var dr = btnDown.getBoundingClientRect();
        if(lr.width === 0) return null;
        if(previous === "down") return "down";
        // Down counts only on the button itself; everything around it steers
        if(!previous && document.body.classList.contains("india-can-duck") &&
            clientX >= dr.left - 6 && clientX <= dr.right + 6 &&
            clientY >= dr.top - 12 && clientY <= dr.bottom + 4) return "down";
        return clientX < (lr.right + rr.left) / 2 ? "left" : "right";
      }

      function clearAllDpad() {
        pointerDirs = {};
        syncDpadOutputs();
      }

      touchResetters.push(clearAllDpad);
      cluster.addEventListener("contextmenu", function(e) { e.preventDefault(); });

      if(window.PointerEvent) {
        cluster.addEventListener("pointerdown", function(e) {
          e.preventDefault();
          activePointerSeen = true;
          try { if(cluster.setPointerCapture) cluster.setPointerCapture(e.pointerId); } catch(err) {}
          pointerDirs["p_" + e.pointerId] = hitTestDir(e.clientX, e.clientY);
          syncDpadOutputs();
        });
        cluster.addEventListener("pointermove", function(e) {
          var key = "p_" + e.pointerId;
          if(!(key in pointerDirs)) return;
          e.preventDefault();
          pointerDirs[key] = hitTestDir(e.clientX, e.clientY, pointerDirs[key]);
          syncDpadOutputs();
        });
        function endPointer(e) {
          var key = "p_" + e.pointerId;
          if(key in pointerDirs) {
            e.preventDefault();
            delete pointerDirs[key];
            syncDpadOutputs();
          }
        }
        cluster.addEventListener("pointerup", endPointer);
        cluster.addEventListener("pointercancel", endPointer);
        cluster.addEventListener("lostpointercapture", function(e) {
          var key = "p_" + e.pointerId;
          if(key in pointerDirs) {
            delete pointerDirs[key];
            syncDpadOutputs();
          }
        });
      }

      function syncTouchList(e) {
        e.preventDefault();
        if(activePointerSeen) return;
        var nextDirs = {};
        var touches = e.touches || [];
        for(var i = 0; i < touches.length; i++) {
          var t = touches[i];
          var hit = hitTestDir(t.clientX, t.clientY, pointerDirs["t_" + t.identifier]);
          if(hit) nextDirs["t_" + t.identifier] = hit;
        }
        // Preserve active PointerEvent entries if any, replace touch entries
        var cleaned = {};
        var oldKeys = Object.keys(pointerDirs);
        for(var j = 0; j < oldKeys.length; j++) {
          if(oldKeys[j].indexOf("p_") === 0) cleaned[oldKeys[j]] = pointerDirs[oldKeys[j]];
        }
        var newKeys = Object.keys(nextDirs);
        for(var k = 0; k < newKeys.length; k++) {
          cleaned[newKeys[k]] = nextDirs[newKeys[k]];
        }
        pointerDirs = cleaned;
        syncDpadOutputs();
      }
      cluster.addEventListener("touchstart", syncTouchList, { passive: false });
      cluster.addEventListener("touchmove", syncTouchList, { passive: false });
      cluster.addEventListener("touchend", syncTouchList, { passive: false });
      cluster.addEventListener("touchcancel", function(e) {
        if(!activePointerSeen) e.preventDefault();
        clearAllDpad();
      }, { passive: false });
    }

    // Run and jump. The whole corner is live, so a thumb that lands beside a button still counts.
    // Rolling the thumb from B onto A keeps B held, so Mario can run and jump with one thumb.
    function wireActionButtons() {
      var cluster = document.getElementById("action_cluster");
      var pads = {
        a: { btn: document.getElementById("btn_touch_a"), code: 38, down: false },
        b: { btn: document.getElementById("btn_touch_b"), code: 16, down: false }
      };
      if(!cluster || !pads.a.btn || !pads.b.btn) return;
      var fingers = {}; // id -> { a: bool, b: bool }

      // Jump. A keyboard repeats a held key, a finger presses only once. So a press that comes
      // just before landing is kept for a moment, and a very quick tap still gets a real jump.
      var KEEP_STEPS = 9, SHORTEST_JUMP = 5;
      var jump = { held: false, started: true, keep: 0, steps: 0, letGo: false };

      function pipeJump(isDown) {
        if(window.InputWriter) InputWriter.pipe(isDown ? "onkeydown" : "onkeyup", "keyCode")({ keyCode: pads.a.code });
      }
      function tryJump() {
        pipeJump(true);
        if(!window.player || !player.keys || !player.keys.jump) return;
        jump.started = true;
        jump.steps = 0;
        jump.letGo = !jump.held;
      }
      function pressJump() {
        pipeJump(false); // a release lost during a pause or a pipe would block this press
        jump = { held: true, started: false, keep: KEEP_STEPS, steps: 0, letGo: false };
        tryJump();
      }
      function releaseJump() {
        jump.held = false;
        if(!jump.started && jump.keep > 0) return;
        if(jump.started && jump.steps < SHORTEST_JUMP) jump.letGo = true;
        else pipeJump(false);
      }
      // Called by movePlayer on every game step
      window.touchJumpStep = function(me) {
        document.body.classList.toggle("india-can-duck",
          me.power > 1 || !!(me.resting && me.resting.entrance && me.resting.actionTop));
        if(!jump.started) {
          if(!jump.held && jump.keep <= 0) {
            jump.started = true;
            pipeJump(false);
          }
          else if(me.resting) tryJump();
          jump.keep--;
        }
        else if(jump.letGo && ++jump.steps >= SHORTEST_JUMP) {
          jump.letGo = false;
          pipeJump(false);
        }
        else if(!jump.letGo) jump.steps++;
      };

      function sync() {
        ["a", "b"].forEach(function(name) {
          var pad = pads[name];
          var wanted = Object.keys(fingers).some(function(id) { return fingers[id][name]; });
          if(wanted === pad.down) return;
          pad.down = wanted;
          pad.btn.classList.toggle("is-pressed", wanted);
          if(name === "a") {
            if(wanted) pressJump();
            else releaseJump();
          }
          else if(window.InputWriter) InputWriter.pipe(wanted ? "onkeydown" : "onkeyup", "keyCode")({ keyCode: pad.code });
        });
      }

      function nearest(x, y) {
        function distance(btn) {
          var r = btn.getBoundingClientRect();
          return Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2) - r.width / 2;
        }
        return distance(pads.a.btn) <= distance(pads.b.btn) ? "a" : "b";
      }

      function press(id, x, y) {
        var first = nearest(x, y);
        fingers[id] = { a: first === "a", b: first === "b", startedOnA: first === "a", startedOnB: first === "b" };
        sync();
      }
      function move(id, x, y) {
        var finger = fingers[id];
        if(!finger) return;
        var over = nearest(x, y);
        finger.a = over === "a" || finger.startedOnA; // a drifting thumb must not cut the jump
        finger.b = over === "b" || finger.startedOnB;
        sync();
      }
      function lift(id) {
        if(!fingers[id]) return;
        delete fingers[id];
        sync();
      }

      touchResetters.push(function() {
        fingers = {};
        sync();
        jump.started = true;
        jump.keep = 0;
        jump.letGo = false;
        pipeJump(false);
      });
      cluster.addEventListener("contextmenu", function(e) { e.preventDefault(); });

      if(window.PointerEvent) {
        cluster.addEventListener("pointerdown", function(e) {
          e.preventDefault();
          try { cluster.setPointerCapture(e.pointerId); } catch(err) {}
          press(e.pointerId, e.clientX, e.clientY);
        });
        cluster.addEventListener("pointermove", function(e) { move(e.pointerId, e.clientX, e.clientY); });
        ["pointerup", "pointercancel", "lostpointercapture"].forEach(function(type) {
          cluster.addEventListener(type, function(e) { lift(e.pointerId); });
        });
        // iOS still starts its magnifier and double-tap zoom from touchstart
        cluster.addEventListener("touchstart", function(e) { e.preventDefault(); }, { passive: false });
      } else {
        var each = function(fn) {
          return function(e) {
            e.preventDefault();
            for(var i = 0; i < e.changedTouches.length; i++) {
              var touch = e.changedTouches[i];
              fn(touch.identifier, touch.clientX, touch.clientY);
            }
          };
        };
        cluster.addEventListener("touchstart", each(press), { passive: false });
        cluster.addEventListener("touchmove", each(move), { passive: false });
        cluster.addEventListener("touchend", each(lift), { passive: false });
        cluster.addEventListener("touchcancel", each(lift), { passive: false });
      }
    }

    window.addEventListener("blur", releaseAllTouch);
    document.addEventListener("visibilitychange", function() {
      if(document.hidden) releaseAllTouch();
    });

    wireThumbSlideDpad();
    wireActionButtons();
  }

  // Project Modal details catalog
  var projectCatalog = {
    "stock-trading-app": {
      title: "Stock Trading App (MOR)",
      metrics: "Fintech Mobile | Zero-latency order execution | 6 core screens",
      desc: "AI voice-based stock trading on Android and iOS, with market data, portfolio and charts kept easy to read.",
      link: "https://eklavyadesigns.vercel.app"
    },
    "investment-modules": {
      title: "Investment Modules & Option Chain",
      metrics: "Fintech Web & App | +266% conversion lift | BP Equities",
      desc: "Comprehensive mutual funds discovery, options chain terminal, and WealthBasket thematic investment journeys for retail and high-net-worth investors.",
      link: "https://eklavyadesigns.vercel.app"
    },
    "design-system": {
      title: "Neo Design System",
      metrics: "Design Systems | 4 synced products",
      desc: "Unified multi-platform financial data visualization architecture powering 4 distinct investor applications with strict accessibility and density controls.",
      link: "https://eklavyadesigns.vercel.app"
    },
    "onestepprint": {
      title: "OneStepPrint Redesign",
      metrics: "Interactive Web Experience | CMYK scroll narrative",
      desc: "Transformed a static single-page site into an interactive print narrative with interactive scroll mechanics and structured product discovery.",
      link: "https://eklavyadesigns.vercel.app"
    }
  };

  function showProjectModal(key) {
    if(window.THEME !== "india") return;
    var data = projectCatalog[key] || {
      title: "Featured Case Study",
      metrics: "Fintech Product Design",
      desc: "High-impact product design case study by Naveen Pandey.",
      link: "https://eklavyadesigns.vercel.app"
    };

    var modal = document.getElementById("modal_project");
    if(!modal) return;

    document.getElementById("proj_modal_title").innerText = data.title;
    document.getElementById("proj_modal_metrics").innerText = data.metrics;
    document.getElementById("proj_modal_desc").innerText = data.desc;
    document.getElementById("proj_modal_link").href = data.link;

    releaseTouchControls();
    var otherOpen = document.querySelectorAll("dialog.india-dialog[open]");
    for(var i = 0; i < otherOpen.length; i++) {
      if(otherOpen[i] !== modal) {
        otherOpen[i].dataset.suppressUnpause = "1";
        if(typeof otherOpen[i].close === "function") otherOpen[i].close();
      }
    }
    if(!window.paused && typeof pause === "function") pause(true);
    if(!modal.open && typeof modal.showModal === "function") modal.showModal();
    if(window.AudioPlayer) AudioPlayer.play("Powerup");
  }
  window.showProjectModal = showProjectModal;

  function showCelebrationModal() {
    if(window.THEME !== "india") return;
    var modal = document.getElementById("modal_celebration");
    if(modal) {
      releaseTouchControls();
      if(!window.paused && typeof pause === "function") pause(true);
      if(!modal.open && typeof modal.showModal === "function") modal.showModal();
      if(window.AudioPlayer) AudioPlayer.play("Stage Clear");
    }
  }
  window.showCelebrationModal = showCelebrationModal;

  // Initialize UI after DOM is loaded
  if(document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", injectThemeUI);
  } else {
    injectThemeUI();
  }
})();
