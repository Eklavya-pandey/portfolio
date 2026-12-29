// The souvenir boarding pass: one picture, painted on a canvas on this device. Nothing is sent anywhere, and it says on its face that it is not a ticket.
import { picture, outside, ready, place } from './cabin.js';
import { random } from './paint.js';

export const W = 1080, H = 1920;      // as tall as a phone, so it also fits a story
const PAPER = 'art/cabin/pass.webp';
const SPOT = { DEL: [77.1, 28.57], IXL: [77.55, 34.14], COK: [76.4, 10.15], BOM: [72.87, 19.09], BLR: [77.71, 13.2], MAA: [80.17, 12.99], CCU: [88.45, 22.65], HYD: [78.43, 17.24], GAU: [91.59, 26.11], BKB: [73.21, 28.07], ATH: [23.94, 37.94], LHR: [-.45, 51.47], CAN: [113.3, 23.39], AMS: [4.76, 52.31], FJR: [56.32, 25.11], KBV: [98.98, 8.1], SEZ: [55.52, -4.67], GOI: [73.83, 15.38], PNQ: [73.92, 18.58], SXR: [74.77, 33.99], AYJ: [82.15, 26.75], BKK: [100.75, 13.69] };
export function distance(a, b) { const R = Math.PI / 180, [x, y] = SPOT[a], [u, v] = SPOT[b], h = Math.sin((v - y) * R / 2) ** 2 + Math.cos(y * R) * Math.cos(v * R) * Math.sin((u - x) * R / 2) ** 2; return Math.round(12742 * Math.asin(Math.sqrt(h)) / 10) * 10; }

const BIG = '900 ultra-expanded', TEXT = '"Anek Latin Variable","Segoe UI",system-ui,sans-serif', INDIGO = '#001b94';
const fit = (g, s, font, size, wide) => { do { g.font = font(size); } while (g.measureText(s).width > wide && --size > 14); return size; };
const torn = (g, seed, y, x0, x1, deep) => { const r = random(seed); for (let x = x0; x <= x1; x += 9 + r() * 22) g.lineTo(Math.min(x, x1), y + (r() - .5) * deep); g.lineTo(x1, y); };

export async function draw(canvas, { from, to, day, seat, spot, name }) {
  const [art, logo, jet, dots, paper] = await Promise.all([ready(to.code), picture('art/logo.webp'), picture('art/aircraft/side-flying.webp'), picture('art/icon.svg'), picture(PAPER), document.fonts.load(`${BIG} 100px Anybody`, 'DEL'), document.fonts.load(`700 40px ${TEXT}`, 'Delhi')]);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), M = 60, TOP = 58, CARD = 1803, L = 124, R = W - 124, CUT = 956; g.lineJoin = 'round'; g.lineCap = 'round';
  g.fillStyle = INDIGO; g.fillRect(0, 0, W, H); const r = random(8); for (let i = 0; i < 170; i++) { g.strokeStyle = r() > .5 ? '#ffffff0a' : '#000a4a22'; g.lineWidth = 4 + r() * 22; const x = r() * W, y = r() * H; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 120 + r() * 300, y + r() * 14); g.stroke(); }
  if (paper) { g.save(); g.shadowColor = '#00093faa'; g.shadowBlur = 44; g.shadowOffsetY = 16; g.drawImage(paper, M, TOP, W - M * 2, CARD); g.restore(); } else { g.fillStyle = '#fff'; g.fillRect(M, TOP, W - M * 2, CARD); }
  // the picture of the place, glued on the paper with torn edges
  const X0 = M + 5, X1 = W - M - 5, Y0 = 172, Y1 = 668; for (const [seed, d, fill] of [[3, 10, '#c9d5ff'], [6, 0, null]]) { g.save(); g.beginPath(); g.moveTo(X0, Y0 - d); torn(g, seed + 20, Y0 - d, X0, X1, 13); g.lineTo(X1, Y1 + d); const low = random(seed); for (let x = X1; x > X0; x -= 9 + low() * 22) g.lineTo(x, Y1 + d + (low() - .5) * 17); g.lineTo(X0, Y1 + d); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } else { g.clip(); g.translate(X0, Y0 - 8); outside(g, to.code, art, X1 - X0, Y1 - Y0 + 18, 412, place(to.code).card ? null : .86); if (jet) { const w = 640; g.drawImage(jet, 296, 140, w, w * jet.height / jet.width); } } g.restore(); }
  if (logo) { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(L - 24, 204, 268, 70, 35); g.fill(); const w = 216; g.drawImage(logo, L + 2, 204 + (70 - w * logo.height / logo.width) / 2, w, w * logo.height / logo.width); }
  // from and to
  g.fillStyle = INDIGO; g.textBaseline = 'alphabetic'; const code = s => `${BIG} ${s}px Anybody`, y = 816, size = Math.min(fit(g, from.code, code, 128, 350), fit(g, to.code, code, 128, 350)); g.font = code(size); g.textAlign = 'left'; g.fillText(from.code, L - 4, y); const a = L + g.measureText(from.code).width; g.textAlign = 'right'; g.fillText(to.code, R + 4, y); const b = R - g.measureText(to.code).width;
  g.strokeStyle = INDIGO; g.lineWidth = 6; g.setLineDash([.1, 15]); g.beginPath(); g.moveTo(a + 30, y - 38); g.quadraticCurveTo((a + b) / 2, y - 94, b - 32, y - 38); g.stroke(); g.setLineDash([]);
  g.font = `600 38px ${TEXT}`; g.fillStyle = '#33438f'; g.textAlign = 'left'; g.fillText(from.name, L, y + 58); g.textAlign = 'right'; g.fillText(to.name, R, y + 58);
  const field = (label, value, x, y, wide, big = 54) => { g.textAlign = 'left'; g.fillStyle = '#46528f'; g.font = `600 32px ${TEXT}`; g.fillText(label, x, y); g.fillStyle = INDIGO; fit(g, value, s => `800 ${s}px ${TEXT}`, big, wide); g.fillText(value, x, y + big * 1.22); };
  field('Passenger', name || 'Your name', L, CUT + 108, R - L, 68); field('Date', day, L, CUT + 286, 390); field('Distance', `${distance(from.code, to.code).toLocaleString('en-IN')} km`, L + 440, CUT + 286, 390);
  field('Seat', spot, L, CUT + 446, 390); g.fillStyle = INDIGO; g.textAlign = 'right'; g.font = code(fit(g, seat, code, 168, 440)); g.fillText(seat, R + 4, CUT + 524);
  if (dots) g.drawImage(dots, L, CUT + 612, 150, 150); g.textAlign = 'left'; g.fillStyle = INDIGO; g.font = `800 46px ${TEXT}`; g.fillText('Souvenir, not a ticket', L + 186, CUT + 662); g.font = `600 31px ${TEXT}`; g.fillStyle = '#46528f'; g.fillText('From an unofficial design concept.', L + 186, CUT + 710); g.fillText('Not valid for travel.', L + 186, CUT + 750);
  canvas.width = W; canvas.height = H; canvas.getContext('2d').drawImage(c, 0, 0);
}
