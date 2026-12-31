/**
 * Builds the figures out of simple solids and samples them into dots, away from the main thread.
 * Each dot: pos (xyz), tone (0–1), hot (0 plain, 1 accent, 2–5 print colours, 6 red), act (how it moves: kind, phase, pivot).
 * Figures are about 2.4 units tall and stand on y = 0.
 */
const mul = (m, v) => [
  m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
  m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
  m[6] * v[0] + m[7] * v[1] + m[8] * v[2]
];
const turned = (m, v) => [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]];
const rotation = ([a, b, c]) => {
  const [sa, ca, sb, cb, sc, cc] = [Math.sin(a), Math.cos(a), Math.sin(b), Math.cos(b), Math.sin(c), Math.cos(c)];
  return [cb * cc, -cb * sc, sb, ca * sc + sa * sb * cc, ca * cc - sa * sb * sc, -sa * cb, sa * sc - ca * sb * cc, sa * cc + ca * sb * sc, ca * cb];
};
const norm = (v) => {
  const l = Math.hypot(...v) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};

const ball = (c, r, rot, look) => ({ kind: 'ball', c, r, rot: rot || [0, 0, 0], ...look });
const box = (c, r, rot, look) => ({ kind: 'box', c, r, rot: rot || [0, 0, 0], ...look });
const cyl = (c, r, rot, look) => ({ kind: 'cyl', c, r, rot: rot || [0, 0, 0], ...look });
const bar = (x1, y1, x2, y2, thick, z, look) =>
  box([(x1 + x2) / 2, (y1 + y2) / 2, z], [Math.hypot(x2 - x1, y2 - y1) / 2, thick, thick], [0, 0, Math.atan2(y2 - y1, x2 - x1)], { ink: 0.8, ...look });
const arc = (cx, cy, rx, ry, a0, a1, n, thick, z, look) =>
  Array.from({ length: n }, (_, i) => {
    const [a, b] = [a0 + ((a1 - a0) * i) / n, a0 + ((a1 - a0) * (i + 1.12)) / n];
    return bar(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, thick * (look?.taper ? 1 - (i / n) * 0.75 : 1), z, look);
  });

const hit = (p, own, parts) =>
  parts.some((q) => {
    if (q === own || q.ghost) return false;
    const rel = turned(q.m, [p[0] - q.c[0], p[1] - q.c[1], p[2] - q.c[2]]);
    const dir = turned(q.m, [0, 0, 1]);
    const o = rel.map((v, i) => v / q.r[i]);
    const d = dir.map((v, i) => v / q.r[i]);
    if (q.kind === 'box') {
      let near = 0;
      let far = Infinity;
      for (let i = 0; i < 3; i += 1) {
        if (Math.abs(d[i]) < 1e-6) {
          if (Math.abs(o[i]) > 1) return false;
        } else {
          const [a, b] = [(-1 - o[i]) / d[i], (1 - o[i]) / d[i]];
          near = Math.max(near, Math.min(a, b));
          far = Math.min(far, Math.max(a, b));
        }
      }
      return far > near + 0.004;
    }
    const flat = q.kind === 'cyl';
    const a = d[0] * d[0] + d[2] * d[2] + (flat ? 0 : d[1] * d[1]);
    const b = o[0] * d[0] + o[2] * d[2] + (flat ? 0 : o[1] * d[1]);
    const c = o[0] * o[0] + o[2] * o[2] + (flat ? 0 : o[1] * o[1]) - 1;
    const h = b * b - a * c;
    if (h <= 0) return false;
    const t = (-b + Math.sqrt(h)) / a;
    if (t < 0.004) return false;
    const y = o[1] + d[1] * t;
    if (flat && Math.abs(y) > 1) return false;
    return !(q.cut !== undefined && y < q.cut);
  });

const DENSITY = 95000; // tries per square unit
const GAP = 0.0076; // one dot per cell of this size: an even, printed grain instead of clumps
const spread = () => Math.random() + Math.random() + Math.random() - 1.5;
const LIGHT = norm([-0.55, 0.75, 0.6]);

/* In a light room dots are ink, so they gather in the shade. In a dark room they are light, so they gather in the light. */
function sample(list, count, night) {
  const gap = GAP * Math.sqrt(160000 / count) ** 0.6;
  const taken = new Set();
  const share = 1 / (DENSITY * (count / 160000) * gap * gap);
  const parts = list.map((p) => ({ ...p, m: rotation(p.rot) }));
  const areas = parts.map(({ kind, r, dense }) => (r[0] * r[1] + r[1] * r[2] + r[0] * r[2]) * (kind === 'box' ? 8 : 4.2) * (dense || 1));
  const sum = areas.reduce((a, b) => a + b, 0);
  const out = { pos: new Float32Array(count * 3), tone: new Float32Array(count), hot: new Float32Array(count), act: new Float32Array(count * 3) };
  let i = 0;
  // Even density: darker means more dots, and what is left over hides behind other dots
  const tries = sum * DENSITY * (count / 160000);
  for (let n_ = 0; i < count && n_ < tries; n_ += 1) {
    let pick = Math.random() * sum;
    let k = 0;
    while (pick > areas[k] && k < parts.length - 1) pick -= areas[k++];
    const q = parts[k];
    let p;
    let n;
    let edge = 0;
    if (q.kind === 'ball') {
      const y = Math.random() * 2 - 1;
      const a = Math.random() * Math.PI * 2;
      const f = Math.sqrt(1 - y * y);
      p = [Math.cos(a) * f, y, Math.sin(a) * f];
      n = p;
      if (q.cut !== undefined && y < q.cut) continue;
    } else if (q.kind === 'cyl') {
      const a = Math.random() * Math.PI * 2;
      if (Math.random() < 0.3) {
        const f = Math.sqrt(Math.random());
        const s = Math.random() > 0.5 ? 1 : -1;
        p = [Math.cos(a) * f, s, Math.sin(a) * f];
        n = [0, s, 0];
        edge = f > 0.93 ? 1 : 0;
      } else {
        const y = Math.random() * 2 - 1;
        p = [Math.cos(a), y, Math.sin(a)];
        n = [Math.cos(a), 0, Math.sin(a)];
        edge = (1 - Math.abs(y)) * q.r[1] < 0.014 ? 1 : 0;
      }
    } else {
      const area = [q.r[1] * q.r[2], q.r[0] * q.r[2], q.r[0] * q.r[1]];
      let f = Math.random() * (area[0] + area[1] + area[2]);
      let axis = 0;
      while (axis < 2 && f > area[axis]) f -= area[axis++];
      const s = Math.random() > 0.5 ? 1 : -1;
      const [u, v] = [Math.random() * 2 - 1, Math.random() * 2 - 1];
      p = [0, 0, 0];
      n = [0, 0, 0];
      p[axis] = s;
      p[(axis + 1) % 3] = u;
      p[(axis + 2) % 3] = v;
      n[axis] = s;
      edge = Math.min(q.r[(axis + 1) % 3] * (1 - Math.abs(u)), q.r[(axis + 2) % 3] * (1 - Math.abs(v))) < 0.011 ? 1 : 0;
    }
    const local = p;
    const w = mul(q.m, [p[0] * q.r[0], p[1] * q.r[1], p[2] * q.r[2]]).map((v, j) => v + q.c[j]);
    const wn = norm(mul(q.m, [n[0] / q.r[0], n[1] / q.r[1], n[2] / q.r[2]]));
    if (wn[2] < 0.015) continue;
    const lit = Math.max(0, wn[0] * LIGHT[0] + wn[1] * LIGHT[1] + wn[2] * LIGHT[2]);
    const shade = q.shade ?? 0.75;
    let ink = (q.ink ?? 0.06) + (night ? lit ** 1.6 : (1 - lit) ** 1.9) * shade;
    // Round things get a soft dark rim, flat things a thin line
    if (q.kind !== 'box' && !q.soft) ink += (1 - wn[2]) ** (night ? 4 : 2.6) * (night ? 0.75 : 1.15);
    if (q.soft || (q.kind === 'cyl' && edge && Math.abs(n[1]) < 0.5)) edge = 0;
    if (q.stripes) ink = Math.sin(local[1] * q.stripes) > 0 ? ink + (night ? 0.5 : 0.62) : ink * 0.55;
    if (edge) ink = 1;
    // Several tries land in one cell, so each of them gets its share of the wanted density
    if (Math.random() > 1 - (1 - Math.min(ink, 0.998)) ** share) continue;
    const cell = Math.round(w[0] / gap) * 8192 + Math.round(w[1] / gap);
    if (taken.has(cell) || (!q.ghost && hit(w, q, parts))) continue;
    if (!q.act || q.act[0] === NOD) taken.add(cell);
    out.pos.set(w, i * 3);
    out.tone[i] = 1;
    out.hot[i] = q.hot || 0;
    if (q.act) out.act.set(q.act, i * 3);
    i += 1;
  }
  // A little dust on the tray grounds the figure
  for (let d = 0; d < 1500 * (count / 160000) && i < count; d += 1) {
    const z = Math.abs(spread()) * 0.6 + 0.1;
    out.pos.set([spread() * 0.95, 0.006 - z * 0.12, z], i * 3);
    out.tone[i] = night ? 0.55 : 1;
    i += 1;
  }
  for (let j = i; j < count && i; j += 1) {
    const k = j % i;
    out.pos.copyWithin(j * 3, k * 3, k * 3 + 3);
    out.act.copyWithin(j * 3, k * 3, k * 3 + 3);
    out.tone[j] = out.tone[k];
    out.hot[j] = out.hot[k];
  }
  return out;
}

