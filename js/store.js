{
const { esc, inr, load, waLink, waNumber, media, FABRICS, OCCASIONS } = SSV;
const $ = s => document.querySelector(s);
let D = { settings: {}, sarees: [] };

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
const OCC_NOTE = { 'Bridal & wedding': 'Muhurtham, reception, trousseau', 'Festive': 'Diwali, Sankranti, Bathukamma', 'Party & reception': 'Sangeet, evenings, parties', 'Everyday elegance': 'Office, pujas, gatherings' };

const msgFor = s => `Namaste S&S Varnika! I'm interested in "${s.name}" (code ${s.id}, ${inr(s.price)}). Is it available? Please share more photos.`;

function setWa() {
  document.querySelectorAll('[data-wa]').forEach(a => {
    a.href = waLink(D.settings, a.dataset.wa);
    a.target = '_blank'; a.rel = 'noopener';
  });
}

function heroArches() {
  const pick = D.sarees.filter(s => s.featured && s.status !== 'sold');
  const list = (pick.length >= 3 ? pick : pick.concat(D.sarees.filter(s => !pick.includes(s)))).slice(0, 3);
  $('#heroArches').innerHTML = list.map((s, i) => `<figure class="arch" style="margin:0">${media(s, 'h' + i)}<figcaption>${esc(s.fabric)}</figcaption></figure>`).join('');
}

function occasions() {
  $('#occ').innerHTML = OCCASIONS.map((o, i) => {
    const s = D.sarees.find(x => x.occasion === o && x.image) || D.sarees.find(x => x.occasion === o) || { id: 'o' + i, name: o, fabric: '', colours: [] };
    const n = D.sarees.filter(x => x.occasion === o && x.status !== 'sold').length;
    return `<button data-occ="${esc(o)}"><div class="win">${media(s, 'o' + i)}</div><h3>${esc(o)}</h3><small>${esc(OCC_NOTE[o] || '')}${n ? ' · ' + n + ' sarees' : ''}</small></button>`;
  }).join('');
  $('#occ').onclick = e => { const b = e.target.closest('[data-occ]'); if (!b) return; $('#fOcc').value = b.dataset.occ; render(); $('#shop').scrollIntoView(); };
}

function weaves() {
  $('#wv').innerHTML = WEAVES.map(([n, from, d]) => `<article><h3>${esc(n)}</h3><div class="from">${esc(from)}</div><p>${esc(d)}</p><button class="btn" data-fab="${esc(n)}">See ${esc(n.split(' ')[0])} sarees</button></article>`).join('');
  $('#wv').onclick = e => { const b = e.target.closest('[data-fab]'); if (!b) return; $('#fFab').value = b.dataset.fab; render(); $('#shop').scrollIntoView(); };
  const step = d => { const w = $('#wv'); w.scrollBy({ left: d * (w.firstElementChild?.offsetWidth + 16 || 300), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  $('#wvPrev').onclick = () => step(-1); $('#wvNext').onclick = () => step(1);
  $('#wv').onkeydown = e => { if (e.key === 'ArrowRight') { step(1); e.preventDefault(); } if (e.key === 'ArrowLeft') { step(-1); e.preventDefault(); } };
}

function card(s, i) {
  const sold = s.status === 'sold';
  const where = [s.online !== false && 'Online', s.inStore !== false && 'In store'].filter(Boolean).join(' · ');
  return `<article class="card">
    <button class="ph" data-open="${esc(s.id)}" aria-label="View ${esc(s.name)}">${media(s, i)}${sold ? '<span class="tag sold">Sold</span>' : s.featured ? '<span class="tag">Featured</span>' : ''}</button>
    <div class="bd"><div class="meta">${esc(s.fabric)} · ${esc(s.occasion)}</div>
      <h3>${esc(s.name)}</h3>
      <div class="price">${inr(s.price)}${s.mrp > s.price ? `<s>${inr(s.mrp)}</s>` : ''}</div>
      <div class="where">${where ? 'Available ' + esc(where.toLowerCase()) : ''}</div>
      ${sold ? `<a class="btn ghost" target="_blank" rel="noopener" href="${esc(waLink(D.settings, `Namaste! "${s.name}" (code ${s.id}) is sold. Do you have something similar?`))}">Ask for similar</a>`
             : `<a class="btn wa" target="_blank" rel="noopener" href="${esc(waLink(D.settings, msgFor(s)))}"><svg class="wa-ico"><use href="#wa"/></svg>Enquire on WhatsApp</a>`}
    </div></article>`;
}

function filtered() {
  const q = $('#q').value.trim().toLowerCase(), o = $('#fOcc').value, f = $('#fFab').value, p = $('#fPrice').value;
  const [lo, hi] = p ? p.split('-').map(Number) : [0, Infinity];
  const onl = $('#cOnline').getAttribute('aria-pressed') === 'true', av = $('#cAvail').getAttribute('aria-pressed') === 'true';
  const r = D.sarees.filter(s =>
    (!q || [s.name, s.fabric, s.occasion, s.description, s.id].join(' ').toLowerCase().includes(q)) &&
    (!o || s.occasion === o) && (!f || s.fabric === f) && s.price >= lo && s.price < hi &&
    (!onl || s.online !== false) && (!av || s.status !== 'sold'));
  const sort = $('#fSort').value;
  r.sort((a, b) => sort === 'lo' ? a.price - b.price : sort === 'hi' ? b.price - a.price : (a.status === 'sold') - (b.status === 'sold') || String(b.added).localeCompare(String(a.added)));
  return r;
}

function render() {
  const r = filtered();
  $('#count').textContent = r.length + (r.length === 1 ? ' saree' : ' sarees');
  $('#grid').innerHTML = r.length ? r.map(card).join('')
    : `<div class="empty" style="grid-column:1/-1"><p>No sarees match these filters yet.</p><a class="btn wa" target="_blank" rel="noopener" href="${esc(waLink(D.settings, 'Namaste! I am looking for a saree. Can you help?'))}">Tell us what you are looking for</a></div>`;
}

function open(id) {
  const s = D.sarees.find(x => x.id === id); if (!s) return;
  const sold = s.status === 'sold';
  $('#dlgBody').innerHTML = `<div class="ph">${media(s, 'd')}</div><div class="bd">
    <div class="meta" style="color:var(--muted);font-size:14px">${esc(s.fabric)} · ${esc(s.occasion)} · Code ${esc(s.id)}</div>
    <h2 style="font-size:30px">${esc(s.name)}</h2>
    <div class="price" style="font-size:24px">${inr(s.price)}${s.mrp > s.price ? `<s>${inr(s.mrp)}</s>` : ''}</div>
    <div class="swatches">${(s.colours || []).map(c => `<i style="background:${esc(/^#[0-9a-f]{3,8}$/i.test(c) ? c : '#ccc')}"></i>`).join('')}</div>
    <p>${esc(s.description)}</p>
    <p class="where">${sold ? 'This saree has found its home.' : [s.online !== false && 'Can be ordered online', s.inStore !== false && 'available to see in store'].filter(Boolean).join(', ')}</p>
    ${sold ? `<a class="btn ghost" target="_blank" rel="noopener" href="${esc(waLink(D.settings, `Namaste! "${s.name}" is sold. Do you have something similar?`))}">Ask for something similar</a>`
           : `<a class="btn wa" target="_blank" rel="noopener" href="${esc(waLink(D.settings, msgFor(s)))}"><svg class="wa-ico"><use href="#wa"/></svg>Enquire on WhatsApp</a>
              <a class="btn ghost" target="_blank" rel="noopener" href="${esc(waLink(D.settings, `Namaste! I'd like to see "${s.name}" (code ${s.id}) in store. When can I visit?`))}">Reserve to see in store</a>`}
  </div>`;
  const d = $('#dlg'); if (d.showModal) d.showModal(); else d.setAttribute('open', '');
}

function info() {
  const s = D.settings, soon = '<span class="todo">Coming soon</span>';
  const ph = s.phone ? esc(s.phone) : waNumber(s) ? '+' + esc(waNumber(s)) : soon;
  $('#info').innerHTML = `<dt>Address</dt><dd>${s.address ? esc(s.address) : soon}</dd><dt>Timings</dt><dd>${s.hours ? esc(s.hours) : soon}</dd><dt>Phone</dt><dd>${ph}</dd>${s.email ? `<dt>Email</dt><dd>${esc(s.email)}</dd>` : ''}`;
  if (/^https:\/\//.test(s.mapUrl || '')) { $('#mapBtn').href = s.mapUrl; $('#mapBtn').target = '_blank'; $('#mapBtn').rel = 'noopener'; $('#mapBtn').hidden = false; }
  $('#fContact').innerHTML = [s.address && `<p style="margin:0 0 6px">${esc(s.address)}</p>`, (s.phone || waNumber(s)) && `<p style="margin:0 0 6px">${ph}</p>`,
    `<a target="_blank" rel="noopener" href="${esc(waLink(s, 'Namaste S&S Varnika!'))}">WhatsApp us</a>`,
    /^https:\/\//.test(s.instagram || '') && `<a target="_blank" rel="noopener" href="${esc(s.instagram)}">Instagram</a>`].filter(Boolean).join('');
  if (s.announcement) { $('#notice').textContent = s.announcement; $('#notice').hidden = false; }
}

function toran() {
  const g = document.getElementById('tr'); let h = '';
  for (let x = 20; x < 1200; x += 60) {
    h += `<use href="#leaf" transform="translate(${x + 30} 8)"/><g transform="translate(${x} 20)"><use href="#flower"/></g><g transform="translate(${x} 42)"><use href="#flower" transform="scale(.8)"/></g>`;
  }
  g.innerHTML = h;
}

async function init() {
  toran();
  document.getElementById('yr').textContent = new Date().getFullYear();
  $('#fOcc').insertAdjacentHTML('beforeend', OCCASIONS.map(o => `<option>${esc(o)}</option>`).join(''));
  let demo = false;
  try {
    const r = await load(); const data = r.data; demo = r.demo;
    D = { settings: data.settings || {}, sarees: Array.isArray(data.sarees) ? data.sarees : [] };
    if (demo) { $('#notice').textContent = 'You are seeing demo changes from the admin console. Only this browser sees them.'; $('#notice').hidden = false; }
    $('#sampleNote').hidden = !D.sarees.some(s => /^(kv-001|bn-002)$/.test(s.id));
  } catch (e) {
    $('#grid').innerHTML = `<p class="empty">${esc(e.message)}</p>`;
  }
  const fabs = [...new Set(FABRICS.concat(D.sarees.map(s => s.fabric).filter(Boolean)))];
  $('#fFab').insertAdjacentHTML('beforeend', fabs.map(f => `<option>${esc(f)}</option>`).join(''));
  if (!demo) info(); else { const t = $('#notice').textContent; info(); $('#notice').textContent = t; }
  setWa(); heroArches(); occasions(); weaves(); render();
  ['#q', '#fOcc', '#fFab', '#fPrice', '#fSort'].forEach(id => $(id).addEventListener('input', render));
  ['#cOnline', '#cAvail'].forEach(id => $(id).addEventListener('click', e => { const b = e.currentTarget; b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); render(); }));
  $('#grid').addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) open(b.dataset.open); });
  $('#dlgX').onclick = () => $('#dlg').close();
  $('#dlg').addEventListener('click', e => { if (e.target === $('#dlg')) $('#dlg').close(); });
}
init();
}
