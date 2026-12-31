/**
 * The room: dots, turntable, solid letters and the wave of dots that turns night into day.
 */
import * as THREE from 'three';
import { createBodies } from './bodies';
import { createFigures } from './figures';
import { makeLetter } from './letters';

const INK = '#0B0B0C';
const PAPER = '#F3F3EF';
const FAMILY = 'Archivo, Impact, sans-serif';
const TRAVEL_MS = 1750;
const clamp = THREE.MathUtils.clamp;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const vec = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return `vec3(${[n >> 16, (n >> 8) & 255, n & 255].map((c) => (c / 255).toFixed(4)).join(', ')})`;
};

/* Every material asks the same question: is this pixel in the light room or the dark one? */
const SHARED = `
  uniform vec2 uRes;
  uniform float uWave, uWas, uIs, uCell, uDir;
  const vec3 INK = ${vec(INK)};
  const vec3 PAPER = ${vec(PAPER)};
  float paperAt(vec2 px) {
    vec2 cell = (floor(px / uCell) + 0.5) * uCell;
    float x = cell.x / uRes.x;
    float away = uDir > 0.0 ? 1.0 - x : x;
    float r = clamp((uWave * 1.75 - away) / 0.75, 0.0, 1.0) * 0.76;
    float inside = 1.0 - smoothstep(r - 0.05, r, length(px - cell) / uCell);
    return mix(uWas, uIs, r <= 0.0 ? 0.0 : (r >= 0.759 ? 1.0 : inside));
  }`;

