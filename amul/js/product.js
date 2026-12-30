import { card, dish, el, SHOP } from './parts.js';
import { art } from './art.js';
import { DETAILS } from './details.js';
import { RANGES, RECIPES, PRICE_DAY, byId, inRange, picOf } from './data.js';

const main = document.querySelector('.one'), p = byId(new URLSearchParams(location.search).get('id'));

if (!p) {
  document.title = 'Product not found | Amul';
  main.append(el('<div class="none"><h1>We don’t have that one.</h1><p>The link may be old. Everything we have is on the shelf.</p><a class="btn" href="products.html">Go to the shelf</a></div>'));
} else {
  const r = RANGES[p.range], d = DETAILS[p.id], f = d.t, isButter = p.id === 'butter-block';
  document.title = `${p.name} | Amul`;
  const food = RECIPES.filter(x => x.uses.includes(p.range)).slice(0, 3), like = inRange(p.range).filter(x => x !== p);
  main.append(el(`<div>
  <section class="lead c-${r.color}">
    <div class="lead-in">
      <div class="lead-pic">${isButter ? `<div class="butter" role="img" aria-label="A block of butter in the size you chose"><img src="${art('butter-500g')}" alt="" width="888" height="506"><img src="${art('butter-100g')}" alt="" width="705" height="566"></div>` : `<img src="${art(picOf(p))}" alt="${p.name}" width="600" height="600">`}</div>
      <div class="lead-text"><a class="back" href="products.html?range=${p.range}">All ${r.name.toLowerCase()}</a><h1>${p.name}</h1><p>${p.text}</p>
        ${p.sizes.length > 1 ? `<fieldset class="size"><legend>Choose a size</legend>${p.sizes.map((s, i) => `<label class="chip"><input type="radio" name="size" value="${i}"${i === p.sizes.length - 1 ? ' checked' : ''}><span>${s}</span></label>`).join('')}</fieldset>` : `<p class="only">Comes as ${/^\d/.test(p.sizes[0]) ? p.sizes[0] : `a ${p.sizes[0].toLowerCase()}`}.</p>`}
        ${p.price ? `<p class="cost"><b>${p.price}</b> in Amul’s shop on ${PRICE_DAY}</p>` : ''}
        <div class="row"><a class="btn" href="${SHOP}">Buy at Amul’s shop</a></div></div>
    </div>
  </section>
  <section class="know">
    <div><h2>About it</h2>${p.range === 'butter' ? `<img class="about-pic" src="${art('breakfast-toast')}" alt="Buttered toast and a glass of chai" width="939" height="635" loading="lazy">` : ''}</div><div class="about">${d.about.map(x => `<p>${x}</p>`).join('')}</div>
  </section>
  <section class="todo"><div class="todo-in"><h2>What to do with it</h2><ul>${d.do.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ul></div></section>
  <section class="know">
    <div class="in-it"><h2>What’s in it</h2><p>${d.ing || 'The label photos on amul.com show no list of ingredients for this one.'}</p>
      <p class="allergy">${d.allergy ? `<b>${d.allergy}</b>` : 'The label photos show no allergy line. Read the pack if you have an allergy.'}</p>
      <p><a href="https://amul.com/product/${p.id}">See the real pack on amul.com</a></p>
      <h2 class="then">Keeping it</h2><dl><div><dt>Closed</dt><dd>${d.keep}</dd></div>${d.open ? `<div><dt>Once open</dt><dd>${d.open}</dd></div>` : ''}${d.life ? `<div><dt>It lasts</dt><dd>${d.life}.</dd></div>` : ''}${d.look ? `<div><dt>Look out</dt><dd>${d.look}</dd></div>` : ''}</dl></div>
    <div class="facts"><h2>In numbers</h2>
      ${f.serve !== f.per ? `<fieldset class="per"><legend>Show the numbers for</legend><label class="chip"><input type="radio" name="per" value="per" checked><span>${f.per} ${f.unit}</span></label><label class="chip"><input type="radio" name="per" value="serve"><span>${f.serveName}</span></label></fieldset>` : ''}
      <table><caption>${f.serve === f.per ? `In ${f.serveName || `${f.per} ${f.unit}`}` : ''}</caption><thead><tr><td></td><th scope="col">Amount</th>${f.day ? '<th scope="col">Of a day’s need, in one serving</th>' : ''}</tr></thead><tbody></tbody></table></div>
  </section>
  ${food.length ? `<section class="cook small"><h2>Cook it tonight</h2><div class="plates">${food.map(dish).join('')}</div></section>` : ''}
  <section class="way"><h2>How it got here</h2><ol>
    <li><img src="${art('collection-queue')}" alt="" width="1580" height="524" loading="lazy"><p><b>The village.</b> Farmers bring their milk. It is checked, pooled and chilled.</p></li>
    <li><img src="${art('dairy-vats')}" alt="" width="1260" height="580" loading="lazy"><p><b>The dairy.</b> The district union checks it again and makes ${p.range === 'milk' ? 'it ready to drink' : 'the product'}.</p></li>
    <li><img src="${art('city-morning')}" alt="" width="1626" height="634" loading="lazy"><p><b>Your street.</b> The state federation brings it to 2.8 million shops.</p></li></ol></section>
  ${like.length ? `<section class="range like"><h2>More ${r.name.toLowerCase()}</h2><div class="cards">${like.map(card).join('')}</div></section>` : ''}
  </div>`));

  const pic = main.querySelector('.lead-pic img'), block = main.querySelector('.butter');
  const cut = i => {
    if (block) block.classList.toggle('small', i === 0);
    else pic.style.scale = p.sizes.length < 2 ? 1 : .62 + .38 * (i / (p.sizes.length - 1));
  };
  cut(p.sizes.length - 1);
  main.querySelector('.size')?.addEventListener('change', e => cut(+e.target.value));

  // name, unit, place in f.n, place in f.day
  const rows = [['Energy', 'kcal', 0, 0], ['Fat', 'g', 1, 1], ['of which saturated', 'g', 2, 2], ['of which trans fat', 'g', 3, 3], ['Cholesterol', 'mg', 4], ['Carbohydrate', 'g', 5], ['of which sugar', 'g', 6], ['of which added sugar', 'g', 7, 4], ['Protein', 'g', 8, 6], ['Sodium', 'mg', 9, 5], ['Calcium', 'mg', 10], ['Vitamin A', 'µg', 11]];
  const fill = k => { main.querySelector('.facts tbody').innerHTML = rows.filter(r => f.n[r[2]] != null).map(([name, u, i, j]) => { const v = f.n[i] * k, day = f.day?.[j]; return `<tr${name.startsWith('of') ? ' class="sub"' : ''}><th scope="row">${name}</th><td>${v >= 100 ? Math.round(v) : +v.toFixed(1)} ${u}</td>${f.day ? `<td>${day == null ? '' : `${day}%`}</td>` : ''}</tr>`; }).join(''); };
  fill(1); main.querySelector('.per')?.addEventListener('change', e => fill(e.target.value === 'serve' ? f.serve / f.per : 1));
}
