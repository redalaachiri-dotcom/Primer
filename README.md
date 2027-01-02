# Primer

Deux apps en une, Soft skills et Hard skills : une lecture détendue, avec des fiches et des outils. Installable, utilisable hors connexion, synchronisée entre appareils. Interface en anglais ; contenu des fiches en anglais ou en français.

- `content.js` : fiches de départ
- `core.js` : fusion, recherche, formules, calculs
- `sync.js` : synchronisation avec un dépôt GitHub privé : `primer.json` (modifications et progression) et `packs/*.json` (fiches fournies, en lecture seule)
- Bias : scénarios (`packs/*.json`, champ `scenarios`, privé) et journal des décisions (`dec/<id>`)
- `project.js` : carte du projet (phases, étapes, dessin du pont)
- `people.js` : guides de conversation et situations à lire
- `daily.js` : l'édition du jour (mots, gravures, choix par date)
- `brief.js` : l'édition écrite chaque matin par Claude, lue sur la branche `claude/daily` ; consignes dans `tools/BRIEF.md`
- `books.js` : les livres du jour
- `works.js` : la liste des ouvrages ; `tools/works.js` prépare textes et photos sur la branche `works`
- `news.js` : sources et lecture des nouvelles ; `tools/news.js` les relève chaque heure (`.github/workflows/news.yml`) et les dépose sur la branche `news`
- `know.js` : articles de Wikipédia tirés au hasard (General knowledge)
- `calc.js` : calculs et conversions
- `app.js`, `style.css` : interface

Aucune donnée personnelle ni clé ne doit être ajoutée à ce dépôt : elles vont dans le dépôt privé de données.

Tests : `node --test test/*.test.js`. Essai local : `python3 -m http.server`, puis http://localhost:8000.
