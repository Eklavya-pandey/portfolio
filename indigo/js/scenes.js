// The five places of the flight. The aircraft stays near the middle of the world and everything else moves past it.
import * as THREE from '../vendor/three.module.min.js';
import { NOISE, clamp, mix, ease, random } from './paint.js';
import { FIT, GROUND } from './plane.js';

// ---------- the paintings, made for this page as cut-outs with a clear background ----------
const PIECES = ['clouds', 'delhi-terminal', 'delhi-tower', 'leh-far', 'leh-middle', 'leh-near', 'kochi-bank', 'kochi-houseboat', 'kochi-palm-1', 'kochi-palm-2', 'kochi-palm-3', 'mumbai-skyline', 'mumbai-sea-link', 'mumbai-viaduct', 'mumbai-gateway', 'lights-skyline', 'lights-link', 'lights-viaduct'], art = {};
// a painting that will not load is tried once more, then left out
export const paintings = () => { const l = new THREE.TextureLoader(); return Promise.all(PIECES.map(async n => { const from = `art/scene/${n}.webp`, t = art[n] = await l.loadAsync(from).catch(() => l.loadAsync(from + '?again')).catch(() => new THREE.DataTexture(new Uint8Array(4), 1, 1)); t.colorSpace = THREE.NoColorSpace; t.premultiplyAlpha = true; t.anisotropy = n === 'clouds' ? 1 : 4; t.needsUpdate = true; })).then(() => art.clouds); };
const across = (n, h) => h * art[n].image.width / art[n].image.height;      // how wide a painting is at this height

