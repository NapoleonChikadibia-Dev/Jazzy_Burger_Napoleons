/* Shared across every page: location, cart, prices, nav, footer, cards, toast. */
import { icon } from './icons.js';
export { icon };
import { PRODUCTS, CITIES, CATEGORIES, EXTRAS, DRINKS, SIDES } from './data.js';
export { PRODUCTS, CITIES, CATEGORIES, EXTRAS, DRINKS, SIDES };

/* ---------- storage (falls back to memory if blocked) ---------- */
const mem = {};
const get = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return mem[k] ?? d; } };
const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { mem[k] = v; } };

/* ---------- location ---------- */
export const getCity = () => CITIES.find(c => c.id === get('jz_city', null)) || null;
export function setCity(id){ set('jz_city', id); document.dispatchEvent(new CustomEvent('city')); }
const cityOrDefault = () => getCity() || CITIES.find(c => c.id === 'lagos');

/* ---------- money ---------- */
export const priceOf = p => { const m = cityOrDefault().mult; return m === 1 ? p.price : Math.round(p.price * m / 5) * 5; };
export const naira = n => '₦' + n.toLocaleString('en-NG', { minimumFractionDigits:2, maximumFractionDigits:2 });
export const byId = id => PRODUCTS.find(p => p.id === id);

/* ---------- cart ---------- */
/* ---------- options (extras, drink swap, side) ---------- */
export const optionsFor = p => ({ extras: p.cat === 'burger' || p.cat === 'combo', drink: p.cat === 'combo', side: p.cat === 'burger' || p.cat === 'combo' || p.cat === 'sharing' });
const cityPrice = n => { const m = cityOrDefault().mult; return m === 1 ? n : Math.round(n * m / 5) * 5; };
export const optPrice = o => cityPrice(o.price);
export const cleanOpts = (opts = {}) => ({ extras:[...(opts.extras || [])].sort(), drink:opts.drink && opts.drink !== 'shake' ? opts.drink : null, side:opts.side && opts.side !== 'none' ? opts.side : null });
export const unitPrice = it => { const o = it.opts || {}; return priceOf(byId(it.id))
  + (o.extras || []).reduce((s, x) => s + optPrice(EXTRAS.find(e => e.id === x) || { price:0 }), 0)
  + (o.side ? optPrice(SIDES.find(e => e.id === o.side) || { price:0 }) : 0); };
export const optsLabel = it => { const o = it.opts || {}, bits = [];
  if (o.extras?.length) bits.push(o.extras.map(x => EXTRAS.find(e => e.id === x)?.name).filter(Boolean).join(', '));
  if (o.drink) bits.push('with ' + DRINKS.find(d => d.id === o.drink)?.name);
  if (o.side) bits.push('+ ' + SIDES.find(d => d.id === o.side)?.name);
  return bits.join(' · '); };

/* ---------- cart (each line = product + its options) ---------- */
const keyOf = (id, opts) => id + '|' + JSON.stringify(opts);
export const getCart = () => get('jz_cart', []).filter(i => byId(i.id)).map(i => i.key ? i : { ...i, opts:cleanOpts(), key:keyOf(i.id, cleanOpts()) });
const saveCart = c => { set('jz_cart', c); document.dispatchEvent(new CustomEvent('cart')); };
export function addToCart(id, qty = 1, opts = {}){
  // first time: ask where to deliver, then add
  if (!getCity()){ openLocationPicker(true, () => addToCart(id, qty, opts)); return; }
  const o = cleanOpts(opts), key = keyOf(id, o), c = getCart(), it = c.find(i => i.key === key);
  it ? it.qty += qty : c.push({ key, id, qty, opts:o }); saveCart(c); bumpCart(); openDrawer();
  document.dispatchEvent(new CustomEvent('added', { detail:id }));
}
export function setQty(key, qty){ let c = getCart(); if (qty <= 0) c = c.filter(i => i.key !== key); else c.find(i => i.key === key).qty = qty; saveCart(c); }
export const clearCart = () => saveCart([]);
export const cartCount = () => getCart().reduce((s, i) => s + i.qty, 0);
export const cartSubtotal = () => getCart().reduce((s, i) => s + unitPrice(i) * i.qty, 0);

