// Fiches de départ. Elles sont fournies avec l'app ; une fiche modifiée ou supprimée est enregistrée dans les données synchronisées.
'use strict';
(root => {
  const S = [];
  const add = (theme, type, rows) => rows.forEach(([id, title, sub, body, formula = '', example = '']) =>
    S.push({ id, theme, type, title, sub, body, formula, example }));

  add('PMP bases', 'definition', [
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
  add('PMP bases', 'memo', [
    ['changement', 'Que faire d’une demande de changement ?', 'Approche prédictive', '1. Évaluer l’impact sur le périmètre, le délai, le coût, la qualité et les risques.\n2. Soumettre la demande au comité de maîtrise des changements (CCB) ou à l’autorité prévue.\n3. Si elle est approuvée, mettre à jour les plans et les références de base.\n4. Informer les parties prenantes, puis exécuter.'],
    ['groupes', 'Les 5 groupes de processus', 'Process groups', '1. Démarrage\n2. Planification\n3. Exécution\n4. Surveillance et maîtrise\n5. Clôture'],
  ]);

  add('PMP coûts', 'formule', [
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
  add('PMP coûts', 'definition', [
    ['pv', 'Valeur planifiée', 'PV, planned value', 'Budget autorisé pour le travail qui devait être accompli à la date d’analyse.'],
    ['ac', 'Coût réel', 'AC, actual cost', 'Coût effectivement engagé pour le travail accompli à la date d’analyse.'],
    ['bac', 'Budget à l’achèvement', 'BAC, budget at completion', 'Somme de tous les budgets prévus pour le travail à accomplir.'],
  ]);

  add('PMP délais', 'formule', [
    ['pert', 'Estimation à trois points, PERT', 'Beta distribution', 'O : optimiste. M : la plus probable. P : pessimiste.', 'E = (O + 4M + P) / 6', 'O = 4, M = 6 et P = 14 donnent E = 7 jours.'],
    ['tri', 'Estimation à trois points, triangulaire', 'Triangular distribution', 'Moyenne simple des trois estimations.', 'E = (O + M + P) / 3', 'O = 4, M = 6 et P = 14 donnent E = 8 jours.'],
    ['sigma', 'Écart-type PERT', 'Standard deviation', 'Mesure l’incertitude de l’estimation. Environ 68 % des cas se trouvent à ±1σ et 95 % à ±2σ, si la distribution est normale.', 'σ = (P − O) / 6'],
    ['marge', 'Marge totale', 'Total float', 'Retard possible d’une activité sans décaler la fin du projet. LS et LF : dates au plus tard. ES et EF : dates au plus tôt.', 'Marge = LS − ES = LF − EF'],
  ]);
  add('PMP délais', 'definition', [
    ['critique', 'Chemin critique', 'Critical path', 'Séquence d’activités la plus longue du projet. Elle détermine la durée la plus courte possible.'],
    ['crashing', 'Compression des délais', 'Crashing', 'Ajouter des ressources pour raccourcir la durée au moindre coût supplémentaire.'],
    ['fast', 'Exécution accélérée', 'Fast tracking', 'Mener en parallèle des activités normalement successives. Augmente le risque de reprise du travail.'],
  ]);

  add('PMP risques', 'formule', [
    ['emv', 'Valeur monétaire attendue', 'EMV, expected monetary value', 'Négative pour une menace, positive pour une opportunité. On additionne les EMV pour comparer des options.', 'EMV = Probabilité × Impact', '20 % de risque de perdre 10 000 donnent EMV = −2 000.'],
  ]);
  add('PMP risques', 'definition', [
    ['risque', 'Risque et problème', 'Risk / Issue', 'Un risque est un événement incertain, positif ou négatif. Un problème est déjà arrivé et doit être traité maintenant.'],
    ['contingence', 'Réserve pour aléas', 'Contingency reserve', 'Budget ou temps prévu pour les risques identifiés. Il fait partie de la référence de base des coûts.'],
    ['gestion', 'Réserve de gestion', 'Management reserve', 'Budget prévu pour les imprévus non identifiés. Il est hors de la référence de base des coûts, mais dans le budget total.'],
  ]);
  add('PMP risques', 'memo', [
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

  add('PMP équipe', 'formule', [
    ['canaux', 'Canaux de communication', 'Communication channels', 'n est le nombre total de personnes, chef de projet compris.', 'Canaux = (n × (n − 1)) / 2', '10 personnes ont 45 canaux possibles.'],
  ]);
  add('PMP équipe', 'memo', [
    ['tuckman', 'Les étapes de la vie d’une équipe', 'Tuckman', '1. Formation (forming)\n2. Confrontation (storming)\n3. Normalisation (norming)\n4. Performance (performing)\n5. Dissolution (adjourning)'],
    ['conflits', 'Résoudre un conflit', 'Conflict resolution', 'Collaborer : chercher une vraie solution commune.\nCompromis : chacun cède un peu.\nApaiser : insister sur les points d’accord.\nImposer : décider par l’autorité.\nÉviter : se retirer ou reporter.'],
    ['raci', 'Matrice RACI', 'RACI', 'R : réalise le travail (responsible).\nA : en répond, une seule personne par activité (accountable).\nC : consulté avant (consulted).\nI : informé après (informed).'],
  ]);
  add('PMP équipe', 'vocabulaire', [
    ['servant', 'Servant leadership', 'Leadership au service de l’équipe', 'Style où le responsable lève les obstacles et aide l’équipe à progresser plutôt que de la diriger par l’autorité.'],
    ['buyin', 'Buy-in', 'Adhésion', 'Soutien réel des parties prenantes à une décision.', '', 'We need the sponsor’s buy-in before we start.'],
    ['lessons', 'Lessons learned', 'Retours d’expérience', 'Connaissances acquises pendant le projet, notées au fil de l’eau et pas seulement à la fin.'],
    ['procurement', 'Procurement', 'Approvisionnement, achats', 'Obtention de produits ou de services auprès d’un fournisseur extérieur.'],
    ['leadlag', 'Lead / Lag', 'Avance / Décalage', 'Lead : l’activité suivante démarre plus tôt. Lag : délai imposé entre deux activités.'],
  ]);

  add('Formules du quotidien', 'formule', [
    ['variation', 'Variation en pourcentage', '', 'De combien une valeur a augmenté ou baissé.', 'Variation = (Nouveau − Ancien) / Ancien × 100', 'De 80 à 100 : +25 %.'],
    ['pourcentage', 'Part d’un total', '', '', 'Part = Partie / Total × 100', '30 sur 120 : 25 %.'],
    ['trois', 'Règle de trois', '', 'Si A correspond à B, alors C correspond à X.', 'X = (B × C) / A', '3 kg coûtent 12 €, donc 5 kg coûtent 20 €.'],
    ['remise', 'Retrouver le prix avant remise', '', 'Remise écrite en décimal : 20 % = 0,20.', 'Prix initial = Prix payé / (1 − Remise)', '80 € après 20 % de remise : 100 € au départ.'],
    ['marque', 'Taux de marge et taux de marque', '', 'Le taux de marge se calcule sur le coût d’achat. Le taux de marque se calcule sur le prix de vente.', 'Taux de marge = (Prix − Coût) / Coût × 100', 'Acheté 50, vendu 80 : marge 60 %, marque 37,5 %.'],
    ['roi', 'Retour sur investissement', 'ROI', '', 'ROI = (Gain − Coût) / Coût × 100', 'Investir 1 000 et récupérer 1 200 : ROI de 20 %.'],
  ]);

  root.SEEDS = Object.fromEntries(S.map(x => ['s-' + x.id, { ...x, id: 's-' + x.id }]));
  if (Object.keys(root.SEEDS).length !== S.length) throw new Error('Identifiant de fiche en double');
})(typeof window === 'undefined' ? module.exports : window);