export const col = c => new THREE.Color(c), v3 = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- materials ----------
export const skyMaterial = () => new THREE.ShaderMaterial({
  depthTest: false, depthWrite: false,
  uniforms: { uTop: { value: col('#c97f9d') }, uMid: { value: col('#f0a6a4') }, uLow: { value: col('#ffdcbc') }, uGlow: { value: col('#fff0cf') }, uCloud: { value: col('#ffd2be') }, uSunAt: { value: new THREE.Vector2(.7, .4) }, uHor: { value: .3 }, uAsp: { value: 1.6 }, uT: { value: 0 }, uMuch: { value: 1 }, uStorm: { value: 0 }, uNight: { value: 0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,.9999,1.); }`,
  fragmentShader: `precision highp float; varying vec2 vUv; uniform vec3 uTop,uMid,uLow,uGlow,uCloud; uniform vec2 uSunAt; uniform float uHor,uAsp,uT,uMuch,uStorm,uNight; ${NOISE}
    void main(){
      vec2 p=vec2(vUv.x*uAsp,vUv.y); float b=strokes(p*vec2(5.,7.)+vec2(0.,noise(p*3.)*2.))-.5, y=clamp((vUv.y-uHor)/(1.-uHor)+b*.13,0.,1.);
      vec3 c=mix(uLow,uMid,smoothstep(0.,.45,y)); c=mix(c,uTop,smoothstep(.35,1.,y));
      if(uNight>0.){ for(int i=0;i<2;i++){ vec2 s=p*(i==0?17.:31.)+float(i)*7., n=floor(s); float h=hash(n+3.), k=length(fract(s)-.5-(vec2(hash(n+11.),hash(n+23.))-.5)*.7); c+=vec3(.78,.85,1.)*step(i==0?.62:.55,h)*(1.-smoothstep(i==0?.030:.034,i==0?.062:.070,k))*(i==0?1.:.5)*(.72+.28*sin(uT*(1.+h*2.)+h*40.))*smoothstep(.12,.55,y)*uNight; } }
      vec2 q=vec2(p.x*1.5+uT*.006,vUv.y*5.2-p.x*.35); float f=fbm(q+fbm(q*1.7)*.8)+b*.12, m=smoothstep(.52,.60,f)*smoothstep(0.,.25,y)*uMuch;
      c=mix(c,uCloud,m*.55); c=mix(c,mix(uCloud,uGlow,.6),smoothstep(.62,.68,f)*smoothstep(0.,.25,y)*.5*uMuch);
      if(uStorm>0.){      // an overcast day: heavy cloud from edge to edge, light only through the gaps
        vec2 w=vec2(p.x*1.9+uT*.02,vUv.y*4.2); float g=fbm(w+fbm(w*1.4+3.)*.9), k=g+b*.16; vec3 o=mix(vec3(.36,.37,.50),vec3(.52,.53,.65),smoothstep(.38,.47,k)); o=mix(o,vec3(.68,.69,.78),smoothstep(.53,.60,k)); o=mix(o,vec3(.82,.81,.86),smoothstep(.67,.73,k)); c=mix(c,mix(o,uLow,(1.-smoothstep(0.,.30,y))*.6),uStorm); }
      float d=length((vUv-uSunAt)*vec2(uAsp,1.))+b*.016; c=mix(c,uGlow,smoothstep(.62,0.,d)*.62*(1.-uStorm*.85)*(1.-uNight*.35));
      vec3 disc=mix(vec3(1.,.97,.86),mix(vec3(.96,.97,1.),vec3(.72,.77,.90),smoothstep(.50,.62,fbm((vUv-uSunAt)*vec2(uAsp,1.)*26.+4.))),uNight); c=mix(c,disc,(1.-smoothstep(.058,.066,d))*(1.-smoothstep(.0,.6,uStorm)));      // by night the disc is the moon, with its grey seas
      gl_FragColor=vec4(c,1.); }`
});

// a painted cut-out.  mirror: its picture in the water
export const cutout = (map, o = {}) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide,
  uniforms: { uMap: { value: map }, uFog: { value: col(o.fog || '#ffdcbc') }, uHaze: { value: o.haze || 0 }, uFlip: { value: o.mirror ? 1 : 0 }, uT: { value: 0 }, uStorm: { value: 0 }, uNight: { value: o.night ? 1 : 0 }, uLamps: { value: o.lamps || null }, uLit: { value: o.lamps ? o.trim ? 2 : 1 : 0 }, uFlood: { value: col(o.flood || '#000000') } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `precision highp float; varying vec2 vUv; uniform sampler2D uMap,uLamps; uniform float uNight,uLit; uniform vec3 uFlood; uniform vec3 uFog; uniform float uHaze,uFlip,uT,uStorm; ${NOISE}
    void main(){ vec2 u=vUv; if(uFlip>.5) u.x+=(noise(vec2(u.x*6.,u.y*60.+uT*.9))-.5)*.03*(1.2-u.y); vec4 c=texture2D(uMap,u); float lamp=uLit>.5?texture2D(uLamps,u).r:0.; if(c.a<.02&&lamp<.03) discard; if(uLit>1.5){ float end=1.-smoothstep(.78,.885,u.x); lamp*=end; c*=end; if(end<.01) discard; }      // the far end of the road melts into the shore
      c.rgb/=max(c.a,.02); c.rgb=mix(c.rgb,mix(c.rgb*vec3(.74,.75,.86),vec3(.55,.55,.67),.28),uStorm); float a=c.a; if(uFlip>.5) a*=.62*(1.-smoothstep(.2,1.,u.y)); 
      if(uNight>.5){      // moonlight on the paint, light from below on what is floodlit, and lamps in the windows
        vec3 day=c.rgb; c.rgb=mix(vec3(dot(day,vec3(.3,.59,.11))),day,.5)*vec3(.22,.31,.54)+vec3(.008,.020,.060); c.rgb=mix(c.rgb,day*day*uFlood*(1.75-.85*u.y),clamp(dot(uFlood,vec3(.5)),0.,.86)); c.rgb=mix(c.rgb,uFog,uHaze);
        float on=smoothstep(.47,.60,lamp), halo=min(lamp,.45); vec3 warm=mix(vec3(1.,.63,.27),vec3(1.,.87,.60),smoothstep(.6,.95,lamp)); c.rgb=mix(c.rgb+vec3(1.,.60,.26)*halo*1.1,warm,on); a=max(a,max(on,halo*1.5)); gl_FragColor=vec4(c.rgb,a); return; }
      gl_FragColor=vec4(mix(c.rgb,uFog,uHaze),a); }`
});

// many clouds in one draw, back to front.  Each comes back on the other side when it has drifted out.  list: [x, y, z, width, height, which of the four]
export function clouds(atlas, list, span) {
  list.sort((a, b) => a[2] - b[2]); const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1);
  g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv);
  g.setAttribute('aO', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(c => c.slice(0, 3))), 3)); g.setAttribute('aS', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(c => c.slice(3, 6))), 3)); g.instanceCount = list.length;
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uMap: { value: atlas }, uWay: { value: 0 }, uSpan: { value: span }, uLit: { value: col('#ffffff') }, uMid: { value: col('#dde7f0') }, uDark: { value: col('#a4b6ca') }, uFog: { value: col('#e4eff7') }, uFar: { value: 420 }, uA: { value: 1 } },
    vertexShader: `attribute vec3 aO,aS; uniform float uWay,uSpan; varying vec2 vUv; varying float vD,vE;
      void main(){ float x=mod(aO.x-uWay+uSpan*.5,uSpan)-uSpan*.5; vE=1.-smoothstep(.42,.5,abs(x)/uSpan); vUv=(uv*.98+.01)*.5+vec2(mod(aS.z,2.),floor(aS.z*.5))*.5; vec4 w=modelViewMatrix*vec4(vec3(x,aO.yz)+vec3(position.xy*aS.xy,0.),1.); vD=-w.z; gl_Position=projectionMatrix*w; }`,
    fragmentShader: `precision highp float; varying vec2 vUv; varying float vD,vE; uniform sampler2D uMap; uniform vec3 uLit,uMid,uDark,uFog; uniform float uFar,uA;
      void main(){ vec4 c=texture2D(uMap,vUv); if(c.a<.02) discard; c.r/=c.a; vec3 k=mix(uDark,uMid,smoothstep(.12,.46,c.r)); k=mix(k,uLit,smoothstep(.44,.82,c.r)); gl_FragColor=vec4(mix(k,uFog,smoothstep(20.,uFar,vD)*.85),c.a*vE*uA*smoothstep(4.,14.,vD)); }`
  });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; return mesh;
}
const board = (w, h, m) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
const tint = (mesh, o) => { for (const k in o) mesh.material.uniforms[k].value = typeof o[k] === 'string' ? col(o[k]) : o[k]; return mesh; };
// a long strip, laid end to end.  turned: every second one is mirrored, for paintings whose ends do not meet
const row = (n, h, z, y, o = {}) => { const w = across(n, h), k = Math.ceil((o.wide || 900) / w / 2) * 2, all = Array.from({ length: k }, (_, i) => { const b = board(w * 1.001, h, cutout(art[n], o)); if (o.turned && i % 2) b.scale.x = -1; b.position.set(0, y + h / 2, z); b.renderOrder = o.order; return b; }); return { all, go(way) { all.forEach((b, i) => { b.position.x = wrap(i * w - way + (o.from || 0), k * w); }); } }; };
const wrap = (x, span) => ((x % span) + span) % span - span / 2;

// what both runways share: a calm painted surface in broad, soft strokes, and markings with clean edges at any distance
const TARMAC = `
      float still(vec2 p,float f){ return noise(p*vec2(.035,.11))*.50+noise(p*vec2(.07,.34)+9.)*.32+mix(.5,noise(p*vec2(.16,.95)+31.),f)*.18-.5; }
      float swift(vec2 p,float f){ return noise(p*vec2(.004,.11))*.50+noise(p*vec2(.008,.34)+9.)*.32+mix(.5,noise(p*vec2(.014,.95)+31.),f)*.18-.5; }
      // two fixed patterns that fade into each other as it gets faster, so the surface never stretches or swims
      float surface(vec2 p,float speed,float D){ float f=1.-smoothstep(45.,150.,D); return mix(still(p,f),swift(p,f),smoothstep(0.,1.,speed)); }
      float line(float v,float w){ float f=max(fwidth(v),.004); return (1.-smoothstep(w-f*.75,w+f*.75,abs(v)))*min(1.,w*2./f); }
      float cap(vec2 p,vec2 a,vec2 b,float r){ vec2 q=p-a,d=b-a; return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r; }`;

// ---------- Delhi ----------
export function delhi(atlas) {
  const all = new THREE.Group(), world = new THREE.Group(), r = random(3); all.add(world);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(2600, 2600).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    uniforms: { uFit: FIT, uRoll: { value: 0 }, uTurn: { value: 0 }, uSpeed: { value: 0 }, uStand: { value: 1 }, uFog: { value: col('#d9e5ec') }, uLit: { value: col('#c3c7ca') }, uDark: { value: col('#74797f') } },
    vertexShader: `varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `precision highp float; varying vec3 vW; uniform vec3 uFog,uLit,uDark; uniform float uRoll,uTurn,uStand,uSpeed,uFit; ${NOISE}
      ${TARMAC}
      void main(){
        float D=length(vW-cameraPosition), c=cos(uTurn), s=sin(uTurn); vec2 g=vec2(c*vW.x-s*vW.z,s*vW.x+c*vW.z), p=g+vec2(uRoll,0.);      // g: seen from the aircraft
        float n=surface(p,uSpeed,D); vec3 k=mix(uLit,uDark,clamp(.34+n*.62,0.,1.));
        float near=1.-smoothstep(40.,190.,D); vec2 m=p/vec2(15.,7.5), f=fwidth(m), e=abs(fract(m)-.5)*vec2(15.,7.5), t=max(f*vec2(15.,7.5),vec2(.004));      // straight joints between the slabs
        vec2 j=(1.-smoothstep(vec2(.045)-t*.75,vec2(.045)+t*.75,vec2(7.5,3.75)-e))*min(vec2(1.),.09/t); k=mix(k,uDark*.86,max(j.x*(1.-uSpeed),j.y)*.42*near);
        k=mix(k,vec3(1.,.74,.27),line(p.y,.17)*(1.-smoothstep(60.,500.,D))); k=mix(k,vec3(.98),(line(p.y-24.,.36)+line(p.y+24.,.36))*.85*(1.-smoothstep(80.,600.,D)));
        vec2 q=g/uFit-vec2(-1.5,2.6); float sh=cap(q,vec2(-18.,0.),vec2(17.,0.),1.7);
        for(int i=0;i<2;i++){ float z=i==0?1.:-1.; sh=min(sh,cap(q,vec2(2.,z),vec2(-4.2,z*17.),1.9-abs(q.y)*.065)); sh=min(sh,cap(q,vec2(5.,z*5.7),vec2(1.,z*5.7),1.2)); sh=min(sh,cap(q,vec2(-16.,0.),vec2(-18.5,z*6.),.9)); }
        k=mix(k,uDark*vec3(.60,.62,.70),(1.-smoothstep(-.28,.28,sh))*.72*uStand);
        k=mix(k,mix(vec3(.40,.50,.33),vec3(.62,.69,.46),clamp(n*1.3+.5,0.,1.)),smoothstep(70.,73.,-vW.z+n*3.)*(1.-smoothstep(112.,120.,-vW.z))*.8);
        gl_FragColor=vec4(mix(k,uFog,smoothstep(60.,700.,D)),1.); }`
  })); ground.position.y = GROUND; ground.frustumCulled = false; world.add(ground);
  const hall = []; for (let i = 0; i < 4; i++) for (const [n, h, x, z] of [['delhi-terminal', 34, -34, -175], ['delhi-tower', 62, 201, -190]]) { const b = board(across(n, h), h, cutout(art[n], { haze: .10, fog: '#d9e8f2' })); b.position.set(0, GROUND + h / 2 - .6, z); b.renderOrder = z < -180 ? .9 : 1; world.add(b); hall.push([b, i * 246 + x]); }
  const high = tint(clouds(atlas, Array.from({ length: 13 }, () => [(r() - .5) * 900, 62 + r() * 92, -430 - r() * 120, 150 + r() * 120, 62 + r() * 40, Math.floor(r() * 4)]), 1000), { uFar: 1400 }); high.renderOrder = 0; all.add(high);
  const low = tint(clouds(atlas, Array.from({ length: 16 }, () => [(r() - .5) * 420, GROUND + .5 + r() * 1.5, -150 + r() * 60, 90 + r() * 60, 8 + r() * 4, Math.floor(r() * 4)]), 460), { uA: .5 }); low.renderOrder = 2; world.add(low);
  return { all, move(m, t) {
    const u = ground.material.uniforms; u.uRoll.value = m.roll; u.uTurn.value = m.yaw; u.uSpeed.value = m.rush; u.uStand.value = 1 - ease(.3, 6, m.alt); world.position.y = -m.alt;
    hall.forEach(([b, x]) => { b.position.x = wrap(x + 460 - m.roll * .5 + m.yaw * 70, 984); }); high.material.uniforms.uWay.value = m.roll * .2 - m.yaw * 90 + t * .8; low.material.uniforms.uWay.value = m.roll * .6 - m.yaw * 60 + t * .5; } };
}

