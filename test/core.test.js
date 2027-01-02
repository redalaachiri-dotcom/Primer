const test = require('node:test'), eq = require('node:assert/strict');
const { Core } = require('../core.js'), { SEEDS } = require('../content.js');
global.Core = Core;
const { Brief } = require('../brief.js');
const { Sync } = require('../sync.js'), { Calc } = require('../calc.js'), { Know } = require('../know.js'), { Project } = require('../project.js'), { People } = require('../people.js'), { News } = require('../news.js'), { Daily } = require('../daily.js'), { Books } = require('../books.js'), { Works } = require('../works.js');

test('fusion : la plus récente gagne, dans les deux sens, suppression comprise', () => {
  const a = Core.put(Core.put(Core.empty(), 'item/x', { title: 'A' }, 10), 'fav/y', true, 10);
  const b = Core.put(Core.put(Core.empty(), 'item/x', null, 20), 'item/z', { title: 'Z' }, 5);
  eq.equal(Core.text(Core.merge(a, b)), Core.text(Core.merge(b, a)));
  eq.equal(Core.merge(a, b).rec['item/x'].v, null);
  eq.equal(Object.keys(Core.merge(a, b).rec).length, 3);
});
test('modifier après une horloge en avance gagne quand même', () => {
  const a = Core.put(Core.empty(), 'item/x', 1, 1000);
  eq.equal(Core.merge(a, Core.put(a, 'item/x', 2, 10)).rec['item/x'].v, 2);
});
test('fiches de départ modifiées et supprimées', () => {
  let d = Core.put(Core.empty(), 'item/s-cpi', { en: { title: 'Moi' } }); d = Core.put(d, 'item/s-spi', null);
  const l = Core.items(SEEDS, d);
  eq.equal(l.find(x => x.id === 's-cpi').en.title, 'Moi'); eq.ok(!l.some(x => x.id === 's-spi'));
});
test('deux langues : repli sur l’autre, même structure partout', () => {
  eq.equal(Core.inLang(SEEDS['s-cv'], 'en').title, 'Cost variance'); eq.equal(Core.inLang(SEEDS['s-cv'], 'fr').title, 'Écart de coût');
  eq.equal(Core.inLang({ id: 'a', type: 'memo', theme: 'T', fr: { title: 'Seul' } }, 'en').title, 'Seul');
  for (const x of Object.values(SEEDS)) for (const k of ['body', 'formula', 'example']) eq.equal(!!x.en[k], !!x.fr[k], x.id + ' ' + k);
});
test('recherche sans accents, sigle en premier', () => {
  const l = Object.values(SEEDS);
  eq.equal(Core.search(l, 'cpi')[0].id, 's-cpi'); eq.ok(Core.search(l, 'ecart cout').some(x => x.id === 's-cv'));
  eq.equal(Core.search(l, 'zzzz').length, 0);
});
test('formules : fractions et texte échappé', () => {
  const t = s => Core.formula(s).replace(/<[^>]+>/g, '');
  eq.match(Core.formula('CPI = EV / AC'), /class="fr"/); eq.equal(t('E = (O + 4M + P) / 6'), 'E=O+4M+P6');
  eq.equal(t('EAC = AC + (BAC − EV)'), 'EAC=AC+(BAC−EV)'); eq.ok(!Core.formula('<img src=x>').includes('<img'));
  for (const s of ['(', ')', '/', 'a /', '((a) / b', '']) Core.formula(s);
});
test('calculs', () => {
  const r = Core.evm({ bac: 100000, pv: 50000, ev: 40000, ac: 50000 });
  eq.deepEqual([r.cv, r.sv, r.cpi, r.spi, r.eac, r.etc, r.vac, r.tcpi], [-10000, -10000, .8, .8, 125000, 75000, -25000, 1.2]);
  eq.equal(Core.evm({ bac: 1, pv: 0, ev: 0, ac: 0 }).cpi, null);
  eq.equal(Core.pert({ o: 4, m: 6, p: 14 }).e, 7); eq.equal(Core.number('1 234,5'), 1234.5); eq.equal(Core.number(''), null);
  eq.equal(Core.number('100,000'), 100000); eq.equal(Core.number('1,234.5'), 1234.5); eq.equal(Core.number('0,125'), .125); eq.equal(Core.number('12,5'), 12.5);
});