export async function createScene(canvas, stations, { still, first = 0, onLand, onLost, onOpen, onPick, onFall }) {
  const touch = window.matchMedia('(pointer: coarse)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, stencil: true, powerPreference: 'high-performance' });
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr);
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // the shaders already write screen colours

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  camera.position.set(0, 0, 8);
  const shared = {
    uRes: { value: new THREE.Vector2(1, 1) },
    uWave: { value: 1 },
    uWas: { value: 0 },
    uIs: { value: stations[first].light ? 1 : 0 },
    uCell: { value: 22 * dpr },
    uDir: { value: 1 }
  };
  const material = (uniforms, vertexShader, fragmentShader, extra) =>
    new THREE.ShaderMaterial({ uniforms: { ...shared, ...uniforms }, vertexShader, fragmentShader: SHARED + fragmentShader, ...extra });
  const PLAIN = 'void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';

  /* ── Backdrop and room ── */
  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    material(
      { uGlow: { value: 0 } },
      'void main() { gl_Position = vec4(position.xy, 0.9999, 1.0); }',
      `uniform float uGlow;
       void main() {
         float p = paperAt(gl_FragCoord.xy);
         vec2 off = (gl_FragCoord.xy - uRes * vec2(0.5, 0.62)) / uRes.y;
         gl_FragColor = vec4(mix(mix(INK, PAPER, p), mix(PAPER, INK, p), uGlow * 0.3 * exp(-dot(off, off) * 1.6)), 1.0);
       }`,
      { depthWrite: false }
    )
  );
  backdrop.frustumCulled = false;
  backdrop.renderOrder = -2;
  scene.add(backdrop);

  const room = new THREE.LineSegments(
    new THREE.BufferGeometry(),
    material(
      { uShow: { value: 0 }, uSides: { value: 0 } },
      'varying float vZ; void main() { vZ = position.z; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      `uniform float uShow, uSides; varying float vZ;
       void main() {
         float p = paperAt(gl_FragCoord.xy);
         float near = 1.0 - smoothstep(0.3, 0.95, vZ);
         vec2 at = gl_FragCoord.xy / uRes;
         float quiet = mix(0.4, 1.0, uSides > 0.5 ? 1.0 - smoothstep(0.2, 0.3, abs(at.x - 0.5)) : smoothstep(0.26, 0.46, at.y)); // softer behind the text
         gl_FragColor = vec4(mix(PAPER, INK, p), near * quiet * smoothstep(vZ, vZ + 0.25, uShow * 1.25) * mix(0.26, 0.2, p));
       }`,
      { transparent: true, depthWrite: false }
    )
  );
  room.renderOrder = -1;
  scene.add(room);
  const buildRoom = (w, h) => {
    const far = camera.position.z / 8; // the room looks the same through every lens
    const depth = 13 * far;
    const cols = Math.max(4, Math.round((6 * w) / h / 1.6));
    const [rows, deep] = [5, 9];
    const pts = [];
    const line = (...p) => pts.push(...p);
    const [x, y] = [w / 2, h / 2];
    for (let i = 0; i <= cols; i += 1) {
      const at = -x + (w * i) / cols;
      line(at, -y, 0, at, y, 0, at, -y, 0, at, -y, 1, at, y, 0, at, y, 1);
    }
    for (let i = 0; i <= rows; i += 1) {
      const at = -y + (h * i) / rows;
      line(-x, at, 0, x, at, 0, -x, at, 0, -x, at, 1, x, at, 0, x, at, 1);
    }
    for (let i = 1; i <= deep; i += 1) {
      const at = i / deep;
      line(-x, -y, at, x, -y, at, -x, y, at, x, y, at, -x, -y, at, -x, y, at, x, -y, at, x, y, at);
    }
    room.geometry.dispose();
    room.geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    room.scale.z = depth;
    room.position.z = -8 * far;
  };

  /* ── Turntable with one word per station ── */
  const stage = new THREE.Group();
  const table = new THREE.Group();
  const figure = new THREE.Group();
  stage.add(table, figure);
  scene.add(stage);
  const solid = (uniforms) =>
    material(
      uniforms,
      'varying vec3 vN; varying vec3 vL; varying vec3 vP; void main() { vN = normalize(normalMatrix * normal); vL = normal; vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      `uniform float uFace; varying vec3 vN, vL, vP;
       void main() {
         float p = paperAt(gl_FragCoord.xy);
         vec3 bg = mix(INK, PAPER, p), fg = mix(PAPER, INK, p);
         vec3 n = normalize(vN);
         vec3 c;
         if (uFace > 0.5) {
           // Letters: a plain face, tops and right sides that catch the light, a little darker towards the back and the tray
           float top = max(0.0, n.y), left = max(0.0, -n.x), right = max(0.0, n.x), under = max(0.0, -n.y);
           float grey = 0.2 + top * 0.44 + right * 0.3 + left * 0.07 - under * 0.1;
           grey *= mix(0.74, 1.0, smoothstep(-0.25, 0.25, vP.z)) * mix(0.72, 1.0, smoothstep(0.0, 0.35, vP.y));
           c = abs(vL.z) > 0.9 ? fg : mix(bg, fg, grey);
         } else {
           float across = clamp(gl_FragCoord.x / uRes.x, 0.0, 1.0);
           float side = mix(0.17, 0.27, smoothstep(0.1, 0.75, across)) * mix(0.82, 1.0, smoothstep(-0.1, 0.1, vP.y));
           c = abs(vL.y) > 0.9 ? mix(bg, fg, 0.065) : mix(bg, fg, side);
         }
         gl_FragColor = vec4(c, 1.0);
       }`
    );
  const R = 2.05;
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.2, 96), solid({ uFace: { value: 0 } }));
  disc.position.y = -0.1;
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(R * 0.996, R, 160).rotateX(-Math.PI / 2),
    material({}, PLAIN, 'void main() { float p = paperAt(gl_FragCoord.xy); gl_FragColor = vec4(mix(PAPER, INK, p), 0.55); }', { transparent: true })
  );
  ring.position.y = 0.004;
  // Dotted circles on the tray, like the marks on a turntable
  const marks = new THREE.Points(
    new THREE.BufferGeometry().setAttribute(
      'position',
      new THREE.Float32BufferAttribute([0.56, 0.78].flatMap((k) => Array.from({ length: 150 }, (_, i) => [Math.cos((i / 75) * Math.PI) * R * k, 0.006, Math.sin((i / 75) * Math.PI) * R * k]).flat()), 3)
    ),
    material({ uDot: { value: 1 } }, 'uniform float uDot; void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = uDot; }', 'void main() { float p = paperAt(gl_FragCoord.xy); gl_FragColor = vec4(mix(PAPER, INK, p), 0.4); }', { transparent: true, depthWrite: false })
  );
  table.add(disc, ring, marks);

  // The style sheet has to arrive before the font can be asked for. Without it the letters would be cut from a fallback font
  const fontReady = async () => {
    const until = performance.now() + 4000;
    while (performance.now() < until && ![...document.fonts].some((f) => f.family.includes('Archivo') && String(f.weight).includes('8'))) await new Promise((done) => setTimeout(done, 40));
    await Promise.race([document.fonts.load('800 150px Archivo', stations.map((s) => s.title).join('')), new Promise((done) => setTimeout(done, 3000))]);
  };
  await fontReady().catch(() => {});
  const letterMaterial = solid({ uFace: { value: 1 } });
  const edgeMaterial = material({}, PLAIN, 'void main() { float p = paperAt(gl_FragCoord.xy); gl_FragColor = vec4(mix(mix(INK, PAPER, p), mix(PAPER, INK, p), 0.62), 1.0); }');
  // Every letter throws its own flattened shape onto the tray. The stencil keeps overlapping shadows from adding up.
  const shadowMaterial = material(
    { uTable: { value: new THREE.Matrix4() }, uFromWorld: { value: new THREE.Matrix4() } },
    `uniform mat4 uTable, uFromWorld; varying vec3 vS;
     void main() {
       vec4 at = uFromWorld * modelMatrix * vec4(position, 1.0);
       float up = max(at.y, 0.0);
       vS = vec3(at.x + up * 0.5, up, at.z - up * 0.62);
       gl_Position = projectionMatrix * viewMatrix * uTable * vec4(vS.x, 0.003, vS.z, 1.0);
     }`,
    `varying vec3 vS;
     void main() {
       if (length(vS.xz) > ${(2.05).toFixed(2)}) discard;
       float p = paperAt(gl_FragCoord.xy);
       gl_FragColor = vec4(vec3(0.0), mix(0.62, 0.2, p) * (1.0 - smoothstep(0.0, 1.1, vS.y) * 0.75));
     }`,
    { transparent: true, depthWrite: false, side: THREE.DoubleSide, stencilWrite: true, stencilFunc: THREE.EqualStencilFunc, stencilRef: 0, stencilZPass: THREE.IncrementStencilOp }
  );
  const letters = [];
  const words = stations.map((s) => {
    const word = new THREE.Group();
    word.userData.chars = [...s.title].map((c) => {
      if (c === ' ') return { width: 0.32 };
      const { geometry, edges, width } = makeLetter(c, FAMILY);
      geometry.computeBoundingBox();
      const mesh = new THREE.Mesh(geometry, letterMaterial);
      const shadow = new THREE.Mesh(geometry, shadowMaterial);
      shadow.frustumCulled = false;
      mesh.add(new THREE.LineSegments(edges, edgeMaterial), shadow);
      word.add(mesh);
      letters.push(mesh);
      return { mesh, width, box: geometry.boundingBox };
    });
    table.add(word);
    return word;
  });

  /* Where every letter stands: smaller next to the big figure of the wide layout */
  const RIM = R * 0.93;
  const setWords = (tallest, longest) => {
    const gap = 0.07;
    words.forEach((word) => {
      const { chars } = word.userData;
      const total = chars.reduce((a, c) => a + c.width + gap, -gap);
      const size = Math.min(tallest, longest / total);
      let x = -total / 2;
      chars.forEach(({ mesh, width, box }) => {
        if (mesh) {
          const mid = new THREE.Vector2((box.min.x + box.max.x) / 2, (box.min.y + box.max.y) / 2).multiplyScalar(size);
          const half = new THREE.Vector2((box.max.x - box.min.x) / 2, (box.max.y - box.min.y) / 2).multiplyScalar(size);
          mesh.scale.setScalar(size);
          mesh.userData = { home: (x + width / 2) * size + mid.x, mid, half };
        }
        x += width + gap;
      });
    });
  };
  const bodies = createBodies({ radius: RIM, tray: R, onLand, onLost, onFall });

  /* ── Dots ── */
  const COUNT = touch ? 90000 : 160000;
  const store = createFigures(COUNT);
  const opening = await store.get(stations[first].figure, !stations[first].light);
  // The next stop first, then the rest, while the visitor looks around
  // The rest one by one, so a jump to a far stop waits for one figure at most
  const prepared = new Set();
  const prepare = async (inWork) => {
    if (prepared.has(inWork)) return;
    prepared.add(inWork);
    const here = stations.filter((s) => Boolean(s.inWork) === inWork);
    const door = stations.find((s) => (inWork ? s.opensWork : s.inWork)); // the first stop on the other side
    for (const s of [here[0], here[1], door, ...here.slice(2)]) if (s) await store.get(s.figure, !s.light, true);
  };
  prepare(Boolean(stations[first].inWork));
  // The opening shape: one line that weaves through itself, inside a thin shell of dust
  const HEART = 1.62;
  const knot = new Float32Array(COUNT * 3);
  const seeds = new Float32Array(COUNT * 4);
  const loop = (u) => {
    const r = 0.62 + 0.3 * Math.cos(5 * u);
    return [r * Math.cos(3 * u), r * Math.sin(3 * u), 0.34 * Math.sin(5 * u)];
  };
  for (let i = 0; i < COUNT; i += 1) {
    seeds.set([Math.random(), Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1], i * 4);
    const up = Math.random() * 2 - 1;
    const a = Math.random() * Math.PI * 2;
    const flat = Math.sqrt(1 - up * up);
    const shell = Math.random() < 0.12;
    const r = shell ? 1.28 + Math.random() * 0.2 : 0.042 * Math.random() ** 0.6;
    const [x, y, z] = shell ? [0, 0, 0] : loop(Math.random() * Math.PI * 2);
    knot.set([x + Math.cos(a) * flat * r, HEART + y + up * r, z + Math.sin(a) * flat * r], i * 3);
  }
  const start = { ...opening, pos: knot, act: new Float32Array(COUNT * 3), hot: new Float32Array(COUNT) };
  let shown = opening;
  const geometry = new THREE.BufferGeometry();
  const attr = (name, array, size) => geometry.setAttribute(name, new THREE.BufferAttribute(array.slice(), size));
  const load = (a, b) => {
    const put = (name, array, size) => {
      if (!geometry.attributes[name]) attr(name, array, size);
      else {
        geometry.attributes[name].array.set(array);
        geometry.attributes[name].needsUpdate = true;
      }
    };
    put('position', a.pos, 3);
    put('aTo', b.pos, 3);
    put('aToneA', a.tone, 1);
    put('aToneB', b.tone, 1);
    put('aHotA', a.hot, 1);
    put('aHotB', b.hot, 1);
    put('aActA', a.act, 3);
    put('aActB', b.act, 3);
  };
  attr('aSeed', seeds, 4);
  load(start, opening);
  const dots = material(
    {
      uMix: { value: 0 },
      uTime: { value: 0 },
      uSize: { value: 1 },
      uBurst: { value: 0.4 },
      uGaze: { value: new THREE.Vector3(0, 0, 0) }, // the point the eyes look at, and how much
      uBlink: { value: 0 },
      uTouch: { value: new THREE.Vector3(9, 9, 9) },
      uPush: { value: 0 },
      uKnot: { value: new THREE.Vector3(0, 0, 0) }, // size, turn, how much of it shows
      uScan: { value: -9 }
    },
    `attribute vec3 aTo, aActA, aActB; attribute vec4 aSeed;
     attribute float aToneA, aToneB, aHotA, aHotB;
     uniform float uMix, uTime, uSize, uBurst, uBlink, uPush;
     uniform vec3 uGaze, uTouch, uKnot; uniform float uScan;
     varying float vTone, vHot;
     // Small lives of the figures: kind, phase, pivot
     float lid = 1.0;
     vec3 alive(vec3 p, vec3 act) {
       float t = uTime, k = act.x;
       if (k < 0.5) return p;
       if (k < 1.5) { // nod
         float beat = pow(max(0.0, sin(t * 1.7 + act.y)), 6.0);
         p.y += 0.035 * sin(t * 1.3 + act.y) - 0.05 * beat; p.x += 0.05 * beat;
       } else if (k < 2.5) { // voice
         float loud = 0.35 + 0.65 * abs(sin(t * 3.1 + act.y) * sin(t * 1.3 + act.y * 2.3));
         p.y = act.z + (p.y - act.z) * loud;
       } else if (k < 3.5) { // steam
         float up = p.y - act.z; p.x += sin(up * 9.0 - t * 2.6 + act.y) * 0.055 * up * 1.6;
       } else if (k < 4.5) { // wind
         float up = max(0.0, p.y - act.z); p.x += sin(t * 1.25 + act.y + up * 0.8) * 0.085 * up; p.y += cos(t * 1.7 + act.y) * 0.035 * up;
       } else if (k < 5.5) { // tail
         float out_ = clamp((act.z - p.x) * 2.0, 0.0, 1.0); p.y += sin(t * 2.4) * 0.13 * out_; p.z += cos(t * 2.4) * 0.1 * out_;
       } else if (k < 6.5) { // eyes
         // each eye aims for itself, the lids cover what leaves the opening
         vec2 to = uGaze.xy - act.yz;
         p.xy += to / (length(to) + 0.3) * vec2(0.04, 0.02) * uGaze.z;
         vec2 in_ = (p.xy - act.yz) / vec2(0.072, 0.038 * (1.0 - uBlink));
         lid = 1.0 - smoothstep(0.9, 1.0, dot(in_, in_));
       } else if (k < 7.5) { // print colours run through the scanner
         float run = fract(t * 0.13 + act.y); p.x += (run - 0.5) * 2.9; p.y += abs(sin(run * 12.566)) * 0.16;
       } else { // paper comes out line by line
         float feed = smoothstep(0.0, 0.75, fract(t * 0.13)); p.y = mix(act.z, p.y, clamp(feed * 1.12, 0.0, 1.0));
       }
       return p;
     }
     void main() {
       float t = clamp(uMix * 1.45 - aSeed.x * 0.45, 0.0, 1.0);
       float k = t * t * (3.0 - 2.0 * t);
       float air = sin(3.14159 * t);
       vec3 a = alive(position, aActA);
       if (uKnot.z > 0.0) { // the opening: turn, shrink into one point, burst
         a.y -= 1.62;
         a.xz = mat2(cos(uKnot.y), -sin(uKnot.y), sin(uKnot.y), cos(uKnot.y)) * a.xz;
         a.xy = mat2(cos(uKnot.y * 0.6), -sin(uKnot.y * 0.6), sin(uKnot.y * 0.6), cos(uKnot.y * 0.6)) * a.xy;
         a = a * uKnot.x; a.y += 1.62;
       }
       vec3 p = mix(a, alive(aTo, aActB), k);
       vec3 out_ = normalize(vec3(p.x, p.y - 1.2, p.z) + aSeed.yzw * 0.9);
       p += out_ * air * uBurst * (0.25 + aSeed.x * aSeed.x * 1.9);
       float turn = air * uBurst * 1.1 * (0.4 + aSeed.y * 0.6);
       p.xz = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * p.xz;
       p += aSeed.yzw * 0.003 * sin(uTime * 1.6 + aSeed.x * 40.0);
       // the visitor's pointer blows the dots aside
       vec2 off = p.xy - uTouch.xy;
       float near = exp(-dot(off, off) / 0.05) * uPush * (aActB.x > 5.5 && aActB.x < 6.5 ? 0.0 : 1.0); // the eyes keep watching
       p.xy += normalize(off + 0.0001) * near * (0.02 + aSeed.x * aSeed.x * 0.24);
       p.z += near * 0.4 * aSeed.x * abs(aSeed.w);
       // the ring that travels up brightens and lifts what it passes
       float ring = exp(-pow((p.y - uScan) * 16.0, 2.0));
       p += aSeed.yzw * ring * 0.022;
       vec4 mv = modelViewMatrix * vec4(p, 1.0);
       gl_Position = projectionMatrix * mv;
       vTone = mix(aToneA, aToneB, k);
       vHot = k < 0.5 ? aHotA : aHotB;
       gl_PointSize = uSize * (0.9 + aSeed.x * 0.3) * (1.0 + ring * 0.7) / -mv.z;
       gl_PointSize *= mix(1.0, lid, 1.0 - air);
       if (gl_PointSize < 0.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
       if (uKnot.z > 0.0 && aSeed.x > uKnot.z) gl_PointSize = 0.0;
     }`,
    `varying float vTone, vHot;
     void main() {
       if (length(gl_PointCoord - 0.5) > 0.5) discard;
       float p = paperAt(gl_FragCoord.xy);
       vec3 bg = mix(INK, PAPER, p), fg = mix(PAPER, INK, p);
       vec3 c = mix(bg, fg, clamp(vTone, 0.0, 1.0));
       if (vHot > 5.5) c = mix(vec3(1.0, 0.29, 0.27), vec3(0.86, 0.13, 0.13), p);
       else if (vHot > 4.5) c = fg;
       else if (vHot > 3.5) c = vec3(0.98, 0.82, 0.05);
       else if (vHot > 2.5) c = vec3(0.93, 0.1, 0.52);
       else if (vHot > 1.5) c = vec3(0.05, 0.68, 0.93);
       else if (vHot > 0.5) c = mix(vec3(0.24, 0.94, 0.45), vec3(0.02, 0.6, 0.26), p);
       gl_FragColor = vec4(c, 1.0);
     }`
  );
  const points = new THREE.Points(geometry, dots);
  points.frustumCulled = false;
  figure.add(points);

  /* ── The dotted ring that scans the figure ── */
  const halo = new THREE.Points(
    new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 190 }, (_, i) => [Math.cos((i / 95) * Math.PI), 0, Math.sin((i / 95) * Math.PI)]).flat(), 3)),
    material(
      { uDot: { value: 2 }, uShow: { value: 0 } },
      'uniform float uDot; varying float vZ; void main() { vZ = position.z; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = uDot * (1.0 + 0.3 * position.z); }',
      'uniform float uShow; varying float vZ; void main() { if (length(gl_PointCoord - 0.5) > 0.5) discard; float p = paperAt(gl_FragCoord.xy); gl_FragColor = vec4(mix(PAPER, INK, p), uShow * mix(0.25, 0.95, vZ * 0.5 + 0.5)); }',
      { transparent: true, depthWrite: false }
    )
  );
  halo.visible = false;
  figure.add(halo);
  /* ── The hand that shows how to lift a letter ── */
  const hand = new THREE.Group();
  const handMaterial = material({ uShow: { value: 0 } }, PLAIN, 'uniform float uShow; void main() { gl_FragColor = vec4(mix(vec3(0.24, 0.94, 0.45), vec3(0.02, 0.6, 0.26), paperAt(gl_FragCoord.xy)), uShow); }', { transparent: true, depthTest: false, depthWrite: false });
  [new THREE.RingGeometry(0.078, 0.09, 40), new THREE.CircleGeometry(0.03, 24)].forEach((g) => {
    const part = new THREE.Mesh(g, handMaterial);
    part.renderOrder = 5;
    hand.add(part);
  });
  hand.visible = false;

  /* ── Layout: on a wide screen the stage fills the middle and the text stands left and right of it.
     On a narrow one the stage keeps the upper part, the text the lower. ── */
  let view = { w: 1, h: 1 };
  let wide = null;
  const resize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const sides = w >= 1000 && w / h >= 1.2 && h >= 560; // the same rule as in scroll3d.css
    // A longer lens keeps the front of the big tray from bulging out of the screen
    camera.fov = sides ? 22 : 30;
    const vh = 2 * Math.tan((15 * Math.PI) / 180) * 8;
    camera.position.z = vh / 2 / Math.tan((camera.fov * Math.PI) / 360);
    view = { w: vh * camera.aspect, h: vh };
    // A phone held sideways: figure on the right, text on the left. Short phones get a smaller figure.
    const flat = h < 560 && w > h;
    if (flat) camera.setViewOffset(w, h, -w * 0.245, 0, w, h); // moves the whole picture, so nothing gets skewed
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    const short = w < 600 && h < 740;
    const tall = flat ? 0.56 : short ? 0.31 : 0.425;
    const s = sides
      ? Math.min((view.w * 0.75) / (2 * R), vh * 0.345)
      : Math.min((vh * tall) / 2.6, (view.w * (flat ? 0.49 : w < 600 ? 1.12 : 0.9)) / (2 * R));
    const person = sides ? Math.min(0.74, (vh * 0.62) / (2.78 * s)) : 1;
    stage.scale.setScalar(s);
    stage.position.y = vh * (sides ? -0.165 : flat ? -0.2 : short ? 0.1 : w < 600 ? 0.055 : 0.02);
    figure.scale.setScalar(person);
    disc.scale.y = sides ? 0.65 : 1;
    disc.position.y = -0.1 * disc.scale.y;
    room.material.uniforms.uSides.value = sides ? 1 : 0;
    dots.uniforms.uSize.value = person * s * h * dpr * 0.0122 * (touch ? 1.45 : 1) * (camera.position.z / 8);
    marks.material.uniforms.uDot.value = Math.max(1, dpr);
    halo.material.uniforms.uDot.value = (h / 800) * 2.1 * dpr * (touch ? 1.2 : 1);
    if (sides !== wide) {
      wide = sides;
      setWords(sides ? 0.42 : 0.46, sides ? 2.85 : 3.15);
      if (ready) bodies.set(letters.filter((m) => m.parent === words[current]));
    }
    shared.uRes.value.set(w * dpr, h * dpr);
    shared.uCell.value = (w < 600 ? 15 : 22) * dpr;
    buildRoom(view.w * (flat ? 1.6 : 1.08), vh * 1.08);
  };

  /* ── State ── */
  let current = first;
  let ready = false;
  resize();
  ready = true;
  window.addEventListener('resize', resize);
  const KNOT_MS = still ? 0 : 2300; // the knot turns and shrinks, then bursts into the first figure
  let trip = { from: -1, to: first, at: performance.now() + KNOT_MS, born: performance.now(), ms: still ? 1 : 2300 };
  let opened = false;
  table.visible = false;
  const open = (now) => {
    opened = true;
    table.visible = true;
    trip.at = Math.min(trip.at, now);
    deal(words[first], 0.25, true);
    onOpen?.();
  };
  let spin = 0;
  let spinFrom = 0;
  let spinTo = 0;
  const pointer = { x: 0, y: 0, sx: 0, sy: 0, on: false, at: 0 };
  const mouse = new THREE.Vector2(9, 9);
  const STEP = Math.PI * 0.62;
  words.forEach((w, i) => {
    w.rotation.y = (i - first) * STEP;
    w.visible = i === first;
  });
  let idle = 0;
  let scan = 0;
  const settle = () => {
    dots.uniforms.uKnot.value.z = 0;
    backdrop.material.uniforms.uGlow.value = 0;
    table.scale.setScalar(1);
    idle = 0;
    scan = 1.5;
    dots.uniforms.uMix.value = 1;
    shared.uWas.value = shared.uIs.value;
    words.forEach((w, i) => (w.visible = i === current));
    trip = null;
  };
  /* Letters drop onto the table one after the other */
  const deal = (word, delay, rise) => bodies.set(letters.filter((m) => m.parent === word), still ? undefined : delay, rise);
  let asked = 0;
  const go = async (to) => {
    if (asked || to === current || !stations[to]) return false;
    if (trip) {
      if (trip.from >= 0) return false;
      if (!opened) open(performance.now()); // no need to wait for the opening
      settle();
    }
    asked = 1;
    const figure_ = await store.get(stations[to].figure, !stations[to].light);
    asked = 0;
    prepare(Boolean(stations[to].inWork));
    if (trip) return false;
    bodies.release();
    halo.visible = false;
    dots.uniforms.uScan.value = -9;
    load(shown, figure_);
    shown = figure_;
    dots.uniforms.uMix.value = 0;
    dots.uniforms.uBurst.value = 0.85;
    shared.uWas.value = stations[current].light ? 1 : 0;
    shared.uIs.value = stations[to].light ? 1 : 0;
    shared.uDir.value = to > current ? 1 : -1;
    shared.uWave.value = 0;
    // The table always turns one step, however far the jump is
    const turn = to > current ? 1 : -1;
    words[to].rotation.y = words[current].rotation.y + turn * STEP;
    words[to].visible = true;
    deal(words[to], 0.62);
    spinFrom = spin;
    spinTo = -words[to].rotation.y;
    trip = { from: current, to, at: performance.now(), ms: still ? 1 : TRAVEL_MS };
    current = to;
    return true;
  };

  /* ── Letters can be picked up and dropped ── */
  const ray = new THREE.Raycaster();
  const eye = new THREE.Vector3();
  const sight = new THREE.Vector3();
  let grabbed = false;
  const plane2 = new THREE.Plane();
  const front = new THREE.Vector3(0, 0, 1);
  const aim = (e) => {
    mouse.set((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2);
    ray.setFromCamera(mouse, camera);
  };
  const letterAt = (e) => {
    aim(e);
    return ray.intersectObjects(letters.filter((m) => m.parent === words[current] && m.visible), false)[0];
  };
  /* The pointer's line of sight, seen from the word */
  const look = () => {
    const word = words[current];
    word.updateWorldMatrix(true, false);
    word.worldToLocal(eye.copy(ray.ray.origin));
    word.worldToLocal(sight.copy(ray.ray.origin).add(ray.ray.direction)).sub(eye);
    return [eye, sight];
  };
  const drop = () => bodies.release();
  const onDown = (e) => {
    idle = 0;
    grabbed = false;
    if (trip) return;
    const found = letterAt(e);
    if (!found) return;
    grabbed = bodies.grab(found.object, ...look());
    if (!grabbed) return;
    onPick?.();
    canvas.style.cursor = 'grabbing';
    canvas.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e) => {
    pointer.on = true;
    pointer.at = performance.now();
    aim(e);
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    if (bodies.holding) {
      bodies.drag(...look());
    } else if (e.pointerType === 'mouse') canvas.style.cursor = !trip && letterAt(e) ? 'grab' : '';
  };
  canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerup', drop);
  window.addEventListener('pointercancel', drop);
  /* ── Frame ── */
  let raf = 0;
  let last = performance.now();
  let blinkIn = 3;
  let glanceIn = 0;
  const glance = new THREE.Vector2(0, 1.7);
  const local = new THREE.Vector3();
  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    if (document.hidden) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (trip) {
      const t = still ? 1 : clamp((now - trip.at) / trip.ms, 0, 1);
      const intro = trip.from < 0;
      dots.uniforms.uMix.value = t;
      if (intro && !still) {
        const k = clamp((now - trip.born) / KNOT_MS, 0, 1);
        const squeeze = k ** 5;
        dots.uniforms.uKnot.value.set((0.92 - 0.24 * k) * (1 - squeeze) + 0.03, 0.3 + k * 1.1 + squeeze * 2.4, Math.max(0.001, Math.min(1.01, k * 3)));
        dots.uniforms.uBurst.value = 0.16;
        backdrop.material.uniforms.uGlow.value = t > 0 ? Math.max(0, 1 - t * 2.6) : clamp((k - 0.9) * 10, 0, 1);
      }
      if (intro && !opened && now >= trip.at) open(now);
      if (intro && opened) table.scale.setScalar(0.72 + 0.28 * (1 - (1 - clamp(t * 1.8, 0, 1)) ** 3));
      if (!intro) {
        shared.uWave.value = ease(clamp(t / 0.85, 0, 1));
        spin = spinFrom + (spinTo - spinFrom) * ease(t);
      }
      if (t >= 1) {
        if (!intro) shared.uWave.value = 1;
        settle();
      }
    }
    if (opened) room.material.uniforms.uShow.value = Math.min(1, room.material.uniforms.uShow.value + dt * (still ? 100 : 0.9));
    pointer.sx += (pointer.x - pointer.sx) * Math.min(1, dt * 4);
    pointer.sy += (pointer.y - pointer.sy) * Math.min(1, dt * 4);
    const u = dots.uniforms;
    if (!still) {
      if (!trip) {
        // Left alone, a letter goes up by itself to show that it can be picked up
        idle += dt;
        if (idle > 3.2 && !bodies.holding) {
          if (bodies.demo()) idle = -6.5;
          else idle = 0;
        }
        // Every few seconds the ring travels up through the figure
        scan -= dt;
        if (scan < -4.2) scan = 5;
        const rise = scan < 0 ? -scan / 4.2 : -1;
        halo.visible = rise >= 0;
        if (halo.visible) {
          const y = 0.05 + rise * 2.85;
          halo.position.y = y;
          halo.scale.setScalar(1.52);
          halo.material.uniforms.uShow.value = Math.min(1, Math.sin(rise * Math.PI) * 2.2);
          u.uScan.value = y;
        } else u.uScan.value = -9;
      }
      blinkIn -= dt;
      u.uBlink.value = blinkIn < 0.16 ? Math.sin((clamp(blinkIn, 0, 0.16) / 0.16) * Math.PI) : 0;
      if (blinkIn < 0) blinkIn = 2.5 + Math.random() * 3.5;
      // Where the pointer meets the figure
      ray.setFromCamera(mouse, camera);
      figure.getWorldPosition(local);
      plane2.setFromNormalAndCoplanarPoint(front, local);
      const met = pointer.on && ray.ray.intersectPlane(plane2, local);
      if (met) figure.worldToLocal(local);
      else if ((glanceIn -= dt) < 0) {
        // Nobody to watch: the eyes wander, and often come back to the visitor
        glanceIn = 1 + Math.random() * 2.2;
        if (Math.random() < 0.4) glance.set(0, 1.7);
        else glance.set((Math.random() - 0.5) * 3, 1.7 + (Math.random() - 0.5) * 1.2);
      }
      const gaze = u.uGaze.value;
      const quick = Math.min(1, dt * (met ? 11 : 7));
      gaze.x += (clamp(met ? local.x : glance.x, -4, 4) - gaze.x) * quick;
      gaze.y += (clamp(met ? local.y : glance.y, -3, 5) - gaze.y) * quick;
      gaze.z += (1 - gaze.z) * quick;
      if (met) {
        u.uTouch.value.lerp(local, u.uPush.value < 0.02 ? 1 : Math.min(1, dt * 12));
        const over = now - pointer.at < 700 && Math.abs(local.x) < 1.6 && local.y > 0.35 && local.y < 2.8 && !bodies.holding && !trip;
        u.uPush.value += ((over ? 1 : 0) - u.uPush.value) * Math.min(1, dt * 6);
      } else u.uPush.value *= 1 - Math.min(1, dt * 4);
    }
    const sway = still ? 0 : Math.sin(now / 2600) * 0.13;
    table.rotation.y = spin + pointer.sx * 0.05;
    stage.rotation.x = 0.13 + pointer.sy * 0.02;
    figure.rotation.y = sway + (still ? 0 : pointer.sx * 0.28);
    figure.rotation.x = -0.12 + pointer.sy * 0.05;
    room.rotation.y = -pointer.sx * 0.02;
    dots.uniforms.uTime.value = still ? 0 : now / 1000;
    bodies.step(dt);
    const showing = bodies.showing;
    hand.visible = Boolean(showing);
    if (showing) {
      if (hand.parent !== words[current]) words[current].add(hand);
      const { mesh, show } = showing;
      const { mid, half } = mesh.userData;
      // On the front of the letter, at its upper part
      hand.position.set(mid.x, mid.y + half.y * 0.5, 0.25 * mesh.scale.z + 0.01).applyEuler(mesh.rotation).add(mesh.position);
      hand.rotation.y = mesh.rotation.y;
      handMaterial.uniforms.uShow.value = show;
    }
    table.updateWorldMatrix(true, true);
    shadowMaterial.uniforms.uTable.value.copy(table.matrixWorld);
    shadowMaterial.uniforms.uFromWorld.value.copy(table.matrixWorld).invert();
    renderer.render(scene, camera);
  };
  if (still) open(performance.now());
  raf = requestAnimationFrame(frame);
  const onLeave = (e) => e.pointerType !== 'mouse' && (pointer.on = false);
  window.addEventListener('pointerup', onLeave);
  const noPointer = () => (pointer.on = false);
  document.documentElement.addEventListener('pointerleave', noPointer);

  return {
    go,
    /* True once after a letter was dragged, so that drag is not also read as a swipe */
    wasHolding() {
      const was = grabbed;
      grabbed = false;
      return was;
    },
    destroy() {
      store.destroy();
      window.removeEventListener('pointerup', onLeave);
      document.documentElement.removeEventListener('pointerleave', noPointer);
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', drop);
      window.removeEventListener('pointercancel', drop);
      scene.traverse((node) => {
        if (node.geometry && !letters.includes(node)) node.geometry.dispose();
        node.material?.dispose();
      });
      renderer.dispose();
    }
  };
}
