// The one sound of the flight: the wheels touch the runway.  noise-maker.js calculates it once; it plays when the scroll passes the landing.
const DOWN = 31.1, NOSE = 31.78;      // the main wheels, then the nose wheel

export function flightSounds() {
  let ctx, out, touch, last = 0, before = null, awake = false;
  function build() {
    out = ctx.createGain(); out.gain.value = .6; const guard = ctx.createDynamicsCompressor(); guard.threshold.value = -8; guard.ratio.value = 8; guard.attack.value = .004; guard.release.value = .2; out.connect(guard).connect(ctx.destination);
    const maker = new Worker(new URL('./noise-maker.js', import.meta.url), { type: 'module' });
    maker.onmessage = ({ data }) => { touch = ctx.createBuffer(1, data.length, ctx.sampleRate); touch.copyToChannel(data, 0); maker.terminate(); };
    maker.postMessage(ctx.sampleRate);
  }
  const shot = (vol, pitch = 1) => { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = touch; s.playbackRate.value = pitch; g.gain.value = vol; s.connect(g).connect(out); s.start(); };
  return {
    wake() { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; awake = true; clearTimeout(last); if (!ctx) { ctx = new A({ latencyHint: 'playback' }); build(); } out.gain.setTargetAtTime(.6, ctx.currentTime, .05); if (ctx.state !== 'running') ctx.resume().catch(() => {}); },
    sleep() { awake = false; if (!ctx) return; const c = ctx; out.gain.setTargetAtTime(0, c.currentTime, .05); clearTimeout(last); last = setTimeout(() => c.suspend(), 260); },
    // every frame: where the story is, how fast it goes, whether it is on the screen
    follow(s, speed, seen) {
      const past = x => before !== null && before < x && s >= x && s - before < .6;
      if (awake && touch && seen && ctx.state === 'running') { if (past(DOWN)) shot(.55 + .25 * Math.min(1, Math.abs(speed) / .55)); if (past(NOSE)) shot(.16, 1.25); }
      before = s;
    }
  };
}
