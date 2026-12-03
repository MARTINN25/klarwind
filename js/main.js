/* =========================================================
   KLARWIND — shared site script
   transitions · header · overlays · custom selects · cart
   reveals · parallax · 3D glass tilt
   ========================================================= */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const body = document.body;
  const lerp = (a, b, t) => a + (b - a) * t;
  const KW = window.KW = window.KW || {};
  const store = {
    get(k, d) { try { const v = JSON.parse(sessionStorage.getItem(k) ?? localStorage.getItem(k)); return v ?? d; } catch (_) { return d; } },
    set(k, v, session) { try { (session ? sessionStorage : localStorage).setItem(k, JSON.stringify(v)); } catch (_) {} }
  };
  KW.store = store;

  $$('[data-year]').forEach(el => (el.textContent = new Date().getFullYear()));

  /* ---------- Intro once per session, then page ready ---------- */
  const intro = $('.intro');
  function ready() {
    if (body.classList.contains('is-ready')) return;
    body.classList.add('is-ready');
    body.classList.remove('is-locked');
    if (intro) { intro.classList.add('is-done'); setTimeout(() => intro.remove(), 1100); }
    document.dispatchEvent(new CustomEvent('kw:ready'));
  }
  KW.onReady = fn => body.classList.contains('is-ready') ? fn() : document.addEventListener('kw:ready', fn, { once: true });
  const seenIntro = store.get('kw-intro', false);
  if (!intro || reduce || seenIntro) {
    if (intro) intro.remove();
    setTimeout(ready, 0);   // setTimeout (not rAF) so background tabs still become ready
  } else {
    store.set('kw-intro', true, true);
    const img = $('.glass__view img');
    const loaded = new Promise(r => (!img || img.complete) ? r() : (img.onload = img.onerror = r));
    Promise.all([loaded, new Promise(r => setTimeout(r, 1250))]).then(ready);
    setTimeout(ready, 3500);
  }

  /* ---------- Page transitions (soft veil between pages) ---------- */
  const veil = document.createElement('div');
  veil.className = 'veil';
  body.append(veil);
  requestAnimationFrame(() => veil.classList.add('is-out'));
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) return;
    const url = new URL(href, location.href);
    const samePage = url.pathname === location.pathname && url.search === location.search;
    if (samePage && url.hash) {                     // in-page anchor written as page.html#id
      const t = document.getElementById(url.hash.slice(1));
      if (t) { e.preventDefault(); KW.scrollTo(t); history.replaceState(null, '', url.hash); }
      return;
    }
    if (url.origin !== location.origin && location.protocol !== 'file:') return;
    if (reduce) return;
    e.preventDefault();
    veil.classList.remove('is-out');
    setTimeout(() => (location.href = url.href), 320);
  });
  addEventListener('pageshow', e => { if (e.persisted) veil.classList.add('is-out'); });

  KW.scrollTo = (el, offset = 90) => {
    const y = el.getBoundingClientRect().top + scrollY - offset;
    window.scrollTo({ top: Math.max(0, y), behavior: reduce ? 'auto' : 'smooth' });
  };

  /* ---------- Toast ---------- */
  const toastEl = $('.toast');
  let toastT;
  KW.toast = (msg, ok = true) => {
    toastEl.innerHTML = `${ok ? '<span class="toast__dot"></span>' : ''}${msg}`;
    toastEl.classList.add('is-on');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('is-on'), 2600);
  };

  /* ---------- Header ---------- */
  const header = $('.header');
  let lastY = scrollY;
  const spy = $$('.nav [data-spy]');
  function onScroll() {
    const y = scrollY;
    header.classList.toggle('is-scrolled', y > 8);
    header.classList.toggle('is-hidden', y > lastY + 4 && y > 420 && !body.classList.contains('is-locked'));
    if (y < lastY - 4) header.classList.remove('is-hidden');
    lastY = y;
    let cur = '';
    spy.forEach(a => { const s = document.getElementById(a.dataset.spy); if (s && s.getBoundingClientRect().top < innerHeight * .4) cur = a.dataset.spy; });
    spy.forEach(a => a.classList.toggle('is-active', a.dataset.spy === cur));
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Overlays & drawer (focus trap, Esc, stacking) ---------- */
  let openStack = [];
  KW.open = (id, opener) => {
    const el = document.getElementById(id);
    if (!el || el.classList.contains('is-open')) return;
    el._opener = opener || document.activeElement;
    el.classList.add('is-open');
    el.setAttribute('aria-hidden', 'false');
    body.classList.add('is-locked');
    header.classList.remove('is-hidden');
    openStack.push(el);
    if (id === 'menu') $$('[data-menu-open]').forEach(b => b.setAttribute('aria-expanded', 'true'));
    setTimeout(() => { const f = $('.close', el); f && f.focus({ preventScroll: true }); }, 80);
  };
  KW.close = el => {
    el = el || openStack[openStack.length - 1];
    if (!el) return;
    el.classList.remove('is-open');
    el.setAttribute('aria-hidden', 'true');
    openStack = openStack.filter(x => x !== el);
    if (!openStack.length) body.classList.remove('is-locked');
    if (el.id === 'menu') $$('[data-menu-open]').forEach(b => b.setAttribute('aria-expanded', 'false'));
    el._opener && el._opener.focus && el._opener.focus({ preventScroll: true });
  };
  $$('.overlay, .drawer').forEach(o => {
    $$('[data-close]', o).forEach(b => b.addEventListener('click', () => KW.close(o)));
    o.addEventListener('click', e => { if (e.target.closest('a[href]') && !e.target.closest('[data-keep-open]')) KW.close(o); });
    o.addEventListener('keydown', e => {
      if (e.key !== 'Tab') return;
      const f = $$('a[href], button, input, [tabindex="0"]', o).filter(x => !x.disabled && x.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && openStack.length && !document.querySelector('.cs.is-open')) KW.close(); });
  $$('[data-menu-open]').forEach(b => b.addEventListener('click', () => KW.open('menu', b)));

  /* ---------- Info dialogs ---------- */
  const INFO = {
    shipping: ['Versand & Zahlung.', '<p>Lieferung innerhalb von 2–4 Werktagen mit DHL. Ab 100 € Bestellwert versandkostenfrei in Deutschland, darunter 4,90 €. Express (1–2 Werktage) für 9,90 €.</p><p>Bezahlen kannst du mit Karte, PayPal, Revolut Pay, Apple Pay oder Klarna.</p>'],
    returns: ['Rücksendungen.', '<p>Du hast 30 Tage Rückgaberecht. Die Scheibe muss unmontiert und mit Schutzfolie zurückgeschickt werden.</p><p>Schreib uns an hallo@klarwind.de – wir senden dir ein kostenloses Rücksendeetikett.</p>'],
    reviews: ['127 Bewertungen.', '<p>Durchschnitt 4,8 von 5 Sternen. In der Live-Version werden die Bewertungen direkt aus dem Google-Unternehmensprofil geladen.</p>'],
    imprint: ['Impressum.', '<p>KLARWIND ist eine fiktive Marke. Diese Website ist ein Konzept- und Portfolio-Projekt und kein echtes Angebot.</p>'],
    privacy: ['Datenschutz.', '<p>Diese Demo speichert nur deinen Warenkorb und deine Bestelldaten lokal in deinem Browser. Es werden keine Daten an Server übertragen und keine Zahlungen ausgeführt.</p>']
  };
  $$('[data-info]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const [t, html] = INFO[a.dataset.info];
    $('#infoTitle').textContent = t;
    $('#info .info__body').innerHTML = html;
    KW.open('info', a);
  }));

  /* =========================================================
     Custom select — enhances a native <select> (kept in sync,
     still submits / fires change). Smooth, keyboard friendly.
     ========================================================= */
  const allSelects = [];
  KW.enhanceSelect = function (native) {
    if (native._cs) return native._cs;
    const wrap = native.closest('.select');
    wrap.classList.add('cs');
    native.classList.add('cs__native');
    native.tabIndex = -1;
    native.setAttribute('aria-hidden', 'true');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cs__btn';
    btn.setAttribute('aria-haspopup', 'listbox');
    btn.setAttribute('aria-expanded', 'false');
    const label = native.closest('.field') && $('label', native.closest('.field'));
    if (label) { label.htmlFor = ''; label.id = label.id || native.id + '-label'; btn.setAttribute('aria-labelledby', label.id + ' ' + native.id + '-value'); label.addEventListener('click', () => btn.focus()); }
    btn.innerHTML = `<span class="cs__value" id="${native.id}-value"></span><svg class="icon icon--16" aria-hidden="true"><use href="#i-chevron"/></svg>`;
    const list = document.createElement('ul');
    list.className = 'cs__list';
    list.setAttribute('role', 'listbox');
    list.tabIndex = -1;
    wrap.append(btn, list);
    let active = -1;

    const opts = () => [...native.options].filter(o => o.value !== '');
    function render() {
      const sel = native.selectedOptions[0];
      $('.cs__value', btn).textContent = sel ? sel.textContent : '';
      btn.classList.toggle('is-placeholder', !native.value);
      btn.disabled = native.disabled;
      wrap.classList.toggle('is-disabled', native.disabled);
      list.innerHTML = opts().map((o, i) => `<li role="option" data-i="${i}" aria-selected="${o.value === native.value}" class="${o.value === native.value ? 'is-selected' : ''}">${o.textContent}<svg class="icon icon--16" aria-hidden="true"><use href="#i-check"/></svg></li>`).join('');
    }
    function open() {
      if (native.disabled || wrap.classList.contains('is-open')) return;
      allSelects.forEach(s => s !== api && s.close());
      render();
      const r = btn.getBoundingClientRect();
      wrap.classList.toggle('is-up', innerHeight - r.bottom < 300 && r.top > 300);
      wrap.classList.add('is-open');
      btn.setAttribute('aria-expanded', 'true');
      active = Math.max(0, opts().findIndex(o => o.value === native.value));
      highlight(true);
    }
    function close() {
      if (!wrap.classList.contains('is-open')) return;
      wrap.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
    }
    function highlight(scroll) {
      $$('li', list).forEach((li, i) => li.classList.toggle('is-active', i === active));
      const li = $(`li[data-i="${active}"]`, list);
      if (li && scroll) li.scrollIntoView({ block: 'nearest' });
    }
    function choose(i) {
      const o = opts()[i];
      if (!o) return;
      const changed = native.value !== o.value;
      native.value = o.value;
      render(); close(); btn.focus({ preventScroll: true });
      if (changed) native.dispatchEvent(new Event('change', { bubbles: true }));
      wrap.classList.remove('is-pop'); void wrap.offsetWidth; wrap.classList.add('is-pop');
    }
    btn.addEventListener('click', () => wrap.classList.contains('is-open') ? close() : open());
    list.addEventListener('pointerdown', e => e.preventDefault());
    list.addEventListener('click', e => { const li = e.target.closest('li'); if (li) choose(+li.dataset.i); });
    list.addEventListener('pointermove', e => { const li = e.target.closest('li'); if (li && +li.dataset.i !== active) { active = +li.dataset.i; highlight(false); } });
    let typed = '', typedT;
    btn.addEventListener('keydown', e => {
      const n = opts().length;
      const isOpen = wrap.classList.contains('is-open');
      if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        if (!isOpen) return open();
        active = (active + (e.key === 'ArrowDown' ? 1 : -1) + n) % n; highlight(true);
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault(); isOpen ? choose(active) : open();
      } else if (e.key === 'Escape' && isOpen) { e.preventDefault(); e.stopPropagation(); close(); }
      else if (e.key === 'Tab') close();
      else if (e.key.length === 1) {
        typed += e.key.toLowerCase(); clearTimeout(typedT); typedT = setTimeout(() => (typed = ''), 600);
        const i = opts().findIndex(o => o.textContent.toLowerCase().startsWith(typed));
        if (i > -1) { if (!isOpen) open(); active = i; highlight(true); }
      }
    });
    document.addEventListener('pointerdown', e => { if (!wrap.contains(e.target)) close(); });
    new MutationObserver(render).observe(native, { childList: true, attributes: true, attributeFilter: ['disabled'] });
    native.addEventListener('change', render);
    render();
    const api = { open, close, render, el: wrap };
    native._cs = api;
    allSelects.push(api);
    return api;
  };
  $$('.select select').forEach(KW.enhanceSelect);

  /** Dependent brand → year → model selects. */
  KW.bindBike = function (brandEl, yearEl, modelEl, onChange) {
    const C = window.Catalog;
    const fill = (el, ph, values) => { el.innerHTML = `<option value="">${ph}</option>` + values.map(v => `<option value="${v}">${v}</option>`).join(''); };
    const mark = () => [brandEl, yearEl, modelEl].forEach(el => el.closest('.field').classList.toggle('is-filled', !!el.value));
    const nudge = el => { if (el.disabled) return; const f = el.closest('.field'); f.classList.remove('flash'); void f.offsetWidth; f.classList.add('flash'); };
    fill(brandEl, 'Marke wählen', C.brands());
    brandEl.addEventListener('change', () => {
      fill(yearEl, 'Jahr wählen', brandEl.value ? C.years(brandEl.value) : []);
      yearEl.disabled = !brandEl.value;
      fill(modelEl, 'Modell wählen', []); modelEl.disabled = true;
      nudge(yearEl); mark(); onChange && onChange();
    });
    yearEl.addEventListener('change', () => {
      fill(modelEl, 'Modell wählen', yearEl.value ? C.models(brandEl.value, +yearEl.value) : []);
      modelEl.disabled = !yearEl.value;
      nudge(modelEl); mark(); onChange && onChange();
    });
    modelEl.addEventListener('change', () => { mark(); onChange && onChange(); });
    [brandEl, yearEl, modelEl].forEach(el => el.addEventListener('change', () => el.closest('.field').classList.remove('has-error')));
    [brandEl, yearEl, modelEl].forEach(KW.enhanceSelect);
    return {
      set(b, y, m) {
        if (!C.BIKES[b]) return;
        brandEl.value = b; brandEl.dispatchEvent(new Event('change'));
        if (y) { yearEl.value = String(y); yearEl.dispatchEvent(new Event('change')); }
        if (m) { modelEl.value = m; modelEl.dispatchEvent(new Event('change')); }
      },
      value: () => ({ brand: brandEl.value, year: +yearEl.value || 0, model: modelEl.value }),
      focusFirstEmpty() { const el = [brandEl, yearEl, modelEl].find(x => !x.value && !x.disabled) || brandEl; el._cs ? $('.cs__btn', el._cs.el).focus() : el.focus(); return el; }
    };
  };

  /* =========================================================
     Cart
     ========================================================= */
  const C = window.Catalog;
  const CART = 'klarwind-cart';
  KW.cart = {
    items: () => store.get(CART, []),
    save(items) { store.set(CART, items); renderCart(); document.dispatchEvent(new CustomEvent('kw:cart')); },
    add(item) {
      const items = this.items();
      const same = items.find(i => i.key === item.key);
      if (same) same.qty = Math.min(9, same.qty + item.qty); else items.push(item);
      this.save(items); bump();
    },
    setQty(key, qty) { const items = this.items(); const it = items.find(i => i.key === key); if (!it) return; it.qty = Math.max(1, Math.min(9, qty)); this.save(items); },
    remove(key) { this.save(this.items().filter(i => i.key !== key)); },
    clear() { this.save([]); },
    subtotal() { return this.items().reduce((s, i) => s + i.qty * i.price, 0); },
    count() { return this.items().reduce((s, i) => s + i.qty, 0); }
  };
  const countEl = $('[data-bag-count]');
  function bump() { countEl.classList.remove('is-bump'); void countEl.offsetWidth; countEl.classList.add('is-bump'); }
  function renderCart() {
    const items = KW.cart.items();
    const n = KW.cart.count();
    countEl.textContent = n;
    countEl.classList.toggle('is-on', n > 0);
    const list = $('#cart .drawer__items');
    if (!list) return;
    const sub = KW.cart.subtotal();
    const left = Math.max(0, C.SHIPPING.free - sub);
    $('#cart [data-free]').innerHTML = items.length
      ? (left > 0 ? `Noch <b>${C.euro(left)}</b> bis zum kostenlosen Versand.` : '<b>Kostenloser Versand</b> ist freigeschaltet.')
      : 'Ab 100 € versandkostenfrei in Deutschland.';
    $('#cart .freebar i').style.transform = `scaleX(${Math.min(1, sub / C.SHIPPING.free)})`;
    $('#cart [data-cart-total]').textContent = C.euro(sub);
    $('#cart [data-cart-n]').textContent = n ? `(${n})` : '';
    $('#cart').classList.toggle('is-empty', !items.length);
    list.innerHTML = items.length ? items.map(i => {
      const p = C.PRODUCTS[i.id];
      return `<li class="line" data-key="${i.key}">
        <a class="line__img" href="${C.url(p)}" style="background:${p.bg}">${C.visual(p)}</a>
        <div class="line__body">
          <a class="line__name" href="${C.url(p)}">${p.name}</a>
          <span class="line__meta">${i.variant}</span>
          <div class="line__row">
            <div class="qty qty--sm"><button type="button" data-q="-1" aria-label="Weniger">−</button><output>${i.qty}</output><button type="button" data-q="1" aria-label="Mehr">+</button></div>
            <b class="line__price">${C.euro(i.qty * i.price)}</b>
          </div>
        </div>
        <button class="line__remove" type="button" aria-label="${p.name} entfernen"><svg class="icon icon--16" aria-hidden="true"><use href="#i-close"/></svg></button>
      </li>`;
    }).join('') : '';
  }
  document.addEventListener('click', e => {
    const line = e.target.closest('.line');
    if (!line) return;
    const key = line.dataset.key;
    const q = e.target.closest('[data-q]');
    if (q) { const it = KW.cart.items().find(i => i.key === key); KW.cart.setQty(key, it.qty + +q.dataset.q); }
    if (e.target.closest('.line__remove')) {
      line.style.height = line.offsetHeight + 'px';
      line.classList.add('is-leaving');
      requestAnimationFrame(() => (line.style.height = '0px'));
      setTimeout(() => KW.cart.remove(key), 380);
    }
  });
  $$('[data-cart-open]').forEach(b => b.addEventListener('click', () => KW.open('cart', b)));
  renderCart();
  addEventListener('storage', e => e.key === CART && renderCart());

  /* ---------- Reveal on scroll ---------- */
  KW.onReady(() => {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      io.unobserve(el);
      const imgs = $$('img', el);
      Promise.all(imgs.map(i => i.complete ? (i.decode ? i.decode().catch(() => {}) : 0) : new Promise(r => (i.onload = i.onerror = r))))
        .then(() => requestAnimationFrame(() => {
          el.classList.add('is-in');
          $$('[data-count]', el).concat(el.matches('[data-count]') ? [el] : []).forEach(countUp);
        }));
    }), { threshold: .1, rootMargin: '0px 0px -4% 0px' });
    KW.observe = root => $$('.rv, .rv-img, [data-reveal-self]', root || document).forEach(el => { if (!el.classList.contains('is-in')) io.observe(el); });
    KW.observe();
  });
  function countUp(el) {
    if (el._done) return; el._done = 1;
    const to = parseFloat(el.dataset.count), t0 = performance.now(), dur = 1400;
    const fmt = v => v.toFixed(1).replace('.', ',');
    if (reduce) { el.textContent = fmt(to); return; }
    (function step(n) { const k = Math.min(1, (n - t0) / dur); el.textContent = fmt(to * (1 - Math.pow(1 - k, 4))); if (k < 1) requestAnimationFrame(step); })(t0);
  }

  /* ---------- Parallax (translate only, geometry preserved) ---------- */
  const par = $$('[data-parallax]');
  let ticking = false;
  function parallax() {
    const vh = innerHeight;
    par.forEach(el => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      el.style.transform = `translate3d(0, ${((r.top + r.height / 2 - vh / 2) * -parseFloat(el.dataset.parallax)).toFixed(1)}px, 0)`;
    });
    ticking = false;
  }
  if (!reduce && par.length) { addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(parallax); } }, { passive: true }); parallax(); }

  /* ---------- Light following the pointer on product stages ---------- */
  document.addEventListener('pointermove', e => {
    const st = e.target.closest && e.target.closest('[data-light]');
    if (!st) return;
    const r = st.getBoundingClientRect();
    st.style.setProperty('--lx', `${e.clientX - r.left}px`);
    st.style.setProperty('--ly', `${e.clientY - r.top}px`);
  }, { passive: true });

  /* ---------- Buttons: inner light ---------- */
  document.addEventListener('pointermove', e => {
    const b = e.target.closest && e.target.closest('.btn');
    if (!b) return;
    const r = b.getBoundingClientRect();
    b.style.setProperty('--mx', `${e.clientX - r.left}px`);
    b.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, { passive: true });

  /* ---------- 3D glass tilt + moving glare ---------- */
  KW.tilt = function (stage) {
    const inner = $('.glass__inner', stage);
    const shadow = $('.glass__shadow', stage);
    if (!inner || reduce) return;
    const s = { rx: 0, ry: 0, tx: 0, ty: 0, gx: 50, gy: 30, tgx: 50, tgy: 30, hover: false };
    const t0 = performance.now();
    let raf = null, visible = true, started = false;
    function frame(now) {
      const idle = !s.hover, time = (now - t0) / 1000;
      s.ry = lerp(s.ry, idle ? Math.sin(time * .55) * 3.5 : s.tx, .07);
      s.rx = lerp(s.rx, idle ? Math.sin(time * .4 + 1) * 1.6 : s.ty, .07);
      s.gx = lerp(s.gx, idle ? 50 + Math.sin(time * .55) * 16 : s.tgx, .08);
      s.gy = lerp(s.gy, idle ? 32 : s.tgy, .08);
      const float = idle && !stage.dataset.flat ? Math.sin(time * 1.05) * 4 : 0;
      inner.style.transform = `translateY(${float.toFixed(2)}px) rotateX(${s.rx.toFixed(2)}deg) rotateY(${s.ry.toFixed(2)}deg)`;
      $$('.glass__glare', stage).forEach(g => { g.style.setProperty('--gx', s.gx.toFixed(1) + '%'); g.style.setProperty('--gy', s.gy.toFixed(1) + '%'); });
      if (shadow) shadow.style.transform = `translateX(${(-s.ry * 2.2).toFixed(1)}px) scaleX(${(1 - Math.abs(s.ry) / 60 - float / 120).toFixed(3)})`;
      raf = visible ? requestAnimationFrame(frame) : null;
    }
    const start = () => { started = true; inner.classList.add('is-live'); if (!raf) raf = requestAnimationFrame(frame); };
    if (stage.closest('.hero')) KW.onReady(() => setTimeout(start, 1500)); else start();
    if (fine) {
      stage.addEventListener('pointermove', e => {
        const r = stage.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        s.hover = true; s.tx = x * 16; s.ty = -y * 10; s.tgx = (x + .5) * 100; s.tgy = (y + .5) * 100;
      });
      stage.addEventListener('pointerleave', () => (s.hover = false));
    }
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && started && !raf) raf = requestAnimationFrame(frame); }).observe(stage);
  };
  $$('[data-tilt]').forEach(KW.tilt);
})();