// faux GitHub, avec conflit d'écriture
function hub() {
  const h = { text: null, n: 0, before: null, puts: 0 };
  h.fetch = async (u, o = {}) => {
    const R = (b, s = 200) => new Response(b, { status: s });
    if (o.method === 'PUT') {
      h.before?.(); h.before = null;
      const b = JSON.parse(o.body); if ((b.sha || null) !== (h.text === null ? null : String(h.n))) return R('{}', 409);
      h.text = Buffer.from(b.content, 'base64').toString(); h.n++; h.puts++; return R('{}');
    }
    if (u.includes('/git/blobs/')) return R(h.text);
    if (u.includes('/contents/')) return h.text === null ? R('{}', 404) : R(JSON.stringify({ sha: String(h.n) }));
    return R('{"private":true}');
  };
  return h;
}
const store = d => ({ get: () => d, set: x => { d = x; } });
test('deux appareils convergent, même en écrivant en même temps', async () => {
  const h = hub(), go = s => Sync.run(new Sync.Remote({ repo: 'a/b', token: 't' }, h.fetch), s, async () => {});
  const tel = store(Core.put(Core.empty(), 'item/a', { title: 'Téléphone é €' })), ordi = store(Core.put(Core.empty(), 'item/b', { title: 'Ordi' }));
  await go(tel);
  h.before = () => { h.text = Core.text(Core.merge(JSON.parse(h.text), Core.put(Core.empty(), 'item/c', { title: 'Tiers' }))); h.n++; };
  await go(ordi); await go(tel);
  eq.equal(Core.text(tel.get()), Core.text(ordi.get())); eq.equal(Object.keys(tel.get().rec).length, 3);
  const p = h.puts; await go(tel); eq.equal(h.puts, p);
});
const PACK = { v: 1, items: [{ id: 'b-X', code: 'X01', type: 'biais', skill: 'soft', theme: 'Biases · Team', fr: { title: 'Essai', tips: [['Mot', 'parade unique']] } }], guides: [{ id: 'g', list: [{ cards: ['b-X'] }] }] };
test('paquets privés : lus une fois, refusés si illisibles, absents sans erreur', async () => {
  let n = 0, files = [{ type: 'file', name: 'a.json', sha: '1' }], body = JSON.stringify(PACK);
  const r = new Sync.Remote({ repo: 'a/b', token: 't' }, async u => u.includes('/blobs/') ? (n++, new Response(body)) : files ? new Response(JSON.stringify(files)) : new Response('{}', { status: 404 }));
  const p = await r.packs({}); eq.equal(p['a.json'].pack.items.length, 1); await r.packs(p); eq.equal(n, 1);
  body = '{"v":1}'; await eq.rejects(r.packs({}), /unreadable/); files = null; eq.deepEqual(await r.packs(p), {});
  const l = Core.items({ 'b-X': PACK.items[0] }, Core.empty()); eq.equal(Core.search(l, 'parade').length, 1); eq.equal(Core.search(l, 'x01').length, 1);
});
test('soft et hard, thèmes', () => {
  eq.equal(SEEDS['s-cpi'].skill, 'soft'); eq.equal(SEEDS['s-trois'].skill, 'hard'); eq.equal(Core.skillOf({ theme: 'Excel' }), 'hard'); eq.equal(Core.skillOf({ theme: 'PMP cost' }), 'soft');
  eq.deepEqual(Core.topic('PMP cost'), { group: 'PMP', name: 'Cost' }); eq.deepEqual(Core.topic('Biases · Team'), { group: 'Biases and laws', name: 'Team' }); eq.deepEqual(Core.topic('Excel'), { group: '', name: 'Excel' });
});
test('un fichier illisible n’est jamais remplacé', async () => {
  const h = hub(); h.text = 'cassé';
  await eq.rejects(Sync.run(new Sync.Remote({ repo: 'a/b', token: 't' }, h.fetch), store(Core.empty())), /unreadable/);
  eq.equal(h.text, 'cassé');
});

