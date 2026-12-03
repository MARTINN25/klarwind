/* =========================================================
   KLARWIND — shop: categories, sorting, product grid
   ========================================================= */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const KW = window.KW, C = window.Catalog;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const q = new URLSearchParams(location.search);
  let cat = C.CATEGORIES.some(c => c.id === q.get('cat')) ? q.get('cat') : 'all';
  let sort = 'pop';

  const tabs = $('[data-cats]');
  tabs.innerHTML = C.CATEGORIES.map(c => `<button class="tab" role="tab" data-cat="${c.id}" aria-selected="${c.id === cat}"><svg class="icon" aria-hidden="true"><use href="#i-${c.icon}"/></svg>${c.name}<span class="tab__n">${C.byCat(c.id).length}</span></button>`).join('');
  const grid = $('[data-grid]');

  function list() {
    const items = C.byCat(cat).slice();
    if (sort === 'asc') items.sort((a, b) => a.price - b.price);
    if (sort === 'desc') items.sort((a, b) => b.price - a.price);
    return items;
  }
  function render(animate) {
    const c = C.CATEGORIES.find(x => x.id === cat);
    $('[data-cat-title]').textContent = c.name + '.';
    $('[data-count]').textContent = `${list().length} Produkte`;
    $$('[data-cat]', tabs).forEach(t => t.setAttribute('aria-selected', t.dataset.cat === cat));
    const html = list().map((p, i) => `
      <article class="s-card" style="--d:${i * 60}">
        <a class="s-card__stage" href="${C.url(p)}" style="background:${p.bg}" data-light>${C.visual(p)}</a>
        <div class="s-card__info">
          <small class="t-label">${p.catName}</small>
          <a class="s-card__name" href="${C.url(p)}">${p.short}</a>
          <p class="s-card__lead">${p.lead}</p>
          <div class="s-card__row">
            <b>${C.euro(p.price)}</b>
            ${p.fitment
              ? `<a class="btn btn--line btn--sm" href="${C.url(p)}"><span>Passform prüfen</span></a>`
              : `<button class="btn btn--sm" data-quick="${p.id}"><span>In den Warenkorb</span></button>`}
          </div>
        </div>
      </article>`).join('');
    if (!animate || reduce) { grid.innerHTML = html; grid.classList.add('is-in'); return; }
    grid.classList.remove('is-in');
    setTimeout(() => { grid.innerHTML = html; requestAnimationFrame(() => grid.classList.add('is-in')); }, 220);
  }
  tabs.addEventListener('click', e => {
    const t = e.target.closest('[data-cat]');
    if (!t || t.dataset.cat === cat) return;
    cat = t.dataset.cat;
    history.replaceState(null, '', cat === 'all' ? 'shop.html' : `shop.html?cat=${cat}`);
    render(true);
  });
  $('#sort').addEventListener('change', e => { sort = e.target.value; render(true); });
  grid.addEventListener('click', e => {
    const b = e.target.closest('[data-quick]');
    if (!b) return;
    const p = C.PRODUCTS[b.dataset.quick];
    KW.cart.add({ key: `${p.id}|${p.color}`, id: p.id, price: p.price, qty: 1, variant: p.color });
    $('span', b).textContent = 'Hinzugefügt ✓';
    b.classList.add('is-added');
    setTimeout(() => { $('span', b).textContent = 'In den Warenkorb'; b.classList.remove('is-added'); }, 1600);
    KW.toast(`${p.short} liegt im Warenkorb`);
  });
  render(false);
})();
