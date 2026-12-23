/**
 * Solid 3D letters, traced from the web font, so no separate 3D font file is needed.
 */
import { EdgesGeometry, ExtrudeGeometry, Path, Shape, ShapeUtils, Vector2 } from 'three';
import { toCreasedNormals } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const SIZE = 260;
const cache = new Map();

/* Drop points that sit on a straight line */
function simplify(pts, tolerance) {
  if (pts.length < 3) return pts;
  const [a, b] = [pts[0], pts[pts.length - 1]];
  const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  let far = 0;
  let at = 0;
  for (let i = 1; i < pts.length - 1; i += 1) {
    const p = pts[i];
    const dist = Math.abs((b.x - a.x) * (a.y - p.y) - (a.x - p.x) * (b.y - a.y)) / len;
    if (dist > far) [far, at] = [dist, i];
  }
  if (far < tolerance) return [a, b];
  return [...simplify(pts.slice(0, at + 1), tolerance).slice(0, -1), ...simplify(pts.slice(at), tolerance)];
}

function trace(alpha, w, h) {
  const v = (x, y) => alpha[(y * w + x) * 4 + 3] / 255 - 0.5;
  const next = new Map();
  const points = new Map();
  for (let y = 0; y < h - 1; y += 1) {
    for (let x = 0; x < w - 1; x += 1) {
      const c = [v(x, y), v(x + 1, y), v(x + 1, y + 1), v(x, y + 1)];
      const code = c.reduce((s, q, i) => s + (q > 0 ? 1 << i : 0), 0);
      if (code === 0 || code === 15) continue;
      const cut = (i) => {
        const a = c[i];
        const t = a / (a - c[(i + 1) % 4]);
        const key = [`h${x},${y}`, `v${x + 1},${y}`, `h${x},${y + 1}`, `v${x},${y}`][i];
        const at = [[x + t, y], [x + 1, y + t], [x + 1 - t, y + 1], [x, y + 1 - t]][i];
        points.set(key, new Vector2(at[0], h - at[1]));
        return key;
      };
      // Walk with the ink on one side, so outlines and holes turn opposite ways
      for (let i = 0; i < 4; i += 1) {
        if (c[i] > 0 && c[(i + 1) % 4] <= 0) {
          let j = (i + 3) % 4;
          while (!(c[j] <= 0 && c[(j + 1) % 4] > 0)) j = (j + 3) % 4;
          next.set(cut(i), cut(j));
        }
      }
    }
  }
  const loops = [];
  while (next.size) {
    const [start] = next.keys();
    const loop = [];
    let key = start;
    while (next.has(key)) {
      loop.push(points.get(key));
      const to = next.get(key);
      next.delete(key);
      key = to;
    }
    if (loop.length > 8) {
      const half = loop.length >> 1;
      loops.push([
        ...simplify(loop.slice(0, half + 1), 0.32).slice(0, -1),
        ...simplify([...loop.slice(half), loop[0]], 0.32).slice(0, -1)
      ]);
    }
  }
  return loops;
}

/* Returns { geometry, edges, width }; one unit is the height of a capital */
export function makeLetter(char, family) {
  if (cache.has(char)) return cache.get(char);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const font = `800 ${SIZE}px ${family}`;
  ctx.font = font;
  const width = Math.ceil(ctx.measureText(char).width);
  canvas.width = width + 20;
  canvas.height = SIZE * 1.5;
  ctx.font = font;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(char, 10, SIZE * 1.2);
  const loops = trace(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height);
  const cap = ctx.measureText('H').actualBoundingBoxAscent;
  const base = canvas.height - SIZE * 1.2;
  const place = (p) => new Vector2((p.x - 10 - width / 2) / cap, (p.y - base) / cap);
  const sorted = loops.map((l) => l.map(place)).sort((a, b) => Math.abs(ShapeUtils.area(b)) - Math.abs(ShapeUtils.area(a)));
  const sign = Math.sign(ShapeUtils.area(sorted[0]));
  const shapes = sorted.filter((l) => Math.sign(ShapeUtils.area(l)) === sign).map((l) => new Shape(l));
  sorted.filter((l) => Math.sign(ShapeUtils.area(l)) !== sign).forEach((l) => shapes[0].holes.push(new Path(l)));
  const block = new ExtrudeGeometry(shapes, { depth: 0.5, bevelEnabled: false });
  block.translate(0, 0, -0.25);
  const edges = new EdgesGeometry(block, 38); // the thin line around every face
  const geometry = toCreasedNormals(block, 0.7); // round letters stay round
  const made = { geometry, edges, width: width / cap };
  cache.set(char, made);
  return made;
}