test('calculs des deux apps', () => {
  const run = (id, v) => Object.fromEntries(Calc.CALCS.find(c => c.id === id).run(v).out.map(o => [o[0], o[1]])), cv = (t, v, u) => Object.fromEntries(Calc.convert(t, v, u));
  for (const c of Calc.CALCS) { eq.ok(c.run(Object.fromEntries(c.fields.map(f => [f[0], f[4] ? f[3] : Core.number(f[3])]))), c.id); for (const s of c.cards || []) eq.equal(Core.areaOf(SEEDS['s-' + s]), c.app, s); }
  eq.equal(run('change', { a: 80, b: 100 }).Change, '+25%'); eq.equal(run('margin', { c: 50, p: 80 }).Margin, '37.5%'); eq.equal(run('discount', { p: 80, d: 20 })['Original price'], '100'); eq.equal(run('three', { a: 3, b: 12, c: 5 }).X, '20'); eq.equal(run('emv', { p: 20, i: -10000 }).EMV, '-2,000');
  eq.equal(Calc.CALCS.find(c => c.id === 'change').run({ a: 0, b: 1 }), null);
  eq.equal(cv(Calc.STRESS, 1, 'MPa').bar, 10); eq.ok(Math.abs(cv(Calc.FORCE, 1, 'tf').kN - 9.80665) < 1e-9); eq.ok(Math.abs(cv(Calc.STRESS, 1, 'MPa').psi - 145.0377) < 1e-3);
  const s = Calc.slope(100, '%'); eq.ok(Math.abs(s['°'] - 45) < 1e-9); eq.equal(Calc.slope(2.5, '%')['1 : n'], 40); eq.equal(Calc.big(3e10), '3.000\u00a0×\u00a010¹⁰');
});

test('volets : project management, bias, hard', () => {
  const a = x => Core.areaOf({ theme: 'X', ...x });
  eq.equal(a({ theme: 'PMP cost' }), 'pm'); eq.equal(a({ theme: 'Biases · Team' }), 'bias'); eq.equal(a({ skill: 'soft', type: 'biais' }), 'bias');
  eq.equal(a({ skill: 'soft', type: 'biais', area: 'pm' }), 'pm'); eq.equal(a({ skill: 'hard', area: 'pm' }), 'hard'); eq.equal(a({ skill: 'soft' }), 'pm');
});

test('general knowledge : tirage sans répétition et texte coupé proprement', () => {
  const titles = Know.ALL.map(x => x.title); eq.equal(new Set(titles).size, titles.length);
  const last = Know.pick(titles.slice(1)); eq.equal(last.title, titles[0]); eq.equal(last.fresh, false); eq.equal(Know.pick(titles).fresh, true);
  eq.equal(Know.cut('A bridge ( ; ) is a structure.'), 'A bridge ( is a structure.'.replace(' (', ''));
  const long = 'The bridge was built by J. R. Smith in the city. '.repeat(30), c = Know.cut(long); eq.ok(c.length <= 620 && c.endsWith('in the city.'));
  eq.equal(Core.areaOf({ skill: 'soft', area: 'know', theme: 'Space' }), 'know');
});

test('articles de qualité : traduits, jamais déjà vus, un sur quatre', async () => {
  const real = globalThis.fetch; let pages = [{ title: 'Vu', langlinks: [{ title: 'Vu' }] }, { title: 'Sans FR' }, { title: 'Bon', langlinks: [{ title: 'Bon' }] }];
  globalThis.fetch = async () => ({ ok: true, json: async () => ({ query: { pages } }) });
  try { eq.deepEqual(await Know.featured(['Vu']), { topic: 'Featured articles', title: 'Bon' }); pages = undefined; eq.equal(await Know.featured([]), null); } finally { globalThis.fetch = real; }
  eq.equal(Know.wantFeatured(() => .24), true); eq.equal(Know.wantFeatured(() => .25), false);
});

test('gravure : stable pour un sujet, différente d’un sujet à l’autre, sans contenu du titre', () => {
  const r = Know.rosette; eq.equal(r('Space', 'Mars'), r('Space', 'Mars')); eq.notEqual(r('Space', 'Mars'), r('Space', 'Venus')); eq.ok(!/NaN|<script/.test(r('Featured articles', '<script>')));
});

test('carte du projet : contenu complet et dessin au prorata', () => {
  const ids = Project.PHASES.flatMap(p => p.steps.map(s => s.id)); eq.equal(new Set(ids).size, ids.length);
  for (const p of Project.PHASES) {
    for (const c of p.cards) eq.equal(Core.areaOf(SEEDS['s-' + c]), 'pm', c);
    for (const c of p.calcs) eq.ok(Calc.CALCS.some(x => x.id === c), c);
    for (const x of [p.name, p.part, p.why, ...p.steps]) eq.ok(x.en && x.fr); for (const d of p.docs) eq.ok(d.en[1] && d.fr[1]);
    eq.ok(Project.ART[p.id].length >= p.steps.length); // chaque étape cochée se voit
  }
  eq.deepEqual([Project.shown(10, 0), Project.shown(10, .01), Project.shown(10, .5), Project.shown(10, 1)], [0, 1, 5, 10]);
  eq.ok(!/NaN|undefined/.test(Project.bridge({ init: 1, plan: .5 }, id => '#' + id)));
});

