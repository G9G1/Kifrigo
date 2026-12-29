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
plancha-saumon=saumon1 teriyaki-saumon=saumon4 epinards-p-saumon=saumon5 muffins-myrtilles=muffin2 rizsaute-petits-pois=riz7 pates-crevettes=crevettes3 couscous-courgette=couscous2 tarte-pomme=tarte7 tarte-cerises=tarte6
roti-aubergine=auber1 tarte-poires=tartelette2 tarte-fraises=fraise3 tarte-citron-citrons=citron2 creme-brulee=brulee4 creme-caramel=panna1 soupe-a-loignon-gratinee=oignon1 poele-entier-cotes-d-agneau=agneau2
pommes-de-terre-sautees-a-lail=patates1 pommes-de-terre-a-la-suedoise-facon-hasselback=patates3 potatoes-epicees-au-four=patates4 omelette-epinards=omelette3 omelette-nature=omelette5 pizza-margherita=pizza8 pizza-quatre-fromages=pizza5 pizza-au-salami-piquant=pizza6
brochettes-blanc-poulet=broch5 gnocchis-alla-sorrentina=gnocchi1 tomates-mozzarella-basilic=caprese2 crepes-au-sucre=crepe2 moelleux-au-chocolat-coeur-coulant=coulant4 houmous-maison=houmous1
cheesecake-new-yorkais=cheese3 cheesecake-aux-speculoos=cheese5 cheesecake-myrtilles=cheese6 pain-maison-en-cocotte=pain4 pain-a-la-banane=banane1 naans-au-fromage=naan2 tiramisu-au-cafe=tira4 mac-and-cheese=mac2 mousse-c-chocolat-noir=mousse1
farci-poivron=farcis1 farci-tomate=farcis2 boulettes-suede-boeuf-hache=boul3 pancakes-myrtilles=pancake6 pancakes-au-lait-fermente=pancake2 panna-framboises=panna3 oeufs-au-plat=oeuf3
salade-grecque=grecque1 moules-frites=moules2 marinieres-moules=moules1 fishchips-cabillaud=fish4 calamars-frits-calamars=calam1 asperges-vertes-poelees-au-citron=asperge1 sandwich-grille-au-cheddar=croque3 bibimbap-steak=bibim1
poulet-roti-du-dimanche=rotie1 ailes-de-poulet-au-four-facon-buffalo=ailes1 ailes-de-poulet-miel-et-sriracha=ailes2 champignons-a-la-persillade=champi2 gyozas-maison-au-porc=gyoza2 gyozas-du-commerce-poeles-sauce-soja=gyoza1
bruschetta-tomate-basilic=brusch2 pho-au-boeuf-rapide=pho3 club-sandwich-au-poulet=sand1 travers-de-porc-caramelises-au-four=ribs1 poitrine-de-porc-laquee=porc4 sardines-grillees-au-citron=blanc2 makis-au-saumon-et-a-lavocat=sushi1 poke-bowl-au-thon=poke1
dal-makhani-aux-lentilles-noires=naan3 saucisses-poelees=sauc3 foret-noire=choco1 baklava=baklava3 pavlova-aux-fruits-rouges=pavlova1 samoussas-aux-legumes=samosa1 guacamole-maison=guaca1 pates-a-la-sauce-tomate=pates7 pates-h-boeuf-hache=pates1 bowl-saumon=poke2 ramen-maison-au-poulet=ramen1
""".split() if x.split('=')[0] in plats)
# Très belle photo d'un plat voisin : la fiche le dit.
VOISINES = dict(x.split('=') for x in """
burger-escalope-de-dinde=poulet-b4 burger-saumon=poisson-b1 burger-de-poisson-pane=poulet-b3 burger-de-bison-au-cheddar=burger10
citron-four-blanc-poulet=poulet1 moelleux-sans-gluten-au-chocolat=choco5 steak-sauce-roquefort=steak2 steak-de-cheval-a-lail=steak1 poulet-au-jus-et-legumes-rotis=poulet6
tomate-olives-blanc-poulet=poulet2 paprika-blanc-poulet=poulet1 quiche-oignon=quiche3 couscous-poivron=couscous4 biere-boeuf-a-braiser=mijote4 tajine-citron-boeuf-a-braiser=mijote5
pates-cacio-e-pepe=carbo5 pates-a-la-puttanesca=pates9 pates-au-pesto-maison=pates13 pates-a-lail-et-a-lhuile-dolive=pates5 spaghetti-ail-huile-et-piment=pates5 penne-allarrabbiata=pates11 pates-champignon-poulet=pates6
smoothie-kiwis=smoothie6 smoothie-myrtilles=smoothie8 smoothie-fraises=smoothie2 smoothie-framboises=smoothie1 smoothie-mures=smoothie1 smoothie-au-kefir-et-aux-fruits-rouges=smoothie8 smoothie-bananes=smoothie3 smoothie-mangue=smoothie3 smoothie-peches=smoothie7 smoothie-melon=smoothie7 smoothie-clementines=smoothie7 smoothie-kakis=smoothie7 smoothie-poires=smoothie5
yaourt-fraises=cake6 yaourt-framboises=gateau2 yaourt-fruits-rouges-surgeles=gateau4 yaourt-myrtilles=cake5 yaourt-aux-fruits-croquant-au-granola=verrine1 yaourt-mures=cake5 yaourt-cerises=cake5 yaourt-groseilles=gateau4 yaourt-cassis=cake5 yaourt-abricots=cake1 yaourt-nectarines=cake1 yaourt-citron-citrons=cake2
gateau-aux-framboises-et-au-chocolat-blanc=gateau2 gateau-a-lorange-bien-moelleux=gateau1 gateau-aux-clementines-et-aux-amandes=gateau1 gateau-au-yaourt-nature=cake1 gateau-aux-noisettes=cake4 gateau-a-la-noix-de-coco=cake3 cake-aux-raisins-secs-et-au-rhum=cake4 cake-a-la-marmelade-dorange=cake2 fraisier=gateau4
soupe-a-la-tomate=soupeo5 soupe-de-lentilles-corail-a-la-turque=soupeo9 soupe-en-brique-amelioree-croutons-et-fromage=soupeo10 veloute-de-cresson=soupev6 pommes-de-terre-boulangere=gratin3 pommes-de-terre-au-munster-et-au-cumin=patates6 grenailles-roties-a-lail-et-au-romarin=patates5 patatas-bravas=patates1 rosti-suisses=galette4 ecrase-de-pommes-de-terre-a-lhuile-dolive=puree2
glace-fraises=glace2 glace-framboises=glace2 coupe-glacee-au-sorbet-et-aux-fruits-rouges=glace3 pizza-aubergine=fine3 pizza-aubergine-feta=fine3 brochettes-escalope-de-dinde=broch1 yakitoris-au-poulet=broch1 brochettes-filet-mignon-de-porc=kebab2 souvlakis-de-porc-sauce-yaourt=kebab2
nouilles-soupe-blanc-poulet=ramen4 nouilles-soupe-steak=pho2 nouilles-soupe-tofu=pho1 nouilles-h-boeuf-hache=nouilles4 nouilles-h-porc-hache=nouilles4 nouilles-sautees-aux-germes-de-soja-et-au-porc=nouilles2 nouilles-soba-froides-au-sesame=nouilles10 nouilles-instantanees-ameliorees-oeuf-et-legumes=ramen3 nouilles-udon-sautees-au-boeuf=nouilles4 bouillon-aux-vermicelles=pho4
gnocchis-au-pesto-et-aux-tomates-cerises=gnocchi5 quiche-chorizo=quiche3 chakchouka-merguez=chak4 tomates-farcies-au-thon=farcis4 farci-courgette=farcis3 poivrons-h-boeuf-hache=riz4
crepes-bananes=crepe3 crepes-a-la-pate-a-tartiner=crepe3 crepes-pomme=crepe4 crepes-poires=crepe4 crepes-sans-lait-a-la-boisson-de-soja=crepe1 riz-cantonais=riz2 riz-saute-au-kimchi-et-a-loeuf=bibim2 riz-h-boeuf-hache=riz4 riz-h-porc-hache=riz1 riz-ananas-crevettes=riz3 croute-saumon=saumon5
tacos-blanc-poulet=tacos6 tacos-p-saumon=tacos3 tacos-p-cabillaud=tacos3 tacos-p-crevettes=tacos3 tacos-p-tilapia=tacos3 tacos-de-mais-au-boeuf-et-haricots=tacos4 tacos-au-nopal-et-au-fromage-frais=tacos5 papillote-saumon=saumon3 plancha-gambas=crevettes4
cheesecake-fraises=cheese4 cheesecake-framboises=cheese2 cheesecake-sans-cuisson-au-yuzu=cheese2 pain-perdu-brioche-au-caramel=perdu4 bowl-blanc-poulet=poke3 bowl-sale-au-cottage-cheese=salade5 bowl-de-muesli-yaourt-et-fruits=porridge3 porridge-bananes=porridge3 porridge-fraises=porridge2
porridge-a-la-boisson-davoine-et-aux-baies-de-goji=porridge4 porridge-a-la-boisson-de-riz-et-a-la-poire=porridge4 tiramisu-bananes=tira2 tiramisu-framboises=tira1 tiramisu-mangue=tira3 mousse-au-chocolat-au-tofu-soyeux=mousse3 frites-surgelees-au-four-bien-croustillantes=frites5 frites-maison-a-la-casserole=frites5
steak-au-poivre-sauce-a-la-creme=steak2 steak-poele-au-beurre-et-au-thym=steak6 boeuf-grille-sauce-chimichurri=steak2 onglet-a-lechalote=roti3 teriyaki-blanc-poulet=bibim3 sesame-blanc-poulet=bibim3 aigre-doux-blanc-poulet=bibim3 teriyaki-steak=wokb1 loc-lac-steak=wokb1 boeuf-saute-aux-pousses-de-bambou=wokb1 ail-persil-gambas=crevettes4 ail-persil-calamars=calam1
boulettes-boeuf-hache=boul2 boulettes-porc-hache=boul2 boulettes-agneau-hache=boul2 pancakes-bananes=pancake1 pancakes-fraises=pancake4 pancakes-pomme=pancake5 panna-myrtilles=panna3 panna-mures=panna3 panna-cotta-a-lagar-agar-et-a-la-lavande=panna4
salade-butternut=salade5 salade-butternut-poulet=salade9 salade-butternut-saumon=salade3 salade-c-tomate=caprese1 salade-c-tomate-feta=grecque2 salade-c-tomate-comte=caprese1 salade-betterave=betterave4 salade-betterave-feta=betterave2 salade-betterave-noix=betterave5 salade-de-mache-betterave-et-noix=betterave2 carpaccio-de-betterave-au-chevre=betterave1 roti-betterave=betterave1 roti-betterave-noix=betterave1 roti-betterave-chevre=betterave1
salade-mais=salade7 salade-mexicaine-au-mais-et-haricots-rouges=salade7 salade-edamame=salade7 salade-edamame-poulet=salade9 salade-cesar-blanc-poulet=salade8 salade-de-quinoa-avocat-et-mais=salade5 salade-composee-du-placard=salade1 salade-verte-vinaigrette=salade4 salade-de-grenade-feta-et-menthe=grecque3 salade-de-roquette-tomates-cerises-et-parmesan=grecque4 salade-dendives-roquefort-et-noix=betterave2 salade-r-chou-chinois=betterave6 salade-r-chou-blanc=betterave6 salade-de-chou-rouge-aux-pommes-et-aux-noix=betterave6 salade-de-ble-tomates-et-feta=salade5
wrap-blanc-poulet=wrap4 wrap-escalope-de-dinde=wrap3 wrap-courgette=wrap1 wrapa-avocats=wrap1 burritos-aux-haricots-noirs=wrap2 couscous-de-legumes-a-la-harissa=couscous2 moules-creme-moules=moules1 moules-curry-moules=moules3 moules-tomate-moules=moules3 fishchips-colin=fish3 fishchips-merlan=fish2 fishchips-eglefin=fish2
milanaise-blanc-poulet=pane4 milanaise-escalope-de-dinde=pane4 milanaise-escalope-de-veau=pane2 tonkatsu-porc-pane-a-la-japonaise=pane1 mafe-blanc-poulet=curry8 mafe-boeuf-a-braiser=curry8 massaman-boeuf-a-braiser=curry8 colombo-blanc-poulet=curry7 colombo-escalope-de-dinde=curry6 paella-blanc-poulet=paella4 paella-crevettes=paella2 padthai-blanc-poulet=padthai1 padthai-tofu=padthai1 padthai-crevettes=padthai3
caramel-filet-mignon-de-porc=porc1 caramel-echine-de-porc=porc1 porc-au-jus-dananas=porc1 aigre-doux-filet-mignon-de-porc=porc1 goulash-boeuf-a-braiser=mijote4 goulash-echine-de-porc=mijote5 goulash-blanquette-de-veau=mijote1 daube-boeuf-a-braiser=mijote2 daube-epaule-d-agneau=mijote3 joues-de-boeuf-braisees-au-vin-rouge=mijote3 queue-de-boeuf-mijotee-aux-carottes=mijote2 navarin-epaule-d-agneau=mijote1 ragu-boeuf-a-braiser=pates1 marengo-blanquette-de-veau=mijote5
saumon-a-loseille=saumon5 saumon-creme-au-raifort-et-pommes-de-terre=saumon3 saumon-au-four-citron-et-aneth=saumon3 miel-moutarde-saumon=saumon5 pave-de-saumon-poele-a-la-peau-croustillante=saumon1 poireaux-p-saumon=saumon5 croque-champignon=croque4 noix-cajou-blanc-poulet=wok1 cacahuete-blanc-poulet=wok1 citronnelle-blanc-poulet=wok2 poulet-au-curcuma-frais-et-au-gingembre=curry7 poulet-laque-a-la-sauce-hoisin=ailes2 wok-blanc-poulet=wok1
magret-miel-magret-de-canard=canard2 magret-orange-magret-de-canard=canard1 kefta-boeuf-hache=kebab1 kefta-agneau-hache=kebab1 lahmacun=kebab3 haricots-verts-a-lail-et-au-beurre=wok3 polenta-cremeuse-aux-champignons=champi1 girolles-poelees-a-lail-et-au-persil=champi1 shiitakes-sautes-au-soja-et-au-sesame=champi1 naans-garnis-au-poulet-tikka=naan1 pain-naan-a-la-nigelle=naan2 falafels-au-four=galette2
cuisses-de-poulet-roties-au-four=poulet3 pilons-de-poulet-au-miel-et-au-soja=ailes2 blanc-de-poulet-poele-bien-moelleux=poulet1 pesto-blanc-poulet=pates6 bulgogi-boeuf-marine-a-la-coreenne=bibim2 amandes-truite=poisson4 plancha-truite=poisson4 chirashi-au-saumon=poke2 morbiflette=gratin5 rouleaux-de-printemps-aux-crevettes=rouleau3 crevettes-sauce-tamarin=crevettes4 armoricaine-crevettes=crevettes4 ble-facon-risotto-aux-champignons=risotto2 saint-jacques-au-champagne=stj2
tatin-pomme=pomme6 tarte-normande-aux-pommes=pomme6 tarte-bourdaloue-aux-poires=tartelette2 tarte-au-citron-vert-facon-key-lime-pie=citron1 tarte-a-lorange-sanguine=citron3 verrine-framboises=verrine4 coulis-de-fruits-rouges=confit1 fromage-blanc-au-coulis-de-framboises=panna3 compote-myrtilles=confit2 compote-mures=confit2 compote-quetsches=confit4 compote-prunes=confit4 assiette-mezze-au-houmous=courge2 tzatziki=tzat1
salade-raisin=fruits2 salade-de-fruits-exotiques=fruits3 salade-ananas=fruits3 salade-oranges=fruits1 salade-clementines=fruits1 salade-kiwis=fruits1 salade-doranges-a-la-cannelle-et-a-la-fleur-doranger=fruits1 salade-pasteque=fruits2 salade-melon=fruits5 salade-peches=fruits4 salade-nectarines=fruits4 salade-mangue=fruits4
teriyaki-seitan=wok2 champi-escalope-de-veau=poulet5 poulet-aux-morilles-et-a-la-creme=poulet5 poulet-sauce-epoisses=poulet5 cocotte-o-oeuf=chak1 toasts-de-chevre-au-miel=brusch3
""".split() if x.split('=')[0] in plats)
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
# Deuxième passe : le reste des familles. « ~ » : seulement si la photo actuelle est déjà celle d'un plat ressemblant.
BLANC = 'cabillaud|colin|dorade|lotte|merlu|eglefin|bar|fletan|panga|merlan|tilapia|espadon|thon-frais|rouget|maquereau'
CR = 'crevettes|gambas'
FR = 'fraises|framboises|myrtilles|mures|cerises|groseilles|cassis|griottes|prunes|quetsches|figues|raisin|mirabelles|reines-claudes|fruits-rouges.*|abricots|peches|nectarines|poires|rhubarbe|pomme|ananas|aux-griottes'
REGLES2 = [(re.compile(a), b.split(), t) for a, t, b in [re.fullmatch(r'(.*?) (~?)= (.*)', l).groups() for l in f"""
tarte-({FR})$ ~= tarte7 pomme6 myrtille1 prune1 tarte8 tarte4
tarte-(tomate|poivron) = quiche1 quiche4 fine4 quiche5
tarte-(epinards|blettes) = quiche10 quiche6
tarte-.*(lardons|bacon) ~= quiche3 quiche7
tarte-(?!a-|au-|aux-|tropezienne|normande|bourdaloue|citron|{FR}) ~= quiche2 quiche5 quiche6 quiche7 quiche9 quiche12 fine4 quiche4
crumble-({FR})$|crumble-(acide|reines|aux-fruits).* = crumble1 crumble2 crumble3 crumble4 crumble6 crumble5
crumble- ~= crumble2 crumble3 crumble5 gratin10 gratin6
poelee-.*({CR}) = crevettes5 crevettes2 crevettes1 crevettes6
poelee-.*poulet = poulet2 wok1 wok2
poelee-({O}) = legumes1 legumes5 legumes7
poelee-(courgette|poireaux|blettes|artichauts|fenouil|endives) ~= legumes4 legumes8
poelee-(brocoli|chou-romanesco|choux|chou-) ~= chou2 legumes8
poelee-({C}) = champi1 champi2
poelee-poivron ~= legumes2
poelee-(pomme-de-terre|panais|navets|topinambours|salsifis|chataignes|mais) ~= patates1 patates5 patates2 legumes1
poelee-(haricots-verts|pois-gourmands) = wok3
poelee-asperges = asperge1 asperge2
roti-pomme-de-terre = patates1 patates4 patates5
roti-patates-douces = legumes3 legumes6
roti-(asperges) = asperge1 asperge2
roti-(brocoli|chou-fleur|chou-romanesco|choux) ~= chou2
roti-(celeri-rave|panais|navets|rutabaga|topinambours|chou-rave|radis|fenouil) ~= legumes1 patates5 legumes5
roti-de-boeuf = roti3
roti-de-(veau|dinde|porc) ~= roti4 canard3 roti2
gratin-pates|gratin-de-pates = gratin9
gratin-(pomme|poires|framboises|cerises|abricots|mirabelles)$ ~= brulee1 brulee3
risotto-.*(poulet|lardons|chorizo) ~= risotto4 risotto6 risotto5
risotto- ~= risotto7 risotto1 risotto3
pates- ~= pates6 pates8 pates5
galettes-p- ~= galette3 galette5
clafoutis-(tomate|courgette) ~= quiche1 quiche10 quiche9
clafoutis- ~= myrtille1 myrtille2 prune1
moelleux- ~= myrtille2 prune1 cake5 myrtille1
flan-(courgette|brocoli|epinards|poireaux) ~= quiche10 quiche6 quiche9
(creme-citron|tomates-four|basquaise|chorizo-p|papillote|plancha|epinards-p|poireaux-p|croute|citron-four)-({BLANC})|chorizo-p-.* ~= filet5 filet1 filet3 poisson1 poisson3 poisson4
(limande|turbot|brochet|carpe|eglefin|sole)- ~= filet3 filet4 poisson1 poisson4
soupe-p- ~= curry4 soupeo10
parmentier- = parm1 parm2
dahl- = dahl1 dahl5 dahl3
gnocchi-(?!.*(lardons|poulet)$) = gnocchi4 gnocchi5 gnocchi2
gnocchi- ~= gnocchi4 gnocchi5
chakchouka- = chak2 chak3 chak1
houmous-(?!betterave) = houmous1 houmous2 houmous3 houmous5
puree-({O}) = puree7
puree-(navets|rutabaga|chou-rave|igname|express) ~= puree5 puree2
gratinc- ~= gratin6 gratin7
gratin- ~= gratin6 gratin7 gratin2
cake-(?!aux|a-la) ~= cakesale3 cake1
souffle- ~= souffle1
brick- ~= samosa1 samosa3
tajine- ~= tajine1 mijote5
chili- ~= chili1 chili3
(moutarde|miel-moutarde|champi|boursin|ail-persil|paprika|tomate-olives|biere|cidre)-(filet-mignon-de-porc|echine-de-porc|e-cotes-de-porc|escalope-de-veau) ~= canard3 porc3 roti4
(biere|cidre|chasseur)-lapin|colombo-echine ~= mijote5 mijote1 curry6
muffins- = muffin3 muffin4 muffin1
""".strip().split('\n')]]
# Plats au nom bien à eux : on garde leur vraie photo plutôt qu'une plus belle à côté du sujet.
GARDER = set('galettes-bretonnes-completes galettes-de-sarrasin-maison galettes-de-riz-beurre-de-cacahuete-et-banane pates-p-coquilles-saint-jacques curry-oeufs-oeuf curry-de-pois-chiches-chana-masala pizza-courgette couscous-royal croque-madame omelette-asperges omelette-chorizo gratin-thon-thon-en-boite'.split())
MAX = 14  # au-delà, la même photo reviendrait trop souvent : le plat garde la sienne
usage, change = collections.Counter(EXACTES.values()), {}
for i, (n, *s) in d['plats'].items():
    if i in EXACTES: change[i] = (EXACTES[i], 0); continue
    if i in VOISINES: change[i] = (VOISINES[i], 1); usage[VOISINES[i]] += 1; continue
    if d['photos'][n].get('vedette') or i in GARDER: continue
    r = next((r for m, r in REGLES if m.match(i)), None)
    if r and (plats[i]['type'] != 'plat') != bool(re.match(r'(muffins|tarte-(fraises|framboises|myrtilles|mures|groseilles|cassis|fruits|pomme|poires|peches|nectarines|prunes|quetsches|abricots|mirabelles|cerises)|crumble)', i)): r = None
    r2 = next((r for m, r, t in REGLES2 if m.match(i) and (s or not t)), None)
    for r in (r, r2):
        k = min(r, key=lambda k: usage[k]) if r else None
        if k and usage[k] < MAX: usage[k] += 1; change[i] = (k, 1); break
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
import sys
if '-v' in sys.argv:
    for i, (n, *s) in d['plats'].items(): print(i + '\t' + (change[i][0] + '~' * change[i][1] if i in change else ('=' if d['photos'][n].get('vedette') else 'GARDE' + '~' * bool(s))))
