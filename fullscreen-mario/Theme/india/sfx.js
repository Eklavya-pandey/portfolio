/* theme/india/sfx.js */
// 8-bit WebAudio synthesizer for Naveen Portfolio (Goa 1-1)
// Raag Bhoopali BGM, Indian folk percussion, sitar twangs, zero external audio files.

(function() {
  var AudioCtx = window.AudioContext || window.webkitAudioContext;
  var ctx = null;
  var isMuted = false;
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
      } else if(ctx && ctx.state === "suspended") {
        ctx.resume();
      }
      if(ctx && ctx.state === "running") {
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

  // Raag Bhoopali 8-bit BGM (Pentatonic: C4, D4, E4, G4, A4, C5)
  var bhoopaliNotes = [
    261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 440.00, 392.00,
    329.63, 392.00, 440.00, 523.25, 440.00, 392.00, 329.63, 293.66,
    261.63, 329.63, 392.00, 440.00, 523.25, 659.25, 523.25, 440.00,
    392.00, 440.00, 392.00, 329.63, 293.66, 329.63, 261.63, 261.63
  ];
  var bassNotes = [
    130.81, 130.81, 164.81, 164.81, 196.00, 196.00, 164.81, 130.81,
    130.81, 130.81, 164.81, 164.81, 196.00, 196.00, 164.81, 130.81,
    130.81, 164.81, 196.00, 220.00, 261.63, 220.00, 196.00, 164.81,
    130.81, 164.81, 196.00, 164.81, 130.81, 130.81, 130.81, 130.81
  ];

  var bgmTimer = null;
  var bgmStep = 0;

  function scheduleBgmStep() {
    if(!isBgmPlaying || isMuted) return;
    var ac = getContext();
    if(!ac) return;

    var note = bhoopaliNotes[bgmStep % bhoopaliNotes.length];
    var bass = bassNotes[bgmStep % bassNotes.length];

    // Melody: crisp 8-bit square wave
    var osc1 = ac.createOscillator();
    var gain1 = ac.createGain();
    osc1.type = "square";
    osc1.frequency.setValueAtTime(note, ac.currentTime);
    gain1.gain.setValueAtTime(0.06, ac.currentTime);
    gain1.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.16);
    osc1.connect(gain1);
    gain1.connect(ac.destination);
    osc1.start(ac.currentTime);
    osc1.stop(ac.currentTime + 0.18);

    // Bass: warm triangle wave
    var osc2 = ac.createOscillator();
    var gain2 = ac.createGain();
    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(bass, ac.currentTime);
    gain2.gain.setValueAtTime(0.12, ac.currentTime);
    gain2.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.18);
    osc2.connect(gain2);
    gain2.connect(ac.destination);
    osc2.start(ac.currentTime);
    osc2.stop(ac.currentTime + 0.19);

    bgmStep++;
    bgmTimer = setTimeout(scheduleBgmStep, 175);
  }

  function startBgm() {
    if(isBgmPlaying) return;
    isBgmPlaying = true;
    bgmStep = 0;
    scheduleBgmStep();
  }

  function stopBgm() {
    isBgmPlaying = false;
    if(bgmTimer) {
      clearTimeout(bgmTimer);
      bgmTimer = null;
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

  var IndiaSFX = {
    play: function(name) {
      if(name === "Stage Clear" || name === "World Clear") {
        stageClearEnded = false;
        setTimeout(function() {
          stageClearEnded = true;
          if(listeners["Stage Clear"] && listeners["Stage Clear"]["ended"]) {
            var cb = listeners["Stage Clear"]["ended"];
            delete listeners["Stage Clear"]["ended"];
            cb();
          }
        }, 1200);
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
          // Sitar twang high note (B5 to E6)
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

        case "Player Dies":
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

    playTheme: function() {
      startBgm();
    },

    pause: function() {
      stopBgm();
    },

    pauseTheme: function() {
      stopBgm();
    },

    resume: function() {
      if(!isMuted) startBgm();
    },

    resumeTheme: function() {
      if(!isMuted) startBgm();
    },

    toggleMute: function() {
      isMuted = !isMuted;
      if(isMuted) {
        stopBgm();
        if(chaiAudio && !chaiAudio.paused) chaiAudio.pause();
      } else {
        startBgm();
      }
      return isMuted;
    },

    setMuted: function(val) {
      isMuted = !!val;
      if(isMuted) {
        stopBgm();
        if(chaiAudio && !chaiAudio.paused) chaiAudio.pause();
      } else {
        startBgm();
      }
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

