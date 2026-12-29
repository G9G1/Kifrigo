"""Remplace les photos moches ou seulement ressemblantes par de très belles photos Unsplash, choisies à l'œil.
À lancer après scripts/photos_plats.py. Lit scripts/photos-unsplash.txt (clé|photo|auteur|page), écrit src/data/photos-plats.json et src/data/beaute.json."""
import json, re, collections
F = 'src/data/photos-plats.json'
d = json.load(open(F)); plats = {p['id']: p for p in json.load(open('src/data/plats.json'))}
lib = {}
for l in open('scripts/photos-unsplash.txt').read().strip().split('\n'):
    k, i, a, s = l.split('|'); u = lambda w: f'https://images.unsplash.com/photo-{i}?w={w}&q=75&fm=jpg&fit=max'
    lib[k] = dict(petite=u(500), grande=u(960), immense=u(1280), auteur=a, licence='Licence Unsplash', licenceUrl='https://unsplash.com/license', page='https://unsplash.com/photos/' + s, vedette=1)

# Photo qui montre vraiment ce plat.
EXACTES = dict(x.split('=') for x in """
burger-h-boeuf-hache=burger2 smash-boeuf-hache=burger9 burger-maison-classique=burger1 burger-blanc-poulet=poulet-b5 burger-vegetarien=vege-b4
velouteg-butternut=soupeo1 velouteg-potimarron=soupeo2 velouteg-potiron=soupeo4 velouteg-carotte=soupeo8 velouteg-carotte-curry=soupeo3 velouteg-courgette=soupev5 velouteg-petits-pois=soupev6 velouteg-champignon=soupeb1 velouteg-tomate=soupeo5
gratin-pomme-de-terre=gratin3 gratin-brocoli=gratin1 quiche-epinards=quiche10 quiche-tomate=quiche1 pates-champignon=pates3 risotto-petits-pois=risotto3
lasagnes-h-boeuf-hache=lasagnes1 pizza-tomate=pizza4 pizza-epinards=pizza7 wok-champignon=nouilles8 tacos-steak=tacos1 tacos-h-boeuf-hache=tacos4 frites-pomme-de-terre=frites5 frites-patates-douces=frites3
puree-pomme-de-terre=puree5 galettes-pomme-de-terre=galette4 galettes-courgette=galette6 croque-jambon-blanc=croque2 quesadilla-blanc-poulet=quesadilla3
bourguignon-boeuf-a-braiser=mijote3 carottes-boeuf-a-braiser=mijote2 tikka-blanc-poulet=curry2 butter-blanc-poulet=curry1 ail-persil-crevettes=crevettes1 tomate-feta-crevettes=crevettes2 creme-citron-saumon=saumon2
plancha-saumon=saumon1 teriyaki-saumon=saumon4 epinards-p-saumon=saumon5 muffins-myrtilles=muffin2 rizsaute-petits-pois=riz7 pates-crevettes=crevettes3 couscous-courgette=couscous2 tarte-pomme=tarte7 tarte-cerises=tarte6""".split() if x.split('=')[0] in plats)
# Très belle photo d'un plat voisin : la fiche le dit.
VOISINES = dict(x.split('=') for x in """
burger-escalope-de-dinde=poulet-b4 burger-saumon=poisson-b1 burger-de-poisson-pane=poulet-b3 burger-de-bison-au-cheddar=burger10
citron-four-blanc-poulet=poulet1 moelleux-sans-gluten-au-chocolat=choco5 steak-sauce-roquefort=steak2 steak-de-cheval-a-lail=steak1 poulet-au-jus-et-legumes-rotis=poulet6
tomate-olives-blanc-poulet=poulet2 paprika-blanc-poulet=poulet1 quiche-oignon=quiche3 couscous-poivron=couscous4 biere-boeuf-a-braiser=mijote4 tajine-citron-boeuf-a-braiser=mijote5""".split() if x.split('=')[0] in plats)
# Réserves, pour les plats qui n'ont que la photo d'un plat ressemblant. Premier motif trouvé, premier servi.
O = 'butternut|potimarron|potiron|patisson|carotte|patates-douces'; C = 'champignon|cepes|pleurotes|shiitake|girolles'
VIANDE = '-(lardons|poulet|jambon|chorizo|saumon|crevettes)$'
REGLES = [(re.compile(a), b.split()) for a, b in [l.split(' = ') for l in f"""
velouteg-({O}) = soupeo1 soupeo2 soupeo3 soupeo4 soupeo5 soupeo6 soupeo7 soupeo8 soupeo9 soupeo10 soupeo11
velouteg-({C}) = soupeb1 soupeb5
velouteg-(tomate|poivron) = soupeo5 soupeo9
velouteg-(chou-fleur|celeri|panais|topinambour|pomme|navet|oignon|chou-blanc|fenouil|mais) = soupeb2 soupeb3 soupeb4
velouteg-(?!betterave) = soupev1 soupev2 soupev3 soupev5 soupev6
gratin-haricots-verts = gratin4
gratin-(pomme-de-terre|patates-douces) = gratin3 gratin5
gratin-(?!pates|thon) = gratin1 gratin5 gratin6 gratin7 gratin10 gratin2 gratin12
risotto-({C}) = risotto2
risotto-(?!.*({VIANDE[2:-2]})$) = risotto1 risotto3 risotto7
pates-.*crevettes = crevettes3
pates-({C}) = pates3 pates8
pates-(tomate|poivron|aubergine) = pates7 pates2 pates13
pates-.*lardons = pates10 pates12
pates- = pates6 pates5 pates8 pates13
roti-(carotte) = legumes5 legumes7
roti-(tomate|poivron) = legumes2
roti-(courgette|aubergine) = legumes4 legumes2 legumes8
roti-({O}) = legumes1
curry-.*crevettes = crevettes4
curry-.*(poulet|dinde) = curry2 curry6 curry7
curry- = curry3 curry4 curry5 curry8 curry9 curry10
quiche-.*lardons = quiche3 quiche7
quiche-(epinards|blettes) = quiche10 quiche6
quiche- = quiche1 quiche2 quiche4 quiche5 quiche6 quiche7 quiche9
galettes-(pomme-de-terre|patates|panais|celeri) = galette4 galette3
galettes- = galette5 galette6
puree-(pomme-de-terre|panais|celeri|chou-fleur|topinambour).*(?<!lardons)$ = puree1 puree2 puree5
wok-boeuf|wok-.*steak = nouilles4
wok-({C}) = nouilles8 nouilles6
wok-(brocoli|chou) = nouilles3 nouilles5 nouilles6
wok- = nouilles1 nouilles2 nouilles5 nouilles7 nouilles10 nouilles11
omelette-.*(epinards|saumon) = omelette3 omelette4
omelette- = omelette2 omelette4 omelette5 omelette6
rizsaute-.*crevettes = riz3
rizsaute- = riz1 riz2 riz4 riz5 riz7
lasagnes- = lasagnes2 lasagnes7 lasagnes5 lasagnes4
quesadilla- = quesadilla1 quesadilla2 quesadilla3 quesadilla4
croque- = croque1 croque2 croque3 croque4
pizza-.*jambon = pizza3
pizza-.*poulet = pizza2
pizza-epinards = pizza7
pizza- = pizza1 pizza5 pizza8
couscous-(?!v) = couscous1 couscous3 couscous4 couscous2
tajine-(?!citron|de-|dagneau) = couscous1
frites-(potimarron|carotte) = frites3
frites-(celeri|chou) = frites4 frites5
(plancha|tomates-four|papillote)-(truite|bar|dorade|merlu|rouget|merlan) = poisson1 poisson4
tomates-four-saumon = saumon6
boursin-saumon = saumon2
epinards-p-truite = saumon5
(champi|moutarde|paprika|miel-moutarde|boursin|ail-persil|basquaise|tomate-olives)-(blanc-poulet|escalope-de-dinde) = poulet1 poulet5 poulet2
muffins-(rhubarbe|abricots) = muffin4
muffins- = muffin1 muffin3
tarte-(fraises|framboises|myrtilles|mures|groseilles|cassis|fruits-rouges.*) = tarte1 tarte2 tarte3 tarte8
tarte-(pomme|poires|peches|nectarines|prunes|quetsches|abricots|mirabelles) = tarte7
tarte-cerises = tarte6
crumble-(fraises|framboises|myrtilles|mures|cerises|groseilles|cassis|rhubarbe|prunes|quetsches|fruits-rouges.*) = crumble1 crumble2 crumble4 crumble6
""".strip().split('\n')]]
MAX = 7  # au-delà, la même photo reviendrait trop souvent : le plat garde la sienne
usage, change = collections.Counter(EXACTES.values()), {}
for i, (n, *s) in d['plats'].items():
    if i in EXACTES: change[i] = (EXACTES[i], 0); continue
    if i in VOISINES: change[i] = (VOISINES[i], 1); usage[VOISINES[i]] += 1; continue
    if not s or d['photos'][n].get('vedette'): continue
    r = next((r for m, r in REGLES if m.match(i)), None)
    if not r or (plats[i]['type'] != 'plat') != bool(re.match(r'(muffins|tarte-(fraises|framboises|myrtilles|mures|groseilles|cassis|fruits|pomme|poires|peches|nectarines|prunes|quetsches|abricots|mirabelles|cerises)|crumble)', i)): continue
    k = min(r, key=lambda k: usage[k])
    if usage[k] < MAX: usage[k] += 1; change[i] = (k, 1)
