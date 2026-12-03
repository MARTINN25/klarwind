/* =========================================================
   KLARWIND — home: product switch, airflow, finder
   ========================================================= */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const KW = window.KW;
  const C = window.Catalog;

  /* ---------- Product switch RNB / VSA-A ---------- */
  const pill = $('.switch__pill');
  const caption = $('[data-caption]');
  const tabs = $$('[data-switch]');
  let current = 'rnb';
  const placePill = btn => { pill.style.width = btn.offsetWidth + 'px'; pill.style.transform = `translateX(${btn.offsetLeft - 4}px)`; };
  function show(view) {
    if (view === current) return;
    current = view;
    $$('.glass__view').forEach(v => v.classList.toggle('is-hidden', v.dataset.view !== view));
    tabs.forEach(t => { const on = t.dataset.switch === view; t.setAttribute('aria-selected', on); if (on) placePill(t); });
    caption.classList.add('is-swap');
    setTimeout(() => {
      caption.textContent = view === 'rnb' ? 'Racing-Screen RNB' : 'Vario-Spoiler VSA-A';
      caption.href = C.url(C.PRODUCTS[view]);
      caption.classList.remove('is-swap');
    }, 200);
    $$('.cat-card').forEach(c => c.classList.toggle('is-current', c.dataset.hoverView === view));
  }
  tabs.forEach(t => t.addEventListener('click', () => show(t.dataset.switch)));
  $$('[data-hover-view]').forEach(c => c.addEventListener('pointerenter', () => show(c.dataset.hoverView)));
  KW.onReady(() => placePill(tabs[0]));
  addEventListener('resize', () => placePill(tabs.find(t => t.dataset.switch === current)));

  /* ---------- Airflow: streamlines bending around the windshield ---------- */
  const canvas = $('.airflow'), hero = $('.hero'), glass = $('.glass');
  if (canvas && !reduce) {
    const ctx = canvas.getContext('2d');
    let W = 0, H = 0, ob = { x: 0, y: 0, rx: 1, ry: 1 }, running = false, parts = [];
    const mouse = { x: -9999, y: -9999 };
    const COLORS = ['47,111,237', '31,182,212', '127,220,201', '154,167,255', '160,174,186'];
    function size() {
      const dpr = Math.min(2, devicePixelRatio || 1);
      W = hero.clientWidth; H = hero.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const hr = hero.getBoundingClientRect(), gr = glass.getBoundingClientRect();
      ob = { x: gr.left - hr.left + gr.width / 2, y: gr.top - hr.top + gr.height * .52, rx: gr.width * .36, ry: gr.height * .42 };
      const n = Math.round(Math.min(44, W / 32));
      parts = Array.from({ length: n }, (_, i) => spawn(i / n, true));
    }
    function spawn(f, anywhere) {
      return { x: anywhere ? Math.random() * W : -20 - Math.random() * 220, y: H * (.12 + (f !== undefined ? f : Math.random()) * .8),
        v: .5 + Math.random() * .6, c: COLORS[Math.floor(Math.random() * COLORS.length)], a: .1 + Math.random() * .2, w: .6 + Math.random() * .9 };
    }
    function field(x, y) {
      const dx = (x - ob.x) / ob.rx, dy = (y - ob.y) / ob.ry, r2 = dx * dx + dy * dy;
      let u = 1, v = 0;
      if (r2 > .3) { const r4 = r2 * r2; u = 1 - (dx * dx - dy * dy) / r4; v = -(2 * dx * dy) / r4 * (ob.ry / ob.rx); }
      else { u = .2; v = dy > 0 ? 1 : -1; }
      const mx = x - mouse.x, my = y - mouse.y, md = mx * mx + my * my;
      if (md < 14000) { const k = (1 - md / 14000) * 1.5; v += (my / Math.sqrt(md + 1)) * k; u += .3 * k; }
      return [u, v];
    }
    function tick() {
      if (!running) return;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,.075)';
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
      for (const p of parts) {
        const [u, v] = field(p.x, p.y);
        const nx = p.x + u * p.v * 2.2, ny = p.y + v * p.v * 2.2;
        if (((nx - ob.x) / ob.rx) ** 2 + ((ny - ob.y) / ob.ry) ** 2 >= .95) {
          const edge = Math.max(0, Math.min(1, nx / 160, (W - nx) / 160));
          ctx.strokeStyle = `rgba(${p.c},${(p.a * edge).toFixed(3)})`;
          ctx.lineWidth = p.w;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(nx, ny); ctx.stroke();
        }
        p.x = nx; p.y = ny;
        if (p.x > W + 20 || p.y < -20 || p.y > H + 20) Object.assign(p, spawn());
      }
      requestAnimationFrame(tick);
    }
    KW.onReady(() => setTimeout(() => { size(); running = true; requestAnimationFrame(tick); }, 600));
    addEventListener('resize', () => { clearTimeout(size._t); size._t = setTimeout(size, 200); });
    hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });
    new IntersectionObserver(([e]) => {
      const was = running; running = e.isIntersecting && document.body.classList.contains('is-ready') && W > 0;
      if (running && !was) requestAnimationFrame(tick);
    }).observe(hero);
  }

  /* ---------- Finder: slides in as the last step of the hero entrance ---------- */
  const form = $('[data-finder]');
  if (!reduce && location.hash !== '#finder') {
    form.classList.add('is-pending');
    KW.onReady(() => setTimeout(() => form.classList.replace('is-pending', 'is-revealed'), 1100));
  }

  const bike = KW.bindBike($('#f-brand'), $('#f-year'), $('#f-model'));
  $$('[data-open-finder]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    form.classList.remove('is-pending'); form.classList.add('is-revealed');
    KW.scrollTo(form, (innerHeight - form.offsetHeight) / 2);
    setTimeout(() => bike.focusFirstEmpty(), reduce ? 0 : 650);
  }));
  if (location.hash === '#finder') setTimeout(() => bike.focusFirstEmpty(), 400);

  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = bike.value();
    const missing = ['brand', 'year', 'model'].find(k => !v[k]);
    if (missing) {
      const el = $('#f-' + missing);
      el.closest('.field').classList.add('has-error');
      bike.focusFirstEmpty();
      KW.toast('Wähle zuerst den Hersteller, danach Baujahr und Modell.', false);
      return;
    }
    openResult(v);
  });

  function openResult(v) {
    const fit = C.find(v.brand, v.year, v.model);
    const prods = (fit ? fit.fits : []).map(id => C.PRODUCTS[id]);
    const chip = (l, val) => `<div class="sel-chip"><small>${l}</small><b>${val}</b></div>`;
    $('#result .result__body').innerHTML = `
      <div class="result__sel">${chip('Hersteller', v.brand)}${chip('Baujahr', v.year)}${chip('Modell', v.model)}</div>
      <p class="result__sum"><strong>${v.brand} · ${v.model} · ${v.year}</strong>${prods.length} passende Produkte für dein Motorrad.</p>
      <div class="result__products">${prods.map((p, i) => `
        <div class="match" style="--d:${i * 70}">
          <a class="match__img" href="${C.url(p, v)}" style="background:${p.bg}">${C.visual(p)}</a>
          <a class="match__txt" href="${C.url(p, v)}"><small>${p.catName}</small><b>${p.short}</b><span class="ok">Passt zu deinem Modell</span></a>
          <div class="match__buy"><b>${C.euro(p.price)}</b><button class="btn btn--sm" type="button" data-quick="${p.id}"><span>In den Warenkorb</span></button></div>
        </div>`).join('')}</div>
      <div class="result__actions"><a class="btn" href="${C.url(prods[0], v)}"><span>Zum Produkt</span><svg class="icon icon--20" aria-hidden="true"><use href="#i-arrow"/></svg></a><a class="btn btn--line" href="shop.html"><span>Alle Produkte</span><svg class="icon icon--20" aria-hidden="true"><use href="#i-arrow"/></svg></a></div>`;
    $$('#result [data-quick]').forEach(b => b.addEventListener('click', () => {
      const p = C.PRODUCTS[b.dataset.quick];
      KW.cart.add({ key: `${p.id}|${p.color}|${v.brand} ${v.model}`, id: p.id, price: p.price, qty: 1, variant: `${p.color} · ${v.brand} ${v.model} (${v.year})` });
      b.classList.add('is-done'); b.innerHTML = '<span>Hinzugefügt ✓</span>'; b.disabled = true;
      KW.toast(`${p.short} liegt im Warenkorb`);
    }));
    KW.open('result', form.querySelector('button[type=submit]'));
  }
})();
