// Règles sans interface : fusion des données, révision, écriture des formules.
// Données : { v: 1, rec: { clé: { t: horodatage, v: valeur | null } } }. Clés : item/<id>, rev/<id>, fav/<id>. Pour chaque clé, la plus récente gagne.
'use strict';
(root => {
  const empty = () => ({ v: 1, rec: {} });
  const isData = d => !!d && d.v === 1 && !!d.rec && typeof d.rec === 'object' && !Array.isArray(d.rec) &&
    Object.values(d.rec).every(r => r && Number.isFinite(r.t) && 'v' in r);
  const newer = (a, b) => a.t !== b.t ? a.t > b.t : JSON.stringify(a.v) > JSON.stringify(b.v);
  function merge(a, b) {
    const rec = { ...a.rec };
    for (const [k, r] of Object.entries(b.rec)) if (!rec[k] || newer(r, rec[k])) rec[k] = r;
    return { v: 1, rec };
  }
  // même contenu, même texte, quel que soit l'appareil
  const text = d => JSON.stringify({ v: 1, rec: Object.fromEntries(Object.keys(d.rec).sort().map(k => [k, { t: d.rec[k].t, v: d.rec[k].v }])) }, null, 1) + '\n';
  const put = (d, k, v, now = Date.now()) => ({ v: 1, rec: { ...d.rec, [k]: { t: Math.max(now, (d.rec[k]?.t || 0) + 1), v } } });

  function items(seeds, d) {
    const all = { ...seeds };
    for (const [k, r] of Object.entries(d.rec)) if (k.startsWith('item/')) {
      const id = k.slice(5);
      if (r.v) all[id] = r.v.en || r.v.fr ? { ...r.v, id } : { id, type: r.v.type, theme: r.v.theme, fr: r.v }; else delete all[id];
    }
    return Object.values(all);
  }
  // une fiche dans la langue choisie ; pas encore traduite, elle s'affiche dans l'autre
  // soft ou hard : écrit sur la fiche, sinon déduit du thème
  const skillOf = x => x.skill || (/^(PMP|Biases)\b/.test(x.theme) ? 'soft' : 'hard');
  // « PMP cost » : groupe PMP, sujet Cost ; « Biases · Team » : groupe Biases and laws, sujet Team
  // volet : project management, biais, ou hard skills
  const areaOf = x => skillOf(x) === 'hard' ? 'hard' : ['pm', 'bias', 'know'].includes(x.area) ? x.area : x.type === 'biais' || /^Biases\b/.test(x.theme) ? 'bias' : 'pm';
  const topic = t => { const m = /^(PMP|Biases)\b[ ·]*(.+)$/.exec(t), n = m ? m[2] : t; return { group: m ? (m[1] === 'PMP' ? 'PMP' : 'Biases and laws') : '', name: n[0].toUpperCase() + n.slice(1) }; };
  // un paquet de fiches du dépôt privé : lu, jamais modifié par l'app
  const isPack = p => !!p && p.v === 1 && Array.isArray(p.items) && p.items.every(x => x && /^[\w-]+$/.test(x.id) && typeof x.theme === 'string' && (x.en?.title || x.fr?.title)) &&
    (!p.guides || (Array.isArray(p.guides) && p.guides.every(g => g && /^[\w-]+$/.test(g.id) && Array.isArray(g.list) && g.list.every(i => Array.isArray(i.cards))))) &&
    (!p.scenarios || (Array.isArray(p.scenarios) && p.scenarios.every(s => s && /^[\w-]+$/.test(s.id) && /^[\w-]+$/.test(s.card) && Array.isArray(s.wrong) && s.wrong.every(w => /^[\w-]+$/.test(w)) && s.en?.text)));
  const inLang = (x, l) => ({ title: '', sub: '', formula: '', body: '', example: '', ...(x[l] || x[l === 'en' ? 'fr' : 'en']), id: x.id, type: x.type, theme: x.theme });

  // ---- jours et révision
  const dayOf = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const plus = (day, n) => { const d = new Date(day + 'T12:00:00'); d.setDate(d.getDate() + n); return dayOf(d); };
  const STEPS = [1, 3, 7, 14, 30, 60], NEW = 10;
  // su : étape suivante ; pas su : retour au début, à revoir aujourd'hui
  const grade = (r, ok, day) => {
    const first = r?.first || day;
    if (!ok) return { n: 0, due: day, first };
    const n = Math.min((r?.n || 0) + 1, STEPS.length);
    return { n, due: plus(day, STEPS[n - 1]), first };
  };
  function hash(s) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ h >>> 13) >>> 0; }
  const shuffled = (list, day) => list.map(x => [hash(day + x.id), x]).sort((a, b) => a[0] - b[0] || (a[1].id < b[1].id ? -1 : 1)).map(x => x[1]);
  function due(list, d, day) {
    const rev = x => d.rec['rev/' + x.id]?.v, seen = list.filter(rev);
    const old = seen.filter(x => rev(x).due <= day).sort((a, b) => rev(a).due < rev(b).due ? -1 : rev(a).due > rev(b).due ? 1 : 0);
    const left = Math.max(0, NEW - seen.filter(x => rev(x).first === day).length);
    return [...old, ...shuffled(list.filter(x => !rev(x)), day).slice(0, left)];
  }

  // ---- recherche : sans accents ni majuscules, tous les mots doivent y être
  const plain = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, ' ').toLowerCase();
  function search(list, q) {
    const words = plain(q).split(/\s+/).filter(Boolean);
    if (!words.length) return list;
    // dans les deux langues, quelle que soit celle affichée
    const score = x => { const l = [x.en, x.fr].filter(Boolean), h = plain(l.map(y => y.title + ' ' + y.sub).join(' ')), all = h + ' ' + plain(l.map(y => [y.body, y.formula, y.example, ...[y.tips, y.cases, y.reflex].flat(3)].join(' ')).join(' ') + ' ' + x.theme + ' ' + (x.code || ''));
      return words.every(w => all.includes(w)) ? words.filter(w => h.split(/[\s,]+/).includes(w)).length * 2 + words.filter(w => h.includes(w)).length : -1; };
    return list.map(x => [score(x), x]).filter(x => x[0] >= 0).sort((a, b) => b[0] - a[0]).map(x => x[1]);
  }

  // ---- formules : « a / b » devient une vraie fraction
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  function formula(src) {
    const s = String(src || ''), parts = [];
    let cur = '', depth = 0;
    const flush = () => { if (cur.trim()) parts.push({ a: cur.trim() }); cur = ''; };
    for (const c of s) {
      if (c === '(') depth++;
      if (c === ')') depth = Math.max(0, depth - 1);
      if (!depth && '=+−-×*/±\n'.includes(c) && !(c === '-' && /\S$/.test(cur))) { flush(); parts.push({ op: c === '*' ? '×' : c === '-' ? '−' : c }); }
      else cur += c;
    }
    flush();
    const whole = a => { if (a[0] !== '(') return false; let d = 0; for (let i = 0; i < a.length; i++) { if (a[i] === '(') d++; if (a[i] === ')' && !--d) return i === a.length - 1; } return false; };
    const atom = (a, bare) => whole(a) ? (bare ? formula(a.slice(1, -1)) : `(${formula(a.slice(1, -1))})`) : `<span class="fa">${esc(a)}</span>`;
    const out = [];
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i], next = parts[i + 1];
      if (p.op === '/' && out.length && out.at(-1).a && next?.a) {
        const num = out.pop();
        out.push({ a: 1, bare: `<span class="fr"><span>${num.bare}</span><span>${atom(next.a, true)}</span></span>`, html: `<span class="fr"><span>${num.bare}</span><span>${atom(next.a, true)}</span></span>` });
        i++;
      } else if (p.op) out.push({ html: p.op === '\n' ? '<br>' : `<span class="fo">${p.op}</span>` });
      else out.push({ a: 1, bare: atom(p.a, true), html: atom(p.a) });
    }
    return out.map(x => x.html).join('');
  }

  // ---- calculs
  function evm({ bac, pv, ev, ac }) {
    const div = (a, b) => b ? a / b : null, cpi = div(ev, ac), eac = cpi ? bac / cpi : null;
    return { cv: ev - ac, sv: ev - pv, cpi, spi: div(ev, pv), eac, etc: eac == null ? null : eac - ac, vac: eac == null ? null : bac - eac, tcpi: bac > ac ? (bac - ev) / (bac - ac) : null };
  }
  const pert = ({ o, m, p }) => ({ e: (o + 4 * m + p) / 6, sd: (p - o) / 6, tri: (o + m + p) / 3 });
  const number = s => { let t = String(s).replace(/[\s\u202f\u00a0]/g, ''); t = /^[1-9]\d{0,2}(,\d{3})+(\.\d+)?$/.test(t) ? t.replace(/,/g, '') : t.replace(',', '.'); return t && Number.isFinite(+t) ? +t : null; };

  Object.assign(root, { Core: { plain, inLang, skillOf, areaOf, topic, isPack, empty, isData, merge, text, put, items, dayOf, plus, grade, due, shuffled, search, formula, esc, evm, pert, number, STEPS } });
})(typeof window === 'undefined' ? module.exports : window);
