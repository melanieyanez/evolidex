# Évolidex

Classeur personnel des cartes Pokémon d'Évoli et de ses évolutions. Page statique, sans serveur.

- La collection reste dans le navigateur de l'appareil. « Copier ma sauvegarde » et « Importer une sauvegarde » la transfèrent.
- Chaque lundi, GitHub Actions régénère `cards.json` et `sets.json`, puis remet le site en ligne.
- Les réglages (bouton en haut à droite) choisissent les langues, la fréquence d'interrogation de l'API TCGdex et l'heure de sauvegarde.
- Le scan lit les photos sur l'appareil avec [Tesseract.js](https://github.com/naptha/tesseract.js) (dossier `scan/`, licence Apache 2.0).
- `news.json` (sorties à venir) se modifie à la main.

Données : [TCGdex](https://github.com/tcgdex/cards-database) et [PTCG-database](https://github.com/type-null/PTCG-database), licence MIT, et [PTCG-card-data](https://github.com/zsjy947/PTCG-card-data) pour le chinois simplifié, CC0. Images servies par TCGdex.
Sans lien avec Nintendo ou The Pokémon Company.