plan = {i: ((lib[change[i][0]], change[i][1]) if i in change else (d['photos'][n], s[0] if s else 0)) for i, (n, *s) in d['plats'].items()}
table, rang = [], {}
def numero(p):
    if p['page'] not in rang: rang[p['page']] = len(table); table.append(p)
    return rang[p['page']]
out = {i: [numero(p)] + ([1] if s else []) for i, (p, s) in plan.items()}
autres = {k: numero(d['photos'][n]) for k, n in d['autres'].items()}
json.dump({'photos': table, 'plats': out, 'autres': autres}, open(F, 'w'), ensure_ascii=False, separators=(',', ':'))
# Notes à l'œil : 5 pour les photos choisies ici, 1 pour les moches repérées.
MOCHES = 'Quiche_restaurant_in_Omotesando 2020-11-26_04 Gratin_Dauphinoise.JPG Hokkaido-suppe Quiche_and_salad_at_Paris Brioche_aux_p Flammkuchen_O_'.split()
notes = {p['page']: 5 for p in table if 'unsplash.com' in p['page']} | {p['page']: 1 for p in table if any(m in p['page'] for m in MOCHES)}
json.dump(notes, open('src/data/beaute.json', 'w'), ensure_ascii=False, indent=0)
print(len(change), 'plats changés,', sum(1 for x in change.values() if not x[1]), 'avec une photo exacte ;', len(usage), 'photos ; maximum', usage.most_common(3))
