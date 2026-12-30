import './parts.js';
import { el, dish } from './parts.js';
import { art } from './art.js';
import { RANGES, RECIPES } from './data.js';
import { story } from './story.js';

document.querySelector('.signs').append(...Object.entries(RANGES).map(([id, r]) => el(`<a class="sign c-${r.color}" href="products.html?range=${id}"><img src="${art(r.art)}" alt="" width="600" height="600" loading="lazy"><span>${r.name}</span></a>`)));
document.querySelector('.plates').innerHTML = RECIPES.map(dish).join('');
story(document.querySelector('.story'));
if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
