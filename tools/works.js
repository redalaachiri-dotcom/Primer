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
async function photo(title, id) {
  const q = o => Know.call('en', new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', ...o }));
  const p = (await q({ redirects: '1', titles: title, prop: 'pageimages', piprop: 'name', pilicense: 'free' })).query?.pages?.[0];
  if (!p?.pageimage || /\.svg$/i.test(p.pageimage)) throw new Error('pas de photo'); // un .svg est un logo ou une carte
  const i = (await q({ titles: 'File:' + p.pageimage, prop: 'imageinfo', iiprop: 'url|extmetadata|mime', iiurlwidth: '960', iiextmetadatafilter: 'Artist|LicenseShortName' })).query?.pages?.[0]?.imageinfo?.[0];
  if (!i) throw new Error('fichier introuvable : ' + p.pageimage);
  const r = await fetch(i.thumburl || i.url); if (!r.ok) throw new Error('photo ' + r.status);
  const type = r.headers.get('content-type') || '', ext = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[type.split(';')[0]]; if (!ext) throw new Error('type ' + type);
  const b = Buffer.from(await r.arrayBuffer()), name = id + '.' + ext; fs.writeFileSync(path.join(dir, name), b);
  return { src: Works.BASE + name, w: i.thumbwidth || i.width, h: i.thumbheight || i.height, page: i.descriptionurl, by: bare(i.extmetadata?.Artist?.value).slice(0, 60), license: bare(i.extmetadata?.LicenseShortName?.value).slice(0, 30) };
}
(async () => {
  fs.mkdirSync(dir, { recursive: true }); const items = {}, bad = [];
  for (const [n, { id }] of Works.LIST.entries()) {
    try {
      const x = await Know.get({ topic: 'Structures', title: id }); if (!x) throw new Error('article absent ou trop court');
      const { area, ...rest } = x, y = { ...rest, skill: 'hard', photo: await photo(id, String(n).padStart(3, '0')) };
      if (!Works.good(y.photo)) throw new Error('photo refusée ' + JSON.stringify(y.photo));
      items[id] = y; console.log('ok', x.fr ? 'fr' : '--', id);
    } catch (e) { bad.push(id); console.log('ÉCHEC', id, ':', e.message); }
  }
  fs.writeFileSync(path.join(dir, 'works.json'), JSON.stringify({ v: 1, items }));
  console.log(Object.keys(items).length, 'prêts,', bad.length, 'en échec');
  if (Object.keys(items).length < Works.LIST.length * .8) process.exit(1); // on garde l'ancienne version plutôt qu'une liste trouée
})();
