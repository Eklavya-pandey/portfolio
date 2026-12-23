/** Loads the dot portrait and asks the worker for all other figures. */
const PHOTO = { w: 819, h: 1024, cx: 402, unit: 2.55 / 1024 };

async function loadPortrait(count) {
  const res = await fetch('/assets/scroll3d/portrait.bin');
  if (!res.ok) throw new Error('Portrait dots did not load');
  const data = new DataView(await res.arrayBuffer());
  const total = Math.min(count, data.byteLength / 6);
  const out = { pos: new Float32Array(count * 3), tone: new Float32Array(count), hot: new Float32Array(count), act: new Float32Array(count * 3) };
  // Grey becomes grain: a dim dot is simply there less often
  const seen = [];
  for (let i = 0; i < total; i += 1) if (Math.random() < (data.getUint8(i * 6 + 5) / 255) ** 1.7 * 1.08) seen.push(i);
  for (let i = 0; i < count; i += 1) {
    const at = seen[i % seen.length] * 6;
    const x = (data.getUint16(at, true) / 65535) * PHOTO.w;
    const y = (data.getUint16(at + 2, true) / 65535) * PHOTO.h;
    const z = (data.getUint8(at + 4) / 255) * 660 - 260;
    out.pos.set([(x - PHOTO.cx) * PHOTO.unit, (PHOTO.h - y) * PHOTO.unit + 0.22, (z - 40) * PHOTO.unit], i * 3);
    out.tone[i] = 1;
    const left = Math.hypot(x - 288, y - 435);
    const right = Math.hypot(x - 521, y - 428);
    if (z > 0 && Math.min(left, right) < 19) {
      out.hot[i] = 1;
      out.act.set([6, 0, (PHOTO.h - (left < right ? 435 : 428)) * PHOTO.unit + 0.22], i * 3); // eyes look and blink
    }
  }
  return out;
}

export function createFigures(count) {
  const worker = new Worker(new URL('./figures.worker.js', import.meta.url), { type: 'module' });
  const made = new Map();
  const waiting = new Map();
  worker.onmessage = ({ data }) => waiting.get(data.name)?.(data);
  return {
    get(name, night) {
      if (!made.has(name)) {
        made.set(
          name,
          name === 'portrait'
            ? loadPortrait(count)
            : new Promise((resolve) => {
                waiting.set(name, resolve);
                worker.postMessage({ name, count, night });
              })
        );
      }
      return made.get(name);
    },
    destroy: () => worker.terminate()
  };
}
