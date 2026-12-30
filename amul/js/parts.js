// header and footer are the same on all three pages
import { art } from './art.js';
import { RANGES, picOf } from './data.js';
export const SHOP = 'https://shop.amul.com/';
export const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
// one recipe; it names the shelves its things come from
// one product: the whole card is the link
export const card = p => `<a class="card c-${RANGES[p.range].color}" href="product.html?id=${p.id}"><span class="card-pic"><img src="${art(picOf(p))}" alt="" width="600" height="500" loading="lazy"></span>
  <span class="card-text"><b>${p.name}</b><span>${p.sizes.join(', ')}</span>${p.price ? `<span>${p.price}</span>` : ''}<span class="go">See product</span></span></a>`;
export const dish = x => `<article class="plate-dish"><img src="${art(x.art)}" alt="" width="800" height="600" loading="lazy"><div class="slip"><h3>${x.name}</h3><p>${x.note}</p><p class="time">${x.prep} minutes to prepare, ${x.cook} to cook</p>
  <p class="need">From the shelf: ${x.uses.map(u => `<a href="products.html?range=${u}">${RANGES[u].name.toLowerCase()}</a>`).join(', ')}</p></div></article>`;
const here = document.body.dataset.page;
const link = (href, text, page) => `<a href="${href}"${page === here ? ' aria-current="page"' : ''}>${text}</a>`;
document.body.prepend(el(`<header class="top"><a class="skip" href="#main">Skip to the content</a><div class="plate">
  <a class="mark" href="index.html" aria-label="Amul, home page"><img src="art/amul-logo.webp" alt="" width="560" height="192"></a>
  <nav aria-label="Main">${link('products.html', 'Products', 'products')}</nav></div></header>`));
// the bar goes away while reading on, and comes back with the smallest scroll up
const bar = document.querySelector('.top'); let lastY = scrollY;
addEventListener('scroll', () => { const y = Math.max(0, scrollY), d = y - lastY; if (y > 90 && Math.abs(d) < 4) return; lastY = y; bar.classList.toggle('away', d > 0 && y > 90); }, { passive: true });
document.body.append(el(`<footer class="foot"><div class="foot-cloth"><div class="foot-in">
    <div class="foot-plate"><img src="art/amul-logo.webp" alt="Amul" width="560" height="192" loading="lazy"><p>She is up again before sunrise.</p></div>
    <img class="foot-pic" src="${art('farmer-milking')}" alt="" width="1023" height="735" loading="lazy"></div></div>
  <div class="foot-bar"><div class="foot-links"><nav aria-label="Pages">${link('index.html', 'The milk story')}${link('products.html', 'Products')}</nav>
  <nav aria-label="Amul"><a href="https://amul.com/">amul.com</a><a href="${SHOP}">Amul’s online shop</a><a href="tel:18002583333">1800 258 3333</a><a href="mailto:customercare@amul.coop">customercare@amul.coop</a></nav></div>
  <p class="foot-note">A design concept, not Amul’s own website. Product facts were read on amul.com in December 2026.</p></div></footer>`));
