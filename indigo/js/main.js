// The page: follows the scroll, moves the aircraft through its five places and paints the picture.
import * as THREE from '../vendor/three.module.min.js';
import { NOISE, clamp, mix, ease, sheet } from './paint.js';
import { aircraft, aircraftPaintings, FIT, GROUND } from './plane.js';
import { col, v3, skyMaterial, delhi, cruise, leh, kochi, bombay, paintings } from './scenes.js';
import { words } from './words.js';
import { flights } from './search.js';
import { hear, roomFor } from './sound.js';
import { flightSounds } from './noises.js';

// ---------- Settings: places of the story, in steps from 0 to TOTAL ----------
const SCREENS = 24;      // how long the story is to scroll, in screens: more is slower
const TOTAL = 35, DOWN = 31.1, FOLLOW = .11;
const CHANGE = [6.75, 14.0, 21.2, 27.9], SPAN = .72;               // where cloud hides one place and shows the next, and how long that takes
const STOPS = { start: 0, climb: 7.95, storm: 14.95, today: 22.2, landing: 28.75, end: TOTAL };      // DOWN: the wheels touch the runway
// light and air of each place
const LOOK = [
  { top: '#4f9ad8', mid: '#9ccbee', low: '#e3f1fa', glow: '#ffffff', cloud: '#ffffff', sun: [.80, .74], dir: [.55, .7, .75], lit: '#ffffff', dark: '#a3b1c4', bounce: '#dfe5ea', fog: '#dceaf3', hor: .32, much: .8 },
  { top: '#2f80c8', mid: '#7dbbe9', low: '#d9ecf8', glow: '#ffffff', cloud: '#ffffff', sun: [.20, .78], dir: [-.45, .6, .75], lit: '#ffffff', dark: '#9db0c8', bounce: '#eaf1f6', fog: '#dcebf5', hor: .34, much: .5 },
  { top: '#8fb4cf', mid: '#d8d3d4', low: '#ffdcc4', glow: '#fff3d8', cloud: '#ffe9df', sun: [.84, .80], dir: [.7, .6, .5], lit: '#fff6ee', dark: '#8f8fd0', bounce: '#f4c0c8', fog: '#ffd9cd', hor: .45, much: .7 },
  { top: '#5fa9a8', mid: '#bcd7b4', low: '#ffe6ad', glow: '#fff6cf', cloud: '#fff2cd', sun: [.72, .60], dir: [.55, .6, .6], lit: '#fff5d8', dark: '#6f86a8', bounce: '#9fd0b0', fog: '#ffe6b8', hor: .42, much: .6 },
  { top: '#060b30', mid: '#152368', low: '#4358a6', glow: '#7f97e6', cloud: '#34458e', sun: [.70, .82], dir: [.6, .7, .62], lit: '#ffffff', dark: '#a0afc2', bounce: '#dde4e9', fog: '#2b3c85', hor: .46, much: .7, night: 1 }
];
const COVER = [['#ffffff', '#dfe9f2', '#a3b9d0'], ['#e6ebf0', '#b4c0cd', '#76869a'], ['#ffffff', '#e6edf4', '#b0c1d3'], ['#ffffff', '#dfe9f2', '#a3b9d0']];      // light, middle and shade of the clouds that hide each change
const DUSK = [col('#8c9ad6'), col('#46569f'), col('#1c2763')];      // the last ones start in daylight, and it is night when they open
const TELL = ['2006: a white and indigo aircraft stands on the apron in Delhi on a clear morning. As you scroll it rolls down the runway and takes off.', '2009 to 2019: the aircraft climbs over a sea of clouds, and a fleet gathers around it.', '2020 to 2025: the aircraft flies alone between snow mountains, in and out of bad weather.', 'Today: the aircraft comes in low over the backwaters of Kochi in clear light, with palms and a houseboat.', 'The aircraft crosses the bay at Mumbai, lowers its wheels, touches down and rolls to a stop. It is night now: the moon is up, and the windows of the city, the Sea Link and the Gateway of India are lit.'];

