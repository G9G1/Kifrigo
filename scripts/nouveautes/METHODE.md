# Nouvelles recettes TikTok : la méthode

But : à chaque passage, ajouter à Kifrigo les plats qui tournent sur TikTok et qui manquent, puis avancer dans la liste des produits jusqu'à les avoir tous regardés, et recommencer.

## Ce qu'on peut lire
- TikTok interdit la lecture automatique de ses pages. On ne l'ouvre pas et on ne contourne pas ce refus.
- La recherche web, limitée au site tiktok.com, donne la légende des vidéos (souvent les ingrédients) et leur lien. Elle ne donne ni les « j'aime » ni un tri par date, et sort beaucoup d'anciennes vidéos.
- La date d'une vidéo se lit dans son numéro : `python3 scripts/nouveautes.py date <lien>`.
- La presse cuisine et les classements (Google, blogs, magazines) disent quels plats montent en ce moment.

## Un passage
1. Partir de `main` à jour, sur une branche neuve.
2. Tendances : 3 ou 4 recherches web du mois en cours, en français et en anglais (« recette virale TikTok <mois> <année> », « viral TikTok recipes <month> <year> »), puis lire 3 à 5 articles récents.
3. Produits : `python3 scripts/nouveautes.py produits 30`, puis pour chacun une recherche « recette <produit> virale <année> » limitée à tiktok.com. Garder d'abord les vidéos de moins d'un an.
4. Trier : `python3 scripts/nouveautes.py connu "<nom>" "<nom anglais>"`. Ne garder que les plats qui manquent vraiment. Une simple variante d'un plat déjà là ne compte pas. Viser 10 à 20 plats ; moins si rien de nouveau ne vaut le coup.
5. Écrire les recettes dans `scripts/plats/nouveautes.txt`, sous une ligne « # <date> ». Avec nos mots et nos quantités, jamais en recopiant une légende. Penser aux quantités pour 2 (œufs entiers), aux cuissons à cœur et aux aliments crus.
6. Un ingrédient inconnu s'ajoute dans `scripts/catalogue.py`, puis `python3 scripts/catalogue.py`.
7. `python3 scripts/plats.py` : 0 erreur attendue.
8. Autres noms (anglais, argot) dans `src/data/tiktok.json`, avec « tiktok tik tok viral tendance » pour un plat viral.
9. Photos : une belle photo par plat, regardée à l'œil. Réutiliser `scripts/photos-unsplash.txt` ou y ajouter une photo Unsplash. Ranger le plat dans EXACTES (c'est ce plat) ou VOISINES (un plat proche) de `scripts/photos_unsplash.py`, puis :
   `git show c09f155:src/data/photos-plats.json > src/data/photos-plats.json && python3 scripts/photos_unsplash.py`
10. Noter les produits regardés : `python3 scripts/nouveautes.py vus <produit> …` (seulement ceux vraiment cherchés).
11. `npm run valider`, `npm test`, `npm run build`, puis regarder les nouvelles fiches dans un navigateur, pour 2 et pour 4 personnes.
12. Ouvrir une pull request avec la liste des plats et leurs sources.

La mise en ligne se fait en fusionnant dans `main`.
