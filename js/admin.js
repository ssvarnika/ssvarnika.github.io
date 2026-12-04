{
const { esc, inr, media, FABRICS, OCCASIONS, DEMO_KEY } = SSV;
const $ = s => document.querySelector(s);
const CFG_KEY = 'ssv-admin-cfg';
const API = 'https://api.github.com';
let cfg = null, demo = false, D = { settings: {}, sarees: [] }, sha = null;
let editing = null, newPhoto = null, newPhoto2 = null, newBanner = null, vars = []; // {blob, dataUrl}

const store = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }, del(k) { try { localStorage.removeItem(k); } catch {} } };

function toast(msg, err) {
  document.querySelectorAll('.toast').forEach(t => t.remove());
  const t = document.createElement('div'); t.className = 'toast' + (err ? ' err' : ''); t.setAttribute('role', 'status'); t.textContent = msg;
  document.body.append(t); setTimeout(() => t.remove(), err ? 7000 : 4000);
}

/* ---------- GitHub storage ---------- */
const b64 = str => { const by = new TextEncoder().encode(str); let s = ''; for (let i = 0; i < by.length; i += 0x8000) s += String.fromCharCode(...by.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = b => new TextDecoder().decode(Uint8Array.from(atob(b.replace(/\n/g, '')), c => c.charCodeAt(0)));
async function gh(path, opts = {}) {
  const r = await fetch(`${API}/repos/${encodeURIComponent(cfg.owner)}/${encodeURIComponent(cfg.repo)}/${path}`, {
    ...opts, headers: { Authorization: 'Bearer ' + cfg.token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', ...(opts.body ? { 'Content-Type': 'application/json' } : {}) }
  });
  if (!r.ok) {
    const msg = r.status === 401 ? 'The access key was not accepted. Check it or make a new one.' : r.status === 404 ? 'Repository or file not found. Check the account and repository names, and that the key can access it.' : r.status === 409 ? 'Someone else saved at the same moment. Please try again.' : r.status === 403 ? 'This key cannot write to the repository. Give it Contents: Read and write.' : 'GitHub error ' + r.status;
    throw new Error(msg);
  }
  return r.status === 204 ? null : r.json();
}
async function fetchCat() {
  if (demo) { D = store.get(DEMO_KEY) || D; return; }
  const j = await gh(`contents/data/catalogue.json?ref=${encodeURIComponent(cfg.branch)}`);
  sha = j.sha; D = JSON.parse(unb64(j.content));
  D.settings ||= {}; D.sarees ||= [];
}
async function saveCat(msg, mutate) {
  if (demo) { mutate(D); if (!store.set(DEMO_KEY, D)) throw new Error('This browser is out of space for demo photos. Delete a few demo sarees.'); return; }
  await fetchCat(); mutate(D); // always apply the change to the latest copy
  const j = await gh('contents/data/catalogue.json', { method: 'PUT', body: JSON.stringify({ message: msg, content: b64(JSON.stringify(D, null, 2) + '\n'), sha, branch: cfg.branch }) });
  sha = j.content.sha;
}
async function putImage(path, blob) {
  const buf = new Uint8Array(await blob.arrayBuffer()); let s = '';
  for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000));
  await gh('contents/' + path, { method: 'PUT', body: JSON.stringify({ message: 'Add photo ' + path, content: btoa(s), branch: cfg.branch }) });
}
async function delImage(path) {
  if (demo || !/^images\/(sarees|banners)\//.test(path || '')) return;
  try { const j = await gh(`contents/${path}?ref=${encodeURIComponent(cfg.branch)}`); await gh('contents/' + path, { method: 'DELETE', body: JSON.stringify({ message: 'Remove photo ' + path, sha: j.sha, branch: cfg.branch }) }); } catch {}
}

/* ---------- photo: resize, pick colours ---------- */
async function prepPhoto(file, wide) {
  if (!/^image\//.test(file.type)) throw new Error('Please choose a photo file.');
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('Could not read that photo. Try a JPEG or PNG.')); i.src = URL.createObjectURL(file); });
  const max = demo ? (wide ? 1400 : 900) : (wide ? 2200 : 1600), k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
  const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
  const x = c.getContext('2d'); x.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(img.src);
  // sample colours: body (centre), border (bottom), pallu (upper right)
  const px = (fx, fy) => { const d = x.getImageData(Math.floor(c.width * fx), Math.floor(c.height * fy), 1, 1).data; return '#' + [d[0], d[1], d[2]].map(v => v.toString(16).padStart(2, '0')).join(''); };
  const colours = [px(.5, .55), px(.5, .92), px(.75, .25)];
  const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', demo ? .72 : .84));
  const dataUrl = c.toDataURL('image/jpeg', demo ? .72 : .84);
  return { blob, dataUrl, colours };
}