const $ = q => document.querySelector(q), stage = $('#stage'), journey = $('#journey'), canvas = $('#view'), load = $('.load'), calm = matchMedia('(prefers-reduced-motion: reduce)');
const phone = Math.min(screen.width, screen.height) < 500;
const breathe = () => new Promise(go => { const c = new MessageChannel(); c.port1.onmessage = go; c.port2.postMessage(0); });
journey.style.height = `${SCREENS * 100}svh`; const STEP = TOTAL / (SCREENS - 1);      // steps of the story in one screen of scroll
const text = words(stage, calm), inPlace = s => s < CHANGE[0] ? 0 : s < CHANGE[1] ? 1 : s < CHANGE[2] ? 2 : s < CHANGE[3] ? 3 : 4;

// ---------- Scroll ----------
const place = () => clamp(-journey.getBoundingClientRect().top / (stage.clientHeight || 1) * STEP, 0, TOTAL);
let at = place(), speed = 0, veil = 0;
function flyTo(name) { const s = STOPS[name] ?? 0; scrollTo({ top: journey.offsetTop + s / STEP * stage.clientHeight, behavior: 'instant' }); at = s; speed = 0; veil = calm.matches ? 0 : 1; }
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'), n = a && a.hash.slice(1); if (!a || !(n in STOPS)) return; e.preventDefault(); history.replaceState(null, '', a.hash); flyTo(n); });
flights({ flyTo });
const hint = $('.hint');
// below the story the header makes room while reading on, and comes back on the way up
let lastY = scrollY; addEventListener('scroll', () => { const d = scrollY - lastY; if (Math.abs(d) < 6) return; lastY = scrollY; document.body.classList.toggle('away', d > 0 && journey.getBoundingClientRect().bottom < innerHeight * .5); }, { passive: true });
function chrome(s) {
  document.body.classList.toggle('docked', s < .55); hint.classList.toggle('off', s > .06);
}

// ---------- The picture ----------
const FLEET = [[-44, 9, -92], [40, 6, -104], [0, 10, -136], [-96, 4, -150], [86, 9, -168], [38, 10, -205], [-52, 6, -215], [140, 5, -240]];      // where each one ends up beside the first
let fleet = [];
const TURN = new THREE.Euler();      // roll, turn and climb of the aircraft
let R, camera, scene, sky, plane, shared, places, title, target, post, postScene, postCam, told = -1, ready = false, quality = 1, easy = 0, raised = 0;

// the headline stands in the sky behind the aircraft
// the first line is cream; the name is in the airline's indigo with a cream edge
function headline() {
  const t = sheet(2048, 620, (g, w) => {
    const fit = (s, px, y, width) => { g.font = `900 ${px}px Anybody, "Arial Black", sans-serif`; if ('fontStretch' in g) g.fontStretch = 'ultra-expanded'; g.save(); g.translate(w / 2, y); g.scale(width / g.measureText(s).width, 1); g.fillText(s, 0, 0); g.restore(); };
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff'; fit('THE SKY IS', 128, 132, 880); fit('INDIGO', 500, 545, 2020);
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 620 / 2048), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uMap: { value: t }, uA: { value: 1 } }, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: `varying vec2 vUv; uniform sampler2D uMap; uniform float uA; void main(){ float a=texture2D(uMap,vUv).a, s=texture2D(uMap,vUv+vec2(-.0045,.013)).a*.62; float top=step(.765,vUv.y); vec3 ink=mix(vec3(.02,.145,.66),vec3(0.,.08,.50),smoothstep(.62,.12,vUv.y)); s=mix(s/.62,s,top); gl_FragColor=vec4(mix(mix(vec3(1.),vec3(.05,.13,.50),top),mix(ink,vec3(1.),top),a),max(a,s)*uA); }` })); m.renderOrder = 2.6; return m;
}

