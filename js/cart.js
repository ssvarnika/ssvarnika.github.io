/* Cart, checkout and store reservations.
   The cart and saved checkout details live only in the shopper's own browser (localStorage).
   Orders go to the boutique on WhatsApp, marked "payment pending", until a payment gateway is added:
   to add one, fill in startPayment() below (e.g. Razorpay Checkout) and keep sendOrder() as the fallback. */
window.SSVCART = (() => {
  const { esc, inr, waLink, media, lady } = SSV;
  const $ = s => document.querySelector(s);
  const KEY = 'ssv-cart', ME = 'ssv-me';
  let D = { settings: {}, sarees: [] }, V = null, step = 'cart', lastOrder = null;
  const st = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
  const show = d => d.showModal ? d.showModal() : d.setAttribute('open', '');

  const items = () => st.get(KEY, []).map(it => { const base = D.sarees.find(x => x.id === it.id); const v = +it.v || 0;
      return { ...it, v, base, s: base && V ? V.view(base, v) : base, multi: base && V ? V.variants(base).length > 1 : false }; })
    .filter(it => it.base && it.base.status !== 'sold' && it.base.online !== false);
  const same = (x, id, v) => x.id === id && (+x.v || 0) === (+v || 0);
  const total = list => list.reduce((t, it) => t + it.s.price * it.qty, 0);
  const count = () => items().reduce((n, it) => n + it.qty, 0);
  function badge() { const n = count(); const b = $('#cartCount'); if (b) { b.textContent = n; b.hidden = !n; } }

  function add(id, v = 0) {
    const s = D.sarees.find(x => x.id === id); if (!s) return;
    const list = st.get(KEY, []), it = list.find(x => same(x, id, v));
    if (it) it.qty = Math.min(5, it.qty + 1); else list.push({ id, v: +v || 0, qty: 1 });
    const cn = V && V.variants(s).length > 1 ? ` (${V.variants(s)[v]?.name})` : '';
    st.set(KEY, list); badge(); toast(`Added "${s.name}"${cn} to your cart`);
  }

  function toast(msg) {
    document.querySelectorAll('.ctoast').forEach(t => t.remove());
    const t = document.createElement('div'); t.className = 'ctoast'; t.setAttribute('role', 'status');
    t.innerHTML = `<span>${esc(msg)}</span><button type="button">View cart</button>`;
    t.querySelector('button').onclick = () => { t.remove(); open(); };
    document.body.append(t); setTimeout(() => t.remove(), 4500);
  }

  function open() { step = 'cart'; draw(); show($('#cart')); }

  const head = (title, back) => `<div class="c-head">${back ? `<button class="c-back" type="button" data-step="${back}" aria-label="Back">←</button>` : ''}<h2>${title}</h2><button class="c-x" type="button" data-close aria-label="Close cart">×</button></div>
    <ol class="c-steps"><li ${step === 'cart' ? 'aria-current="step"' : ''}>Cart</li><li ${step === 'details' ? 'aria-current="step"' : ''}>Address</li><li ${step === 'pay' || step === 'done' ? 'aria-current="step"' : ''}>Payment</li></ol>`;

  function draw() {
    const list = items(), body = $('#cartBody'), sub = total(list);
    if (step === 'cart') {
      body.innerHTML = head('Your cart') + (list.length ? `<div class="c-list">${list.map(it => `<div class="c-item">
          <div class="c-th">${media(it.s, { n: 1, vb: '0 6 220 308', fit: 'slice' })}</div>
          <div><b>${esc(it.s.name)}</b><small>${it.multi ? 'Colour: ' + esc(it.s.colourName) + ' · ' : ''}${esc(it.s.fabric)} · Code ${esc(it.s.id)}</small><span class="price">${inr(it.s.price)}</span>
            <div class="qty"><button type="button" data-q="-1" data-id="${esc(it.id)}" data-v="${it.v}" aria-label="One less">−</button><span aria-live="polite">${it.qty}</span><button type="button" data-q="1" data-id="${esc(it.id)}" data-v="${it.v}" aria-label="One more">+</button>
            <button type="button" class="c-rm" data-rm="${esc(it.id)}" data-v="${it.v}">Remove</button></div></div></div>`).join('')}</div>
        <div class="c-foot"><div class="c-sum"><span>Subtotal</span><b>${inr(sub)}</b></div><p class="fine">Delivery charges, if any, are confirmed before you pay.</p>
        <button class="btn solid" type="button" data-step="details" style="width:100%">Checkout</button></div>`
        : `<div class="c-empty">${lady({ colours: ['#f3c6c3', '#7c9a6d', '#e7b7b0'] }, { bg: false })}<p>Your cart is empty.</p><button class="btn solid" type="button" data-close data-go="#shop">Browse sarees</button></div>`);
    } else if (step === 'details') {
      const me = st.get(ME, {});
      const f = (id, label, attrs = '', w) => `<div${w ? ' class="w"' : ''}><label for="${id}">${label}</label><input id="${id}" value="${esc(me[id] || '')}" ${attrs}></div>`;
      body.innerHTML = head('Delivery details', 'cart') + `<form id="cf2" class="c-form f" novalidate>
        <fieldset class="c-mode"><legend>How would you like to receive it?</legend>
          <label><input type="radio" name="mode" value="ship" ${me.mode !== 'pickup' ? 'checked' : ''}> Deliver to my address</label>
          <label><input type="radio" name="mode" value="pickup" ${me.mode === 'pickup' ? 'checked' : ''}> Pick up from the boutique</label></fieldset>
        <div class="fgrid">
          ${f('cName', 'Full name', 'required autocomplete="name"', true)}
          ${f('cPhone', 'Mobile number', 'required inputmode="numeric" autocomplete="tel-national" maxlength="14" placeholder="10-digit mobile"')}
          ${f('cEmail', 'Email (optional)', 'type="email" autocomplete="email"')}
          <div class="w ship">${'<label for="cAddr1">House, street, area</label>'}<input id="cAddr1" value="${esc(me.cAddr1 || '')}" autocomplete="address-line1" required></div>
          <div class="w ship"><label for="cAddr2">Landmark (optional)</label><input id="cAddr2" value="${esc(me.cAddr2 || '')}" autocomplete="address-line2"></div>
          <div class="ship">${'<label for="cCity">City</label>'}<input id="cCity" value="${esc(me.cCity || 'Hyderabad')}" autocomplete="address-level2" required></div>
          <div class="ship"><label for="cPin">PIN code</label><input id="cPin" value="${esc(me.cPin || '')}" inputmode="numeric" maxlength="6" autocomplete="postal-code" required></div>
          <div class="w ship"><label for="cState">State</label><input id="cState" value="${esc(me.cState || 'Telangana')}" autocomplete="address-level1" required></div>
          <div class="w"><label for="cNote">Note for us (optional)</label><textarea id="cNote" rows="2" placeholder="Blouse stitching, gift wrap, preferred delivery time…"></textarea></div>
        </div>
        <label class="c-remember"><input type="checkbox" id="cRem" ${me.remember !== false ? 'checked' : ''}> Remember my details on this device</label>
        <div class="errline" id="cErr" aria-live="polite"></div>
        <div class="c-foot"><div class="c-sum"><span>${list.length} ${list.length === 1 ? 'saree' : 'sarees'}</span><b>${inr(sub)}</b></div>
        <button class="btn solid" type="submit" style="width:100%">Proceed to payment</button></div></form>`;
      const toggle = () => body.querySelectorAll('.ship').forEach(el => { const on = body.querySelector('[name=mode]:checked').value === 'ship'; el.hidden = !on; el.querySelector('input').required = on && !/Addr2/.test(el.querySelector('input').id); });
      body.querySelectorAll('[name=mode]').forEach(r => r.onchange = toggle); toggle();
      $('#cf2').onsubmit = onDetails; $('#cf2').addEventListener('input', () => { $('#cErr').textContent = ''; });
    } else if (step === 'pay') {
      const o = lastOrder;
      body.innerHTML = head('Payment', 'details') + `<div class="c-pay">
        <div class="c-sum big"><span>Order total</span><b>${inr(o.total)}</b></div>
        <p class="fine">Order ${esc(o.id)} · ${o.items.length} ${o.items.length === 1 ? 'saree' : 'sarees'} · ${o.mode === 'pickup' ? 'Pick up from the boutique' : 'Deliver to ' + esc(o.city + ' ' + o.pin)}</p>
        <div class="c-note"><b>Online payment is coming soon.</b> For now, send your order to us on WhatsApp. We will confirm availability and delivery charges, and share a secure payment link or UPI details.</div>
        <button class="btn wa" type="button" id="sendOrder" style="width:100%"><svg class="wa-ico"><use href="#wa"/></svg>Send order on WhatsApp</button></div>`;
      $('#sendOrder').onclick = () => sendOrder(o);
    } else if (step === 'done') {
      body.innerHTML = head('Thank you!') + `<div class="c-empty">${lady({ colours: ['#e8731c', '#1f5a2c', '#c9a23e'] }, { bg: false })}
        <p><b>Your order ${esc(lastOrder.id)} is on its way to us.</b> Press send in WhatsApp if you have not yet. We will reply with the payment details.</p>
        <button class="btn ghost" type="button" id="resend">Open WhatsApp again</button><button class="btn solid" type="button" data-close>Continue shopping</button></div>`;
      $('#resend').onclick = () => sendOrder(lastOrder);
    }
  }

  function onDetails(e) {
    e.preventDefault();
    const v = id => (document.getElementById(id)?.value || '').trim(), mode = document.querySelector('[name=mode]:checked').value;
    const phone = v('cPhone').replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
    const err = m => { $('#cErr').textContent = m; return false; };
    if (!v('cName')) return err('Please enter your name.');
    if (!/^[6-9]\d{9}$/.test(phone)) return err('Please enter a 10-digit mobile number.');
    if (mode === 'ship') {
      if (!v('cAddr1') || !v('cCity') || !v('cState')) return err('Please fill in your full address.');
      if (!/^[1-9]\d{5}$/.test(v('cPin'))) return err('Please enter a 6-digit PIN code.');
    }
    const list = items(); if (!list.length) { step = 'cart'; return draw(); }
    const me = { cName: v('cName'), cPhone: phone, cEmail: v('cEmail'), cAddr1: v('cAddr1'), cAddr2: v('cAddr2'), cCity: v('cCity'), cPin: v('cPin'), cState: v('cState'), mode, remember: $('#cRem').checked };
    st.set(ME, me.remember ? me : {});
    const d = new Date(), id = `SSV-${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    lastOrder = { id, mode, name: me.cName, phone, email: me.cEmail, address: [me.cAddr1, me.cAddr2, `${me.cCity} ${me.cPin}`, me.cState].filter(Boolean).join(', '), city: me.cCity, pin: me.cPin, note: v('cNote'),
      items: list.map(it => ({ id: it.id, name: it.s.name, colour: it.multi ? it.s.colourName : '', price: it.s.price, qty: it.qty })), total: total(list) };
    if (startPayment(lastOrder)) return;
    step = 'pay'; draw();
  }

  /* Payment gateway hook: return true once a gateway (e.g. Razorpay) has taken over. */
  function startPayment(order) { return false; }

  function sendOrder(o) {
    const lines = [`*New order ${o.id}* (PAYMENT PENDING)`, '', ...o.items.map(i => `• ${i.name}${i.colour ? ', colour ' + i.colour : ''} (code ${i.id}) × ${i.qty} = ${inr(i.price * i.qty)}`), `*Total: ${inr(o.total)}*`, '',
      `Name: ${o.name}`, `Mobile: +91 ${o.phone}`, o.email ? `Email: ${o.email}` : null, o.mode === 'pickup' ? 'Pick up from the boutique' : `Deliver to: ${o.address}`, o.note ? `Note: ${o.note}` : null, '', 'Please confirm and share the payment details.'];
    window.open(waLink(D.settings, lines.filter(l => l !== null).join('\n')), '_blank', 'noopener');
    st.set(KEY, []); badge(); step = 'done'; draw();
  }

  /* Reserve to see in store */
  function reserve(id, v = 0) {
    const base = D.sarees.find(x => x.id === id); if (!base) return;
    const s = V ? V.view(base, +v || 0) : base, multi = V && V.variants(base).length > 1;
    const me = st.get(ME, {}), t = new Date(), min = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
    $('#rsvBody').innerHTML = `<div class="c-head"><h2>Reserve to see in store</h2><button class="c-x" type="button" data-close aria-label="Close">×</button></div>
      <div class="r-item"><div class="c-th">${media(s, { n: 1, vb: '0 6 220 308', fit: 'slice' })}</div><div><b>${esc(s.name)}</b><small>${multi ? 'Colour: ' + esc(s.colourName) + ' · ' : ''}${esc(s.fabric)} · Code ${esc(s.id)}</small><span class="price">${inr(s.price)}</span></div></div>
      <p class="fine">We will keep this saree aside for you, so you can see it, feel the silk and try the drape before you decide.</p>
      <form id="rf" class="fgrid f" novalidate>
        <div class="w"><label for="rName">Your name</label><input id="rName" value="${esc(me.cName || '')}" required autocomplete="name"></div>
        <div><label for="rPhone">Mobile number</label><input id="rPhone" value="${esc(me.cPhone || '')}" inputmode="numeric" maxlength="14" required></div>
        <div><label for="rDate">When will you visit?</label><input id="rDate" type="date" min="${min}" required></div>
        <div class="w errline" id="rErr" aria-live="polite"></div>
        <div class="w"><button class="btn wa" type="submit" style="width:100%"><svg class="wa-ico"><use href="#wa"/></svg>Reserve on WhatsApp</button></div>
      </form>`;
    $('#rf').addEventListener('input', () => { $('#rErr').textContent = ''; });
    $('#rf').onsubmit = e => {
      e.preventDefault();
      const phone = $('#rPhone').value.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
      if (!$('#rName').value.trim()) return $('#rErr').textContent = 'Please enter your name.';
      if (!/^[6-9]\d{9}$/.test(phone)) return $('#rErr').textContent = 'Please enter a 10-digit mobile number.';
      if (!$('#rDate').value) return $('#rErr').textContent = 'Please pick a date.';
      const day = new Date($('#rDate').value + 'T12:00').toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });
      window.open(waLink(D.settings, `Namaste S&S Varnika! Please reserve this saree for me to see in store.\n• ${s.name}${multi ? ', colour ' + s.colourName : ''} (code ${s.id}, ${inr(s.price)})\nName: ${$('#rName').value.trim()}\nMobile: +91 ${phone}\nVisit: ${day}`), '_blank', 'noopener');
      $('#rsvBody').querySelector('form').outerHTML = `<p style="font-size:18px"><b>Thank you!</b> Press send in WhatsApp and we will confirm your reservation.</p><button class="btn ghost" type="button" data-close>Continue browsing</button>`;
    };
    document.querySelectorAll('dialog[open]').forEach(d => d.close());
    show($('#rsv'));
  }

  function init(data, helpers) {
    D = data; V = helpers || null; badge();
    $('#cartBtn').onclick = open;
    $('#cartBody').addEventListener('click', e => {
      const q = e.target.closest('[data-q]'), rm = e.target.closest('[data-rm]'), sp = e.target.closest('[data-step]'), go = e.target.closest('[data-go]');
      if (q || rm) {
        const b = q || rm, id = b.dataset.id || b.dataset.rm, list = st.get(KEY, []);
        if (rm) st.set(KEY, list.filter(x => !same(x, id, b.dataset.v)));
        else { const it = list.find(x => same(x, id, b.dataset.v)); if (it) { it.qty = Math.max(1, Math.min(5, it.qty + +q.dataset.q)); st.set(KEY, list); } }
        badge();
        draw();
      }
      if (sp) { step = sp.dataset.step; draw(); }
      if (go) setTimeout(() => document.querySelector(go.dataset.go)?.scrollIntoView(), 50);
    });
    document.addEventListener('click', e => {
      const a = e.target.closest('[data-cart]'), r = e.target.closest('[data-reserve]');
      if (a) { add(a.dataset.cart, +a.dataset.v || 0); }
      if (r) { reserve(r.dataset.reserve, +r.dataset.v || 0); }
    });
  }
  return { init, add, open };
})();
