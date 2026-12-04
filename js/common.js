/* Shared helpers for the storefront and the admin console */
window.SSV = (() => {
  const DEMO_KEY = 'ssv-demo-catalogue';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const inr = n => '₹' + Number(n || 0).toLocaleString('en-IN');
  const safeColour = c => /^#[0-9a-f]{3,8}$/i.test(c || '') ? c : '#e8731c';
  const safeImg = u => (/^(images\/[\w\-./]+|data:image\/(jpeg|png|webp);base64,[\w+/=]+|https:\/\/[\w\-.]+\/[\w\-./%]+)$/.test(u || '') ? u : '');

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

  /* A woven-saree drawing in the saree's own colours, used until a photo is uploaded */
  function sareeArt(s, idx = 0) {
    const [body, border, pallu] = (s.colours || []).concat(['#e8731c', '#1f5a2c', '#c9a23e']).slice(0, 3).map(safeColour);
    const f = (s.fabric || '').toLowerCase();
    const id = 'g' + String(s.id || idx).replace(/\W/g, '');
    const sheer = /organza|chanderi|georgette|chiffon/.test(f);
    const ikat = /ikat|pochampally/.test(f);
    const temple = /kanjivaram|gadwal|cotton|narayanpet/.test(f);
    const pleats = Array.from({ length: 7 }, (_, i) => {
      const x = 46 + i * 30, sp = (i - 3) * 6;
      return `<path d="M${x} 150 L${x + 30} 150 L${x + 30 + sp + 4} 372 L${x + sp} 372Z" fill="url(#${id}p${i % 2})"/>`;
    }).join('');
    const motif = ikat
      ? `<pattern id="${id}m" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M11 2 L20 11 L11 20 L2 11Z" fill="none" stroke="${pallu}" stroke-width="2.2" opacity=".7"/></pattern>`
      : `<pattern id="${id}m" width="${sheer ? 26 : 20}" height="${sheer ? 26 : 22}" patternUnits="userSpaceOnUse"><circle cx="10" cy="11" r="${sheer ? 3.2 : 2.4}" fill="#e9c46a" opacity=".85"/></pattern>`;
    const borderMotif = temple
      ? `<pattern id="${id}b" width="16" height="14" patternUnits="userSpaceOnUse"><path d="M0 14 L8 3 L16 14Z" fill="#e9c46a"/></pattern>`
      : `<pattern id="${id}b" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="3" fill="none" stroke="#e9c46a" stroke-width="1.6"/></pattern>`;
    return `<svg viewBox="0 0 300 400" role="img" aria-label="${esc(s.name)} illustration" preserveAspectRatio="xMidYMid slice">
<defs>
<linearGradient id="${id}bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdf6ea"/><stop offset="1" stop-color="#f3e3c7"/></linearGradient>
<linearGradient id="${id}p0" x1="0" x2="1"><stop offset="0" stop-color="${body}"/><stop offset=".55" stop-color="${body}" stop-opacity=".82"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></linearGradient>
<linearGradient id="${id}p1" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset=".4" stop-color="${body}"/><stop offset="1" stop-color="${body}"/></linearGradient>
<linearGradient id="${id}pl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${pallu}"/><stop offset="1" stop-color="${pallu}" stop-opacity=".8"/></linearGradient>
${motif}${borderMotif}
</defs>
<rect width="300" height="400" fill="url(#${id}bg)"/>
<ellipse cx="150" cy="380" rx="128" ry="12" fill="#5b3a12" opacity=".14"/>
<g ${sheer ? 'opacity=".9"' : ''}>${pleats}</g>
<rect x="40" y="150" width="226" height="222" fill="url(#${id}m)" opacity=".9"/>
<path d="M28 334 L272 334 L278 372 L22 372Z" fill="${border}"/>
<path d="M28 334 L272 334 L278 372 L22 372Z" fill="url(#${id}b)" opacity=".95"/>
<path d="M24 340 L276 340" stroke="#e9c46a" stroke-width="2"/><path d="M22 366 L278 366" stroke="#e9c46a" stroke-width="2"/>
<path d="M30 28 L118 28 L282 206 L282 286 Z" fill="url(#${id}pl)"/>
<path d="M30 28 L118 28 L282 206 L282 286 Z" fill="url(#${id}m)" opacity=".7"/>
<path d="M30 28 L282 286" stroke="${border}" stroke-width="9"/><path d="M30 28 L282 286" stroke="#e9c46a" stroke-width="2" stroke-dasharray="6 5"/>
<path d="M118 28 L282 206" stroke="#e9c46a" stroke-width="3"/>
<path d="M30 28 L118 28" stroke="#5b3a12" stroke-opacity=".25" stroke-width="2"/>
</svg>`;
  }

  function media(s, idx) {
    const src = safeImg(s.image);
    return src ? `<img src="${esc(src)}" alt="${esc(s.name)}" loading="lazy">` : sareeArt(s, idx);
  }

  return { DEMO_KEY, esc, inr, load, waLink, waNumber, sareeArt, media, safeImg, FABRICS, OCCASIONS, demoData };
})();
