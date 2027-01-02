// L'édition du jour : mots du jour, gravures, et choix stable pour une date donnée.
'use strict';
(root => {
  // mot | prononciation | nature | sens | en français | exemple | exemple traduit
  const WORDS = `leverage|ˈliːvərɪdʒ|verb|to use something you already have to get a bigger result|tirer parti de|We can leverage the design of the first bridge.|On peut tirer parti de la conception du premier pont.
trade-off|ˈtreɪd ɒf|noun|accepting less of one thing to get more of another|compromis, arbitrage|There is a trade-off between speed and cost.|Il y a un arbitrage entre vitesse et coût.
bottleneck|ˈbɒtlnek|noun|the one step that slows everything else down|goulot d’étranglement|The crane is the bottleneck this week.|La grue est le goulot d’étranglement cette semaine.
streamline|ˈstriːmlaɪn|verb|to make a process simpler and faster|simplifier, fluidifier|Let us streamline the approval process.|Simplifions le circuit de validation.
accountable|əˈkaʊntəbl|adjective|the person who must answer for the result|redevable, garant|One person is accountable for each deliverable.|Une seule personne répond de chaque livrable.
mitigate|ˈmɪtɪɡeɪt|verb|to make a risk or a problem less serious|atténuer|Early orders mitigate the risk of delay.|Commander tôt atténue le risque de retard.
contingency|kənˈtɪndʒənsi|noun|something kept ready in case things go wrong|provision, plan de secours|We kept a 10% contingency in the budget.|On a gardé une provision de 10 % dans le budget.
stakeholder|ˈsteɪkhəʊldə|noun|anyone who affects a project or is affected by it|partie prenante|The residents are stakeholders too.|Les riverains sont aussi des parties prenantes.
to align|əˈlaɪn|verb|to make sure people share the same view|se mettre d’accord|We need to align before the client meeting.|Il faut se mettre d’accord avant la réunion client.
feasible|ˈfiːzəbl|adjective|possible to do with the means you have|faisable|Is a June opening feasible?|Une ouverture en juin est-elle faisable ?
overhead|ˈəʊvəhed|noun|regular costs not tied to one product or project|frais généraux|The overhead is included in the unit price.|Les frais généraux sont inclus dans le prix unitaire.
benchmark|ˈbentʃmɑːk|noun|a reference you compare against|référence|Last year’s costs are our benchmark.|Les coûts de l’an dernier sont notre référence.
thorough|ˈθʌrə|adjective|careful and complete|minutieux, approfondi|She made a thorough inspection.|Elle a fait une inspection minutieuse.
to postpone|pəˈspəʊn|verb|to move to a later date|reporter|The pour was postponed because of the wind.|Le coulage a été reporté à cause du vent.
insight|ˈɪnsaɪt|noun|a clear understanding that was not obvious|éclairage, compréhension fine|The site visit gave us a useful insight.|La visite du site nous a donné un éclairage utile.
compelling|kəmˈpelɪŋ|adjective|strong enough to convince|convaincant|You need a compelling reason to change supplier.|Il faut une raison convaincante pour changer de fournisseur.
to delegate|ˈdelɪɡeɪt|verb|to give a task, and the means to do it, to someone|déléguer|A good manager learns to delegate early.|Un bon responsable apprend tôt à déléguer.
ownership|ˈəʊnəʃɪp|noun|feeling responsible for something until it is done|prise en main, responsabilité|He took ownership of the problem.|Il a pris le problème en main.
commitment|kəˈmɪtmənt|noun|a firm promise|engagement|A date given to the client is a commitment.|Une date donnée au client est un engagement.
actually|ˈæktʃuəli|adverb|in fact; it does not mean “at the moment”|en fait (pas « actuellement »)|It actually costs less than we thought.|En fait, ça coûte moins que prévu.
eventually|ɪˈventʃuəli|adverb|in the end, after some time; not “possibly”|finalement (pas « éventuellement »)|They eventually signed the contract.|Ils ont finalement signé le contrat.
to assume|əˈsjuːm|verb|to believe something without proof|supposer (pas « assumer »)|I assumed the drawing was up to date.|Je supposais que le plan était à jour.
issue|ˈɪʃuː|noun|a problem that exists now, unlike a risk|problème (pas « issue »)|We have an issue with the bearings.|On a un problème avec les appuis.
comprehensive|ˌkɒmprɪˈhensɪv|adjective|covering everything|complet (pas « compréhensif »)|We need a comprehensive report.|Il nous faut un rapport complet.
sensible|ˈsensəbl|adjective|showing good judgement|raisonnable (pas « sensible »)|Waiting two days is the sensible choice.|Attendre deux jours est le choix raisonnable.
to achieve|əˈtʃiːv|verb|to succeed in reaching a goal|atteindre, réussir (pas « achever »)|We achieved the strength we needed.|On a atteint la résistance voulue.
resilient|rɪˈzɪliənt|adjective|able to recover after a shock|résistant, qui se relève|A resilient network has two routes.|Un réseau résilient a deux itinéraires.
to foster|ˈfɒstə|verb|to help something grow|encourager, favoriser|Short meetings foster trust.|Des réunions courtes favorisent la confiance.
scope creep|ˈskəʊp kriːp|noun|slow growth of a project, without approval|dérive du périmètre|Small favours are how scope creep begins.|La dérive du périmètre commence par de petits services.
lead time|ˈliːd taɪm|noun|the time between ordering and receiving|délai d’approvisionnement|The cables have a six-month lead time.|Les câbles ont un délai de six mois.
workaround|ˈwɜːkəraʊnd|noun|a temporary way to avoid a problem|solution de contournement|We found a workaround until the part arrives.|On a trouvé un contournement en attendant la pièce.
milestone|ˈmaɪlstəʊn|noun|an important point in a schedule|jalon|Closing the deck is the next milestone.|Le clavage du tablier est le prochain jalon.
to outweigh|aʊtˈweɪ|verb|to be more important than|l’emporter sur|The benefits outweigh the cost.|Les bénéfices l’emportent sur le coût.
blunt|blʌnt|adjective|very direct, sometimes too much|direct, abrupt|Let me be blunt: this will not work.|Je vais être direct : ça ne marchera pas.
tactful|ˈtæktfl|adjective|careful not to hurt people|plein de tact|He gave a tactful answer.|Il a donné une réponse pleine de tact.
to acknowledge|əkˈnɒlɪdʒ|verb|to say that you accept or have received something|reconnaître, accuser réception|First, acknowledge the mistake.|D’abord, reconnais l’erreur.
to clarify|ˈklærəfaɪ|verb|to make easier to understand|clarifier|Could you clarify the second point?|Pouvez-vous clarifier le deuxième point ?
consensus|kənˈsensəs|noun|a decision everyone can live with|consensus|Consensus does not mean everyone is delighted.|Un consensus ne veut pas dire que tous sont ravis.
deadlock|ˈdedlɒk|noun|a situation where nobody can move|impasse, blocage|The talks reached a deadlock.|Les discussions sont dans l’impasse.
leeway|ˈliːweɪ|noun|freedom to change or adapt|marge de manœuvre|The contract gives us little leeway.|Le contrat laisse peu de marge de manœuvre.
to curb|kɜːb|verb|to limit something that is growing|freiner, limiter|New rules aim to curb noise at night.|De nouvelles règles visent à limiter le bruit la nuit.
levy|ˈlevi|noun|a tax or an official charge|taxe, prélèvement|A levy on carbon raises the price of steel.|Une taxe sur le carbone augmente le prix de l’acier.
compliance|kəmˈplaɪəns|noun|respecting a rule or a standard|conformité|The inspector checks compliance with the code.|L’inspecteur vérifie la conformité à la norme.
to enforce|ɪnˈfɔːs|verb|to make sure a rule is obeyed|faire respecter|The city enforces the speed limit.|La ville fait respecter la limite de vitesse.
loophole|ˈluːphəʊl|noun|a gap in a rule that lets people avoid it|faille, vide juridique|They closed a loophole in the law.|Ils ont comblé une faille de la loi.
downturn|ˈdaʊntɜːn|noun|a period when business gets worse|ralentissement, repli|Construction suffers first in a downturn.|La construction souffre d’abord en cas de repli.
turnover|ˈtɜːnəʊvə|noun|total sales; also, how often staff leave|chiffre d’affaires ; rotation du personnel|High staff turnover is expensive.|Une forte rotation du personnel coûte cher.
revenue|ˈrevənjuː|noun|the money a company receives, before costs|recettes, chiffre d’affaires|Revenue rose, but profit fell.|Les recettes ont monté, mais le bénéfice a baissé.
to hedge|hedʒ|verb|to protect yourself against a possible loss|se couvrir|They hedged against a rise in fuel prices.|Ils se sont couverts contre une hausse du carburant.
volatile|ˈvɒlətaɪl|adjective|changing quickly and without warning|instable|Steel prices are volatile this year.|Les prix de l’acier sont instables cette année.
shortage|ˈʃɔːtɪdʒ|noun|not enough of something|pénurie|There is a shortage of welders.|Il y a une pénurie de soudeurs.
procurement|prəˈkjʊəmənt|noun|the process of buying goods and services|achats, approvisionnement|Procurement starts before the design is finished.|Les achats commencent avant la fin des études.
tender|ˈtendə|noun|a formal offer to do work at a stated price|offre, appel d’offres|Four companies submitted a tender.|Quatre entreprises ont remis une offre.
to bid|bɪd|verb|to offer a price for a contract|soumissionner, faire une offre|We decided not to bid.|On a décidé de ne pas soumissionner.
liability|ˌlaɪəˈbɪləti|noun|legal responsibility for something|responsabilité juridique|Apologizing is not admitting liability.|S’excuser n’est pas reconnaître sa responsabilité.
handover|ˈhændəʊvə|noun|passing work or a building to someone else|passation, remise|The handover takes place on Monday.|La passation a lieu lundi.
backlog|ˈbæklɒɡ|noun|work waiting to be done|travail en attente|We have a backlog of forty drawings.|On a quarante plans en attente.
setback|ˈsetbæk|noun|a problem that delays progress|contretemps, revers|The flood was a serious setback.|La crue a été un sérieux contretemps.
to pinpoint|ˈpɪnpɔɪnt|verb|to find exactly|localiser, cerner précisément|We pinpointed the source of the leak.|On a localisé l’origine de la fuite.
foresight|ˈfɔːsaɪt|noun|the ability to see what may happen|prévoyance|Her foresight saved us a month.|Sa prévoyance nous a fait gagner un mois.`.split('\n').map(l => { const [id, ipa, kind, means, fr, ex, exFr] = l.split('|'); return { id, ipa, kind, means, fr, ex, exFr }; });
  const KINDS = { noun: 'nom', verb: 'verbe', adjective: 'adjectif', adverb: 'adverbe' };

  // un rang par jour ; chaque liste est parcourue en entier avant de recommencer
  const number = day => Math.round(Date.parse(day + 'T00:00:00Z') / 864e5);
  const at = (list, day, shuffle, salt, skip = 0) => { const l = shuffle(list, 'edition ' + salt); return l.length ? l[(number(day) + skip) % l.length] : null; };

  // ---- gravures : traits fins, calculés
  const f = n => n.toFixed(1), path = d => `<path d="${d}"/>`, ring = (x, y, r) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}"/>`, draw = s => `<svg class="art" viewBox="0 0 400 240" aria-hidden="true">${s}</svg>`;
  const curve = (fn, n = 160) => 'M' + Array.from({ length: n + 1 }, (_, i) => fn(i / n).map(f).join(' ')).join('L');
  const ART = {
    word(n) { const k = 2 + n % 3; return draw(path(Array.from({ length: 26 }, (_, j) => curve(t => [t * 400, 120 + Math.sin(t * Math.PI) * 92 * Math.sin(t * Math.PI * 2 * k + j / 26 * Math.PI * 2)])).join(''))); },
    news(n) {
      const turn = n % 12 / 12 * Math.PI / 6, out = [ring(200, 120, 108)];
      for (let i = 0; i < 12; i++) { const a = Math.sin(turn + i * Math.PI / 12); out.push(`<ellipse cx="200" cy="120" rx="${f(Math.abs(a) * 108)}" ry="108"/>`); }
      for (let i = 1; i < 14; i++) { const y = -108 + i * 216 / 14, x = Math.sqrt(108 * 108 - y * y); out.push(path(`M${f(200 - x)} ${f(120 + y)}H${f(200 + x)}`)); }
      return draw(out.join(''));
    },
    pm(n) {
      const c = 11 + n % 4, out = ['M0 176H400M0 181H400', 'M118 214V34M122 214V34M278 214V34M282 214V34'];
      for (const x of [120, 280]) for (let i = 1; i <= c; i++) for (const s of [-1, 1]) out.push(`M${x} ${f(36 + i * 5)}L${f(x + s * i * 78 / c)} 176`);
      for (let j = 0; j < 7; j++) out.push(curve(t => [t * 400, 212 + j * 4 + Math.sin(t * 22 + j) * 1.6]));
      return draw(path(out.join('')));
    },
    book(n) {
      const c = 15 + n % 5, out = [];
      for (const s of [-1, 1]) for (let i = 0; i < c; i++) { const u = i / (c - 1), lift = 78 * (1 - u), w = 150 - 26 * (1 - u); out.push(curve(t => [200 + s * t * w, 196 - Math.sin(t * Math.PI * .62) * lift * 1.5 - t * 10 * (1 - u) + 14 * Math.sin(t * Math.PI)], 48)); }
      out.push('M50 196V206H196Q200 212 204 206H350V196');
      return draw(path(out.join('')));
    },
    work(n) { // un pont en arc
      const c = 14 + n % 5, out = ['M0 92H400M0 97H400'];
      for (let j = 0; j < 5; j++) out.push(curve(t => [40 + j * 2 + t * (320 - j * 4), 205 - Math.sin(t * Math.PI) * (104 - j * 3)]));
      for (let i = 1; i < c; i++) { const t = i / c, x = 40 + t * 320; out.push(`M${f(x)} 97V${f(205 - Math.sin(t * Math.PI) * 104)}`); }
      return draw(path(out.join('')));
    },
    people(n) { const r = 7 + n % 3, out = []; for (let i = 1; i <= 13; i++) out.push(ring(152, 120, i * r), ring(248, 120, i * r)); return draw(out.join('')); },
  };
  // des illusions d'optique : le biais de l'œil, pour présenter ceux de l'esprit
  const ILLUSIONS = [
    { en: 'The two centre circles are the same size.', fr: 'Les deux cercles du centre ont la même taille.', svg: () => { const out = [ring(115, 120, 20), ring(300, 120, 20)]; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; out.push(ring(115 + 72 * Math.cos(a), 120 + 72 * Math.sin(a), 32)); } for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; out.push(ring(300 + 33 * Math.cos(a), 120 + 33 * Math.sin(a), 8)); } return out.join(''); } },
    { en: 'The two long lines have the same length.', fr: 'Les deux grands traits ont la même longueur.', svg: () => path('M90 80H310M90 80l26 -20M90 80l26 20M310 80l-26 -20M310 80l-26 20M90 170H310M90 170l-26 -20M90 170l-26 20M310 170l26 -20M310 170l26 20') },
    { en: 'The two horizontal lines are straight.', fr: 'Les deux traits horizontaux sont droits.', svg: () => { let d = 'M0 84H400M0 156H400'; for (let i = 0; i < 24; i++) { const a = (i + .5) * Math.PI / 24, r = Math.min(200 / Math.abs(Math.cos(a)), 120 / Math.abs(Math.sin(a))); d += `M${f(200 - r * Math.cos(a))} ${f(120 - r * Math.sin(a))}L${f(200 + r * Math.cos(a))} ${f(120 + r * Math.sin(a))}`; } return path(d); } },
    { en: 'The long diagonals are parallel.', fr: 'Les grandes diagonales sont parallèles.', svg: () => { let d = ''; for (let k = 0; k < 5; k++) { const x = 20 + k * 65; d += `M${x} 220L${x + 100} 20`; for (let i = 1; i < 12; i++) { const px = x + i * 100 / 12, py = 220 - i * 200 / 12; d += k % 2 ? `M${f(px - 9)} ${f(py)}h18` : `M${f(px)} ${f(py - 9)}v18`; } } return path(d); } },
  ];
  const art = (kind, day) => { const n = number(day); if (kind !== 'bias') return { svg: ART[kind](n) }; const i = ILLUSIONS[n % ILLUSIONS.length]; return { svg: draw(i.svg()), note: { en: i.en, fr: i.fr } }; };
  Object.assign(root, { Daily: { WORDS, KINDS, ILLUSIONS, number, at, art } });
})(typeof window === 'undefined' ? module.exports : window);
