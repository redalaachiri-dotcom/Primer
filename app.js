'use strict';
(() => {
  const { esc, formula, dayOf } = Core, $ = (s, r = document) => r.querySelector(s);
  const TYPES = { formule: 'Formula', definition: 'Definition', vocabulaire: 'Vocabulary', memo: 'Memo', biais: 'Bias or law' };
  const DATA = 'primer.data', CFG = 'primer.github', LANG = 'primer.lang', PACKS = 'primer.packs';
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
    if (sheet.open && shownId) show(shownId);
    $(`${sheet.open ? '#sheet' : '#lang'} [data-lang]`)?.focus();
  }
  // fiches venues du dépôt privé, gardées sur l'appareil pour le hors connexion
  let packs = read(PACKS) || {}, packsAt = 0, base;
  const gather = () => { base = { ...SEEDS }; for (const p of Object.values(packs)) if (Core.isPack(p?.pack)) for (const x of p.pack.items) base[x.id] = x; };
  const guides = () => Object.values(packs).flatMap(p => Core.isPack(p?.pack) ? p.pack.guides || [] : []);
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
  const refresh = () => { if (!sheet.open && !document.activeElement?.matches('input, select, textarea') && page() !== 'review') render(); };

  // ------------------------------------------------ morceaux communs
  const tag = x => `<span class="tag ${esc(x.type)}">${TYPES[x.type] || 'Card'}</span>`;
  const row = i => { const x = say(i); return `<li><button class="row" data-open="${esc(x.id)}"><span class="t"><b>${esc(x.title)}</b></span>${x.formula ? `<span class="f">${formula(x.formula)}</span>` : `<span class="d">${esc(x.sub || i.code || TYPES[x.type] || '')}</span>`}</button></li>`; };
  const rows = l => `<ul class="rows" lang="${L}">${l.map(row).join('')}</ul>`;
  const content = x => `${x.formula ? `<div class="big-f">${formula(x.formula)}</div>` : ''}${x.body ? `<p class="body">${esc(x.body)}</p>` : ''}${x.example ? `<p class="ex"><b>${L === 'fr' ? 'Exemple' : 'Example'}</b> ${esc(x.example)}</p>` : ''}`;
  const pairs = (t, l) => l?.length ? `<section class="pairs"><h3>${t}</h3><dl>${l.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl></section>` : '';
  const tips = x => pairs(L === 'fr' ? 'Comment s’en protéger' : 'How to guard against it', x.tips);
  // cas de chantier et réflexes : dans la langue affichée, sinon en français et signalés comme tels
  function field(raw) {
    const x = raw[L]?.cases || raw[L]?.reflex ? raw[L] : raw.fr; if (!x?.cases && !x?.reflex) return '';
    const fr = x === raw.fr, far = fr && L === 'en', c = x.cases;
    return `<div lang="${fr ? 'fr' : 'en'}">${c?.length ? `<section class="cases"><h3>${far ? 'On a project, in French' : fr ? 'Sur un projet' : 'On a project'}</h3><table><thead><tr>${c[0].map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${c.slice(1).map(r => `<tr>${r.map(d => `<td>${esc(d)}</td>`).join('')}</tr>`).join('')}</tbody></table></section>` : ''}${pairs(far ? 'Reflexes, in French' : fr ? 'Réflexes' : 'Reflexes', x.reflex)}${x.source ? `<p class="source">${esc(x.source)}</p>` : ''}</div>`;
  }
  let tt;
  function toast(msg, undo) {
    const t = $('#toast'); t.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button>Undo</button>' : ''}`; t.className = 'on';
    if (undo) $('button', t).onclick = () => { undo(); t.className = ''; render(); };
    clearTimeout(tt); tt = setTimeout(() => { t.className = ''; }, undo ? 7000 : 4000);
  }

  // ------------------------------------------------ pages
  const route = () => location.hash.slice(2).split('/').map(s => { try { return decodeURIComponent(s); } catch { return s; } }), page = () => route()[0] || 'today';
  const PAGES = {
    today() {
      const day = dayOf(), l = list(), pick = Core.shuffled(l, 'jour' + day), x = pick[0] && say(pick[0]), n = Core.due(l, db, day).length, favs = l.filter(i => fav(i.id));
      const date = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
      view.innerHTML = `<h1 class="date">${date}</h1>` + (x ? `
        <article class="hero" lang="${L}"><div class="meta">${tag(x)}<span>${esc(x.theme)}</span></div><h2>${esc(x.title)}</h2>${x.sub ? `<p class="sub">${esc(x.sub)}</p>` : ''}${content(x)}<button class="quiet" data-open="${esc(x.id)}">Open card</button></article>
        <section class="todo"><div><h2>${n ? `${n} card${n > 1 ? 's' : ''} to review` : 'Review done'}</h2><p>${n ? 'It only takes a few minutes.' : 'The next cards will come back at the right time.'}</p></div>${n ? '<a class="btn main" href="#/review">Start</a>' : ''}</section>
        <section><h2>Also today</h2>${rows(pick.slice(1, 4))}</section>
        ${favs.length ? `<section><h2>Favourites</h2>${rows(favs)}</section>` : ''}` : '<p class="empty">No cards yet. Add the first one.</p>');
    },
    // #/cards/soft · #/cards/soft/t/<thème> · #/cards/soft/g/<guide>[/<n>]
    cards() {
      const [, sk, kind, key, n] = route(); F.skill = sk === 'hard' || sk === 'soft' ? sk : F.skill; F.th = '';
      const base = '#/cards/' + F.skill, all = list(), back = (h, t) => `<a class="btn back" href="${h}">← ${t}</a>`, home = F.skill === 'soft' ? 'Soft skills' : 'Hard skills';
      const line = (h, t, c) => `<li><a class="row" href="${h}"><b>${esc(t)}</b><span class="d">${c}</span></a></li>`;
      if (kind === 't') {
        const l = all.filter(x => x.theme === key && Core.skillOf(x) === F.skill); F.th = key || '';
        view.innerHTML = back(base, home) + `<h1>${esc(Core.topic(key || ' ').name)}</h1>` + (l.length ? rows(l) : '<p class="empty">No cards here any more.</p>'); return;
      }
      const g = kind === 'g' && guides().find(x => x.id === key), of = ids => ids.map(id => all.find(x => x.id === id)).filter(Boolean);
      if (g && g.list[n]) { view.innerHTML = back(`${base}/g/${g.id}`, esc(g[L])) + `<h1 lang="${L}">${esc(g.list[n][L])}</h1>` + rows(of(g.list[n].cards)); return; }
      if (g) {
        view.innerHTML = back(base, home) + `<h1 lang="${L}">${esc(g[L])}</h1>` + (g.open
          ? `<ol class="ask" lang="${L}">${g.list.map(q => `<li><p>${esc(q[L])}</p><div>${of(q.cards).map(x => `<button data-open="${esc(x.id)}">${esc(say(x).title)}</button>`).join('')}</div></li>`).join('')}</ol>`
          : `<ul class="rows" lang="${L}">${g.list.map((q, i) => line(`${base}/g/${g.id}/${i}`, q[L], of(q.cards).length)).join('')}</ul>`); return;
      }
      const mine = all.filter(x => Core.skillOf(x) === F.skill), types = Object.keys(TYPES).filter(t => mine.some(x => x.type === t));
      if (F.ty !== 'fav' && !types.includes(F.ty)) F.ty = '';
      view.innerHTML = `<h1 class="tabs"><a href="#/cards/soft"${F.skill === 'soft' ? ' aria-current="page"' : ''}>Soft skills</a><a href="#/cards/hard"${F.skill === 'hard' ? ' aria-current="page"' : ''}>Hard skills</a></h1>
        <div class="filters"><input type="search" id="q" placeholder="Search all cards" aria-label="Search" value="${esc(F.q)}"></div>
        <div class="refine"><div class="chips" role="group" aria-label="Type">${[['', 'All'], ...types.map(t => [t, TYPES[t]]), ['fav', 'Favourites']].map(([k, v]) => `<button data-ty="${k}" aria-pressed="${k === F.ty}">${v}</button>`).join('')}</div></div><div id="res"></div>`;
      const draw = () => {
        let h = '';
        if (F.q.trim()) { const l = Core.search(all, F.q); h = l.length ? rows(l) : '<p class="empty">No card matches. Try another word, or add it.</p>'; }
        else if (F.ty) { const l = mine.filter(x => F.ty === 'fav' ? fav(x.id) : x.type === F.ty); h = l.length ? rows(l) : '<p class="empty">No card here yet.</p>'; }
        else {
          if (F.skill === 'soft' && guides().length) h += `<section><h2>In practice</h2><ul class="rows" lang="${L}">${guides().map(x => line(`${base}/g/${x.id}`, x[L], x.list.length)).join('')}</ul></section>`;
          const by = new Map(); for (const t of new Set(mine.map(x => x.theme))) { const c = Core.topic(t); by.set(c.group, [...(by.get(c.group) || []), [c.name, t]]); }
          for (const [name, l] of [...by].sort((a, b) => a[0] === '' ? 1 : b[0] === '' ? -1 : a[0].localeCompare(b[0], 'en')))
            h += `<section><h2>${esc(name || (by.size > 1 ? 'Other' : 'Topics'))}</h2><ul class="rows">${l.sort((a, b) => a[0].localeCompare(b[0], 'en')).map(([n, t]) => line(`${base}/t/${encodeURIComponent(t)}`, n, mine.filter(x => x.theme === t).length)).join('')}</ul></section>`;
          if (!mine.length) h = '<p class="empty">No cards yet. Add the first one.</p>';
          if (!cfg) h += '<p class="empty hint">The cards kept in your private repository appear here once Sync is connected.</p>';
        }
        $('.refine').hidden = !!F.q.trim(); $('#res').innerHTML = h;
      };
      $('#q').oninput = e => { F.q = e.target.value; draw(); };
      $('.chips').onclick = e => { const b = e.target.closest('button'); if (!b) return; F.ty = b.dataset.ty; for (const o of $('.chips').children) o.setAttribute('aria-pressed', o === b); draw(); };
      draw();
    },
    review() {
      const day = dayOf(), q = Core.due(list(), db, day), raw = q.find(i => i.id === asked) || q.find(i => i.id !== lastSeen) || q[0], x = raw && say(raw);
      if (!x) { view.innerHTML = `<h1>Review</h1><div class="done"><h2>All done for today</h2><p>A card you know comes back after 1, 3, 7, 14, 30, then 60 days.</p><a class="btn" href="#/cards">Browse cards</a></div>`; return; }
      view.innerHTML = `<h1>Review</h1><p class="count">${q.length} left</p>
        <article class="card" lang="${L}"><div class="meta">${tag(x)}<span>${esc(x.theme)}</span></div><h2>${esc(x.title)}</h2>${x.type !== 'vocabulaire' && x.sub ? `<p class="sub">${esc(x.sub)}</p>` : ''}
        <div id="ans" hidden>${x.type === 'vocabulaire' && x.sub ? `<p class="trad">${esc(x.sub)}</p>` : ''}${content(x)}${tips(x)}</div></article>
        <div class="acts"><button class="main" id="show">Show answer</button></div>`;
      if (asked !== x.id) { asked = x.id; revealed = false; }
      const reveal = () => {
        revealed = true; $('#ans').hidden = false;
        $('.acts').innerHTML = '<button id="no">Review again</button><button class="main" id="yes">I knew it</button>';
        const mark = ok => { const r = Core.grade(db.rec['rev/' + x.id]?.v, ok, day); lastSeen = x.id; asked = ''; change('rev/' + x.id, r); render(); $('#show')?.focus(); };
        $('#no').onclick = () => mark(false); $('#yes').onclick = () => mark(true); $('#yes').focus({ preventScroll: true });
      };
      $('#show').onclick = reveal; if (revealed) reveal();
    },
    calc() {
      const field = (k, l, s) => `<label>${l}<small>${s}</small><input inputmode="decimal" data-c="${k}" value="${esc(C[k])}"></label>`;
      view.innerHTML = `<h1>Calculate</h1>
        <section class="calc"><h2>Earned value</h2><div class="in">${field('bac', 'BAC', 'Total budget')}${field('pv', 'PV', 'Planned value')}${field('ev', 'EV', 'Earned value')}${field('ac', 'AC', 'Actual cost')}</div><div id="o1" aria-live="polite"></div></section>
        <section class="calc"><h2>Three-point estimate</h2><div class="in three">${field('o', 'O', 'Optimistic')}${field('m', 'M', 'Most likely')}${field('p', 'P', 'Pessimistic')}</div><div id="o2" aria-live="polite"></div></section>
        <section class="calc"><h2>Communication channels</h2><div class="in one">${field('n', 'n', 'People, including you')}</div><div id="o3" aria-live="polite"></div></section>`;
      const fm = (v, d = 0) => v == null ? '–' : v.toLocaleString('en-GB', { minimumFractionDigits: d, maximumFractionDigits: Math.max(d, 2) });
      const out = l => `<dl class="out">${l.map(([k, v, note, tone = '']) => `<div class="${tone}"><dt>${k}</dt><dd>${v}</dd><dd class="n">${note}</dd></div>`).join('')}</dl>`;
      const need = t => `<p class="empty">${t}</p>`;
      const draw = () => {
        const v = Object.fromEntries(Object.keys(C).map(k => [k, Core.number(C[k])])), ok = (...k) => k.every(i => v[i] != null && v[i] >= 0);
        if (!ok('bac', 'pv', 'ev', 'ac')) $('#o1').innerHTML = need('Fill in all four fields with positive numbers.');
        else {
          const r = Core.evm(v), c = r.cv < 0 ? 'bad' : 'good', s = r.sv < 0 ? 'bad' : 'good';
          const cost = r.cv < 0 ? 'Over budget' : r.cv ? 'Under budget' : 'On budget', time = r.sv < 0 ? 'Behind schedule' : r.sv ? 'Ahead of schedule' : 'On schedule';
          $('#o1').innerHTML = `<p class="verdict">${cost}, ${time.toLowerCase()}</p>` + out([['CV', fm(r.cv), cost, c], ['SV', fm(r.sv), time, s], ['CPI', fm(r.cpi, 2), 'EV / AC', r.cpi == null ? '' : c], ['SPI', fm(r.spi, 2), 'EV / PV', r.spi == null ? '' : s], ['EAC', fm(r.eac), 'Estimated final cost'], ['ETC', fm(r.etc), 'Left to spend'], ['VAC', fm(r.vac), 'Variance at the end', r.vac == null ? '' : r.vac < 0 ? 'bad' : 'good'], ['TCPI', fm(r.tcpi, 2), r.tcpi == null ? 'Budget already spent' : 'Needed on the rest']]);
        }
        if (!ok('o', 'm', 'p') || v.o > v.m || v.m > v.p) $('#o2').innerHTML = need('O ≤ M ≤ P is required.');
        else { const r = Core.pert(v); $('#o2').innerHTML = out([['PERT', fm(r.e), '(O + 4M + P) / 6'], ['Std deviation', fm(r.sd), '(P − O) / 6'], ['Triangular', fm(r.tri), '(O + M + P) / 3']]); }
        $('#o3').innerHTML = ok('n') && Number.isInteger(v.n) ? out([['Channels', fm(v.n * (v.n - 1) / 2), 'n × (n − 1) / 2']]) : need('Enter a whole number of people.');
      };
      view.oninput = e => { const k = e.target.dataset.c; if (k) { C[k] = e.target.value; draw(); } };
      draw();
    },
  };
  const F = { q: '', th: '', ty: '', skill: 'soft' }, C = { bac: '100,000', pv: '50,000', ev: '40,000', ac: '50,000', o: '4', m: '6', p: '14', n: '10' };
  let lastSeen = '', asked = '', revealed = false, shownId = '';
  function render() {
    view.oninput = null;
    const p = PAGES[page()] ? page() : 'today'; PAGES[p]();
    for (const a of document.querySelectorAll('nav a')) a.hash === '#/' + p ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  }

  // ------------------------------------------------ fiche, saisie, synchro : dans un panneau
  const open = html => { sheet.innerHTML = html; if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; };
  const shut = () => sheet.close();
  function show(id) {
    const raw = list().find(i => i.id === id); if (!raw) return;
    const x = say(raw); shownId = id;
    open(`<div class="top"><div class="meta">${tag(x)}<span>${esc(x.theme)}</span></div><div class="lang">${langs()}</div><button class="quiet" data-x>Close</button></div><h2>${esc(x.title)}</h2>${x.sub ? `<p class="sub">${esc(x.sub)}</p>` : ''}${content(x)}${tips(x)}${field(raw)}
      <div class="acts"><button id="fv" aria-pressed="${fav(id)}">${fav(id) ? 'Remove favourite' : 'Add to favourites'}</button><button id="ed">Edit</button><button id="rm" class="danger">Delete</button></div>`);
    $('#fv').onclick = () => { change('fav/' + id, !fav(id)); render(); show(id); };
    $('#ed').onclick = () => edit(raw);
    $('#rm').onclick = () => { change('item/' + id, null); shut(); render(); toast('Card deleted', () => change('item/' + id, raw)); };
  }
  function edit(x) {
    shownId = '';
    const v = x ? say(x) : { type: 'definition', theme: F.th || '', title: '', sub: '', formula: '', body: '', example: '' };
    open(`<form id="fm" novalidate><div class="top"><h2>${x ? 'Edit card' : 'New card'}</h2><button type="button" class="quiet" data-x>Close</button></div><p class="sub">${x && !x[L] ? `Not translated yet. Write the ${L === 'fr' ? 'French' : 'English'} version here.` : `Text in ${L === 'fr' ? 'French' : 'English'}. Switch language to write the other version.`}</p>
      <div class="two"><label>Type<select name="type">${Object.entries(TYPES).map(([k, t]) => `<option value="${k}"${k === v.type ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
      <label>Skill<select name="skill">${[['soft', 'Soft skill'], ['hard', 'Hard skill']].map(([k, t]) => `<option value="${k}"${k === (x ? Core.skillOf(x) : F.skill) ? ' selected' : ''}>${t}</option>`).join('')}</select></label></div>
      <label>Topic<input name="theme" list="ths" value="${esc(v.theme)}" placeholder="PMP, Excel, English…"><datalist id="ths">${themes().map(t => `<option value="${esc(t)}">`).join('')}</datalist></label>
      <label>Title<input name="title" value="${esc(v.title)}"></label><label>Abbreviation or translation<input name="sub" value="${esc(v.sub)}"></label>
      <label id="lf">Formula<input name="formula" value="${esc(v.formula)}" placeholder="CPI = EV / AC" autocapitalize="off" autocorrect="off" spellcheck="false"><output class="big-f"></output></label>
      <label>Explanation<textarea name="body" rows="4">${esc(v.body)}</textarea></label><label>Example<textarea name="example" rows="2">${esc(v.example)}</textarea></label>
      <p class="err" role="alert"></p><div class="acts"><button class="main">Save</button></div></form>`);
    const f = $('#fm'), el = f.elements, live = () => { $('#lf').hidden = el.type.value !== 'formule'; $('output', f).innerHTML = formula(el.formula.value); };
    f.oninput = live; live(); if (!x) el.title.focus();
    f.onsubmit = e => {
      e.preventDefault();
      const n = Object.fromEntries(['type', 'skill', 'theme', 'title', 'sub', 'formula', 'body', 'example'].map(k => [k, el[k].value.trim()]));
      if (n.type !== 'formule') n.formula = ''; n.theme ||= 'Other';
      if (!n.title) { $('.err', f).textContent = 'Give the card a title.'; el.title.focus(); return; }
      if (!n.body && !n.formula && !n.sub) { $('.err', f).textContent = 'Add a formula, a translation or an explanation.'; return; }
      const id = x?.id || (crypto.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2));
      const { type, skill, theme, ...words } = n;
      change('item/' + id, { ...(x?.en && { en: x.en }), ...(x?.fr && { fr: x.fr }), ...(x?.code && { code: x.code }), id, type, skill, theme, [L]: { ...x?.[L], ...words } }); shut(); render(); toast('Card saved');
    };
  }
  function settings() {
    shownId = '';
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
  document.addEventListener('click', e => { const g = e.target.closest('[data-lang]'); if (g) return speak(g.dataset.lang); const o = e.target.closest('[data-open]'); if (o) show(o.dataset.open); if (e.target.closest('[data-x]')) shut(); });
  sheet.addEventListener('mousedown', e => { if (e.target === sheet && !$('form', sheet)) shut(); });
  $('#add').onclick = () => edit(); $('#sync').onclick = settings;
  addEventListener('hashchange', () => { render(); scrollTo(0, 0); });
  addEventListener('storage', e => { if (e.key === DATA) { const d = read(DATA); if (Core.isData(d)) { db = Core.merge(db, d); refresh(); } } });
  addEventListener('online', sync);
  let shown = dayOf();
  document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (dayOf() !== shown) { shown = dayOf(); refresh(); } sync(); });
  setInterval(() => { if (!document.hidden) sync(); }, 60e3);
  render(); paint(); sync();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
