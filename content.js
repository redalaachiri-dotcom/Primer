// Fiches de départ. Elles sont fournies avec l'app ; une fiche modifiée ou supprimée est enregistrée dans les données synchronisées.
'use strict';
(root => {
  const S = [];
  const add = (theme, type, rows) => rows.forEach(([id, title, sub, body, formula = '', example = '']) =>
    S.push({ id, skill: theme.startsWith('PMP') ? 'soft' : 'hard', theme, type, fr: { title, sub, body, formula, example } }));

  add('PMP basics', 'definition', [
    ['projet', 'Projet', 'Project', 'Effort temporaire entrepris pour créer un produit, un service ou un résultat unique. Il a un début et une fin, contrairement aux opérations courantes.'],
    ['programme', 'Programme', 'Program', 'Ensemble de projets liés, gérés de façon coordonnée pour obtenir des bénéfices qu’on n’aurait pas en les gérant séparément.'],
    ['portefeuille', 'Portefeuille', 'Portfolio', 'Projets, programmes et opérations gérés ensemble pour atteindre des objectifs stratégiques. Ils n’ont pas besoin d’être liés entre eux.'],
    ['charte', 'Charte de projet', 'Project charter', 'Document émis par le sponsor qui autorise formellement le projet et donne au chef de projet l’autorité d’utiliser les ressources.'],
    ['wbs', 'Structure de découpage du projet', 'WBS, work breakdown structure', 'Décomposition hiérarchique de tout le travail à réaliser. Son niveau le plus bas est le lot de travail (work package).'],
    ['livrable', 'Livrable', 'Deliverable', 'Produit, résultat ou capacité unique et vérifiable, à fournir pour terminer un processus, une phase ou un projet.'],
    ['derive', 'Dérive du périmètre', 'Scope creep', 'Extension non maîtrisée du périmètre, sans ajustement du délai, du coût ni des ressources.'],
    ['goldplating', 'Surqualité', 'Gold plating', 'Ajout volontaire par l’équipe de fonctions que le client n’a pas demandées. À éviter.'],
    ['reference', 'Référence de base', 'Baseline', 'Version approuvée du périmètre, de l’échéancier ou du coût, à laquelle on compare le réalisé. Elle ne change que par la maîtrise des changements.'],
    ['partie', 'Partie prenante', 'Stakeholder', 'Personne, groupe ou organisation qui peut influencer le projet, être touché par lui, ou penser l’être.'],
  ]);
  add('PMP basics', 'memo', [
    ['changement', 'Que faire d’une demande de changement ?', 'Approche prédictive', '1. Évaluer l’impact sur le périmètre, le délai, le coût, la qualité et les risques.\n2. Soumettre la demande au comité de maîtrise des changements (CCB) ou à l’autorité prévue.\n3. Si elle est approuvée, mettre à jour les plans et les références de base.\n4. Informer les parties prenantes, puis exécuter.'],
    ['groupes', 'Les 5 groupes de processus', 'Process groups', '1. Démarrage\n2. Planification\n3. Exécution\n4. Surveillance et maîtrise\n5. Clôture'],
  ]);

  add('PMP cost', 'formule', [
    ['cv', 'Écart de coût', 'CV, cost variance', 'Positif : sous le budget. Négatif : dépassement.', 'CV = EV − AC', 'EV = 40 000 et AC = 50 000 donnent CV = −10 000 : dépassement.'],
    ['sv', 'Écart de délai', 'SV, schedule variance', 'Positif : en avance. Négatif : en retard. Exprimé en valeur, pas en jours.', 'SV = EV − PV', 'EV = 40 000 et PV = 45 000 donnent SV = −5 000 : retard.'],
    ['cpi', 'Indice de performance des coûts', 'CPI, cost performance index', 'Valeur produite pour chaque euro dépensé. Supérieur à 1 : sous le budget. Inférieur à 1 : dépassement.', 'CPI = EV / AC', 'EV = 40 000 et AC = 50 000 donnent CPI = 0,80.'],
    ['spi', 'Indice de performance des délais', 'SPI, schedule performance index', 'Supérieur à 1 : en avance. Inférieur à 1 : en retard.', 'SPI = EV / PV', 'EV = 40 000 et PV = 50 000 donnent SPI = 0,80.'],
    ['eac', 'Coût final estimé', 'EAC, estimate at completion', 'À utiliser si la performance actuelle des coûts va se poursuivre.', 'EAC = BAC / CPI', 'BAC = 100 000 et CPI = 0,80 donnent EAC = 125 000.'],
    ['eac2', 'Coût final estimé, écart ponctuel', 'EAC, estimate at completion', 'À utiliser si l’écart constaté est exceptionnel et que le reste se fera au coût prévu.', 'EAC = AC + (BAC − EV)', 'AC = 50 000, BAC = 100 000 et EV = 40 000 donnent EAC = 110 000.'],
    ['eac3', 'Coût final estimé, coût et délai', 'EAC, estimate at completion', 'À utiliser si le reste du travail dépend à la fois du CPI et du SPI.', 'EAC = AC + (BAC − EV) / (CPI × SPI)'],
    ['etc', 'Coût restant estimé', 'ETC, estimate to complete', 'Ce qu’il reste à dépenser pour finir.', 'ETC = EAC − AC'],
    ['vac', 'Écart à l’achèvement', 'VAC, variance at completion', 'Négatif : le projet devrait finir au-dessus du budget.', 'VAC = BAC − EAC'],
    ['tcpi', 'Indice de performance à atteindre', 'TCPI, to-complete performance index', 'Performance nécessaire sur le reste du travail pour tenir le budget initial. Supérieur à 1 : il faudra faire mieux que prévu.', 'TCPI = (BAC − EV) / (BAC − AC)', 'BAC = 100 000, EV = 40 000 et AC = 50 000 donnent TCPI = 1,20.'],
    ['evf', 'Valeur acquise', 'EV, earned value', 'Valeur budgétée du travail réellement accompli.', 'EV = % réalisé × BAC'],
  ]);
  add('PMP cost', 'definition', [
    ['pv', 'Valeur planifiée', 'PV, planned value', 'Budget autorisé pour le travail qui devait être accompli à la date d’analyse.'],
    ['ac', 'Coût réel', 'AC, actual cost', 'Coût effectivement engagé pour le travail accompli à la date d’analyse.'],
    ['bac', 'Budget à l’achèvement', 'BAC, budget at completion', 'Somme de tous les budgets prévus pour le travail à accomplir.'],
  ]);

  add('PMP schedule', 'formule', [
    ['pert', 'Estimation à trois points, PERT', 'Beta distribution', 'O : optimiste. M : la plus probable. P : pessimiste.', 'E = (O + 4M + P) / 6', 'O = 4, M = 6 et P = 14 donnent E = 7 jours.'],
    ['tri', 'Estimation à trois points, triangulaire', 'Triangular distribution', 'Moyenne simple des trois estimations.', 'E = (O + M + P) / 3', 'O = 4, M = 6 et P = 14 donnent E = 8 jours.'],
    ['sigma', 'Écart-type PERT', 'Standard deviation', 'Mesure l’incertitude de l’estimation. Environ 68 % des cas se trouvent à ±1σ et 95 % à ±2σ, si la distribution est normale.', 'σ = (P − O) / 6'],
    ['marge', 'Marge totale', 'Total float', 'Retard possible d’une activité sans décaler la fin du projet. LS et LF : dates au plus tard. ES et EF : dates au plus tôt.', 'Marge = LS − ES = LF − EF'],
  ]);
  add('PMP schedule', 'definition', [
    ['critique', 'Chemin critique', 'Critical path', 'Séquence d’activités la plus longue du projet. Elle détermine la durée la plus courte possible.'],
    ['crashing', 'Compression des délais', 'Crashing', 'Ajouter des ressources pour raccourcir la durée au moindre coût supplémentaire.'],
    ['fast', 'Exécution accélérée', 'Fast tracking', 'Mener en parallèle des activités normalement successives. Augmente le risque de reprise du travail.'],
  ]);

  add('PMP risk', 'formule', [
    ['emv', 'Valeur monétaire attendue', 'EMV, expected monetary value', 'Négative pour une menace, positive pour une opportunité. On additionne les EMV pour comparer des options.', 'EMV = Probabilité × Impact', '20 % de risque de perdre 10 000 donnent EMV = −2 000.'],
  ]);
  add('PMP risk', 'definition', [
    ['risque', 'Risque et problème', 'Risk / Issue', 'Un risque est un événement incertain, positif ou négatif. Un problème est déjà arrivé et doit être traité maintenant.'],
    ['contingence', 'Réserve pour aléas', 'Contingency reserve', 'Budget ou temps prévu pour les risques identifiés. Il fait partie de la référence de base des coûts.'],
    ['gestion', 'Réserve de gestion', 'Management reserve', 'Budget prévu pour les imprévus non identifiés. Il est hors de la référence de base des coûts, mais dans le budget total.'],
  ]);
  add('PMP risk', 'memo', [
    ['menaces', 'Réponses aux menaces', 'Threat responses', 'Escalader : hors de l’autorité du projet.\nÉviter : supprimer la cause.\nTransférer : assurance, sous-traitance.\nAtténuer : réduire la probabilité ou l’impact.\nAccepter : ne rien faire, ou prévoir une réserve.'],
    ['opportunites', 'Réponses aux opportunités', 'Opportunity responses', 'Escalader, exploiter, partager, améliorer, accepter.'],
  ]);

  add('PMP agile', 'definition', [
    ['backlog', 'Carnet de produit', 'Product backlog', 'Liste ordonnée de ce qui est nécessaire pour améliorer le produit. Le Product Owner en est responsable.'],
    ['sprint', 'Sprint', 'Sprint', 'Période fixe d’un mois maximum pendant laquelle l’équipe Scrum crée un incrément utilisable.'],
    ['velocite', 'Vélocité', 'Velocity', 'Quantité de travail qu’une équipe termine en moyenne par itération. Sert à prévoir, pas à comparer des équipes.'],
    ['mvp', 'Produit minimum viable', 'MVP, minimum viable product', 'Première version contenant juste assez de fonctions pour être utile et apprendre des utilisateurs.'],
    ['dod', 'Définition de « fini »', 'Definition of done', 'Critères partagés qu’un incrément doit remplir pour être considéré comme terminé.'],
  ]);

  add('PMP team', 'formule', [
    ['canaux', 'Canaux de communication', 'Communication channels', 'n est le nombre total de personnes, chef de projet compris.', 'Canaux = (n × (n − 1)) / 2', '10 personnes ont 45 canaux possibles.'],
  ]);
  add('PMP team', 'memo', [
    ['tuckman', 'Les étapes de la vie d’une équipe', 'Tuckman', '1. Formation (forming)\n2. Confrontation (storming)\n3. Normalisation (norming)\n4. Performance (performing)\n5. Dissolution (adjourning)'],
    ['conflits', 'Résoudre un conflit', 'Conflict resolution', 'Collaborer : chercher une vraie solution commune.\nCompromis : chacun cède un peu.\nApaiser : insister sur les points d’accord.\nImposer : décider par l’autorité.\nÉviter : se retirer ou reporter.'],
    ['raci', 'Matrice RACI', 'RACI', 'R : réalise le travail (responsible).\nA : en répond, une seule personne par activité (accountable).\nC : consulté avant (consulted).\nI : informé après (informed).'],
  ]);
  add('PMP team', 'vocabulaire', [
    ['servant', 'Servant leadership', 'Leadership au service de l’équipe', 'Style où le responsable lève les obstacles et aide l’équipe à progresser plutôt que de la diriger par l’autorité.'],
    ['buyin', 'Buy-in', 'Adhésion', 'Soutien réel des parties prenantes à une décision.', '', 'We need the sponsor’s buy-in before we start.'],
    ['lessons', 'Lessons learned', 'Retours d’expérience', 'Connaissances acquises pendant le projet, notées au fil de l’eau et pas seulement à la fin.'],
    ['procurement', 'Procurement', 'Approvisionnement, achats', 'Obtention de produits ou de services auprès d’un fournisseur extérieur.'],
    ['leadlag', 'Lead / Lag', 'Avance / Décalage', 'Lead : l’activité suivante démarre plus tôt. Lag : délai imposé entre deux activités.'],
  ]);

  add('Everyday formulas', 'formule', [
    ['variation', 'Variation en pourcentage', '', 'De combien une valeur a augmenté ou baissé.', 'Variation = (Nouveau − Ancien) / Ancien × 100', 'De 80 à 100 : +25 %.'],
    ['pourcentage', 'Part d’un total', '', '', 'Part = Partie / Total × 100', '30 sur 120 : 25 %.'],
    ['trois', 'Règle de trois', '', 'Si A correspond à B, alors C correspond à X.', 'X = (B × C) / A', '3 kg coûtent 12 €, donc 5 kg coûtent 20 €.'],
    ['remise', 'Retrouver le prix avant remise', '', 'Remise écrite en décimal : 20 % = 0,20.', 'Prix initial = Prix payé / (1 − Remise)', '80 € après 20 % de remise : 100 € au départ.'],
    ['marque', 'Taux de marge et taux de marque', '', 'Le taux de marge se calcule sur le coût d’achat. Le taux de marque se calcule sur le prix de vente.', 'Taux de marge = (Prix − Coût) / Coût × 100', 'Acheté 50, vendu 80 : marge 60 %, marque 37,5 %.'],
    ['roi', 'Retour sur investissement', 'ROI', '', 'ROI = (Gain − Coût) / Coût × 100', 'Investir 1 000 et récupérer 1 200 : ROI de 20 %.'],
  ]);

  // Version anglaise : titre, sigle ou traduction, explication, exemple, formule (si elle diffère de la française)
  const EN = {
    projet: ['Project', '', 'A temporary effort to create a unique product, service or result. It has a beginning and an end, unlike ongoing operations.'],
    programme: ['Program', '', 'A group of related projects managed in a coordinated way to obtain benefits that managing them separately would not give.'],
    portefeuille: ['Portfolio', '', 'Projects, programs and operations managed together to reach strategic objectives. They do not have to be related.'],
    charte: ['Project charter', '', 'Document issued by the sponsor that formally authorizes the project and gives the project manager authority to use resources.'],
    wbs: ['Work breakdown structure', 'WBS', 'Hierarchical breakdown of all the work to be done. Its lowest level is the work package.'],
    livrable: ['Deliverable', '', 'A unique and verifiable product, result or capability required to complete a process, phase or project.'],
    derive: ['Scope creep', '', 'Uncontrolled growth of the scope, with no adjustment to time, cost or resources.'],
    goldplating: ['Gold plating', '', 'The team deliberately adds features the customer did not ask for. To be avoided.'],
    reference: ['Baseline', '', 'Approved version of the scope, schedule or cost, used to compare against actual results. It changes only through change control.'],
    partie: ['Stakeholder', '', 'A person, group or organization that can affect the project, be affected by it, or believe it is.'],
    changement: ['What to do with a change request', 'Predictive approach', '1. Assess the impact on scope, schedule, cost, quality and risks.\n2. Submit the request to the change control board (CCB) or the designated authority.\n3. If approved, update the plans and baselines.\n4. Inform the stakeholders, then implement.'],
    groupes: ['The 5 process groups', '', '1. Initiating\n2. Planning\n3. Executing\n4. Monitoring and controlling\n5. Closing'],
    cv: ['Cost variance', 'CV', 'Positive: under budget. Negative: over budget.', 'EV = 40,000 and AC = 50,000 give CV = −10,000: over budget.'],
    sv: ['Schedule variance', 'SV', 'Positive: ahead of schedule. Negative: behind. Expressed in value, not in days.', 'EV = 40,000 and PV = 45,000 give SV = −5,000: behind schedule.'],
    cpi: ['Cost performance index', 'CPI', 'Value produced for each unit of money spent. Above 1: under budget. Below 1: over budget.', 'EV = 40,000 and AC = 50,000 give CPI = 0.80.'],
    spi: ['Schedule performance index', 'SPI', 'Above 1: ahead of schedule. Below 1: behind.', 'EV = 40,000 and PV = 50,000 give SPI = 0.80.'],
    eac: ['Estimate at completion', 'EAC', 'Use it when current cost performance is expected to continue.', 'BAC = 100,000 and CPI = 0.80 give EAC = 125,000.'],
    eac2: ['Estimate at completion, one-time variance', 'EAC', 'Use it when the variance was exceptional and the rest will be done at the planned cost.', 'AC = 50,000, BAC = 100,000 and EV = 40,000 give EAC = 110,000.'],
    eac3: ['Estimate at completion, cost and schedule', 'EAC', 'Use it when the remaining work depends on both CPI and SPI.'],
    etc: ['Estimate to complete', 'ETC', 'What is left to spend to finish.'],
    vac: ['Variance at completion', 'VAC', 'Negative: the project is expected to finish over budget.'],
    tcpi: ['To-complete performance index', 'TCPI', 'Performance needed on the remaining work to meet the original budget. Above 1: you must do better than planned.', 'BAC = 100,000, EV = 40,000 and AC = 50,000 give TCPI = 1.20.'],
    evf: ['Earned value', 'EV', 'Budgeted value of the work actually completed.', '', 'EV = % complete × BAC'],
    pv: ['Planned value', 'PV', 'Authorized budget for the work scheduled to be done by the status date.'],
    ac: ['Actual cost', 'AC', 'Cost actually incurred for the work done by the status date.'],
    bac: ['Budget at completion', 'BAC', 'Sum of all budgets planned for the work to be done.'],
    pert: ['Three-point estimate, PERT', 'Beta distribution', 'O: optimistic. M: most likely. P: pessimistic.', 'O = 4, M = 6 and P = 14 give E = 7 days.'],
    tri: ['Three-point estimate, triangular', 'Triangular distribution', 'Simple average of the three estimates.', 'O = 4, M = 6 and P = 14 give E = 8 days.'],
    sigma: ['PERT standard deviation', '', 'Measures the uncertainty of the estimate. About 68% of cases fall within ±1σ and 95% within ±2σ, if the distribution is normal.'],
    marge: ['Total float', '', 'How long an activity can slip without delaying the end of the project. LS and LF: late dates. ES and EF: early dates.', '', 'Float = LS − ES = LF − EF'],
    critique: ['Critical path', '', 'The longest sequence of activities in the project. It determines the shortest possible duration.'],
    crashing: ['Crashing', '', 'Adding resources to shorten the duration for the least extra cost.'],
    fast: ['Fast tracking', '', 'Doing activities in parallel that would normally be done in sequence. Increases the risk of rework.'],
    emv: ['Expected monetary value', 'EMV', 'Negative for a threat, positive for an opportunity. Add up the EMVs to compare options.', 'A 20% risk of losing 10,000 gives EMV = −2,000.', 'EMV = Probability × Impact'],
    risque: ['Risk and issue', '', 'A risk is an uncertain event, positive or negative. An issue has already happened and must be dealt with now.'],
    contingence: ['Contingency reserve', '', 'Budget or time set aside for identified risks. It is part of the cost baseline.'],
    gestion: ['Management reserve', '', 'Budget set aside for unidentified events. It is outside the cost baseline but inside the total budget.'],
    menaces: ['Threat responses', '', 'Escalate: outside the project’s authority.\nAvoid: remove the cause.\nTransfer: insurance, subcontracting.\nMitigate: reduce the probability or the impact.\nAccept: do nothing, or plan a reserve.'],
    opportunites: ['Opportunity responses', '', 'Escalate, exploit, share, enhance, accept.'],
    backlog: ['Product backlog', '', 'Ordered list of what is needed to improve the product. The Product Owner is accountable for it.'],
    sprint: ['Sprint', '', 'Fixed period of one month or less in which the Scrum Team creates a usable increment.'],
    velocite: ['Velocity', '', 'Average amount of work a team finishes per iteration. Used to forecast, not to compare teams.'],
    mvp: ['Minimum viable product', 'MVP', 'First version with just enough features to be useful and to learn from users.'],
    dod: ['Definition of done', 'DoD', 'Shared criteria an increment must meet to be considered finished.'],
    canaux: ['Communication channels', '', 'n is the total number of people, project manager included.', '10 people have 45 possible channels.', 'Channels = (n × (n − 1)) / 2'],
    tuckman: ['Stages of team development', 'Tuckman', '1. Forming\n2. Storming\n3. Norming\n4. Performing\n5. Adjourning'],
    conflits: ['Conflict resolution', '', 'Collaborate: look for a real shared solution.\nCompromise: everyone gives up something.\nSmooth: emphasize the points of agreement.\nForce: decide by authority.\nWithdraw: step back or postpone.'],
    raci: ['RACI matrix', '', 'R: does the work (responsible).\nA: answers for it, only one person per activity (accountable).\nC: asked before (consulted).\nI: told after (informed).'],
    servant: ['Servant leadership', 'Leadership au service de l’équipe', 'Style in which the leader removes obstacles and helps the team grow rather than directing it by authority.'],
    buyin: ['Buy-in', 'Adhésion', 'Genuine support of stakeholders for a decision.', 'We need the sponsor’s buy-in before we start.'],
    lessons: ['Lessons learned', 'Retours d’expérience', 'Knowledge gained during the project, recorded along the way and not only at the end.'],
    procurement: ['Procurement', 'Approvisionnement, achats', 'Obtaining products or services from an outside supplier.'],
    leadlag: ['Lead / Lag', 'Avance / Décalage', 'Lead: the next activity starts earlier. Lag: required delay between two activities.'],
    variation: ['Percentage change', '', 'How much a value went up or down.', 'From 80 to 100: +25%.', 'Change = (New − Old) / Old × 100'],
    pourcentage: ['Share of a total', '', '', '30 out of 120: 25%.', 'Share = Part / Total × 100'],
    trois: ['Rule of three', '', 'If A corresponds to B, then C corresponds to X.', '3 kg cost €12, so 5 kg cost €20.'],
    remise: ['Price before discount', '', 'Write the discount as a decimal: 20% = 0.20.', '€80 after a 20% discount: €100 originally.', 'Original price = Price paid / (1 − Discount)'],
    marque: ['Markup and margin', '', 'Markup is calculated on the purchase cost. Margin is calculated on the selling price.', 'Bought at 50, sold at 80: markup 60%, margin 37.5%.', 'Markup = (Price − Cost) / Cost × 100'],
    roi: ['Return on investment', 'ROI', '', 'Invest 1,000 and get back 1,200: ROI of 20%.', 'ROI = (Return − Cost) / Cost × 100'],
  };
  for (const x of S) {
    const [title, sub, body, example = '', formula = x.fr.formula] = EN[x.id];
    x.en = { title, sub, body, example, formula };
  }
  if (Object.keys(EN).length !== S.length) throw new Error('Traduction en trop');

  root.SEEDS = Object.fromEntries(S.map(x => ['s-' + x.id, { ...x, id: 's-' + x.id }]));
  if (Object.keys(root.SEEDS).length !== S.length) throw new Error('Identifiant de fiche en double');
})(typeof window === 'undefined' ? module.exports : window);
