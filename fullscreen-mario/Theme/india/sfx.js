/* theme/india/sfx.js */
// 8-bit WebAudio synthesizer for Naveen Portfolio (Goa 1-1)
// Synthesized effects, plus recorded files for the theme, the chai, deaths, chappal hits, coins, the auto ride and a few spoken lines.

(function() {
  var AudioCtx = window.AudioContext || window.webkitAudioContext;
  var ctx = null;
  var SOUND_KEY = "naveen_game_sound"; // remembered between visits
  var isMuted = false;
  try {
    isMuted = localStorage.getItem(SOUND_KEY) === "off";
  } catch(e) {}
  var bgmNode = null;
  var isBgmPlaying = false;
  var listeners = {};

  function getContext() {
    if(!ctx && AudioCtx) {
      ctx = new AudioCtx();
    }
    if(ctx && ctx.state === "suspended") {
      ctx.resume();
    }
    return ctx;
  }

  // Auto-resume audio on first user gesture (including mobile touchstart/pointerdown)
  function initUserGesture() {
    var resume = function() {
      if(!isMuted) {
        getContext();
        if(isBgmPlaying && !lead && bgmAudio && bgmAudio.paused) {
          var p = bgmAudio.play();
          if(p && typeof p.catch === "function") p.catch(function() {});
        }
      } else if(ctx && ctx.state === "suspended") {
        ctx.resume();
      }
      if((!ctx || ctx.state === "running") && (!isBgmPlaying || !bgmAudio || !bgmAudio.paused)) {
        window.removeEventListener("keydown", resume);
        window.removeEventListener("click", resume);
        window.removeEventListener("touchstart", resume);
        window.removeEventListener("pointerdown", resume);
      }
    };
    window.addEventListener("keydown", resume, { passive: true });
    window.addEventListener("click", resume, { passive: true });
    window.addEventListener("touchstart", resume, { passive: true });
    window.addEventListener("pointerdown", resume, { passive: true });
  }
  initUserGesture();

  // Helper: create tone
  function playTone(freq, type, duration, startVol, endVol, pitchSlide) {
    if(isMuted) return;
    var ac = getContext();
    if(!ac) return;

    var osc = ac.createOscillator();
    var gain = ac.createGain();

    osc.type = type || "square";
    osc.frequency.setValueAtTime(freq, ac.currentTime);
    if(pitchSlide) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(10, pitchSlide), ac.currentTime + duration);
    }

    gain.gain.setValueAtTime(startVol !== undefined ? startVol : 0.25, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0001, endVol || 0.001), ac.currentTime + duration);

    osc.connect(gain);
    gain.connect(ac.destination);

    osc.start(ac.currentTime);
    osc.stop(ac.currentTime + duration);
  }

  // Background theme music (Mario theme MP3)
  var bgmAudio = null;

  function ensureBgmAudio() {
    if(!bgmAudio && typeof Audio === "function") {
      bgmAudio = new Audio("Sounds/mario-theme.mp3");
      bgmAudio.loop = true;
      bgmAudio.preload = "auto";
      bgmAudio.volume = 0.5;
    }
    return bgmAudio;
  }

  ensureBgmAudio();

  function startBgm() {
    isBgmPlaying = true;
    // While a lead clip plays, the theme waits; the clip starts it when it ends
    if(isMuted || lead) return;
    try {
      var audio = ensureBgmAudio();
      if(!audio) return;
      audio.loop = true;
      audio.volume = 0.5;
      var p = audio.play();
      if(p && typeof p.catch === "function") p.catch(function() {});
    } catch(e) {}
  }

  function stopBgm() {
    isBgmPlaying = false;
    if(bgmAudio && !bgmAudio.paused) {
      try {
        bgmAudio.pause();
      } catch(e) {}
    }
  }

  var stageClearEnded = false;
  var chaiAudio = null;

  function ensureChaiAudio() {
    if(!chaiAudio && typeof Audio === "function") {
      chaiAudio = new Audio("Sounds/chai-drinking-sound.mp3");
      chaiAudio.preload = "auto";
    }
    return chaiAudio;
  }

  function playChaiDrinkSound() {
    if(isMuted) return;
    try {
      var audio = ensureChaiAudio();
      if(!audio) return;
      audio.currentTime = 0;
      audio.volume = 0.85;
      var p = audio.play();
      if(p && typeof p.catch === "function") p.catch(function() {});
    } catch(e) {}
  }

  ensureChaiAudio();

  // Death clips: a random one each time, never the same one twice in a row.
  // They outlast the quick respawn, so they keep playing into the next try.
  var DEATH_CLIPS = [
    { src: "Sounds/death-are-baap-re.mp3", volume: 1 },
    { src: "Sounds/death-vyaktigat-nishkarsh.mp3", volume: 0.8 },
    { src: "Sounds/death-sad-bgm-india.mp3", volume: 0.75 },
    { src: "Sounds/death-aji-mangal.mp3", volume: 0.8 }
  ];

  // Cheers for a chappal that lands on an enemy, picked at random
  var HIT_CLIPS = [
    { src: "Sounds/hit-good-shot-bhaiya.mp3", volume: 1.4 },
    { src: "Sounds/hit-le-beta.mp3", volume: 1 }
  ];
  var hitSource = null;
  var RIDE_QUIET = 0.12;

  var COIN_CLIP = [{ src: "Sounds/coin.mp3", volume: 0.5 }];
  var coinSource = null;

  // Star power is an auto ride: a shout first, then music until the power ends
  var RIDE_CLIPS = [
    { src: "Sounds/auto-chaloo.mp3", volume: 1 },
    { src: "Sounds/auto-mission-impossible.mp3", volume: 0.7 }
  ];

  // One line as the game starts, and one from each block that has no cash. The theme waits for them.
  var START_CLIP = [{ src: "Sounds/start-dekho-ab-main.mp3", volume: 1 }];
  var CASH_CLIP = [{ src: "Sounds/cash-jo-gareeb.mp3", volume: 0.9 }];
  var ATM_CLIP = [{ src: "Sounds/atm-kaisa-laga-majak.mp3", volume: 1 }];
  // From the flag to the castle
  var CASTLE_CLIP = [{ src: "Sounds/castle-7-crore.mp3", volume: 1 }];
  var overRide = null; // the line spoken over the auto's music, if any

  // The clip that has taken over from the theme (a death, a ride or one of these lines), if any:
  // { queue, loopLast, ride, source, startedAt, offset, suspended }
  var lead = null;

  function loadClips(clips) {
    var Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if(!Offline || typeof fetch !== "function") return;
    clips.forEach(function(clip) {
      fetch(clip.src).then(function(res) {
        if(!res.ok) throw new Error("HTTP " + res.status);
        return res.arrayBuffer();
      }).then(function(data) {
        // Decoding offline needs no user gesture
        return new Promise(function(done, fail) {
          new Offline(1, 1, 44100).decodeAudioData(data, done, fail);
        });
      }).then(function(buffer) {
        clip.buffer = buffer;
      }).catch(function() {}); // a missing clip is skipped
    });
  }

  // A random loaded clip, or null if none has loaded. With three or more to
  // choose from it never repeats the last pick (with two, that would just alternate).
  function pickClip(clips) {
    var ready = [];
    clips.forEach(function(clip, i) { if(clip.buffer) ready.push(i); });
    if(!ready.length) return null;
    if(ready.length > 2) ready = ready.filter(function(i) { return i !== clips.last; });
    clips.last = ready[Math.floor(Math.random() * ready.length)];
    return clips[clips.last];
  }

  function createClipSource(clip) {
    var ac = getContext(), source = ac.createBufferSource(), gain = ac.createGain();
    source.buffer = clip.buffer;
    gain.gain.value = clip.volume;
    source.connect(gain);
    gain.connect(ac.destination);
    source.level = gain.gain;
    return source;
  }

  function stopSource(source) {
    if(source) try { source.stop(); } catch(e) {}
  }

  // A new hit cuts off the previous cheer, so quick throws never pile up
  function playHitClip() {
    stopSource(hitSource);
    var clip = pickClip(HIT_CLIPS);
    if(!clip) return;
    hitSource = createClipSource(clip);
    hitSource.start(0);
  }

  // The next coin fades the last one out, so a row of coins stays crisp and never gets louder
  function playCoinClip() {
    if(!COIN_CLIP[0].buffer) return false;
    if(coinSource) {
      coinSource.level.setTargetAtTime(0, ctx.currentTime, 0.012);
      coinSource.stop(ctx.currentTime + 0.08);
    }
    var source = coinSource = createClipSource(COIN_CLIP[0]);
    source.onended = function() { if(coinSource === source) coinSource = null; };
    source.start(0);
    return true;
  }

  function startLeadSource(offset) {
    var current = lead, source = createClipSource(current.queue[0]);
    source.loop = current.loopLast && current.queue.length === 1;
    if(overRide) source.level.value = RIDE_QUIET;
    source.onended = function() {
      if(lead !== current || current.source !== source) return;
      current.queue.shift();
      if(current.queue.length) return startLeadSource(0);
      lead = null;
      if(isBgmPlaying) startBgm();
    };
    current.source = source;
    current.offset = offset;
    current.startedAt = ctx.currentTime;
    current.suspended = false;
    source.start(0, offset % source.buffer.duration);
  }

  function silenceLeadSource() {
    var source = lead.source;
    lead.source = null;
    stopSource(source);
  }

  function stopLead() {
    stopOverRide();
    if(!lead) return;
    silenceLeadSource();
    lead = null;
  }

  function suspendLead() {
    if(!lead || lead.suspended) return;
    lead.offset += ctx.currentTime - lead.startedAt;
    lead.suspended = true;
    stopOverRide();
    silenceLeadSource();
  }

  // Both return false if no clip has loaded, so the caller can use the synth instead
  function playDeathClip() {
    stopLead();
    stopSource(hitSource);
    var clip = pickClip(DEATH_CLIPS);
    if(!clip) return false;
    lead = { queue: [clip] };
    startLeadSource(0);
    return true;
  }

  function stopOverRide() {
    var source = overRide;
    overRide = null;
    stopSource(source);
  }

  // In the auto the music only goes quiet under the line. A second hit does not start it again.
  function playLine(clips) {
    var clip = clips[0];
    if(!clip.buffer || overRide || (lead && lead.queue[0] === clip)) return;
    if(lead && lead.ride && lead.source) {
      var line = overRide = createClipSource(clip);
      lead.source.level.value = RIDE_QUIET;
      line.onended = function() {
        if(overRide !== line) return;
        overRide = null;
        if(lead && lead.ride && lead.source) lead.source.level.value = lead.queue[0].volume;
      };
      line.start(0);
      return;
    }
    stopLead();
    if(bgmAudio) bgmAudio.pause();
    lead = { queue: [clip] };
    startLeadSource(0);
  }

  function playRide() {
    stopLead();
    var queue = RIDE_CLIPS.filter(function(clip) { return clip.buffer; });
    if(!queue.length) return false;
    if(bgmAudio) bgmAudio.pause();
    lead = { queue: queue, loopLast: queue.indexOf(RIDE_CLIPS[1]) >= 0, ride: true };
    startLeadSource(0);
    return true;
  }

  loadClips(DEATH_CLIPS);
  loadClips(HIT_CLIPS);
  loadClips(RIDE_CLIPS);
  loadClips(COIN_CLIP);
  loadClips(START_CLIP);
  loadClips(CASH_CLIP);
  loadClips(ATM_CLIP);
  loadClips(CASTLE_CLIP);

  var IndiaSFX = {
    play: function(name) {
      var isClear = name === "Stage Clear" || name === "World Clear" || name === "Castle Walk";
      if(isClear || name === "Game Over") stopLead();
      if(isClear) {
        // The next place waits until the line has been said
        var castleLine = name === "Castle Walk" && !isMuted && CASTLE_CLIP[0].buffer;
        stageClearEnded = false;
        setTimeout(function() {
          stageClearEnded = true;
          if(listeners["Stage Clear"] && listeners["Stage Clear"]["ended"]) {
            var cb = listeners["Stage Clear"]["ended"];
            delete listeners["Stage Clear"]["ended"];
            cb();
          }
        }, castleLine ? castleLine.duration * 1000 : 1200);
      }
      if(isMuted) return;
      if(name === "Chai Drink") {
        playChaiDrinkSound();
        return;
      }
      var ac = getContext();
      if(!ac) return;

      switch(name) {
        case "Jump Small":
        case "Jump Super":
          // Tabla bayar pitch bend boing
          var osc = ac.createOscillator();
          var gain = ac.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(140, ac.currentTime);
          osc.frequency.exponentialRampToValueAtTime(360, ac.currentTime + 0.18);
          gain.gain.setValueAtTime(0.28, ac.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.22);
          osc.connect(gain);
          gain.connect(ac.destination);
          osc.start(ac.currentTime);
          osc.stop(ac.currentTime + 0.23);
          break;

        case "Coin":
          if(playCoinClip()) break;
          // Until the recording has loaded: sitar twang high note (B5 to E6)
          playTone(987.77, "square", 0.09, 0.22, 0.01, 1318.51);
          setTimeout(function() {
            playTone(1318.51, "sine", 0.16, 0.26, 0.001);
          }, 85);
          break;

        case "Kick":
          // Low dholak thud (punchy bass hit)
          playTone(110, "triangle", 0.15, 0.45, 0.001, 35);
          break;

        case "Bump":
          // Clay pot ghatam tap
          playTone(320, "sine", 0.08, 0.35, 0.001, 180);
          break;

        case "Break Block":
          // Jali shard shatter
          playTone(420, "square", 0.12, 0.25, 0.001, 80);
          setTimeout(function() {
            playTone(280, "sawtooth", 0.10, 0.20, 0.001, 60);
          }, 40);
          break;

        case "Powerup Appears":
        case "Powerup":
          // Ascending marimba arpeggio
          [261, 329, 392, 523, 659].forEach(function(f, i) {
            setTimeout(function() {
              playTone(f, "sine", 0.12, 0.22, 0.01);
            }, i * 65);
          });
          break;

        case "Power Down":
          [440, 349, 293, 220].forEach(function(f, i) {
            setTimeout(function() {
              playTone(f, "sawtooth", 0.14, 0.25, 0.01);
            }, i * 70);
          });
          break;

        case "Chappal Hit":
          playHitClip();
          break;

        case "Game Start":
          playLine(START_CLIP);
          break;

        case "Out Of Cash":
          playLine(CASH_CLIP);
          break;

        case "ATM Closed":
          playLine(ATM_CLIP);
          break;

        case "Player Dies":
          if(playDeathClip()) break;
          [392, 349, 311, 261, 196].forEach(function(f, i) {
            setTimeout(function() {
              playTone(f, "triangle", 0.2, 0.35, 0.01, f * 0.75);
            }, i * 90);
          });
          break;

        case "Flagpole":
          // Quick shehnai / flute fanfare
          [293, 329, 392, 440, 523, 587, 659, 783].forEach(function(f, i) {
            setTimeout(function() {
              playTone(f, "square", 0.11, 0.2, 0.01);
            }, i * 55);
          });
          break;

        case "Castle Walk":
          if(castleLine) {
            playLine(CASTLE_CLIP);
            break;
          }
          // falls through
        case "Stage Clear":
        case "World Clear":
          // Celebratory arpeggio
          [261, 329, 392, 523, 659, 783, 1046].forEach(function(f, i) {
            setTimeout(function() {
              playTone(f, "square", 0.18, 0.22, 0.01);
            }, i * 85);
          });
          break;

        case "Game Over":
          // Short melancholic bansuri riff
          [440, 392, 329, 293, 261].forEach(function(f, i) {
            setTimeout(function() {
              playTone(f, "sine", 0.35, 0.28, 0.01);
            }, i * 160);
          });
          break;

        case "Pause":
          playTone(523, "square", 0.07, 0.25, 0.01);
          setTimeout(function() {
            playTone(659, "square", 0.09, 0.25, 0.01);
          }, 70);
          break;

        case "Pipe":
          playTone(240, "triangle", 0.22, 0.35, 0.01, 80);
          break;

        case "Fireball":
          // Short quiet flying chappal whoosh (< 0.16s)
          playTone(620, "triangle", 0.12, 0.14, 0.001, 180);
          break;

        case "Gain Life":
          [392, 523, 659, 783].forEach(function(f, i) {
            setTimeout(function() {
              playTone(f, "triangle", 0.14, 0.3, 0.01);
            }, i * 75);
          });
          break;

        default:
          playTone(300, "square", 0.08, 0.2, 0.01);
          break;
      }
    },

    playLocal: function(name) {
      IndiaSFX.play(name);
    },

    playTheme: function(name) {
      if(name === "Star") {
        isBgmPlaying = true;
        if(isMuted || playRide()) return;
        IndiaSFX.play("Powerup");
      } else if(lead && lead.ride) {
        stopLead();
      }
      startBgm();
    },

    pause: function() {
      stopBgm();
      // Respawning pauses and unpauses in one go; only a real pause holds the lead clip
      if(lead) setTimeout(function() {
        if(window.onTitleScreen) stopLead();
        else if(window.paused) suspendLead();
      }, 0);
    },

    pauseTheme: function() {
      stopBgm();
    },

    resume: function() {
      // A ride does not survive a new map
      if(lead && lead.ride && !(window.player && window.player.star)) stopLead();
      if(lead && lead.suspended) startLeadSource(lead.offset);
      if(!isMuted) startBgm();
    },

    resumeTheme: function() {
      if(!isMuted) startBgm();
    },

    toggleMute: function() {
      this.setMuted(!isMuted);
      return isMuted;
    },

    setMuted: function(val) {
      isMuted = !!val;
      try {
        localStorage.setItem(SOUND_KEY, isMuted ? "off" : "on");
      } catch(e) {}
      if(isMuted) {
        stopBgm();
        stopLead();
        stopSource(hitSource);
        if(chaiAudio && !chaiAudio.paused) chaiAudio.pause();
      } else if(!window.paused) {
        startBgm(); // while paused, the music waits for resume
      }
      window.dispatchEvent(new Event("naveen_sound"));
    },

    getMuted: function() {
      return isMuted;
    },

    addEventImmediate: function(name, event, callback) {
      if(name === "Stage Clear" && event === "ended" && stageClearEnded) {
        setTimeout(callback, 50);
        return;
      }
      if(!listeners[name]) listeners[name] = {};
      listeners[name][event] = callback;
    }
  };

  window.IndiaSFX = IndiaSFX;
})();

