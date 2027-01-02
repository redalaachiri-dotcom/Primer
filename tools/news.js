// Robot : lit les flux et écrit news.json. Lancé chaque heure par .github/workflows/news.yml. Usage : node tools/news.js sortie.json
'use strict';
const fs = require('fs'), { News } = require('../news.js');
(async () => {
  const now = Date.now(), failed = [], items = [];
  await Promise.all(News.FEEDS.map(async f => {
    try {
      const r = await fetch(f.url, { signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'Mozilla/5.0 (compatible; rss-reader)' } });
      if (!r.ok) throw new Error(r.status);
      const l = News.parse(await r.text()); if (!l.length) throw new Error('flux vide');
      items.push(...l.map(i => ({ ...i, topic: f.topic, source: f.source, feed: f.url })));
      console.log('ok', l.length, f.url);
    } catch (e) { failed.push(f.url); console.log('ÉCHEC', f.url, e.message); }
  }));
  // une source en panne garde ses derniers titres
  if (failed.length) { const old = await News.get().catch(() => null); items.push(...(old?.items || []).filter(i => failed.includes(i.feed))); }
  const out = News.gather(items, now);
  for (const t of News.TOPICS) console.log(t.id, out.filter(i => i.topic === t.id).length);
  if (!out.length) { console.error('Aucune nouvelle : rien n’est publié.'); process.exit(1); }
  fs.writeFileSync(process.argv[2], JSON.stringify({ v: 1, at: now, items: out }));
})();
