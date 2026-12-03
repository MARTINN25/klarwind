/* =========================================================
   KLARWIND — product page (any product via ?p=id)
   ========================================================= */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KW = window.KW, C = window.Catalog;
  const q = new URLSearchParams(location.search);
  const p = C.PRODUCTS[q.get('p')] || C.PRODUCTS.rnb;
  const ic = n => `<svg class="icon" aria-hidden="true"><use href="#i-${n}"/></svg>`;

  document.title = `${p.name} — ${p.catName} | KLARWIND`;
  $('[data-crumb-cat]').textContent = p.catName;
  $('[data-crumb-cat]').href = `shop.html?cat=${p.cats[0]}`;
  $('[data-crumb-name]').textContent = p.short;
  $('[data-p-cat]').textContent = p.catName;
  $('[data-p-name]').textContent = p.short;
  $('[data-p-lead]').textContent = p.lead;

  /* ---------- Gallery ---------- */
  const stage = $('.gallery__stage .glass__inner');
  const thumbs = $('.thumbs');
  const items = p.gallery.length ? p.gallery : [{ icon: p.icon, label: 'Produkt', fit: 'contain' }];
  stage.innerHTML = items.map((g, i) => `
    <div class="gallery__img ${g.fit === 'cover' ? 'gallery__img--photo' : ''} ${i ? 'is-hidden' : ''}" data-g="${i}">
      ${g.src ? `<img src="${g.src}" alt="${p.name} – ${g.label}" ${i ? 'decoding="async"' : 'fetchpriority="high"'}>` : `<svg class="icon-art" viewBox="0 0 24 24" role="img" aria-label="${p.name}"><use href="#i-${g.icon}"/></svg>`}
      ${g.fit !== 'cover' ? '<div class="glass__glare"></div>' : ''}
    </div>`).join('');
  $('.gallery__stage').style.background = p.bg;
  thumbs.innerHTML = items.length > 1 ? items.map((g, i) => `
    <button class="thumb ${g.fit === 'cover' ? 'thumb--photo' : ''} ${i ? '' : 'is-active'}" data-thumb="${i}" aria-label="${g.label}" style="background:${p.bg}">
      ${g.src ? `<img src="${g.src}" alt="">` : ''}</button>`).join('') : '';
  thumbs.addEventListener('click', e => {
    const t = e.target.closest('[data-thumb]');
    if (!t) return;
    $$('[data-thumb]', thumbs).forEach(x => x.classList.toggle('is-active', x === t));
    $$('.gallery__img', stage).forEach(i => i.classList.toggle('is-hidden', i.dataset.g !== t.dataset.thumb));
  });

  /* ---------- Colour ---------- */
  let color = p.color;
  const TINT = { Klar: 'brightness(1.06) contrast(.95) saturate(.9)', Rauchgrau: 'none', Schwarz: 'brightness(.62) contrast(1.15)' };
  const mainImg = $('[data-g="0"] img', stage);
  $('[data-color-name]').textContent = color;
  $('.chips').innerHTML = p.colors.map(c => `<button class="chip ${c === color ? 'is-active' : ''}" role="radio" aria-checked="${c === color}" data-color="${c}">${c}</button>`).join('');
  $('.chips').addEventListener('click', e => {
    const c = e.target.closest('[data-color]');
    if (!c) return;
    color = c.dataset.color;
    $$('[data-color]').forEach(x => { x.classList.toggle('is-active', x === c); x.setAttribute('aria-checked', x === c); });
    $('[data-color-name]').textContent = color;
    if (mainImg && p.id === 'rnb') mainImg.style.filter = TINT[color] || 'none';
    const t0 = $('[data-thumb="0"]'); t0 && t0.click();
  });

  /* ---------- Fit check ---------- */
  const fitBox = $('[data-fit]');
  const status = $('[data-fit-status]');
  let bike = null;
  if (p.fitment) {
    bike = KW.bindBike($('#p-brand'), $('#p-year'), $('#p-model'), update);
    if (q.get('brand')) bike.set(q.get('brand'), q.get('year'), q.get('model'));
    else { const saved = KW.store.get('kw-bike', null); if (saved) bike.set(saved.brand, saved.year, saved.model); }
  } else {
    fitBox.classList.add('fit--universal');
    fitBox.innerHTML = `<div class="fit__head">${ic('bikefit')}<span>Universell passend</span></div><p class="fit__status is-ok">Passt an nahezu jede Scheibe und jedes Motorrad.</p>`;
  }
  function update() {
    const v = bike.value();
    status.className = 'fit__status';
    if (!v.brand || !v.year || !v.model) { status.textContent = 'Wähle dein Motorrad, um die Passform zu prüfen.'; return; }
    KW.store.set('kw-bike', v);
    const m = C.find(v.brand, v.year, v.model);
    if (m && m.fits.includes(p.id)) {
      status.classList.add('is-ok');
      status.textContent = `Passt zu deiner ${v.brand} ${v.model} (${v.year})`;
    } else {
      status.classList.add('is-no');
      status.innerHTML = `Für die ${v.brand} ${v.model} empfehlen wir den <a href="${C.url(C.PRODUCTS.vsa)}">Vario-Spoiler</a>.`;
    }
  }

  /* ---------- Price, quantity, add to cart ---------- */
  let qty = 1;
  const priceEl = $('[data-price]');
  const setPrice = () => (priceEl.textContent = C.euro(p.price * qty));
  setPrice();
  $$('[data-qty]').forEach(b => b.addEventListener('click', () => {
    qty = Math.max(1, Math.min(9, qty + +b.dataset.qty));
    $('[data-qty-value]').textContent = qty;
    setPrice();
    priceEl.classList.remove('is-tick'); void priceEl.offsetWidth; priceEl.classList.add('is-tick');
  }));
  const addBtn = $('[data-add-to-cart]');
  addBtn.addEventListener('click', () => {
    let variant = color;
    if (bike) {
      const v = bike.value();
      if (!v.model) {
        $('#p-' + (['brand', 'year', 'model'].find(k => !v[k]))).closest('.field').classList.add('has-error');
        bike.focusFirstEmpty();
        KW.toast('Bitte wähle zuerst dein Motorrad.', false);
        return;
      }
      const m = C.find(v.brand, v.year, v.model);
      if (!m || !m.fits.includes(p.id)) { KW.toast('Dieses Produkt passt nicht zu deinem Motorrad.', false); return; }
      variant += ` · ${v.brand} ${v.model} (${v.year})`;
    }
    KW.cart.add({ key: `${p.id}|${variant}`, id: p.id, price: p.price, qty, variant });
    fly();
    addBtn.classList.add('is-added');
    $('span', addBtn).textContent = 'Im Warenkorb ✓';
    setTimeout(() => { addBtn.classList.remove('is-added'); $('span', addBtn).textContent = 'In den Warenkorb'; }, 1800);
    setTimeout(() => KW.open('cart', addBtn), reduce ? 0 : 750);
  });
  function fly() {
    if (reduce) return;
    const from = $('.gallery__stage').getBoundingClientRect();
    const to = $('[data-cart-open]').getBoundingClientRect();
    const f = document.createElement('div');
    f.className = 'fly';
    f.innerHTML = C.visual(p);
    f.style.left = from.left + from.width / 2 - 45 + 'px';
    f.style.top = from.top + from.height / 2 - 40 + 'px';
    document.body.append(f);
    requestAnimationFrame(() => {
      f.style.transform = `translate(${to.left + to.width / 2 - (from.left + from.width / 2)}px, ${to.top + to.height / 2 - (from.top + from.height / 2)}px) scale(.15) rotate(-12deg)`;
      f.style.opacity = '.2';
    });
    setTimeout(() => f.remove(), 900);
  }

  /* ---------- Benefits, specs, related ---------- */
  $('[data-b-title]').innerHTML = p.benefitsTitle;
  $('[data-b-text]').textContent = p.benefitsText;
  $('[data-benefits]').innerHTML = p.benefits.map(([i, t, s], k) => `<div class="feature rv" style="--d:${k * 80}">${ic(i)}<div><b>${t}</b><span>${s}</span></div></div>`).join('');
  $('[data-specs]').innerHTML = p.specs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
  const related = Object.values(C.PRODUCTS).filter(x => x.id !== p.id).slice(0, 3);
  $('[data-related]').innerHTML = related.map((x, i) => `
    <a class="mini rv-img" style="--d:${i * 90}" href="${C.url(x)}">
      <span class="mini__stage" style="background:${x.bg}" data-light>${C.visual(x)}</span>
      <span class="mini__info"><small>${x.catName}</small><b>${x.short}</b><span>${C.euro(x.price)}</span></span>
    </a>`).join('');
  KW.onReady(() => KW.observe && KW.observe());
})();
