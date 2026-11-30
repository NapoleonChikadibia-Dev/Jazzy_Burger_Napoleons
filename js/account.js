import { icon } from './icons.js';
import { boot, getUser, getOrders, stageOf, STAGES, getFavs, byId, naira, cardHTML, logout, addToCart } from './store.js';

if (!getUser()) location.replace('login.html?next=account.html' + (location.hash || ''));
boot('account');

const $ = id => document.getElementById(id);
const u = getUser() || { name:'', email:'', phone:'' };
const SVG = p => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${p}</svg>`;
const TABS = [
  { id:'orders',    name:'Pending orders', icon:'bag', count:() => getOrders().filter(o => stageOf(o) < 3).length },
  { id:'track',     name:'Track orders',   icon:'pin' },
  { id:'favorites', name:'Favourites',     icon:'heart', count:() => getFavs().length },
  { id:'ranking',   name:'Ranking',        icon:'trophy' },
  { id:'profile',   name:'Profile',        icon:'user' },
];
const initials = n => n.split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
const when = t => new Date(t).toLocaleString('en-NG', { day:'numeric', month:'short', hour:'numeric', minute:'2-digit' });
const itemsHTML = o => o.items.map(i => `<span>${i.qty} x ${byId(i.id)?.name || i.id}</span>`).join('');
const empty = (title, text, cta = `<a class="btn btn-red" href="products.html">Browse the menu ${icon('arrowR',18)}</a>`) =>
  `<div class="empty" style="padding:30px 0"><div class="buns"><i class="top"></i><i class="bot"></i></div><h3>${title}</h3><p>${text}</p>${cta}</div>`;

function side(active){
  $('accSide').innerHTML = `<div class="who"><span class="avatar lg">${initials(u.name)}</span><span><b>${u.name}</b><small>${u.email}</small></span></div>` +
    TABS.map(t => { const n = t.count ? t.count() : 0; return `<a href="#${t.id}" ${t.id === active ? 'aria-current="page"' : ''}>${icon(t.icon,19)}${t.name}${n ? `<span class="count">${n}</span>` : ''}</a>`; }).join('') +
    `<a href="#" id="out" style="color:var(--red)">${icon('logout',19)}Log out</a>`;
  $('out').onclick = e => { e.preventDefault(); logout(); };
}

const VIEWS = {
  orders(){
    const list = getOrders().filter(o => stageOf(o) < 3);
    return `<h2>Pending <span class="accent">orders</span></h2>` + (list.length ? list.map(o => { const s = stageOf(o); return `<article class="order">
      <div class="order-top"><div><b>#${o.id}</b><small>${when(o.at)} · Delivery to ${o.city}</small></div><span class="pill-stage s${s}">${STAGES[s]}</span></div>
      <div class="order-items">${itemsHTML(o)}</div>
      <div class="order-foot"><span class="total">${naira(o.total)}</span><a class="btn btn-dark" href="#track" style="padding:11px 20px;font-size:15px">Track order ${icon('arrowR',18)}</a></div></article>`; }).join('')
      : empty('No pending orders', 'Your active orders show here until they reach your door.'));
  },
  track(){
    const list = getOrders();
    if (!list.length) return `<h2>Track <span class="accent">orders</span></h2>` + empty('Nothing to track yet', 'Place an order and follow it from our grill to your gate.');
    return `<h2>Track <span class="accent">orders</span></h2>` + list.slice(0, 6).map(o => { const s = stageOf(o), mins = Math.max(0, 8 - Math.floor((Date.now() - o.at) / 60000));
      return `<article class="order">
        <div class="order-top"><div><b>#${o.id}</b><small>${when(o.at)} · ${o.city}</small></div><span class="pill-stage s${s}">${STAGES[s]}</span></div>
        <ol class="track">${STAGES.map((st, i) => `<li class="${i <= s ? 'on' : ''} ${i === s && s < 3 ? 'now' : ''}"><i>${i < s || s === 3 ? icon('check',16) : i + 1}</i>${st}</li>`).join('')}</ol>
        <div class="order-foot"><span class="eta">${s < 3 ? `Arriving in about <b>${mins} min</b> (demo timeline)` : '<b>Delivered.</b> Enjoy your meal!'}</span>
          <span style="display:flex;gap:10px;align-items:center"><span class="total">${naira(o.total)}</span>${s === 3 ? `<button class="btn btn-outline" data-reorder="${o.id}" style="padding:10px 18px;font-size:15px">Reorder</button>` : ''}</span></div>
      </article>`; }).join('');
  },
  favorites(){
    const f = getFavs().map(byId).filter(Boolean);
    return `<h2>Your <span class="accent">favourites</span></h2>` + (f.length ? `<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(230px,1fr))">${f.map(cardHTML).join('')}</div>`
      : empty('No favourites yet', 'Tap the heart on any burger to save it here.'));
  },
  ranking(){
    const spent = getOrders().reduce((s, o) => s + o.total, 0), mine = Math.round(spent / 100);
    const crowd = [['Tobi A.',4820],['Chioma E.',4310],['Seyi O.',3975],['Kelechi N.',3420],['Amaka U.',2890],['Bayo L.',2410],['Ifeoma C.',1980],['Dami R.',1460],['Uche P.',990],['Zainab M.',640]];
    const board = [...crowd.map(([n, p]) => ({ n, p })), { n:u.name + ' (you)', p:mine, me:true }].sort((a, b) => b.p - a.p);
    const pos = board.findIndex(r => r.me) + 1, ahead = board[pos - 2];
    return `<h2>Jazzy <span class="accent">ranking</span></h2>
      <div class="rank-me"><span class="big">#${pos}</span><p><strong>${mine.toLocaleString()} Jazzy points</strong><br>${ahead ? `${(ahead.p - mine + 1).toLocaleString()} more points takes you past ${ahead.n.replace(' (you)', '')} to #${pos - 1}.` : 'You top the board this month!'} You earn 1 point for every ₦100 you spend.</p></div>
      <ol class="board">${board.slice(0, 11).map((r, i) => `<li class="${r.me ? 'me' : ''}"><span class="pos">${i + 1}</span><span class="avatar">${initials(r.n)}</span><b>${r.n}</b><span class="pts">${r.p.toLocaleString()} pts</span></li>`).join('')}</ol>
      <p class="eta" style="margin-top:14px">Demo leaderboard: the other names are sample customers.</p>`;
  },
  profile(){
    const orders = getOrders();
    return `<h2>Your <span class="accent">profile</span></h2>
      <dl class="profile"><div><dt>Name</dt><dd>${u.name}</dd></div><div><dt>Email</dt><dd>${u.email}</dd></div><div><dt>Phone</dt><dd>${u.phone.replace(/^\+234(\d{3})(\d{3})(\d{4})$/, '+234 $1 $2 $3')}</dd></div>
      <div><dt>Orders</dt><dd>${orders.length}</dd></div><div style="border:0;padding:0"><dt>Total spent</dt><dd>${naira(orders.reduce((s, o) => s + o.total, 0))}</dd></div></dl>`;
  },
};

function show(){
  const id = (location.hash || '#orders').slice(1), v = VIEWS[id] ? id : 'orders';
  side(v); $('accMain').innerHTML = VIEWS[v]();
}
$('accMain').addEventListener('click', e => { const r = e.target.closest('[data-reorder]'); if (!r) return;
  getOrders().find(o => o.id === r.dataset.reorder).items.forEach(i => addToCart(i.id, i.qty)); location.href = 'cart.html'; });
addEventListener('hashchange', show);
document.addEventListener('favs', () => { if (location.hash === '#favorites') show(); else side((location.hash || '#orders').slice(1)); });
show();
setInterval(() => { if (['#track', '#orders', ''].includes(location.hash)) show(); }, 20000);   // tracking moves on its own