test('scénarios : un paquet sans fiches est accepté, un scénario abîmé est refusé', () => {
  const s = { id: 'A1', card: 'b-A1', wrong: ['b-B1', 'b-C1'], en: { text: 'x' } };
  eq.ok(Core.isPack({ v: 1, items: [], scenarios: [s] })); eq.ok(!Core.isPack({ v: 1, items: [], scenarios: [{ ...s, card: '"><b' }] })); eq.ok(!Core.isPack({ v: 1, items: [], scenarios: [{ ...s, en: {} }] }));
});

test('people : tout est traduit et relié', () => {
  const walk = (x, p) => { if (typeof x === 'string') eq.ok(x.trim(), p); else { eq.ok(x, p); for (const k in x) walk(x[k], p + '.' + k); } }; walk(People, '');
  const guides = People.TALKS.map(t => t.id), phases = Project.PHASES.map(p => p.id); eq.equal(People.SCENES.length + People.ACTS.length, 28);
  for (const s of [...People.SCENES, ...People.ACTS]) { eq.ok(s.best.en && s.best.fr && s.why.en && s.why.fr, s.id); eq.equal(s.extra.length, 0, s.id); }
  for (const s of People.SCENES) eq.ok(guides.includes(s.guide), s.id); for (const s of People.ACTS) eq.ok(phases.includes(s.guide), s.id);
});

test('news : lit RSS et Atom, nettoie, refuse les liens inconnus', () => {
  const now = Date.parse('2027-01-02T12:00:00Z'), item = (t, u, d = 'Sat, 02 Jan 2027 08:00:00 GMT', x = '') => `<item><title>${t}</title><description>${x}</description><link>${u}</link><pubDate>${d}</pubDate></item>`;
  const [a] = News.parse(item('<![CDATA[Rates & <b>prices</b>]]>', 'https://www.bbc.com/news/articles/a1?at_medium=RSS&amp;at_campaign=rss', undefined, '&lt;p&gt;Bread &amp;amp; butter&lt;/p&gt;'));
  eq.equal(a.title, 'Rates & prices'); eq.equal(a.text, 'Bread & butter'); eq.equal(a.url, 'https://www.bbc.com/news/articles/a1');
  const [b] = News.parse('<entry><title>New rule</title><link rel="self" href="https://x.y/"/><link rel="alternate" type="text/html" href="https://www.gov.uk/r1"/><summary type="html">Text</summary><updated>2027-01-01T10:00:00+00:00</updated></entry>');
  eq.equal(b.url, 'https://www.gov.uk/r1'); eq.ok(b.at);
  const mk = (i, o) => ({ topic: 'business', source: 'BBC News', title: 'T' + i, text: '', url: 'https://www.bbc.com/news/' + i, at: now - i * 1000, feed: 'f', ...o });
  const out = News.gather([...Array.from({ length: 30 }, (_, i) => mk(i)), mk(99, { feed: 'g' }), mk(1), mk(50, { url: 'javascript:alert(1)' }), mk(51, { url: 'https://evil.test/' }), mk(52, { at: now - 40 * 864e5, feed: 'h' }), mk(53, { at: NaN })], now);
  eq.equal(out.length, News.PER); eq.ok(out.some(i => i.title === 'T99')); eq.equal(new Set(out.map(i => i.url)).size, out.length); eq.ok(out.every(i => i.url.startsWith('https://www.bbc.com/')));
  eq.equal(News.parse(item('E', 'https://www.ecb.europa.eu//press/a.html'))[0].url, 'https://www.ecb.europa.eu/press/a.html'); eq.equal(News.gather([mk(1, { url: 'https://www.bbc.co.uk/iplayer/x' })], now).length, 0); eq.equal(News.read({ v: 2 }), null); eq.equal(News.read({ v: 1, at: 1, items: [mk(1), { title: 'x' }, null] }).items.length, 1);
  for (const f of News.FEEDS) eq.ok(News.TOPICS.some(t => t.id === f.topic));
});

