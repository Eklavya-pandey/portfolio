/**
 * Builds the figures out of simple solids and samples them into dots, away from the main thread.
 * Each dot: pos (xyz), tone (0–1), hot (0 plain, 1 accent, 2–5 print colours), act (how it moves: kind, phase, pivot).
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

const DENSITY = 30000; // tries per square unit
const LIGHT = norm([-0.55, 0.75, 0.6]);

function sample(list, count) {
  const parts = list.map((p) => ({ ...p, m: rotation(p.rot) }));
  const areas = parts.map(({ kind, r, dense }) => (r[0] * r[1] + r[1] * r[2] + r[0] * r[2]) * (kind === 'box' ? 8 : 4.2) * (dense || 1));
  const sum = areas.reduce((a, b) => a + b, 0);
  const out = { pos: new Float32Array(count * 3), tone: new Float32Array(count), hot: new Float32Array(count), act: new Float32Array(count * 3) };
  let i = 0;
  // Even density: darker means more dots, and what is left over hides behind other dots
  const tries = sum * DENSITY * (count / 130000);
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
    const dark = 1 - Math.max(0, wn[0] * LIGHT[0] + wn[1] * LIGHT[1] + wn[2] * LIGHT[2]);
    let ink = (q.ink ?? 0.06) + dark ** 1.7 * (q.shade ?? 0.75);
    if (q.kind !== 'box' && wn[2] < 0.26) edge = 1;
    if (q.stripes && Math.sin(local[1] * q.stripes) > 0.35) ink += 0.45;
    if (q.lines && Math.sin(local[1] * q.lines) > 0.5 && Math.abs(local[0]) < 0.78) ink += 0.7;
    ink = Math.max(ink, edge * 0.9);
    if (Math.random() > ink || (!q.ghost && hit(w, q, parts))) continue;
    out.pos.set(w, i * 3);
    out.tone[i] = 0.7 + Math.random() * 0.3;
    out.hot[i] = q.hot || 0;
    if (q.act) out.act.set(q.act, i * 3);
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

  pigeon: () => {
    const head = { act: [NOD, 0, 1.3] };
    return [
      box([0.02, 0.1, 0], [0.92, 0.1, 0.42], [0, 0.12, 0], { ink: 0.05 }),
      box([-0.06, 0.29, 0], [0.8, 0.085, 0.38], [0, -0.16, 0], { ink: 0.6 }),
      box([0.05, 0.455, 0], [0.7, 0.075, 0.36], [0, 0.2, 0], { hot: 1, ink: 0.55 }),
      cyl([-0.14, 0.62, 0.1], [0.026, 0.12, 0.026], null, { hot: 1, ink: 0.9 }),
      cyl([0.16, 0.62, 0.1], [0.026, 0.12, 0.026], null, { hot: 1, ink: 0.9 }),
      ball([-0.02, 1.08, 0], [0.64, 0.42, 0.42], [0, 0, 0.38], { shade: 0.8 }),
      ball([-0.72, 0.84, -0.04], [0.38, 0.09, 0.2], [0, 0, 0.5], { ink: 0.5 }),
      ball([-0.14, 1.08, 0.33], [0.46, 0.24, 0.16], [0, 0, 0.42], { ink: 0.12, stripes: 9 }),
      ball([0.36, 1.42, 0.02], [0.23, 0.34, 0.24], [0, 0, -0.3], { ink: 0.4, shade: 0.5, ...head }),
      ball([0.45, 1.74, 0.04], [0.27, 0.26, 0.26], null, { ...head }),
      ball([0.77, 1.69, 0.08], [0.16, 0.06, 0.07], [0, 0, -0.18], { hot: 1, ink: 0.9, ...head }),
      ball([0.55, 1.79, 0.26], [0.08, 0.08, 0.05], null, { ink: 0, shade: 0.05, ...head }),
      ball([0.58, 1.79, 0.31], [0.036, 0.04, 0.03], null, { ink: 1, ...head }),
      box([0.43, 1.97, 0.02], [0.2, 0.07, 0.18], [0.12, 0, 0.06], { ink: 0.85, ...head }),
      box([0.43, 2.07, 0.02], [0.4, 0.022, 0.32], [0.5, 0.6, 0.05], { ink: 0.7, ...head }),
      cyl([0.02, 1.92, 0.24], [0.012, 0.14, 0.012], null, { hot: 1, ink: 1, dense: 2, ...head }),
      ball([0.02, 1.75, 0.24], [0.04, 0.075, 0.04], null, { hot: 1, ink: 1, ...head })
    ];
  },

  kites: () => {
    const cloud = [
      [0, 0.42, 0, 0.62, 0.36],
      [-0.62, 0.32, 0, 0.42, 0.26],
      [0.64, 0.32, 0, 0.44, 0.27],
      [-0.3, 0.6, -0.05, 0.36, 0.28],
      [0.34, 0.58, 0.02, 0.36, 0.27],
      [-1.02, 0.24, 0, 0.26, 0.16],
      [1.04, 0.24, 0, 0.26, 0.16]
    ].map(([x, y, z, rx, ry]) => ball([x, y, z], [rx, ry, 0.36], null, { shade: 0.7 }));
    const kites = [
      [-1.25, 1.62, 0.28, 0.2, 1],
      [-0.62, 2.12, 0.3, -0.15, 0],
      [0.05, 1.66, 0.26, 0.12, 1],
      [0.62, 2.2, 0.3, 0.1, 0],
      [1.25, 1.7, 0.3, -0.25, 1]
    ].flatMap(([x, y, s, lean, hot], i) => {
      const act = [WIND, i * 1.7, 0.7];
      const z = 0.1 + (i % 2) * 0.1;
      const look = { hot, act, shade: 0.4 };
      return [
        box([x, y, z], [s * 0.72, s * 0.72, 0.012], [0, 0, Math.PI / 4 + lean], { ink: hot ? 0.55 : 0.28, ...look }),
        bar(x + Math.sin(lean) * s, y - Math.cos(lean) * s, x - Math.sin(lean) * s, y + Math.cos(lean) * s, 0.012, z + 0.03, { act, ink: 1, dense: 1.6 }),
        ...arc(x + Math.sin(lean) * s * 0.35, y - s * 0.32, s * 0.88, s * 0.62, 0.15, Math.PI - 0.15, 7, 0.01, z + 0.03, { act, ink: 1, dense: 1.6 }),
        box([x + Math.sin(lean) * s * 1.12, y - s * 1.14, z], [0.07, 0.07, 0.01], [0, 0, 0.1 + lean], { ink: 0.9, act }),
        bar(x + Math.sin(lean) * s, y - s * 1.1, x * 0.28, 0.78, 0.007, z - 0.02, { act, ink: 1, dense: 2.2 })
      ];
    });
    return [...cloud, ...kites];
  },

  printer: () => {
    const page = { act: [PRINT, 0, 1.0] };
    return [
      box([0, 0.5, 0], [1.05, 0.36, 0.5], null, { shade: 0.6 }),
      box([0, 0.93, -0.02], [0.92, 0.08, 0.42], null, { ink: 0.55 }),
      box([0, 0.12, 0.1], [1.12, 0.06, 0.56], null, { ink: 0.8 }),
      box([0.66, 0.62, 0.52], [0.24, 0.1, 0.02], null, { ink: 0.75 }),
      ball([0.52, 0.62, 0.55], [0.032, 0.032, 0.02], null, { hot: 1, ink: 1, dense: 2 }),
      box([0, 1.58, -0.02], [0.62, 0.62, 0.012], [-0.08, 0, 0], { ink: 0.02, shade: 0.1, ...page }),
      ...[2.02, 1.9, 1.78].map((y, i) => box([-0.1 - i * 0.05, y, 0.02], [0.38 - i * 0.05, 0.028, 0.01], [-0.08, 0, 0], { ink: 0.95, dense: 1.5, ...page })),
      box([0, 1.4, 0.03], [0.48, 0.24, 0.01], [-0.08, 0, 0], { ink: 0.35, ...page }),
      ...[2, 3, 4, 5].map((hot, i) => ball([0, 1.32, 0.62], [0.14, 0.14, 0.14], null, { hot, ink: 0.8, shade: 0.4, ghost: true, act: [RUN, i * 0.13, 0], dense: 1.5 }))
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
    ].flatMap(([x, y, h, hot]) => [box([x, y, -0.75], [0.12, h, 0.08], null, { hot, ink: hot ? 0.7 : 0.25 }), bar(x, y - h - 0.16, x, y + h + 0.16, 0.012, -0.75, { hot, ink: 1 })]);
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
    const candles = [0.5, 0.62, 0.56, 0.74, 0.84, 0.78, 0.98].map((y, i) => box(on(-0.36 + i * 0.12, y + 0.42, 0.09), [0.034, 0.1, 0.01], tilt, { hot: i % 3 === 1 ? 0 : 1, ink: 0.9, dense: 1.5 }));
    const bars = [0.14, 0.3, 0.52, 0.34, 0.68, 0.46, 0.24, 0.4, 0.16].map((h, i) => box([0.36 + i * 0.13, 1.2, 0.1], [0.036, h, 0.036], null, { hot: 1, ink: 0.7, act: [WAVEFORM, i * 0.8, 1.2], dense: 1.4 }));
    return [
      box([-0.5, 1.2, 0], [0.56, 1.14, 0.07], tilt, { ink: 0.03, shade: 0.45 }),
      box(on(0, 1.2, 0.08), [0.5, 1.07, 0.008], tilt, { ink: 0.02, shade: 0.08 }),
      box(on(0, 2.18, 0.09), [0.14, 0.03, 0.01], tilt, { ink: 1 }),
      box(on(-0.2, 2.0, 0.09), [0.22, 0.05, 0.01], tilt, { ink: 0.95 }),
      box(on(-0.28, 1.87, 0.09), [0.14, 0.022, 0.01], tilt, { ink: 0.7, hot: 1 }),
      ...candles,
      box(on(-0.23, 0.62, 0.09), [0.2, 0.07, 0.01], tilt, { hot: 1, ink: 0.85 }),
      box(on(0.23, 0.62, 0.09), [0.2, 0.07, 0.01], tilt, { ink: 0.85 }),
      ball(on(0, 0.33, 0.09), [0.1, 0.1, 0.02], tilt, { ink: 0.95, dense: 1.5 }),
      ...bars
    ];
  }
};

self.onmessage = ({ data: { name, count } }) => {
  const f = sample(FIGURES[name](), count);
  self.postMessage({ name, ...f }, [f.pos.buffer, f.tone.buffer, f.hot.buffer, f.act.buffer]);
};