/* ── How dots move: kind, phase, pivot ── */
const NOD = 1;
const WAVEFORM = 2;
const STEAM = 3;
const WIND = 4;
const TAIL = 5;
const RUN = 7;
const PRINT = 8;
const RED = 6;

const FIGURES = {
  bridge: () => {
    const parts = [
      box([-1.05, 0.36, 0], [0.13, 0.36, 0.34], null, { shade: 0.8 }),
      box([1.05, 0.36, 0], [0.13, 0.36, 0.34], null, { shade: 0.8 }),
      box([0, 0.78, 0], [1.6, 0.055, 0.4], null, { ink: 0.5 }),
      ball([0, 1.52, 0], [0.5, 0.56, 0.46], [0, 0, 0.1], { hot: 1, ink: 0.28, cut: 0, act: [NOD, 1, 1.5] }),
      cyl([0, 1.53, 0.08], [0.62, 0.028, 0.6], [0.05, 0, 0.1], { hot: 1, ink: 0.75, act: [NOD, 1, 1.5] }),
      ball([0, 1.56, 0], [0.075, 0.6, 0.52], [0, 0, 0.1], { hot: 1, ink: 0.9, cut: 0, act: [NOD, 1, 1.5] })
    ];
    const xs = [-1.4, -0.93, -0.47, 0, 0.47, 0.93, 1.4];
    [-0.36, 0.36].forEach((z) => {
      parts.push(bar(xs[1], 1.42, xs[5], 1.42, 0.035, z), bar(xs[0], 0.84, xs[1], 1.42, 0.035, z), bar(xs[6], 0.84, xs[5], 1.42, 0.035, z));
      for (let i = 1; i < 6; i += 1) {
        parts.push(bar(xs[i], 0.84, xs[i], 1.42, 0.022, z));
        if (i < 5) parts.push(i % 2 ? bar(xs[i], 1.42, xs[i + 1], 0.84, 0.022, z) : bar(xs[i], 0.84, xs[i + 1], 1.42, 0.022, z));
      }
    });
    return parts;
  },

  /* An online class: the teacher on the screen, two students with headsets in front of it */
  classroom: () => {
    const skin = { ink: 0.42, shade: 0.75 };
    const hair = { ink: 0.02, shade: 0.12 };
    const hole = { ink: 0, shade: 0, soft: true };
    const spark = { ink: 1, soft: true, dense: 4 };
    const student = (x, side, girl) => {
      const act = [NOD, side * 1.4 + 2, 1.2];
      const top = 1.26;
      return [
        // desk and open book
        box([x, 0.56, 0.5], [0.52, 0.026, 0.2], null, { ink: 0.35 }),
        box([x, 0.3, 0.5], [0.46, 0.23, 0.02], null, { ink: 0.1, shade: 0.12 }),
        box([x - 0.15, 0.62, 0.6], [0.16, 0.01, 0.08], [0.6, 0, 0.1], { ink: 0.75 }),
        box([x + 0.15, 0.62, 0.6], [0.16, 0.01, 0.08], [0.6, 0, -0.1], { ink: 0.75 }),
        // jumper, arms and hands
        ball([x, 0.7, 0.14], [0.31, 0.38, 0.23], null, { hot: girl ? 0 : 1, ink: 0.1, shade: 0.7, stripes: 17 }),
        ball([x - 0.3, 0.72, 0.28], [0.1, 0.21, 0.11], [-0.5, 0, -0.35], { hot: girl ? 0 : 1, ink: 0.15, shade: 0.8 }),
        ball([x + 0.3, 0.72, 0.28], [0.1, 0.21, 0.11], [-0.5, 0, 0.35], { hot: girl ? 0 : 1, ink: 0.15, shade: 0.8 }),
        ball([x - 0.3, 0.65, 0.52], [0.075, 0.07, 0.07], null, skin),
        ball([x + 0.3, 0.65, 0.52], [0.075, 0.07, 0.07], null, skin),
        // head and hair
        ball([x, top, 0.18], [0.33, 0.32, 0.3], null, { ...skin, act }),
        ball([x, top + 0.09, 0.12], [0.355, 0.3, 0.32], [-0.45, 0, 0], { ...hair, cut: 0.16, act }),
        ...(girl
          ? [-1, 1].flatMap((s) => [
              ball([x + s * 0.44, top - 0.02, 0.02], [0.12, 0.22, 0.12], [0, 0, s * 0.4], { ink: 0.05, shade: 0.3, act }),
              ball([x + s * 0.36, top + 0.17, 0.08], [0.06, 0.06, 0.06], null, { hot: RED, ink: 0.8, act })
            ])
          : [-2, -1, 0, 1, 2].map((d) => bar(x + d * 0.035, top + 0.38, x + d * 0.085, top + 0.52 - Math.abs(d) * 0.02, 0.009, 0.12, { ink: 1, dense: 4, act }))),
        // face: eyes with a spark, brows, a big smile
        ...[-0.12, 0.12].flatMap((d) => [
          ball([x + d, top - 0.01, 0.46], [0.042, 0.058, 0.02], null, { ...hole, act }),
          ball([x + d + 0.014, top + 0.018, 0.49], [0.014, 0.016, 0.01], null, { ...spark, act }),
          ...arc(x + d, top + 0.075, 0.055, 0.032, 0.5, Math.PI - 0.5, 4, 0.009, 0.46, { ...hole, act })
        ]),
        ball([x, top - 0.135, 0.445], [0.1, 0.055, 0.03], [Math.PI, 0, 0], { ...hole, cut: 0, act }),
        box([x, top - 0.143, 0.48], [0.035, 0.012, 0.006], null, { ...spark, act }),
        ball([x, top - 0.055, 0.48], [0.022, 0.017, 0.02], null, { ...hole, act }),
        // headset
        ...arc(x, top + 0.01, 0.385, 0.42, 0.08, Math.PI - 0.08, 20, 0.024, 0.17, { hot: 1, ink: 1, act }),
        ...[-1, 1].map((s) => ball([x + s * 0.37, top - 0.01, 0.18], [0.07, 0.12, 0.1], null, { hot: 1, ink: 0.65, act })),
        ...arc(x + side * 0.08, top - 0.05, 0.3, 0.17, side > 0 ? 0 : Math.PI, side > 0 ? -1.15 : Math.PI + 1.15, 9, 0.011, 0.4, { hot: 1, ink: 1, dense: 2, act })
      ];
    };
    const W = 0.98;
    const y = 1.62;
    const chalk = { ink: 1, dense: 2, soft: true };
    return [
      // the screen
      box([0, y, -0.42], [W, 0.72, 0.04], null, { ink: 0.012, shade: 0.01 }),
      ...[-1, 1].map((s) => box([0, y + s * 0.72, -0.39], [W + 0.03, 0.03, 0.05], null, { ink: 0.95 })),
      ...[-1, 1].map((s) => box([s * W, y, -0.39], [0.03, 0.72, 0.05], null, { ink: 0.95 })),
      box([0, 0.66, -0.46], [0.09, 0.28, 0.04], null, { ink: 0.5 }),
      box([0, 0.36, -0.4], [0.42, 0.03, 0.2], null, { ink: 0.7 }),
      // LIVE
      ball([-0.82, 2.2, -0.35], [0.042, 0.042, 0.02], null, { hot: RED, ink: 1, dense: 3 }),
      box([-0.63, 2.2, -0.35], [0.11, 0.02, 0.01], null, { ink: 1, dense: 2 }),
      // the teacher
      ball([-0.36, 1.26, -0.3], [0.33, 0.36, 0.1], null, { hot: 1, ink: 0.25, shade: 0.6, cut: -0.6 }),
      cyl([-0.36, 1.62, -0.28], [0.07, 0.07, 0.05], null, skin),
      ball([-0.36, 1.83, -0.26], [0.19, 0.22, 0.12], null, { ...skin, act: [NOD, 0, 1.7] }),
      ball([-0.36, 1.91, -0.29], [0.215, 0.2, 0.13], [-0.35, 0, 0], { ...hair, cut: 0.1, act: [NOD, 0, 1.7] }),
      ball([-0.36, 2.13, -0.29], [0.08, 0.08, 0.08], null, { ...hair, act: [NOD, 0, 1.7] }),
      ...[-0.08, 0.08].flatMap((d) => arc(-0.36 + d, 1.83, 0.055, 0.055, 0, 5.7, 10, 0.008, -0.13, { ...hole, act: [NOD, 0, 1.7] })),
      ...arc(-0.36, 1.76, 0.07, 0.05, Math.PI + 0.4, 2 * Math.PI - 0.4, 5, 0.01, -0.14, { ...hole, act: [NOD, 0, 1.7] }),
      bar(-0.12, 1.36, 0.14, 1.66, 0.045, -0.27, { hot: 1, ink: 0.5 }),
      ball([0.16, 1.69, -0.25], [0.05, 0.05, 0.05], null, skin),
      bar(0.18, 1.71, 0.3, 1.86, 0.01, -0.24, chalk),
      // what is on the board: a triangle, A + B
      bar(0.36, 1.46, 0.7, 1.46, 0.012, -0.35, { ...chalk, hot: 1 }),
      bar(0.36, 1.46, 0.53, 1.76, 0.012, -0.35, { ...chalk, hot: 1 }),
      bar(0.7, 1.46, 0.53, 1.76, 0.012, -0.35, { ...chalk, hot: 1 }),
      bar(0.36, 1.95, 0.44, 2.17, 0.012, -0.35, chalk),
      bar(0.52, 1.95, 0.44, 2.17, 0.012, -0.35, chalk),
      bar(0.4, 2.03, 0.48, 2.03, 0.01, -0.35, chalk),
      bar(0.58, 2.06, 0.7, 2.06, 0.011, -0.35, chalk),
      bar(0.64, 2.0, 0.64, 2.12, 0.011, -0.35, chalk),
      bar(0.78, 1.95, 0.78, 2.17, 0.012, -0.35, chalk),
      ...arc(0.78, 2.115, 0.08, 0.055, Math.PI / 2, -Math.PI / 2, 6, 0.011, -0.35, chalk),
      ...arc(0.78, 2.005, 0.1, 0.055, Math.PI / 2, -Math.PI / 2, 6, 0.011, -0.35, chalk),
      ...student(-1.13, -1, false),
      ...student(1.13, 1, true)
    ];
  },

  /* A digital marketing agency: one megaphone, and everything that flies out of it */
  megaphone: () => {
    const [lean, open] = [-1.2, -0.5];
    const way = [-Math.cos(open) * Math.sin(lean), Math.cos(lean), Math.sin(open) * Math.sin(lean)];
    const on = (t) => [-0.95 + way[0] * t, 0.98 + way[1] * t, -0.1 + way[2] * t];
    const rot = [0, open, lean];
    const cone = Array.from({ length: 22 }, (_, i) => {
      const r = 0.17 + 0.42 * (i / 21) ** 1.35;
      return cyl(on(0.32 + i * 0.046), [r, 0.026, r], rot, { ink: 0.12, shade: 0.85, soft: true });
    });
    const card = (x, y, w, h, turn, i) => {
      const act = [NOD, i * 1.9, y];
      return { act, base: box([x, y, 0.1], [w, h, 0.02], [0, 0, turn], { ink: 0.03, shade: 0.12, act }) };
    };
    const post = card(1.12, 2.12, 0.3, 0.33, -0.12, 0);
    const chart = card(-0.62, 2.12, 0.36, 0.27, 0.1, 1);
    const like = card(0.2, 2.32, 0.25, 0.14, 0.06, 2);
    const heart = (x, y, z, k, look) => [
      ball([x - 0.052 * k, y + 0.04 * k, z], [0.066 * k, 0.066 * k, 0.03], null, look),
      ball([x + 0.052 * k, y + 0.04 * k, z], [0.066 * k, 0.066 * k, 0.03], null, look),
      box([x, y - 0.012 * k, z], [0.068 * k, 0.068 * k, 0.022], [0, 0, Math.PI / 4], look)
    ];
    const red = { hot: RED, ink: 0.95, shade: 0.1, soft: true, dense: 1.6 };
    const mouth = on(1.31);
    return [
      // megaphone: grip, body, cone, rim
      cyl(on(0.1), [0.2, 0.2, 0.2], rot, { hot: 1, ink: 0.6, shade: 0.5 }),
      ball(on(-0.12), [0.13, 0.07, 0.13], rot, { ink: 0.85 }),
      ...cone,
      cyl(on(1.3), [0.62, 0.035, 0.62], rot, { hot: 1, ink: 0.85, shade: 0.2 }),
      cyl(on(1.335), [0.52, 0.012, 0.52], rot, { ink: 0.88, shade: 0, soft: true }),
      ball(on(1.34), [0.15, 0.1, 0.15], rot, { hot: 1, ink: 0.7, shade: 0.5 }),
      box([-0.72, 0.68, 0.02], [0.075, 0.27, 0.075], [0, open, -0.2], { ink: 0.65 }),
      box([-0.52, 0.72, 0.1], [0.05, 0.12, 0.05], [0, open, -0.2], { hot: 1, ink: 0.9 }),
      // the sound
      ...[0, 1, 2].flatMap((i) => arc(mouth[0] + 0.02, mouth[1] + 0.02, 0.72 + i * 0.15, 0.7 + i * 0.13, -0.5, 0.3, 9, 0.024 - i * 0.004, 0.5, { hot: 1, ink: 1, dense: 1.5, act: [NOD, 5 - i * 0.7, 1.2] })),
      // a post with a picture
      post.base,
      box([1.13, 2.2, 0.13], [0.24, 0.17, 0.01], [0, 0, -0.12], { hot: 1, ink: 0.5, act: post.act }),
      box([1.14, 1.96, 0.13], [0.12, 0.02, 0.01], [0, 0, -0.12], { ink: 1, dense: 1.5, act: post.act }),
      ...heart(0.93, 1.97, 0.14, 0.85, { ...red, act: post.act }),
      // a chart that goes up
      chart.base,
      ...[0.1, 0.16, 0.24, 0.36].map((h, i) => box([-0.87 + i * 0.155, 1.9 + h / 2 + i * 0.016, 0.13], [0.045, h / 2, 0.01], [0, 0, 0.1], { ink: 0.95, hot: i === 3 ? 1 : 0, dense: 1.5, act: chart.act })),
      // likes
      like.base,
      ...heart(0.08, 2.31, 0.14, 1.1, { ...red, act: like.act }),
      box([0.3, 2.33, 0.13], [0.09, 0.026, 0.01], [0, 0, 0.06], { ink: 1, dense: 1.5, act: like.act }),
      ...heart(1.55, 1.62, 0.2, 1.5, { ...red, act: [NOD, 4, 1.7] }),
      ...heart(-1.28, 1.86, 0.1, 1.15, { ...red, act: [NOD, 2.6, 1.8] }),
      // play button
      ball([1.4, 0.8, 0.2], [0.2, 0.2, 0.04], null, { ink: 0.9, act: [NOD, 1.1, 1] }),
      ...[0, 1, 2, 3, 4, 5].map((i) => box([1.34 + i * 0.024, 0.8, 0.26], [0.013, 0.095 - i * 0.0165, 0.01], null, { ink: 0, shade: 0, soft: true, act: [NOD, 1.1, 1] }))
    ];
  },

  printer: () => {
    const page = { act: [PRINT, 0, 1.0] };
    return [
      box([0, 0.5, 0], [1.05, 0.36, 0.5], null, { ink: 0.02, shade: 0.3 }),
      box([0, 0.93, -0.02], [0.92, 0.08, 0.42], null, { ink: 0.3, shade: 0.7 }),
      box([0, 0.12, 0.1], [1.12, 0.06, 0.56], null, { ink: 0.6 }),
      box([-0.12, 0.5, 0.52], [0.72, 0.035, 0.02], null, { ink: 0.9 }),
      ...[0.36, 0.3].map((y) => box([-0.12, y, 0.52], [0.72, 0.006, 0.01], null, { ink: 1, dense: 3 })),
      box([0.76, 0.66, 0.52], [0.2, 0.12, 0.02], null, { ink: 0.3 }),
      ...[0, 1, 2].map((i) => ball([0.66 + i * 0.1, 0.46, 0.52], [0.026, 0.026, 0.02], null, { ink: 1, soft: true, dense: 3 })),
      ball([0.76, 0.66, 0.55], [0.04, 0.04, 0.02], null, { hot: 1, ink: 1, soft: true, dense: 4 }),
      box([0, 1.58, -0.02], [0.62, 0.62, 0.012], [-0.08, 0, 0], { ink: 0.02, shade: 0.1, ...page }),
      ...[2.02, 1.9, 1.78].map((y, i) => box([-0.1 - i * 0.05, y, 0.02], [0.38 - i * 0.05, 0.028, 0.01], [-0.08, 0, 0], { ink: 0.95, dense: 1.5, ...page })),
      box([0, 1.4, 0.03], [0.48, 0.24, 0.01], [-0.08, 0, 0], { ink: 0.35, ...page }),
      ...[2, 3, 4, 5].map((hot, i) => ball([0, 1.32, 0.62], [0.14, 0.14, 0.14], null, { hot, ink: 0.8, shade: 0.4, ghost: true, act: [RUN, i * 0.13, 0], dense: 1.5 }))
    ];
  },

  aeroplane: () => {
    const lift = 0.14; // nose up
    const at = (x, y, z) => [x * Math.cos(lift) - y * Math.sin(lift), 1.36 + x * Math.sin(lift) + y * Math.cos(lift), z];
    const along = [0, 0, lift - Math.PI / 2];
    const fly = { act: [NOD, 0.6, 1.3] };
    const white = { ink: 0.1, shade: 0.8, ...fly };
    const wing = (x1, y1, x2, y2, thick, z, look) => {
      const [a, b] = [at(x1, y1, z), at(x2, y2, z)];
      return bar(a[0], a[1], b[0], b[1], thick, z, { ink: 0.5, ...fly, ...look });
    };
    const cloud = (x, y, s, phase) => [[0, 0, 0.3], [-0.26, -0.05, 0.2], [0.28, -0.04, 0.22], [0.52, -0.09, 0.13], [-0.48, -0.09, 0.13]].map(([dx, dy, r]) =>
      ball([x + dx * s, y + dy * s, 0.72], [r * s * 1.15, r * s * 0.8, r * s * 0.5], null, { ink: 0.04, shade: 0.55, act: [NOD, phase, y] }));
    return [
      cyl(at(0, 0, 0), [0.25, 1.0, 0.25], along, white),
      ball(at(1.0, 0, 0), [0.42, 0.25, 0.25], [0, 0, lift], white),
      ball(at(-1.0, 0.05, 0), [0.68, 0.2, 0.2], [0, 0, lift + 0.09], white),
      ...[0, 1, 2, 3, 4].map((i) => wing(-1.16 - i * 0.055, 0.14, -1.42 - i * 0.055, 0.82, 0.05, 0, { hot: 1, ink: 0.75 })),
      wing(-1.2, 0.08, -1.62, 0.0, 0.045, 0.24, { hot: 1 }),
      ...[0, 1, 2, 3].map((i) => wing(0.28 - i * 0.09, -0.12, -0.62 - i * 0.03, -0.46, 0.05, 0.42, {})),
      wing(-0.62, -0.46, -0.76, -0.2, 0.035, 0.46, { hot: 1, ink: 0.9 }),
      ball(at(0.24, -0.38, 0.5), [0.28, 0.16, 0.16], [0, 0, lift], { hot: 1, ink: 0.6, ...fly }),
      ...Array.from({ length: 13 }, (_, i) => ball(at(-0.8 + i * 0.13, 0.06, 0.25), [0.026, 0.034, 0.02], null, { ink: 1, soft: true, dense: 4, ...fly })),
      wing(1.1, 0.1, 1.24, 0.07, 0.035, 0.24, { ink: 1, dense: 2 }),
      ...cloud(-0.95, 0.42, 1, 1.2),
      ...cloud(0.8, 0.32, 1.25, 3.4),
      ...cloud(0.2, 2.2, 0.5, 5)
    ];
  },

  milkcan: () => {
    const tin = { ink: 0.08, shade: 0.8 };
    const milk = { ink: 0.03, shade: 0.4 };
    const drop = (x, y, r, phase) => ball([x, y, 0.5], [r * 0.8, r, r * 0.8], null, { hot: 1, ink: 0.5, act: [NOD, phase, y] });
    return [
      ball([0.1, 0.03, 0.1], [1.5, 0.05, 0.75], null, milk),
      cyl([-0.25, 0.75, 0], [0.62, 0.7, 0.62], null, tin),
      ball([-0.25, 1.45, 0], [0.62, 0.36, 0.62], null, tin),
      cyl([-0.25, 1.82, 0], [0.34, 0.18, 0.34], null, tin),
      ...[0.12, 1.4].map((y) => cyl([-0.25, y, 0], [0.645, 0.04, 0.645], null, { hot: 1, ink: 0.85 })),
      cyl([-0.25, 1.98, 0], [0.43, 0.045, 0.43], null, { ink: 0.8 }),
      ball([-0.25, 2.03, 0], [0.38, 0.16, 0.38], null, tin),
      cyl([-0.25, 2.22, 0], [0.09, 0.06, 0.09], null, { ink: 0.9 }),
      ...arc(-0.86, 1.52, 0.2, 0.24, Math.PI * 0.45, Math.PI * 1.5, 9, 0.04, 0, { ink: 0.9 }),
      ...arc(0.36, 1.52, 0.2, 0.24, Math.PI * 0.55, -Math.PI * 0.5, 9, 0.04, 0, { ink: 0.9 }),
      cyl([1.05, 0.4, 0.3], [0.25, 0.38, 0.25], null, milk),
      cyl([1.05, 0.76, 0.3], [0.265, 0.025, 0.265], null, { hot: 1, ink: 0.9 }),
      drop(0.72, 1.3, 0.09, 0.4), drop(1.08, 1.62, 0.12, 2), drop(1.38, 1.24, 0.07, 3.4)
    ];
  },

  bull: () => {
    const candles = [
      [-1.35, 0.55, 0.22, 0],
      [-0.9, 0.8, 0.26, 1],
      [-0.45, 0.98, 0.2, 0],
      [0, 1.35, 0.34, 1],
      [0.45, 1.62, 0.26, 1],
      [0.9, 1.72, 0.2, 0],
      [1.5, 2.12, 0.3, 1]
    ].flatMap(([x, y, h, hot]) => [box([x, y, -0.75], [0.12, h, 0.08], null, { hot: hot || RED, ink: 0.7 }), bar(x, y - h - 0.16, x, y + h + 0.16, 0.012, -0.75, { hot: hot || RED, ink: 1 })]);
    const head = { act: [NOD, 2.2, 0.95] };
    const dark = { ink: 0.3, shade: 0.75 };
    return [
      ...candles,
      ball([-0.12, 0.92, 0], [0.8, 0.4, 0.36], [0, 0, 0.08], dark),
      ball([0.34, 1.04, 0], [0.44, 0.44, 0.4], [0, 0, 0.2], dark),
      ball([0.86, 0.98, 0.06], [0.3, 0.3, 0.28], [0, 0, -0.3], { ...dark, ...head }),
      ball([1.1, 0.8, 0.12], [0.2, 0.2, 0.2], [0, 0, -0.5], { ink: 0.1, shade: 0.7, ...head }),
      ball([1.02, 1.02, 0.33], [0.035, 0.04, 0.03], null, { hot: 1, ink: 1, dense: 3, ...head }),
      ball([1.2, 0.8, 0.29], [0.03, 0.022, 0.02], null, { ink: 1, dense: 3, ...head }),
      ball([0.68, 1.08, 0.33], [0.16, 0.06, 0.05], [0, 0, 0.35], { ink: 0.75, ...head }),
      ...arc(1.0, 1.52, 0.4, 0.34, -Math.PI / 2, 0.45, 12, 0.062, 0.36, { hot: 1, ink: 1, shade: 0, taper: true, ghost: true, ...head }),
      ...arc(0.84, 1.52, 0.4, 0.34, -Math.PI / 2, -Math.PI - 0.45, 12, 0.062, 0.36, { hot: 1, ink: 1, shade: 0, taper: true, ghost: true, ...head }),
      ...[[-0.66, 0.16], [-0.42, -0.18], [0.34, 0.18], [0.6, -0.16]].flatMap(([x, z]) => [
        ball([x, 0.52, z], [0.15, 0.36, 0.15], null, dark),
        cyl([x, 0.22, z], [0.065, 0.2, 0.065], null, { ink: 0.45 }),
        cyl([x + 0.02, 0.04, z], [0.09, 0.04, 0.09], null, { ink: 1 })
      ]),
      ...arc(-0.98, 0.82, 0.24, 0.34, 0.95, 3.35, 10, 0.026, 0.05, { ink: 0.9, act: [TAIL, 0, -0.9] }),
      ball([-1.22, 0.66, 0.05], [0.06, 0.13, 0.06], [0, 0, 0.1], { ink: 1, act: [TAIL, 0, -0.9] })
    ];
  },

  desk: () => {
    const windows = [
      [-0.95, 1.86, 0.42, 0.3, 0.12, 0],
      [0.12, 2.1, 0.46, 0.3, -0.05, 1],
      [1.1, 1.8, 0.36, 0.28, -0.14, 0]
    ].flatMap(([x, y, w, h, lean, hot], i) => {
      const act = [NOD, i * 2 + 1, y];
      return [
        box([x, y, 0], [w, h, 0.02], [0, 0, lean], { ink: 0.03, shade: 0.15, act }),
        box([x - Math.sin(lean) * (h - 0.04), y + h - 0.045, 0.03], [w, 0.045, 0.012], [0, 0, lean], { ink: 0.85, hot, act }),
        box([x - w * 0.4, y - 0.06, 0.03], [w * 0.42, h * 0.42, 0.01], [0, 0, lean], { ink: 0.5, hot, act }),
        box([x + w * 0.45, y - 0.02, 0.03], [w * 0.32, 0.02, 0.01], [0, 0, lean], { ink: 0.95, act }),
        box([x + w * 0.45, y - 0.12, 0.03], [w * 0.32, 0.02, 0.01], [0, 0, lean], { ink: 0.95, act })
      ];
    });
    return [
      ...windows,
      box([-0.2, 0.05, 0.12], [0.98, 0.04, 0.5], null, { ink: 0.2 }),
      ...[0, 1, 2, 3].map((r) => box([-0.2, 0.1, -0.12 + r * 0.13], [0.78, 0.012, 0.04], null, { ink: 1 })),
      box([-0.2, 0.74, -0.36], [0.95, 0.62, 0.03], [-0.14, 0, 0], { ink: 0.6 }),
      box([-0.2, 0.75, -0.31], [0.87, 0.54, 0.02], [-0.14, 0, 0], { ink: 0.04, shade: 0.12 }),
      ...[0.95, 0.8, 0.65, 0.5].map((y, i) => box([-0.55 + (i % 2) * 0.1, y, -0.27], [0.3 - (i % 3) * 0.05, 0.025, 0.01], [-0.14, 0, 0], { ink: 0.95, dense: 1.4 })),
      box([0.28, 0.74, -0.27], [0.24, 0.27, 0.01], [-0.14, 0, 0], { hot: 1, ink: 0.55 }),
      cyl([1.2, 0.24, 0.3], [0.17, 0.24, 0.17], null, { hot: 1, ink: 0.4, stripes: 12 }),
      cyl([1.2, 0.49, 0.3], [0.19, 0.022, 0.19], null, { ink: 0.95 }),
      ...[-0.07, 0.07].map((x, i) => bar(1.2 + x, 0.56, 1.2 + x, 1.16, 0.014, 0.3, { ink: 0.9, dense: 2, act: [STEAM, i * 2.4, 0.5] }))
    ];
  },

  phone: () => {
    const tilt = [0, 0.28, 0];
    const on = (x, y, z) => [-0.5 + x * Math.cos(0.28) + z * Math.sin(0.28), y, z * Math.cos(0.28) - x * Math.sin(0.28)];
    const candles = [0.5, 0.62, 0.56, 0.74, 0.84, 0.78, 0.98].map((y, i) => box(on(-0.36 + i * 0.12, y + 0.42, 0.09), [0.034, 0.1, 0.01], tilt, { hot: i % 3 === 1 ? RED : 1, ink: 0.9, dense: 1.5 }));
    const bars = [0.14, 0.3, 0.52, 0.34, 0.68, 0.46, 0.24, 0.4, 0.16].map((h, i) => box([0.36 + i * 0.13, 1.2, 0.1], [0.036, h, 0.036], null, { hot: 1, ink: 0.7, act: [WAVEFORM, i * 0.8, 1.2], dense: 1.4 }));
    return [
      box([-0.5, 1.2, 0], [0.56, 1.14, 0.07], tilt, { ink: 0.03, shade: 0.45 }),
      box(on(0, 1.2, 0.08), [0.5, 1.07, 0.008], tilt, { ink: 0.02, shade: 0.08 }),
      box(on(0, 2.18, 0.09), [0.14, 0.03, 0.01], tilt, { ink: 1 }),
      box(on(-0.2, 2.0, 0.09), [0.22, 0.05, 0.01], tilt, { ink: 0.95 }),
      box(on(-0.28, 1.87, 0.09), [0.14, 0.022, 0.01], tilt, { ink: 0.7, hot: 1 }),
      ...candles,
      box(on(-0.23, 0.62, 0.09), [0.2, 0.07, 0.01], tilt, { hot: 1, ink: 0.85 }),
      box(on(0.23, 0.62, 0.09), [0.2, 0.07, 0.01], tilt, { hot: RED, ink: 0.85 }),
      ball(on(0, 0.33, 0.09), [0.1, 0.1, 0.02], tilt, { ink: 0.95, dense: 1.5 }),
      ...bars
    ];
  },

  /* The way into Work: three pictures on easels */
  gallery: () => [[-1.12, 0.9, 0.42, 0.32, 0], [0, 1.28, 0.56, 0.42, 1], [1.12, 0.9, 0.42, 0.32, 2]].flatMap(([x, y, w, h, n]) => {
    const z = n === 1 ? -0.2 : 0.15;
    const line = { ink: 0.95, dense: 1.6 };
    const art = [
      [ball([x + 0.02, y - 0.02, z + 0.06], [0.2, 0.2, 0.03], null, { hot: 1, ink: 0.7 }), box([x, y - 0.24, z + 0.06], [0.34, 0.014, 0.01], null, line)],
      [
        box([x, y + 0.29, z + 0.06], [0.46, 0.035, 0.01], null, { hot: 1, ink: 0.9 }),
        box([x - 0.23, y - 0.06, z + 0.06], [0.2, 0.22, 0.01], null, { ink: 0.55 }),
        ...[0.1, -0.02, -0.14].map((d, i) => box([x + 0.24, y + d, z + 0.06], [0.2 - i * 0.04, 0.02, 0.01], null, line))
      ],
      [0.1, 0.18, 0.13, 0.26].map((b, i) => box([x - 0.24 + i * 0.16, y - 0.2 + b, z + 0.06], [0.05, b, 0.01], null, { hot: i === 3 ? 1 : 0, ink: 0.85 }))
    ][n];
    return [
      box([x, y, z], [w, h, 0.03], null, { ink: 0.02, shade: 0.1 }),
      ...[-1, 1].flatMap((s) => [
        box([x, y + s * h, z + 0.02], [w + 0.05, 0.04, 0.05], null, { ink: 0.85 }),
        box([x + s * w, y, z + 0.02], [0.04, h, 0.05], null, { ink: 0.85 }),
        bar(x + s * 0.08, y + h + 0.16, x + s * (w * 0.85), 0.02, 0.026, z - 0.12, { ink: 0.7 })
      ]),
      box([x, y - h - 0.07, z + 0.09], [w * 0.8, 0.025, 0.06], null, { ink: 0.6 }),
      ...art
    ];
  }),

  /* Better Life: a watch with a heart that beats inside a ring that fills */
  watch: () => {
    const beat = { act: [NOD, 0.4, 1.3] };
    const red = { hot: RED, ink: 0.95, shade: 0.1, soft: true, dense: 1.6, ...beat };
    return [
      ...[-1, 1].flatMap((s) => [0, 1, 2, 3, 4].map((i) => box([0, 1.25 + s * (0.72 + i * 0.105), -0.05 - i * i * 0.028], [0.36 - i * 0.022, 0.058, 0.035], [s * i * -0.12, 0, 0], { ink: 0.3, shade: 0.6 }))),
      box([0, 1.25, 0], [0.66, 0.68, 0.13], null, { ink: 0.35, shade: 0.7 }),
      box([0, 1.25, 0.15], [0.59, 0.61, 0.02], null, { ink: 0.02, shade: 0.06 }),
      cyl([0.71, 1.4, 0], [0.06, 0.09, 0.07], null, { hot: 1, ink: 0.8 }),
      ...arc(0, 1.25, 0.44, 0.44, 0, Math.PI * 2, 34, 0.012, 0.18, { ink: 0.8, dense: 1.6 }),
      ...arc(0, 1.25, 0.44, 0.44, Math.PI / 2, -Math.PI, 28, 0.045, 0.2, { hot: 1, ink: 0.95, soft: true }),
      ...[-1, 1].map((s) => ball([s * 0.085, 1.3, 0.21], [0.11, 0.11, 0.03], null, red)),
      box([0, 1.21, 0.21], [0.112, 0.112, 0.022], [0, 0, Math.PI / 4], red),
      // the pulse runs out of the watch on both sides
      ...[[-1.6, 1.25, -1.28, 1.25], [-1.28, 1.25, -1.18, 1.5], [-1.18, 1.5, -1.05, 0.98], [-1.05, 0.98, -0.96, 1.25], [-0.96, 1.25, -0.82, 1.25], [0.86, 1.25, 1.0, 1.25], [1.0, 1.25, 1.1, 1.62], [1.1, 1.62, 1.24, 0.9], [1.24, 0.9, 1.33, 1.25], [1.33, 1.25, 1.62, 1.25]].map(([a, b, c, d]) => bar(a, b, c, d, 0.024, 0, { hot: 1, ink: 1, dense: 1.5 }))
    ];
  },

  /* Roomantique: a Dhokra camel, wound from thin metal wire */
  camel: () => {
    const wire = { ink: 0.12, shade: 0.75, stripes: 60 };
    const nod = { act: [NOD, 1.4, 1.9] };
    const leg = (x, z) => [
      ball([x, 0.72, z], [0.12, 0.3, 0.12], null, { ...wire, stripes: 22 }),
      cyl([x, 0.33, z], [0.06, 0.3, 0.06], null, { ...wire, stripes: 22 }),
      ball([x + 0.03, 0.05, z], [0.12, 0.06, 0.1], null, { ink: 0.75 }),
      cyl([x, 0.2, z], [0.075, 0.025, 0.075], null, { hot: 1, ink: 0.9 })
    ];
    return [
      ball([-0.15, 1.08, 0], [0.74, 0.34, 0.32], null, { ...wire, stripes: 17 }),
      ball([-0.2, 1.42, 0], [0.3, 0.36, 0.24], null, { ...wire, stripes: 14 }),
      // the blanket and its bells
      box([-0.2, 1.2, 0.31], [0.28, 0.22, 0.02], null, { hot: 1, ink: 0.45 }),
      ...[-0.2, 0, 0.2].map((d) => ball([-0.2 + d, 0.93, 0.36], [0.045, 0.055, 0.045], null, { hot: 1, ink: 0.9 })),
      ...arc(-0.2, 1.2, 0.12, 0.12, 0, 6.3, 14, 0.014, 0.35, { ink: 1, dense: 2 }),
      // neck: a line of rings
      ...Array.from({ length: 13 }, (_, i) => {
        const t = i / 12;
        return ball([0.52 + 0.42 * t + 0.12 * Math.sin(t * 3.1), 1.0 + 0.92 * t * t + 0.12 * t, 0.02], [0.15 - 0.045 * t, 0.075, 0.14 - 0.04 * t], [0, 0, -0.7 + t * 0.8], { ink: i % 3 ? 0.12 : 0.8, shade: 0.7, hot: i % 3 ? 0 : 1 });
      }),
      ball([1.06, 2.1, 0.02], [0.2, 0.14, 0.13], [0, 0, -0.12], { ink: 0.15, shade: 0.75, ...nod }),
      ball([1.27, 2.03, 0.02], [0.13, 0.085, 0.09], [0, 0, -0.15], { ink: 0.2, shade: 0.75, ...nod }),
      ball([1.08, 2.13, 0.15], [0.026, 0.03, 0.02], null, { ink: 1, soft: true, dense: 4, ...nod }),
      ...[-0.05, 0.08].map((z) => ball([0.92, 2.25, z], [0.04, 0.09, 0.03], [0, 0, 0.35], { ink: 0.7, ...nod })),
      ...[[-0.68, 0.17], [-0.48, -0.16], [0.26, 0.17], [0.44, -0.16]].flatMap(([x, z]) => leg(x, z)),
      ...arc(-0.94, 0.9, 0.12, 0.3, 1.2, 3.3, 8, 0.024, 0, { ink: 0.9, act: [TAIL, 0, -0.85] })
    ];
  },

  /* Wardrobe: the clothes on the rail are the bars of a sales chart */
  rail: () => {
    const top = 2.12;
    return [
      ...[-1.38, 1.38].flatMap((x) => [
        cyl([x, 1.1, 0], [0.035, 1.05, 0.035], null, { ink: 0.75 }),
        box([x, 0.09, 0], [0.04, 0.035, 0.4], null, { ink: 0.8 }),
        ...[-0.36, 0.36].map((z) => ball([x, 0.04, z], [0.05, 0.05, 0.05], null, { ink: 1 }))
      ]),
      bar(-1.46, top, 1.46, top, 0.035, 0, { ink: 0.85 }),
      bar(-1.38, 0.2, 1.38, 0.2, 0.022, 0, { ink: 0.7 }),
      ...[0.38, 0.6, 0.48, 0.82, 0.68, 1.1].flatMap((len, i) => {
        const x = -1.02 + i * 0.41;
        const act = [NOD, i * 1.1, 1.4];
        const hot = i === 5 ? 1 : 0;
        const y = top - 0.36;
        const look = { hot, ink: i % 2 || hot ? 0.45 : 0.08, shade: 0.6, act, ...(i === 2 ? { stripes: 34 } : {}) };
        return [
          ...arc(x, top + 0.03, 0.045, 0.05, -0.6, 3.6, 6, 0.011, 0.05, { ink: 1, dense: 2, act }),
          bar(x, top - 0.02, x, top - 0.13, 0.01, 0.04, { ink: 1, dense: 2, act }),
          ...[-1, 1].map((s) => bar(x, top - 0.13, x + s * 0.17, y + 0.09, 0.016, 0.04, { ink: 0.95, act })),
          ...[-1, 1].map((s) => box([x + s * 0.155, y - 0.06, 0.05], [0.045, 0.15, 0.07], [0, 0, s * 0.28], look)),
          box([x, y + 0.09 - len / 2, 0.05], [0.13, len / 2, 0.09], null, look),
          box([x, y + 0.09 - len, 0.05], [0.145, 0.02, 0.1], null, { hot, ink: 0.95, act })
        ];
      })
    ];
  },

  /* Bandra Streets: a loud shirt in front of a quiet skyline */
  shirt: () => {
    const sway = { act: [NOD, 1, 1.4] };
    const cloth = { ink: 0.03, shade: 0.4, ...sway };
    const seam = { ink: 1, dense: 1.6, ...sway };
    const city = [[-1.45, 0.62, 0.17], [-1.08, 1.0, 0.16], [-0.72, 0.74, 0.17], [0.76, 0.86, 0.17], [1.12, 1.14, 0.15], [1.46, 0.6, 0.16]].flatMap(([x, h, w]) => [
      box([x, h, -0.6], [w, h, 0.12], null, { ink: 0.16, shade: 0.25 }),
      ...Array.from({ length: Math.floor(h * 5) }, (_, r) => [-0.07, 0.07].map((d) => box([x + d, 0.22 + r * 0.36, -0.47], [0.032, 0.055, 0.005], null, { ink: 0.85, dense: 1.4 }))).flat()
    ]);
    const print = [[-0.3, 1.72], [0.3, 1.6], [-0.36, 1.22], [0.34, 1.1], [-0.2, 0.8], [0.24, 0.72], [-0.44, 0.62], [-0.14, 1.46], [0.45, 1.36]];
    return [
      ...city,
      box([0, 1.2, 0.05], [0.56, 0.74, 0.1], null, cloth),
      ...[-1, 1].flatMap((s) => [
        box([s * 0.7, 1.64, 0.04], [0.27, 0.2, 0.09], [0, 0, s * -0.72], cloth),
        box([s * 0.87, 1.42, 0.05], [0.025, 0.2, 0.1], [0, 0, s * -0.72], { ...seam, hot: 1 }),
        box([s * 0.13, 1.93, 0.13], [0.15, 0.05, 0.05], [0, 0, s * 0.55], { hot: 1, ink: 0.8, ...sway })
      ]),
      box([0, 1.16, 0.17], [0.012, 0.7, 0.01], null, seam),
      ...[1.7, 1.42, 1.14, 0.86, 0.58].map((y) => ball([0.045, y, 0.18], [0.024, 0.024, 0.015], null, { ...seam, soft: true, dense: 4 })),
      box([0, 0.47, 0.06], [0.57, 0.02, 0.11], null, seam),
      // the print: flowers with five petals
      ...print.flatMap(([x, y], i) => [
        ...[0, 1, 2, 3, 4].map((k) => ball([x + Math.cos(k * 1.257 + i) * 0.072, y + Math.sin(k * 1.257 + i) * 0.072, 0.165], [0.046, 0.046, 0.012], null, { hot: i % 3 === 1 ? RED : 1, ink: 0.85, soft: true, dense: 1.4, ...sway })),
        ball([x, y, 0.18], [0.03, 0.03, 0.012], null, { ink: 1, soft: true, dense: 3, ...sway })
      ]),
      ...arc(0, 2.17, 0.08, 0.08, -0.9, 3.4, 9, 0.016, 0.05, { ink: 1, dense: 2, ...sway })
    ];
  },

  /* 1 Click Capital: one click, and the coins stack up */
  coins: () => {
    const stack = (x, n, z, last) => Array.from({ length: n }, (_, i) => [
      cyl([x + Math.sin(i * 2.1) * 0.012, 0.07 + i * 0.13, z], [0.27, 0.052, 0.27], null, { ink: 0.06, shade: 0.65 }),
      cyl([x + Math.sin(i * 2.1) * 0.012, 0.07 + i * 0.13, z], [0.274, 0.012, 0.274], null, { hot: last ? 1 : 0, ink: 0.95 })
    ]).flat();
    const press = { act: [NOD, 0, 1.2] };
    // the pointer: its outline, filled with rows
    const tip = [-0.98, 1.72];
    const rows = Array.from({ length: 30 }, (_, i) => {
      const t = i / 29;
      const wide = t < 0.72 ? t * 0.62 : Math.max(0.02, 0.446 - (t - 0.72) * 1.55);
      return box([tip[0] + wide / 2 + 0.01, tip[1] - t * 0.78, 0.42], [wide / 2 + 0.008, 0.0145, 0.05], null, { ink: 0.9, shade: 0, soft: true, ...press });
    });
    return [
      ...stack(0.05, 4, -0.05), ...stack(0.68, 8, -0.15), ...stack(1.3, 13, -0.05, true),
      // the button
      box([-1.0, 1.66, 0.05], [0.56, 0.2, 0.09], null, { hot: 1, ink: 0.55, shade: 0.4 }),
      ...[-1, 1].map((s) => cyl([-1.0 + s * 0.56, 1.66, 0.05], [0.2, 0.09, 0.2], [Math.PI / 2, 0, 0], { hot: 1, ink: 0.55, shade: 0.4 })),
      ...rows,
      box([tip[0] + 0.27, tip[1] - 0.83, 0.42], [0.052, 0.16, 0.05], [0, 0, 0.42], { ink: 0.9, shade: 0, ...press }),
      // the click
      ...[0.5, 1.05, 1.6, 2.15, 2.7].map((a) => bar(-1 + Math.cos(a) * 0.62, 1.8 + Math.sin(a) * 0.26, -1 + Math.cos(a) * 0.8, 1.8 + Math.sin(a) * 0.46, 0.02, 0.05, { ink: 1, dense: 1.6, ...press })),
      // a coin on its way
      cyl([1.3, 2.06, 0], [0.24, 0.045, 0.24], [1.25, 0, 0.2], { hot: 1, ink: 0.4, shade: 0.5, act: [NOD, 2.2, 2] })
    ];
  },

  /* Shashank Mani: a lectern with microphones, and flags in the crowd */
  stage: () => {
    const flag = (x, h, phase) => [
      cyl([x, h / 2, -0.35], [0.022, h / 2, 0.022], null, { ink: 0.85 }),
      ...[0, 1, 2].map((i) => box([x + 0.31, h - 0.09 - i * 0.14, -0.35], [0.3, 0.068, 0.012], null, { ink: 0.12, shade: 0.3, soft: true, act: [NOD, phase, 1] }))
    ];
    const mic = (x, lean) => [
      bar(x, 1.42, x + lean, 1.74, 0.018, 0.18, { ink: 0.95, dense: 1.4 }),
      ball([x + lean * 1.2, 1.82, 0.2], [0.075, 0.1, 0.075], [0, 0, -lean], { ink: 0.7, shade: 0.4 }),
      cyl([x + lean * 1.1, 1.75, 0.2], [0.06, 0.02, 0.06], [0, 0, -lean], { hot: 1, ink: 1 })
    ];
    return [
      box([0, 0.06, 0], [1.1, 0.06, 0.5], null, { ink: 0.5 }),
      box([0, 0.72, 0], [0.42, 0.6, 0.26], null, { ink: 0.05, shade: 0.4 }),
      box([0, 1.37, 0.06], [0.56, 0.05, 0.34], [0.22, 0, 0], { ink: 0.75 }),
      ball([0, 0.84, 0.27], [0.19, 0.19, 0.02], null, { hot: 1, ink: 0.7 }),
      ...[0.5, 0.42].map((y, i) => box([0, y, 0.27], [0.26 - i * 0.08, 0.018, 0.01], null, { ink: 0.95, dense: 1.6 })),
      ...mic(-0.2, -0.1), ...mic(0, 0), ...mic(0.2, 0.1),
      // the words reach out to both sides
      ...[0, 1, 2].flatMap((i) => [
        ...arc(0, 1.86, 0.36 + i * 0.15, 0.36 + i * 0.13, -0.45, 0.6, 8, 0.02, 0.2, { hot: 1, ink: 1, dense: 1.4, act: [NOD, 5 - i * 0.7, 1.8] }),
        ...arc(0, 1.86, 0.36 + i * 0.15, 0.36 + i * 0.13, Math.PI - 0.6, Math.PI + 0.45, 8, 0.02, 0.2, { hot: 1, ink: 1, dense: 1.4, act: [NOD, 5 - i * 0.7, 1.8] })
      ]),
      ...flag(-1.55, 1.75, 0.5), ...flag(0.98, 1.95, 2), // plain on purpose: no party
      // the people in front
      ...[-1.35, -0.92, 0.92, 1.35].flatMap((x, i) => [
        ball([x, 0.62, 0.3], [0.13, 0.14, 0.13], null, { ink: 0.25, shade: 0.7, act: [NOD, i * 1.7, 0.6] }),
        ball([x, 0.2, 0.3], [0.2, 0.3, 0.16], null, { hot: i % 2 ? 1 : 0, ink: 0.2, shade: 0.7, act: [NOD, i * 1.7, 0.6] })
      ])
    ];
  },

  /* Neko: a cat in a hoodie */
  cat: () => {
    const fur = { ink: 0.1, shade: 0.85 };
    const nod = { act: [NOD, 0.6, 1.8] };
    const dark = { ink: 1, soft: true, dense: 3, ...nod };
    const y = 1.68;
    return [
      // hoodie, sleeves and paws
      ball([0, 0.72, 0], [0.56, 0.7, 0.44], null, { hot: 1, ink: 0.18, shade: 0.7 }),
      ball([0, 1.24, 0.06], [0.42, 0.14, 0.36], null, { hot: 1, ink: 0.6, shade: 0.4 }),
      ...[-1, 1].flatMap((s) => [
        ball([s * 0.22, 0.42, 0.36], [0.13, 0.36, 0.14], [0, 0, s * 0.06], { hot: 1, ink: 0.35, shade: 0.7 }),
        ball([s * 0.21, 0.07, 0.46], [0.15, 0.08, 0.15], null, fur),
        ball([s * 0.52, 0.12, 0.12], [0.24, 0.13, 0.28], null, fur),
        bar(s * 0.09, 1.16, s * 0.1, 0.86, 0.014, 0.46, { ink: 1, dense: 2 })
      ]),
      // head and ears
      ball([0, y, 0.08], [0.56, 0.45, 0.42], null, { ...fur, ...nod }),
      ...[-1, 1].flatMap((s) => [
        ...[0, 1, 2, 3, 4, 5, 6].map((i) => box([s * (0.36 + i * 0.018), y + 0.3 + i * 0.05, 0.06], [0.17 - i * 0.024, 0.027, 0.06], null, { ink: 0.75, shade: 0.2, soft: true, ...nod })),
        ball([s * 0.21, y + 0.03, 0.46], [0.085, 0.105, 0.03], null, { hot: 1, ink: 0.7, soft: true, dense: 1.6, ...nod }),
        ball([s * 0.21, y + 0.03, 0.5], [0.024, 0.088, 0.02], null, dark),
        ...[-0.05, 0.02, 0.09].map((d) => bar(s * 0.3, y - 0.14 + d * 0.5, s * 0.78, y - 0.16 + d * 1.6, 0.008, 0.42, { ink: 1, dense: 3, ...nod })),
        ...arc(s * 0.055, y - 0.17, 0.055, 0.045, Math.PI, Math.PI * 2, 5, 0.011, 0.5, dark)
      ]),
      ball([0, y - 0.1, 0.5], [0.042, 0.03, 0.03], null, { hot: RED, ink: 1, dense: 3, ...nod }),
      ...[-0.12, 0, 0.12].map((x) => box([x, y + 0.32, 0.38], [0.02, 0.075, 0.03], [-0.5, 0, 0], { ink: 0.9, ...nod })),
      // tail
      ...arc(-0.75, 0.62, 0.36, 0.5, -Math.PI / 2 + 0.3, -Math.PI * 1.35, 16, 0.07, -0.1, { ink: 0.35, shade: 0.7, act: [TAIL, 0, -0.5] })
    ];
  }
};

self.onmessage = ({ data: { name, figure, count, night } }) => {
  const f = sample((FIGURES[figure] || FIGURES.desk)(), count, night);
  self.postMessage({ name, ...f }, [f.pos.buffer, f.tone.buffer, f.hot.buffer, f.act.buffer]);
};