// ---------- above the clouds ----------
export function cruise(atlas) {
  const all = new THREE.Group(), r = random(14), list = [];
  for (let i = 0; i < 150; i++) { const z = -14 - Math.pow(r(), .75) * 520, k = 1 - z / 210; list.push([(r() - .5) * 1500, -17 - k * 2.6 + r() * 5 + (r() > .9 ? 6.5 * k : 0), z, (52 + r() * 50) * k, (23 + r() * 15) * k, Math.floor(r() * 4)]); }
  for (let i = 0; i < 46; i++) list.push([(r() - .5) * 700, -20 - r() * 6, -2 - r() * 70, 48 + r() * 34, 20 + r() * 9, Math.floor(r() * 4)]);
  const sea = tint(clouds(atlas, list, 1500), { uFar: 620 }); all.add(sea);
  const near = clouds(atlas, Array.from({ length: 15 }, () => [(r() - .5) * 260, -15 - r() * 3.5, 4 + r() * 13, 34 + r() * 18, 14 + r() * 5, Math.floor(r() * 4)]), 280); near.renderOrder = 3; all.add(near);
  return { all, move(m, t) { sea.material.uniforms.uWay.value = m.way + t * 7; near.material.uniforms.uWay.value = m.way * 1.7 + t * 15; } };
}

