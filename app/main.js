import { deals, fetchedAt } from './data.js';

const $ = (sel) => document.querySelector(sel);
const state = { q: '', store: '', category: '', minDiscount: 0, sort: 'score' };

const money = (n) => n % 1 === 0 ? `$${n}` : `$${n.toFixed(2)}`;
const fmtTime = (iso) => {
  const d = new Date(iso);
  return d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
};

// Populate store and category filters from the data itself.
function buildFilters() {
  const stores = [...new Set(deals.map(d => d.store))].sort();
  const cats = [...new Set(deals.map(d => d.category))].sort();
  for (const s of stores) $('#store').insertAdjacentHTML('beforeend', `<option value="${s}">${s}</option>`);
  for (const c of cats) $('#category').insertAdjacentHTML('beforeend', `<option value="${c}">${c}</option>`);
}

function filtered() {
  const q = state.q.trim().toLowerCase();
  let list = deals.filter(d =>
    (!state.store || d.store === state.store) &&
    (!state.category || d.category === state.category) &&
    (d.discountPct >= state.minDiscount) &&
    (!q || (d.title + ' ' + d.store + ' ' + d.category + ' ' + (d.note || '')).toLowerCase().includes(q))
  );
  const key = state.sort;
  const cmp = {
    score: (a, b) => b.score - a.score,
    discount: (a, b) => b.discountPct - a.discountPct || b.score - a.score,
    savings: (a, b) => b.savings - a.savings || b.score - a.score,
    price: (a, b) => a.price - b.price || b.score - a.score,
  }[key];
  return list.sort(cmp);
}

const maxScore = Math.max(...deals.map(d => d.score), 1);

function card(d) {
  const pct = Math.max(4, Math.round((d.score / maxScore) * 100));
  return `<article class="card">
    <div class="card-top">
      <h3>${escapeHtml(d.title)}</h3>
      <div class="badges">
        <span class="badge discount">−${d.discountPct}%</span>
        <span class="badge ${d.signal}">${signalLabel(d.signal)}</span>
      </div>
    </div>
    <div class="price-row">
      <span class="price">${money(d.price)}</span>
      <span class="was">${money(d.was)}</span>
      <span class="save">save ${money(d.savings)}</span>
    </div>
    <p class="note">${escapeHtml(d.note)}</p>
    <div class="score-wrap" title="Value score ${d.score}">
      <div class="score-bar"><div class="score-fill" style="width:${pct}%"></div></div>
      <span class="score-num">${d.score}</span>
    </div>
    <div class="card-foot">
      <div>
        <span class="badge cat">${escapeHtml(d.store)}</span> · ${escapeHtml(d.category)}<br>
        <span class="checked">Checked ${fmtTime(d.checked)}</span>
      </div>
      <a href="${escapeHtml(d.url)}" target="_blank" rel="noopener">View at ${escapeHtml(d.store)} ↗</a>
    </div>
  </article>`;
}

function signalLabel(s) {
  return { good: 'Real deal', low: 'Price low', routine: 'Routine' }[s] || s;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function render() {
  const list = filtered();
  const parts = [];
  const scope = [state.store, state.category].filter(Boolean).join(' · ');
  parts.push(`<div class="meta-row">
    <h2>${scope ? escapeHtml(scope) : 'Top Black Friday deals'}</h2>
    <span class="count">${list.length} of ${deals.length} deals${state.minDiscount ? ` · ≥${state.minDiscount}% off` : ''}</span>
  </div>`);
  parts.push(list.length
    ? `<div class="grid">${list.map(card).join('')}</div>`
    : `<div class="empty"><strong>No deals match.</strong><br>Loosen the search or filters to see more of the ${deals.length} checked deals.</div>`);
  $('#app').innerHTML = parts.join('');
}

function bind() {
  // Preseed from URL query (?q=&store=&category=&min=&sort=) so a filtered view is shareable.
  const params = new URLSearchParams(location.search);
  if (params.get('q')) { $('#search').value = params.get('q'); state.q = params.get('q'); }
  if (params.get('store')) { $('#store').value = params.get('store'); state.store = params.get('store'); }
  if (params.get('category')) { $('#category').value = params.get('category'); state.category = params.get('category'); }
  if (params.get('sort')) { $('#sort').value = params.get('sort'); state.sort = params.get('sort'); }
  if (params.get('min')) { $('#minDiscount').value = params.get('min'); state.minDiscount = Number(params.get('min')); $('#minDiscountOut').textContent = state.minDiscount ? `≥${state.minDiscount}%` : 'Any'; }
  $('#search').addEventListener('input', e => { state.q = e.target.value; render(); });
  $('#sort').addEventListener('change', e => { state.sort = e.target.value; render(); });
  $('#store').addEventListener('change', e => { state.store = e.target.value; render(); });
  $('#category').addEventListener('change', e => { state.category = e.target.value; render(); });
  const slider = $('#minDiscount'), out = $('#minDiscountOut');
  slider.addEventListener('input', e => {
    state.minDiscount = Number(e.target.value);
    out.textContent = state.minDiscount ? `≥${state.minDiscount}%` : 'Any';
    render();
  });
}

buildFilters();
bind();
render();
