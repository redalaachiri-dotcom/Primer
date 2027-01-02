// Prépare les ouvrages de works.js : texte (en, fr), photo et crédits. Usage : node tools/works.js dossier. Lancé par GitHub quand la liste change.
'use strict';
const fs = require('fs'), path = require('path'), { Works } = require('../works.js'), { Know } = require('../know.js');
const real = globalThis.fetch, sleep = ms => new Promise(r => setTimeout(r, ms)), dir = process.argv[2];
// doucement, et en attendant quand Wikipédia le demande
globalThis.fetch = async (u, o = {}) => {
  for (let i = 0; ; i++) {
    await sleep(250);
    const r = await real(u, { ...o, signal: AbortSignal.timeout(30000), headers: { 'user-agent': 'primer-works/1.0 (static list builder)' } });
    if (r.status !== 429 || i > 4) return r;
    const s = Math.min(60, +r.headers.get('retry-after') || 10); console.log('attente', s, 's'); await sleep(s * 1000);
  }
};
const bare = s => String(s || '').replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&#0?39;|&apos;/g, '’').replace(/&quot;/g, '"').replace(/&\w+;/g, ' ').replace(/\s+/g, ' ').trim();
// plusieurs titres par demande ; rend { titre demandé : page }, renvois suivis
async function pages(lang, titles, size, o) {
  const out = {};
  for (let i = 0; i < titles.length; i += size) {
    const part = titles.slice(i, i + size); let more = {};
    do {
      const d = await Know.call(lang, new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', redirects: '1', titles: part.join('|'), ...o, ...more }));
      const to = Object.fromEntries([...(d.query.normalized || []), ...(d.query.redirects || [])].map(x => [x.from, x.to])), end = t => { for (let k = 0; k < 4 && to[t]; k++) t = to[t]; return t; }, by = Object.fromEntries(d.query.pages.map(x => [x.title, x]));
      for (const t of part) out[t] = { ...out[t], ...by[end(t)] };
      more = d.continue;
    } while (more);
  }
  return out;
}
const words = (lang, p) => { const body = Know.cut(p?.extract); return !p || p.missing || body.length < 60 ? null : { title: p.title.replace(/ \([^)]*\)$/, ''), sub: '', body, url: `https://${lang}.wikipedia.org/wiki/${encodeURIComponent(p.title.replace(/ /g, '_'))}` }; };
async function photo(f, n) {
  if (!f) throw new Error('pas de photo');
  const r = await fetch(f.thumburl || f.url); if (!r.ok) throw new Error('photo ' + r.status);
  const type = (r.headers.get('content-type') || '').split(';')[0], ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[type]; if (!ext) throw new Error('type ' + type);
  const file = String(n).padStart(3, '0') + '.' + ext; fs.writeFileSync(path.join(dir, file), Buffer.from(await r.arrayBuffer()));
  return { src: Works.BASE + file, w: f.thumbwidth || f.width, h: f.thumbheight || f.height, page: f.descriptionurl, by: bare(f.extmetadata?.Artist?.value).slice(0, 60), license: bare(f.extmetadata?.LicenseShortName?.value).slice(0, 30) };
}
(async () => {
  fs.mkdirSync(dir, { recursive: true }); const items = {}, bad = [], names = Works.LIST.map(w => w.id), text = { prop: 'extracts', exintro: '1', explaintext: '1', exlimit: '20' };
  const en = await pages('en', names, 20, { ...text, prop: 'extracts|langlinks|pageimages', lllang: 'fr', lllimit: '50', piprop: 'name', pilicense: 'free', pilimit: '50' });
  const other = n => en[n].langlinks?.[0]?.title, pic = n => en[n].pageimage && !/\.svg$/i.test(en[n].pageimage) ? 'File:' + en[n].pageimage.replace(/_/g, ' ') : ''; // un .svg est un logo ou une carte
  const fr = await pages('fr', names.map(other).filter(Boolean), 20, text);
  const files = await pages('en', names.map(pic).filter(Boolean), 40, { prop: 'imageinfo', iiprop: 'url|extmetadata', iiurlwidth: '960', iiextmetadatafilter: 'Artist|LicenseShortName' });
  console.log('textes lus');
  for (const [n, id] of names.entries()) {
    try {
      const e = words('en', en[id]), f = words('fr', fr[other(id)]); if (!e) throw new Error('article absent ou trop court');
      const y = { id: 'w-' + Array.from(new TextEncoder().encode(id), b => b.toString(36).padStart(2, '0')).join(''), type: 'memo', skill: 'hard', theme: 'Structures', en: e, ...(f && { fr: f }), photo: await photo(files[pic(id)]?.imageinfo?.[0], n) };
      if (!Works.good(y.photo)) throw new Error('photo refusée ' + JSON.stringify(y.photo));
      items[id] = y; console.log('ok', f ? 'fr' : '--', id);
    } catch (e) { bad.push(id); console.log('ÉCHEC', id, ':', e.message); }
  }
  fs.writeFileSync(path.join(dir, 'works.json'), JSON.stringify({ v: 1, items }));
  console.log(Object.keys(items).length, 'prêts,', bad.length, 'en échec');
  if (Object.keys(items).length < names.length * .8) process.exit(1); // on garde l'ancienne version plutôt qu'une liste trouée
})();
