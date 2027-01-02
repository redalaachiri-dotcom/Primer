// Vérifie que chaque ouvrage de works.js a un article, une version française et une photo libre. Lancé par GitHub quand la liste change.
'use strict';
const { Works } = require('../works.js');
(async () => {
  const names = Works.LIST.map(w => w.id), out = [];
  for (let i = 0; i < names.length; i += 40) {
    if (i) await new Promise(r => setTimeout(r, 3000));
    const q = new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', redirects: '1', titles: names.slice(i, i + 40).join('|'), prop: 'pageimages|langlinks|description', piprop: 'name', pilicense: 'free', pilimit: '50', lllang: 'fr', lllimit: '50' });
    const r = await fetch('https://en.wikipedia.org/w/api.php?' + q, { headers: { 'user-agent': 'primer-list-check/1.0' } });
    if (!r.ok) { console.log('::error::Wikipedia ' + r.status); process.exit(1); }
    const d = (await r.json()).query, from = Object.fromEntries((d.redirects || []).map(x => [x.to, x.from]));
    for (const p of d.pages) out.push({ ask: from[p.title] || p.title, title: p.title, missing: !!p.missing, fr: p.langlinks?.[0]?.title || '', image: /\.svg$/i.test(p.pageimage || '') ? '' : p.pageimage || '', about: p.description || '' });
  }
  const bad = out.filter(o => o.missing || !o.image);
  for (const o of out) console.log([o.missing ? 'ABSENT' : o.image ? 'ok' : 'SANS PHOTO', o.fr ? 'fr' : 'sans fr', o.ask, o.title === o.ask ? '' : '→ ' + o.title, o.about, o.image].join(' | '));
  if (process.argv[2]) require('fs').writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
  if (bad.length) { console.log('::error::À corriger : ' + bad.map(o => o.ask).join(', ')); process.exit(1); }
})();
