/* =========================================================
   KLARWIND — checkout (address → shipping → payment → done)
   Demo: no payment is processed, no data leaves the browser.
   ========================================================= */
(() => {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const KW = window.KW, C = window.Catalog;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DRAFT = 'kw-checkout';
  const PROMOS = { KLAR10: .1, WELCOME5: .05 };

  const state = Object.assign({ step: 1, shipping: 'standard', payment: 'card', promo: '' }, KW.store.get(DRAFT, {}));
  const save = () => KW.store.set(DRAFT, state, true);

  const form = $('#checkout');
  const steps = $$('.step', form);
  const dots = $$('.stepper__item');

  /* ---------- Delivery dates ---------- */
  function addWorkdays(n) {
    const d = new Date();
    while (n > 0) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0 && d.getDay() !== 6) n--; }
    return d;
  }
  const fmtDate = d => d.toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'short' });
  $('[data-eta="standard"]').textContent = `${fmtDate(addWorkdays(2))} – ${fmtDate(addWorkdays(4))}`;
  $('[data-eta="express"]').textContent = `${fmtDate(addWorkdays(1))} – ${fmtDate(addWorkdays(2))}`;

  /* ---------- Summary ---------- */
  function totals() {
    const sub = KW.cart.subtotal();
    const disc = PROMOS[state.promo] ? sub * PROMOS[state.promo] : 0;
    const ship = state.shipping === 'express' ? C.SHIPPING.express : (sub - disc >= C.SHIPPING.free ? 0 : C.SHIPPING.standard);
    return { sub, disc, ship, total: sub - disc + ship };
  }
  function renderSummary() {
    const items = KW.cart.items();
    if (!items.length && !$('.done.is-on')) { $('.co').classList.add('is-empty'); return; }
    $('[data-sum-items]').innerHTML = items.map(i => {
      const p = C.PRODUCTS[i.id];
      return `<li class="sum-item"><span class="sum-item__img" style="background:${p.bg}">${C.visual(p)}<i>${i.qty}</i></span><span class="sum-item__txt"><b>${p.name}</b><small>${i.variant}</small></span><span class="sum-item__price">${C.euro(i.qty * i.price)}</span></li>`;
    }).join('');
    const t = totals();
    $('[data-sum-sub]').textContent = C.euro(t.sub);
    $('[data-sum-disc-row]').hidden = !t.disc;
    $('[data-sum-disc]').textContent = '−' + C.euro(t.disc);
    $('[data-sum-ship]').textContent = t.ship ? C.euro(t.ship) : 'Kostenlos';
    $('[data-sum-total]').textContent = C.euro(t.total);
    $('[data-sum-vat]').textContent = `inkl. ${C.euro(t.total - t.total / 1.19)} MwSt.`;
    $('[data-ship-std]').textContent = totals().sub - totals().disc >= C.SHIPPING.free ? 'Kostenlos' : C.euro(C.SHIPPING.standard);
  }
  document.addEventListener('kw:cart', renderSummary);

  /* ---------- Fields: restore + validate ---------- */
  const rules = {
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v),
    first: v => v.trim().length > 1, last: v => v.trim().length > 1,
    street: v => /\d/.test(v) && v.trim().length > 4,
    zip: v => /^\d{4,5}$/.test(v.trim()),
    city: v => v.trim().length > 1,
    country: v => !!v,
    phone: v => !v.trim() || /^[+()\d\s/-]{6,}$/.test(v.trim())
  };
  $$('[data-f]', form).forEach(inp => {
    const k = inp.dataset.f;
    if (state[k] != null) inp.value = state[k];
    const check = () => { const ok = rules[k](inp.value); inp.closest('.in-field').classList.toggle('has-error', !ok); return ok; };
    inp.addEventListener('input', () => { state[k] = inp.value; save(); if (inp.closest('.in-field').classList.contains('has-error')) check(); });
    inp.addEventListener('change', () => { state[k] = inp.value; save(); });
    inp.addEventListener('blur', () => inp.value && check());
    inp._check = check;
  });
  KW.enhanceSelect($('#c-country'));
  $('#c-country').value = state.country || 'Deutschland';
  $('#c-country').dispatchEvent(new Event('change'));

  function validateStep(n) {
    if (n !== 1) return true;
    const bad = $$('.step[data-step="1"] [data-f]', form).filter(i => !i._check());
    if (bad.length) {
      bad[0].tagName === 'SELECT' ? $('.cs__btn', bad[0].closest('.cs')).focus() : bad[0].focus();
      KW.toast('Bitte prüfe die markierten Felder.', false);
      return false;
    }
    return true;
  }

  /* ---------- Choices: shipping & payment ---------- */
  $$('input[name="shipping"]').forEach(r => { r.checked = r.value === state.shipping; r.addEventListener('change', () => { state.shipping = r.value; save(); renderSummary(); }); });
  $$('input[name="payment"]').forEach(r => { r.checked = r.value === state.payment; r.addEventListener('change', () => { state.payment = r.value; save(); payNote(); }); });
  const PAY = {
    card: 'Nach dem Bestellen würdest du die Kartendaten sicher beim Zahlungsanbieter eingeben.',
    paypal: 'Nach dem Bestellen würdest du zu PayPal weitergeleitet.',
    revolut: 'Nach dem Bestellen würdest du die Zahlung in der Revolut-App bestätigen.',
    applepay: 'Nach dem Bestellen würdest du mit Face ID oder Touch ID bestätigen.',
    klarna: 'Bezahle in 30 Tagen oder in drei Raten – Klarna würde sich nach dem Bestellen öffnen.'
  };
  function payNote() { $('[data-pay-note]').textContent = PAY[state.payment] + ' Demo: Es wird keine Zahlung ausgeführt.'; }
  payNote();

  /* ---------- Promo code ---------- */
  const promoIn = $('#promo');
  promoIn.value = state.promo;
  $('[data-promo]').addEventListener('click', () => {
    const code = promoIn.value.trim().toUpperCase();
    if (PROMOS[code]) { state.promo = code; save(); renderSummary(); KW.toast(`Code ${code} aktiviert – ${PROMOS[code] * 100} % Rabatt`); promoIn.closest('.promo').classList.add('is-ok'); }
    else { state.promo = ''; save(); renderSummary(); KW.toast('Dieser Code ist leider ungültig. Tipp: KLAR10', false); promoIn.closest('.promo').classList.remove('is-ok'); }
  });
  if (state.promo) promoIn.closest('.promo').classList.add('is-ok');

  /* ---------- Steps ---------- */
  function go(n, scroll = true) {
    state.step = n; save();
    steps.forEach(s => {
      const k = +s.dataset.step;
      s.classList.toggle('is-active', k === n);
      s.classList.toggle('is-done', k < n);
      s.toggleAttribute('inert', k !== n);
    });
    dots.forEach((d, i) => { d.classList.toggle('is-active', i + 1 === n); d.classList.toggle('is-done', i + 1 < n); });
    $('.stepper__bar i').style.transform = `scaleX(${(n - 1) / (dots.length - 1)})`;
    if (n > 1) {
      const addr = `${state.first || ''} ${state.last || ''}<br>${state.street || ''}<br>${state.zip || ''} ${state.city || ''}, ${state.country || ''}<br>${state.email || ''}`;
      $$('[data-review-address]').forEach(el => (el.innerHTML = addr));
    }
    if (scroll) KW.scrollTo($('.co__main'), 100);
    setTimeout(() => { const f = $('.step.is-active input:not([type=hidden]), .step.is-active .cs__btn'); f && f.focus({ preventScroll: true }); }, reduce ? 0 : 420);
  }
  $$('[data-next]', form).forEach(b => b.addEventListener('click', () => { const n = +b.closest('.step').dataset.step; if (validateStep(n)) go(n + 1); }));
  $$('[data-edit]', form).forEach(b => b.addEventListener('click', () => go(+b.dataset.edit)));
  dots.forEach((d, i) => d.addEventListener('click', () => { if (i + 1 < state.step) go(i + 1); }));

  /* ---------- Place order ---------- */
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (state.step < 3) return;
    if (!validateStep(1)) return go(1);
    if (!$('#agb').checked) { $('#agb').closest('.check').classList.add('has-error'); KW.toast('Bitte bestätige die AGB.', false); return; }
    const btn = $('[data-place]');
    btn.classList.add('is-loading'); btn.disabled = true;
    $('span', btn).textContent = 'Bestellung wird übermittelt…';
    setTimeout(() => {
      const t = totals();
      const order = {
        no: 'KW-' + Math.floor(100000 + Math.random() * 899999),
        items: KW.cart.items(), totals: t, shipping: state.shipping, payment: state.payment,
        name: `${state.first} ${state.last}`, email: state.email,
        address: `${state.street}, ${state.zip} ${state.city}, ${state.country}`,
        eta: $(`[data-eta="${state.shipping}"]`).textContent
      };
      KW.store.set('kw-last-order', order);
      KW.cart.clear();
      sessionStorage.removeItem(DRAFT);
      showDone(order);
    }, reduce ? 0 : 1300);
  });
  $('#agb').addEventListener('change', e => e.target.closest('.check').classList.remove('has-error'));

  const PAYNAME = { card: 'Kredit- / Debitkarte', paypal: 'PayPal', revolut: 'Revolut Pay', applepay: 'Apple Pay', klarna: 'Klarna' };
  function showDone(o) {
    const d = $('.done');
    $('[data-o-no]', d).textContent = o.no;
    $('[data-o-mail]', d).textContent = o.email;
    $('[data-o-eta]', d).textContent = o.eta;
    $('[data-o-addr]', d).textContent = o.address;
    $('[data-o-pay]', d).textContent = PAYNAME[o.payment];
    $('[data-o-total]', d).textContent = C.euro(o.totals.total);
    $('[data-o-items]', d).innerHTML = o.items.map(i => { const p = C.PRODUCTS[i.id]; return `<li><span class="sum-item__img" style="background:${p.bg}">${C.visual(p)}<i>${i.qty}</i></span><span><b>${p.name}</b><small>${i.variant}</small></span></li>`; }).join('');
    $('.co').classList.add('is-finished');
    d.classList.add('is-on');
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  }

  if (!KW.cart.items().length) $('.co').classList.add('is-empty');
  renderSummary();
  go(Math.min(state.step, 3), false);
})();
