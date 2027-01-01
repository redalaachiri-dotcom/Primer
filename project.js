// Carte du projet : un pont qui se construit quand on coche les étapes. Chaque phase est une partie de l'ouvrage.
// Une étape garde son identifiant à vie : c'est lui qui est enregistré et synchronisé.
'use strict';
(root => {
  const b = (en, fr) => ({ en, fr }), step = (id, en, fr) => ({ id, en, fr }), doc = (en, fr, den, dfr) => ({ en: [en, den], fr: [fr, dfr] });
  const PHASES = [
    { id: 'init', name: b('Initiating', 'Démarrage'), part: b('The first abutment', 'La première culée'),
      why: b('Agree on why the project exists, who decides and what success means. Nothing is planned in detail yet.', 'S’accorder sur la raison d’être du projet, sur qui décide et sur ce que réussir veut dire. Rien n’est encore planifié en détail.'),
      steps: [
        step('init-need', 'Write the need in one sentence, without naming a solution', 'Écrire le besoin en une phrase, sans nommer de solution'),
        step('init-goals', 'Set measurable objectives: cost, time, quality', 'Fixer des objectifs mesurables : coût, délai, qualité'),
        step('init-sponsor', 'Name the sponsor and the project manager, with their authority', 'Nommer le sponsor et le chef de projet, avec leur pouvoir de décision'),
        step('init-stake', 'List the stakeholders, their interest and their influence', 'Lister les parties prenantes, leur intérêt et leur influence'),
        step('init-risks', 'Note the main risks, assumptions and constraints', 'Noter les grands risques, les hypothèses et les contraintes'),
        step('init-charter', 'Have the project charter signed', 'Faire signer la charte de projet')],
      docs: [doc('Project charter', 'Charte de projet', 'authorizes the project and the project manager', 'autorise le projet et le chef de projet'), doc('Stakeholder register', 'Registre des parties prenantes', 'who is concerned, and how to involve them', 'qui est concerné, et comment l’impliquer'), doc('Assumption log', 'Journal des hypothèses', 'what you take as true, to be checked later', 'ce que tu tiens pour vrai, à vérifier plus tard')],
      cards: ['projet', 'charte', 'partie', 'groupes', 'buyin'], calcs: [], bias: ['A02', 'A01', 'C02', 'C15', 'E04'] },
    { id: 'plan', name: b('Planning', 'Planification'), part: b('The pylons', 'Les pylônes'),
      why: b('Decide what will be done, by whom, when and for how much, and how you will react to surprises.', 'Décider quoi faire, par qui, quand et pour combien, et comment réagir aux imprévus.'),
      steps: [
        step('plan-scope', 'Define the scope, and write down what is excluded', 'Définir le périmètre, et écrire ce qui en est exclu'),
        step('plan-wbs', 'Break the work down into deliverables', 'Découper le travail en livrables'),
        step('plan-schedule', 'Estimate durations, link the activities, find the critical path', 'Estimer les durées, relier les activités, trouver le chemin critique'),
        step('plan-budget', 'Build the budget, with a reserve for known risks', 'Construire le budget, avec une réserve pour les risques identifiés'),
        step('plan-risks', 'Assess the risks; give each major one a response and an owner', 'Évaluer les risques ; donner à chaque risque majeur une réponse et un responsable'),
        step('plan-roles', 'Share out the roles and plan the communication', 'Répartir les rôles et prévoir la communication'),
        step('plan-baseline', 'Get the scope, schedule and cost baselines approved', 'Faire approuver les références de périmètre, de délai et de coût')],
      docs: [doc('Project management plan', 'Plan de management du projet', 'how the project will be run and controlled', 'comment le projet sera conduit et contrôlé'), doc('Work breakdown structure', 'Organigramme des tâches (WBS)', 'all the work, by deliverable', 'tout le travail, par livrable'), doc('Schedule and budget', 'Planning et budget', 'the references you will measure against', 'les références auxquelles tu compareras'), doc('Risk register', 'Registre des risques', 'causes, effects, responses, owners', 'causes, effets, réponses, responsables')],
      cards: ['wbs', 'reference', 'critique', 'marge', 'contingence', 'raci', 'procurement'], calcs: ['pert', 'emv', 'channels'], bias: ['A03', 'A05', 'B03', 'A12', 'D09'] },
    { id: 'exec', name: b('Executing', 'Exécution'), part: b('The deck', 'Le tablier'),
      why: b('Do the planned work. Your role is mostly to lead the team, clear obstacles and keep everyone informed.', 'Réaliser le travail prévu. Ton rôle est surtout de mener l’équipe, lever les obstacles et tenir chacun informé.'),
      steps: [
        step('exec-kickoff', 'Hold the kickoff meeting: goals, roles, rules', 'Tenir la réunion de lancement : objectifs, rôles, règles'),
        step('exec-team', 'Put the team and the suppliers in place', 'Mettre en place l’équipe et les fournisseurs'),
        step('exec-deliver', 'Produce the deliverables in the planned order', 'Produire les livrables dans l’ordre prévu'),
        step('exec-quality', 'Apply the quality process as the work is done', 'Appliquer la démarche qualité au fil du travail'),
        step('exec-issues', 'Log the issues and assign each one', 'Enregistrer les problèmes et attribuer chacun à quelqu’un'),
        step('exec-inform', 'Keep the stakeholders informed and involved', 'Tenir les parties prenantes informées et impliquées')],
      docs: [doc('Deliverables', 'Livrables', 'the results, ready to be checked', 'les résultats, prêts à être contrôlés'), doc('Issue log', 'Journal des problèmes', 'what is blocked, who acts, by when', 'ce qui bloque, qui agit, pour quand'), doc('Meeting minutes', 'Comptes rendus', 'decisions, actions, owners, dates', 'décisions, actions, responsables, dates')],
      cards: ['livrable', 'tuckman', 'conflits', 'servant', 'canaux'], calcs: ['channels'], bias: ['E05', 'E09', 'E08', 'E16', 'B16', 'B17'] },
    { id: 'control', name: b('Monitoring and controlling', 'Suivi et maîtrise'), part: b('The stays, from end to end', 'Les haubans, d’un bout à l’autre'),
      why: b('From the first day to the last: compare the work with the plan, then correct. It runs alongside all the other phases.', 'Du premier au dernier jour : comparer le travail au plan, puis corriger. Cette phase accompagne toutes les autres.'),
      steps: [
        step('control-progress', 'Measure the real progress, on evidence', 'Mesurer l’avancement réel, preuves à l’appui'),
        step('control-evm', 'Compare cost and schedule with the baselines', 'Comparer coût et délai aux références'),
        step('control-forecast', 'Update the forecast of the final cost and date', 'Mettre à jour la prévision du coût et de la date de fin'),
        step('control-change', 'Assess each change before approving it', 'Évaluer chaque modification avant de l’approuver'),
        step('control-risks', 'Review the risks, and look for new ones', 'Revoir les risques, et en chercher de nouveaux'),
        step('control-accept', 'Check the deliverables and have them accepted', 'Contrôler les livrables et les faire accepter')],
      docs: [doc('Progress report', 'Rapport d’avancement', 'where we are, what is drifting, what we decide', 'où on en est, ce qui dérive, ce qu’on décide'), doc('Change log', 'Registre des modifications', 'each request, its impact, the decision', 'chaque demande, son impact, la décision'), doc('Updated forecasts', 'Prévisions à jour', 'final cost and finish date', 'coût final et date de fin')],
      cards: ['changement', 'cpi', 'spi', 'eac', 'derive', 'risque', 'crashing', 'fast'], calcs: ['evm'], bias: ['B14', 'A09', 'A06', 'B15', 'B01', 'A07'] },
    { id: 'close', name: b('Closing', 'Clôture'), part: b('The far abutment', 'La culée d’arrivée'),
      why: b('Hand over, settle the accounts and keep what was learned. A project that is not closed goes on costing.', 'Remettre l’ouvrage, solder les comptes et garder ce qui a été appris. Un projet non clôturé continue de coûter.'),
      steps: [
        step('close-accept', 'Obtain the final acceptance in writing', 'Obtenir la réception finale par écrit'),
        step('close-transfer', 'Hand over the result and its documentation', 'Transférer le résultat et sa documentation'),
        step('close-contracts', 'Close the contracts and settle the accounts', 'Clore les contrats et solder les comptes'),
        step('close-lessons', 'Hold the lessons learned session with the team', 'Faire le retour d’expérience avec l’équipe'),
        step('close-archive', 'Archive the project files', 'Archiver les documents du projet'),
        step('close-team', 'Thank and release the team', 'Remercier et libérer l’équipe')],
      docs: [doc('Acceptance record', 'Procès-verbal de réception', 'the client’s formal agreement', 'l’accord formel du client'), doc('Final report', 'Rapport final', 'results against the objectives', 'les résultats face aux objectifs'), doc('Lessons learned register', 'Registre du retour d’expérience', 'what to repeat, what to change', 'ce qu’il faut refaire, ce qu’il faut changer')],
      cards: ['lessons', 'livrable', 'procurement', 'vac'], calcs: ['evm'], bias: ['C08', 'C07', 'E15', 'B06', 'E13'] },
  ];

  // le dessin : chaque partie est faite de traits, encrés au prorata des étapes faites
  function strokes() {
    const L = (x1, y1, x2, y2) => `M${+x1.toFixed(1)} ${+y1.toFixed(1)}L${+x2.toFixed(1)} ${+y2.toFixed(1)}`, deck = 196, P = [222, 498], top = 34, s = { init: [], plan: [], exec: [], control: [], close: [] };
    const abut = (x0, dir) => { const l = []; for (let i = 0; i < 18; i++) { const y = deck + 4 + i * 5; l.push(L(x0, y, x0 + dir * (62 - i * 1.6), y)); } return l.reverse(); };
    s.init = abut(0, 1); s.close = abut(720, -1);
    for (let i = 0; i < 40; i++) { const y = 268 - i * (268 - top) / 39, w = 4 + 11 * (y - top) / 234; s.plan.push(P.map(x => y > deck - 30 || i > 36 ? L(x - w, y, x + w, y) : L(x - w, y, x - w + 5, y) + L(x + w - 5, y, x + w, y)).join('')); }
    // tablier en encorbellement : les tronçons partent des pylônes, de chaque côté
    const xs = Array.from({ length: 40 }, (_, i) => 62 + i * 14.9), far = x => Math.min(...P.map(q => Math.abs(x + 7.45 - q)));
    for (const x of xs.sort((a, b) => far(a) - far(b))) s.exec.push(L(x, deck - 5, x + 14.9, deck - 5) + L(x, deck + 5, x + 14.9, deck + 5) + L(x, deck + 5, x + 7.45, deck - 5) + L(x + 7.45, deck - 5, x + 14.9, deck + 5));
    for (let i = 1; i <= 15; i++) s.control.push(P.map(x => L(x, top + 4 + (15 - i) * 4.4, x - i * 9.3, deck - 6) + L(x, top + 4 + (15 - i) * 4.4, x + i * 9.3, deck - 6)).join(''));
    return s;
  }
  const ART = strokes(), ZONES = { init: [0, 130, 90, 170], plan: [], exec: [90, 180, 540, 50], control: [90, 20, 540, 158], close: [630, 130, 90, 170] };
  const shown = (n, p) => p <= 0 ? 0 : Math.max(1, Math.floor(n * Math.min(1, p) + 1e-9));
  // done : part faite de chaque phase (0 à 1) ; href : adresse d'une phase ; only : ne montrer en encre que cette phase
  function bridge(done, href, only) {
    const g = PHASES.map(({ id }) => { const l = ART[id], k = shown(l.length, done[id] || 0); return `<path class="ghost${only === id ? ' here' : ''}" d="${l.slice(k).join('')}"/><path class="ink${only && only !== id ? ' far' : ''}" d="${l.slice(0, k).join('')}"/>`; }).join('');
    const water = [276, 284, 292].map((y, i) => `M${96 + i * 22} ${y}H${624 - i * 30}`).join('');
    const hit = href ? PHASES.map(({ id }) => `<a href="${href(id)}" tabindex="-1">${(id === 'plan' ? [[204, 20, 36, 255], [480, 20, 36, 255]] : [ZONES[id]]).map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`).join('')}</a>`) : [];
    return `<svg class="bridge" viewBox="0 20 720 280" aria-hidden="true"><path class="water" d="${water}"/>${g}${[0, 2, 3, 4, 1].map(i => hit[i] || '').join('')}</svg>`;
  }
  Object.assign(root, { Project: { PHASES, bridge, shown, ART } });
})(typeof window === 'undefined' ? module.exports : window);