// the brush over the whole picture: every point takes the calmest of the four fields around it, so colours lie in flat patches with firm borders. Then come the clouds that hide the changes, paper and light
const brush = atlas => new THREE.ShaderMaterial({
  depthTest: false, depthWrite: false,
  uniforms: { uAtlas: { value: atlas }, uPic: { value: target.texture }, uPx: { value: new THREE.Vector2() }, uAsp: { value: 1.6 }, uT: { value: 0 }, uIn: { value: 0 }, uOut: { value: 0 }, uC0: { value: col('#fff') }, uC1: { value: col('#fcc') }, uC2: { value: col('#a7a') }, uVeil: { value: 0 }, uRain: { value: 0 }, uSize: { value: 1 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `precision highp float; varying vec2 vUv; uniform sampler2D uPic; uniform vec2 uPx; uniform float uAsp,uT,uIn,uOut,uVeil,uSize,uRain; uniform vec3 uC0,uC1,uC2; ${NOISE}
    uniform sampler2D uAtlas;
    // rows of the painted clouds, the lower ones in front, so they are painted first and what they hide is left out.  They rise from below, stand before everything, and leave upwards
    vec4 bank(vec2 g){
      float top=uIn*2.35-.5, low=uOut*2.35-.75; vec3 c=vec3(0.); float T=1., A=smoothstep(low+.20,low+.27,g.y)*(1.-smoothstep(top-.30,top-.10,g.y));
      for(int i=17;i>=0;i--){ if(T<.012) break; float k=float(i), y=1.62-k*.135, on=smoothstep(-.02,.06,top-y), lo=smoothstep(-.10,.12,y-low); if(on<=0.||lo<=0.||g.y<y-.36||g.y>y+.36) continue;
        for(int j=1;j>=0;j--){ float o=float(j), x=(g.x+uT*.006*(1.+mod(k,3.))+hash(vec2(k,3.))*3.+o*.5)/1.12, n=floor(x), h=floor(hash(vec2(n,k*2.+o))*4.); vec2 u=vec2(x-n,(g.y-y)/.68+.5); if(u.y<.02||u.y>.98) continue; if(hash(vec2(k,n+5.))>.5) u.x=1.-u.x;
          vec4 t=textureLod(uAtlas,(u*.98+.01)*.5+vec2(mod(h,2.),floor(h*.5))*.5,0.); t.r/=max(t.a,.004); vec3 w=mix(uC2,uC1,smoothstep(.10,.42,t.r)); w=mix(w,uC0,smoothstep(.42,.80,t.r)); float a=t.a*on*smoothstep(0.,.15,lo*1.2-(1.-t.r)); c+=w*a*T; T*=1.-a; A=max(A,a); } }
      return vec4(c+uC1*T,max(A,1.-T)); }
    const int N=${phone ? 2 : 3};
    vec4 field(vec2 u,vec2 d){ vec3 m=vec3(0.),q=vec3(0.); for(int i=0;i<=N;i++) for(int j=0;j<=N;j++){ vec3 c=texture2D(uPic,u+vec2(float(i),float(j))*d).rgb; m+=c; q+=c*c; } float k=1./float((N+1)*(N+1)); m*=k; q=abs(q*k-m*m); return vec4(m,q.r+q.g+q.b); }
    void main(){
      vec2 g=vec2(vUv.x*uAsp,vUv.y), u=vUv+(vec2(noise(g*95.),noise(g*95.+40.))-.5)*uPx*.7*uSize, d=uPx*uSize;
      vec4 w=vec4(0.); if(uIn>.0&&uOut<1.) w=bank(g+(vec2(noise(g*60.),noise(g*60.+9.))-.5)*.004); vec3 c=w.rgb;
      if(w.a<.985){ vec4 b=field(u,d), k=field(u,vec2(-d.x,d.y)); if(k.a<b.a) b=k; k=field(u,-d); if(k.a<b.a) b=k; k=field(u,vec2(d.x,-d.y)); if(k.a<b.a) b=k; c=mix(b.rgb,texture2D(uPic,u).rgb,.80);   // the art is painted already, so the brush only softens it
      if(uRain>0.){ vec2 r=vec2((g.x+g.y*.16)*130.,g.y); float i=floor(r.x), h=hash(vec2(i,1.)), f=fract(r.y*1.5+uT*(1.5+h)+h*17.); c=mix(c,vec3(.88,.89,.95),step(.45,h)*(1.-smoothstep(.16,.30,abs(fract(r.x)-.5)))*smoothstep(0.,.03,f)*(1.-smoothstep(.05,.20,f))*.42*uRain); }
      c=mix(c,w.rgb,w.a); }
      if(uVeil>0.){ float n=strokes(g*vec2(2.,3.)+uT*.02)-.5; c=mix(c,mix(uC1,uC0,smoothstep(-.12,.2,n+vUv.y*.3-.1)),uVeil); }
      float paper=noise(gl_FragCoord.xy*.42)*.5+noise(gl_FragCoord.xy*vec2(.12,.9))*.3+hash(gl_FragCoord.xy)*.2; c*=.965+paper*.07; c=mix(c,c*vec3(.80,.84,.90),smoothstep(.36,.86,length((vUv-.5)*vec2(.95,1.)))*.5); gl_FragColor=vec4(c,1.); }`
});

async function build() {
  THREE.ColorManagement.enabled = false; R = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' }); R.outputColorSpace = THREE.LinearSRGBColorSpace;
  await Promise.all([document.fonts.load('900 100px Anybody', 'INDIGO'), document.fonts.load('700 100px "Anek Latin Variable"', 'IndiGo')]).catch(() => {});
  scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(32, 1.6, .5, 3000); sky = skyMaterial(); const back = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), sky); back.frustumCulled = false; back.renderOrder = -10; scene.add(back);
  shared = { uSun: { value: v3(.5, .5, .7) }, uLight: { value: col('#fff') }, uShade: { value: col('#888') }, uBounce: { value: col('#888') }, uFog: { value: col('#fff') }, uHaze: { value: 0 }, uNight: { value: 0 } };
  let atlas; places = []; const make = [async () => { [atlas] = await Promise.all([paintings(), aircraftPaintings()]); }, ...[delhi, cruise, leh, kochi, bombay].map(f => () => { const p = f(atlas); places.push(p); scene.add(p.all); }), () => { plane = aircraft(shared); title = headline(); scene.add(plane, title);
    // the fleet that joins it on the way to a hundred: the same aircraft, drawn again further away
    fleet = FLEET.map(() => { const f = plane.userData.back.clone(); f.visible = false; scene.add(f); return f; }); }];
  for (let i = 0; i < make.length; i++) { await make[i](); load.style.transform = `scaleX(${(i + 1) / make.length})`; await breathe(); }
  target = new THREE.WebGLRenderTarget(4, 4, { samples: 4 }); postScene = new THREE.Scene(); postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); post = brush(atlas); const sheetMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post); sheetMesh.frustumCulled = false; postScene.add(sheetMesh); size(); new ResizeObserver(size).observe(stage);
  for (const p of places) { places.forEach(q => { q.all.visible = q === p; }); R.setRenderTarget(target); R.render(scene, camera); await breathe(); }      // every place once, so nothing has to be made ready while the page scrolls
}
function size() {
  const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const k = Math.min(devicePixelRatio || 1, 2, Math.sqrt((phone ? 1.1e6 : 2.1e6) * quality / (w * h))), W = Math.round(w * k), H = Math.round(h * k);
  R.setSize(W, H, false); target.setSize(W, H); camera.aspect = w / h; post.uniforms.uPx.value.set(1 / W, 1 / H); post.uniforms.uAsp.value = sky.uniforms.uAsp.value = w / h; post.uniforms.uSize.value = clamp(H / 1100, .7, 1.5); drawnStill = '';
}

