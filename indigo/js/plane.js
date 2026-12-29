// The aircraft: paintings of the same jet from three sides. Each place of the story keeps one of them from start to end, so a picture never changes in sight; the clouds between two places hide the change.
import * as THREE from '../vendor/three.module.min.js';
import { NOISE } from './paint.js';

export const FIT = { value: 1 };               // its size: smaller on narrow screens, so all of it can be seen
export const GROUND = -3.78;                 // the wheels stand here
const W = 1376, H = 768, METRE = .0297, WHEELS = GROUND / METRE;
// where each painting has the middle of the aircraft, in its own pixels
const VIEW = { side: [720, 556 + WHEELS], wheels: [720, 556 + WHEELS], front: [745, 418], back: [690, 418] }, SIZE = { back: .9 }, FILE = { side: 'side-flying', front: 'front-flying', back: 'back-flying', wheels: 'wheels' };
function sheetOf(n) {
  const k = METRE * (SIZE[n] || 1), [x, y] = VIEW[n], g = new THREE.PlaneGeometry(W * k, H * k); g.translate((W / 2 - x) * k, (y - H / 2) * k, 0); return g;
}
const paint = (shared, a, cabin) => new THREE.ShaderMaterial({
  side: THREE.DoubleSide, alphaToCoverage: true, uniforms: { ...shared, uA: { value: a }, uEdge: { value: 0 }, uCabin: { value: cabin } },
  vertexShader: `varying vec2 vA; varying vec3 vP; void main(){ vA=uv; vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(vP,1.); }`,
  fragmentShader: `precision highp float; varying vec2 vA; varying vec3 vP; uniform sampler2D uA; uniform float uHaze,uEdge,uNight,uCabin; uniform vec3 uLight,uShade,uFog; ${NOISE}
    vec4 at(sampler2D s,vec2 u){ return texture2D(s,u)*step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.); }
    void main(){ vec4 c=at(uA,vA); float w=fwidth(c.a);
      if(uEdge>0.){ float e=0.; for(int i=0;i<8;i++){ float k=float(i)*.7854; e=max(e,at(uA,vA+vec2(cos(k),sin(k)*1.79)*.0034).a); }      // cream around the fin, so it stands off the headline
        e*=uEdge*smoothstep(.07,.09,vA.x)*(1.-smoothstep(.25,.28,vA.x))*smoothstep(.56,.60,vA.y)*(1.-c.a); c+=vec4(1.)*e; }
      float a=clamp((c.a-.5)/max(w,.02)+.5,0.,1.); if(a<.01) discard; vec3 o=c.rgb/max(c.a,.01);
      float h=smoothstep(-3.5,3.,vP.y), b=strokes(vP.xy*vec2(.42,1.5))-.5; vec3 l=mix(uShade,uLight,.62+.38*h+b*.22); l=mix(l,vec3(dot(l,vec3(.3,.59,.11))),.85);      // the light keeps its strength but hardly any colour, so white stays white
      vec3 day=o; o*=mix(vec3(1.),l,.62);
      if(uNight>.5){      // moonlight, the lamps that shine on the tail, and people awake behind the windows
        float v=dot(day,vec3(.3,.59,.11)); o*=vec3(.60,.67,.84)*(.80+.34*h); o+=day*vec3(.62,.66,.80)*smoothstep(.27,.10,vA.x)*smoothstep(.55,.66,vA.y)*.62;
        float seat=uCabin*step(.281,vA.x)*step(vA.x,.608)*(1.-smoothstep(.0125,.0150,abs(vA.y-.5135)))*(1.-smoothstep(.34,.50,v)); o=mix(o,vec3(1.,.84,.52),seat);
        float front=uCabin*step(.862,vA.x)*step(vA.x,.932)*(1.-smoothstep(.016,.020,abs(vA.y-.518)))*(1.-smoothstep(.30,.42,v)); o=mix(o,vec3(.62,.62,.52),front*.55); }
      gl_FragColor=vec4(mix(o,uFog,uHaze),a); }` });

const art = {};
export const aircraftPaintings = () => { const l = new THREE.TextureLoader(); return Promise.all(Object.entries(FILE).map(async ([n, f]) => { const from = `art/aircraft/${f}.webp`, t = art[n] = await l.loadAsync(from).catch(() => l.loadAsync(from + '?again')); t.colorSpace = THREE.NoColorSpace; t.premultiplyAlpha = true; t.anisotropy = 4; t.needsUpdate = true; })); };
export function aircraft(shared) {
  const all = new THREE.Group(), seen = {}; for (const n in FILE) { const m = seen[n] = new THREE.Mesh(sheetOf(n), paint(shared, art[n], n === 'side' ? 1 : 0)); m.visible = false; m.frustumCulled = false; all.add(m); }
  seen.wheels.position.z = -.06;             // behind the body, so they fold up into it
  // way: 'side', 'front' or 'back'.  up: how far the wheels are folded in, from 0 to 1
  const show = (way, up = 1) => { for (const n in seen) seen[n].visible = n === way; seen.wheels.visible = way === 'side' && up < 1; seen.wheels.position.y = up * 2.9; };
  // its lights: beam and landing lights when the wheels are down, green on this wing tip, white at the tail, red blinking on the back
  const beam = (w, h, color, cone) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uK: { value: 0 }, uC: { value: new THREE.Color(color) } }, vertexShader: `varying vec2 v; void main(){ v=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: cone ? `precision highp float; varying vec2 v; uniform float uK; uniform vec3 uC; void main(){ float w=.03+v.x*.44, y=abs(v.y-.5)/w; gl_FragColor=vec4(uC*uK*(1.-smoothstep(.2,1.,y))*pow(1.-v.x,1.6)*smoothstep(0.,.02,v.x)*.42,1.); }` : `precision highp float; varying vec2 v; uniform float uK; uniform vec3 uC; void main(){ float d=length(v-.5)*2.; gl_FragColor=vec4((uC*pow(max(0.,1.-d),2.6)*.85+vec3(1.)*(1.-smoothstep(.07,.13,d)))*uK,1.); }` })); m.renderOrder = 7; m.frustumCulled = false; m.visible = false; all.add(m); return m; };
  const at = (m, x, y) => { m.position.set((x - 720) * METRE, (VIEW.side[1] - y) * METRE, .2); return m; };
  const nose = at(beam(5, 5, '#dfe8ff'), 1122, 492), wing = at(beam(3.6, 3.6, '#ffeccb'), 680, 462), tip = at(beam(2.4, 2.4, '#2bff9a'), 243, 284), tail = at(beam(2, 2, '#ffffff'), 40, 344), red = at(beam(4.2, 4.2, '#ff3b30'), 606, 312), ray = beam(34, 11, '#cfdcff', true); ray.geometry.translate(17, 0, 0); at(ray, 1122, 492); ray.rotation.z = -.085;
  const set = (m, k) => { m.visible = k > .003; m.material.uniforms.uK.value = k; };
  const lamps = (night, down, t) => { const blink = Math.pow(Math.max(0, Math.sin(t * 4.2)), 14); set(nose, night * down); set(ray, night * down); set(wing, night * (.35 + .65 * down)); set(tip, night * .9); set(tail, night * .8); set(red, night * (t ? blink : .5)); };
  all.userData = { show, lamps, edge: seen.side.material.uniforms.uEdge, back: seen.back }; return all;
}
