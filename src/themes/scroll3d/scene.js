/**
 * The room: dots, turntable, solid letters and the wave of dots that turns night into day.
 */
import * as THREE from 'three';
import { createFigures } from './figures';
import { makeLetter } from './letters';

const INK = '#0B0B0C';
const PAPER = '#F3F3EF';
const FAMILY = 'Anton, Impact, sans-serif';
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

export async function createScene(canvas, stations, { still, first = 0, onLand, onLost }) {
  const touch = window.matchMedia('(pointer: coarse)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const dpr = Math.min(window.devicePixelRatio || 1, touch ? 2 : 1.75);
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
    material({}, 'void main() { gl_Position = vec4(position.xy, 0.9999, 1.0); }', 'void main() { gl_FragColor = vec4(mix(INK, PAPER, paperAt(gl_FragCoord.xy)), 1.0); }', { depthWrite: false })
  );
  backdrop.frustumCulled = false;
  backdrop.renderOrder = -2;
  scene.add(backdrop);

  const room = new THREE.LineSegments(
    new THREE.BufferGeometry(),
    material(
      { uShow: { value: 0 } },
      'varying float vZ; void main() { vZ = position.z; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      `uniform float uShow; varying float vZ;
       void main() {
         float p = paperAt(gl_FragCoord.xy);
         float near = 1.0 - smoothstep(0.3, 0.95, vZ);
         float quiet = mix(0.4, 1.0, smoothstep(0.26, 0.46, gl_FragCoord.y / uRes.y)); // softer behind the text
         gl_FragColor = vec4(mix(PAPER, INK, p), near * quiet * smoothstep(vZ, vZ + 0.25, uShow * 1.25) * mix(0.26, 0.2, p));
       }`,
      { transparent: true, depthWrite: false }
    )
  );
  room.renderOrder = -1;
  scene.add(room);
  const buildRoom = (w, h) => {
    const depth = 13;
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
    room.position.z = -8;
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
      'varying vec3 vN; varying vec3 vL; void main() { vN = normalize(normalMatrix * normal); vL = normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      `uniform float uFace, uSideLow, uSideHigh; varying vec3 vN, vL;
       void main() {
         float p = paperAt(gl_FragCoord.xy);
         vec3 bg = mix(INK, PAPER, p), fg = mix(PAPER, INK, p);
         float light = clamp(dot(normalize(vN), normalize(vec3(-0.45, 0.7, 0.55))), 0.0, 1.0);
         float flat_ = step(0.9, uFace > 0.5 ? abs(vL.z) : abs(vL.y));
         vec3 side = mix(bg, fg, mix(uSideLow, uSideHigh, light));
         gl_FragColor = vec4(mix(side, uFace > 0.5 ? fg : mix(bg, fg, 0.07), flat_), 1.0);
       }`
    );
  const R = 2.05;
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.2, 96), solid({ uFace: { value: 0 }, uSideLow: { value: 0.1 }, uSideHigh: { value: 0.34 } }));
  disc.position.y = -0.1;
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(R * 0.985, R, 128).rotateX(-Math.PI / 2),
    material({}, PLAIN, 'void main() { float p = paperAt(gl_FragCoord.xy); gl_FragColor = vec4(mix(PAPER, INK, p), 0.55); }', { transparent: true })
  );
  ring.position.y = 0.004;
  table.add(disc, ring);

  await Promise.race([document.fonts.load('150px Anton', stations.map((s) => s.title).join('')), new Promise((done) => setTimeout(done, 3000))]).catch(() => {});
  const letterMaterial = solid({ uFace: { value: 1 }, uSideLow: { value: 0.16 }, uSideHigh: { value: 0.72 } });
  const letters = [];
  const words = stations.map((s) => {
    const word = new THREE.Group();
    const chars = [...s.title].map((c) => (c === ' ' ? null : makeLetter(c, FAMILY)));
    const gap = 0.07;
    const total = chars.reduce((a, c) => a + (c ? c.width : 0.32) + gap, -gap);
    const size = Math.min(0.5, 3.15 / total);
    const radius = R * 0.93;
    let x = -total / 2;
    chars.forEach((c) => {
      const w = c ? c.width : 0.32;
      if (c) {
        const angle = ((x + w / 2) * size) / radius;
        const mesh = new THREE.Mesh(c.geometry, letterMaterial);
        mesh.scale.setScalar(size);
        mesh.position.set(Math.sin(angle) * radius, 0, Math.cos(angle) * radius);
        mesh.rotation.y = angle * 0.75;
        mesh.userData = { home: mesh.position.clone(), turn: mesh.rotation.y, vel: new THREE.Vector3(), roll: 0, rest: 0, wait: 0 };
        word.add(mesh);
        letters.push(mesh);
      }
      x += w + gap;
    });
    table.add(word);
    return word;
  });

  /* ── Dots ── */
  const COUNT = touch ? 75000 : 130000;
  const store = createFigures(COUNT);
  const opening = await store.get(stations[first].figure);
  // The next stop first, then the rest, while the visitor looks around
  stations.forEach((s) => store.get(s.figure));
  const cloud = new Float32Array(COUNT * 3);
  const seeds = new Float32Array(COUNT * 4);
  for (let i = 0; i < COUNT; i += 1) {
    const a = Math.random() * Math.PI * 2;
    const up = Math.random() * 2 - 1;
    const r = 1.2 + Math.random() * 2.6;
    const flat = Math.sqrt(1 - up * up);
    cloud.set([Math.cos(a) * flat * r, 1.2 + up * r * 0.8, Math.sin(a) * flat * r * 0.7], i * 3);
    seeds.set([Math.random(), Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1], i * 4);
  }
  const start = { ...opening, pos: cloud };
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
      uLook: { value: new THREE.Vector2() },
      uBlink: { value: 0 },
      uTouch: { value: new THREE.Vector3(9, 9, 9) },
      uPush: { value: 0 }
    },
    `attribute vec3 aTo, aActA, aActB; attribute vec4 aSeed;
     attribute float aToneA, aToneB, aHotA, aHotB;
     uniform float uMix, uTime, uSize, uBurst, uBlink, uPush;
     uniform vec2 uLook; uniform vec3 uTouch;
     varying float vTone, vHot;
     // Small lives of the figures: kind, phase, pivot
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
         p.xy += uLook; p.y = mix(p.y, act.z, uBlink * 0.92);
       } else if (k < 7.5) { // print colours run through the scanner
         float run = fract(t * 0.13 + act.y); p.x += (run - 0.5) * 3.5; p.y += abs(sin(run * 12.566)) * 0.16;
       } else { // paper comes out line by line
         float feed = smoothstep(0.0, 0.75, fract(t * 0.13)); p.y = mix(act.z, p.y, clamp(feed * 1.12, 0.0, 1.0));
       }
       return p;
     }
     void main() {
       float t = clamp(uMix * 1.45 - aSeed.x * 0.45, 0.0, 1.0);
       float k = t * t * (3.0 - 2.0 * t);
       float air = sin(3.14159 * t);
       vec3 p = mix(alive(position, aActA), alive(aTo, aActB), k);
       vec3 out_ = normalize(vec3(p.x, p.y - 1.2, p.z) + aSeed.yzw * 0.9);
       p += out_ * air * uBurst * (0.25 + aSeed.x * aSeed.x * 1.9);
       float turn = air * uBurst * 1.1 * (0.4 + aSeed.y * 0.6);
       p.xz = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * p.xz;
       p += aSeed.yzw * 0.003 * sin(uTime * 1.6 + aSeed.x * 40.0);
       // the visitor's pointer blows the dots aside
       vec2 off = p.xy - uTouch.xy;
       float near = exp(-dot(off, off) / 0.05) * uPush;
       p.xy += normalize(off + 0.0001) * near * (0.02 + aSeed.x * aSeed.x * 0.24);
       p.z += near * 0.4 * aSeed.x * abs(aSeed.w);
       vec4 mv = modelViewMatrix * vec4(p, 1.0);
       gl_Position = projectionMatrix * mv;
       vTone = mix(aToneA, aToneB, k);
       vHot = k < 0.5 ? aHotA : aHotB;
       gl_PointSize = uSize * (0.6 + 0.65 * vTone) / -mv.z;
     }`,
    `varying float vTone, vHot;
     void main() {
       if (length(gl_PointCoord - 0.5) > 0.5) discard;
       float p = paperAt(gl_FragCoord.xy);
       vec3 bg = mix(INK, PAPER, p), fg = mix(PAPER, INK, p);
       vec3 c = mix(bg, fg, clamp(vTone, 0.0, 1.0));
       if (vHot > 4.5) c = fg;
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

  /* ── Layout: the stage keeps the upper part of the screen, text the lower ── */
  let view = { w: 1, h: 1 };
  const resize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const vh = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    view = { w: vh * camera.aspect, h: vh };
    // A phone held sideways: figure on the right, text on the left. Short phones get a smaller figure.
    const flat = h < 560 && w > h;
    if (flat) camera.setViewOffset(w, h, -w * 0.245, 0, w, h); // moves the whole picture, so nothing gets skewed
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    const short = w < 600 && h < 740;
    const tall = flat ? 0.56 : short ? 0.31 : 0.425;
    const s = Math.min((vh * tall) / 2.6, (view.w * (flat ? 0.49 : w < 600 ? 1.12 : 0.84)) / 4.1);
    stage.scale.setScalar(s);
    stage.position.y = vh * (flat ? -0.2 : short ? 0.1 : w < 600 ? 0.055 : 0.02);
    dots.uniforms.uSize.value = s * h * dpr * 0.0168 * (touch ? 1.45 : 1);
    shared.uRes.value.set(w * dpr, h * dpr);
    shared.uCell.value = (w < 600 ? 15 : 22) * dpr;
    buildRoom(view.w * (flat ? 1.6 : 1.08), vh * 1.08);
  };
  resize();
  window.addEventListener('resize', resize);

  /* ── State ── */
  let current = first;
  let trip = { from: -1, to: first, at: performance.now() + 150, ms: 2900 }; // the first gathering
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
  const settle = () => {
    dots.uniforms.uMix.value = 1;
    shared.uWas.value = shared.uIs.value;
    words.forEach((w, i) => (w.visible = i === current));
    trip = null;
  };
  /* Letters drop onto the table one after the other */
  const deal = (word, delay) => {
    if (still) return;
    word.children.forEach((m, i) => {
      const u = m.userData;
      m.position.copy(u.home);
      m.position.y = 1.5 + i * 0.03;
      m.visible = false;
      u.vel.set(0, 0, 0);
      u.roll = (Math.random() - 0.5) * 0.9;
      u.wait = delay + i * 0.055;
    });
  };
  let asked = 0;
  const go = async (to) => {
    if (trip || asked || to === current || !stations[to]) return false;
    asked = 1;
    const figure_ = await store.get(stations[to].figure);
    asked = 0;
    if (trip) return false;
    drop();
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
  const plane = new THREE.Plane();
  const hit = new THREE.Vector3();
  let held = null;
  let grabbed = false;
  const plane2 = new THREE.Plane();
  const front = new THREE.Vector3(0, 0, 1);
  const aim = (e) => {
    mouse.set((e.clientX / window.innerWidth) * 2 - 1, 1 - (e.clientY / window.innerHeight) * 2);
    ray.setFromCamera(mouse, camera);
  };
  const letterAt = (e) => {
    aim(e);
    return ray.intersectObjects(words[current].children, false)[0];
  };
  const drop = () => {
    if (held) {
      const m = held.mesh;
      m.userData.rest = 0;
      // Let go beyond the edge and it is gone
      m.userData.lost = Math.hypot(m.position.x, m.position.z) > R * 1.08;
    }
    held = null;
  };
  const onDown = (e) => {
    grabbed = false;
    if (trip) return;
    const found = letterAt(e);
    if (!found) return;
    grabbed = true;
    held = { mesh: found.object };
    plane.setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 0, 1), found.point);
    held.offset = found.object.parent.worldToLocal(found.point.clone()).sub(found.object.position);
    canvas.setPointerCapture?.(e.pointerId);
  };
  const onMove = (e) => {
    pointer.on = true;
    pointer.at = performance.now();
    aim(e);
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    if (held) {
      if (ray.ray.intersectPlane(plane, hit)) {
        const u = held.mesh.userData;
        const p = held.mesh.parent.worldToLocal(hit).sub(held.offset);
        p.y = Math.max(0, p.y);
        u.vel.subVectors(p, held.mesh.position).multiplyScalar(18).clampLength(0, 7);
        held.mesh.position.copy(p);
      }
    } else if (e.pointerType === 'mouse') canvas.style.cursor = !trip && letterAt(e) ? 'grab' : '';
  };
  canvas.addEventListener('pointerdown', onDown);
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerup', drop);
  window.addEventListener('pointercancel', drop);
  const moveLetters = (dt) => {
    words[current].children.forEach((m) => {
      const u = m.userData;
      if (u.wait > 0) {
        u.wait -= dt;
        m.visible = u.wait <= 0;
        return;
      }
      if (held?.mesh === m) {
        u.roll += (-u.vel.x * 0.09 - u.roll) * Math.min(1, dt * 9);
      } else if (u.lost) {
        u.vel.y -= 11 * dt;
        m.position.addScaledVector(u.vel, dt);
        u.roll += dt * 5;
        if (m.position.y < -4) {
          u.lost = false;
          m.position.copy(u.home);
          m.position.y = 2.2;
          u.vel.set(0, 0, 0);
          u.roll = 0;
          u.wait = 2.4;
          m.visible = false;
          onLost?.();
        }
      } else if (m.position.y > 0.001 || u.vel.y > 0.01) {
        u.vel.y -= 11 * dt;
        m.position.addScaledVector(u.vel, dt);
        if (m.position.y <= 0) {
          m.position.y = 0;
          const speed = Math.abs(u.vel.y);
          if (speed > 0.9) onLand?.(Math.min(1, speed / 6));
          u.vel.multiplyScalar(0.32);
          u.vel.y = speed > 1.2 ? speed * 0.32 : 0;
          u.roll *= 0.45;
        }
        const r = Math.hypot(m.position.x, m.position.z);
        if (r > R * 0.96) {
          m.position.x *= (R * 0.96) / r;
          m.position.z *= (R * 0.96) / r;
        }
        u.rest = 0;
      } else {
        // After a moment on the table it walks back into the word
        u.rest += dt;
        const k = Math.min(1, dt * 5);
        u.roll += -u.roll * k;
        if (u.rest > 1.4) m.position.lerp(u.home, k);
      }
      m.rotation.set(0, u.turn, u.roll);
    });
  };

  /* ── Frame ── */
  let raf = 0;
  let last = performance.now();
  let hopIn = 5;
  let blinkIn = 3;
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
      if (!intro) {
        shared.uWave.value = ease(clamp(t / 0.85, 0, 1));
        spin = spinFrom + (spinTo - spinFrom) * ease(t);
      }
      if (t >= 1) {
        if (!intro) shared.uWave.value = 1;
        settle();
      }
    }
    room.material.uniforms.uShow.value = Math.min(1, room.material.uniforms.uShow.value + dt * (still ? 100 : 0.9));
    pointer.sx += (pointer.x - pointer.sx) * Math.min(1, dt * 4);
    pointer.sy += (pointer.y - pointer.sy) * Math.min(1, dt * 4);
    const u = dots.uniforms;
    if (!still) {
      // Now and then a letter hops, to show that they can be picked up
      hopIn -= dt;
      if (hopIn < 0 && !held && !trip) {
        const row = words[current].children;
        const m = row[Math.floor(Math.random() * row.length)];
        if (m.position.y === 0) m.userData.vel.y = 2.3;
        hopIn = 5 + Math.random() * 4;
      }
      blinkIn -= dt;
      u.uBlink.value = blinkIn < 0.16 ? Math.sin((clamp(blinkIn, 0, 0.16) / 0.16) * Math.PI) : 0;
      if (blinkIn < 0) blinkIn = 2.5 + Math.random() * 3.5;
      u.uLook.value.set(pointer.sx * 0.022, -pointer.sy * 0.012);
      // Where the pointer meets the figure
      ray.setFromCamera(mouse, camera);
      figure.getWorldPosition(local);
      plane2.setFromNormalAndCoplanarPoint(front, local);
      if (pointer.on && ray.ray.intersectPlane(plane2, local)) {
        figure.worldToLocal(local);
        u.uTouch.value.lerp(local, u.uPush.value < 0.02 ? 1 : Math.min(1, dt * 12));
        const over = now - pointer.at < 700 && Math.abs(local.x) < 1.6 && local.y > 0.35 && local.y < 2.8 && !held && !trip;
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
    moveLetters(dt);
    renderer.render(scene, camera);
  };
  deal(words[first], 1.3);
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
