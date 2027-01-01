# Kifrigo

Application web installable qui propose des recettes réalisables avec ce qu'il y a dans la cuisine.

- `npm install` puis `npm run dev` : lancer en local
- `npm run valider` : contrôler les recettes (`-- --photos` vérifie aussi les images en ligne)
- `npm test` : tests des portions, du filtre et des exclusions
- `npm run build` : valide, compile et prépare la version publiée

Chaque envoi sur `main` est validé, testé puis publié sur GitHub Pages.

Les recettes sont dans `src/data/recettes.json`, avec leurs sources. Les photos viennent de Wikimedia Commons et d’Unsplash, créditées dans chaque fiche. Les vidéos sont lues par le lecteur officiel de TikTok.

- `src/data/videos.json` est produit par `scripts/videos.py`, `ingredients.json` par `scripts/catalogue.py` et les dessins des étapes sont associés par `scripts/scenes.py`.
- Les techniques expliquées sont dans `src/lib/techniques.ts`, la liste de courses dans `src/lib/courses.ts`.

- Le passage régulier « nouvelles recettes TikTok » suit `scripts/nouveautes/METHODE.md`, avec l’aide de `scripts/nouveautes.py`.

## Synchronisation entre appareils
Elle passe par une base Firebase Realtime Database (offre gratuite), dont l'adresse est dans `src/lib/adresse.ts`. Sans adresse, le bloc n'apparaît pas dans les réglages. Les règles à publier dans la console sont dans `firebase/regles.json`. Tout est chiffré sur l'appareil avec le code de synchronisation. Pour essayer avec l'émulateur : `VITE_SYNCHRO=http://demo.localhost:9000 npx vite build`.
