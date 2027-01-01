'use strict';
(() => {
  const { esc, formula, dayOf } = Core, $ = (s, r = document) => r.querySelector(s);
  const TYPES = { formule: 'Formule', definition: 'Définition', vocabulaire: 'Vocabulaire', memo: 'Mémo' };
  const DATA = 'reperes.data', CFG = 'reperes.github';
  const view = $('#view'), sheet = $('#sheet');

  // ------------------------------------------------ données sur l'appareil
  const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  let db = read(DATA); if (!Core.isData(db)) db = Core.empty();
  const store = {
    get: () => db,
    set(d) {
      const other = read(DATA); // un autre onglet a pu écrire
      db = Core.isData(other) ? Core.merge(d, other) : d;
      try { localStorage.setItem(DATA, JSON.stringify(db)); } catch { toast('Non enregistré sur cet appareil : stockage plein ou bloqué'); }
    },
  };
  const change = (k, v) => { store.set(Core.put(db, k, v)); clearTimeout(soon); soon = setTimeout(sync, 1200); };
  const list = () => Core.items(SEEDS, db), fav = id => !!db.rec['fav/' + id]?.v;
  const themes = () => [...new Set(list().map(x => x.theme))].sort((a, b) => a.localeCompare(b, 'fr'));

  // ------------------------------------------------ synchronisation
  let cfg = read(CFG), state = cfg ? 'ok' : 'off', error = '', last = 0, soon, running = null, again = false;
  function paint() {
    const b = $('#sync');
    b.className = 'quiet ' + state;
    const label = { off: 'Synchroniser', busy: 'Synchronisation…', wait: 'Hors connexion', error: 'Synchro à vérifier', ok: 'À jour' }[state];
    $('span', b).textContent = label; b.setAttribute('aria-label', label); b.title = error || label;
  }
  function sync() {
    if (!cfg) return Promise.resolve();
    if (running) { again = true; return running; }
    const before = Core.text(db); state = 'busy'; paint();
    return running = Sync.run(new Sync.Remote(cfg), store)
      .then(() => { state = 'ok'; error = ''; last = Date.now(); }, e => { state = e.status === 0 ? 'wait' : 'error'; error = e.message; })
      .then(() => { running = null; paint(); if (Core.text(db) !== before) refresh(); if (again) { again = false; return sync(); } });
  }
  // une saisie en cours n'est jamais effacée par l'arrivée de données
  const refresh = () => { if (!sheet.open && !document.activeElement?.matches('input, select, textarea') && page() !== 'reviser') render(); };

  // ------------------------------------------------ morceaux communs
  const tag = x => `<span class="tag ${esc(x.type)}">${TYPES[x.type] || 'Fiche'}</span>`;
  const row = x => `<li><button class="row" data-open="${esc(x.id)}"><span class="t"><b>${esc(x.title)}</b>${x.sub ? `<small>${esc(x.sub)}</small>` : ''}</span>${x.formula ? `<span class="f">${formula(x.formula)}</span>` : `<span class="d">${esc(x.body.split('\n')[0])}</span>`}${tag(x)}</button></li>`;
  const rows = l => `<ul class="rows">${l.map(row).join('')}</ul>`;
  const content = x => `${x.formula ? `<div class="big-f">${formula(x.formula)}</div>` : ''}${x.body ? `<p class="body">${esc(x.body)}</p>` : ''}${x.example ? `<p class="ex"><b>Exemple</b> ${esc(x.example)}</p>` : ''}`;
  let tt;
  function toast(msg, undo) {
    const t = $('#toast'); t.innerHTML = `<span>${esc(msg)}</span>${undo ? '<button>Annuler</button>' : ''}`; t.className = 'on';
    if (undo) $('button', t).onclick = () => { undo(); t.className = ''; render(); };
    clearTimeout(tt); tt = setTimeout(() => { t.className = ''; }, undo ? 7000 : 4000);
  }

  // ------------------------------------------------ pages
  const page = () => location.hash.slice(2) || 'jour';
  const PAGES = {
    jour() {
      const day = dayOf(), l = list(), pick = Core.shuffled(l, 'jour' + day), x = pick[0], n = Core.due(l, db, day).length, favs = l.filter(i => fav(i.id));
      const date = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
      view.innerHTML = `<h1 class="date">${date}</h1>` + (x ? `
        <article class="hero"><div class="meta">${tag(x)}<span>${esc(x.theme)}</span></div><h2><mark>${esc(x.title)}</mark></h2>${x.sub ? `<p class="sub">${esc(x.sub)}</p>` : ''}${content(x)}<button class="quiet" data-open="${esc(x.id)}">Ouvrir la fiche</button></article>
        <section class="todo"><div><h2>${n ? `${n} fiche${n > 1 ? 's' : ''} à réviser` : 'Révision terminée'}</h2><p>${n ? 'Quelques minutes suffisent.' : 'Les prochaines fiches reviendront au bon moment.'}</p></div>${n ? '<a class="btn main" href="#/reviser">Commencer</a>' : ''}</section>
        <section><h2>Aussi aujourd’hui</h2>${rows(pick.slice(1, 5))}</section>
        ${favs.length ? `<section><h2>Favoris</h2>${rows(favs)}</section>` : ''}` : '<p class="empty">Aucune fiche pour l’instant. Ajoute la première.</p>');
    },
    fiches() {
      view.innerHTML = `<h1>Fiches</h1><div class="filters"><input type="search" id="q" placeholder="Chercher : CPI, risque, marge…" aria-label="Chercher" value="${esc(F.q)}">
        <select id="th" aria-label="Thème"><option value="">Tous les thèmes</option>${themes().map(t => `<option${t === F.th ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></div>
        <div class="chips" role="group" aria-label="Type">${[['', 'Tout'], ...Object.entries(TYPES), ['fav', 'Favoris']].map(([k, v]) => `<button data-ty="${k}" aria-pressed="${k === F.ty}">${v}</button>`).join('')}</div><div id="res"></div>`;
      const draw = () => {
        const l = Core.search(list().filter(x => (!F.th || x.theme === F.th) && (!F.ty || (F.ty === 'fav' ? fav(x.id) : x.type === F.ty))), F.q);
        let h = '';
        if (!l.length) h = `<p class="empty">Aucune fiche ne correspond.${F.q ? ' Essaie un autre mot, ou ajoute-la.' : ''}</p>`;
        else if (F.q) h = rows(l);
        else for (const t of themes()) { const g = l.filter(x => x.theme === t); if (g.length) h += `<section><h2>${esc(t)}</h2>${rows(g)}</section>`; }
        $('#res').innerHTML = h;
      };
      $('#q').oninput = e => { F.q = e.target.value; draw(); };
      $('#th').onchange = e => { F.th = e.target.value; draw(); };
      $('.chips').onclick = e => { const b = e.target.closest('button'); if (!b) return; F.ty = b.dataset.ty; for (const o of $('.chips').children) o.setAttribute('aria-pressed', o === b); draw(); };
      draw();
    },
    reviser() {
      const day = dayOf(), q = Core.due(list(), db, day), x = q.find(i => i.id !== lastSeen) || q[0];
      if (!x) { view.innerHTML = `<h1>Réviser</h1><div class="done"><h2><mark>C’est fini pour aujourd’hui</mark></h2><p>Une fiche sue revient après 1, 3, 7, 14, 30 puis 60 jours.</p><a class="btn" href="#/fiches">Parcourir les fiches</a></div>`; return; }
      view.innerHTML = `<h1>Réviser</h1><p class="count">${q.length} restante${q.length > 1 ? 's' : ''}</p>
        <article class="card"><div class="meta">${tag(x)}<span>${esc(x.theme)}</span></div><h2>${esc(x.title)}</h2>${x.type !== 'vocabulaire' && x.sub ? `<p class="sub">${esc(x.sub)}</p>` : ''}
        <div id="ans" hidden>${x.type === 'vocabulaire' && x.sub ? `<p class="trad"><mark>${esc(x.sub)}</mark></p>` : ''}${content(x)}</div></article>
        <div class="acts"><button class="main" id="show">Voir la réponse</button></div>`;
      $('#show').onclick = () => {
        $('#ans').hidden = false;
        $('.acts').innerHTML = '<button id="no">À revoir</button><button class="main" id="yes">Je savais</button>';
        const mark = ok => { const r = Core.grade(db.rec['rev/' + x.id]?.v, ok, day); lastSeen = x.id; change('rev/' + x.id, r); render(); $('#show')?.focus(); };
        $('#no').onclick = () => mark(false); $('#yes').onclick = () => mark(true); $('#yes').focus();
      };
    },
    calculs() {
      const field = (k, l, s) => `<label>${l}<small>${s}</small><input inputmode="decimal" data-c="${k}" value="${esc(C[k])}"></label>`;
      view.innerHTML = `<h1>Calculs</h1>
        <section class="calc"><h2>Valeur acquise</h2><div class="in">${field('bac', 'BAC', 'Budget total')}${field('pv', 'PV', 'Valeur planifiée')}${field('ev', 'EV', 'Valeur acquise')}${field('ac', 'AC', 'Coût réel')}</div><div id="o1" aria-live="polite"></div></section>
        <section class="calc"><h2>Estimation à trois points</h2><div class="in three">${field('o', 'O', 'Optimiste')}${field('m', 'M', 'Probable')}${field('p', 'P', 'Pessimiste')}</div><div id="o2" aria-live="polite"></div></section>
        <section class="calc"><h2>Canaux de communication</h2><div class="in one">${field('n', 'n', 'Personnes, toi compris')}</div><div id="o3" aria-live="polite"></div></section>`;
      const fm = (v, d = 0) => v == null ? '–' : v.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: Math.max(d, 2) });
      const out = l => `<dl class="out">${l.map(([k, v, note, tone = '']) => `<div class="${tone}"><dt>${k}</dt><dd>${v}</dd><dd class="n">${note}</dd></div>`).join('')}</dl>`;
      const need = t => `<p class="empty">${t}</p>`;
      const draw = () => {
        const v = Object.fromEntries(Object.keys(C).map(k => [k, Core.number(C[k])])), ok = (...k) => k.every(i => v[i] != null && v[i] >= 0);
        if (!ok('bac', 'pv', 'ev', 'ac')) $('#o1').innerHTML = need('Remplis les quatre champs avec des nombres positifs.');
        else {
          const r = Core.evm(v), c = r.cv < 0 ? 'bad' : 'good', s = r.sv < 0 ? 'bad' : 'good';
          const cost = r.cv < 0 ? 'Dépassement de budget' : r.cv ? 'Sous le budget' : 'Dans le budget', time = r.sv < 0 ? 'En retard' : r.sv ? 'En avance' : 'À l’heure';
          $('#o1').innerHTML = `<p class="verdict"><mark>${cost}, ${time.toLowerCase().replace('à l’heure', 'à l’heure')}</mark></p>` + out([['CV', fm(r.cv), cost, c], ['SV', fm(r.sv), time, s], ['CPI', fm(r.cpi, 2), 'EV / AC', r.cpi == null ? '' : c], ['SPI', fm(r.spi, 2), 'EV / PV', r.spi == null ? '' : s], ['EAC', fm(r.eac), 'Coût final estimé'], ['ETC', fm(r.etc), 'Reste à dépenser'], ['VAC', fm(r.vac), 'Écart à la fin', r.vac == null ? '' : r.vac < 0 ? 'bad' : 'good'], ['TCPI', fm(r.tcpi, 2), r.tcpi == null ? 'Budget déjà épuisé' : 'À tenir sur le reste']]);
        }
        if (!ok('o', 'm', 'p') || v.o > v.m || v.m > v.p) $('#o2').innerHTML = need('Il faut O ≤ M ≤ P.');
        else { const r = Core.pert(v); $('#o2').innerHTML = out([['PERT', fm(r.e), '(O + 4M + P) / 6'], ['Écart-type', fm(r.sd), '(P − O) / 6'], ['Triangulaire', fm(r.tri), '(O + M + P) / 3']]); }
        $('#o3').innerHTML = ok('n') && Number.isInteger(v.n) ? out([['Canaux', fm(v.n * (v.n - 1) / 2), 'n × (n − 1) / 2']]) : need('Entre un nombre entier de personnes.');
      };
      view.oninput = e => { const k = e.target.dataset.c; if (k) { C[k] = e.target.value; draw(); } };
      draw();
    },
  };
  const F = { q: '', th: '', ty: '' }, C = { bac: '100 000', pv: '50 000', ev: '40 000', ac: '50 000', o: '4', m: '6', p: '14', n: '10' };
  let lastSeen = '';
  function render() {
    view.oninput = null;
    const p = PAGES[page()] ? page() : 'jour'; PAGES[p]();
    for (const a of document.querySelectorAll('nav a')) a.hash === '#/' + p ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
  }

  // ------------------------------------------------ fiche, saisie, synchro : dans un panneau
  const open = html => { sheet.innerHTML = html; if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; };
  const shut = () => sheet.close();
  function show(id) {
    const x = list().find(i => i.id === id); if (!x) return;
    open(`<div class="top"><div class="meta">${tag(x)}<span>${esc(x.theme)}</span></div><button class="quiet" data-x>Fermer</button></div><h2>${esc(x.title)}</h2>${x.sub ? `<p class="sub">${esc(x.sub)}</p>` : ''}${content(x)}
      <div class="acts"><button id="fv" aria-pressed="${fav(id)}">${fav(id) ? 'Retirer des favoris' : 'Mettre en favori'}</button><button id="ed">Modifier</button><button id="rm" class="danger">Supprimer</button></div>`);
    $('#fv').onclick = () => { change('fav/' + id, !fav(id)); render(); show(id); };
    $('#ed').onclick = () => edit(x);
    $('#rm').onclick = () => { change('item/' + id, null); shut(); render(); toast('Fiche supprimée', () => change('item/' + id, x)); };
  }
  function edit(x) {
    const v = x || { type: 'definition', theme: F.th || '', title: '', sub: '', formula: '', body: '', example: '' };
    open(`<form id="fm" novalidate><div class="top"><h2>${x ? 'Modifier la fiche' : 'Nouvelle fiche'}</h2><button type="button" class="quiet" data-x>Fermer</button></div>
      <div class="two"><label>Type<select name="type">${Object.entries(TYPES).map(([k, t]) => `<option value="${k}"${k === v.type ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
      <label>Thème<input name="theme" list="ths" value="${esc(v.theme)}" placeholder="PMP, Excel, Anglais…"><datalist id="ths">${themes().map(t => `<option value="${esc(t)}">`).join('')}</datalist></label></div>
      <label>Titre<input name="title" value="${esc(v.title)}"></label><label>Sigle ou traduction<input name="sub" value="${esc(v.sub)}"></label>
      <label id="lf">Formule<input name="formula" value="${esc(v.formula)}" placeholder="CPI = EV / AC" autocapitalize="off" autocorrect="off" spellcheck="false"><output class="big-f"></output></label>
      <label>Explication<textarea name="body" rows="4">${esc(v.body)}</textarea></label><label>Exemple<textarea name="example" rows="2">${esc(v.example)}</textarea></label>
      <p class="err" role="alert"></p><div class="acts"><button class="main">Enregistrer</button></div></form>`);
    const f = $('#fm'), el = f.elements, live = () => { $('#lf').hidden = el.type.value !== 'formule'; $('output', f).innerHTML = formula(el.formula.value); };
    f.oninput = live; live(); if (!x) el.title.focus();
    f.onsubmit = e => {
      e.preventDefault();
      const n = Object.fromEntries(['type', 'theme', 'title', 'sub', 'formula', 'body', 'example'].map(k => [k, el[k].value.trim()]));
      if (n.type !== 'formule') n.formula = ''; n.theme ||= 'Divers';
      if (!n.title) { $('.err', f).textContent = 'Donne un titre à la fiche.'; el.title.focus(); return; }
      if (!n.body && !n.formula && !n.sub) { $('.err', f).textContent = 'Ajoute une formule, une traduction ou une explication.'; return; }
      const id = x?.id || (crypto.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2));
      change('item/' + id, { ...n, id }); shut(); render(); toast('Fiche enregistrée');
    };
  }
  function settings() {
    if (cfg) {
      open(`<div class="top"><h2>Synchronisation</h2><button class="quiet" data-x>Fermer</button></div><p>Dépôt : <b>${esc(cfg.repo)}</b></p><p class="${error ? 'err' : ''}">${esc(error || (last ? 'Dernière synchro à ' + new Date(last).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : 'Pas encore synchronisé'))}</p>
        <div class="acts"><button class="main" id="now">Synchroniser maintenant</button><button id="off" class="danger">Déconnecter cet appareil</button></div><p class="sub">Déconnecter efface la clé de cet appareil. Tes fiches y restent.</p>`);
      $('#now').onclick = async () => { $('#now').disabled = true; await sync(); if ($('#now')) settings(); };
      $('#off').onclick = () => { localStorage.removeItem(CFG); cfg = null; state = 'off'; error = ''; paint(); shut(); };
      return;
    }
    open(`<form id="cf" novalidate><div class="top"><h2>Synchroniser iPhone et ordi</h2><button type="button" class="quiet" data-x>Fermer</button></div><p>Tes fiches sont enregistrées dans un dépôt GitHub privé. Fais ce réglage une fois sur chaque appareil.</p>
      <label>Dépôt privé<input name="repo" placeholder="compte/reperes-data" autocapitalize="none" autocorrect="off" spellcheck="false"></label><label>Clé GitHub<input name="token" type="password" placeholder="github_pat_…" autocomplete="off"></label>
      <p class="sub">La clé reste sur cet appareil. Donne-lui accès à ce seul dépôt, avec le droit « Contents : read and write ».</p><p class="err" role="alert"></p><div class="acts"><button class="main">Connecter</button></div></form>`);
    const f = $('#cf');
    f.onsubmit = async e => {
      e.preventDefault();
      const err = $('.err', f), b = $('.main', f), repo = f.elements.repo.value.trim().replace(/^https:\/\/github\.com\//, '').replace(/(\.git)?\/*$/, ''), token = f.elements.token.value.trim();
      if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) { err.textContent = 'Écris le dépôt sous la forme compte/nom.'; return; }
      if (!token) { err.textContent = 'Colle ta clé GitHub.'; return; }
      b.disabled = true; err.textContent = '';
      try {
        const r = new Sync.Remote({ repo, token });
        if (!(await r.info()).private) throw new Error('Ce dépôt est public. Choisis un dépôt privé.');
        await Sync.run(r, store);
        cfg = { repo, token }; localStorage.setItem(CFG, JSON.stringify(cfg)); navigator.storage?.persist?.();
        state = 'ok'; error = ''; last = Date.now(); paint(); shut(); render(); toast('Appareil connecté');
      } catch (x) { err.textContent = x.message; b.disabled = false; }
    };
  }

  // ------------------------------------------------ démarrage
  document.addEventListener('click', e => { const o = e.target.closest('[data-open]'); if (o) show(o.dataset.open); if (e.target.closest('[data-x]')) shut(); });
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
