import { icon } from './icons.js';
import { boot, PRODUCTS, byId, priceOf, naira, phHTML, cardHTML, addToCart, getCart, setQty, clearCart, cartSubtotal,
         EXTRAS, DRINKS, SIDES, optionsFor, optPrice, unitPrice, lineHTML } from './store.js';
boot('products');

const $ = id => document.getElementById(id);
const p = byId(new URLSearchParams(location.search).get('id')) || PRODUCTS[0];
const can = optionsFor(p);
let qty = 1;
document.title = p.name + " | Jazzy's Burger";
$('crumb').textContent = p.name;
$('media').innerHTML = phHTML(p.ph) + `<img src="img/menu/${p.img}" alt="${p.name}" onerror="this.remove()">`;
$('pname').textContent = p.name;
$('pmeta').innerHTML = `45-60 min · ${icon('star',15,'star')} ${p.rate.toFixed(1)} (${p.n.toLocaleString()})`;
$('pdesc').textContent = p.desc;

/* ---------- options ---------- */
const plus = n => n ? `+${naira(n)}` : 'Included';
function drawOptions(){
  const keep = readOpts();
  let html = '';
  if (can.extras) html += `<fieldset><legend>Make it extra <small>Optional</small></legend>${EXTRAS.map(x =>
    `<label class="opt"><input type="checkbox" name="extras" value="${x.id}" ${keep.extras.includes(x.id) ? 'checked' : ''}><span>${x.name}</span><em>${plus(optPrice(x))}</em></label>`).join('')}</fieldset>`;
  if (can.drink) html += `<fieldset><legend>Choose your drink</legend>${DRINKS.map(x =>
    `<label class="opt"><input type="radio" name="drink" value="${x.id}" ${(keep.drink || 'shake') === x.id ? 'checked' : ''}><span>${x.name}</span><em>${plus(optPrice(x))}</em></label>`).join('')}</fieldset>`;
  if (can.side) html += `<fieldset><legend>Add a side</legend>${SIDES.map(x =>
    `<label class="opt"><input type="radio" name="side" value="${x.id}" ${(keep.side || 'none') === x.id ? 'checked' : ''}><span>${x.name}</span><em>${x.price ? plus(optPrice(x)) : ''}</em></label>`).join('')}</fieldset>`;
  $('opts').innerHTML = html; $('opts').hidden = !html;
}
function readOpts(){
  const f = $('opts'); if (!f || !f.elements.length) return { extras:[], drink:null, side:null };
  return { extras:[...f.querySelectorAll('[name=extras]:checked')].map(i => i.value),
           drink:f.querySelector('[name=drink]:checked')?.value || null, side:f.querySelector('[name=side]:checked')?.value || null };
}
const drawPrice = () => { $('pprice').textContent = naira(unitPrice({ id:p.id, opts:readOpts() }) * qty); $('addBtn').textContent = `${innerWidth < 430 ? 'Add' : 'Add to cart'} · ${naira(unitPrice({ id:p.id, opts:readOpts() }) * qty)}`; };
drawOptions(); drawPrice(); addEventListener('resize', drawPrice);
$('opts').addEventListener('change', drawPrice);
$('minus').onclick = () => { qty = Math.max(1, qty - 1); $('qty').textContent = qty; drawPrice(); };
$('plus').onclick = () => { qty++; $('qty').textContent = qty; drawPrice(); };
$('addBtn').onclick = () => { addToCart(p.id, qty, readOpts()); qty = 1; $('qty').textContent = 1; drawPrice(); };

/* ---------- side cart ---------- */
function side(){
  const c = getCart();
  $('sideCart').innerHTML = `<header><h3>Your cart</h3>${c.length ? '<button id="clr">Clear all</button>' : ''}</header>` + (c.length
    ? `<div class="dlines">${c.map(i => lineHTML(i)).join('')}</div>
       <div class="summary" style="padding:16px 4px 0;background:none"><dl><dt>Subtotal</dt><dd>${naira(cartSubtotal())}</dd></dl><a class="btn btn-red" href="cart.html">Go to checkout ${icon('arrowR',18)}</a></div>`
    : `<div class="empty"><div class="buns"><i class="top"></i><i class="bot"></i></div><h3>Nothing here yet</h3><p>Pick your options and add it to your cart.</p><a class="btn btn-outline" href="products.html">View menu</a></div>`);
  const clr = $('clr'); if (clr) clr.onclick = clearCart;
}
$('sideCart').addEventListener('click', e => { const q = e.target.closest('[data-q]'); if (!q) return; e.preventDefault();
  const it = getCart().find(i => i.key === q.dataset.q); if (it) setQty(it.key, it.qty + +q.dataset.d); });
const rel = () => $('related').innerHTML = PRODUCTS.filter(x => x.cat === p.cat && x.id !== p.id).concat(PRODUCTS.filter(x => x.cat !== p.cat)).slice(0, 4).map(cardHTML).join('');
document.addEventListener('cart', side);
document.addEventListener('city', () => { drawOptions(); drawPrice(); addEventListener('resize', drawPrice); side(); rel(); });
side(); rel();