// what stands where, at the place s of the story
const STORM = { top: col('#6f7090'), mid: col('#9797ae'), low: col('#cbc5cf'), glow: col('#e6e0e2'), cloud: col('#8b8ca6'), lit: col('#dcdde8'), dark: col('#74759f'), bounce: col('#a3a2bd'), fog: col('#b9b7c6') };      // the hard years are lit by bad weather
const DAWN = [col('#acd4f1'), col('#eef6fb')];
function pose(s, t) {
  const k = inPlace(s), L = LOOK[k], tall = clamp((1.5 - camera.aspect) / 1.04), p = plane.position, r = TURN, show = plane.userData.show, air = calm.matches ? 0 : 1, bob = Math.sin(t * .7) * .22 * air, roll = Math.sin(t * .53) * .012 * air; let eye, look, fov = 32, size = 1, back = k ? .62 : .42, gear = 0, haze = 0, stormy = 0;
  places.forEach((q, i) => { q.all.visible = i === k; }); title.visible = k === 0 && s < 2.4;
  if (k === 0) {
    const turn = ease(.35, 3.5, s), go = clamp((s - 3.7) / 3.05), rise = ease(4.7, 6.9, s), alt = Math.pow(Math.max(0, s - 4.75), 2) * 17;
    r.set(0, -.02, ease(4.45, 5.3, s) * .20 - .03 * ease(5.9, 6.7, s)); p.set(go * go * 5, ease(4.75, 6.6, s) * 5, 0); gear = ease(5.3, 5.9, s); show('side', gear);
    places[0].move({ roll: 620 * go * go, yaw: r.y, alt, rush: ease(3.8, 5, s) }, t); eye = v3(mix(2.2 * (1 - tall), 0, turn), mix(-1.2, .6, turn) + rise * 1.5, mix(38, 50, turn)); look = v3(mix(2 * (1 - tall), 0, turn) + go * 2, mix(phone || tall > .8 ? 3.7 : 1.4, 3.4, turn) + rise * 2, 0); look.x += mix(5, -.4, turn) * tall; eye.x += mix(4.6, -.4, turn) * tall; size = mix(1, .54, turn * tall); back = mix(.42, .70, turn); p.x *= size; p.y += GROUND * (1 - size);
  } else if (k === 1) {
    const u = clamp((s - CHANGE[0]) / (CHANGE[1] - CHANGE[0])), o = ease(.30, .95, u), n = ease(.42, .75, u);
    r.set(roll - ease(.45, .8, u) * .10, mix(.10, .74, o), .035); p.set(mix(-7, 3, ease(0, .6, u)), bob + mix(-7.6, .5, n), mix(-22, 0, n)); show('back'); size = mix(1, .57, tall); p.x *= mix(1, .1, tall);
    places[1].move({ way: u * 190 }, t); eye = v3(0, mix(2, 10, o), 50); look = v3(0, mix(3, .5, o), 0);
  } else if (k === 2) {
    const u = clamp((s - CHANGE[1]) / (CHANGE[2] - CHANGE[1])), n = ease(.28, .92, u);
    r.set(roll + Math.sin(u * 5) * .13, mix(.34, -.72, ease(.35, .95, u)), .02); p.set(mix(-56, 5 - 4.5 * tall, ease(0, mix(.85, .66, tall), u)), mix(24, 0, n) + bob, mix(-150, 0, n)); show('front'); size = mix(1, .66, tall); haze = mix(.24, 0, n);
    stormy = Math.max(1 - ease(17.2, 18, s), ease(18.8, 19.4, s) * (1 - ease(20.4, 21, s))); places[2].move({ way: u * 230, storm: stormy }, t); eye = v3(0, mix(16, 5, n), 48); look = v3(0, mix(16.5, 5, n), 0); fov = 34;
  } else if (k === 3) {
    const u = clamp((s - CHANGE[2]) / (CHANGE[3] - CHANGE[2])), n = ease(.05, .75, u);
    r.set(roll, mix(-.35, .06, ease(.1, .8, u)), mix(-.05, .05, ease(.6, 1, u))); p.set(mix(-48, .3 * tall, ease(.05, mix(.75, .46, tall), u)), mix(34, 5.5, n) + bob, mix(-70, -4, n)); show('side'); size = mix(1, .58, tall); haze = mix(.12, 0, n);
    places[3].move({ way: u * 330 }, t); eye = v3(0, mix(4, 1, n), 52); look = v3(0, mix(7, 3.4, n), 0); fov = 34;
  } else {      // down to the runway: it sinks more and more softly, touches with the main wheels, lowers its nose and rolls out
    const V = 230, stop = 3.1, x = s - DOWN, on = clamp(x, 0, stop), way = 330 + (x < 0 ? x * V : V * (on - on * on / (2 * stop))), alt = 46 * Math.pow(clamp(-x / 3), 1.7), n = ease(CHANGE[3], 30.4, s), q = Math.max(0, x);
    r.set(roll * (1 - ease(-1.2, -.1, x)) - .05 * (1 - n), mix(-.30, -.05, n), x < 0 ? mix(.035, .085, ease(-1.3, -.1, x)) : .085 * (1 - ease(.08, .75, x))); p.set(mix(-16, .4 * tall, ease(CHANGE[3], mix(30.4, 29.1, tall), s)), mix(6, 0, n) + bob * (1 - ease(-1.6, -.3, x)) - Math.sin(q * 11) * Math.exp(-q * 6) * .16, mix(-16, 0, n)); gear = 1 - ease(28.9, 30, s); show('side', gear); haze = mix(.1, 0, n);
    places[4].move({ way, alt, tall, rush: x < 0 ? 1 : 1 - on / stop, since: x < 0 ? -1 : way - 330 }, t); const l = ease(-.6, 2.6, x); eye = v3(mix(-2, 9, l), mix(7, 4.2, n), mix(52, 50, n)); look = v3(mix(1, 1.5, l), mix(3.5, 4.6, n), 0); fov = 34; look.x -= 1.1 * tall; size = mix(1, .56, tall); p.y += GROUND * (1 - size);
  }
  plane.scale.setScalar(size); FIT.value = size;
  const lean = plane.rotation.z = r.z + r.x * .3; plane.userData.edge.value = title.visible ? 1 - ease(1, 2, s) : 0;
  fleet.forEach((f, i) => { const e = k === 1 ? ease(11 + i * .16, 12.3 + i * .16, s) : 0, [x, y, z] = FLEET[i]; f.visible = e > 0; if (e > 0) { f.scale.setScalar(size); f.position.set(x * mix(1, .36, tall) - (1 - e) * 300, y * mix(1, 2.3, tall) + Math.sin(t * .6 + i * 1.7) * .35 * air - (1 - e) * 10, z); f.rotation.z = lean + Math.sin(t * .5 + i) * .01 * air; } });
  camera.position.set(eye.x, eye.y, eye.z * (1 + tall * back)); camera.fov = fov; camera.lookAt(look); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  if (title.visible) {      // always at the same place of the screen, behind the aircraft
    const d = 106, H = 2 * d * Math.tan(fov * Math.PI / 360), W = Math.min(H * camera.aspect * .9, H * 1.26); title.scale.setScalar(W); title.position.set(0, H * (mix(.232, .262, tall) + ease(.25, 2.2, s) * .75), -d).applyMatrix4(camera.matrixWorld); title.quaternion.copy(camera.quaternion); title.material.uniforms.uA.value = 1 - ease(1.5, 2.3, s);
  }
  const S = sky.uniforms, warm = k === 0 ? ease(1.4, 4.2, s) : 0; S.uTop.value.set(L.top); S.uMid.value.set(L.mid).lerp(DAWN[0], warm * .55); S.uLow.value.set(L.low).lerp(DAWN[1], warm * .6); S.uGlow.value.set(L.glow); S.uCloud.value.set(L.cloud); S.uSunAt.value.set(L.sun[0], L.sun[1] + warm * .08); S.uHor.value = L.hor; S.uT.value = t; S.uMuch.value = L.much;
  shared.uSun.value.set(...L.dir); shared.uLight.value.set(L.lit); shared.uShade.value.set(L.dark); shared.uBounce.value.set(L.bounce); shared.uFog.value.set(L.fog); shared.uHaze.value = haze; S.uNight.value = shared.uNight.value = L.night || 0; plane.userData.lamps(L.night ? 1 : 0, 1 - gear, t * air);
  S.uStorm.value = post.uniforms.uRain.value = stormy;
  if (k === 2) { const w = stormy, M = STORM; S.uTop.value.lerp(M.top, w); S.uMid.value.lerp(M.mid, w); S.uLow.value.lerp(M.low, w); S.uGlow.value.lerp(M.glow, w); S.uCloud.value.lerp(M.cloud, w); shared.uLight.value.lerp(M.lit, w); shared.uShade.value.lerp(M.dark, w); shared.uBounce.value.lerp(M.bounce, w); shared.uFog.value.lerp(M.fog, w); }
  // the clouds that hide the change
  let i = 0; CHANGE.forEach((c, j) => { if (Math.abs(s - c) < Math.abs(s - CHANGE[i])) i = j; }); const x = s - CHANGE[i], P = post.uniforms; P.uIn.value = clamp((x + SPAN) / (SPAN * .92)); P.uOut.value = clamp((x - SPAN * .08) / (SPAN * .92)); const dusk = i === 3 ? ease(-.52, .02, x) : 0; COVER[i].forEach((c, j) => P['uC' + j].value.set(c).lerp(DUSK[j], dusk)); P.uT.value = t; P.uVeil.value = veil * veil * (3 - 2 * veil);
}

