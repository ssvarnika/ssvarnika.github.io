{
const { esc, inr, load, waLink, waNumber, media, lady, safeImg, stock, STOCK, FABRICS, OCCASIONS } = SSV;
const $ = s => document.querySelector(s);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let D = { settings: {}, sarees: [] };

const PRICES = [['0-5000', 'Under ₹5,000'], ['5000-15000', '₹5,000 to ₹15,000'], ['15000-30000', '₹15,000 to ₹30,000'], ['30000-99999999', 'Above ₹30,000']];
const WCOL = { 'Kanjivaram silk': ['#7a1526', '#1f5a2c', 't'], 'Banarasi silk': ['#8e1b2c', '#d7a83d', 'j'], 'Pochampally ikat': ['#13597a', '#c8292f', 'i'], 'Gadwal': ['#f4d58d', '#a3122a', 't'],
  'Uppada silk': ['#f5ecd7', '#c39a3a', 'j'], 'Organza': ['#f3c6c3', '#7c9a6d', 'd'], 'Chanderi': ['#bfe0c9', '#b98a2e', 'd'], 'Cotton & linen': ['#d9a21b', '#5a2a6b', 't'] };
function swatch(n, k) {
  const [b, a, m] = WCOL[n] || ['#d9661a', '#1f5a2c', 'd'], id = 'sw' + k;
  const mot = m === 'i' ? `<path d="M9 1 L17 9 L9 17 L1 9Z" fill="none" stroke="${a}" stroke-width="2"/>` : m === 'j' ? `<path d="M9 2 C14 6 14 12 9 16 C4 12 4 6 9 2Z" fill="${a}" opacity=".85"/>` : `<circle cx="9" cy="9" r="2.2" fill="${a}"/>`;
  return `<svg viewBox="0 0 300 120" preserveAspectRatio="none" aria-hidden="true"><defs><pattern id="${id}" width="18" height="18" patternUnits="userSpaceOnUse">${mot}</pattern><pattern id="${id}t" width="14" height="12" patternUnits="userSpaceOnUse"><path d="M0 12 L7 2 L14 12Z" fill="#e9c46a"/></pattern></defs>
<rect width="300" height="120" fill="${b}"/><rect width="300" height="84" fill="url(#${id})"/><rect y="84" width="300" height="36" fill="${a}"/><rect y="92" width="300" height="20" fill="url(#${id}t)"/><path d="M0 88H300M0 116H300" stroke="#e9c46a" stroke-width="2"/></svg>`;
}
const WEAVES = [
  ['Kanjivaram silk', 'Kanchipuram, Tamil Nadu', 'Heavy mulberry silk with real zari, temple borders and a pallu woven separately and interlocked by hand. The first choice for a South Indian wedding.'],
  ['Banarasi silk', 'Varanasi, Uttar Pradesh', 'Fine silk woven with gold and silver zari brocade: jaal, buttas and floral bels. Regal for receptions and North Indian ceremonies.'],
  ['Pochampally ikat', 'Bhoodan Pochampally, Telangana', 'The yarn is tied and dyed before weaving, so the geometric pattern lives inside the cloth. Our home state’s pride.'],
  ['Gadwal', 'Jogulamba Gadwal, Telangana', 'A cotton or silk-cotton body with pure silk border and pallu joined by the kuttu technique. Light to wear, grand to look at.'],
  ['Uppada silk', 'Uppada, Andhra Pradesh', 'Feather-light silk with jamdani motifs woven in by hand, often over many weeks for a single saree.'],
  ['Organza', 'Modern classic', 'Sheer, crisp and airy, often hand-painted or embroidered. Perfect for evening receptions and summer weddings.'],
  ['Chanderi', 'Chanderi, Madhya Pradesh', 'Sheer silk-cotton with a soft sheen and small coin buttis. An easy elegance for work and small functions.'],
  ['Cotton & linen', 'Narayanpet, Mangalagiri and more', 'Breathable handlooms for Hyderabad summers, everyday wear and the office.']
];
const OCC = {
  'Bridal & wedding': ['Muhurtham, reception, trousseau', '#7a1526'],
  'Festive': ['Diwali, Sankranti, Bathukamma', '#1f5a2c'],
  'Party & reception': ['Sangeet, evenings, parties', '#9b3d5a'],
  'Everyday elegance': ['Office, pujas, gatherings', '#b4500f']
};
const msgFor = s => `Namaste S&S Varnika! I'm interested in "${s.name}" (code ${s.id}, ${inr(s.price)}). Is it available? Please share more photos.`;
const waA = (text, cls, label) => `<a class="btn ${cls}" target="_blank" rel="noopener" href="${esc(waLink(D.settings, text))}">${cls === 'wa' ? '<svg class="wa-ico"><use href="#wa"/></svg>' : ''}${label}</a>`;
const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };

