'use strict';
(() => {
  const { esc, formula, dayOf } = Core, $ = (s, r = document) => r.querySelector(s);
  const TYPES = { formule: 'Formula', definition: 'Definition', vocabulaire: 'Vocabulary', memo: 'Memo', biais: 'Bias or law' };
  const DATA = 'primer.data', CFG = 'primer.github', LANG = 'primer.lang', PACKS = 'primer.packs', SOFT = 'primer.soft', FACTS = 'primer.facts', NEWS = 'primer.news', EDITION = 'primer.edition';
  const view = $('#view'), sheet = $('#sheet');

  // ------------------------------------------------ données sur l'appareil
  const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  let db = read(DATA); if (!Core.isData(db)) db = Core.empty();
  const store = {
    get: () => db,
    set(d) {
      const other = read(DATA); // un autre onglet a pu écrire
      db = Core.isData(other) ? Core.merge(d, other) : d;
      try { localStorage.setItem(DATA, JSON.stringify(db)); } catch { toast('Not saved on this device: storage is full or blocked'); }
    },
  };
  const change = (k, v) => { store.set(Core.put(db, k, v)); clearTimeout(soon); soon = setTimeout(sync, 1200); };
  // langue du contenu des fiches, propre à chaque appareil ; l'interface reste en anglais
  let L = read(LANG) === 'fr' ? 'fr' : 'en';
  const say = x => Core.inLang(x, L);
  const other = () => L === 'en' ? 'fr' : 'en';
  // un seul bouton : il montre la langue actuelle, un appui passe à l'autre
  const langs = () => `<button data-lang="${other()}" aria-label="Card text in ${L === 'en' ? 'English' : 'French'}. Switch to ${L === 'en' ? 'French' : 'English'}" title="Switch to ${L === 'en' ? 'French' : 'English'}">${L.toUpperCase()}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4"/></svg></button>`;
  function speak(l) {
    L = l; try { localStorage.setItem(LANG, JSON.stringify(l)); } catch {}
    const y = scrollY; $('#lang').innerHTML = langs(); render(); scrollTo(0, y);
    $('#lang button')?.focus({ preventScroll: true });
  }
  // fiches venues du dépôt privé, gardées sur l'appareil pour le hors connexion
  let packs = read(PACKS) || {}, packsAt = 0, base;
  const gather = () => { base = { ...SEEDS }; for (const p of Object.values(packs)) if (Core.isPack(p?.pack)) for (const x of p.pack.items) base[x.id] = x; };
  const guides = () => Object.values(packs).flatMap(p => Core.isPack(p?.pack) ? p.pack.guides || [] : []);
  const scenarios = () => Object.values(packs).flatMap(p => Core.isPack(p?.pack) ? p.pack.scenarios || [] : []);
  gather();
  async function getPacks(remote) {
    if (Date.now() - packsAt < 10 * 60e3) return false;
    const next = await remote.packs(packs), same = JSON.stringify(Object.values(next).map(p => p.sha)) === JSON.stringify(Object.values(packs).map(p => p.sha));
    packsAt = Date.now(); if (same) return false;
    packs = next; gather();
    try { localStorage.setItem(PACKS, JSON.stringify(packs)); } catch { toast('Private cards not kept on this device: storage is full'); }
    return true;
  }
  const list = () => Core.items(base, db), fav = id => !!db.rec['fav/' + id]?.v;
  const themes = () => [...new Set(list().map(x => x.theme))].sort((a, b) => a.localeCompare(b, 'en'));

  // ------------------------------------------------ synchronisation
  let cfg = read(CFG), state = cfg ? 'ok' : 'off', error = '', last = 0, soon, running = null, again = false;
  function paint() {
    const b = $('#sync');
    b.className = 'quiet ' + state;
    const label = { off: 'Sync', busy: 'Syncing…', wait: 'Offline', error: 'Check sync', ok: 'Up to date' }[state];
    $('span', b).textContent = label; b.setAttribute('aria-label', label); b.title = error || label;
  }
  function sync() {
    if (!cfg) return Promise.resolve();
    if (running) { again = true; return running; }
    const before = Core.text(db); state = 'busy'; paint();
    const remote = new Sync.Remote(cfg); let fresh = false;
    return running = Sync.run(remote, store).then(async () => { fresh = await getPacks(remote); })
      .then(() => { state = 'ok'; error = ''; last = Date.now(); }, e => { state = e.status === 0 ? 'wait' : 'error'; error = e.message; })
      .then(() => { running = null; paint(); if (fresh || Core.text(db) !== before) refresh(); if (again) { again = false; return sync(); } });
  }
  // une saisie en cours n'est jamais effacée par l'arrivée de données
  const refresh = () => { if (!sheet.open && !document.activeElement?.matches('input, select, textarea') && true) { const y = scrollY; render(); scrollTo(0, y); } };

  // ------------------------------------------------ deux apps, Soft et Hard ; Soft a cinq volets. Adresse : #/<pm|bias|people|know|news|hard>/<section>/…
  const NAMES = { pm: 'Project Management', bias: 'Bias', people: 'People', know: 'General knowledge', news: 'News', hard: 'Hard skills' }, SOFTS = ['pm', 'bias', 'people', 'know', 'news'], isSoft = k => SOFTS.includes(k);
  const softHome = () => isSoft(read(SOFT)) ? read(SOFT) : 'pm'; // le dernier volet ouvert
  const route = () => location.hash.slice(2).split('/').map(s => { try { return decodeURIComponent(s); } catch { return s; } });
  let app = '';
  const section = () => route()[1] || 'today', url = (...p) => '#/' + [app, ...p].map(encodeURIComponent).join('/');
  const go = (...p) => { const h = url(...p); if (location.hash === h) render(); else location.hash = h; };
  const inArea = k => list().filter(x => Core.areaOf(x) === k), mine = () => inArea(app);

  // ------------------------------------------------ morceaux communs
  const line = (h, t, d = '') => `<li><a class="row" href="${h}"><b>${esc(t)}</b><span class="d">${d}</span></a></li>`;
  const row = i => { const x = say(i); return `<li><a class="row card-row" href="${url('card', x.id)}"><b>${esc(x.title)}</b>${x.formula ? `<span class="f">${formula(x.formula)}</span>` : `<span class="d">${esc(x.sub || i.code || TYPES[x.type] || '')}</span>`}</a></li>`; };
  const rows = l => `<ul class="rows" lang="${L}">${l.map(row).join('')}</ul>`;
  const back = (h, t) => `<a class="btn back" href="${h}">← ${esc(t)}</a>`;
  const tx = (en, fr) => L === 'fr' ? fr : en;
  const content = x => `${x.formula ? `<div class="big-f">${formula(x.formula)}</div>` : ''}${x.body ? `<p class="body">${esc(x.body)}</p>` : ''}${x.example ? `<p class="ex"><b>${tx('Example', 'Exemple')}</b> ${esc(x.example)}</p>` : ''}`;
  const pairs = (t, l) => l?.length ? `<section class="pairs"><h2>${t}</h2><dl>${l.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></section>` : '';
  const tips = x => pairs(tx('How to guard against it', 'Comment s’en protéger'), x.tips);
  // cas de chantier et réflexes : dans la langue affichée, sinon en français et signalés comme tels
  function field(raw) {
    const x = raw[L]?.cases || raw[L]?.reflex ? raw[L] : raw.fr; if (!x?.cases && !x?.reflex) return '';
    const fr = x === raw.fr, far = fr && L === 'en', c = x.cases;
    return `<div lang="${fr ? 'fr' : 'en'}">${c?.length ? `<section class="cases"><h2>${far ? 'On a project, in French' : fr ? 'Sur un projet' : 'On a project'}</h2><table><thead><tr>${c[0].map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${c.slice(1).map(r => `<tr>${r.map(d => `<td>${esc(d)}</td>`).join('')}</tr>`).join('')}</tbody></table></section>` : ''}${pairs(far ? 'Reflexes, in French' : fr ? 'Réflexes' : 'Reflexes', x.reflex)}</div>`;
  }
  const topicName = t => Core.topic(t).name;
  let tt;
  function toast(msg, undo) {
    const t = $('#toast'); t.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button>Undo</button>' : ''}`; t.className = 'on';
    if (undo) $('button', t).onclick = () => { undo(); t.className = ''; render(); };
    clearTimeout(tt); tt = setTimeout(() => { t.className = ''; }, undo ? 7000 : 4000);
  }

  // un calcul, dans sa page ou dans une fiche ; les valeurs saisies restent tant que l'app est ouverte
  const typed = {};
  function mountCalc(el, c) {
    const v = typed[c.id] ||= Object.fromEntries(c.fields.map(f => [f[0], f[3]]));
    el.innerHTML = `<div class="in n${c.fields.length}">${c.fields.map(([k, l, s, , opts]) => `<label>${l}<small>${s}</small>${opts ? `<select data-c="${k}">${opts.map(o => `<option${o === v[k] ? ' selected' : ''}>${o}</option>`).join('')}</select>` : `<input ${c.id === 'emv' ? '' : 'inputmode="decimal"'} data-c="${k}" value="${esc(v[k])}">`}</label>`).join('')}</div><div class="res" aria-live="polite"></div>`;
    const draw = () => {
      const r = c.run(Object.fromEntries(c.fields.map(([k, , , , o]) => [k, o ? v[k] : Core.number(v[k].replace('−', '-'))])));
      $('.res', el).innerHTML = r ? `${r.say ? `<p class="verdict">${r.say}</p>` : ''}<dl class="out">${r.out.map(([k, x, n, tone = '']) => `<div class="${tone}"><dt>${k}</dt><dd>${x}</dd>${n ? `<dd class="n">${n}</dd>` : ''}</div>`).join('')}</dl>` : `<p class="empty">${c.need}</p>`;
    };
    el.oninput = e => { const k = e.target.dataset.c; if (k) { v[k] = e.target.value; draw(); } };
    draw();
  }

  // fiches voisines : citées par la fiche elle-même
  const core = t => Core.plain(t).replace(/['’]/g, ' ').replace(/^(?:(?:le|la|biais|effet|loi|paradoxe|sophisme|illusion|syndrome|principe|courbe|regle|phenomene|heuristique|negligence|reflexe|attribution erronee)\s+)+(?:(?:de|du|des|d|l|la|le)\s+)*/, '').trim();
  function near(raw) {
    const t = raw.fr?.reflex?.find(r => /^(Biais voisins|Voisins|Lien)$/.test(r[0]))?.[1]; if (!t) return [];
    const p = ' ' + Core.plain(t).replace(/[^a-z0-9]+/g, ' ') + ' ';
    return list().filter(x => x.id !== raw.id && x.type === 'biais' && x.fr && core(x.fr.title).length > 3 && p.includes(' ' + core(x.fr.title).replace(/[^a-z0-9]+/g, ' ').trim() + ' ')).slice(0, 5);
  }

  const hintSync = () => cfg ? '' : `<section class="connect"><p>${app === 'bias' ? 'Your private cards appear here once this device is connected.' : 'Connect this device to keep your cards in sync.'}</p><button data-sync class="btn">Connect</button></section>`;

  // ------------------------------------------------ general knowledge : un article au hasard, à l'ouverture puis toutes les 15 minutes
  let facts = read(FACTS); facts = { seen: Array.isArray(facts?.seen) ? facts.seen : [], past: Array.isArray(facts?.past) ? facts.past : [] };
  let fact = null, factAt = 0, factOld = false, hunting = false, turned = false, dealt = false;
  const onArticle = () => app === 'know' && section() === 'today';
  async function hunt() {
    if (hunting) return; hunting = true; if (onArticle()) article();
    let got = null;
    try {
      for (let i = 0; i < 3 && !got; i++) {
        const t = !i && Know.wantFeatured() && await Know.featured(facts.seen).catch(() => null) || Know.pick(facts.seen); if (t.fresh) facts.seen = [];
        got = await Know.get(t); facts.seen.push(t.title);
      }
    } catch {}
    factOld = !got;
    if (got) facts.past = [got, ...facts.past.filter(x => x.id !== got.id)].slice(0, 20);
    else { const l = facts.past.filter(x => x.id !== fact?.id); got = l[Math.floor(Math.random() * l.length)] || fact; } // hors connexion : un article déjà lu
    try { localStorage.setItem(FACTS, JSON.stringify(facts)); } catch {}
    if (got !== fact) { turned = false; dealt = true; }
    fact = got; factAt = Date.now(); hunting = false; if (onArticle() && !sheet.open) article();
  }
  const stale = () => Date.now() - factAt >= Know.EVERY;
  const tick = () => { if (app === 'news' && !document.hidden) freshNews(); if (onEdition() && !document.hidden && !sheet.open && !ed?.ai && Date.now() - edLast > 6e4) { edLast = Date.now(); fillEdition(); } if (onArticle() && !document.hidden && !sheet.open && stale()) hunt(); };
  const wiki = u => /^https:\/\/(en|fr)\.wikipedia\.org\/wiki\//.test(u || '') ? `<p class="source"><a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${tx('Read on Wikipedia', 'Lire sur Wikipédia')}</a> · CC BY-SA</p>` : '';
  function article() {
    if (!hunting && stale()) { hunt(); return; }
    if (!fact) { view.innerHTML = hunting ? '<p class="empty" role="status">Looking for an article…</p>' : '<p class="empty">Wikipedia cannot be reached. Check your connection.</p><div class="acts"><button class="main" id="next">Try again</button></div>'; }
    else {
      const x = say(fact), kept = list().some(i => i.id === fact.id);
      // une carte : le titre devant, le texte au dos ; les deux faces ont la même taille
      view.innerHTML = `<article class="hero flip${turned ? ' turned' : ''}${dealt ? ' dealt' : ''}"><div class="leaf">
          <div class="face front">${Know.rosette(fact.theme, fact.en.title)}<h1 class="date">${esc(fact.theme)}</h1><h2 lang="${fact[L] ? L : 'en'}">${esc(x.title)}</h2><button class="turn">${tx('Turn over', 'Retourner')}</button></div>
          <div class="face verso"><div lang="${fact[L] ? L : 'en'}"><p class="name">${esc(x.title)}</p><p class="body">${esc(x.body)}</p></div>${wiki(x.url)}<button class="turn">${tx('Back to title', 'Revenir au titre')}</button></div></div></article>
        ${factOld ? '<p class="empty">Wikipedia cannot be reached. This is an article you have already seen.</p>' : ''}
        <div class="acts"><button class="main" id="next"${hunting ? ' disabled' : ''}>${hunting ? 'Loading…' : 'Another one'}</button>${kept ? `<a class="btn" href="${url('card', fact.id)}">Kept. Open card</a>` : '<button id="keep">Keep</button>'}</div>`;
      dealt = false; // l'arrivée ne se joue qu'une fois par carte
      turnable(() => turned, v => { turned = v; });
      if (!kept) $('#keep').onclick = () => { change('item/' + fact.id, fact); article(); toast('Kept in your library'); };
    }
    if ($('#next')) $('#next').onclick = async () => { scrollTo(0, 0); await hunt(); $('#next')?.focus({ preventScroll: true }); };
  }

  // ------------------------------------------------ news : les titres relevés chaque heure par le robot du dépôt
  let news = News.read(read(NEWS)), newsAt = 0, newsBusy = false, newsOff = false;
  const onNews = () => app === 'news' && !sheet.open;
  async function freshNews(force) {
    if (newsBusy || !force && Date.now() - newsAt < News.EVERY) return;
    newsBusy = true; newsAt = Date.now(); let moved = newsOff;
    try { const d = await News.get(); newsOff = false; moved ||= d.at !== news?.at; news = d; try { localStorage.setItem(NEWS, JSON.stringify(d)); } catch {} }
    catch { moved = !newsOff; newsOff = true; }
    newsBusy = false; if (onNews() && (moved || force)) { const y = scrollY; render(); scrollTo(0, y); }
  }
  const ago = t => { const m = Math.max(1, Math.round((Date.now() - t) / 6e4)), h = Math.round(m / 60), d = Math.round(h / 24); return m < 60 ? tx(`${m} min ago`, `il y a ${m} min`) : h < 24 ? tx(`${h} h ago`, `il y a ${h} h`) : tx(d > 1 ? `${d} days ago` : 'yesterday', d > 1 ? `il y a ${d} jours` : 'hier'); };
  const story1 = i => `<li><a href="${esc(i.url)}" target="_blank" rel="noopener noreferrer"><b lang="en">${esc(i.title)}</b>${i.text ? `<span lang="en">${esc(i.text)}</span>` : ''}<small>${esc(i.source)} · ${ago(i.at)}</small></a></li>`;
  const newsFoot = () => `<p class="source" role="status">${newsOff ? tx('News cannot be reached. These are the last ones received. ', 'Les nouvelles sont injoignables. Voici les dernières reçues. ') : ''}${tx('Updated', 'Mis à jour')} ${ago(news.at)}${tx('. Articles open on the publisher’s site.', '. Les articles s’ouvrent sur le site du média, en anglais.')}</p>`;
  function noNews() {
    freshNews(); if (news) return false;
    view.innerHTML = newsOff ? '<p class="empty">News cannot be reached. Check your connection.</p><div class="acts"><button class="main" id="next">Try again</button></div>' : '<p class="empty" role="status">Looking for the news…</p>';
    if ($('#next')) $('#next').onclick = () => { newsOff = false; freshNews(true); render(); };
    return true;
  }
  function paper() {
    if (noNews()) return;
    view.innerHTML = `<h1 class="date">${new Date().toLocaleDateString(tx('en-GB', 'fr-FR'), { weekday: 'long', day: 'numeric', month: 'long' })}</h1><div class="paper">` + News.TOPICS.map(t => { const l = news.items.filter(i => i.topic === t.id); return l.length ? `<section><h2>${t.name[L]}</h2><ul class="news">${l.slice(0, 3).map(story1).join('')}</ul>${l.length > 3 ? `<a class="btn" href="${url('library', t.id)}">${tx(`More in ${t.name.en}`, `Plus : ${t.name.fr}`)}</a>` : ''}</section>` : ''; }).join('') + '</div>' + newsFoot();
  }
  function topicNews() {
    if (noNews()) return;
    const t = News.TOPICS.find(x => x.id === route()[2]), of = k => news.items.filter(i => i.topic === k);
    view.innerHTML = t ? back(url('library'), tx('Topics', 'Thèmes')) + `<h1 class="tight">${t.name[L]}</h1><ul class="news all">${of(t.id).map(story1).join('')}</ul>` + newsFoot()
      : `<h1>${tx('Topics', 'Thèmes')}</h1><ul class="rows">${News.TOPICS.filter(x => of(x.id).length).map(x => line(url('library', x.id), x.name[L], of(x.id).length)).join('')}</ul>` + newsFoot();
  }

  // carte à retourner : un appui n'importe où, sauf sur un lien ou un texte sélectionné
  function turnable(get, set) {
    const card = $('.flip'), sides = () => { $('.front', card).inert = get(); $('.verso', card).inert = !get(); };
    sides();
    const turn = (v, keys) => {
      set(v); card.classList.toggle('turned', v); sides();
      if (keys) setTimeout(() => $(v ? '.verso .turn' : '.front .turn', card).focus({ preventScroll: true }), 720); // au clavier, une fois la face visible
    };
    card.onclick = e => { if (!e.target.closest('a') && !String(getSelection())) turn(!get(), e.detail === 0); };
  }

  // ------------------------------------------------ biais : scénarios et journal des décisions
  // des situations à lire : l'histoire devant, l'éclairage au dos. Rien à répondre, rien n'est compté.
  const piles = {};
  function draw(key, all) { // d'abord celles qu'on n'a pas encore lues
    const rest = all.filter(s => s.id !== piles[key]?.id), fresh = rest.filter(s => db.rec[key + '/' + s.id]?.v == null), l = fresh.length ? fresh : rest.length ? rest : all;
    return piles[key] = { id: l[Math.floor(Math.random() * l.length)].id, turned: false, dealt: true };
  }
  // q : { key, all, label, text(s), back(s) }
  function story(q) {
    let g = piles[q.key], s = q.all.find(x => x.id === g?.id); if (!s) { g = draw(q.key, q.all); s = q.all.find(x => x.id === g.id); }
    const html = `<article class="hero flip story${g.turned ? ' turned' : ''}${g.dealt ? ' dealt' : ''}"><div class="leaf" lang="${L}">
        <div class="face front"><h1 class="date">${q.label}</h1><p class="case">${esc(q.text(s))}</p><button class="turn">${tx('Turn over', 'Retourner')}</button></div>
        <div class="face verso"><div>${q.back(s)}</div><button class="turn">${tx('Back to the story', 'Revenir à l’histoire')}</button></div></div></article>
        <div class="acts"><button class="main" id="next">${tx('Another one', 'Une autre')}</button></div>`;
    g.dealt = false;
    return { html, mount() {
      turnable(() => g.turned, v => { g.turned = v; if (v && db.rec[q.key + '/' + s.id]?.v == null) change(q.key + '/' + s.id, true); });
      $('#next').onclick = () => { draw(q.key, q.all); render(); scrollTo(0, 0); };
    } };
  }
  const moment = (key, all, label, link) => story({ key, all, label, text: s => s.text[L], back: s => `<p class="name best">${esc(s.best[L])}</p><p class="body">${esc(s.why[L])}</p><p class="source">${link(s)}</p>` });
  const decisions = () => Object.entries(db.rec).filter(([k, r]) => k.startsWith('dec/') && r.v).map(([k, r]) => ({ id: k.slice(4), ...r.v })).sort((x, y) => x.day < y.day ? 1 : x.day > y.day ? -1 : 0);
  const pretty = d => d ? new Date(d + 'T12:00:00').toLocaleDateString(L === 'fr' ? 'fr-FR' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
  const decRow = d => line(url('tools', 'journal', d.id), d.title, d.after ? tx('Reviewed', 'Relue') : d.review && d.review <= dayOf() ? `<b class="due">${tx('To look back at', 'À relire')}</b>` : pretty(d.day));
  function cases() {
    const all = scenarios(), cards = list(), name = id => { const c = cards.find(x => x.id === id); return c ? say(c).title : ''; };
    const themes = [...new Set(mine().map(x => x.theme))].sort((a, b) => topicName(a).localeCompare(topicName(b), 'en')), favs = mine().filter(x => fav(x.id)), ds = decisions(), due = ds.filter(d => !d.after && d.review && d.review <= dayOf());
    const words = s => s[L] || s.en, q = all.length && story({ key: 'scn', all, label: tx('On site', 'Sur le chantier'), text: s => words(s).text, back: s => {
      const c = cards.find(x => x.id === s.card), tp = c && say(c).tips;
      return `<p class="name">${esc(name(s.card))}</p><p class="body">${esc(words(s).why)}</p>${tp?.length ? `<h3>${tx('What helps', 'Ce qui aide')}</h3><ul class="do">${tp.slice(0, 2).map(([t, d]) => `<li><b>${esc(t)}</b> ${esc(d)}</li>`).join('')}</ul>` : ''}<p class="source"><a href="${url('card', s.card)}">${tx('Read the full card', 'Lire la fiche complète')}</a></p>`;
    } });
    view.innerHTML = (q ? q.html : `<h1>${tx('Biases', 'Biais')}</h1>`) + (all.length ? '' : hintSync() || '<p class="empty">No cases on this device yet.</p>') + `
      ${due.length ? `<section><h2>${tx('To look back at', 'À relire')}</h2><ul class="rows">${due.map(decRow).join('')}</ul></section>` : ''}
      ${themes.length ? `<section><h2>${tx('Read by theme', 'Lire par thème')}</h2><ul class="rows">${themes.map(t => line(url('library', t), topicName(t), mine().filter(x => x.theme === t).length)).join('')}</ul></section>` : ''}
      ${favs.length ? `<section><h2>Favourites</h2>${rows(favs)}</section>` : ''}`;
    if (q) q.mount();
  }
  // une décision ne se modifie que le jour même : plus tard, on la relit telle qu'elle a été écrite
  let draft = null;
  function journal(id) {
    const ds = decisions(), qs = guides().find(g => g.id === 'decide')?.list || [], home = back(url('tools'), 'Tools'), up = back(url('tools', 'journal'), tx('Decision journal', 'Journal des décisions'));
    if (!id) { view.innerHTML = home + `<h1>${tx('Decision journal', 'Journal des décisions')}</h1>` + (ds.length ? `<ul class="rows">${ds.map(decRow).join('')}</ul>` : `<p class="empty">${tx('No decision yet.', 'Aucune décision pour l’instant.')}</p>`) + `<div class="acts"><a class="btn main" href="${url('tools', 'journal', 'new')}">${tx('Note a decision', 'Noter une décision')}</a></div>`; return; }
    const d = ds.find(x => x.id === id), editing = id === 'new' || draft?.id === id;
    if (!d && id !== 'new') { view.innerHTML = up + `<p class="empty">${tx('This decision is not on this device.', 'Cette décision n’est pas sur cet appareil.')}</p>`; return; }
    if (editing) {
      if (draft?.id !== id) draft = { id, title: '', why: '', doubt: '', expect: '', review: Core.plus(dayOf(), 90), asked: [] };
      view.innerHTML = up + `<h1>${id === 'new' ? tx('New decision', 'Nouvelle décision') : tx('Edit the decision', 'Modifier la décision')}</h1><form id="df" novalidate>
        <label>${tx('The decision', 'La décision')}<input name="title" value="${esc(draft.title)}"></label>
        <label>${tx('Why, and what you ruled out', 'Pourquoi, et ce que tu as écarté')}<textarea name="why" rows="4">${esc(draft.why)}</textarea></label>
        <label>${tx('What you are not sure of', 'Ce dont tu n’es pas sûr')}<textarea name="doubt" rows="2">${esc(draft.doubt)}</textarea></label>
        <label>${tx('What you expect to happen', 'Ce que tu penses qu’il va se passer')}<textarea name="expect" rows="2">${esc(draft.expect)}</textarea></label>
        <label class="short">${tx('Look back on', 'Relire le')}<input type="date" name="review" value="${esc(draft.review)}"></label>
        ${qs.length ? `<section><h2>${tx('Before deciding', 'Avant de décider')}</h2><p class="sub">${tx('Tick the questions you have really asked yourself.', 'Coche les questions que tu t’es vraiment posées.')}</p><ul class="steps">${qs.map((q, i) => `<li><label><input type="checkbox" name="q${i}"${draft.asked.includes(i) ? ' checked' : ''}><span>${esc(q[L])}</span></label></li>`).join('')}</ul></section>` : ''}
        <p class="err" role="alert"></p><div class="acts"><button class="main">${tx('Save', 'Enregistrer')}</button><button type="button" id="drop">${tx('Cancel', 'Annuler')}</button></div></form>`;
      const f = $('#df'), el = f.elements;
      f.oninput = () => { $('.err', f).textContent = ''; for (const k of ['title', 'why', 'doubt', 'expect', 'review']) draft[k] = el[k].value; draft.asked = qs.map((q, i) => i).filter(i => el['q' + i].checked); };
      $('#drop').onclick = () => { draft = null; if (d) render(); else go('tools', 'journal'); };
      f.onsubmit = e => {
        e.preventDefault(); f.oninput();
        if (!draft.title.trim()) { $('.err', f).textContent = tx('Write the decision first.', 'Écris d’abord la décision.'); el.title.focus(); return; }
        const { id: was, ...v } = draft, key = was === 'new' ? (crypto.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2)) : was; draft = null;
        for (const k of ['title', 'why', 'doubt', 'expect']) v[k] = v[k].trim();
        change('dec/' + key, { ...(d && { day: d.day, after: d.after }), ...(!d && { day: dayOf() }), ...v, of: qs.length });
        if (was === 'new') history.replaceState(null, '', url('tools', 'journal', key)); hash = location.hash; render(); scrollTo(0, 0); toast(tx('Decision saved', 'Décision enregistrée'));
      };
      return;
    }
    const bit = (t, x) => x ? `<section class="bit"><h3>${t}</h3><p class="body">${esc(x)}</p></section>` : '', missed = qs.filter((q, i) => !(d.asked || []).includes(i));
    view.innerHTML = up + `<p class="sub">${pretty(d.day)}</p><h1>${esc(d.title)}</h1>${bit(tx('Why', 'Pourquoi'), d.why)}${bit(tx('Not sure of', 'Pas sûr de'), d.doubt)}${bit(tx('Expected', 'Attendu'), d.expect)}
      ${qs.length && missed.length ? `<section class="bit"><h3>${tx('Questions not asked', 'Questions non posées')}</h3><ul class="plain" lang="${L}">${missed.map(q => `<li>${esc(q[L])}</li>`).join('')}</ul></section>` : ''}
      <section><h2><label for="after">${tx('What happened', 'Ce qui s’est passé')}</label></h2><p class="sub">${d.review && d.review > dayOf() ? `${tx('To look back at on', 'À relire le')} ${pretty(d.review)}. ` : ''}${tx('Judge the decision on what you knew that day, not on how it ended.', 'Juge la décision sur ce que tu savais ce jour-là, pas sur la façon dont elle a fini.')}</p><textarea id="after" rows="3">${esc(d.after || '')}</textarea></section>
      <div class="acts">${d.day === dayOf() ? `<button id="ed">${tx('Edit', 'Modifier')}</button>` : ''}<button id="rm" class="danger">${tx('Delete', 'Supprimer')}</button></div>`;
    const raw = () => db.rec['dec/' + id]?.v, t = $('#after'); let wait;
    const keep = () => { clearTimeout(wait); wait = 0; const r = raw(); if (r && t.value.trim() !== (r.after || '')) change('dec/' + id, { ...r, after: t.value.trim() }); };
    t.oninput = () => { clearTimeout(wait); wait = setTimeout(keep, 500); }; t.onblur = keep; leave = () => { if (wait) keep(); };
    if ($('#ed')) $('#ed').onclick = () => { keep(); const r = raw(); draft = { id, title: r.title, why: r.why, doubt: r.doubt, expect: r.expect, review: r.review, asked: r.asked || [] }; leave = null; render(); };
    $('#rm').onclick = () => { const r = raw(); clearTimeout(wait); wait = 0; change('dec/' + id, null); go('tools', 'journal'); toast(tx('Decision deleted', 'Décision supprimée'), () => change('dec/' + id, r)); };
  }

  // ------------------------------------------------ people : que dire, et guides de conversation
  const talks = () => `<ul class="rows phases" lang="${L}">${People.TALKS.map(t => line(url('library', t.id), t.name[L]).replace('</b>', `<small>${esc(t.when[L])}</small></b>`)).join('')}</ul>`;
  function moments() {
    const q = moment('say', People.SCENES, tx('A moment at work', 'Un moment au travail'), s => `<a href="${url('library', s.guide)}">${esc(People.TALKS.find(t => t.id === s.guide).name[L])} →</a>`);
    view.innerHTML = q.html + `<section><h2>${tx('Conversations to read', 'Conversations à lire')}</h2>${talks()}</section>`; q.mount();
  }
  function conversation() {
    const t = People.TALKS.find(x => x.id === route()[2]);
    if (!t) { view.innerHTML = `<h1>${tx('Conversations', 'Conversations')}</h1>${talks()}`; return; }
    const note = db.rec['note/talk-' + t.id]?.v || '';
    view.innerHTML = back(url('library'), 'Conversations') + `<div lang="${L}"><h1 class="tight">${esc(t.name[L])}</h1><p class="body">${esc(t.when[L])}</p>
      <section><h2>${tx('Step by step', 'Étape par étape')}</h2><ol class="path">${t.steps[L].map(([a, b]) => `<li><b>${esc(a)}</b><span>${esc(b)}</span></li>`).join('')}</ol></section>
      <section><h2>${tx('What to say', 'Les mots à dire')}</h2><div class="swap">${t.say[L].map(([no, yes]) => `<div><p class="no"><small>${tx('Rather than', 'Plutôt que')}</small>${esc(no)}</p><p class="yes"><small>${tx('Say', 'Dis')}</small>${esc(yes)}</p></div>`).join('')}</div></section>
      <section><h2>${tx('Watch out', 'Attention')}</h2><p class="body">${esc(t.watch[L])}</p></section></div>
      <section><h2><label for="note">${tx('Prepare mine', 'Préparer la mienne')}</label></h2><textarea id="note" rows="4" placeholder="${tx('My first sentence, my figures, my fallback…', 'Ma première phrase, mes chiffres, mon repli…')}">${esc(note)}</textarea></section>`;
    noteField('note/talk-' + t.id);
  }
  // une note qui s'enregistre toute seule
  function noteField(key) {
    const t = $('#note'), fit = () => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; }; let wait;
    const keep = () => { clearTimeout(wait); wait = 0; if (t.value.trim() !== (db.rec[key]?.v || '')) change(key, t.value.trim() || null); };
    t.oninput = () => { fit(); clearTimeout(wait); wait = setTimeout(keep, 500); }; t.onblur = keep; leave = () => { if (wait) keep(); }; fit();
  }

  // ------------------------------------------------ carte du projet
  const did = s => !!db.rec['step/' + s.id]?.v, count = p => p.steps.filter(did).length;
  const progress = () => Object.fromEntries(Project.PHASES.map(p => [p.id, count(p) / p.steps.length]));
  function project() {
    const P = Project.PHASES, i = P.findIndex(p => p.id === route()[2]), p = P[i], all = list();
    if (!p) {
      const total = P.reduce((n, x) => n + count(x), 0), favs = mine().filter(x => fav(x.id));
      const next = P.find(x => x.id !== 'control' && count(x) < x.steps.length);
      view.innerHTML = `<h1>${tx('Project map', 'Carte du projet')}</h1>${Project.bridge(progress(), id => url('today', id))}
        <ul class="rows phases" lang="${L}">${P.map(x => line(url('today', x.id), x.name[L], `${count(x)} / ${x.steps.length}`).replace('</b>', `<small>${esc(x.part[L])}</small></b>`)).join('')}</ul>
        <p class="sub">${total ? next ? `${tx('Next', 'Ensuite')}${L === 'fr' ? '\u00a0' : ''}: ${esc(next.steps.find(s => !did(s))[L])}` : tx('The bridge is open.', 'Le pont est ouvert.') : tx('Tick the steps of your project: the bridge builds itself as you go.', 'Coche les étapes de ton projet : le pont se construit à mesure.')}</p>
        ${total ? `<div class="acts"><button id="fresh">${tx('Start a new project', 'Commencer un nouveau projet')}</button></div>` : ''}
        <section class="todo"><div><h2>${tx('Project stories', 'Histoires de projet')}</h2><p>${tx('Short situations to read.', 'De courtes situations à lire.')}</p></div><a class="btn main" href="${url('tools', 'stories')}">${tx('Read', 'Lire')}</a></section>
        ${favs.length ? `<section><h2>Favourites</h2>${rows(favs)}</section>` : ''}` + hintSync();
      if (total) $('#fresh').onclick = () => {
        const old = P.flatMap(x => x.steps).filter(did); for (const s of old) change('step/' + s.id, null); render();
        toast(tx('All steps unticked', 'Étapes décochées'), () => { for (const s of old) change('step/' + s.id, true); });
      };
      return;
    }
    const of = ids => ids.map(id => all.find(x => x.id === id)).filter(Boolean), bias = of(p.bias.map(c => 'b-' + c)), cs = p.calcs.map(c => CALCS.find(x => x.id === c)), after = P[i + 1];
    view.innerHTML = back(url('today'), tx('Project map', 'Carte du projet')) + `<div class="span">${Project.bridge(progress(), null, p.id)}</div><div lang="${L}"><h1>${esc(p.name[L])}</h1><p class="body">${esc(p.why[L])}</p>
      <section><h2>${tx('Steps', 'Étapes')} <span id="n">${count(p)} / ${p.steps.length}</span></h2><ul class="steps">${p.steps.map(s => `<li><label><input type="checkbox" data-step="${s.id}"${did(s) ? ' checked' : ''}><span>${esc(s[L])}</span></label></li>`).join('')}</ul></section>
      ${pairs(tx('Documents', 'Documents'), p.docs.map(d => d[L]))}</div>
      ${bias.length ? `<section><h2>${tx('Biases to watch', 'Biais à surveiller')}</h2>${rows(bias)}</section>` : ''}
      ${cs.length ? `<section><h2>${tx('Calculate', 'Calculer')}</h2><ul class="rows">${cs.map(c => line(url('tools', 'calc', c.id), c.title)).join('')}</ul></section>` : ''}
      <section><h2>${tx('Definitions', 'Définitions')}</h2>${rows(of(p.cards.map(c => 's-' + c)))}</section>
      ${after ? `<div class="acts"><a class="btn main" href="${url('today', after.id)}">${esc(after.name[L])} →</a></div>` : ''}`;
    $('.steps').onchange = e => { change('step/' + e.target.dataset.step, e.target.checked || null); $('#n').textContent = `${count(p)} / ${p.steps.length}`; $('.span').innerHTML = Project.bridge(progress(), null, p.id); };
  }

  // ------------------------------------------------ pages
  const PAGES = {
    today() {
      if (app === 'know') return article();
      if (app === 'news') return paper();
      if (app === 'pm') return project();
      if (app === 'bias') return cases();
      if (app === 'people') return moments();
      const day = dayOf(), l = mine(), x = l.length && say(Core.shuffled(l, 'jour' + day)[0]), favs = l.filter(i => fav(i.id));
      view.innerHTML = `<h1 class="date">${new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</h1>` + (x ? `
        <article class="hero" lang="${L}"><h2><a href="${url('card', x.id)}">${esc(x.title)}</a></h2>${x.sub ? `<p class="sub">${esc(x.sub)}</p>` : ''}${content(x)}<a class="btn" href="${url('card', x.id)}">Open card</a></article>
        ${favs.length ? `<section><h2>Favourites</h2>${rows(favs)}</section>` : ''}` : '<p class="empty">No cards here yet. Add the first one.</p>') + hintSync();
    },
    library() {
      if (app === 'people') return conversation();
      if (app === 'news') return topicNews();
      const th = route()[2], l = mine();
      if (th) {
        const g = l.filter(x => x.theme === th);
        view.innerHTML = back(url('library'), 'Library') + `<h1>${esc(Core.topic(th).name)}</h1>` + (g.length ? rows(g) : '<p class="empty">No cards here any more.</p>'); return;
      }
      view.innerHTML = `<h1>Library</h1><div class="filters"><input type="search" id="q" placeholder="Search ${NAMES[app]}" aria-label="Search" value="${esc(F.q)}"></div><div id="res"></div>`;
      const draw = () => {
        if (F.q.trim()) {
          const r = Core.search(l, F.q), far = Object.keys(NAMES).filter(k => k !== app).map(k => [k, Core.search(inArea(k), F.q).length]).filter(f => f[1]);
          $('#res').innerHTML = (r.length ? rows(r) : '<p class="empty">No card matches. Try another word, or add it.</p>') + (far.length ? `<div class="far">${far.map(([k, n]) => `<a class="btn" href="#/${k}/library">${n} more in ${NAMES[k]} →</a>`).join('')}</div>` : ''); return;
        }
        const by = new Map(); for (const t of new Set(l.map(x => x.theme))) { const c = Core.topic(t); by.set(c.group, [...(by.get(c.group) || []), [c.name, t]]); }
        $('#res').innerHTML = [...by].sort((a, b) => a[0] === '' ? 1 : b[0] === '' ? -1 : a[0].localeCompare(b[0], 'en')).map(([name, ts]) => `<section><h2>${esc(by.size > 1 ? name || 'Other' : 'Topics')}</h2><ul class="rows">${ts.sort((a, b) => a[0].localeCompare(b[0], 'en')).map(([n, t]) => line(url('library', t), n, l.filter(x => x.theme === t).length)).join('')}</ul></section>`).join('') || `<p class="empty">${app === 'know' ? 'Nothing kept yet. Tap Keep under an article to find it here.' : 'No cards yet. Add the first one.'}</p>`;
      };
      $('#q').oninput = e => { F.q = e.target.value; draw(); };
      draw();
    },
    tools() {
      if (app === 'bias' && route()[2] === 'journal') return journal(route()[3]);
      if (app === 'pm' && route()[2] === 'stories') {
        const q = moment('act', People.ACTS, tx('On a project', 'Sur un projet'), s => `<a href="${url('today', s.guide)}">${esc(Project.PHASES.find(p => p.id === s.guide).name[L])} →</a>`);
        view.innerHTML = back(url('tools'), 'Tools') + q.html; q.mount(); return;
      }
      const [, , kind, key, n] = route(), all = list(), home = back(url('tools'), 'Tools'), of = ids => ids.map(id => all.find(x => x.id === id)).filter(Boolean);
      const c = kind === 'calc' && CALCS.find(x => x.id === key), gs = app === 'bias' ? guides() : [], g = kind === 'guide' && gs.find(x => x.id === key);
      if (c) { view.innerHTML = home + `<h1>${c.title}</h1><div class="calc"></div>`; mountCalc($('.calc'), c); return; }
      if (g && g.list[n]) { view.innerHTML = back(url('tools', 'guide', g.id), g[L]) + `<h1 lang="${L}">${esc(g.list[n][L])}</h1>` + rows(of(g.list[n].cards)); return; }
      if (g) {
        view.innerHTML = home + `<h1 lang="${L}">${esc(g[L])}</h1>` + (g.open
          ? `<ol class="ask" lang="${L}">${g.list.map(q => `<li><p>${esc(q[L])}</p><div>${of(q.cards).map(x => `<a class="btn" href="${url('card', x.id)}">${esc(say(x).title)}</a>`).join('')}</div></li>`).join('')}</ol>`
          : `<ul class="rows" lang="${L}">${g.list.map((q, i) => line(url('tools', 'guide', g.id, i), q[L], of(q.cards).length)).join('')}</ul>`); return;
      }
      const cs = CALCS.filter(x => x.app === app), names = [...new Set(cs.map(x => x.group || 'Calculations'))];
      view.innerHTML = '<h1>Tools</h1><div id="res">' + (app === 'pm' ? `<section><h2>${tx('Reading', 'Lecture')}</h2><ul class="rows">${line(url('tools', 'stories'), tx('Project stories', 'Histoires de projet'), People.ACTS.length)}</ul></section>` : '') + (app === 'bias' ? `<section><h2>Journal</h2><ul class="rows">${line(url('tools', 'journal'), tx('Decision journal', 'Journal des décisions'), decisions().length || '')}</ul></section>` : '') + (gs.length ? `<section><h2>In practice</h2><ul class="rows" lang="${L}">${gs.map(x => line(url('tools', 'guide', x.id), x[L], x.list.length)).join('')}</ul></section>` : '')
        + names.map(t => `<section><h2>${t}</h2><ul class="rows">${cs.filter(x => (x.group || 'Calculations') === t).map(x => line(url('tools', 'calc', x.id), x.title)).join('')}</ul></section>`).join('') + '</div>' + (gs.length || cs.length ? '' : '<p class="empty">Your situations and questions appear here with your private cards.</p>' + hintSync());
    },
    card() {
      const id = route()[2], raw = list().find(i => i.id === id);
      if (!raw) { view.innerHTML = back(url('library'), 'Library') + '<p class="empty">This card is not on this device.</p>' + hintSync(); return; }
      if (Core.areaOf(raw) !== app) { history.replaceState(null, '', `#/${Core.areaOf(raw)}/card/${encodeURIComponent(id)}`); hash = location.hash; leave = null; render(); return; }
      const x = say(raw), c = CALCS.find(k => k.cards?.some(s => 's-' + s === id)), nb = near(raw), note = db.rec['note/' + id]?.v || '', src = raw[L]?.source || raw.fr?.source, run = mine().filter(i => i.theme === raw.theme), after = run.length > 1 && run[(run.findIndex(i => i.id === id) + 1) % run.length];
      view.innerHTML = back(url('library', raw.theme), Core.topic(raw.theme).name) + `<article class="full" lang="${L}"><h1>${esc(x.title)}</h1>${Works.good(raw.photo) ? photo(raw.photo, x.title) : ''}${x.sub ? `<p class="sub">${esc(x.sub)}</p>` : ''}${content(x)}</article>
        ${c ? '<section class="calc"><h2>Calculate</h2><div class="mount"></div></section>' : ''}<div lang="${L}">${tips(x)}</div>${field(raw)}
        ${nb.length ? `<section><h2>Related</h2>${rows(nb)}</section>` : ''}
        <section><h2><label for="note">My notes</label></h2><textarea id="note" rows="2" placeholder="Write what you want to remember">${esc(note)}</textarea></section>
        ${src ? `<p class="source" lang="fr">${esc(src)}</p>` : ''}${wiki(x.url)}
        ${after ? `<a class="on" lang="${L}" href="${url('card', after.id)}"><small>${tx('Read on', 'Continuer la lecture')}</small>${esc(say(after).title)}</a>` : ''}
        <div class="acts"><button id="fv">${fav(id) ? 'Remove favourite' : 'Add to favourites'}</button><button id="ed">Edit</button><button id="rm" class="danger">Delete</button></div>`;
      if (c) mountCalc($('.mount'), c);
      noteField('note/' + id);
      $('#fv').onclick = () => { change('fav/' + id, !fav(id)); $('#fv').textContent = fav(id) ? 'Remove favourite' : 'Add to favourites'; };
      $('#ed').onclick = () => edit(raw);
      $('#rm').onclick = () => { const th = raw.theme; change('item/' + id, null); go('library', th); toast('Card deleted', () => change('item/' + id, raw)); };
    },
  };
  const { CALCS } = Calc, F = { q: '' };
  let hash = location.hash, leave = null;
  // premier lancement : on choisit son app ; ensuite, Primer rouvre la dernière
  // ------------------------------------------------ l'édition du jour : une idée par écran, puis une fin
  let ed = read(EDITION), edBusy = false, edTried = '', edLast = 0, leafAt = '';
  const onEdition = () => document.body.dataset.app === 'edition';
  const keepEd = () => { try { localStorage.setItem(EDITION, JSON.stringify(ed)); } catch {} };
  // la nouvelle et l'article du jour viennent d'Internet ; une fois choisis, ils ne changent plus de la journée
  async function fillEdition() {
    if (edBusy || ed.news && ed.fact && ed.work && ed.ai) return; edBusy = true; const day = ed.day;
    const getNews = async () => {
      if (ed.news) return; await freshNews(); const l = news?.items.filter(i => i.text) || [], n = Daily.number(day);
      const order = News.TOPICS.map((t, k) => News.TOPICS[(k + n) % News.TOPICS.length].id), now = Date.now();
      return order.map(t => l.find(i => i.topic === t && now - i.at < 36 * 36e5)).find(Boolean) || l.slice().sort((x, y) => y.at - x.at)[0];
    };
    const getFact = async () => {
      if (ed.fact) return;
      try { for (let i = 0; i < 3; i++) { const t = Know.pick(facts.seen), x = await Know.get(t); if (t.fresh) facts.seen = []; facts.seen.push(t.title); if (x) { facts.past = [x, ...facts.past].slice(0, 20); try { localStorage.setItem(FACTS, JSON.stringify(facts)); } catch {} return x; } } } catch {}
    };
    const getWork = async () => ed.work ? null : Works.get(k => Daily.at(Works.LIST, day, Core.shuffled, 'work', k * 31)).catch(() => null);
    // les pages écrites par Claude arrivent le matin ; elles s'affichent sans attendre le reste
    const getBrief = async () => {
      if (ed.ai) return; const b = await Brief.get(day, { News, Daily }).catch(() => null);
      if (b && ed.day === day) { ed.ai = b; if (leafAt === 'word') leafAt = ''; keepEd(); if (onEdition() && !sheet.open) edition(); }
    };
    const [n, x, v] = await Promise.all([getNews(), getFact(), getWork(), getBrief()]); edBusy = false;
    if (ed.day !== day) return fillEdition();
    if (n) ed.news = n; if (x) ed.fact = x; if (v) ed.work = v; edTried = day; if (n || x || v) keepEd(); if (onEdition() && !sheet.open) edition();
  }
  // une photo de Wikimedia Commons, avec son auteur et sa licence
  const photo = (p, alt) => `<img class="photo" src="${esc(p.src)}" width="${+p.w}" height="${+p.h}" alt="${esc(alt)}" referrerpolicy="no-referrer" decoding="async"><p class="credit"><a href="${esc(p.page)}" target="_blank" rel="noopener noreferrer">${esc(['Photo', p.by, p.license].filter(Boolean).join(' · '))}</a></p>`;
  function leaves() {
    const day = ed.day, pick = (l, salt) => Daily.at(l, day, Core.shuffled, salt), out = [], more = (h, t) => `<p class="source"><a href="${h}">${t}</a></p>`;
    const add = (id, label, body, fig) => { const g = fig || Daily.art(id, day); out.push({ id, html: `<figure>${g.svg}${g.note ? `<figcaption>${g.note[L]}</figcaption>` : ''}</figure><div class="words"><p class="label">${label}</p>${body}</div>` }); };
    const wait = (en, fr) => edTried !== day || edBusy ? `<p class="empty" role="status">${tx('One moment…', 'Un instant…')}</p>` : `<p class="empty">${navigator.onLine ? tx(`${en} could not be loaded.`, `${fr} n’a pas pu être chargé.`) : tx(`${en} will appear here when the connection is back.`, `${fr} s’affichera ici au retour de la connexion.`)}</p><p class="source"><button class="again">${tx('Try again', 'Réessayer')}</button></p>`;
    const told = s => `<h2 class="tale">${esc(s.text[L])}</h2><p class="body"><b>${esc(s.best[L])}</b></p><p class="body">${esc(s.why[L])}</p>`;
    const ai = ed.ai, by = (en, fr) => `<p class="sub">${tx(en, fr)}</p>`, aiNote = by('Written by AI', 'Écrit par une IA');
    const word = () => { const w = ai?.word || pick(Daily.WORDS, 'word');
    add('word', tx('Word of the day', 'Le mot du jour'), `<h2 lang="en">${esc(w.id)}</h2><p class="sub"><span lang="en">/${esc(w.ipa)}/</span> · ${tx(w.kind, Daily.KINDS[w.kind])}</p><p class="body" lang="en">${esc(w.means)}</p><p class="body inf"><small>${tx('In French', 'En français')}</small><span lang="fr">${esc(w.fr)}</span></p><p class="quote" lang="en">${esc(w.ex)}</p>${L === 'fr' ? `<p class="sub" lang="fr">${esc(w.exFr)}</p>` : ''}${ai ? by('Chosen by AI', 'Choisi par une IA') : ''}`); };
    if (ai) {
      const n = ai.news, t = n[L], p = ai.pm[L], c = ai.bias[L];
      add('news', News.TOPICS.find(x => x.id === n.topic).name[L], `<h2 class="tale">${esc(t.title)}</h2><p class="body">${esc(t.text)}</p><p class="body"><b>${tx('Why it matters at work.', 'Pourquoi cela compte au travail.')}</b> ${esc(t.why)}</p>${by('Written by AI from ' + esc(n.source), 'Écrit par une IA d’après ' + esc(n.source))}<p class="source"><a href="${esc(n.url)}" target="_blank" rel="noopener noreferrer">${tx('Read the article', 'Lire l’article')}</a> <a href="#/news/today">${tx('All the news', 'Toutes les nouvelles')}</a></p>`);
      add('pm', tx('On a project', 'Sur un projet'), `<h2 class="tale">${esc(p.title)}</h2><p class="body"><b>${esc(p.best)}</b></p><p class="body">${esc(p.why)}</p>${aiNote}`);
      add('bias', tx('A trap for the mind', 'Un piège de l’esprit'), `<h2 class="tale">${esc(c.text)}</h2><p class="body"><b>${esc(c.name)}.</b> ${esc(c.why)}</p>${aiNote}`);
    }
    word();
    if (!ai) {
    const n = ed.news; add('news', n ? News.TOPICS.find(t => t.id === n.topic)?.name[L] || 'News' : tx('News', 'Actualité'), n ? `<h2 class="tale" lang="en">${esc(n.title)}</h2><p class="body" lang="en">${esc(n.text)}</p><p class="sub">${esc(n.source)} · ${ago(n.at)}</p><p class="source"><a href="${esc(n.url)}" target="_blank" rel="noopener noreferrer">${tx('Read the article', 'Lire l’article')}</a> <a href="#/news/today">${tx('All the news', 'Toutes les nouvelles')}</a></p>` : wait('The news', 'Le fil d’actualité'));
    const pool = [...People.ACTS, ...inArea('pm').filter(x => x.type !== 'formule' && !x.formula)], p = pick(pool, 'pm');
    if (p) { const x = p.best ? null : say(p); add('pm', tx('On a project', 'Sur un projet'), x ? `<h2>${esc(x.title)}</h2><p class="body">${esc(x.body)}</p>${more('#/pm/card/' + encodeURIComponent(p.id), tx('Open the card', 'Ouvrir la fiche'))}` : told(p) + more('#/pm/today/' + p.guide, tx('See this phase of a project', 'Voir cette phase du projet'))); }
    const s = pick(scenarios(), 'bias'), c = s && list().find(x => x.id === s.card);
    if (c) { const t = s[L] || s.en; add('bias', tx('A trap for the mind', 'Un piège de l’esprit'), `<h2 class="tale">${esc(t.text)}</h2><p class="body"><b>${esc(say(c).title)}.</b> ${esc(t.why)}</p>${more('#/bias/card/' + encodeURIComponent(c.id), tx('Read about this bias', 'Lire sur ce biais'))}`); }
    }
    const q = pick(People.SCENES, 'people'); add('people', tx('With people', 'Avec les gens'), told(q) + more('#/people/library/' + q.guide, tx('Read the guide: ', 'Lire le guide : ') + esc(People.TALKS.find(t => t.id === q.guide).name[L])));
    const b = pick(Books, 'book'), bk = b[L]; add('book', tx('Book of the day', 'Le livre du jour'), `<h2 class="tale"${L === 'fr' && bk.own ? ' lang="en"' : ''}>${esc(bk.title)}</h2><p class="sub">${esc(b.by)} · ${L === 'fr' && b.year === '2nd century' ? 'IIe siècle' : esc(b.year)}${L === 'fr' && !bk.own && b.en.title !== bk.title ? `<br><span lang="en">${esc(b.en.title)}</span>` : ''}</p><p class="body">${esc(bk.idea)}</p><p class="quote">${esc(bk.keep)}</p><p class="source"><a href="https://openlibrary.org/search?${esc(new URLSearchParams({ q: b.en.title + ' ' + b.by.split(',')[0] }))}" target="_blank" rel="noopener noreferrer">${tx('Find this book', 'Trouver ce livre')}</a></p>`);
    const o = ed.work, ow = o && say(o); add('work', tx('Structure of the day', 'L’ouvrage du jour'), o ? `<div lang="${o[L] ? L : 'en'}"><h2>${esc(ow.title)}</h2><p class="body">${esc(ow.body)}</p></div>${wiki(ow.url)}<p class="source">${list().some(i => i.id === o.id) ? `<a href="#/hard/card/${encodeURIComponent(o.id)}">${tx('Kept in Hard skills', 'Gardé dans Hard skills')}</a>` : `<button id="keep-work">${tx('Keep this page', 'Garder cette page')}</button>`}</p>` : wait('The structure of the day', 'L’ouvrage du jour'), o && Works.good(o.photo) ? { svg: photo(o.photo, ow.title) } : null);
    const k = ed.fact && say(ed.fact); add('fact', tx('Did you know', 'Le savais-tu'), k ? `<div lang="${ed.fact[L] ? L : 'en'}"><h2>${esc(k.title)}</h2><p class="body">${esc(k.body)}</p></div>${wiki(k.url)}` : wait('The discovery of the day', 'L’article du jour'), { svg: Know.rosette(ed.fact?.theme || '', ed.fact?.en.title || day).replace('class="rosette"', 'class="art round"') });
    out.push({ id: 'end', html: `<div class="words end-page"><h2>${tx('That is all for today.', 'C’est tout pour aujourd’hui.')}</h2><p class="body">${tx('The next edition comes tomorrow.', 'La prochaine édition arrive demain.')}</p><p class="source"><a href="#/index">${tx('Browse everything', 'Tout parcourir')}</a></p></div>` });
    return out;
  }
  function edition() {
    const day = dayOf(); if (ed?.day !== day) { ed = { day, news: null, fact: null, work: null }; leafAt = ''; }
    const l = leaves(), keep = Object.fromEntries([...document.querySelectorAll('.page')].map(p => [p.dataset.page, p.scrollTop]));
    view.innerHTML = `<h1 class="hide">Primer, ${new Date().toLocaleDateString(tx('en-GB', 'fr-FR'), { weekday: 'long', day: 'numeric', month: 'long' })}</h1><div class="pages" lang="${L}">${l.map(x => `<section class="page" data-page="${x.id}"><div class="sheet">${x.html}</div></section>`).join('')}</div>
      <div class="foot"><span class="ticks" aria-hidden="true">${l.map(() => '<i></i>').join('')}</span><button id="prev">${tx('Back', 'Retour')}</button><button id="fwd">${tx('Next', 'Suite')}</button></div>`;
    for (const b of document.querySelectorAll('.again')) b.onclick = () => { edLast = Date.now(); newsAt = 0; fillEdition(); edition(); };
    const pic = $('.page .photo'); if (pic) pic.onerror = () => { pic.closest('figure').innerHTML = Daily.art('work', day).svg; };
    if ($('#keep-work')) $('#keep-work').onclick = () => { change('item/' + ed.work.id, ed.work); edition(); toast(tx('Kept in Hard skills', 'Gardé dans Hard skills')); };
    const box = $('.pages'), pages = [...box.children], ticks = [...document.querySelectorAll('.ticks i')];
    for (const p of pages) p.scrollTop = keep[p.dataset.page] || 0;
    const here = () => Math.min(pages.length - 1, Math.max(0, Math.round(box.scrollLeft / (box.clientWidth || 1))));
    const mark = () => { const k = here(); leafAt = pages[k].dataset.page; ticks.forEach((t, i) => t.classList.toggle('now', i === k)); $('#prev').disabled = !k; $('#fwd').disabled = k === pages.length - 1; pages.forEach((p, i) => { p.inert = i !== k; }); };
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, to = k => box.scrollTo({ left: k * box.clientWidth, behavior: calm ? 'auto' : 'smooth' });
    box.scrollLeft = Math.max(0, l.findIndex(x => x.id === leafAt)) * box.clientWidth; mark();
    let w; box.onscroll = () => { clearTimeout(w); w = setTimeout(mark, 60); };
    $('#prev').onclick = () => to(here() - 1); $('#fwd').onclick = () => to(here() + 1);
    const keys = e => { if (sheet.open || !onEdition()) return; if (e.key === 'ArrowRight') to(Math.min(pages.length - 1, here() + 1)); else if (e.key === 'ArrowLeft') to(Math.max(0, here() - 1)); }, size = () => { const k = Math.max(0, pages.findIndex(p => p.dataset.page === leafAt)); box.scrollLeft = k * box.clientWidth; };
    window.onkeydown = keys; window.onresize = size;
    leave = () => { clearTimeout(w); window.onkeydown = window.onresize = null; };
    if (!ed.news || !ed.fact || !ed.work || !ed.ai) { if (edTried !== day || navigator.onLine && Date.now() - edLast > 6e4) { edLast = Date.now(); fillEdition(); } }
  }
  // tout le reste, sur une seule page
  function index() {
    const l = (h, t, d) => `<li><a href="${h}"><b>${t}</b><span>${d}</span></a></li>`;
    view.innerHTML = `<h1 class="date">Index</h1><ul class="index">${l('#/edition', tx('Today’s edition', 'L’édition du jour'), tx('A few minutes of reading', 'Quelques minutes de lecture'))}</ul>
      <section><h2>Soft skills</h2><ul class="index">${l('#/pm/today', NAMES.pm, tx('My project, and how to run it', 'Mon projet, et comment le mener'))}${l('#/bias/today', NAMES.bias, tx('The traps of reasoning', 'Les pièges du raisonnement'))}${l('#/people/today', NAMES.people, tx('Difficult conversations', 'Les conversations difficiles'))}${l('#/know/today', NAMES.know, tx('An article at random', 'Un article au hasard'))}${l('#/news/today', NAMES.news, tx('Politics, economy, business, regulation', 'Politique, économie, entreprises, réglementation'))}</ul></section>
      <section><h2>Hard skills</h2><ul class="index">${l('#/hard/today', tx('Formulas and calculators', 'Formules et calculs'), tx('Engineering', 'Ingénierie'))}</ul></section>
      <div class="acts"><a class="btn" href="#/bias/tools/journal">${tx('My decisions', 'Mes décisions')}</a><button id="idx-add">${tx('Add a card', 'Ajouter une fiche')}</button><button data-sync>${cfg ? tx('Sync settings', 'Synchronisation') : tx('Connect this device', 'Connecter cet appareil')}</button></div>`;
    $('#idx-add').onclick = () => edit();
  }
  function render() {
    leave?.(); leave = null;
    const [a, ...rest] = route();
    if (a === 'soft') { history.replaceState(null, '', '#/' + [softHome(), ...rest].map(encodeURIComponent).join('/')); hash = location.hash; render(); return; } // anciennes adresses
    if (Object.hasOwn(NAMES, a)) { if (a !== app) { app = a; } if (isSoft(app)) try { localStorage.setItem(SOFT, JSON.stringify(app)); } catch {} }
    else {
      // l'app s'ouvre toujours sur l'édition du jour
      if (a !== 'index') { if (a !== 'edition') { history.replaceState(null, '', '#/edition'); hash = location.hash; } }
      app = ''; document.body.dataset.app = a === 'index' ? 'index' : 'edition'; document.title = 'Primer'; $('meta[name=theme-color]').content = '#e5dbca';
      $('nav').innerHTML = $('#side').innerHTML = ''; $('#all').textContent = 'Index'; if (a === 'index') index(); else edition(); return;
    }
    if (!Object.hasOwn(PAGES, section()) || section() === 'tools' && ['people', 'know', 'news'].includes(app)) { history.replaceState(null, '', url('today')); hash = location.hash; } // rubrique absente de ce volet
    document.body.dataset.app = isSoft(app) ? 'soft' : 'hard'; document.title = 'Primer · ' + NAMES[app]; $('meta[name=theme-color]').content = app === 'hard' ? '#d8d1c4' : '#e5dbca';
    const s = Object.hasOwn(PAGES, section()) ? section() : 'today'; PAGES[s]();
    const here = s === 'card' ? 'library' : s;
    $('nav').innerHTML = [['today', app === 'pm' ? 'Project' : 'Today'], ['library', app === 'people' ? 'Conversations' : app === 'news' ? 'Topics' : 'Library'], ['tools', 'Tools']].filter(([k]) => k !== 'tools' || !['people', 'know', 'news'].includes(app)).map(([k, t]) => `<a href="${url(k)}"${k === here ? ' aria-current="page"' : ''}>${t}</a>`).join('');
    $('#all').textContent = NAMES[app];
    $('#side').innerHTML = isSoft(app) ? SOFTS.map(k => `<a href="#/${k}/${here}"${k === app ? ' aria-current="true"' : ''}>${NAMES[k]}</a>`).join('') : '';
  }

  // ------------------------------------------------ saisie et synchro : dans un panneau
  const open = html => { sheet.innerHTML = html; if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; };
  const shut = () => sheet.close();
  function edit(x) {
    const v = x ? say(x) : { type: app === 'bias' ? 'biais' : 'definition', theme: section() === 'library' ? route()[2] || '' : '', title: '', sub: '', formula: '', body: '', example: '' };
    open(`<form id="fm" novalidate><div class="top"><h2>${x ? 'Edit card' : 'New card'}</h2><button type="button" class="quiet" data-x>Close</button></div><p class="sub">${x && !x[L] ? `Not translated yet. Write the ${L === 'fr' ? 'French' : 'English'} version here.` : `Text in ${L === 'fr' ? 'French' : 'English'}. Switch language to write the other version.`}</p>
      <div class="two"><label>Type<select name="type">${Object.entries(TYPES).map(([k, t]) => `<option value="${k}"${k === v.type ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
      <label>Section<select name="area">${Object.entries(NAMES).filter(([k]) => !['people', 'news'].includes(k)).map(([k, t]) => `<option value="${k}"${k === (x ? Core.areaOf(x) : ['people', 'news'].includes(app) ? 'pm' : app || 'pm') ? ' selected' : ''}>${t}</option>`).join('')}</select></label></div>
      <label>Topic<input name="theme" list="ths" value="${esc(v.theme)}" placeholder="PMP, Excel, English…"><datalist id="ths">${themes().map(t => `<option value="${esc(t)}">`).join('')}</datalist></label>
      <label>Title<input name="title" value="${esc(v.title)}"></label><label>Abbreviation or translation<input name="sub" value="${esc(v.sub)}"></label>
      <label id="lf">Formula<input name="formula" value="${esc(v.formula)}" placeholder="CPI = EV / AC" autocapitalize="off" autocorrect="off" spellcheck="false"><output class="big-f"></output></label>
      <label>Explanation<textarea name="body" rows="4">${esc(v.body)}</textarea></label><label>Example<textarea name="example" rows="2">${esc(v.example)}</textarea></label>
      <p class="err" role="alert"></p><div class="acts"><button class="main">Save</button></div></form>`);
    const f = $('#fm'), el = f.elements, live = () => { $('#lf').hidden = el.type.value !== 'formule'; $('output', f).innerHTML = formula(el.formula.value); };
    f.oninput = live; live(); if (!x) el.title.focus();
    f.onsubmit = e => {
      e.preventDefault();
      const n = Object.fromEntries(['type', 'area', 'theme', 'title', 'sub', 'formula', 'body', 'example'].map(k => [k, el[k].value.trim()]));
      if (n.type !== 'formule') n.formula = ''; n.theme ||= 'Other';
      if (!n.title) { $('.err', f).textContent = 'Give the card a title.'; el.title.focus(); return; }
      if (!n.body && !n.formula && !n.sub) { $('.err', f).textContent = 'Add a formula, a translation or an explanation.'; return; }
      const id = x?.id || (crypto.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2));
      const { type, area, theme, ...words } = n, skill = isSoft(area) ? 'soft' : 'hard';
      change('item/' + id, { ...(x?.en && { en: x.en }), ...(x?.fr && { fr: x.fr }), ...(x?.code && { code: x.code }), id, type, skill, area, theme, [L]: { ...x?.[L], ...words } }); shut(); app = area; go('card', id); toast('Card saved');
    };
  }
  function settings() {
    if (cfg) {
      open(`<div class="top"><h2>Sync</h2><button class="quiet" data-x>Close</button></div><p>Repository: <b>${esc(cfg.repo)}</b></p><p class="${error ? 'err' : ''}">${esc(error || (last ? 'Last sync at ' + new Date(last).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : 'Not synced yet'))}</p>
        <div class="acts"><button class="main" id="now">Sync now</button><button id="off" class="danger">Disconnect this device</button></div><p class="sub">Disconnecting removes the key from this device. Your cards stay on it.</p>`);
      $('#now').onclick = async () => { $('#now').disabled = true; packsAt = 0; await sync(); if ($('#now')) settings(); };
      $('#off').onclick = () => { localStorage.removeItem(CFG); cfg = null; state = 'off'; error = ''; paint(); shut(); };
      return;
    }
    open(`<form id="cf" novalidate><div class="top"><h2>Sync iPhone and computer</h2><button type="button" class="quiet" data-x>Close</button></div><p>Your cards are saved in a private GitHub repository. Set this up once on each device.</p>
      <label>Private repository<input name="repo" placeholder="account/primer-data" autocapitalize="none" autocorrect="off" spellcheck="false"></label><label>GitHub key<input name="token" type="password" placeholder="github_pat_…" autocomplete="off"></label>
      <p class="sub">The key stays on this device. Give it access to this one repository only, with “Contents: read and write”.</p><p class="err" role="alert"></p><div class="acts"><button class="main">Connect</button></div></form>`);
    const f = $('#cf');
    f.onsubmit = async e => {
      e.preventDefault();
      const err = $('.err', f), b = $('.main', f), repo = f.elements.repo.value.trim().replace(/^https:\/\/github\.com\//, '').replace(/(\.git)?\/*$/, ''), token = f.elements.token.value.trim();
      if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) { err.textContent = 'Write the repository as account/name.'; return; }
      if (!token) { err.textContent = 'Paste your GitHub key.'; return; }
      b.disabled = true; err.textContent = '';
      try {
        const r = new Sync.Remote({ repo, token });
        if (!(await r.info()).private) throw new Error('This repository is public. Choose a private one.');
        await Sync.run(r, store); packsAt = 0; await getPacks(r);
        cfg = { repo, token }; localStorage.setItem(CFG, JSON.stringify(cfg)); navigator.storage?.persist?.();
        state = 'ok'; error = ''; last = Date.now(); paint(); shut(); render(); toast('Device connected');
      } catch (x) { err.textContent = x.message; b.disabled = false; }
    };
  }

  // ------------------------------------------------ démarrage
  $('#lang').innerHTML = langs();
  // en arrière, on retrouve la page où on l'avait laissée ; par un lien, on arrive en haut
  const spots = {}; let linked = false;
  history.scrollRestoration = 'manual';
  addEventListener('scroll', () => { if (hash === location.hash) spots[hash] = scrollY; }, { passive: true });
  document.addEventListener('click', e => { const t = e.target, g = t.closest('[data-lang]'); if (g) return speak(g.dataset.lang); if (t.closest('a[href^="#"]')) linked = !t.closest('.back'); if (t.closest('[data-sync]')) settings(); if (t.closest('[data-x]')) shut(); });
  $('#add').onclick = () => edit(); $('#sync').onclick = settings;
  addEventListener('hashchange', () => { if (sheet.open) shut(); hash = location.hash; const y = linked ? 0 : spots[hash] || 0; linked = false; render(); scrollTo(0, y); });
  addEventListener('storage', e => { if (e.key === DATA) { const d = read(DATA); if (Core.isData(d)) { db = Core.merge(db, d); refresh(); } } });
  addEventListener('online', () => { edLast = 0; newsAt = 0; if (onEdition() && !sheet.open) edition(); sync(); });
  addEventListener('pagehide', () => leave?.());
  let shown = dayOf();
  document.addEventListener('visibilitychange', () => { if (document.hidden) { leave?.(); return; } if (dayOf() !== shown) { shown = dayOf(); refresh(); } tick(); sync(); });
  setInterval(tick, 15e3);
  setInterval(() => { if (!document.hidden) sync(); }, 60e3);
  render(); paint(); sync();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
