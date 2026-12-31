/** Loads the dot portrait and asks the worker for all other figures. */
const PHOTO = { w: 819, h: 1024, cx: 402, unit: 2.55 / 1024 };
const EYES = [{ x: 288, y: 434 }, { x: 521, y: 427 }]; // middle of the eye openings, in photo pixels
const IRIS = 12;

async function loadPortrait(count) {
  const res = await fetch('/assets/scroll3d/portrait.bin');
  if (!res.ok) throw new Error('Portrait dots did not load');
  const data = new DataView(await res.arrayBuffer());
  const total = Math.min(count, data.byteLength / 6);
  const out = { pos: new Float32Array(count * 3), tone: new Float32Array(count), hot: new Float32Array(count), act: new Float32Array(count * 3) };
  // Grey becomes grain: a dim dot is simply there less often
  const seen = [];
  const depth = EYES.map(() => ({ sum: 0, n: 0 }));
  const place = (x, y, z) => [(x - PHOTO.cx) * PHOTO.unit, (PHOTO.h - y) * PHOTO.unit + 0.22, (z - 40) * PHOTO.unit];
  const read = (i) => {
    const at = i * 6;
    return [(data.getUint16(at, true) / 65535) * PHOTO.w, (data.getUint16(at + 2, true) / 65535) * PHOTO.h, (data.getUint8(at + 4) / 255) * 660 - 260];
  };
  // The eyes of the photo make room for eyes that can move
  const inEye = (i) => {
    const [x, y, z] = read(i);
    const e = EYES.findIndex((eye) => Math.hypot(x - eye.x, y - eye.y) < 20);
    if (e < 0 || z <= 0) return false;
    depth[e].sum += z;
    depth[e].n += 1;
    return Math.hypot(x - EYES[e].x, y - EYES[e].y) < IRIS + 1;
  };
  for (let i = 0; i < total; i += 1) if (Math.random() < (data.getUint8(i * 6 + 5) / 255) ** 1.7 * 1.08 && !inEye(i)) seen.push(i);
  const pupils = 720;
  for (let i = 0; i < count - pupils; i += 1) {
    out.pos.set(place(...read(seen[i % seen.length])), i * 3);
    out.tone[i] = 1;
  }
  // Each eye: a green ring, a dark middle, a small shine
  for (let i = count - pupils; i < count; i += 1) {
    const e = i % 2;
    const eye = EYES[e];
    const shine = i % 24 < 2;
    const r = shine ? Math.random() * 1.3 : Math.sqrt(0.17 + Math.random() * 0.83) * IRIS;
    const a = Math.random() * Math.PI * 2;
    const z = depth[e].sum / Math.max(1, depth[e].n) + (shine ? 12 : 8);
    out.pos.set(place(eye.x + Math.cos(a) * r - (shine ? 4 : 0), eye.y + Math.sin(a) * r - (shine ? 4 : 0), z), i * 3);
    out.tone[i] = 1;
    out.hot[i] = shine ? 5 : 1;
    const [x, y] = place(eye.x, eye.y, 0);
    out.act.set([6, x, y], i * 3);
  }
  return out;
}

export function createFigures(count) {
  // One worker prepares the stops ahead, the other is free for the stop the visitor jumps to
  const hire = () => new Worker(new URL('./figures.worker.js', import.meta.url), { type: 'module' });
  const [ahead, now] = [hire(), hire()];
  const made = new Map();
  const waiting = new Map();
  ahead.onmessage = ({ data }) => waiting.get(data.name)?.(data);
  now.onmessage = ahead.onmessage;
  return {
    get(figure, night, early) {
      const name = figure === 'portrait' ? figure : `${figure}-${night ? 'night' : 'day'}`; // shaded for its room
      if (!made.has(name)) {
        made.set(
          name,
          name === 'portrait'
            ? loadPortrait(count)
            : new Promise((resolve) => {
                waiting.set(name, resolve);
                (early ? ahead : now).postMessage({ name, figure, count, night });
              })
        );
      }
      return made.get(name);
    },
    destroy: () => [ahead, now].forEach((w) => w.terminate())
  };
}
