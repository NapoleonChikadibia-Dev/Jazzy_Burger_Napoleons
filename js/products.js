import { boot, PRODUCTS, CATEGORIES, cardHTML, priceOf, icon } from './store.js';
boot('products');

const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const state = { q: params.get('q') || '', cats: new Set(params.get('cat') ? [params.get('cat')] : []), min: null, max: null, sort: 'default' };

$('cats').innerHTML = CATEGORIES.map(c => `<li><label><span class="ico">${icon(c.icon,20)}</span>${c.name}
  <span class="count">${PRODUCTS.filter(p => p.cat === c.id).length}</span><input type="checkbox" value="${c.id}" ${state.cats.has(c.id) ? 'checked' : ''}></label></li>`).join('');
$('q').value = state.q;

const num = v => { const n = parseFloat(String(v).replace(/[^\d.]/g, '')); return isNaN(n) ? null : n; };
function render(){
  const q = state.q.trim().toLowerCase();
  let list = PRODUCTS.filter(p =>
    (!state.cats.size || state.cats.has(p.cat)) &&
    (!q || (p.name + ' ' + p.desc).toLowerCase().includes(q)) &&
    (state.min == null || priceOf(p) >= state.min) &&
    (state.max == null || priceOf(p) <= state.max));
  const sorters = { low:(a,b)=>priceOf(a)-priceOf(b), high:(a,b)=>priceOf(b)-priceOf(a), rate:(a,b)=>b.rate-a.rate, pop:(a,b)=>b.n-a.n };
  if (sorters[state.sort]) list = [...list].sort(sorters[state.sort]);

  if (!list.length){ $('results').innerHTML = `<div class="empty-res"><strong>Nothing matches that</strong>Try another word, or clear the filters and start again.</div>`; return; }
  // grouped by category when unsorted, one flat grid when sorted
  $('results').innerHTML = state.sort === 'default'
    ? CATEGORIES.map(c => { const g = list.filter(p => p.cat === c.id); return g.length ? `<div class="group"><h2>${c.name} <small>${g.length} item${g.length > 1 ? 's' : ''}</small></h2><div class="grid">${g.map(cardHTML).join('')}</div></div>` : ''; }).join('')
    : `<div class="group"><h2>${list.length} results</h2><div class="grid">${list.map(cardHTML).join('')}</div></div>`;
}
$('q').addEventListener('input', e => { state.q = e.target.value; render(); });
$('sort').addEventListener('change', e => { state.sort = e.target.value; render(); });
$('min').addEventListener('input', e => { state.min = num(e.target.value); render(); });
$('max').addEventListener('input', e => { state.max = num(e.target.value); render(); });
$('cats').addEventListener('change', e => { e.target.checked ? state.cats.add(e.target.value) : state.cats.delete(e.target.value); render(); });
$('reset').addEventListener('click', () => { Object.assign(state, { q:'', min:null, max:null, sort:'default' }); state.cats.clear();
  ['q','min','max'].forEach(i => $(i).value = ''); $('sort').value = 'default'; $('cats').querySelectorAll('input').forEach(i => i.checked = false); render(); });
document.addEventListener('city', render);
render();