test('édition : mots complets, même choix toute la journée, aucune répétition avant la fin de la liste', () => {
  eq.equal(Daily.WORDS.length, 60); eq.equal(new Set(Daily.WORDS.map(w => w.id)).size, 60);
  for (const w of Daily.WORDS) { for (const k of ['id', 'ipa', 'kind', 'means', 'fr', 'ex', 'exFr']) eq.ok(w[k], w.id + ' ' + k); eq.ok(Daily.KINDS[w.kind], w.kind); }
  const days = Array.from({ length: 60 }, (_, i) => new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10)), pick = d => Daily.at(Daily.WORDS, d, Core.shuffled, 'word').id;
  eq.equal(new Set(days.map(pick)).size, 60); eq.equal(pick(days[3]), pick(days[3])); eq.equal(Daily.at([], days[0], Core.shuffled, 'x'), null);
  for (const d of days.slice(0, 12)) for (const k of ['word', 'news', 'pm', 'bias', 'people', 'book', 'work']) { const g = Daily.art(k, d); eq.ok(!/NaN|undefined|style=/.test(g.svg), k); if (k === 'bias') eq.ok(g.note.en && g.note.fr); }
});

test('livres : complets dans les deux langues, sans doublon', () => {
  eq.ok(Books.length >= 45); eq.equal(new Set(Books.map(b => b.id)).size, Books.length);
  for (const b of Books) { eq.ok(b.by && /^(\d{4}|2nd century)$/.test(b.year), b.id); for (const l of ['en', 'fr']) for (const k of ['title', 'idea', 'keep']) eq.ok(b[l][k], b.id + ' ' + l + ' ' + k); }
});

test('ouvrage du jour : passe au suivant si l’article ou la photo manque, refuse une image d’ailleurs', async () => {
  eq.ok(Works.LIST.length >= 90); eq.equal(new Set(Works.LIST.map(w => w.id)).size, Works.LIST.length);
  const item = (id, src = Works.BASE + id + '.jpg') => ({ id, skill: 'hard', theme: 'Structures', en: { title: id, body: 'x' }, photo: { src, w: 9, h: 6, page: 'https://commons.wikimedia.org/wiki/File:A.jpg' } });
  const real = globalThis.fetch, items = { B: { ...item('B'), photo: null }, C: item('C', 'https://evil.test/c.jpg'), D: item('D') }, seq = l => k => ({ id: l[k] }); let ok = true;
  globalThis.fetch = async () => ({ ok, status: 500, json: async () => ({ items }) });
  try { const d = await Works.get(seq(['A', 'B', 'C', 'D'])); eq.equal(d.id, 'D'); eq.equal(Core.areaOf(d), 'hard'); eq.equal(await Works.get(seq(['A', 'B'])), null); ok = false; await eq.rejects(Works.get(seq(['D']))); } finally { globalThis.fetch = real; }
});

test('édition écrite par Claude : complète, à la bonne date, sinon ignorée', async () => {
  const two = m => ({ en: Object.fromEntries(Object.keys(m).map(k => [k, 'x'])), fr: Object.fromEntries(Object.keys(m).map(k => [k, 'x'])) }), tools = { News, Daily };
  const mk = o => ({ v: 1, day: '2027-01-02', news: { topic: 'economy', source: 'BBC News', url: 'https://www.bbc.co.uk/news/articles/a', ...two(Brief.PAGES.news) }, pm: two(Brief.PAGES.pm), bias: two(Brief.PAGES.bias), word: { ...Object.fromEntries(Object.keys(Brief.WORD).map(k => [k, 'x'])), kind: 'noun' }, ...o });
  eq.deepEqual(Brief.faults(mk(), tools), []);
  const no = (o, re) => eq.match(Brief.faults(mk(o), tools).join(), re);
  no({ v: 2 }, /v doit/); no({ day: 'x' }, /day/); no({ pm: null }, /pm\.en\.title/); no({ news: { ...mk().news, url: 'https://evil.test/' } }, /url/); no({ news: { ...mk().news, topic: 'x' } }, /topic/); no({ word: { ...mk().word, kind: 'toString' } }, /kind/);
  no({ bias: { ...mk().bias, en: { ...mk().bias.en, why: 'x'.repeat(900) } } }, /maximum/); no({ bias: { ...mk().bias, en: { ...mk().bias.en, why: '<b>' } } }, /balises/); eq.ok(Brief.faults(null, tools).length);
  const real = globalThis.fetch; let b = mk(), ok = true; globalThis.fetch = async () => ({ ok, json: async () => b });
  try { eq.equal((await Brief.get('2027-01-02', tools)).word.kind, 'noun'); eq.equal(await Brief.get('2027-01-03', tools), null); b = mk({ pm: {} }); eq.equal(await Brief.get('2027-01-02', tools), null); ok = false; eq.equal(await Brief.get('2027-01-02', tools), null); } finally { globalThis.fetch = real; }
});
