// Real products and sizes, read on amul.com on 29 December 2026.
// Prices are from shop.amul.com on the same day; most products have none there.
export const RANGES = {
  milk: { name: 'Milk', art: 'food-milk', color: 'blue', line: 'Toned, full cream, cow and camel.' },
  butter: { name: 'Butter', art: 'butter-block', color: 'yellow', line: 'Salted, white, light or with garlic.' },
  cheese: { name: 'Cheese', art: 'food-cheese', color: 'red', line: 'Slices, cubes, blocks and gouda.' },
  paneer: { name: 'Paneer', art: 'food-paneer', color: 'green', line: 'Fresh or frozen.' },
  ghee: { name: 'Ghee', art: 'food-ghee', color: 'red', line: 'For tadka, rotis and sweets.' },
  dahi: { name: 'Dahi', art: 'food-dahi', color: 'blue', line: 'Plain, probiotic, sweet and Greek.' },
  icecream: { name: 'Ice cream', art: 'food-icecream', color: 'yellow', line: 'Cones, tubs and kulfi.' },
  chocolate: { name: 'Chocolate', art: 'food-chocolate', color: 'green', line: 'From creamy milk to 99% cacao.' },
  sweets: { name: 'Sweets', art: 'food-sweets', color: 'red', line: 'Gulab jamun, kaju katri, shrikhand.' },
  drinks: { name: 'Lassi and drinks', art: 'food-lassi', color: 'green', line: 'Buttermilk, lassi and flavoured milk.' },
  protein: { name: 'High protein', art: 'food-protein', color: 'blue', line: 'Milk, dahi, paneer and whey.' },
  snacks: { name: 'Khakhra', art: 'food-khakhra', color: 'yellow', line: 'Crisp, roasted and made with butter.' },
};
// The picture of each product; the ones not listed use the picture of their shelf.
const PICS = {
  'butter-block': 'butter-500g', 'butter-tub': 'butter-100g', 'amul-safed-makkhan': 'butter-white', 'amul-garlic-herbs-buttery-spread': 'breakfast-toast', 'amul-lite': 'butter-lite',
  'gold-full-cream-milk': 'milk-gold', 'cow-milk-2': 'milk-cow', 'camel-milk': 'milk-glass',
  'pure-milk-cheese-slice': 'cheese-slices', 'pure-milk-cheese-cube': 'cheese-cubes', 'pure-milk-cheese-block': 'cheese-block', 'pizza-cheese-mozzarella': 'mozzarella', 'gouda-cheese': 'cheese-wedge',
  'paneer-frozen-diced': 'paneer-bowl', 'high-protein-paneer-tin': 'paneer-bowl', 'cow-ghee-jar': 'ghee-cow', 'buffalo-ghee-tin': 'ghee-buffalo',
  'masti-dahi': 'dahi-bowl', 'probiotic-dahi': 'dahi-probiotic', 'plain-greek-yogurt': 'dahi-greek', 'butterscotch-2': 'cone', 'choco-vanilla': 'cone', 'shahi-kulfi-2': 'kulfi',
  'milk-chocolate': 'chocolate-milk', 'fruit-n-nut-dark': 'chocolate-nut', '99-cacao': 'chocolate-99',
  'gulab-jamun': 'gulab-jamun', 'kaju-katri': 'kaju-katri', 'elaichi': 'shrikhand', 'rasmalai': 'rasmalai', 'besan-laddoo': 'besan-laddoo',
  'amul-masti-spiced-buttermilk': 'lassi-cup', 'mango-lassi': 'mango-glass', 'rose-lassi': 'rose-glass', 'kesar-badam': 'kesar-glass', 'koko-chocolate-milk': 'koko-glass',
  'high-protein-milk': 'milk-glass', 'kool-protein-milkshake-chocolate': 'koko-glass', 'high-protein-dahi': 'dahi-greek',
};
export const picOf = p => PICS[p.id] || RANGES[p.range].art;
export const USES = { breakfast: 'Breakfast', cooking: 'Cooking', sweet: 'Something sweet', drink: 'A cold drink', protein: 'More protein' };
export const PRICE_DAY = '29 December 2026';

