/* Shared helpers for the storefront and the admin console */
window.SSV = (() => {
  const DEMO_KEY = 'ssv-demo-catalogue';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const inr = n => '₹' + Number(n || 0).toLocaleString('en-IN');
  const safeColour = c => /^#[0-9a-f]{3,8}$/i.test(c || '') ? c : '#e8731c';
  const safeImg = u => (/^(images\/[\w\-./]+|data:image\/(jpeg|png|webp);base64,[\w+/=]+|https:\/\/[\w\-.]+\/[\w\-./%]+(\?[\w\-.=&%]*)?)$/.test(u || '') ? u : '');

  const FABRICS = ['Kanjivaram silk', 'Banarasi silk', 'Pochampally ikat', 'Gadwal', 'Uppada silk', 'Organza', 'Chanderi', 'Cotton & linen', 'Georgette & chiffon', 'Tussar silk'];
  const OCCASIONS = ['Bridal & wedding', 'Festive', 'Party & reception', 'Everyday elegance'];

  function demoData() { try { const s = localStorage.getItem(DEMO_KEY); return s ? JSON.parse(s) : null; } catch { return null; } }

  async function load() {
    const demo = demoData();
    if (demo) return { data: demo, demo: true };
    const r = await fetch('data/catalogue.json?v=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) throw new Error('Could not load the catalogue (' + r.status + ')');
    return { data: await r.json(), demo: false };
  }

  function waNumber(s) { return String(s?.whatsapp || '').replace(/\D/g, ''); }
  function waLink(settings, text) {
    const n = waNumber(settings);
    return 'https://wa.me/' + n + '?text=' + encodeURIComponent(text);
  }

  /* An illustrated woman wearing the saree, in its own colours; used until photos are uploaded */
  const SKINS = ['#b9794f', '#d39a6f', '#a86a44', '#c88a5c'];
  let uid = 0;
  function lady(s = {}, o = {}) {
    const [body, border, pallu] = (s.colours || []).concat(['#e8731c', '#1f5a2c', '#c9a23e']).slice(0, 3).map(safeColour);
    const blouse = o.blouse || border, skin = o.skin || SKINS[(o.n || 0) % SKINS.length], hair = '#1d120c', gold = '#e9c46a';
    const f = (s.fabric || '').toLowerCase(), id = 'w' + (++uid);
    const ikat = /ikat|pochampally/.test(f), sheer = /organza|chanderi|georgette|chiffon/.test(f);
    const pat = ikat ? `<path d="M7 1 L13 7 L7 13 L1 7Z" fill="none" stroke="${gold}" stroke-width="1.3"/>` : `<circle cx="7" cy="7" r="${sheer ? 1.2 : 1.6}" fill="${gold}"/>`;
    const bg = o.bg === false ? '' : `<rect x="-200" y="-40" width="620" height="600" fill="${o.bg || '#f6ead7'}"/>`;
    return `<svg viewBox="${o.vb || '0 0 220 520'}" preserveAspectRatio="${o.fit === 'slice' ? 'xMidYMin slice' : 'xMidYMax meet'}" role="img" aria-label="${esc(o.label || s.name || 'Woman wearing a saree')}"${o.flip ? ' style="transform:scaleX(-1)"' : ''}>
<defs><linearGradient id="${id}s" x1="0" x2="1"><stop offset="0" stop-color="${body}"/><stop offset=".6" stop-color="${body}"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></linearGradient>
<pattern id="${id}b" width="14" height="14" patternUnits="userSpaceOnUse">${pat}</pattern>
<pattern id="${id}t" width="12" height="10" patternUnits="userSpaceOnUse"><path d="M0 10 L6 2 L12 10Z" fill="${gold}"/></pattern></defs>
${bg}<ellipse cx="110" cy="506" rx="70" ry="9" fill="#000" opacity=".14"/>
<path d="M84 104 C70 150 66 230 70 320 L96 320 C92 240 96 160 104 110Z" fill="${pallu}" opacity=".9"/>
<path d="M80 196 L140 196 C150 290 158 400 166 498 L56 498 C62 400 70 290 80 196Z" fill="url(#${id}s)"${sheer ? ' opacity=".92"' : ''}/>
<path d="M80 196 L140 196 C150 290 158 400 166 498 L56 498 C62 400 70 290 80 196Z" fill="url(#${id}b)" opacity=".6"/>
<g stroke="#000" stroke-opacity=".16" stroke-width="2" fill="none"><path d="M112 250 L108 498"/><path d="M120 250 L120 498"/><path d="M128 250 L132 498"/><path d="M136 250 L144 498"/></g>
<path d="M104 250 L146 250 L156 498 L100 498Z" fill="#fff" opacity=".08"/>
<path d="M57 470 L165 470 L166 498 L56 498Z" fill="${border}"/><path d="M57 475 L165 475 L166 493 L56 493Z" fill="url(#${id}t)"/>
<path d="M78 112 C66 140 62 180 66 222 C68 232 76 232 78 222 C78 190 82 150 90 126Z" fill="${skin}"/>
<path d="M80 104 C92 96 128 96 140 104 L144 150 C130 158 92 158 78 150Z" fill="${blouse}"/>
<path d="M82 150 C96 156 126 156 142 150 L140 198 L80 198Z" fill="${skin}"/>
<path d="M140 110 C152 130 156 160 150 186 C146 196 132 200 120 198 L120 188 C132 186 140 180 140 168 C140 150 134 132 132 118Z" fill="${skin}"/>
<path d="M84 100 C100 98 108 104 112 110 L150 210 C140 214 126 214 118 208 L86 140 C80 128 78 112 84 100Z" fill="${pallu}"/>
<path d="M84 100 C100 98 108 104 112 110 L150 210 C140 214 126 214 118 208 L86 140 C80 128 78 112 84 100Z" fill="url(#${id}b)" opacity=".5"/>
<path d="M112 110 L150 210" stroke="${border}" stroke-width="7"/><path d="M112 110 L150 210" stroke="${gold}" stroke-width="2" stroke-dasharray="4 3"/>
<path d="M80 196 C100 202 124 202 142 196 L142 204 C124 210 100 210 80 204Z" fill="${border}"/>
<rect x="64" y="210" width="15" height="4" rx="2" fill="${gold}"/><rect x="64" y="216" width="15" height="3" rx="1.5" fill="${gold}"/>
<path d="M102 76 L118 76 L120 100 L100 100Z" fill="${skin}"/><path d="M98 98 Q110 112 122 98" stroke="${gold}" stroke-width="3" fill="none"/>
<ellipse cx="110" cy="58" rx="18" ry="22" fill="${skin}"/>
<path d="M91 58 C88 34 102 28 112 30 C126 30 132 44 129 58 C126 46 118 40 108 42 C100 44 94 50 91 58Z" fill="${hair}"/>
<circle cx="128" cy="44" r="12" fill="${hair}"/><g fill="#f6f1e6"><circle cx="133" cy="36" r="2.4"/><circle cx="137" cy="41" r="2.4"/><circle cx="138" cy="47" r="2.4"/><circle cx="136" cy="53" r="2.4"/></g>
<circle cx="110" cy="48" r="1.8" fill="#a3122a"/><circle cx="92" cy="66" r="2.4" fill="${gold}"/>
</svg>`;
  }

  function media(s, o = {}) {
    const src = safeImg(s.image), src2 = safeImg(s.image2);
    if (!src) return lady(s, o);
    if (/^https:\/\/images\.unsplash\.com\//.test(src)) return lady(s, o) + `<img class="stock" src="${esc(src)}" alt="${esc(s.name)}" loading="lazy" referrerpolicy="no-referrer">`;
    return `<img src="${esc(src)}" alt="${esc(s.name)}" loading="lazy">` + (src2 && o.hover ? `<img class="alt" src="${esc(src2)}" alt="" loading="lazy">` : '');
  }

  /* Free stock photos (Unsplash License), loaded from Unsplash; illustrations show underneath if they fail */
  const U = (id, w = 900) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;
  const STOCK = {
    bridal: { id: '1617627143750-d86bc21e42bb', by: 'Sabesh Photography', url: 'https://unsplash.com/photos/Xqa_NWl4xEY' },
    festive: { id: '1769275061202-cf3ef67d7279', by: 'Dhruv Vishwakarma', url: 'https://unsplash.com/photos/wgEWSRQuoEE' },
    visit: { id: '1610030469983-98e550d6193c', by: 'Bulbul Ahmed', url: 'https://unsplash.com/photos/xTrp1WOq2Do' },
    'Bridal & wedding': { id: '1641699862936-be9f49b1c38d', by: 'Bella Pon Fruitsia', url: 'https://unsplash.com/photos/wcgCFUi_Zws' },
    'Festive': { id: '1679006831648-7c9ea12e5807', by: 'Sabesh Photography', url: 'https://unsplash.com/photos/njVir8eVq1M' },
    'Party & reception': { id: '1727430228383-aa1fb59db8bf', by: 'shades by 43', url: 'https://unsplash.com/photos/Rm9DL9DmGi4' },
    'Everyday elegance': { id: '1769275061721-bb6439d24ebc', by: 'Dhruv Vishwakarma', url: 'https://unsplash.com/photos/ZIScMboV_YY' }
  };
  const stock = (k, w) => STOCK[k] ? `<img class="stock" src="${U(STOCK[k].id, w)}" alt="" loading="lazy" referrerpolicy="no-referrer">` : '';
  document.addEventListener('error', e => { if (e.target.classList?.contains('stock')) e.target.remove(); }, true);

  return { STOCK, stock, DEMO_KEY, esc, inr, load, waLink, waNumber, lady, media, safeImg, FABRICS, OCCASIONS, demoData };
})();
