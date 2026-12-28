import { FAMILLES, INGREDIENTS, baseDe, court } from './donnees'
import type { LigneIngredient, Recette, Unite } from './types'

/** « J'ai plus de crème » : par quoi remplacer un ingrédient, et combien en mettre. */
export interface Option { id: string; q: number; u: Unite; note?: string }
type Quand = 'sale' | 'sucre'
type Regle = [id: string, ratio: number, u?: Unite, note?: string, quand?: Quand]
/** Poids moyen d'une pièce, en grammes. */
const PIECE: Record<string, number> = { oignon: 100, 'oignons-rouges': 100, 'oignons-nouveaux': 20, echalotes: 30, ail: 5, oeuf: 50, citrons: 120, 'citrons-verts': 80, tomate: 120, carotte: 100, courgette: 250, poivron: 160, 'poivron-rouge': 160, 'jambon-blanc': 45, 'blanc-de-dinde-en-tranches': 45, 'jambon-cru': 15, 'pain-de-mie': 25, 'pate-brisee': 1, 'pate-feuilletee': 1, 'pate-sablee': 1, 'pate-filo': 1, 'feuilles-de-brick': 1, 'tortillas-de-ble': 1, 'tortillas-de-mais': 1, 'pain-pita': 1, 'pate-a-pizza': 1, pomme: 150, poires: 150, peches: 130, abricots: 45, betterave: 150, navets: 120, panais: 130, poireaux: 200, merguez: 60, bacon: 15, 'pilons-de-poulet': 100, 'cuisse-poulet': 250, 'hauts-de-cuisse': 130, 'sucre-vanille': 8 }
const TAILLE: Record<Exclude<Unite, 'piece'>, number> = { g: 1, ml: 1, cs: 15, cc: 5, pincee: .4 }
const taille = (id: string, u: Unite) => u === 'piece' ? PIECE[id] : TAILLE[u]
/** ratio = grammes (ou ml) du remplaçant pour 1 g (ou ml) de l'original. */
const R: Record<string, Regle[]> = {
  creme: [['creme-fraiche-epaisse', 1, 'g', 'Détends-la avec un peu de lait.'], ['creme-de-soja', 1, 'ml', undefined, 'sale'], ['lait-coco', 1, 'ml', 'Le plat aura un petit goût de coco.', 'sale'], ['mascarpone', .7, 'g', 'Plus riche : détends-le avec un peu de lait.'], ['ricotta', .8, 'g', 'Mixe-la avec un peu de lait pour la rendre lisse.', 'sale'], ['yaourt-grec', .8, 'g', 'Ajoute-le hors du feu, sinon il tranche.', 'sale'], ['lait', 1, 'ml', 'Plus liquide : ajoute 1 c. à soupe de maïzena pour 25 cl.', 'sale']],
  'creme-fraiche-epaisse': [['creme', 1, 'ml', 'Un peu plus liquide : laisse réduire.'], ['yaourt-grec', 1, 'g', 'Ajoute-le hors du feu, sinon il tranche.'], ['fromage-blanc', 1, 'g', 'Ajoute-le hors du feu.'], ['creme-de-soja', 1, 'ml', undefined, 'sale'], ['mascarpone', .8, 'g'], ['ricotta', 1, 'g', undefined, 'sale']],
  lait: [['lait-sans-lactose', 1], ['boisson-au-soja', 1, 'ml', 'Sans sucre pour un plat salé.'], ['boisson-a-l-avoine', 1, 'ml', 'Sans sucre pour un plat salé.'], ['boisson-a-l-amande', 1, 'ml', undefined, 'sucre'], ['creme', .5, 'ml', 'Complète avec autant d’eau.']],
  'lait-coco': [['creme-de-coco', .6, 'ml', 'Complète avec de l’eau.'], ['creme', 1, 'ml', 'Le goût de coco disparaît.'], ['creme-de-soja', 1, 'ml', 'Le goût de coco disparaît.']],
  beurre: [['margarine', 1, 'g', 'Prends-en une pour la cuisson.'], ['huile-olive', .8, 'cs', undefined, 'sale'], ['huile-neutre', .8, 'ml', 'Le résultat est un peu moins fondant.'], ['huile-de-coco', .9, 'g', 'Elle donne un goût de coco si elle est vierge.', 'sucre'], ['compote', 1, 'g', 'Seulement dans un gâteau ou des muffins : ils seront plus légers et plus moelleux.', 'sucre']],
  'huile-olive': [['huile-neutre', 1], ['beurre', 1.1, 'g', 'À feu doux : il brûle plus vite.', 'sale']],
  'huile-neutre': [['huile-olive', 1, undefined, 'Son goût se sent plus.'], ['beurre', 1.1, 'g', 'À feu doux : il brûle plus vite.']],
  'huile-de-sesame': [['huile-neutre', 1, undefined, 'Ajoute quelques graines de sésame si tu en as.']],
  oeuf: [['compote', 1.2, 'g', 'Seulement pour lier un gâteau : il sera plus dense.', 'sucre'], ['yaourt', 1.2, 'g', 'Seulement pour lier une pâte.'], ['maizena', .3, 'cs', 'Délaye chaque cuillère dans 2 c. à soupe d’eau. Seulement pour lier.', 'sale']],
  farine: [['farine-complete', 1, 'g', 'Ajoute un peu plus de liquide.'], ['farine-de-riz', 1, 'g', 'Pour épaissir une sauce. Un gâteau ne gonflera pas pareil.', 'sale'], ['maizena', .5, 'g', 'Seulement pour épaissir une sauce.', 'sale']],
  maizena: [['fecule-de-pomme-de-terre', 1], ['farine', 2, undefined, 'Laisse cuire 2 min de plus.']],
  'fromage-rape': [['emmental', 1, 'g'], ['comte', 1, 'g'], ['gruyere', 1, 'g'], ['mozzarella', 1, 'g', 'Moins de goût, plus de fondant.'], ['parmesan', .5, 'g', 'Plus salé : n’ajoute pas de sel.']],
  parmesan: [['pecorino', .9, 'g', 'Un peu plus salé.'], ['grana-padano', 1, 'g'], ['comte', 1.2, 'g'], ['gruyere', 1.2, 'g']],
  comte: [['gruyere', 1, 'g'], ['beaufort', 1, 'g'], ['emmental', 1, 'g'], ['cheddar', 1, 'g']], emmental: [['gruyere', 1, 'g'], ['comte', 1, 'g'], ['mozzarella', 1, 'g']],
  cheddar: [['mimolette', 1, 'g'], ['emmental', 1, 'g'], ['comte', 1, 'g']], mozzarella: [['burrata', 1, 'g', 'À froid seulement.'], ['emmental', .7, 'g', 'Si elle doit fondre.'], ['feta', .7, 'g', 'À froid seulement. Plus salée.']],
  'buche-de-chevre': [['chevre-frais', 1, 'g'], ['feta', .9, 'g', 'Plus salée, elle fond moins.'], ['camembert', 1, 'g'], ['bleu', .6, 'g', 'Goût plus fort.']],
  feta: [['buche-de-chevre', 1, 'g'], ['chevre-frais', 1, 'g'], ['mozzarella', 1, 'g', 'Ajoute une bonne pincée de sel.'], ['ricotta', 1, 'g', 'Ajoute une bonne pincée de sel.']],
  bleu: [['roquefort', .8, 'g', 'Plus fort et plus salé.'], ['buche-de-chevre', 1, 'g'], ['camembert', 1.2, 'g']], mascarpone: [['creme-fraiche-epaisse', 1, 'g', 'Moins ferme.', 'sale'], ['ricotta', 1, 'g', 'Mixe-la pour la rendre lisse.']],
  ricotta: [['chevre-frais', .9, 'g', undefined, 'sale'], ['fromage-blanc', 1, 'g', 'Égoutte-le bien avant.'], ['mascarpone', .8, 'g']], yaourt: [['yaourt-grec', 1, 'g'], ['fromage-blanc', 1, 'g'], ['lait-fermente', .9, 'ml', 'Plus liquide.']], 'yaourt-grec': [['yaourt', 1, 'g', 'Plus liquide : égoutte-le.'], ['fromage-blanc', 1, 'g']],
  lardons: [['bacon', .8, 'g', 'En lanières.'], ['chorizo', .7, 'g', 'Il colore et pique un peu.'], ['jambon-blanc', 1, 'piece', 'En lanières, ajouté à la fin.'], ['tofu-fume', 1, 'g', 'Bien doré, avec un filet d’huile.'], ['champignon', 1.5, 'g', 'Bien dorés, avec une pincée de paprika fumé.']],
  chorizo: [['merguez', 1.2, 'g', 'Cuis-les à cœur avant.'], ['lardons', 1, 'g', 'Ajoute du paprika.'], ['bacon', 1, 'g', 'Ajoute du paprika.']], 'jambon-blanc': [['blanc-de-dinde-en-tranches', 1], ['jambon-cru', .6, undefined, 'Plus salé.'], ['bacon', .7, 'g', 'Fais-le griller avant.']],
  'blanc-poulet': [['escalope-de-dinde', 1, 'g', 'Même cuisson.'], ['hauts-de-cuisse', 1, 'g', 'Compte 5 à 10 min de cuisson en plus.'], ['tofu', .8, 'g', 'Bien doré à la poêle.']], 'escalope-de-dinde': [['blanc-poulet', 1, 'g', 'Même cuisson.'], ['tofu', .8, 'g', 'Bien doré à la poêle.']],
  'boeuf-hache': [['porc-hache', 1, 'g', 'Cuis-le bien à cœur.'], ['agneau-hache', 1, 'g'], ['lentilles-vertes', .4, 'g', 'Pesées sèches : cuis-les avant.']],
  saumon: [['truite', 1, 'g', 'Même cuisson.'], ['cabillaud', 1, 'g', 'Il cuit un peu plus vite.']], cabillaud: [['colin', 1, 'g', 'Même cuisson.'], ['merlu', 1, 'g', 'Même cuisson.'], ['lotte', 1, 'g', 'Compte 3 min de plus.']], colin: [['cabillaud', 1, 'g', 'Même cuisson.'], ['merlu', 1, 'g', 'Même cuisson.']], crevettes: [['gambas', 1, 'g', 'Un peu plus de cuisson.'], ['cabillaud', 1, 'g', 'En gros dés.']],
  tofu: [['seitan', 1, 'g'], ['pois-chiches', 1, 'g']],
  oignon: [['oignons-rouges', 1, 'piece'], ['echalotes', .8, 'piece'], ['poireaux', 1, 'g', 'Émincé fin.'], ['oignons-nouveaux', .8, 'piece']], 'oignons-rouges': [['oignon', 1, 'piece', 'Cru, il pique plus : rince-le.'], ['echalotes', .7, 'piece']], echalotes: [['oignon', 1, 'piece'], ['oignons-rouges', 1, 'piece'], ['oignons-nouveaux', 1, 'piece']], 'oignons-nouveaux': [['ciboulette', .5, 'cs'], ['echalotes', .8, 'piece']],
  ail: [['ail-en-poudre', .3, 'cc'], ['echalotes', 2, 'piece', 'Goût plus doux.']],
  'vin-blanc': [['bouillon-de-legumes', 1, 'ml', 'Ajoute 1 c. à café de vinaigre pour l’acidité.'], ['cidre', 1, 'ml'], ['jus-de-pomme', .8, 'ml', 'Plus sucré : ajoute un filet de citron.']], 'vin-rouge': [['bouillon-de-boeuf', 1, 'ml', 'Ajoute 1 c. à soupe de vinaigre pour l’acidité.']], cidre: [['jus-de-pomme', 1, 'ml'], ['vin-blanc', 1, 'ml']],
  'bouillon-de-legumes': [['bouillon-de-poulet', 1, 'ml'], ['bouillon', 1, 'ml']], bouillon: [['bouillon-de-legumes', 1, 'ml'], ['bouillon-de-poulet', 1, 'ml'], ['bouillon-de-boeuf', 1, 'ml']], 'bouillon-de-boeuf': [['bouillon', 1, 'ml'], ['bouillon-de-legumes', 1, 'ml']], 'bouillon-de-poulet': [['bouillon', 1, 'ml'], ['bouillon-de-legumes', 1, 'ml']],
  'jus-de-citron': [['citrons', 4, 'piece', 'Presse-le.'], ['vinaigre-de-cidre', .7]], citrons: [['citrons-verts', 1, 'piece']], 'citrons-verts': [['citrons', 1, 'piece']],
  moutarde: [['moutarde-a-l-ancienne', 1], ['raifort', .5, undefined, 'Plus piquant.']], 'vinaigre-de-cidre': [['vinaigre-de-vin', 1], ['jus-de-citron', 1.3], ['vinaigre-balsamique', 1, undefined, 'Plus sucré, il colore.']], 'vinaigre-de-vin': [['vinaigre-de-cidre', 1], ['jus-de-citron', 1.3], ['vinaigre-balsamique', 1, undefined, 'Plus sucré, il colore.']], 'vinaigre-balsamique': [['vinaigre-de-cidre', .8, undefined, 'Ajoute une pincée de sucre.'], ['vinaigre-de-vin', .8, undefined, 'Ajoute une pincée de sucre.']],
  'sauce-soja': [['nuoc-mam', .5, undefined, 'Plus salé.'], ['sauce-worcestershire', .7]], 'nuoc-mam': [['sauce-soja', 1]], 'sauce-d-huitre': [['sauce-soja', .8, undefined, 'Ajoute une pincée de sucre.']],
  miel: [['sirop-d-erable', 1], ['sirop-d-agave', .9], ['sucre-roux', .9, 'g', 'Ajoute un filet d’eau.']], 'sirop-d-erable': [['miel', 1]],
  sucre: [['sucre-roux', 1, 'g'], ['cassonade', 1, 'g'], ['miel', .75, 'g', 'Mets un peu moins de liquide et baisse le four de 10 °C.'], ['sirop-d-agave', .7, 'g', 'Mets un peu moins de liquide.']], 'sucre-roux': [['cassonade', 1, 'g'], ['sucre', 1, 'g']], 'sucre-vanille': [['sucre', 1, 'g', 'Ajoute quelques gouttes de vanille si tu en as.']], 'sucre-glace': [['sucre', 1, 'g', 'Mixe-le très fin.']],
  'levure-chimique': [['bicarbonate', .35, 'g', 'Ajoute 1 c. à café de jus de citron pour l’activer.']],
  'tomates-concassees': [['tomate', 1.1, 'g', 'Pelées si tu peux, et 5 min de cuisson en plus.'], ['coulis-de-tomates', 1, 'g']], 'coulis-de-tomates': [['tomates-concassees', 1, 'g', 'Mixe-les.'], ['concentre-tomate', .25, 'cs', 'Complète avec de l’eau.']], 'concentre-tomate': [['coulis-de-tomates', 3, 'g', 'Laisse réduire.']], tomate: [['tomates-cerises', 1, 'g'], ['tomates-concassees', .9, 'g', 'Seulement dans un plat cuit.']], 'tomates-cerises': [['tomate', 1, 'g']],
  persil: [['ciboulette', 1], ['coriandre-fraiche', 1, undefined, 'Goût plus marqué.'], ['basilic', 1]], 'coriandre-fraiche': [['persil', 1], ['menthe', .7]], basilic: [['persil', 1], ['origan', .15, 'cc', 'Séché, à ajouter pendant la cuisson.']], ciboulette: [['oignons-nouveaux', 1.3, 'piece', 'Seulement le vert.'], ['persil', 1]], aneth: [['ciboulette', 1], ['persil', 1]], menthe: [['basilic', 1], ['persil', 1]],
  thym: [['herbes-de-provence', 1], ['romarin', .7], ['origan', 1]], origan: [['herbes-de-provence', 1], ['thym', 1]], cumin: [['ras-el-hanout', 1], ['curry', 1]], paprika: [['paprika-fume', .7], ['piment-d-espelette', .3, undefined, 'Plus piquant.']], curry: [['curcuma', .5, 'cc', 'Ajoute du cumin et du gingembre si tu en as.'], ['garam-masala', .8]], 'gingembre-en-poudre': [['gingembre', 3, 'cc', 'Râpé.']],
  'riz-risotto': [['riz-rond', 1, 'g']], 'riz-basmati': [['riz-thai', 1, 'g'], ['riz', 1, 'g'], ['quinoa', 1, 'g'], ['boulgour', 1, 'g']], riz: [['riz-basmati', 1, 'g'], ['riz-thai', 1, 'g'], ['quinoa', 1, 'g'], ['boulgour', 1, 'g']], semoule: [['boulgour', 1, 'g', 'Suis le temps du paquet.'], ['quinoa', 1, 'g', 'Suis le temps du paquet.']], boulgour: [['semoule', 1, 'g'], ['quinoa', 1, 'g', 'Suis le temps du paquet.']],
  'pate-brisee': [['pate-feuilletee', 1, 'piece'], ['pate-filo', 5, 'piece', 'Superpose les feuilles en les huilant.', 'sale'], ['pate-sablee', 1, 'piece', undefined, 'sucre']], 'pate-feuilletee': [['pate-brisee', 1, 'piece'], ['pate-filo', 5, 'piece', 'Superpose les feuilles en les huilant.']], 'pate-sablee': [['pate-brisee', 1, 'piece', 'Ajoute un peu de sucre dans la garniture.']],
  'tortillas-de-ble': [['tortillas-de-mais', 1, 'piece'], ['pain-pita', 1, 'piece']], 'feuilles-de-brick': [['pate-filo', 1, 'piece', 'Double les feuilles : elles sont plus fines.']], chapelure: [['pain-de-mie', 1, 'piece', 'Grillé puis mixé.'], ['flocons-d-avoine', 1, 'g', 'Mixe-les.']],
  'poudre-d-amandes': [['noisettes', 1, 'g', 'Mixe-les finement.'], ['coco-rapee', .8, 'g']], noix: [['noisettes', 1, 'g'], ['amandes', 1, 'g'], ['graines-de-courge', .8, 'g', 'Sans fruits à coque.']], 'pignons-de-pin': [['amandes', 1, 'g'], ['noix', 1, 'g'], ['graines-de-tournesol', 1, 'g']], 'amandes-effilees': [['noisettes', 1, 'g', 'Concasse-les.'], ['coco-rapee', .7, 'g']],
  'pois-chiches': [['haricots-blancs', 1, 'g'], ['lentilles-vertes', .45, 'g', 'Pesées sèches : cuis-les avant.']], 'chocolat-noir': [['chocolat-au-lait', 1, 'g', 'Mets un tiers de sucre en moins.'], ['cacao', .4, 'g', 'Ajoute un peu de beurre et de sucre.']], mayonnaise: [['yaourt-grec', 1, 'g', 'Plus léger : ajoute un peu de moutarde.'], ['creme-fraiche-epaisse', 1, 'g']],
  'salade-verte': [['roquette', .7, 'g'], ['mache', 1, 'g']], roquette: [['mache', 1, 'g'], ['salade-verte', 1, 'g']],
  butternut: [['potimarron', 1, 'g', 'Pas besoin de l’éplucher.'], ['patates-douces', 1, 'g'], ['carotte', 1, 'g']], potimarron: [['butternut', 1, 'g', 'Épluche-le.'], ['patates-douces', 1, 'g']], potiron: [['potimarron', .9, 'g'], ['butternut', .9, 'g']], epinards: [['blettes', 1, 'g', 'Coupe les côtes et cuis-les d’abord.'], ['chou-kale', .8, 'g', 'Compte 5 min de plus.']], blettes: [['epinards', 1, 'g']], brocoli: [['chou-fleur', 1, 'g', 'Même cuisson.'], ['chou-romanesco', 1, 'g']], 'chou-fleur': [['brocoli', 1, 'g'], ['chou-romanesco', 1, 'g']],
  courgette: [['aubergine', 1, 'g', 'Compte 5 min de plus et un peu d’huile.']], aubergine: [['courgette', 1, 'g']], champignon: [['pleurotes', 1, 'g'], ['courgette', 1, 'g']], carotte: [['panais', 1, 'g'], ['patates-douces', 1, 'g']], poivron: [['courgette', 1, 'g']], 'poivron-rouge': [['poivron', 1], ['courgette', 1, 'g']], 'pomme-de-terre': [['patates-douces', 1, 'g', 'Elles cuisent plus vite.'], ['panais', 1, 'g']], 'patates-douces': [['pomme-de-terre', 1, 'g', 'Compte 5 min de plus.'], ['carotte', 1, 'g']], poireaux: [['oignon', .6, 'piece'], ['fenouil', 1, 'g']], 'haricots-verts': [['pois-gourmands', 1, 'g', 'Ils cuisent plus vite.'], ['asperges', 1, 'g']], 'petits-pois': [['feves', 1, 'g'], ['haricots-verts', 1, 'g']],
  'pates': [['nouilles-chinoises', 1, 'g', 'Suis le temps du paquet.'], ['riz', 0.9, 'g', 'Suis le temps du paquet.'], ['gnocchis', 1.6, 'g', 'Ils cuisent en 2 à 3 min.']],
  'nouilles-chinoises': [['pates', 1, 'g', 'Prends des spaghettis, et suis le temps du paquet.'], ['vermicelles-de-riz', 0.8, 'g', 'Suis le temps du paquet.']],
  'gnocchis': [['pates', 0.6, 'g', 'Suis le temps du paquet.']],
  'asperges': [['haricots-verts', 1, 'g'], ['brocoli', 1, 'g', 'En petits bouquets.']],
  'sauce-pizza': [['coulis-de-tomates', 1, 'g', 'Ajoute de l’origan.'], ['tomates-concassees', 1, 'g', 'Bien égouttées.']],
  'curcuma': [['curry', 1]],
  'ras-el-hanout': [['cumin', 0.7, undefined, 'Ajoute un peu de cannelle si tu en as.'], ['curry', 1]],
  'fromage-a-tartiner': [['chevre-frais', 1, 'g'], ['ricotta', 1, 'g', 'Plus doux.'], ['mascarpone', 0.9, 'g', 'Plus riche.']],
  'panais': [['carotte', 1, 'g'], ['celeri-rave', 1, 'g']],
  'celeri-rave': [['panais', 1, 'g'], ['navets', 1, 'g']],
  'navets': [['panais', 1, 'g'], ['carotte', 1, 'g']],
  'chou-kale': [['epinards', 1.2, 'g', 'Ils cuisent beaucoup plus vite.'], ['chou-vert', 1, 'g', 'Émincé fin.']],
  'chou-vert': [['chou-kale', 0.9, 'g'], ['chou-chinois', 1, 'g', 'Il cuit plus vite.']],
  'mais': [['petits-pois', 1, 'g']],
  'feves': [['petits-pois', 1, 'g']],
  'pois-gourmands': [['haricots-verts', 1, 'g', 'Compte 3 min de plus.']],
  'peches': [['nectarines', 1, 'g'], ['abricots', 1, 'g'], ['poires', 1, 'g']],
  'abricots': [['peches', 1, 'g'], ['prunes', 1, 'g']],
  'pomme': [['poires', 1, 'g', 'Prends-les encore fermes.']],
  'poires': [['pomme', 1, 'g', 'Compte quelques minutes de plus.']],
  'framboises': [['fraises', 1, 'g'], ['myrtilles', 1, 'g']],
  'fraises': [['framboises', 1, 'g']],
  'myrtilles': [['framboises', 1, 'g'], ['mures', 1, 'g']],
  'mangue': [['peches', 1, 'g'], ['ananas', 1, 'g']],
  'vinaigre-de-riz': [['vinaigre-de-cidre', 0.8, undefined, 'Ajoute une pincée de sucre.'], ['jus-de-citron', 1]],
  'lentilles-corail': [['lentilles-vertes', 1, 'g', 'Compte 15 min de cuisson en plus.']],
  'olives-noires': [['olives-vertes', 1, 'g'], ['capres', 0.4, 'g', 'Plus salées.']],
  'boeuf-a-braiser': [['epaule-d-agneau', 1, 'g'], ['joue-de-boeuf', 1, 'g', 'Compte 30 min à 1 h de plus.']],
  'pain': [['pain-de-mie', 1, 'g']],
  'pain-de-mie': [['pain', 1, 'g']],
  'cannelle': [['vanille', 1]],
  'pate-a-pizza': [['pain-pita', 4, 'piece', 'Garnis-les et compte 8 à 10 min au four.']],
}
export const REGLES = R
/** On peut simplement ne pas le mettre. */
const FACULTATIF = new Set('muscade persil ciboulette coriandre-fraiche basilic menthe aneth thym laurier bouquet-garni poivre graines-de-sesame graines-de-courge noix amandes-effilees paprika piment piment-d-espelette capres origan romarin herbes-de-provence raisins-secs cannelle sucre-glace vanille sucre-vanille'.split(' '))
/** Ces ingrédients font le plat : sans eux, mieux vaut changer de recette. */
export interface Reponse { options: Option[]; sans: boolean; raison?: string }
const utile = (q: number, u: Unite) => u === 'g' || u === 'ml' || u === 'pincee' ? Math.max(1, Math.round(q)) : u === 'piece' ? Math.max(.5, Math.round(q * 2) / 2) : Math.max(.25, Math.round(q * 4) / 4)
export function remplacants(r: Recette, l: LigneIngredient, p: { allergies: string[]; jamais: string[] }, dispo = new Set<string>()): Reponse {
  const quand: Quand = r.type === 'plat' || r.type === 'entree' ? 'sale' : 'sucre', b = baseDe(l.id), deja = new Set(r.ingredients.map(i => i.id)), t = taille(l.id, l.u) ?? taille(b, l.u)
  const permis = (id: string) => { const i = INGREDIENTS[id]; return !!i && !deja.has(id) && !i.allergenes.some(a => p.allergies.includes(a)) && !p.jamais.some(j => j === id || j === baseDe(id) || FAMILLES[j]?.membres.some(m => m === id || m === baseDe(id))) }
  const texte = r.etapes.map(s => s.texte).join(' ').toLowerCase()
  if (b === 'oeuf' && (r.principal.includes(l.id) || l.q / r.portions > .8 || !r.ingredients.some(i => /^farine|^flocons|^chapelure/.test(i.id)) || /neige/.test(texte))) return { options: [], sans: false, raison: 'Ici, l’œuf fait tenir ou monter le plat : rien ne le remplace vraiment. Choisis plutôt une autre recette.' }
  if (b === 'sel') return { options: [], sans: false, raison: 'Rien ne remplace vraiment le sel. Relève plutôt avec du citron, des herbes, des épices ou un peu de sauce soja, et goûte.' }
  if (/tartare|carpaccio|ceviche|sashimi/i.test(r.nom) && /Viandes|Poissons/.test(INGREDIENTS[l.id].rayon)) return { options: [], sans: false, raison: 'Il se mange cru : on ne le remplace pas par un autre poisson ou une autre viande sans risque. Choisis plutôt une autre recette.' }
  if (l.u === 'g' && INGREDIENTS[l.id].rayon === 'Herbes et épices') return { options: [], sans: false, raison: 'Ici, les herbes font le plat : une petite cuillère d’autre chose ne suffirait pas.' }
  const chantilly = (b === 'creme') && /chantilly|monte |bien froide|en crème/.test(texte)
  const regles = (R[l.id] ?? R[b] ?? []).filter(x => (!x[4] || x[4] === quand) && (!chantilly || x[0] === 'mascarpone'))
  const options: Option[] = []
  if (!t) { for (const [id, , u, note] of regles) if (permis(id) && (u ?? l.u) === l.u && l.u === 'piece') options.push({ id, q: l.q, u: l.u, note }) }
  else for (const [id, ratio, u = l.u === 'piece' ? 'piece' : l.u, note] of regles) { const v = taille(id, u); if (permis(id) && v) options.push({ id, q: utile(l.q * t * ratio / v, u), u, note }) }
  // Les variantes d'un même aliment se valent : penne pour spaghetti, lait entier pour lait.
  for (const [id, i] of Object.entries(INGREDIENTS)) if (options.length < 8 && id !== l.id && (i.vaut === b || id === b) && permis(id) && !options.some(o => o.id === id) && (l.u !== 'piece' || PIECE[id] || !PIECE[l.id]) && !(l.id === b && !dispo.has(id))) options.push({ id, q: l.u === 'piece' && PIECE[id] && PIECE[l.id] ? utile(l.q * PIECE[l.id] / PIECE[id], 'piece') : l.q, u: l.u })
  return { options: options.sort((x, y) => Number(dispo.has(y.id)) - Number(dispo.has(x.id))), sans: FACULTATIF.has(l.id) && !r.principal.includes(l.id), raison: chantilly && !options.length ? 'Cette crème doit monter en chantilly : il faut une crème entière, à 30 % de matière grasse.' : undefined }
}
export type Echanges = Record<string, Option | 'sans'>
/** La recette avec les échanges choisis : quantités, étapes et dessins suivent. */
export function avecEchanges(r: Recette, x?: Echanges): Recette {
  const l = Object.entries(x ?? {}).filter(([id]) => r.ingredients.some(i => i.id === id))
  if (!l.length) return r
  const m = new Map(l), nom = (id: string) => INGREDIENTS[id].court ?? INGREDIENTS[id].nom
  const texte = (t: string) => t.replace(/\{([a-z0-9-]+)(:nom)?\}/g, (tout, id: string, n?: string) => { const o = m.get(id); return !o ? tout : o === 'sans' ? `(sans ${nom(id)})` : `{${o.id}${n ?? ''}}` })
  // Quand l'étape nomme l'ingrédient sans sa quantité, on rappelle l'échange.
  const rappel = (t: string) => { const nu = t.replace(/\{[^}]+\}/g, '').toLowerCase(); return texte(t) + l.filter(([id]) => [INGREDIENTS[id].nom, INGREDIENTS[id].pluriel, court(id)].some(n => nu.includes(n.toLowerCase()))).map(([id, o]) => o === 'sans' ? ` (Ici, sans ${nom(id).toLowerCase()}.)` : ` (${court(id)} : ici, ${court(o.id).toLowerCase()}.)`).join('') }
  const alim = (a: string[]) => a.flatMap(id => { const o = m.get(id); return !o ? [id] : o === 'sans' ? [] : [o.id] })
  return { ...r, ingredients: r.ingredients.flatMap(i => { const o = m.get(i.id); return !o ? [i] : o === 'sans' ? [] : [{ id: o.id, q: o.q, u: o.u }] }), principal: alim(r.principal), echelle: r.echelle.ingredient && m.has(r.echelle.ingredient) ? { mode: 'lineaire' } : r.echelle,
    etapes: r.etapes.map(s => ({ ...s, texte: rappel(s.texte), scenes: s.scenes.map(v => ({ ...v, aliments: alim(v.aliments) })), ...(s.autrement ? { autrement: { ...s.autrement, texte: rappel(s.autrement.texte) } } : {}) })) }
}