// everything else about a product (uses, ingredients, nutrition, keeping) is in details.js
const p = (id, range, name, sizes, use, text, more = {}) => ({ id, range, name, sizes: sizes.split(', '), use: use.split(' '), text, ...more });
export const PRODUCTS = [
  p('butter-block', 'butter', 'Amul Butter', '100 g, 500 g', 'breakfast cooking', 'Salted butter made from pure milk and fresh cream. In the shops since 1955.', { best: 1 }),
  p('butter-tub', 'butter', 'Butter tub', '50 g, 200 g', 'breakfast', 'The same butter in a box that opens and closes easily. Good for travelling.'),
  p('amul-unsalted-butter', 'butter', 'Unsalted butter', '100 g, 500 g', 'cooking sweet', 'Made from pure cream with no added salt. The one to choose for baking.'),
  p('amul-safed-makkhan', 'butter', 'Safed makkhan', '100 g, 500 g', 'breakfast cooking', 'Traditional white butter.'),
  p('amul-garlic-herbs-buttery-spread', 'butter', 'Garlic and herbs spread', '100 g', 'breakfast', 'A buttery spread with garlic. Garlic bread in a minute.'),
  p('amul-lite', 'butter', 'Amul Lite', '100 g, 200 g tub, 500 g', 'breakfast', 'A lighter spread without vegetable oil.'),

  p('taaza-toned-milk', 'milk', 'Taaza toned milk', '150 ml, 500 ml, 1 l', 'breakfast drink', 'Everyday milk with a light texture and a moderate amount of fat.', { best: 1 }),
  p('gold-full-cream-milk', 'milk', 'Gold full cream milk', '120 ml, 500 ml, 1 l', 'breakfast cooking sweet', 'Rich, creamy milk with more fat.'),
  p('cow-milk-2', 'milk', 'Cow milk', '500 ml, 1 l', 'breakfast drink', 'Light milk from cows, for every day.'),
  p('camel-milk', 'milk', 'Camel milk', '200 ml', 'drink', 'Long life camel milk in a small bottle.', { price: '₹200 for 8 bottles of 200 ml' }),

  p('pure-milk-cheese-slice', 'cheese', 'Cheese slices', '100 g, 200 g, 750 g', 'breakfast cooking', 'Processed cheese made with Amul milk, cut into even slices that melt well.', { best: 1 }),
  p('pure-milk-cheese-cube', 'cheese', 'Cheese cubes', '200 g, 500 g, 1 kg', 'breakfast cooking', 'The same cheese in small cubes.'),
  p('pure-milk-cheese-block', 'cheese', 'Cheese block', '200 g, 500 g, 1 kg', 'breakfast cooking', 'One block to slice, grate or cook with.'),
  p('pizza-cheese-mozzarella', 'cheese', 'Pizza cheese', '200 g, 1 kg', 'cooking', 'Soft mozzarella that melts into a stretchy, golden layer.'),
  p('gouda-cheese', 'cheese', 'Gouda', '250 g', 'breakfast', 'A mild, smooth cheese in the Dutch style.'),

  p('malai-paneer-fresh', 'paneer', 'Malai paneer', '100 g, 200 g, 500 g, 1 kg', 'cooking protein', 'Soft, creamy paneer for quick cooking.', { best: 1 }),
  p('paneer-frozen-diced', 'paneer', 'Frozen paneer cubes', '100 g, 200 g, 500 g, 1 kg', 'cooking protein', 'Paneer already cut into cubes. Keeps for 6 months.'),

  p('high-protein-paneer-tin', 'protein', 'High protein paneer', '400 g', 'cooking protein', 'Low-fat paneer in a tin. 50 g has 12.5 g protein, 3 g fat and 85 kcal. Each cube has about 1 g protein.', { price: '₹330 for 2 tins of 400 g' }),

  p('pure-ghee-jar', 'ghee', 'Pure ghee', '200 ml, 500 ml, 1 l', 'cooking sweet', 'Smooth ghee with a rich smell, for every day and for feasts.', { best: 1 }),
  p('cow-ghee-jar', 'ghee', 'Cow ghee', '200 ml, 500 ml, 1 l', 'cooking', 'Light ghee made from cow milk.'),
  p('buffalo-ghee-tin', 'ghee', 'Buffalo ghee', '1 l', 'cooking sweet', 'Thick, creamy ghee from buffalo milk of the Saurashtra region.'),

  p('masti-dahi', 'dahi', 'Masti dahi', '80 g, 200 g, 400 g', 'breakfast cooking', 'Creamy curd from toned milk, with no added sugar.', { best: 1 }),
  p('probiotic-dahi', 'dahi', 'Probiotic dahi', '200 g, 400 g, 1 kg', 'breakfast', 'Curd with live probiotic cultures.'),
  p('mishti-doi', 'dahi', 'Mishti doi', '80 g, 200 g, 400 g', 'sweet', 'Sweet Bengali curd made from caramelised milk and sugar.'),
  p('plain-greek-yogurt', 'dahi', 'Greek yogurt', '100 g', 'breakfast protein', 'Thick, creamy yogurt with protein and probiotics.'),

  p('vanilla-royale', 'icecream', 'Vanilla Royale', '500 ml, 4 l', 'sweet', 'Classic vanilla with a rich, smooth texture.', { best: 1 }),
  p('butterscotch-2', 'icecream', 'Butterscotch cone', '100 ml, 120 ml', 'sweet', 'Butterscotch in a wafer cone, with crunchy sprinkles, cashew and chocolate sauce.'),
  p('choco-vanilla', 'icecream', 'Choco vanilla cone', '40 ml, 70 ml, 100 ml, 120 ml', 'sweet', 'Vanilla in a wafer cone, topped with choco chips.'),
  p('shahi-kulfi-2', 'icecream', 'Shahi kulfi', 'Jumbo cup', 'sweet', 'Slow-cooked kulfi with cardamom and saffron, in a cup.'),

  p('dark-chocolate', 'chocolate', 'Dark chocolate', '12 g, 35 g, 125 g, 150 g', 'sweet', 'Smooth dark chocolate, ground to 20 microns.', { best: 1 }),
  p('milk-chocolate', 'chocolate', 'Milk chocolate', '12 g, 20 g, 35 g, 150 g', 'sweet', 'Creamy chocolate made with cocoa and milk.'),
  p('fruit-n-nut-dark', 'chocolate', 'Fruit and nut dark', '40 g, 150 g', 'sweet', 'Dark chocolate with 55% cocoa, almonds and raisins.'),
  p('99-cacao', 'chocolate', '99% cacao', '125 g', 'sweet cooking', 'Almost nothing but cacao. Very dark and very bitter.'),

  p('gulab-jamun', 'sweets', 'Gulab jamun', '130 g, 150 g, 500 g, 1 kg', 'sweet', 'Soft balls of khoa, fried in ghee and soaked in syrup.', { best: 1 }),
  p('kaju-katri', 'sweets', 'Kaju katri', '200 g, 500 g', 'sweet', 'Diamond-shaped cashew sweets.'),
  p('elaichi', 'sweets', 'Elaichi shrikhand', '100 g, 200 g, 500 g, 1 kg', 'sweet', 'Smooth, sweet strained yogurt with cardamom.'),
  p('rasmalai', 'sweets', 'Rasmalai', '100 g, 1 kg', 'sweet', 'Soft discs of cottage cheese in creamy rabri, with pistachio.'),
  p('besan-laddoo', 'sweets', 'Besan laddoo', '200 g, 500 g', 'sweet', 'Gram flour and sugar cooked in ghee, with almond, pistachio and cardamom.'),

  p('amul-masti-spiced-buttermilk', 'drinks', 'Masti buttermilk', '200 ml, 1 l', 'drink', 'Tangy, lightly spiced chhas.', { best: 1 }),
  p('mango-lassi', 'drinks', 'Mango lassi', '200 ml, 1 l', 'drink sweet', 'Creamy lassi with ripe mango.', { price: '₹180 for 1 l' }),
  p('rose-lassi', 'drinks', 'Rose lassi', '200 ml', 'drink sweet', 'Lassi with the taste of roses.'),
  p('kesar-badam', 'drinks', 'Kool kesar badam', '180 ml', 'drink sweet', 'Flavoured milk with the taste of saffron and almond.'),
  p('koko-chocolate-milk', 'drinks', 'Kool Koko', '180 ml', 'drink sweet', 'Chocolate and creamy milk.'),

  p('high-protein-milk', 'protein', 'High protein milk', '250 ml', 'drink protein breakfast', '35 g protein in one small pack.', { best: 1, price: '₹880 for 8 packs of 250 ml' }),
  p('kool-protein-milkshake-chocolate', 'protein', 'Protein shake, chocolate', '180 ml', 'drink protein', 'A low-fat shake with 10 g protein, 133 kcal and no added sugar.', { price: '₹280 for 8 packs of 180 ml' }),
  p('high-protein-dahi', 'protein', 'High protein dahi', '400 g', 'breakfast protein', 'Creamy probiotic curd with more protein.'),
  p('whey-protein', 'protein', 'Whey protein', '960 g, 1.92 kg', 'protein drink', 'Lactose-free whey in single sachets, 25 g protein each. No colour, flavour or sweetener.', { price: '₹2,400 for 30 sachets of 32 g' }),

  p('butter-2', 'snacks', 'Butter khakhra', '35 g, 200 g', 'breakfast', 'Crisp whole wheat khakhra with real butter. No maida and no palm oil.', { best: 1 }),
  p('jiralu-masala', 'snacks', 'Jiralu masala khakhra', '35 g, 200 g', 'breakfast', 'Whole wheat khakhra with a tangy spice mix, roasted in ghee.'),
];

// times are preparation + cooking, from Amul's recipe page
export const RECIPES = [
  { id: 'pav-bhaji', name: 'Pav bhaji', prep: 30, cook: 25, art: 'dish-pavbhaji', uses: ['butter'], note: 'Butter in the pan, and one more piece on top.' },
  { id: 'aloo-paratha', name: 'Aloo paratha', prep: 15, cook: 20, art: 'dish-paratha', uses: ['butter', 'dahi', 'ghee'], note: 'Hot from the pan, with butter and cool dahi.' },
  { id: 'dal-makhani', name: 'Dal makhani', prep: 10, cook: 20, art: 'dish-dal', uses: ['butter', 'ghee'], note: 'Black dal, butter and a spoon of cream.' },
];
export const byId = id => PRODUCTS.find(x => x.id === id);
export const inRange = r => PRODUCTS.filter(x => x.range === r);
