// The sounds of the flight: engines, wind, rain, the wheels.  noise-maker.js calculates them once; here they only get louder, softer, brighter or darker with the scroll.
import { clamp, ease } from './paint.js';

// how loud everything is at the place s of the story.  0 is silent, 1 as loud as it gets
export function mixAt(s, cabin) {
  if (cabin) return { rumble: .30, roar: .10, air: .05, rain: 0, fan: .03, power: .5, bright: .12 };
  const go = ease(3.5, 4.9, s) * (1 - ease(5.7, 7.2, s)), idle = s < 7 ? .16 + .10 * ease(1.6, 3.4, s) : 0, up = ease(4.9, 6.2, s) * (1 - ease(33, 34, s)), storm = s > 14 && s < 21.2 ? Math.max(1 - ease(17.2, 18, s), ease(18.8, 19.4, s) * (1 - ease(20.4, 21, s))) * ease(14, 14.8, s) : 0;
  const near = ease(21.6, 23.4, s) * (1 - ease(26.6, 27.9, s)), back = ease(31.25, 31.7, s) * (1 - ease(32.3, 33.5, s)), cruise = ease(6, 8, s) * (1 - ease(31.1, 33.8, s)), hush = 1 - ease(34.1, 34.9, s), roll = s < 6 ? ease(3.8, 4.7, s) * (1 - ease(4.8, 5.1, s)) : ease(31.08, 31.2, s) * (1 - ease(32.4, 34, s)), first = ease(0, .5, s) * .5 + .5;
  return { rumble: (idle * .8 + go * .95 + cruise * .26 + near * .16 + back * .55 + roll * .35) * hush * first, roar: (idle * .25 + go * .8 + cruise * .12 + near * .22 + back * .75) * hush * first, air: (up * .22 + cruise * .10 + storm * .55 + near * .05) * hush, rain: storm * .20 * hush, fan: (idle * .34 + go * .20 + cruise * .05 + near * .11 + back * .12) * hush * first, power: clamp(.25 + go * .75 + cruise * .28 + near * .15 + back * .45), bright: clamp(.2 + go * .75 + near * .3 + back * .6 + cruise * .1) };
}

export function flightSounds() {
  let ctx, out, beds, shots, last = 0, moving = 0, before = null, awake = false;
  function build() {
    out = ctx.createGain(); out.gain.value = 0; const guard = ctx.createDynamicsCompressor(); guard.threshold.value = -8; guard.ratio.value = 8; guard.attack.value = .004; guard.release.value = .2; out.connect(guard).connect(ctx.destination);
    const all = {}, kept = {}, maker = new Worker(new URL('./noise-maker.js', import.meta.url), { type: 'module' });
    maker.onmessage = ({ data }) => {
      if (!data) { beds = all; shots = kept; maker.terminate(); return; }
      const b = ctx.createBuffer(data.ch.length, data.ch[0].length, ctx.sampleRate); data.ch.forEach((c, i) => b.copyToChannel(c, i)); if (!data.loop) { kept[data.name] = b; return; }
      const src = ctx.createBufferSource(), tone = ctx.createBiquadFilter(), g = ctx.createGain(); src.buffer = b; src.loop = true; tone.type = 'lowpass'; tone.Q.value = -3; tone.frequency.value = 1200; g.gain.value = 0; src.connect(tone).connect(g).connect(out); src.start(); all[data.name] = { src, tone, g };
    };
    maker.postMessage(ctx.sampleRate);
  }
  const shot = (n, vol, pitch = 1) => { if (!shots || ctx.state !== 'running') return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = shots[n]; s.playbackRate.value = pitch; g.gain.value = vol; s.connect(g).connect(out); s.start(); };
  return {
    wake() { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; awake = true; clearTimeout(last); if (!ctx) { ctx = new A({ latencyHint: 'playback' }); build(); } if (ctx.state !== 'running') ctx.resume().catch(() => {}); },
    sleep() { awake = false; if (out) out.gain.setTargetAtTime(0, ctx.currentTime, .05); if (ctx) { const c = ctx; clearTimeout(last); last = setTimeout(() => c.suspend(), 260); } },
    // every frame: where the story is, how fast it goes, whether it is on the screen
    follow(s, speed, seen, cabin, dt) {
      if (!awake || !beds || ctx.state !== 'running') { before = s; return 0; }
      moving += (Math.min(1, Math.abs(speed) / .55) - moving) * (1 - Math.exp(-dt / (Math.abs(speed) > .3 ? .15 : .8)));
      const m = mixAt(s, cabin), push = cabin ? .7 : .42 + .58 * moving, now = ctx.currentTime, to = (p, v, k = .09) => p.setTargetAtTime(v, now, k);      // when the scroll rests, the aircraft is still there, only quieter
      to(out.gain, seen ? .6 : 0, .18); for (const n of ['rumble', 'roar', 'air', 'rain', 'fan']) to(beds[n].g.gain, m[n] * push);
      to(beds.rumble.src.playbackRate, .8 + m.power * .45); to(beds.roar.src.playbackRate, .85 + m.power * .3); to(beds.fan.src.playbackRate, .62 + m.power * .55, .2);
      to(beds.rumble.tone.frequency, 260 + m.bright * 900); to(beds.roar.tone.frequency, 450 + m.bright * 5200); to(beds.air.tone.frequency, 700 + 500 * Math.sin(now * .37) + 420 * Math.sin(now * .91 + 1) + m.air * 3200, .3); to(beds.fan.tone.frequency, 1600 + m.bright * 5000); to(beds.rain.tone.frequency, 6500);
      if (seen && !cabin && before !== null && Math.abs(s - before) < .6) { const past = x => before < x && s >= x; if (past(31.1)) shot('touch', .55 + .25 * moving); if (past(31.78)) shot('touch', .16, 1.25); if (past(29) || past(5.35)) shot('gear', .30); }
      before = s; return seen ? clamp((m.rumble + m.roar + m.air) * push * .75) : 0;
    }, get state() { return ctx ? { state: ctx.state, ready: !!beds, moving, gain: out && out.gain.value } : null; }
  };
}
