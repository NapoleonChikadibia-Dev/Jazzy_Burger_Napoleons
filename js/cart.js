import { icon } from './icons.js';
import { boot, byId, priceOf, naira, phHTML, getCart, setQty, clearCart, cartSubtotal, cartCount, getCity, toast, PRODUCTS, cardHTML, getUser, placeOrder, unitPrice, optsLabel } from './store.js';
import { DELIVERY_FEE } from './data.js';
boot('cart');

const root = document.getElementById('cartRoot');
let discount = 0;
function render(){
  const c = getCart();
  if (!c.length){
    root.innerHTML = `<div class="empty" style="padding:40px 0 20px"><div class="buns"><i class="top"></i><i class="bot"></i></div>
      <h3>Nothing here yet</h3><p>Not sure where to start? The Double Beef is what most people get.</p><a class="btn btn-red" href="product.html?id=double-beef">Try the Double Beef ${icon('arrowR',18)}</a></div>
      <section class="related"><h2 style="font-size:34px;margin-bottom:20px">What people are <span class="accent">ordering</span></h2>
      <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(240px,1fr))">${[...PRODUCTS].sort((a,b)=>b.n-a.n).slice(0,4).map(cardHTML).join('')}</div></section>`;
    return;
  }
  const sub = cartSubtotal(), disc = Math.round(sub * discount), total = sub - disc + DELIVERY_FEE;
  root.innerHTML = `<div class="cart-wrap">
    <div>
      <div class="lines">${c.map(i => { const p = byId(i.id), ol = optsLabel(i); return `<div class="line">
        <a class="mini" href="product.html?id=${p.id}">${phHTML(p.ph)}<img src="img/menu/${p.img}" alt="" onerror="this.remove()"></a>
        <div><h3><a href="product.html?id=${p.id}">${p.name}</a></h3><p>${ol ? `<span class="opts">${ol}</span><br>` : ''}${naira(unitPrice(i))} each · 45-60 min</p>
          <div class="qty"><button data-dec="${i.key}" aria-label="Decrease ${p.name}">−</button><output>${i.qty}</output><button data-inc="${i.key}" aria-label="Increase ${p.name}">+</button></div></div>
        <div class="right"><span class="lt">${naira(unitPrice(i) * i.qty)}</span><button class="rm" data-rm="${i.key}">Remove</button></div>
      </div>`; }).join('')}</div>
      <div style="display:flex;justify-content:space-between;margin-top:18px"><a href="products.html" style="font-weight:700;color:var(--red);display:inline-flex;align-items:center;gap:6px">${icon('arrowL',16)} Keep shopping</a><button id="clr" style="font-weight:700;color:var(--muted)">Clear cart</button></div>
    </div>
    <aside class="summary" aria-label="Order summary">
      <h3>Order summary</h3>
      <dl>
        <dt>Items (${cartCount()})</dt><dd>${naira(sub)}</dd>
        ${disc ? `<dt style="color:var(--red)">Promo JAZZY10</dt><dd style="color:var(--red)">−${naira(disc)}</dd>` : ''}
        <dt>Delivery to ${(getCity() || { name:'Lagos' }).name}</dt><dd>${naira(DELIVERY_FEE)}</dd>
        <dt class="total">Total</dt><dd class="total">${naira(total)}</dd>
      </dl>
      <form class="promo" id="promo"><input placeholder="Promo code" aria-label="Promo code" id="code"><button>Apply</button></form>
      <button class="btn btn-red" id="checkout">Checkout · ${naira(total)}</button>
      <p class="note">${getUser() ? `${icon('lock',14)} Secure payment · Arrives in 45-60 min` : 'You\'ll log in or sign up before paying.'}</p>
    </aside>
  </div>`;
}
root.addEventListener('click', e => {
  const t = e.target.closest('[data-dec],[data-inc],[data-rm],#clr,#checkout'); if (!t) return;
  const it = k => getCart().find(i => i.key === k);
  if (t.dataset.dec) setQty(t.dataset.dec, it(t.dataset.dec).qty - 1);
  else if (t.dataset.inc) setQty(t.dataset.inc, it(t.dataset.inc).qty + 1);
  else if (t.dataset.rm) setQty(t.dataset.rm, 0);
  else if (t.id === 'clr') clearCart();
  else if (t.id === 'checkout'){
    if (!getUser()){ toast('Log in to place your order'); setTimeout(() => location.href = 'login.html?next=cart.html', 700); return; }
    const sub = cartSubtotal(), total = sub - Math.round(sub * discount) + DELIVERY_FEE;
    t.disabled = true; t.textContent = 'Placing order…';
    setTimeout(() => { const o = placeOrder(total); location.href = 'account.html#track'; }, 800);
  }
});
root.addEventListener('submit', e => { e.preventDefault(); const v = document.getElementById('code').value.trim().toUpperCase();
  if (v === 'JAZZY10'){ discount = .1; toast('Promo applied: 10% off'); render(); } else toast('That code is not valid'); });
document.addEventListener('cart', render); document.addEventListener('city', render);
render();
