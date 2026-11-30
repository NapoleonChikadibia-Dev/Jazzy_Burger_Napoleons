/* =========================================================
   PRODUCT DATA: edit names, prices and images here.
   Prices are the Lagos prices; other cities use CITIES[].mult.
   Photos live in img/menu/ with the file name in `img`.
   `ph` = the drawn placeholder shown until a photo exists.
   ========================================================= */
export const CATEGORIES = [
  { id:'combo',   name:'Solo Combos',    icon:'combo' },
  { id:'sharing', name:'Sharing Combos', icon:'sharing' },
  { id:'burger',  name:'Burgers',        icon:'burger' },
  { id:'side',    name:'Sides',          icon:'side' },
  { id:'drink',   name:'Drinks',         icon:'drink' },
];

/* Prices: the 12 from Jazzy's own site are exact. Lines marked "estimated price"
   follow their combo maths (burgers + ₦15,400 a shake, less 10%) or are guesses for sides and drinks.
   Ratings on new items are placeholders. Replace both with the real figures. */
export const PRODUCTS = [
  // combo
  { id:'solo-beef', cat:'combo', name:'The Solo Beef', price:31319, rate:4.1, n:4849, img:'solo-beef.webp', ph:'combo beef', desc:'Single Beef Burger with a milkshake. Saves you 10%.' },
  { id:'premium-solo', cat:'combo', name:'The Premium Solo', price:33165, rate:4.3, n:311, img:'premium-solo.webp', ph:'combo double', desc:'Double Crunchy Chicken with a milkshake. Saves you 10%.', badge:'Premium' },
  { id:'crunchy-solo', cat:'combo', name:'The Crunchy Solo', price:31095, rate:4.5, n:1961, img:'crunchy-solo.webp', ph:'combo chicken', desc:'Crunchy Chicken Burger with a milkshake. Saves you 10%.' },
  { id:'double-up', cat:'combo', name:'The Double Up', price:33389, rate:4.6, n:128, img:'double-up.webp', ph:'combo double', desc:'Double Beef Burger with an Oreo milkshake. Saves you 10%.' }, // estimated price
  { id:'grill-shake', cat:'combo', name:'The Grill & Shake', price:30195, rate:4.4, n:96, img:'grill-shake.webp', ph:'combo chicken', desc:'Grilled Chicken Burger with a milkshake. Saves you 10%.' }, // estimated price
  { id:'suya-solo', cat:'combo', name:'The Suya Solo', price:32399, rate:4.7, n:152, img:'suya-solo.webp', ph:'combo beef', desc:'Suya Burger with an Oreo milkshake. Saves you 10%.', badge:'Spicy' }, // estimated price
  // sharing
  { id:'double-down', cat:'sharing', name:'Double Down', price:66554, rate:4.6, n:204, img:'double-down.webp', ph:'combo double', desc:'For two: Double Beef and Double Crunchy Chicken, with two milkshakes.' }, // estimated price
  { id:'grill-crunchy', cat:'sharing', name:'Grill & Crunchy', price:63270, rate:4.5, n:143, img:'grill-crunchy.webp', ph:'combo chicken', desc:'For two: Double Grilled Chicken and Crunchy Chicken, with two milkshakes.' }, // estimated price
  { id:'suya-date-night', cat:'sharing', name:'Suya Date Night', price:62594, rate:4.8, n:187, img:'suya-date-night.webp', ph:'combo beef', desc:'For two: a Suya Burger and a Grilled Chicken Burger, with two milkshakes.' }, // estimated price
  { id:'classic-duo', cat:'sharing', name:'The Classic Duo', price:62414, rate:4.5, n:231, img:'classic-duo.webp', ph:'combo beef', desc:'For two: Single Beef and Crunchy Chicken, with two milkshakes.' }, // estimated price
  { id:'mix-match', cat:'sharing', name:'Mix & Match', price:101383, rate:4.6, n:98, img:'mix-match.webp', ph:'combo double', desc:'For three: Suya, Grilled Chicken and Double Beef, three milkshakes and nuggets.' }, // estimated price
  { id:'trio', cat:'sharing', name:'The Trio', price:100213, rate:4.5, n:112, img:'trio.webp', ph:'combo beef', desc:'For three: Single Beef, Crunchy Chicken and Suya, three milkshakes and nuggets.' }, // estimated price
  { id:'triple-double', cat:'sharing', name:'Triple Double', price:104129, rate:4.7, n:76, img:'triple-double.webp', ph:'combo double', desc:'For three: Double Beef, Double Grilled and Double Crunchy, three milkshakes and nuggets.' }, // estimated price
  { id:'squad', cat:'sharing', name:'The Squad', price:168027, rate:4.6, n:64, img:'squad.webp', ph:'combo beef', desc:'For five: two Single Beef, two Crunchy Chicken and a Suya, five milkshakes and 10 nuggets.', badge:'Party' }, // estimated price
  { id:'grill-squad', cat:'sharing', name:'The Grill Squad', price:167939, rate:4.5, n:41, img:'grill-squad.webp', ph:'combo chicken', desc:'For five: four grilled chicken burgers and a Suya, five milkshakes and 10 nuggets.', badge:'Party' }, // estimated price
  { id:'big-five', cat:'sharing', name:'The Big Five', price:173247, rate:4.8, n:58, img:'big-five.webp', ph:'combo double', desc:'For five: one of every favourite, five milkshakes and 10 nuggets.', badge:'Party' }, // estimated price
  // burger
  { id:'crunchy-chicken', cat:'burger', name:'Crunchy Chicken Burger', price:19150, rate:4.0, n:4532, img:'crunchy-chicken.webp', ph:'t lt tm pc b', desc:'Crispy fried chicken fillet, lettuce, tomato and house sauce on toasted brioche.' },
  { id:'double-crunchy-chicken', cat:'burger', name:'Double Crunchy Chicken', price:21450, rate:4.3, n:4834, img:'double-crunchy-chicken.webp', ph:'t lt pc ch pc b', desc:'Two crispy chicken fillets, cheddar, lettuce and house sauce.' },
  { id:'double-grilled-chicken', cat:'burger', name:'Double Grilled Chicken', price:20350, rate:4.2, n:2891, img:'double-grilled-chicken.webp', ph:'t lt tm pc ch pc b', desc:'Two flame-grilled chicken breasts, cheddar, pickles, lettuce and tomato.' },
  { id:'double-beef', cat:'burger', name:'Double Beef Burger', price:21699, rate:4.7, n:2918, img:'double-beef.webp', ph:'t lt ch pb ch pb b', desc:'Two smashed beef patties, double cheddar, lettuce and house sauce.', badge:'Bestseller' },
  { id:'grilled-chicken', cat:'burger', name:'Grilled Chicken Burger', price:18150, rate:4.5, n:4801, img:'grilled-chicken.webp', ph:'t lt tm ch pc b', desc:'Flame-grilled chicken breast, cheddar, pickles, lettuce and tomato.' },
  { id:'single-beef', cat:'burger', name:'Single Beef Burger', price:19399, rate:4.8, n:1953, img:'single-beef.webp', ph:'t lt tm ch pb b', desc:'One smashed beef patty, cheddar, red onion, pickles, tomato and lettuce.' },
  { id:'suya-burger', cat:'burger', name:'Suya Burger', price:20599, rate:4.9, n:367, img:'suya-burger.webp', ph:'t tm ch pb lt b', desc:'Yaji-spiced beef, caramelised onions, cheddar and a spicy suya mayo.', badge:'Spicy' },
  // side
  { id:'nuggets-5', cat:'side', name:'5x Chicken Nuggets', price:6500, rate:4.6, n:512, img:'nuggets-5.webp', ph:'wings', desc:'Five crispy chicken nuggets with ketchup.' }, // estimated price
  { id:'nuggets-10', cat:'side', name:'10x Chicken Nuggets', price:12000, rate:4.7, n:388, img:'nuggets-10.webp', ph:'wings', desc:'Ten crispy chicken nuggets with ketchup. Good for sharing.' }, // estimated price
  { id:'fries', cat:'side', name:'Extra French Fries', price:4500, rate:4.6, n:920, img:'fries.webp', ph:'fries', desc:'A box of golden fries, crispy outside and soft inside.' }, // estimated price
  // drink
  { id:'coke', cat:'drink', name:'Coca-Cola 50cl', price:2200, rate:4.8, n:1012, img:'coke.webp', ph:'bottle red', desc:'Chilled Coca-Cola, 50cl bottle.' }, // estimated price
  { id:'fanta', cat:'drink', name:'Fanta 50cl', price:2200, rate:4.7, n:3195, img:'fanta.webp', ph:'bottle orange', desc:'Chilled Fanta Orange, 50cl bottle.' },
  { id:'sprite', cat:'drink', name:'Sprite 60cl', price:2240, rate:4.3, n:557, img:'sprite.webp', ph:'bottle green', desc:'Chilled Sprite, 60cl bottle.' },
  { id:'pepsi', cat:'drink', name:'Pepsi 50cl', price:2200, rate:4.5, n:640, img:'pepsi.webp', ph:'bottle red', desc:'Chilled Pepsi, 50cl bottle.' }, // estimated price
  { id:'water', cat:'drink', name:'Eva Water 60cl', price:1000, rate:4.6, n:301, img:'water.webp', ph:'bottle green', desc:'Eva table water, 60cl bottle.' }, // estimated price
  { id:'oreo-shake', cat:'drink', name:'Oreo Milkshake', price:9500, rate:4.8, n:734, img:'oreo-shake.webp', ph:'shake', desc:'Thick vanilla shake blended with Oreo pieces, cream and chocolate drizzle.' }, // estimated price
  { id:'vanilla-shake', cat:'drink', name:'Vanilla Milkshake', price:8500, rate:4.6, n:615, img:'vanilla-shake.webp', ph:'shake', desc:'Thick vanilla shake topped with whipped cream.' }, // estimated price
];

