// L'édition écrite chaque matin par Claude (tools/BRIEF.md), déposée sur la branche « claude/daily ». Ici : la lecture et le contrôle.
'use strict';
(root => {
  const URL_BRIEF = 'https://raw.githubusercontent.com/redalaachiri-dotcom/Primer/claude/daily/daily.json';
  // ce que contient chaque page, et la longueur maximale, pour tenir à peu près sur un écran de téléphone
  const PAGES = { news: { title: 90, text: 160, why: 140 }, pm: { title: 110, best: 80, why: 270 }, bias: { text: 110, name: 50, why: 270 } };
  const WORD = { id: 30, ipa: 40, means: 130, fr: 70, ex: 120, exFr: 140 };
  const words = (o, max, at, out) => { for (const k in max) { const s = o?.[k]; if (typeof s !== 'string' || !s.trim()) out.push(`${at}.${k} manque`); else if (s.length > max[k]) out.push(`${at}.${k} : ${s.length} signes, maximum ${max[k]}`); else if (/[<>]/.test(s)) out.push(`${at}.${k} : pas de balises`); } };
  // la liste des défauts ; vide si tout est bon
  function faults(b, { News, Daily }) {
    const out = []; if (!b || b.v !== 1) return ['v doit valoir 1'];
    if (!/^\d{4}-\d\d-\d\d$/.test(b.day)) out.push('day doit être une date AAAA-MM-JJ');
    for (const p in PAGES) for (const l of ['en', 'fr']) words(b[p]?.[l], PAGES[p], p + '.' + l, out);
    if (!News.TOPICS.some(t => t.id === b.news?.topic)) out.push('news.topic inconnu');
    if (typeof b.news?.source !== 'string' || !b.news.source) out.push('news.source manque');
    if (typeof b.news?.url !== 'string' || !News.HOSTS.test(b.news.url)) out.push('news.url refusé');
    words(b.word, WORD, 'word', out); if (!Object.hasOwn(Daily.KINDS, b.word?.kind)) out.push('word.kind inconnu');
    return out;
  }
  // l'édition de ce jour, ou rien si elle n'est pas encore écrite
  async function get(day, tools) {
    const r = await fetch(URL_BRIEF, { signal: AbortSignal.timeout(9000), credentials: 'omit', referrerPolicy: 'no-referrer' });
    if (!r.ok) return null;
    const b = await r.json(); if (b?.day !== day || faults(b, tools).length) return null;
    const { news, pm, bias, word } = b; return { news, pm, bias, word };
  }
  Object.assign(root, { Brief: { URL_BRIEF, PAGES, WORD, faults, get } });
})(typeof window === 'undefined' ? module.exports : window);