function setWa() {
  document.querySelectorAll('[data-wa]').forEach(a => { a.href = waLink(D.settings, a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });
}
const forOcc = o => D.sarees.filter(s => s.occasion === o && s.status !== 'sold');
const trio = list => { const l = list.length ? list : D.sarees; return [0, 1, 2].map(i => l[i % Math.max(l.length, 1)] || {}); };
const figs = list => trio(list).map((s, i) => lady(s, { n: i + 1, bg: false, flip: i === 2, label: s.name })).join('');

/* ---------- banner slideshow ---------- */
function slides() {
  const banners = (D.settings.banners || []).filter(b => safeImg(b.image));
  const open = new Date() < new Date(2026, 11, 6);
  const def = [
    { bg: '#7a1526', script: 'Flaunt With Confidence', title: 'Draped for your most beautiful day', text: 'Kanjivarams and Banarasis for the muhurtham, the reception and every ritual in between.', button: 'Shop bridal sarees', link: 'occasion:Bridal & wedding', photo: 'bridal', list: forOcc('Bridal & wedding') },
    { bg: '#1f5a2c', script: 'Festive edit', title: 'Silks that light up every festival', text: 'Pochampally, Gadwal and Banarasi weaves for Diwali, Sankranti and Bathukamma.', button: 'Shop festive sarees', link: 'occasion:Festive', photo: 'festive', list: forOcc('Festive') },
    { bg: '#d9661a', script: open ? 'Grand inauguration' : 'Visit us', title: open ? 'Our doors open on 5 December' : 'Come drape it in our boutique', text: open ? 'Join Shanti and Suma from 3:00 PM on Saturday, 5 December 2026, at SMR Vinay Fountainhead, Hyderabad.' : 'See every weave in hand, try the drape and take your time with family.', button: 'Plan your visit', link: '#visit', photo: 'visit', list: D.sarees.filter(s => s.featured) }
  ];
  const items = banners.length ? banners.map(b => ({ ...b, own: true })) : def;
  $('#track').innerHTML = items.map((b, i) => {
    const H = i === 0 ? 'h1' : 'h2';
    const tx = `<div class="tx">${b.script ? `<span class="script">${esc(b.script)}</span>` : ''}<${H}>${esc(b.title || '')}</${H}>${b.text ? `<p>${esc(b.text)}</p>` : ''}
      <div class="actions">${b.button ? `<a class="btn light" href="#shop" data-link="${esc(b.link || '#shop')}">${esc(b.button)}</a>` : ''}${waA('Namaste! I\'d like help choosing a saree.', 'wa', 'Ask us on WhatsApp')}</div></div>`;
    return b.own
      ? `<div class="slide photo" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${items.length}"><img src="${esc(safeImg(b.image))}" alt="${esc(b.title || 'S&S Varnika saree')}" ${i ? 'loading="lazy"' : ''}>${tx}</div>`
      : `<div class="slide" style="background:${b.bg}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${items.length}">${tx}<div class="art"><div class="arch"></div><div class="figs">${figs(b.list)}</div><div class="parch">${stock(b.photo, 1100)}</div></div></div>`;
  }).join('');
  $('#dots').innerHTML = items.map((_, i) => `<button aria-label="Show slide ${i + 1}" data-i="${i}"></button>`).join('');
  const track = $('#track'), n = items.length;
  const cur = () => Math.round(track.scrollLeft / track.clientWidth);
  const go = i => track.scrollTo({ left: ((i + n) % n) * track.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
  const mark = () => document.querySelectorAll('#dots button').forEach((d, i) => d.setAttribute('aria-current', i === cur()));
  track.addEventListener('scroll', () => requestAnimationFrame(mark), { passive: true }); mark();
  $('#dots').onclick = e => { const b = e.target.closest('[data-i]'); if (b) go(+b.dataset.i); };
  $('#prev').onclick = () => go(cur() - 1); $('#next').onclick = () => go(cur() + 1);
  $('.arrows').hidden = n < 2; $('#dots').hidden = n < 2;
  let paused = false; const sl = $('.slides');
  sl.addEventListener('mouseenter', () => paused = true); sl.addEventListener('mouseleave', () => paused = false);
  sl.addEventListener('focusin', () => paused = true); sl.addEventListener('focusout', () => paused = false);
  if (!reduce && n > 1) setInterval(() => { if (!paused && !document.hidden && !$('dialog[open]')) go(cur() + 1); }, 6500);
}

function follow(link) {
  if (/^occasion:/.test(link)) { reset(); $('#fOcc').value = link.slice(9); render(); $('#shop').scrollIntoView(); return true; }
  if (/^fabric:/.test(link)) { reset(); $('#fFab').value = link.slice(7); render(); $('#shop').scrollIntoView(); return true; }
  const t = /^#[\w-]+$/.test(link) && document.querySelector(link); if (t) { t.scrollIntoView(); return true; }
  return false;
}

function occasions() {
  $('#occ').innerHTML = OCCASIONS.map((o, i) => {
    const list = forOcc(o), own = u => u && !/^https:\/\/images\.unsplash\.com\//.test(u), withPhoto = D.sarees.find(x => x.occasion === o && (own(x.image2) || own(x.image)));
    const pic = withPhoto ? `<img src="${esc(safeImg(own(withPhoto.image2) ? withPhoto.image2 : withPhoto.image))}" alt="">`
      : lady(list[0] || D.sarees.find(x => x.occasion === o) || {}, { n: i, bg: OCC[o]?.[1] || '#7a1526', vb: '-12 10 244 350', fit: 'slice', label: o }) + stock(o, 700);
    return `<button data-occ="${esc(o)}"><div class="tile frame">${pic}</div><div class="lab"><b>${esc(o)}</b><small>${esc(OCC[o]?.[0] || '')}${list.length ? ' · ' + list.length + ' sarees' : ''}</small></div></button>`;
  }).join('');
  $('#occ').onclick = e => { const b = e.target.closest('[data-occ]'); if (b) follow('occasion:' + b.dataset.occ); };
}

function weaves() {
  $('#wv').innerHTML = WEAVES.map(([n, from, d], k) => `<article><div class="sw">${swatch(n, k)}</div><div class="wb"><h3>${esc(n)}</h3><div class="from">${esc(from)}</div><p>${esc(d)}</p><button class="btn ghost" data-fab="${esc(n)}">See ${esc(n.split(' ')[0])} sarees →</button></div></article>`).join('');
  const w = $('#wv'), bar = $('#wvBar');
  const prog = () => { const max = w.scrollWidth - w.clientWidth; bar.style.width = (max > 0 ? Math.max(12, (w.clientWidth / w.scrollWidth) * 100) : 100) + '%'; bar.style.marginLeft = (max > 0 ? (w.scrollLeft / w.scrollWidth) * 100 : 0) + '%'; $('#wvPrev').disabled = w.scrollLeft < 4; $('#wvNext').disabled = w.scrollLeft > max - 4; };
  w.addEventListener('scroll', () => requestAnimationFrame(prog), { passive: true }); addEventListener('resize', prog); prog();
  $('#wv').onclick = e => { const b = e.target.closest('[data-fab]'); if (b) follow('fabric:' + b.dataset.fab); };
  const step = d => { const w = $('#wv'); w.scrollBy({ left: d * ((w.firstElementChild?.offsetWidth || 300) + 16), behavior: reduce ? 'auto' : 'smooth' }); };
  $('#wvPrev').onclick = () => step(-1); $('#wvNext').onclick = () => step(1);
  $('#wv').onkeydown = e => { if (e.key === 'ArrowRight') { step(1); e.preventDefault(); } if (e.key === 'ArrowLeft') { step(-1); e.preventDefault(); } };
}

/* ---------- catalogue ---------- */
const hex = c => /^#[0-9a-f]{3,8}$/i.test(c || '') ? c : '#ccc';
// Colour options: the saree as listed is option 0; s.variants adds more, each with its own colours and optional photos
// Colour options: option 0 is the saree as listed; once a saree has a photo, only colours with their own photo are offered
const variants = s => { const extra = Array.isArray(s.variants) ? s.variants : [], hasPhoto = !!safeImg(s.image);
  return [{ name: s.colourName || 'As shown', colours: s.colours, image: s.image, image2: s.image2 }, ...extra.filter(v => v && v.name && (!hasPhoto || safeImg(v.image)))]; };
const view = (s, vi) => { const v = variants(s)[vi] || variants(s)[0];
  return { ...s, colours: v.colours || s.colours, image: vi ? v.image || '' : s.image, image2: vi ? v.image2 || '' : s.image2, colourName: v.name }; };
const sw = (v, i, sel, id) => `<button type="button" class="sw-b" role="radio" aria-checked="${i === sel}" data-sw="${esc(id)}" data-vi="${i}" title="${esc(v.name)}" aria-label="${esc(v.name)}" style="--a:${hex(v.colours?.[0])};--b:${hex(v.colours?.[1])}"></button>`;
const swatchRow = (s, sel, big) => { const vs = variants(s); return vs.length > 1 ? `<div class="sws${big ? ' big' : ''}" role="radiogroup" aria-label="Colour">${vs.map((v, i) => sw(v, i, sel, s.id)).join('')}${big ? `<span class="sw-name">Colour: <b>${esc(vs[sel].name)}</b></span>` : ''}</div>` : (big ? '' : '<div class="sws" aria-hidden="true"></div>'); };
const cardPic = (s, vi, i) => { const v = view(s, vi); return media(v, { n: i, hover: true, vb: '0 6 220 308', fit: 'slice' }) ; };
const bigPic = (s, vi) => { const v = view(s, vi), imgs = [safeImg(v.image), safeImg(v.image2)].filter(Boolean);
  return media(v, { n: 1, vb: '-60 -10 340 540' }) + (imgs.length > 1 ? `<div class="thumbs">${imgs.map((u, k) => `<button data-src="${esc(u)}" aria-label="Photo ${k + 1}"><img src="${esc(u)}" alt=""></button>`).join('')}</div>` : ''); };

function card(s, i) {
  const sold = s.status === 'sold', off = s.mrp > s.price ? Math.round((1 - s.price / s.mrp) * 100) : 0;
  const where = [s.online !== false && 'online', s.inStore !== false && 'in store'].filter(Boolean).join(' and ');
  return `<article class="card" data-saree="${esc(s.id)}" data-vi="0">
    <button class="ph frame" data-open="${esc(s.id)}" aria-label="View ${esc(s.name)}"><span class="pic">${cardPic(s, 0, i)}</span>${sold ? '<span class="tag sold">Sold out</span>' : s.featured ? '<span class="tag">New</span>' : ''}${off && !sold ? `<span class="tag off">${off}% off</span>` : ''}</button>
    <div class="bd"><div class="meta">${esc(s.fabric)} · ${esc(s.occasion)}</div>
      <h3>${esc(s.name)}</h3>
      ${swatchRow(s, 0)}
      <div class="price">${inr(s.price)}${off ? `<s>${inr(s.mrp)}</s>` : ''}</div>
      <div class="where">${where ? 'Available ' + esc(where) : ''}</div>
      ${sold ? waA(`Namaste! "${s.name}" (code ${s.id}) is sold. Do you have something similar?`, 'ghost', 'Ask for similar') : buy(s, false, 0)}
    </div></article>`;
}
function buy(s, big, vi) {
  const v = variants(s)[vi] || {}, msg = msgFor(s) + (variants(s).length > 1 ? ` Colour: ${v.name}.` : '');
  const cart = s.online !== false ? `<button class="btn solid" type="button" data-cart="${esc(s.id)}" data-v="${vi}">Add to cart</button>` : '';
  const rsv = s.inStore !== false ? `<button class="btn ghost" type="button" data-reserve="${esc(s.id)}" data-v="${vi}">${big || !cart ? 'Reserve to see in store' : 'Reserve in store'}</button>` : '';
  return `<div class="buy${big ? ' big' : ''}">${cart}${rsv}</div>${big ? waA(msg, 'wa', 'Ask on WhatsApp') : `<a class="ask" target="_blank" rel="noopener" href="${esc(waLink(D.settings, msg))}"><svg class="wa-ico"><use href="#wa"/></svg>Ask on WhatsApp</a>`}`;
}
function pickColour(b) {
  const box = b.closest('[data-saree]'), s = D.sarees.find(x => x.id === box?.dataset.saree); if (!s) return;
  const vi = +b.dataset.vi, big = box.id === 'dlgBody';
  box.dataset.vi = vi;
  box.querySelectorAll('[data-sw]').forEach(x => x.setAttribute('aria-checked', x === b));
  const nm = box.querySelector('.sw-name b'); if (nm) nm.textContent = variants(s)[vi].name;
  box.querySelector(big ? '.ph' : '.pic').innerHTML = big ? bigPic(s, vi) : cardPic(s, vi, 1);
  const by = box.querySelector('.buy'); if (by && s.status !== 'sold') { const tmp = document.createElement('div'); tmp.innerHTML = buy(s, big, vi); by.nextElementSibling?.remove(); by.replaceWith(...tmp.childNodes); }
}
function filtered() {
  const q = $('#q').value.trim().toLowerCase(), o = $('#fOcc').value, f = $('#fFab').value, p = $('#fPrice').value;
  const [lo, hi] = p ? p.split('-').map(Number) : [0, Infinity];
  const onl = $('#cOnline').getAttribute('aria-pressed') === 'true', av = $('#cAvail').getAttribute('aria-pressed') === 'true';
  const r = D.sarees.filter(s => (!q || [s.name, s.fabric, s.occasion, s.description, s.id].join(' ').toLowerCase().includes(q)) &&
    (!o || s.occasion === o) && (!f || s.fabric === f) && s.price >= lo && s.price < hi && (!onl || s.online !== false) && (!av || s.status !== 'sold'));
  const sort = $('#fSort').value;
  r.sort((a, b) => sort === 'lo' ? a.price - b.price : sort === 'hi' ? b.price - a.price : (a.status === 'sold') - (b.status === 'sold') || String(b.added).localeCompare(String(a.added)));
  return r;
}
function render() {
  const r = filtered();
  $('#count').textContent = r.length + (r.length === 1 ? ' saree' : ' sarees');
  $('#grid').innerHTML = r.length ? r.map(card).join('')
    : `<div class="empty" style="grid-column:1/-1"><p>No sarees match these filters yet. Tell us what you have in mind and we will look for you.</p>${waA('Namaste! I am looking for a saree. Can you help?', 'wa', 'Tell us on WhatsApp')}</div>`;
}
function reset() { $('#q').value = ''; ['#fOcc', '#fFab', '#fPrice'].forEach(i => $(i).value = ''); }

function open(id, vi = 0) {
  const s = D.sarees.find(x => x.id === id); if (!s) return;
  const sold = s.status === 'sold';
  const body = $('#dlgBody'); body.dataset.saree = s.id; body.dataset.vi = vi;
  body.innerHTML = `<div class="ph">${bigPic(s, vi)}</div><div class="bd">
    <div style="color:var(--muted);font-size:14px">${esc(s.fabric)} · ${esc(s.occasion)} · Code ${esc(s.id)}</div>
    <h2 style="font-size:36px">${esc(s.name)}</h2>
    <div class="price" style="font-size:24px">${inr(s.price)}${s.mrp > s.price ? `<s>${inr(s.mrp)}</s>` : ''}</div>
    ${swatchRow(s, vi, true)}
    <p>${esc(s.description)}</p>
    <p class="where">${sold ? 'This saree has found its home.' : [s.online !== false && 'Can be ordered online', s.inStore !== false && 'available to see in store'].filter(Boolean).join(', ')}</p>
    ${sold ? waA(`Namaste! "${s.name}" is sold. Do you have something similar?`, 'ghost', 'Ask for something similar') : buy(s, true, vi)}
  </div>`;
  show($('#dlg'));
}
const show = d => d.showModal ? d.showModal() : d.setAttribute('open', '');

/* ---------- store info ---------- */
function info() {
  const s = D.settings, soon = '<span class="todo">Coming soon</span>';
  const ph = s.phone ? esc(s.phone) : waNumber(s) ? '+' + esc(waNumber(s)) : soon;
  $('#info').innerHTML = `<dt>Address</dt><dd>${s.address ? esc(s.address) : soon}</dd><dt>Timings</dt><dd>${s.hours ? esc(s.hours) : soon}</dd><dt>Phone</dt><dd>${ph}</dd>${s.email ? `<dt>Email</dt><dd>${esc(s.email)}</dd>` : ''}`;
  const q = encodeURIComponent(s.address || 'S&S Varnika Hyderabad');
  $('#mapBtn').href = /^https:\/\//.test(s.mapUrl || '') ? s.mapUrl : 'https://www.google.com/maps/search/?api=1&query=' + q;
  $('#mapFrame').src = 'https://www.google.com/maps?q=' + q + '&output=embed';
  $('#fContact').innerHTML = [s.address && `<p style="margin:0 0 6px">${esc(s.address)}</p>`, s.hours && `<p style="margin:0 0 6px">${esc(s.hours)}</p>`,
    (s.phone || waNumber(s)) && `<p style="margin:0 0 6px">${ph}</p>`,
    `<a target="_blank" rel="noopener" href="${esc(waLink(s, 'Namaste S&S Varnika!'))}">WhatsApp us</a>`,
    /^https:\/\//.test(s.instagram || '') && `<a target="_blank" rel="noopener" href="${esc(s.instagram)}">Instagram</a>`].filter(Boolean).join('');
  if (s.announcement) { $('#notice').textContent = s.announcement; $('#notice').hidden = false; }
}

/* ---------- private viewing ---------- */
function viewing() {
  $('#vOcc').innerHTML = OCCASIONS.map(o => `<option>${esc(o)}</option>`).join('');
  const t = new Date(); $('#vDate').min = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
  $('#vf').onsubmit = e => {
    e.preventDefault();
    const d = $('#vDate').value ? new Date($('#vDate').value + 'T12:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'long' }) : '';
    const msg = `Namaste S&S Varnika! I'd like to book a private viewing.\nName: ${$('#vName').value.trim()}\nDate: ${d}\nOccasion: ${$('#vOcc').value}\nComing: ${$('#vPeople').value}${$('#vMsg').value.trim() ? '\nLooking for: ' + $('#vMsg').value.trim() : ''}`;
    window.open(waLink(D.settings, msg), '_blank', 'noopener');
  };
}

/* ---------- offers popup ---------- */
const OFF_KEY = 'ssv-offers';
function offers() {
  const o = D.settings.offers || {}, dlg = $('#offers');
  if (o.title) $('#offTitle').textContent = o.title;
  if (o.text) $('#offText').textContent = o.text;
  const pick = D.sarees.find(s => s.featured && s.status !== 'sold') || D.sarees[0] || {};
  $('#offArt').insertAdjacentHTML('afterbegin', safeImg(o.image) ? `<img src="${esc(safeImg(o.image))}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:top">` : lady(pick, { n: 2, bg: '#d9661a', vb: '-20 -20 260 560', fit: 'slice' }) + stock('bridal', 700));
  const open = () => { $('#of').hidden = false; $('#ofDone').hidden = true; $('#ofErr').textContent = ''; show(dlg); };
  $('#joinBtn').onclick = open;
  // Clear the error as soon as the number is corrected, and keep only digits (a pasted +91 or leading 0 is dropped)
  $('#ofPhone').addEventListener('input', e => {
    const d = e.target.value.replace(/\D/g, ''), n = d.length > 10 ? d.replace(/^(91|0)/, '') : d;
    if (n !== e.target.value.replace(/\s/g, '')) e.target.value = n.slice(0, 10);
    $('#ofErr').textContent = '';
  });
  dlg.addEventListener('close', () => { const st = store.get(OFF_KEY); if (!st || st.s !== 'joined') store.set(OFF_KEY, { s: 'later', t: Date.now() }); });
  $('#of').onsubmit = async e => {
    e.preventDefault();
    const num = $('#ofPhone').value.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
    if (!/^[6-9]\d{9}$/.test(num)) { $('#ofErr').textContent = 'Please enter a 10-digit mobile number.'; $('#ofPhone').focus(); return; }
    const name = $('#ofName').value.trim(), full = '+91 ' + num.slice(0, 5) + ' ' + num.slice(5);
    const sheet = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(o.sheetUrl || '') ? o.sheetUrl : '';
    if (sheet) {
      try { await fetch(sheet, { method: 'POST', mode: 'no-cors', body: new URLSearchParams({ whatsapp: '+91' + num, name, source: 'Website popup', page: location.href }) }); } catch {}
      $('#ofDoneText').textContent = `We will send our new arrivals and offers to ${full} on WhatsApp.`;
    } else {
      window.open(waLink(D.settings, `Namaste S&S Varnika! Please add me to your WhatsApp offers list.\nName: ${name || '-'}\nNumber: ${full}`), '_blank', 'noopener');
      $('#ofDoneText').textContent = 'WhatsApp is opening with your request. Just press send, and we will add you to our offers list.';
    }
    $('#ofErr').textContent = ''; store.set(OFF_KEY, { s: 'joined', t: Date.now() });
    $('#of').hidden = true; $('#ofDone').hidden = false;
  };
  const st = store.get(OFF_KEY), wait = 3 * 864e5;
  if (o.enabled !== false && !(st && (st.s === 'joined' || Date.now() - st.t < wait)))
    setTimeout(() => { if (!$('dialog[open]')) open(); }, Math.max(1, +o.delay || 3) * 1000);
}

async function init() {
  document.getElementById('yr').textContent = new Date().getFullYear();
  let demo = false;
  try { const r = await load(); D = { settings: r.data.settings || {}, sarees: Array.isArray(r.data.sarees) ? r.data.sarees : [] }; demo = r.demo; }
  catch (e) { $('#grid').innerHTML = `<p class="empty">${esc(e.message)}</p>`; }
  // Claim photo copyright only once the boutique's own banners replace the stock photos
  $('#credits').textContent = (D.settings.banners || []).length ? 'All photos © S&S Varnika.' : '';
  const fabs = [...new Set(FABRICS.concat(D.sarees.map(s => s.fabric).filter(Boolean)))];
  const opts = l => l.map(x => Array.isArray(x) ? `<option value="${esc(x[0])}">${esc(x[1])}</option>` : `<option>${esc(x)}</option>`).join('');
  ['#fOcc', '#fdOcc'].forEach(i => $(i).insertAdjacentHTML('beforeend', opts(OCCASIONS)));
  ['#fFab', '#fdFab'].forEach(i => $(i).insertAdjacentHTML('beforeend', opts(fabs)));
  ['#fPrice', '#fdPrice'].forEach(i => $(i).insertAdjacentHTML('beforeend', opts(PRICES)));
  info();
  if (demo) { $('#notice').textContent = 'You are seeing demo changes from the admin page. Only this browser sees them.'; $('#notice').hidden = false; }
  SSVCART.init(D, { variants, view });
  slides(); setWa(); occasions(); weaves(); render(); viewing(); offers();
  document.addEventListener('click', e => {
    const l = e.target.closest('[data-link]'); if (l && follow(l.dataset.link)) e.preventDefault();
    const c = e.target.closest('[data-close]'); if (c) c.closest('dialog').close();
  });
  document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
  $('#finder').onsubmit = e => { e.preventDefault(); reset(); $('#fOcc').value = $('#fdOcc').value; $('#fFab').value = $('#fdFab').value; $('#fPrice').value = $('#fdPrice').value; render(); $('#shop').scrollIntoView(); };
  ['#q', '#fOcc', '#fFab', '#fPrice', '#fSort'].forEach(id => $(id).addEventListener('input', render));
  ['#cOnline', '#cAvail'].forEach(id => $(id).addEventListener('click', e => { const b = e.currentTarget; b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); render(); }));
  $('#grid').addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) open(b.dataset.open, +b.closest('[data-saree]').dataset.vi || 0); });
  document.addEventListener('click', e => { const c = e.target.closest('[data-sw]'); if (c) pickColour(c); const t = e.target.closest('#dlgBody [data-src]'); if (t) $('#dlgBody .ph>img:not(.alt)').src = t.dataset.src; });
}
init();
}