export const CITIES = [
  { id:'abuja', name:'Abuja', mult:1.05, color:'#1E8C3A' },
  { id:'benin', name:'Benin', mult:1.10, color:'#7A2316' },
  { id:'lagos', name:'Lagos', mult:1.00, color:'#E5483A' },
  { id:'ph',    name:'PH',    mult:1.05, color:'#1C120D', isNew:true },
];

export const DELIVERY_FEE = 1500;

/* Options on the product page. Prices are Lagos prices (other cities use the same multiplier). */
export const EXTRAS = [
  { id:'cheese',   name:'Extra cheese',      price:800  },
  { id:'patty',    name:'Extra beef patty',  price:3500 },
  { id:'bacon',    name:'Beef bacon',        price:1500 },
  { id:'jalapeno', name:'Jalapeños',         price:500  },
  { id:'sauce',    name:'Extra Jazzy sauce', price:300  },
];
export const DRINKS = [   // swap the milkshake in a combo
  { id:'shake',  name:'Milkshake',      price:0 },
  { id:'coke',   name:'Coca-Cola 50cl', price:0 },
  { id:'fanta',  name:'Fanta 50cl',     price:0 },
  { id:'sprite', name:'Sprite 60cl',    price:0 },
  { id:'pepsi',  name:'Pepsi 50cl',     price:0 },
];
export const SIDES = [
  { id:'none',   name:'No side',      price:0    },
  { id:'fries',  name:'Extra French fries', price:4500 },
  { id:'nug5',   name:'5x Chicken Nuggets', price:6500 },
];