// ---------- One step ----------
const noises = flightSounds(); hear(noises);
let last = 0, time = 0, slow = 0, frames = 0, onAir = true, drawnStill = '';
new IntersectionObserver(e => { onAir = e[0].isIntersecting; }).observe(stage);
function step(now) {
  const gap = now - last, dt = clamp(gap / 1000, .001, .05), to = place(); last = now;
  if (calm.matches) { at = to; speed = 0; } else {      // a soft spring: starts and stops gently, never swings over
    const w = 1.5 / FOLLOW, n = Math.ceil(dt / .008), h = dt / n; for (let i = 0; i < n; i++) { speed += (w * w * (to - at) - 2 * w * speed) * h; at += speed * h; } if (Math.abs(to - at) < .0002 && Math.abs(speed) < .002) { at = to; speed = 0; } time += dt; }
  veil = Math.max(0, veil - dt / .9); const k = inPlace(at); chrome(at); if (k !== told) { told = k; canvas.setAttribute('aria-label', TELL[k]); } text(at, TOTAL);
  const inside = document.body.classList.contains('aboard'); roomFor(noises.follow(at, speed, onAir || inside, inside, dt)); if (inside) return;      // aboard: the window has its own picture
  if (!ready || !onAir) return; if (calm.matches) { const now = `${at.toFixed(4)}`; if (now === drawnStill) return; drawnStill = now; }
  pose(at, time); R.setRenderTarget(target); R.render(scene, camera); R.setRenderTarget(null); R.render(postScene, postCam);
  // judged by the usual frame over two seconds, not by single hiccups.  A slower graphics card gets a slightly softer picture, never a blocky one, and gets the sharp one back when it copes again
  if (gap < 200 && !document.hidden) { frames++; slow += gap; if (frames >= 120) { const usual = slow / frames; if (usual > 24 && quality > .65) { quality *= .8; easy = 0; size(); } else if (usual < 19 && quality < 1 && raised < 3) { if (++easy >= 4) { quality = Math.min(1, quality / .8); easy = 0; raised++; size(); } } else easy = 0; frames = slow = 0; } }
}
const loop = now => { step(now); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
build().then(() => { ready = true; requestAnimationFrame(() => stage.classList.add('on')); const h = location.hash.slice(1); if (h in STOPS && h !== 'start') flyTo(h); }).catch(e => { console.error(e); $('h1').classList.remove('hidden'); load.style.opacity = 0; });
