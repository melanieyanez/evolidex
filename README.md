# Évolidex

Classeur personnel des cartes Pokémon d'Évoli et de ses évolutions. Page statique, sans serveur.

- La collection reste dans le navigateur de l'appareil. « Copier ma sauvegarde » et « Importer une sauvegarde » la transfèrent.
- Chaque jour, GitHub Actions régénère `cards.json`, `sets.json` et `news.json`, puis remet le site en ligne.
- Les réglages (bouton en haut à droite) choisissent les langues, la fréquence d'interrogation de l'API TCGdex et l'heure de sauvegarde.
- Le scan lit les photos sur l'appareil avec [Tesseract.js](https://github.com/naptha/tesseract.js) (dossier `scan/`, licence Apache 2.0).
- `news.json` (sorties à venir) se modifie à la main.

Données : [TCGdex](https://github.com/tcgdex/cards-database) et [PTCG-database](https://github.com/type-null/PTCG-database), licence MIT, et [PTCG-card-data](https://github.com/zsjy947/PTCG-card-data) pour le chinois simplifié, CC0. Images servies par TCGdex.
Sans lien avec Nintendo ou The Pokémon Company.

Prochaines sorties : [Pokémon TCG release dates from Bill's Archive](https://billsarchive.com/calendar.html) (CC BY 4.0), récupérées chaque jour par `sorties.js`.

Scan : trois lecteurs au choix. [PP-OCRv5](https://github.com/PaddlePaddle/PaddleOCR) (Apache 2.0) dans `scan/pp/`, emballé par [browser-ocr](https://github.com/maclejean/browser-ocr) (MIT) ; [Tesseract.js](https://github.com/naptha/tesseract.js) (Apache 2.0) ; Claude par l’API, avec une clé gardée sur le téléphone.
