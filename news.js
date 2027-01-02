// News : les sources, la lecture des flux (par le robot, tools/news.js) et le contrôle de ce que l'app affiche.
'use strict';
(root => {
  const URL_NEWS = 'https://raw.githubusercontent.com/redalaachiri-dotcom/Primer/news/news.json', EVERY = 15 * 60e3, PER = 12, DAYS = 30;
  const TOPICS = [
    { id: 'politics', name: { en: 'Politics', fr: 'Politique' } },
    { id: 'economy', name: { en: 'Economy', fr: 'Économie' } },
    { id: 'business', name: { en: 'Business', fr: 'Entreprises' } },
    { id: 'regulation', name: { en: 'Regulation', fr: 'Réglementation' } },
    { id: 'tech', name: { en: 'Technology', fr: 'Technologie' } },
  ];
  const FEEDS = [
    { topic: 'politics', source: 'BBC News', url: 'https://feeds.bbci.co.uk/news/world/rss.xml' },
    { topic: 'economy', source: 'BBC News', url: 'https://feeds.bbci.co.uk/news/business/economy/rss.xml' },
    { topic: 'economy', source: 'European Central Bank', url: 'https://www.ecb.europa.eu/rss/press.html' },
    { topic: 'business', source: 'BBC News', url: 'https://feeds.bbci.co.uk/news/business/rss.xml' },
    { topic: 'regulation', source: 'GOV.UK', url: 'https://www.gov.uk/search/policy-papers-and-consultations.atom' },
    { topic: 'tech', source: 'BBC News', url: 'https://feeds.bbci.co.uk/news/technology/rss.xml' },
  ];
  // seuls ces sites peuvent être ouverts depuis l'app
  const HOSTS = /^https:\/\/((www\.)?bbc\.(com|co\.uk)\/news|www\.ecb\.europa\.eu|www\.gov\.uk)\//;
  const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
  const decode = s => s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, c) => { if (c[0] !== '#') return NAMED[c] ?? m; const n = /^#x/i.test(c) ? parseInt(c.slice(2), 16) : +c.slice(1); return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : ''; });
  const plain = s => { const raw = (s || '').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, (m, x) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;')); return decode(decode(raw).replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim(); };
  const cut = (s, n = 260) => s.length <= n ? s : s.slice(0, n).replace(/\s+\S*$/, '').replace(/[\s,;:.–-]+$/, '') + '…';
  // RSS ou Atom → [{ title, text, url, at }]
  function parse(xml) {
    return [...xml.matchAll(/<(item|entry)\b[^>]*>([\s\S]*?)<\/\1>/g)].map(([, , x]) => {
      const tag = (...names) => { for (const n of names) { const m = x.match(new RegExp(`<${n}(?:\\s[^>]*)?>([\\s\\S]*?)</${n}>`)); if (m) return m[1]; } return ''; };
      const href = [...x.matchAll(/<link\b([^>]*)\/?>/g)].map(m => m[1]).filter(a => !/rel="(?!alternate)/.test(a)).map(a => a.match(/href="([^"]+)"/)?.[1]).find(Boolean);
      const title = plain(tag('title')), text = cut(plain(tag('description', 'summary'))), at = Date.parse(plain(tag('pubDate', 'published', 'updated', 'dc:date')));
      return { title, text: text === title ? '' : text, url: plain(tag('link') || href || '').replace(/^http:/, 'https:').replace(/[?#]at_medium=.*$/, '').replace(/([^:])\/{2,}/g, '$1/'), at };
    });
  }
  const good = i => !!i && typeof i.title === 'string' && !!i.title && typeof i.text === 'string' && typeof i.source === 'string' && HOSTS.test(i.url) && Number.isFinite(i.at) && TOPICS.some(t => t.id === i.topic);
  // par thème : les plus récentes, sans doublon, sources alternées pour qu'aucune n'occupe tout
  function gather(items, now) {
    const seen = new Set(), out = [];
    for (const t of TOPICS) {
      const by = new Map();
      for (const i of items.filter(i => good(i) && i.topic === t.id && i.at <= now + 36e5 && now - i.at < DAYS * 864e5).sort((a, b) => b.at - a.at)) {
        if (seen.has(i.url) || seen.has(i.title)) continue; seen.add(i.url).add(i.title);
        const k = i.feed || i.source; by.set(k, [...by.get(k) || [], i]);
      }
      const keep = []; for (let n = 0; keep.length < PER && [...by.values()].some(l => l[n]); n++) for (const l of by.values()) if (l[n] && keep.length < PER) keep.push(l[n]);
      out.push(...keep.sort((a, b) => b.at - a.at));
    }
    return out.map(({ topic, source, title, text, url, at, feed }) => ({ topic, source, title, text, url, at, ...(feed && { feed }) }));
  }
  const read = d => d && d.v === 1 && Number.isFinite(d.at) && Array.isArray(d.items) ? { v: 1, at: d.at, items: d.items.filter(good) } : null;
  async function get() {
    const r = await fetch(URL_NEWS, { signal: AbortSignal.timeout(9000), credentials: 'omit', referrerPolicy: 'no-referrer' });
    if (!r.ok) throw new Error('News answered ' + r.status);
    const d = read(await r.json()); if (!d?.items.length) throw new Error('No news'); return d;
  }
  Object.assign(root, { News: { TOPICS, FEEDS, HOSTS, EVERY, PER, URL_NEWS, parse, gather, read, get, cut } });
})(typeof window === 'undefined' ? module.exports : window);