/* ---------- slide-out cart drawer ---------- */
let drawer;
function lineHTML(i, compact){ const p = byId(i.id), ol = optsLabel(i);
  return `<div class="dline"><a class="mini" href="product.html?id=${p.id}">${phHTML(p.ph)}<img src="img/menu/${p.img}" alt="" onerror="this.remove()"></a>
    <div class="dinfo"><a href="product.html?id=${p.id}"><b>${p.name}</b></a>${ol ? `<small>${ol}</small>` : ''}
      <div class="qty sm"><button data-q="${i.key}" data-d="-1" aria-label="Decrease ${p.name}">−</button><output>${i.qty}</output><button data-q="${i.key}" data-d="1" aria-label="Increase ${p.name}">+</button></div></div>
    <span class="dprice">${naira(unitPrice(i) * i.qty)}</span></div>`; }
export { lineHTML };
function drawDrawer(){ if (!drawer) return; const c = getCart();
  drawer.querySelector('.dbody').innerHTML = c.length ? c.map(i => lineHTML(i)).join('')
    : `<div class="empty" style="padding:30px 0"><div class="buns"><i class="top"></i><i class="bot"></i></div><h3>Nothing here yet</h3><p>Add a burger and it'll show up here.</p></div>`;
  drawer.querySelector('.dcount').textContent = cartCount();
  drawer.querySelector('.dsub').textContent = naira(cartSubtotal());
  drawer.querySelector('.dfoot').hidden = !c.length; }
export function openDrawer(){
  if (!drawer){
    drawer = document.createElement('div'); drawer.className = 'drawer';
    drawer.innerHTML = `<div class="dshade" data-close></div><aside class="dpanel" role="dialog" aria-modal="true" aria-label="Your cart">
      <header><h3>Your cart <span class="dcount"></span></h3><button class="dx" data-close aria-label="Close cart">${icon('close',20)}</button></header>
      <div class="dbody"></div>
      <footer class="dfoot"><div class="row"><span>Subtotal</span><b class="dsub"></b></div><small>Delivery and promo codes are added at checkout.</small>
        <a class="btn btn-red" href="cart.html">Checkout ${icon('arrowR',18)}</a><button class="btn btn-outline" data-close>Keep shopping</button></footer></aside>`;
    document.body.appendChild(drawer);
    drawer.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeDrawer();
      const q = e.target.closest('[data-q]'); if (q){ const it = getCart().find(i => i.key === q.dataset.q); if (it) setQty(it.key, it.qty + +q.dataset.d); } });
    addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });
    document.addEventListener('cart', drawDrawer); document.addEventListener('city', drawDrawer);
  }
  drawDrawer(); requestAnimationFrame(() => drawer.classList.add('open')); drawer.querySelector('.dx').focus({ preventScroll:true });
}
export function closeDrawer(){ drawer?.classList.remove('open'); }