/* ---------- UI ---------- */
function fillSelects() {
  $('#sOcc').innerHTML = OCCASIONS.map(o => `<option>${esc(o)}</option>`).join('');
  $('#fabList').innerHTML = FABRICS.map(f => `<option value="${esc(f)}">`).join('');
}
function nextId(fabric) {
  const p = (fabric || 'sv').replace(/[^a-z]/gi, '').slice(0, 2).toLowerCase() || 'sv';
  const n = D.sarees.reduce((m, s) => Math.max(m, +(String(s.id).match(/(\d+)$/) || [0, 0])[1]), 0) + 1;
  return `${p}-${String(n).padStart(3, '0')}`;
}
function setPreview(s) {
  const d = $('#drop');
  d.innerHTML = (newPhoto ? `<img src="${esc(newPhoto.dataUrl)}" alt="">` : s && s.image ? media(s, 'pv') : '') + `<span>${newPhoto || s?.image ? 'Change photo' : 'Tap to add a photo<br>or drop it here'}</span>`;
}
function setPreview2(s) {
  const d = $('#drop2'), u = newPhoto2 ? newPhoto2.dataUrl : SSV.safeImg(s?.image2);
  d.innerHTML = (u ? `<img src="${esc(u)}" alt="">` : '') + `<span>${u ? 'Change worn photo' : 'Add a photo of it being worn (optional)'}</span>`;
}
function drawVars() {
  $('#vlist').innerHTML = vars.map((v, i) => `<div class="vrow">
    <button type="button" class="vph" data-vp="${i}" aria-label="Photo for ${esc(v.name || 'this colour')}">${v.newPhoto ? `<img src="${esc(v.newPhoto.dataUrl)}" alt="">` : SSV.safeImg(v.image) ? `<img src="${esc(SSV.safeImg(v.image))}" alt="">` : SSV.lady({ colours: v.colours }, { bg: '#fdf6ea', vb: '0 6 220 308', fit: 'slice' })}</button>
    <div class="vin"><input type="text" data-vn="${i}" value="${esc(v.name || '')}" placeholder="Colour name, e.g. Ruby red" maxlength="30" aria-label="Colour name">
      ${[0, 1, 2].map(k => `<input type="color" data-vc="${i}" data-k="${k}" value="${esc(/^#[0-9a-f]{6}$/i.test(v.colours?.[k] || '') ? v.colours[k] : '#cccccc')}" aria-label="${['Body', 'Border', 'Pallu'][k]} colour">`).join('')}</div>
    <button type="button" class="btn ghost" data-vx="${i}" style="min-height:40px;padding:6px 12px">Remove</button></div>`).join('');
}
function resetForm() {
  vars = []; drawVars(); $('#sCol').value = '';
  editing = null; newPhoto = null; newPhoto2 = null; setPreview2(null); $('#sf').reset();
  $('#formTitle').textContent = 'Add a saree'; $('#saveBtn').textContent = 'Save saree';
  $('#sId').value = nextId(''); $('#sId').readOnly = false;
  ['#e8731c', '#1f5a2c', '#c9a23e'].forEach((v, i) => $('#c' + i).value = v);
  setPreview(null);
}
function editSaree(id) {
  const s = D.sarees.find(x => x.id === id); if (!s) return;
  editing = id; newPhoto = null; newPhoto2 = null; setPreview2(s);
  $('#sCol').value = s.colourName || ''; vars = (s.variants || []).map(v => ({ ...v, colours: [...(v.colours || [])] })); drawVars();
  $('#sName').value = s.name || ''; $('#sFabric').value = s.fabric || ''; $('#sOcc').value = s.occasion || OCCASIONS[0];
  $('#sPrice').value = s.price || ''; $('#sMrp').value = s.mrp || ''; $('#sId').value = s.id; $('#sId').readOnly = true;
  (s.colours || []).slice(0, 3).forEach((v, i) => { if (/^#[0-9a-f]{6}$/i.test(v)) $('#c' + i).value = v; });
  $('#sDesc').value = s.description || ''; $('#sStatus').value = s.status === 'sold' ? 'sold' : 'available';
  $('#sOnline').checked = s.online !== false; $('#sStore').checked = s.inStore !== false; $('#sFeat').checked = !!s.featured;
  $('#formTitle').textContent = 'Edit ' + s.name; $('#saveBtn').textContent = 'Save changes';
  setPreview(s); $('#sf').scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function renderList() {
  const q = $('#aq').value.trim().toLowerCase();
  const list = D.sarees.filter(s => !q || [s.name, s.id, s.fabric, s.occasion].join(' ').toLowerCase().includes(q)).sort((a, b) => String(b.added).localeCompare(String(a.added)));
  const av = D.sarees.filter(s => s.status !== 'sold').length;
  $('#stats').innerHTML = `<div><b>${D.sarees.length}</b>sarees</div><div><b>${av}</b>available</div><div><b>${D.sarees.length - av}</b>sold</div><div><b>${D.sarees.filter(s => !s.image).length}</b>without a photo</div>`;
  $('#list').innerHTML = list.length ? list.map((s, i) => `<div class="item"><div class="th">${media(s, 'l' + i)}</div>
    <div><b>${esc(s.name)}${s.status === 'sold' ? '<span class="pill s">Sold</span>' : ''}${s.featured ? '<span class="pill">Featured</span>' : ''}</b><small>${esc(s.id)} · ${esc(s.fabric)} · ${esc(s.occasion)} · <b style="display:inline;font-size:14px">${inr(s.price)}</b></small></div>
    <div class="acts"><button class="btn ghost" data-a="edit" data-id="${esc(s.id)}">Edit</button><button class="btn ghost" data-a="sold" data-id="${esc(s.id)}">${s.status === 'sold' ? 'Mark available' : 'Mark sold'}</button><button class="btn ghost" data-a="del" data-id="${esc(s.id)}">Delete</button></div></div>`).join('')
    : '<p class="empty">No sarees yet. Add your first one above.</p>';
}
function fillSettings() {
  const s = D.settings;
  [['tWa', 'whatsapp'], ['tPhone', 'phone'], ['tAddr', 'address'], ['tHours', 'hours'], ['tMap', 'mapUrl'], ['tEmail', 'email'], ['tInsta', 'instagram'], ['tAnn', 'announcement']].forEach(([i, k]) => $('#' + i).value = s[k] || '');
  const o = s.offers || {};
  $('#oOn').checked = o.enabled !== false; $('#oTitle').value = o.title || 'Unlock offers on WhatsApp'; $('#oDelay').value = o.delay || 3;
  $('#oText').value = o.text || 'Be the first to see new arrivals, festive collections and boutique-only offers.'; $('#oSheet').value = o.sheetUrl || '';
}

async function busy(btn, fn) {
  const t = btn.textContent; btn.disabled = true; btn.textContent = 'Saving…';
  try { await fn(); } catch (e) { toast(e.message, true); } finally { btn.disabled = false; btn.textContent = t; }
}
const liveNote = () => demo ? 'Saved in demo mode (this browser only).' : 'Saved. The website updates in about a minute.';

async function onSave(e) {
  e.preventDefault();
  const id = $('#sId').value.trim();
  if (!editing && D.sarees.some(s => s.id === id)) return toast('That saree code is already used. Pick another.', true);
  await busy($('#saveBtn'), async () => {
    const old = editing && D.sarees.find(s => s.id === editing);
    const up = async (p, n) => { if (demo) return p.dataUrl; const path = `images/sarees/${id}-${n}${Date.now().toString(36)}.jpg`; await putImage(path, p.blob); return path; };
    const image = newPhoto ? await up(newPhoto, '') : old?.image || '';
    const image2 = newPhoto2 ? await up(newPhoto2, 'w') : old?.image2 || '';
    const variants = [];
    for (const [k, v] of vars.entries()) {
      if (!v.name?.trim()) continue;
      const img = v.newPhoto ? await up(v.newPhoto, 'c' + k) : v.image || '';
      variants.push({ name: v.name.trim(), colours: v.colours, image: img, image2: v.image2 || '' });
    }
    const rec = {
      id, name: $('#sName').value.trim(), fabric: $('#sFabric').value.trim(), occasion: $('#sOcc').value,
      price: Math.round(+$('#sPrice').value || 0), mrp: Math.round(+$('#sMrp').value || 0),
      colours: [0, 1, 2].map(i => $('#c' + i).value), colourName: $('#sCol').value.trim(), variants, description: $('#sDesc').value.trim(), image, image2,
      status: $('#sStatus').value, featured: $('#sFeat').checked, online: $('#sOnline').checked, inStore: $('#sStore').checked,
      added: old?.added || new Date().toLocaleDateString('en-CA')
    };
    await saveCat((editing ? 'Update ' : 'Add ') + rec.name, d => { const i = d.sarees.findIndex(s => s.id === id); if (i >= 0) d.sarees[i] = rec; else d.sarees.push(rec); });
    if (newPhoto && old?.image && old.image !== image) delImage(old.image);
    if (newPhoto2 && old?.image2 && old.image2 !== image2) delImage(old.image2);
    toast(liveNote()); resetForm(); renderList();
  });
}

async function onListClick(e) {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const id = b.dataset.id, s = D.sarees.find(x => x.id === id); if (!s) return;
  if (b.dataset.a === 'edit') return editSaree(id);
  if (b.dataset.a === 'del') {
    if (b.dataset.confirm !== '1') { b.dataset.confirm = '1'; b.textContent = 'Tap again to delete'; setTimeout(() => { if (b.isConnected) { b.dataset.confirm = ''; b.textContent = 'Delete'; } }, 4000); return; }
    return busy(b, async () => { await saveCat('Remove ' + s.name, d => { d.sarees = d.sarees.filter(x => x.id !== id); }); delImage(s.image); delImage(s.image2); if (editing === id) resetForm(); renderList(); toast(liveNote()); });
  }
  if (b.dataset.a === 'sold') {
    const st = s.status === 'sold' ? 'available' : 'sold';
    return busy(b, async () => { await saveCat(`Mark ${s.name} ${st}`, d => { const x = d.sarees.find(y => y.id === id); if (x) x.status = st; }); renderList(); toast(liveNote()); });
  }
}

async function onSettings(e) {
  e.preventDefault();
  const v = i => $('#' + i).value.trim();
  const wa = v('tWa').replace(/\D/g, '');
  if (wa && wa.length < 10) return toast('The WhatsApp number looks too short. Include the country code, e.g. 91 and 10 digits.', true);
  const sheet = v('oSheet');
  if (sheet && !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(sheet)) return toast('The Google Sheet link should look like https://script.google.com/macros/s/…/exec', true);
  await busy(e.submitter || $('#setf button'), async () => {
    const offers = { enabled: $('#oOn').checked, title: v('oTitle'), text: v('oText'), delay: Math.min(60, Math.max(1, +v('oDelay') || 3)), sheetUrl: sheet };
    await saveCat('Update store details', d => { d.settings = { ...d.settings, whatsapp: wa, phone: v('tPhone'), address: v('tAddr'), hours: v('tHours'), mapUrl: v('tMap'), email: v('tEmail'), instagram: v('tInsta'), announcement: v('tAnn'), offers }; });
    toast(liveNote());
  });
}

/* ---------- banners ---------- */
const LINKS = [['#shop', 'New arrivals'], ...OCCASIONS.map(o => ['occasion:' + o, 'Occasion: ' + o]), ...FABRICS.map(f => ['fabric:' + f, 'Weave: ' + f]), ['#visit', 'Visit us'], ['#viewing', 'Book a private viewing']];
function renderBanners() {
  const b = D.settings.banners || [];
  $('#blist').innerHTML = b.length ? b.map((x, i) => `<div class="item" style="grid-template-columns:120px minmax(0,1fr) auto"><div class="th" style="width:120px;height:75px"><img src="${esc(SSV.safeImg(x.image))}" alt=""></div>
    <div><b>${esc(x.title)}</b><small>${esc(x.script || '')} ${x.button ? '· Button: ' + esc(x.button) : ''}</small></div>
    <div class="acts">${i ? `<button class="btn ghost" data-b="up" data-i="${i}">Move up</button>` : ''}<button class="btn ghost" data-b="del" data-i="${i}">Delete</button></div></div>`).join('')
    : '<p class="empty">No banners yet, so the home page shows the illustrated slides.</p>';
}
function setBannerPreview() {
  $('#bdrop').innerHTML = (newBanner ? `<img src="${esc(newBanner.dataUrl)}" alt="">` : '') + `<span>${newBanner ? 'Change photo' : 'Tap to add a wide photo'}</span>`;
}
async function onBanner(e) {
  e.preventDefault();
  if (!newBanner) return toast('Please add a photo for the banner.', true);
  await busy($('#bSave'), async () => {
    const image = demo ? newBanner.dataUrl : `images/banners/b-${Date.now().toString(36)}.jpg`;
    if (!demo) await putImage(image, newBanner.blob);
    const variants = [];
    for (const [k, v] of vars.entries()) {
      if (!v.name?.trim()) continue;
      const img = v.newPhoto ? await up(v.newPhoto, 'c' + k) : v.image || '';
      variants.push({ name: v.name.trim(), colours: v.colours, image: img, image2: v.image2 || '' });
    }
    const rec = { image, script: $('#bScript').value.trim(), title: $('#bTitle').value.trim(), text: $('#bText').value.trim(), button: $('#bButton').value.trim(), link: $('#bLink').value };
    await saveCat('Add banner ' + rec.title, d => { d.settings.banners = (d.settings.banners || []).concat(rec); });
    newBanner = null; $('#bf').reset(); setBannerPreview(); renderBanners(); toast(liveNote());
  });
}
async function onBannerList(e) {
  const b = e.target.closest('[data-b]'); if (!b) return;
  const i = +b.dataset.i, x = (D.settings.banners || [])[i]; if (!x) return;
  if (b.dataset.b === 'del' && b.dataset.confirm !== '1') { b.dataset.confirm = '1'; b.textContent = 'Tap again to delete'; return; }
  await busy(b, async () => {
    await saveCat((b.dataset.b === 'del' ? 'Remove' : 'Reorder') + ' banner', d => {
      const l = d.settings.banners || [], j = l.findIndex(y => y.image === x.image); if (j < 0) return;
      if (b.dataset.b === 'del') l.splice(j, 1); else if (j > 0) [l[j - 1], l[j]] = [l[j], l[j - 1]];
      d.settings.banners = l;
    });
    if (b.dataset.b === 'del') delImage(x.image);
    renderBanners(); toast(liveNote());
  });
}

async function start() {
  $('#mode').textContent = demo ? 'Demo mode, this browser only' : `Live: ${cfg.owner}/${cfg.repo}`;
  await fetchCat();
  $('#connect').hidden = true; $('#app').hidden = false; $('#logout').hidden = false; $('#logout').textContent = demo ? 'Exit demo' : 'Sign out';
  fillSettings(); resetForm(); renderList(); renderBanners();
}

async function init() {
  fillSelects();
  const m = location.hostname.match(/^([\w-]+)\.github\.io$/i);
  if (m) { $('#cOwner').value = m[1]; const seg = location.pathname.split('/').filter(Boolean)[0]; $('#cRepo').value = seg && !/\.html$/.test(seg) ? seg : location.hostname.toLowerCase(); }
  $('#cf').onsubmit = async e => {
    e.preventDefault(); demo = false;
    cfg = { owner: $('#cOwner').value.trim(), repo: $('#cRepo').value.trim(), branch: $('#cBranch').value.trim() || 'main', token: $('#cToken').value.trim() };
    const b = e.submitter; b.disabled = true;
    try { await start(); store.set(CFG_KEY, cfg); toast('Signed in. Welcome!'); } catch (err) { toast(err.message, true); } finally { b.disabled = false; }
  };
  $('#demoBtn').onclick = async () => {
    demo = true;
    if (!store.get(DEMO_KEY)) { try { const r = await fetch('data/catalogue.json?v=' + Date.now()); D = await r.json(); } catch {} store.set(DEMO_KEY, D); }
    await start(); toast('Demo mode: open "View site" to see your changes.');
  };
  $('#logout').onclick = () => {
    if (demo) store.del(DEMO_KEY); else store.del(CFG_KEY);
    location.reload();
  };
  document.querySelectorAll('[data-tab]').forEach(t => t.onclick = () => {
    document.querySelectorAll('[data-tab]').forEach(x => x.setAttribute('aria-selected', x === t));
    ['sarees', 'banners', 'settings'].forEach(k => $('#tab-' + k).hidden = t.dataset.tab !== k);
  });
  $('#bLink').innerHTML = LINKS.map(([v, l]) => `<option value="${esc(v)}">${esc(l)}</option>`).join('');
  const wire = (dz, fi, cb) => {
    dz.onclick = () => fi.click(); dz.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fi.click(); } };
    fi.onchange = () => { cb(fi.files[0]); fi.value = ''; };
    dz.ondragover = e => { e.preventDefault(); dz.classList.add('over'); }; dz.ondragleave = () => dz.classList.remove('over');
    dz.ondrop = e => { e.preventDefault(); dz.classList.remove('over'); cb(e.dataTransfer.files[0]); };
  };
  const vfile = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*', hidden: true }); document.body.append(vfile); let vAt = -1;
  vfile.onchange = async () => { const f = vfile.files[0]; vfile.value = ''; if (!f || !vars[vAt]) return; try { const p = await prepPhoto(f); vars[vAt].newPhoto = p; vars[vAt].colours = p.colours; drawVars(); } catch (e) { toast(e.message, true); } };
  $('#addV').onclick = () => { vars.push({ name: '', colours: ['#a3122a', '#1f5a2c', '#c9a23e'], image: '' }); drawVars(); $('#vlist').querySelector('.vrow:last-child input[type=text]').focus(); };
  $('#vlist').addEventListener('click', e => { const p = e.target.closest('[data-vp]'), x = e.target.closest('[data-vx]'); if (p) { vAt = +p.dataset.vp; vfile.click(); } if (x) { vars.splice(+x.dataset.vx, 1); drawVars(); } });
  $('#vlist').addEventListener('input', e => { const n = e.target.dataset.vn, c = e.target.dataset.vc; if (n !== undefined) vars[+n].name = e.target.value; if (c !== undefined) { vars[+c].colours[+e.target.dataset.k] = e.target.value; } });
  $('#vlist').addEventListener('change', e => { if (e.target.dataset.vc !== undefined) drawVars(); });
  wire($('#drop2'), $('#file2'), async f => { if (!f) return; try { newPhoto2 = await prepPhoto(f); setPreview2(); } catch (e) { toast(e.message, true); } });
  wire($('#bdrop'), $('#bfile'), async f => { if (!f) return; try { newBanner = await prepPhoto(f, true); setBannerPreview(); } catch (e) { toast(e.message, true); } });
  $('#bf').onsubmit = onBanner; $('#blist').onclick = onBannerList;
  const drop = $('#drop'), file = $('#file');
  const take = async f => { if (!f) return; try { const p = await prepPhoto(f); newPhoto = p; p.colours.forEach((c, i) => $('#c' + i).value = c); setPreview(); } catch (e) { toast(e.message, true); } };
  drop.onclick = () => file.click(); drop.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); file.click(); } };
  file.onchange = () => { take(file.files[0]); file.value = ''; };
  drop.ondragover = e => { e.preventDefault(); drop.classList.add('over'); }; drop.ondragleave = () => drop.classList.remove('over');
  drop.ondrop = e => { e.preventDefault(); drop.classList.remove('over'); take(e.dataTransfer.files[0]); };
  $('#sFabric').addEventListener('change', () => { if (!editing && /^sv-|^[a-z]{0,2}-\d+$/.test($('#sId').value)) $('#sId').value = nextId($('#sFabric').value); });
  $('#sf').onsubmit = onSave; $('#resetBtn').onclick = resetForm;
  $('#list').onclick = onListClick; $('#aq').oninput = renderList; $('#setf').onsubmit = onSettings;
  $('#backup').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(D, null, 2)], { type: 'application/json' })); a.download = 'varnika-catalogue-' + new Date().toLocaleDateString('en-CA') + '.json'; a.click(); };

  if (store.get(DEMO_KEY) && !store.get(CFG_KEY)) { demo = true; try { await start(); } catch {} return; }
  const saved = store.get(CFG_KEY);
  if (saved?.token) { cfg = saved; try { await start(); } catch (e) { toast(e.message, true); } }
}
init();
}
