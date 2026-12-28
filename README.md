# Kifrigo

Application web installable qui propose des recettes réalisables avec ce qu'il y a dans la cuisine.

- `npm install` puis `npm run dev` : lancer en local
- `npm run valider` : contrôler les recettes (`-- --photos` vérifie aussi les images en ligne)
- `npm test` : tests des portions, du filtre et des exclusions
- `npm run build` : valide, compile et prépare la version publiée

Chaque envoi sur `main` est validé, testé puis publié sur GitHub Pages.

Les recettes sont dans `src/data/recettes.json`, avec leurs sources. Les photos viennent de Wikimedia Commons, créditées dans chaque fiche. Les vidéos sont lues par le lecteur officiel de TikTok.