/* ---------- account (demo: kept in this browser only; a real site checks this on the server) ---------- */
export const getUser = () => get('jz_user', null);
export function register({ name, phone, email, pass }){
  const users = get('jz_users', {}); const key = email.trim().toLowerCase();
  if (users[key]) return { error:'An account with this email already exists. Log in instead.' };
  users[key] = { name:name.trim(), phone, email:key, pass }; set('jz_users', users);
  set('jz_pending', key); return { ok:true };
}
export function verifyPending(){ const key = get('jz_pending', null), u = get('jz_users', {})[key]; if (!u) return null; set('jz_user', { name:u.name, email:u.email, phone:u.phone }); set('jz_pending', null); return u; }
export const pendingUser = () => get('jz_users', {})[get('jz_pending', null)] || null;
export function login(email, pass){
  const u = get('jz_users', {})[email.trim().toLowerCase()];
  if (!u || u.pass !== pass) return { error:'That email and password don\'t match. Try again.' };
  set('jz_user', { name:u.name, email:u.email, phone:u.phone }); return { ok:true };
}
export function logout(){ set('jz_user', null); location.href = 'index.html'; }
export const nextUrl = () => { const n = new URLSearchParams(location.search).get('next'); return n && /^[\w-]+\.html(#[\w-]+)?$/.test(n) ? n : 'index.html'; };

/* ---------- favourites ---------- */
export const getFavs = () => get('jz_favs', []);
export function toggleFav(id){ const f = getFavs(), on = !f.includes(id); set('jz_favs', on ? [...f, id] : f.filter(x => x !== id)); document.dispatchEvent(new CustomEvent('favs')); return on; }

/* ---------- orders ---------- */
export const getOrders = () => get('jz_orders', []);
export function placeOrder(total){
  const c = getCart(); if (!c.length) return null;
  const o = { id:'JZ' + Math.floor(100000 + Math.random() * 900000), at:Date.now(), city:cityOrDefault().name, total,
    items:c.map(i => ({ id:i.id, qty:i.qty, opts:i.opts, price:unitPrice(i) })) };
  set('jz_orders', [o, ...getOrders()]); saveCart([]); return o;
}
// demo timeline so tracking moves while you watch: minutes after ordering
export const STAGES = ['Order confirmed','Preparing your food','Rider on the way','Delivered'];
export const stageOf = o => { const m = (Date.now() - o.at) / 60000; return m < 1 ? 0 : m < 3 ? 1 : m < 8 ? 2 : 3; };

/* ---------- toast ---------- */
let tt;
export function toast(msg){
  let t = document.getElementById('toast');
  if (!t){ t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; t.setAttribute('role','status'); document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 1900);
}
function bumpCart(){ const b = document.getElementById('cartBtn'); if (!b) return; b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }

/* ---------- placeholder art (shown until a real photo loads) ---------- */
export function phHTML(ph){
  if (ph.startsWith('combo')) return `<div class="ph ph-combo">${phHTML(ph.includes('chicken') ? 't lt tm pc b' : ph.includes('double') ? 't lt pc ch pc b' : 't lt tm ch pb b')}<i class="cupw"></i></div>`;
  if (ph.startsWith('bottle')) return `<div class="ph"><i class="bottle ${ph.split(' ')[1]}"></i></div>`;
  if (ph === 'shake') return `<div class="ph"><i class="cupw big"></i></div>`;
  if (ph === 'fries') return `<div class="ph"><i class="fry"></i><i class="frybox"></i></div>`;
  if (ph === 'wings') return `<div class="ph ph-wings"><i></i><i></i><i></i></div>`;
  return `<div class="ph">${ph.split(' ').map(c => `<i class="${c}"></i>`).join('')}</div>`;
}

/* ---------- product card (same look everywhere) ---------- */
export function cardHTML(p){
  return `<article class="card" data-id="${p.id}" data-cat="${p.cat}">
    <a class="thumb" href="product.html?id=${p.id}" aria-label="${p.name}">
      ${phHTML(p.ph)}
      <img src="img/menu/${p.img}" alt="" loading="lazy" onerror="this.remove()">
      ${p.badge ? `<span class="badge">${p.badge}</span>` : ''}
    </a>
    <button class="heart" data-fav="${p.id}" aria-label="Save ${p.name}" aria-pressed="${getFavs().includes(p.id)}">${icon('heart',17)}</button>
    <div class="card-body">
      <div class="row"><h3><a href="product.html?id=${p.id}">${p.name}</a></h3><span class="time">45-60 min</span></div>
      <div class="row"><span class="rate">${icon('star',14,'star')} ${p.rate.toFixed(1)} (${p.n.toLocaleString()})</span><span class="price">${naira(priceOf(p))}</span></div>
      <button class="add" data-add="${p.id}"><span>+</span> Add to cart</button>
    </div>
  </article>`;
}
// one click handler for every card on any page
document.addEventListener('click', e => {
  const a = e.target.closest('[data-add]'); if (a){ addToCart(a.dataset.add); return; }
  const h = e.target.closest('[data-fav]'); if (h){ const on = toggleFav(h.dataset.fav); document.querySelectorAll(`[data-fav="${h.dataset.fav}"]`).forEach(b => b.setAttribute('aria-pressed', on)); toast(on ? 'Saved to favourites' : 'Removed from favourites'); }
});

/* ---------- nav ---------- */
const PIN = icon('pin',17);
export function renderNav(active = ''){
  const el = document.getElementById('nav'); if (!el) return;
  el.className = 'nav';
  el.innerHTML = `<div class="wrap nav-in">
    <a href="index.html" class="logo" aria-label="Jazzy's Burger home"><img src="img/logo.webp" alt="Jazzy's Burger"></a>
    <div class="locwrap">
      <button class="loc" type="button" id="locBtn" aria-haspopup="listbox" aria-expanded="false">${PIN}<span id="locName">${cityOrDefault().name}</span>${icon('chevD',15)}</button>
      <ul class="locmenu" id="locMenu" role="listbox" hidden>
        ${CITIES.map(c => `<li><button role="option" data-city="${c.id}">${c.name}${c.isNew ? '<em>New</em>' : ''}<i class="tick">${icon('check',12)}</i></button></li>`).join('')}
      </ul>
    </div>
    <nav aria-label="Main">
      <a href="index.html#menu">Menu</a>
      <a href="index.html#inside">What's inside</a>
      <a href="products.html" class="${active === 'products' ? 'on' : ''}">All products</a>
      <a href="index.html#app">Get the app</a>
    </nav>
    <div class="nav-actions">
      ${accountHTML()}
      <a class="pill pill-dark" href="cart.html" id="cartBtn">${icon('cart',18)}Cart <b id="cartCount">${cartCount()}</b></a>
    </div>
  </div>`;
  const btn = document.getElementById('locBtn'), menu = document.getElementById('locMenu');
  const mark = () => menu.querySelectorAll('[data-city]').forEach(b => b.setAttribute('aria-selected', b.dataset.city === cityOrDefault().id));
  mark();
  btn.addEventListener('click', e => { e.stopPropagation(); menu.hidden = !menu.hidden; btn.setAttribute('aria-expanded', !menu.hidden); });
  menu.addEventListener('click', e => { const b = e.target.closest('[data-city]'); if (!b) return; setCity(b.dataset.city); menu.hidden = true; btn.setAttribute('aria-expanded', false); });
  document.addEventListener('click', () => { menu.hidden = true; btn.setAttribute('aria-expanded', false); });
  wireAccount();
  document.addEventListener('cart', () => { document.getElementById('cartCount').textContent = cartCount(); });
  document.addEventListener('city', () => { document.getElementById('locName').textContent = cityOrDefault().name; mark(); toast('Showing prices for ' + cityOrDefault().name); });
}

/* ---------- account menu ---------- */
const ico = k => icon(k === 'out' ? 'logout' : k, 19);
const initials = n => n.split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
function accountHTML(){
  const u = getUser();
  if (!u) return `<a class="pill pill-ghost" href="login.html?next=${encodeURIComponent(location.pathname.split('/').pop() || 'index.html')}">${icon('user',17)}Login</a>`;
  return `<div class="acct"><button class="avatar-btn" id="acctBtn" aria-haspopup="menu" aria-expanded="false" aria-label="Your account"><span class="avatar">${initials(u.name)}</span></button>
    <div class="acct-menu" id="acctMenu" role="menu" hidden>
      <a class="acct-head" href="account.html#profile"><span class="avatar lg">${initials(u.name)}</span><span><b>${u.name}</b><small>${u.email}</small></span>${icon('chevR',18)}</a>
      <a role="menuitem" href="products.html">${ico('grid')}View all products</a>
      <a role="menuitem" href="account.html#orders">${ico('bag')}Pending orders</a>
      <a role="menuitem" href="account.html#track">${ico('pin')}Track orders</a>
      <a role="menuitem" href="account.html#favorites">${ico('heart')}Favourites</a>
      <a role="menuitem" href="account.html#ranking">${ico('trophy')}Ranking</a>
      <button role="menuitem" class="out" id="logoutBtn">${ico('out')}Log out</button>
    </div></div>`;
}
function wireAccount(){
  const b = document.getElementById('acctBtn'); if (!b) return; const m = document.getElementById('acctMenu');
  b.addEventListener('click', e => { e.stopPropagation(); m.hidden = !m.hidden; b.setAttribute('aria-expanded', !m.hidden); });
  document.addEventListener('click', e => { if (!m.contains(e.target)) { m.hidden = true; b.setAttribute('aria-expanded', false); } });
  document.getElementById('logoutBtn').addEventListener('click', logout);
}

/* ---------- location picker (first visit) ---------- */
const SHAPES = {
  abuja:'M30 12c10-4 22 2 24 12s-4 14-2 22-8 16-18 14-16-10-14-20 0-8 2-14 2-12 8-14Z',
  benin:'M22 10l10 4 8-2 6 8-2 8 8 6-4 10 4 8-10 4-6-6-10 4-6-8 2-10-6-6 4-8 6-4Z',
  lagos:'M6 34c8-2 14 2 22-1s14 0 22-2 12 2 16 0l-2 6c-8 2-14-1-22 1s-14 1-22 2-10-1-14 0Z',
  ph:'M14 18c6-6 14-2 20-6s14 0 18 6 10 4 8 12-8 6-10 12-12 4-18 2-12 4-16-2-8-6-6-12 0-8 4-12Z',
};
// simplified Nigeria outline in a 0 to 100 box, with rough city positions
const NG = 'M3 70 7 54 14 40 16 22 30 14 46 6 60 10 74 4 88 8 98 18 94 32 86 46 80 62 66 70 56 86 44 97 34 91 22 84 10 80Z';
const PTS = { lagos:[9,74], benin:[29,72], ph:[41,90], abuja:[50,48] };
export function mapSVG(sel){
  return `<svg viewBox="0 0 100 100" class="ngmap" aria-hidden="true">
    <path d="${NG}" fill="#F6EFE8" stroke="#E5D7C9" stroke-width=".8"/>
    ${Object.entries(PTS).map(([k,[x,y]]) => `<g class="${k === sel ? 'sel' : ''}"><circle cx="${x}" cy="${y}" r="${k === sel ? 11 : 0}" class="halo"/><circle cx="${x}" cy="${y}" r="${k === sel ? 3.2 : 1.8}" class="dot"/></g>`).join('')}
  </svg>`;
}
export function openLocationPicker(force = false, onDone){
  if (!force && getCity()) return;
  const m = document.createElement('div'); m.className = 'locmodal'; m.setAttribute('role','dialog'); m.setAttribute('aria-modal','true'); m.setAttribute('aria-label','Choose your location');
  let sel = (getCity() || {}).id || 'lagos';
  const paint = () => {
    m.innerHTML = `<div class="locbox">
      <div class="map">${mapSVG(sel)}</div>
      <h3>Where should we deliver?</h3>
      <p>Pick your city so we can show the right prices.</p>
      <div class="cities">${CITIES.map(c => `<button data-pick="${c.id}" class="${c.id === sel ? 'on' : ''}">
        <span class="shape"><svg viewBox="0 0 70 60"><path d="${SHAPES[c.id]}" fill="${c.color}"/></svg></span>${c.name}${c.isNew ? '<em>New</em>' : ''}</button>`).join('')}</div>
      <button class="btn btn-red go" id="locGo">Continue to ${CITIES.find(c => c.id === sel).name} ${icon('arrowR',18)}</button>
    </div>`;
    m.querySelectorAll('[data-pick]').forEach(b => b.addEventListener('click', () => { sel = b.dataset.pick; paint(); m.querySelector('#locGo').focus(); }));
    m.querySelector('#locGo').addEventListener('click', () => { setCity(sel); m.classList.add('out'); setTimeout(() => m.remove(), 300); document.body.style.overflow = ''; onDone && onDone(); });
  };
  paint(); document.body.appendChild(m); document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => m.classList.add('in'));
}

/* ---------- footer ---------- */
export function renderFooter(){
  const f = document.getElementById('footer'); if (!f) return;
  f.className = 'foot';
  f.innerHTML = `<div class="mask" aria-hidden="true">Jazzy's Burger</div>
  <div class="wrap">
    <div class="foot-top">
      <img src="img/logo.webp" alt="Jazzy's Burger" class="foot-logo">
      <p class="foot-tag">The <em class="script yel">Jazz</em> is in every bite</p>
      <div class="foot-badges"><span>${icon('headset',18)}24/7 support</span><span>${icon('shield',18)}Secure payment</span></div>
    </div>
    <div class="foot-mid">
      <div><h4>Need help?</h4><div class="contact"><a href="tel:+2349074666655">+234 907 466 6655</a><a href="mailto:help@jazzysburger.com">help@jazzysburger.com</a></div></div>
      <div class="socials" aria-label="Social links">
        <a href="#" aria-label="X / Twitter"><svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M18.2 2.3h3.4l-7.4 8.4L23 21.7h-6.8l-5.3-7-6.1 7H1.4l7.9-9L.9 2.3h7l4.8 6.4 5.5-6.4Zm-1.2 17.4h1.9L7 4.2H5Z"/></svg></a>
        <a href="#" aria-label="Facebook"><svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M14 8h3V4h-3c-2.8 0-4 1.9-4 4.5V10H7v4h3v8h4v-8h3l1-4h-4V8.6c0-.4.3-.6.6-.6Z"/></svg></a>
        <a href="#" aria-label="Instagram"><svg viewBox="0 0 24 24" width="20" height="20"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.3" cy="6.7" r="1.2" fill="currentColor"/></svg></a>
        <a href="#" aria-label="YouTube"><svg viewBox="0 0 24 24" width="22" height="22"><path fill="currentColor" d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8ZM9.7 15V9l5.8 3-5.8 3Z"/></svg></a>
      </div>
    </div>
    <div class="foot-bot">
      <span>© JJB Concepts · Concept redesign by <strong>Napoleon Chikadibia</strong></span>
      <span><a href="#">Privacy Policy</a><a href="#">Terms &amp; Conditions</a></span>
    </div>
  </div>`;
}

/* boot shared chrome on every page */
/* slim, non-blocking bar under the nav until a city is chosen */
function locBar(){
  if (getCity() || sessionStorage.getItem('jz_bar_off')) return;
  const nav = document.getElementById('nav'); if (!nav) return;
  const b = document.createElement('div'); b.className = 'locbar'; b.setAttribute('role','region'); b.setAttribute('aria-label','Choose delivery city');
  b.innerHTML = `<div class="wrap"><span>${PIN} <b>Where should we deliver?</b> <em>Prices depend on your city.</em></span>
    <span class="chips">${CITIES.map(c => `<button data-bar="${c.id}">${c.name}</button>`).join('')}</span><button class="x" aria-label="Dismiss">${icon('close',18)}</button></div>`;
  nav.after(b);
  b.addEventListener('click', e => { const c = e.target.closest('[data-bar]'); if (c){ setCity(c.dataset.bar); }
    if (e.target.closest('.x')){ try { sessionStorage.setItem('jz_bar_off', 1); } catch {} b.remove(); } });
  document.addEventListener('city', () => b.remove(), { once:true });
}
export function boot(active){ renderNav(active); renderFooter(); locBar(); }
