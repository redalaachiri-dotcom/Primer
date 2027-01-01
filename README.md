# Primer

Fiches du quotidien : formules, définitions, vocabulaire et mémos. App web installable, utilisable hors connexion, synchronisée entre appareils. Interface en anglais ; contenu des fiches en anglais ou en français (bouton en haut à droite).

- `content.js` : fiches de départ
- `core.js` : fusion, révision espacée, recherche, formules, calculs
- `sync.js` : synchronisation avec un dépôt GitHub privé : `primer.json` (modifications et progression) et `packs/*.json` (fiches fournies, en lecture seule)
- `app.js`, `style.css` : interface

Aucune donnée personnelle ni clé ne doit être ajoutée à ce dépôt : elles vont dans le dépôt privé de données.

Tests : `node --test test/*.test.js`. Essai local : `python3 -m http.server`, puis http://localhost:8000.