// ---------- Leh ----------
export function leh() {
  const all = new THREE.Group(), rows = [row('leh-far', 170, -760, 6, { wide: 2600, haze: .30, fog: '#ffdcd2', order: 1 }), row('leh-middle', 124, -330, -50, { wide: 1300, haze: .08, fog: '#ffd9cd', order: 2 }), row('leh-near', 80, -112, -66, { wide: 800, order: 3, from: 60 })];
  rows.forEach(k => all.add(...k.all));
  return { all, move(m) { rows.forEach((k, i) => { k.go(m.way * [.9, 1, 1.05][i]); for (const b of k.all) b.material.uniforms.uStorm.value = m.storm; }); } };
}

// ---------- Kochi ----------
export function kochi(atlas) {
  const all = new THREE.Group(), r = random(52), Y = -13, moving = [], mirrors = [];
  const water = new THREE.Mesh(new THREE.PlaneGeometry(2400, 1200).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uWay: { value: 0 }, uFog: { value: col('#ffe2b0') } },
    vertexShader: `varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `precision highp float; varying vec3 vW; uniform float uT,uWay; uniform vec3 uFog; ${NOISE}
      void main(){
        float D=length(vW-cameraPosition); vec2 p=vec2(vW.x+uWay,vW.z); p+=(vec2(noise(p*.16),noise(p*.16+8.))-.5)*vec2(9.,5.); float a=strokes(p*vec2(.16,.052)+vec2(uT*.10,uT*.02)), b=strokes(p*vec2(.10,.034)-vec2(uT*.06,0.)+31.);
        vec3 c=mix(vec3(.09,.32,.36),vec3(.22,.55,.52),smoothstep(.35,.6,a)); c=mix(c,vec3(.56,.76,.60),smoothstep(.56,.72,b));
        float sun=1.-smoothstep(0.,95.,abs(vW.x-52.+(a-.5)*60.)); c=mix(c,vec3(1.,.86,.55),smoothstep(.60,.70,a*.6+b*.4+sun*.13)*(.25+.75*sun)); gl_FragColor=vec4(mix(c,uFog,smoothstep(120.,640.,D)*.8),1.); }`
  })); water.position.set(0, Y, -300); all.add(water);
  // something that stands at the water, with its mirror picture
  const stand = (map, w, h, x, z, foot, haze, span, speed, order) => {
    const make = mirror => { const H = mirror ? h * .8 : h, b = board(Math.abs(w), H, cutout(map, { haze: mirror ? haze + .12 : haze, fog: mirror ? '#3c7f78' : '#ffe0a8', mirror })); if (w < 0) b.scale.x = -1; if (mirror) { b.scale.y = -1; mirrors.push(b.material.uniforms); b.material.depthTest = false; } b.position.set(x, Y + (mirror ? -1 : 1) * H * (.5 - foot), z); b.renderOrder = order + (mirror ? 0 : .5); all.add(b); return b; };
    moving.push({ pair: [make(true), make(false)], x, span, speed });
  };
  const line = (h, z, haze, span, n, speed, order) => { const w = across('kochi-bank', h); for (let i = 0; i < n; i++) stand(art['kochi-bank'], (i % 2 ? -1 : 1) * w * 1.001, h, i * w, z, .03, haze, n * w, speed, order); }, palms = [1, 2, 3].map(i => `kochi-palm-${i}`);
  line(82, -330, .50, 0, 4, .35, 1); line(50, -165, .12, 0, 6, .6, 2);
  for (let i = 0; i < 9; i++) { const n = palms[i % 3], h = (n === palms[2] ? 24 : 34) + r() * 9; stand(art[n], across(n, h), h, i * 60 + r() * 34, -146 + r() * 5, -.05 - r() * .05, .04, 540, .64, 3); }
  stand(art['kochi-houseboat'], across('kochi-houseboat', 10.4), 10.4, 408, -72, .03, 0, 430, .86, 5);
  for (let i = 0; i < 3; i++) { const n = palms[i % 2], h = 56; stand(art[n], across(n, h), h, 40 + i * 170, 1.5, .02, 0, 520, 1.5, 9); }
  const high = tint(clouds(atlas, Array.from({ length: 15 }, () => [(r() - .5) * 1100, 50 + r() * 120, -520, 180 + r() * 130, 80 + r() * 60, Math.floor(r() * 4)]), 1200), { uFar: 2200, uLit: '#fffbe2', uMid: '#ffe0ae', uDark: '#a9c3b4', uFog: '#ffe9bf' }); high.renderOrder = 0; all.add(high);
  return { all, move(m, t) {
    const u = water.material.uniforms; u.uT.value = t; u.uWay.value = m.way; for (const k of moving) { const x = wrap(k.x - m.way * k.speed, k.span); for (const b of k.pair) b.position.x = x; } for (const k of mirrors) k.uT.value = t; high.material.uniforms.uWay.value = m.way * .12 + t * .6; } };
}

// ---------- Mumbai, by night ----------
const NIGHT = '#2b3c85';                      // the air far away
export const COAST = 60;                      // the runway begins here, straight behind the water
export function bombay(atlas) {
  const all = new THREE.Group(), world = new THREE.Group(), r = random(88); all.add(world);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(2600, 2600).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    uniforms: { uFit: FIT, uT: { value: 0 }, uWay: { value: 0 }, uSpeed: { value: 1 }, uAlt: { value: 0 }, uFog: { value: col(NIGHT) } },
    vertexShader: `varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `precision highp float; varying vec3 vW; uniform float uT,uWay,uSpeed,uAlt,uFit; uniform vec3 uFog; ${NOISE}
      ${TARMAC}
      void main(){
        float D=length(vW-cameraPosition); vec2 g=vW.xz, p=vec2(vW.x+uWay,vW.z);
        // the sea by night: the moon on it, and the lights of the city as long broken streaks
        vec2 v=p+(vec2(noise(p*.16),noise(p*.16+8.))-.5)*vec2(9.,5.); float a=strokes(v*vec2(.14,.05)+vec2(uT*.10,uT*.02)), b=strokes(v*vec2(.09,.032)-vec2(uT*.06,0.)+31.), sun=1.-smoothstep(0.,110.,abs(vW.x-60.+(a-.5)*70.));
        vec3 k=mix(vec3(.030,.065,.20),vec3(.060,.125,.31),smoothstep(.35,.6,a)); k=mix(k,vec3(.13,.22,.45),smoothstep(.54,.70,b)*.8); k=mix(k,vec3(.74,.82,1.),smoothstep(.58,.70,a*.6+b*.4+sun*.15)*(.08+.80*sun));
        float q0=(cameraPosition.z+400.)/max(cameraPosition.z-vW.z,1.), sx=cameraPosition.x+(vW.x-cameraPosition.x)*q0+uWay*.16, far=smoothstep(-90.,-380.,vW.z); k+=vec3(1.,.62,.27)*smoothstep(.50,.78,noise(vec2(sx*.17,2.)))*smoothstep(.40,.62,strokes(vec2(vW.x*.10,vW.z*.42)+vec2(uT*.12,uT*.05)))*far*.62;
        // the land: a stone edge, grass, the runway
        float n=surface(p,uSpeed,D), e=min(vW.z+66.,p.x-%s.)+n*4., land=smoothstep(-.6,.6,e);
        vec3 l=mix(vec3(.050,.095,.13),vec3(.095,.155,.20),clamp(.5+n*1.3,0.,1.)); l=mix(l,vec3(.20,.24,.38),1.-smoothstep(3.,5.,e)); l=mix(l,vec3(.06,.08,.15),1.-smoothstep(.6,1.6,e));
        float way=smoothstep(26.6,26.2,abs(vW.z))*step(%s.,p.x); vec3 t=mix(vec3(.215,.245,.36),vec3(.095,.115,.20),clamp(.40+n*.66,0.,1.)); float near=1.-smoothstep(60.,520.,D);
        float x=p.x-%s., dash=mix(smoothstep(.0,.03,fract(p.x/34.))*(1.-smoothstep(.55,.58,fract(p.x/34.))),.5,uSpeed*.6);
        t=mix(t,vec3(.72,.78,.92),line(vW.z,.30)*dash*near); t=mix(t,vec3(.66,.72,.88),(line(vW.z-22.,.40)+line(vW.z+22.,.40))*.9*near);
        t=mix(t,vec3(.72,.78,.92),step(8.,x)*step(x,40.)*smoothstep(.30,.36,abs(fract(vW.z/4.4)-.5))*step(3.,abs(vW.z))*step(abs(vW.z),20.)*.9);      // the piano keys at its start
        t=mix(t,vec3(.045,.055,.10),(2.-smoothstep(.2,2.,abs(vW.z-3.8))-smoothstep(.2,2.,abs(vW.z+3.8)))*smoothstep(200.,320.,x)*(1.-smoothstep(560.,700.,x))*(.35+n*.4));       // rubber of all the landings before
        l=mix(l,t,way); vec2 q=vec2((fract(p.x/26.)-.5)*26.*mix(1.,.25,uSpeed),abs(vW.z)-24.6); float lamp=length(q), on=step(%s.,p.x); l+=t*vec3(2.6,2.2,1.5)*way*exp(-pow(length((g/uFit-vec2(33.,0.))/vec2(17.,5.2)),2.))*(1.-smoothstep(4.,30.,uAlt));      // the landing lights on the ground in front of the nose
        l+=vec3(1.,.72,.38)*exp(-lamp*.42)*.34*on; l=mix(l,vec3(1.,.93,.74),(1.-smoothstep(.45,.85,lamp))*on);
        q=vec2((fract(p.x/13.)-.5)*13.*mix(1.,.25,uSpeed),vW.z); float mid=length(q); l+=vec3(.75,.85,1.)*exp(-mid*1.1)*.30*on; l=mix(l,vec3(.95,.98,1.),(1.-smoothstep(.22,.46,mid))*on);
        q=vec2(x-3.,(fract(vW.z/3.2)-.5)*3.2); float gate=length(q), wide=step(abs(vW.z),24.); l+=vec3(.10,1.,.55)*exp(-gate*.8)*.45*wide; l=mix(l,vec3(.62,1.,.80),(1.-smoothstep(.3,.6,gate))*wide);      // green: here the runway begins
        k=mix(k,l,land);
        // the shadow comes up to meet the wheels
        q=g/uFit-vec2(-1.5,2.6)-uAlt*vec2(-.35,.5); float sh=cap(q,vec2(-18.,0.),vec2(17.,0.),1.7);
        for(int i=0;i<2;i++){ float z=i==0?1.:-1.; sh=min(sh,cap(q,vec2(2.,z),vec2(-4.2,z*17.),1.9-abs(q.y)*.065)); sh=min(sh,cap(q,vec2(5.,z*5.7),vec2(1.,z*5.7),1.2)); sh=min(sh,cap(q,vec2(-16.,0.),vec2(-18.5,z*6.),.9)); }
        k=mix(k,vec3(.030,.040,.085),(1.-smoothstep(-.28-uAlt*.12,.28+uAlt*.25,sh))*.70*(1.-smoothstep(3.,26.,uAlt)));
        gl_FragColor=vec4(mix(k,uFog,smoothstep(140.,900.,D)*.8),1.); }`.replaceAll('%s', COAST)
  })); ground.position.y = GROUND; ground.frustumCulled = false; world.add(ground);
  const shore = row('mumbai-skyline', 104, -400, GROUND - 1, { wide: 1300, haze: .16, fog: NIGHT, order: 1, turned: true, night: 1, lamps: art['lights-skyline'] }); world.add(...shore.all);
  // one Sea Link: the bridge, and at both its ends the plain road on piers that bends back to the shore
  const link = new THREE.Group(), BW = across('mumbai-sea-link', 88), VH = 88 * 172 / 551, VW = across('mumbai-viaduct', VH), OUT = 78, BACK = Math.sqrt(VW * VW - OUT * OUT), base = GROUND - 1.5; world.add(link);
  const span = board(BW, 88, cutout(art['mumbai-sea-link'], { haze: .04, fog: NIGHT, night: 1, lamps: art['lights-link'], flood: '#b9c4dc' })); span.position.set(0, base + 44, -255); span.renderOrder = 2; link.add(span);
  for (const way of [1, -1]) { const road = board(VW, VH, cutout(art['mumbai-viaduct'], { haze: .10, fog: NIGHT, night: 1, lamps: art['lights-viaduct'], trim: 1, flood: '#6a7695' })); road.scale.x = way; road.rotation.y = way * Math.atan2(BACK, OUT); road.position.set(way * (BW + OUT) / 2, base + VH / 2, -255 - BACK / 2); road.renderOrder = 1.5; link.add(road); }
  const gate = board(across('mumbai-gateway', 36), 36, cutout(art['mumbai-gateway'], { night: 1, flood: '#ffc46a' })); gate.position.set(0, GROUND + 17.4, -150); gate.renderOrder = 3; world.add(gate);
  const high = tint(clouds(atlas, Array.from({ length: 13 }, () => [(r() - .5) * 1000, 70 + r() * 110, -520 - r() * 40, 170 + r() * 130, 60 + r() * 44, Math.floor(r() * 4)]), 1150), { uFar: 1500, uLit: '#8493cf', uMid: '#3f4f97', uDark: '#1a2660', uFog: '#2a3a80' }); high.renderOrder = 0; all.add(high);
  // smoke of the tyres: it stays where the wheels first touched
  const smoke = tint(clouds(atlas, Array.from({ length: 16 }, (_, i) => [-3 - r() * 15, GROUND + .5 + r() * 1.3, (i % 2 ? 1 : -1) * 3.8 + r(), 5 + r() * 5, 2.4 + r() * 2, Math.floor(r() * 4)]), 900), { uLit: '#c2cbe8', uMid: '#8590bd', uDark: '#465183', uA: 0 }); smoke.renderOrder = 6; world.add(smoke);
  return { all, move(m, t) {
    const u = ground.material.uniforms; u.uT.value = t; u.uWay.value = m.way; u.uSpeed.value = m.rush; u.uAlt.value = m.alt; world.position.y = -m.alt; shore.go(m.way * .16); const near = m.tall * 40 * ease(330, 680, m.way); link.position.x = 26 - m.way * .30 - near; gate.position.x = wrap(912 - m.way * .30, 1320) - near;      // near: a narrow screen still gets to see the whole Gateway
    high.material.uniforms.uWay.value = m.way * .05 + t * .7; const f = smoke.material.uniforms, a = m.since < 0 ? 0 : ease(0, 7, m.since) * (1 - ease(25, 110, m.since)); smoke.visible = a > 0; f.uA.value = a * .9; f.uWay.value = m.since * .55; } };
}
