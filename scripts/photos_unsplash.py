"""Remplace les photos moches ou seulement ressemblantes par de très belles photos Unsplash, choisies à l'œil.
À lancer sur la sortie de scripts/photos_plats.py (sinon : git show c09f155:src/data/photos-plats.json), jamais deux fois de suite. Lit scripts/photos-unsplash.txt (clé|photo|auteur|page), écrit src/data/photos-plats.json et src/data/beaute.json."""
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
roules-a-la-cannelle=divers7 raclette=divers13 fondue-savoyarde=divers14 planche-de-charcuterie-et-de-fromages=divers41 nuggets-blanc-poulet=divers53 mapo-tofu=divers45 petit-dejeuner-anglais=divers69 vol-au-vent-aux-champignons=divers54 biryani-au-poulet=divers63 cafe-frappe=divers28 homard-grille-au-beurre-persille=divers17 huitres-nature-vinaigre-a-lechalote=divers20
brochettes-p-crevettes=crev1 profiteroles-au-chocolat=profit3 chouquettes=profit2 brioche-maison=brioche2 churros=churros3 hot-dogs-maison=hotdog1 nachos-gratines=nachos2 mille-feuille-a-la-vanille=mille1 buche-roulee-au-chocolat=buche3 madeleines=madel1 sables-bretons=sable1 tarte-au-citron-meringuee=meringuee1 tarte-aux-noix-de-pecan=pecan1 carrot-cake=carrot1 gateau-marbre=marbre1
chaud-chocolat-noir=chaud2 truffes-chocolat-noir=truffe3 matcha-latte=matcha1 the-a-la-menthe=menthe3 citronnade-maison-a-la-menthe=citronnade4 acai-bowl=acai1 parfait-au-granola-et-aux-fruits-rouges=verrine1 poires-pochees-au-vin-rouge=poire2 perdu-pomme=perdu3 perdu-bananes=perdu1 pommes-au-four-au-miel=four1 confiture-dabricots=abricot1 confiture-de-fraises=confit3 tarte-abricots=abricot2
salade-ananas=ananas1 glace-myrtilles=sorbet4 eclairs-au-chocolat=eclair1 gaufres-maison=gaufre2 tartare-de-boeuf-au-couteau=tartare1 ceviche-de-cabillaud=ceviche1 coleslaw=slaw1 saladea-concombre=concombre2 concombre-a-la-creme=concombre3 avocats-aux-crevettes=avocrev1 taboule-libanais=taboule1 taboule-libanais-au-boulgour=taboule1 souris-dagneau-confites-au-miel=souris1 choucroute-garnie=chouc1
chou-farci=farci5 pulled-echine-de-porc=pulled1 spaghetti-aux-palourdes=pmer3 soupe-miso-au-tofu=miso1 velouteg-betterave=bett3 okonomiyaki=okono1 focaccia-au-romarin=foca2 camembert-roti-au-miel=from4 brie-au-four-miel-et-noix=from1 poutine=poutine1 bagel-saumon-et-fromage-frais=bagel2 brochettes-p-gambas=crev1 ail-persil-coquilles-saint-jacques=stj2 pates-p-crevettes=crevettes3
tortellinis-aux-tomates-cerises-et-au-parmesan=tortel1 salade-de-tortellinis-tomates-et-jambon=tortel3 soupe-de-tortellinis-aux-legumes=tortel4 raviolis-au-beurre-de-sauge=ravioli4
petits-pois-a-la-francaise=edam1 fajitas-blanc-poulet=faj4 fajitas-steak=faj7 trempette-davocat-et-chips=guaca2
pop-corn-caramel-beurre-sale=popcorn1 meringues=meringue1 pasteis-de-nata=nata3 bananes-plantain-frites-alloco=plantain1 mochis-a-la-farine-de-riz-gluant=mochi2 jus-de-tomate-epice-facon-virgin-mary=mary1
temaki-cornets-de-nori-au-saumon-fume=tik-d8 tacos-birria-au-boeuf-et-leur-bouillon=tik-d7 panini-mozzarella-pesto-et-tomate=tik-j5 frites-chargees-au-boeuf-et-au-cheddar=tik-k3 pates-cremeuses-aux-crevettes-facon-cajun=tik-h4 pommes-de-terre-ecrasees-croustillantes=patates6
elote-mais-grille-a-la-mexicaine=tik-j3 salade-de-concombre-croquante-au-sesame-et-piment=tik-e3 mozzarella-sticks-au-miel-pimente=tik-f4 pain-a-lail-gratine-au-fromage=tik-i4 fraises-et-raisins-caramelises-tanghulu=tik-l4 bubble-tea-au-sucre-brun=tik-l1 creme-brulee-minute-a-la-glace-vanille=brulee4 tasty-crousty-riz-poulet-croustillant-et-sauces=tik-n1
nems-au-porc-et-aux-crevettes=nem2 bao-au-porc-laque=bao3 banh-mi-au-porc-croustillant=banh3 gimbap-au-boeuf-et-aux-legumes=kim1 karaage-poulet-frit-japonais=tik-e5 boeuf-au-brocoli-facon-traiteur=wokb1 laksa-aux-crevettes=lak3 takoyaki-au-poulpe=tako3 calzone-au-jambon-champignons-et-mozzarella=calz1 arancini-a-la-mozzarella=aran3 pide-turque-au-boeuf-hache=pide2 adana-kebab-brochettes-dagneau-epicees=kebab4 lobster-roll-sandwich-au-homard=lob1 seafood-boil-crevettes-et-mais-sauce-cajun=boil2 currywurst-et-sa-sauce-au-curry=curw3 bretzels-moelleux-au-gros-sel=bret4 pain-au-lait-japonais-ultra-moelleux-shokupan=shok3 donuts-moelleux-au-glacage=don1 babka-au-chocolat=babk2 cheesecake-basque-brule=basq3 red-velvet-au-glacage-cream-cheese=red3 bubble-waffle-gaufre-a-bulles=gau1 apple-pie-americaine=pomme3 smoothie-bowl-aux-fruits-rouges=acai1 milk-shake-oreo-facon-fast-food=oreo1 virgin-mojito-citron-vert-et-menthe=moj1 slush-a-la-pasteque-sans-machine=past1 pop-corn-sucre-sale-a-la-poele=popc1 pois-chiches-croustillants-aux-epices=chic2 chicken-pot-pie-tourte-au-poulet-cremeuse=potp2
saumon-cremeux-aux-tomates-sechees-et-epinards-marry-me-salmon=saumon5
""".split() if x.split('=')[0] in plats)
# Très belle photo d'un plat voisin : la fiche le dit.
VOISINES = dict(x.split('=') for x in """
burger-escalope-de-dinde=poulet-b4 burger-saumon=poisson-b1 burger-de-poisson-pane=poulet-b3 burger-de-bison-au-cheddar=burger10
citron-four-blanc-poulet=poulet1 moelleux-sans-gluten-au-chocolat=choco5 steak-sauce-roquefort=steak2 steak-de-cheval-a-lail=steak1 poulet-au-jus-et-legumes-rotis=poulet6
tomate-olives-blanc-poulet=poulet2 paprika-blanc-poulet=poulet1 quiche-oignon=quiche3 couscous-poivron=couscous4 biere-boeuf-a-braiser=mijote4 tajine-citron-boeuf-a-braiser=mijote5
pates-cacio-e-pepe=carbo5 pates-a-la-puttanesca=pates9 pates-au-pesto-maison=pates13 pates-a-lail-et-a-lhuile-dolive=pates5 spaghetti-ail-huile-et-piment=pates5 penne-allarrabbiata=pates11 pates-champignon-poulet=pates6
smoothie-kiwis=smoothie6 smoothie-myrtilles=smoothie8 smoothie-fraises=smoothie2 smoothie-framboises=smoothie1 smoothie-mures=smoothie1 smoothie-au-kefir-et-aux-fruits-rouges=smoothie8 smoothie-bananes=smoothie3 smoothie-mangue=smoothie3 smoothie-peches=smoothie7 smoothie-melon=smoothie7 smoothie-clementines=smoothie7 smoothie-kakis=smoothie7 smoothie-poires=smoothie5
yaourt-fraises=cake6 yaourt-framboises=gateau2 yaourt-fruits-rouges-surgeles=gateau4 yaourt-myrtilles=cake5 yaourt-aux-fruits-croquant-au-granola=verrine1 yaourt-mures=cake5 yaourt-cerises=cake5 yaourt-groseilles=gateau4 yaourt-cassis=cake5 yaourt-abricots=cake1 yaourt-nectarines=cake2 yaourt-citron-citrons=cake2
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
wrap-blanc-poulet=wrap4 wrap-escalope-de-dinde=wrap3 wrap-courgette=wrap3 wrapa-avocats=tik-a9 burritos-aux-haricots-noirs=wrap2 couscous-de-legumes-a-la-harissa=couscous2 moules-creme-moules=moules1 moules-curry-moules=moules3 moules-tomate-moules=moules3 fishchips-colin=fish3 fishchips-merlan=fish2 fishchips-eglefin=fish2
milanaise-blanc-poulet=pane4 milanaise-escalope-de-dinde=pane4 milanaise-escalope-de-veau=pane2 tonkatsu-porc-pane-a-la-japonaise=pane1 mafe-blanc-poulet=curry8 mafe-boeuf-a-braiser=curry8 massaman-boeuf-a-braiser=curry8 colombo-blanc-poulet=curry7 colombo-escalope-de-dinde=curry6 paella-blanc-poulet=paella4 paella-crevettes=paella2 padthai-blanc-poulet=padthai1 padthai-tofu=padthai1 padthai-crevettes=padthai3
caramel-filet-mignon-de-porc=porc1 caramel-echine-de-porc=porc1 porc-au-jus-dananas=porc1 aigre-doux-filet-mignon-de-porc=porc1 goulash-boeuf-a-braiser=mijote4 goulash-echine-de-porc=mijote5 goulash-blanquette-de-veau=mijote1 daube-boeuf-a-braiser=mijote2 daube-epaule-d-agneau=mijote3 joues-de-boeuf-braisees-au-vin-rouge=mijote3 queue-de-boeuf-mijotee-aux-carottes=mijote2 navarin-epaule-d-agneau=mijote1 ragu-boeuf-a-braiser=pates1 marengo-blanquette-de-veau=mijote5
saumon-a-loseille=saumon5 saumon-creme-au-raifort-et-pommes-de-terre=saumon3 saumon-au-four-citron-et-aneth=saumon3 miel-moutarde-saumon=saumon5 pave-de-saumon-poele-a-la-peau-croustillante=saumon1 poireaux-p-saumon=saumon5 noix-cajou-blanc-poulet=wok1 cacahuete-blanc-poulet=wok1 citronnelle-blanc-poulet=wok2 poulet-au-curcuma-frais-et-au-gingembre=curry7 poulet-laque-a-la-sauce-hoisin=ailes2 wok-blanc-poulet=wok1
magret-miel-magret-de-canard=canard2 magret-orange-magret-de-canard=canard1 kefta-boeuf-hache=kebab1 kefta-agneau-hache=kebab1 lahmacun=kebab3 haricots-verts-a-lail-et-au-beurre=wok3 polenta-cremeuse-aux-champignons=champi1 girolles-poelees-a-lail-et-au-persil=champi1 shiitakes-sautes-au-soja-et-au-sesame=champi1 naans-garnis-au-poulet-tikka=naan1 pain-naan-a-la-nigelle=naan2 falafels-au-four=galette2
cuisses-de-poulet-roties-au-four=poulet3 pilons-de-poulet-au-miel-et-au-soja=ailes2 blanc-de-poulet-poele-bien-moelleux=poulet1 pesto-blanc-poulet=pates6 bulgogi-boeuf-marine-a-la-coreenne=bibim2 amandes-truite=poisson4 plancha-truite=poisson4 chirashi-au-saumon=poke2 morbiflette=gratin5 rouleaux-de-printemps-aux-crevettes=rouleau3 crevettes-sauce-tamarin=crevettes4 armoricaine-crevettes=crevettes4 ble-facon-risotto-aux-champignons=risotto2 saint-jacques-au-champagne=stj2
tatin-pomme=pomme6 tarte-normande-aux-pommes=pomme6 tarte-bourdaloue-aux-poires=tartelette2 tarte-au-citron-vert-facon-key-lime-pie=citron1 tarte-a-lorange-sanguine=citron3 verrine-framboises=verrine4 coulis-de-fruits-rouges=confit1 fromage-blanc-au-coulis-de-framboises=panna3 compote-myrtilles=confit2 compote-mures=confit2 compote-quetsches=confit4 compote-prunes=confit4 assiette-mezze-au-houmous=courge2 tzatziki=tzat1
salade-raisin=fruits2 salade-oranges=fruits1 salade-clementines=fruits1 salade-kiwis=fruits1 salade-doranges-a-la-cannelle-et-a-la-fleur-doranger=fruits1 salade-pasteque=fruits2 salade-melon=fruits5 salade-peches=fruits4 salade-nectarines=fruits4 salade-mangue=fruits4
teriyaki-seitan=wok2 champi-escalope-de-veau=poulet5 poulet-aux-morilles-et-a-la-creme=poulet5 poulet-sauce-epoisses=poulet5 cocotte-o-oeuf=chak1 toasts-de-chevre-au-miel=brusch3
aligot=divers10 assiette-de-viande-des-grisons-tomme-et-roquette=divers43 chaussons-pomme=divers9 blinis-maison-tarama-et-oeufs-de-lump=divers49 toasts-au-saumon-fume=divers49 langouste-grillee-au-beurre-dail-et-citron-vert=divers24 langoustines-roties-au-beurre=divers22 bowl-tofu=divers46 salade-thai-steak=divers46 sesame-tofu=divers48 citronnelle-tofu=divers48 aigre-doux-tofu=divers44
noix-cajou-tofu=divers44 cacahuete-tofu=divers48 korma-vegetarien-aux-noix-de-cajou=divers64 palak-paneer=divers64 salade-fraises=divers35 salade-de-fruits-exotiques=divers36 verrine-mangue=divers40 panna-mangue=divers40 charlotte-aux-fraises=divers34 cordon-blanc-poulet=divers51 cordon-escalope-de-dinde=divers51 nuggets-de-poulet-sauce-yaourt-et-crudites=divers53 yassa-blanc-poulet=cocotte1
croquettes-pomme-de-terre=divers57 croquettes-de-gouda=divers57 tomates-a-la-provencale=divers76 oeufs-mollets=divers66 croque-madame=divers68 braise-chou-vert=divers82 epinards-a-la-creme=divers82 poelee-chou-kale=divers82 toasts-avocat-oeuf-et-graines-germees=divers66 pommes-de-terre-entieres-au-four-creme-ciboulette=divers11 carottes-vichy=divers80 ratatouille-gratinee-aux-oeufs=divers76
calamars-tomate-calamars=divers21 calamars-tomate-seiche=divers21 risotto-p-crevettes=divers19 coques-a-la-creme-et-au-cidre=divers18 macarons-au-chocolat=macaron1 sables-decores-de-sucre-glace-colore=sable3 tarte-aux-noix-et-au-caramel=pecan2 vin-chaud-aux-epices=vin1 chai-latte=chaud1 milkshake-mangue=jaune4 smoothie-oranges=jaune2 smoothie-ananas=jaune5 smoothie-papaye=jaune2
lassi-a-la-mangue=jaune3 smoothie-pasteque=smoothie1 smoothie-a-la-goyave=smoothie8 smoothie-au-corossol=smoothie3 pina-colada-sans-alcool=jaune5 milkshake-bananes=jaune4 milk-shake-au-chocolat-en-poudre-et-a-la-banane=divers28 the-glace-maison-a-la-peche=divers30 infusion-chaude-au-miel-citron-et-gingembre=menthe1 punch-aux-fruits-sans-alcool=vin1 bol-de-pitaya=acai3
bircher-muesli-a-la-pomme=porridge4 skyr-aux-fruits-et-aux-graines=acai2 porridge-pomme=porridge3 porridge-myrtilles=acai2 riz-au-lait-a-la-vanille=rizlait1 riz-au-lait-vegetal-a-lamande=rizlait1 semoule-au-lait-et-raisins=rizlait2 riz-blanc-nature=rizblanc1 quinoa-nature=rizblanc1 poire-belle-helene=poire4 compote-poires=poire4 roti-poires=poire4 poele-poires=poire4 tatin-poires=tartelette2
perdu-fraises=perdu4 roti-pomme=four1 poele-pomme=four4 strudel-aux-pommes=pomme4 clafoutis-pomme=pomme6 clafoutis-cerises=prune1 clafoutis-aux-griottes=myrtille1 compote-abricots=abricot1 compote-peches=abricot1 compote-reines-claudes=abricot1 gelee-de-groseilles=confit1 gelee-de-coings=confit4 sauce-aux-airelles=confit1 roti-abricots=abricot4 poele-abricots=abricot4 poele-nectarines=abricot4
roti-nectarines=abricot4 roti-peches=abricot4 poele-peches=abricot4 peches-melba=glace3 chaussons-poires=divers9 moelleux-abricots=abricot3 moelleux-prunes=prune1 crumble-abricots=abricot3 poele-ananas=ananas1 roti-ananas=ananas1 yaourt-ananas=cake2 yaourt-prunes=cake4 yaourt-pomme=cake4 yaourt-poires=cake4 yaourt-peches=cake2 yaourt-rhubarbe=cake5 quatre-quarts=cake1 gateau-basque=cake1
gateau-moelleux-sans-gluten-au-chocolat=choco5 pain-depices=banane1 pain-depices-moelleux-a-la-melasse=banane1 glace-mangue=sorbet3 glace-ananas=sorbet3 glace-peches=sorbet3 glace-pasteque=sorbet5 glace-melon=sorbet1 glace-bananes=glace5 banana-split=glace3 affogato=glace5 granite-a-la-fraise=sorbet5 mousse-de-cassis=panna5 mousse-aux-fruits-de-la-passion=divers40 mousse-citron-citrons=divers40
cheesecake-mangue=cheese3 verrines-de-petits-suisses-aux-fraises=panna6 banoffee-en-verrines=mousse3 creme-anglaise=panna4 flan-au-lait-concentre=panna1 flan-coco-antillais=panna1 oeufs-au-lait=brulee1 crepes-suzette=crepe4 crepes-salees-jambon-et-fromage=crepe2 paris-brest=profit1 opera=choco4 tarte-tropezienne=gateau2 croissants-perdus-aux-amandes=divers9
croissants-au-jambon-et-au-fromage=viennois1 brigadeiros=truffe4 boules-denergie-figues-et-noix=truffe2 energy-balls-banane-sechee-et-noix-du-bresil=truffe2 physalis-au-chocolat=truffe1 cookies-aux-noix-de-macadamia-et-chocolat-blanc=cookie2 cookies-au-beurre-de-cacahuete=cookie1 cookies-avoine-et-cranberries=cookie3 financiers-aux-amandes=madel4 gateau-de-petits-beurre-au-cafe=tira3
tarte-a-la-confiture=pomme5 tarte-figues=prune1 tarte-raisin=tarte8 tarte-rhubarbe=fraise1 tarte-aux-groseilles-meringuee=meringuee1 galette-des-rois=pomme5 chantilly-maison=pavlova3 pain-au-lait=brioche3 pudding-au-pain=perdu3 tartare-de-saumon-a-laneth=ceviche4 carpaccio-de-boeuf-au-parmesan=tartare2 ceviche-cuit-minute-aux-crevettes=ceviche3 mimosa-oeuf=oeufd1 oeufs-durs-mayonnaise=oeufd2
asperges-vinaigrette-et-oeuf-mimosa=asperge2 asperges-sauce-hollandaise=asperge2 salade-pomme-de-terre=piemont1 salade-piemontaise=piemont1 macedoine-de-legumes-mayonnaise=piemont1 salade-de-surimi-a-la-mayonnaise=piemont1 salade-de-radis-concombre-et-feta=concombre1 salade-r-carotte=rapee1 salade-r-carotte-noix=rapee1 carottes-rapees-a-lorange-et-au-cumin=rapee1 celeri-remoulade=slaw2
chou-rave-remoulade-a-la-pomme=slaw2 salade-de-papaye-verte-epicee=divers46 salade-pamplemousse-avocat-et-crevettes=avocrev1 salade-de-coeurs-de-palmier-avocat-et-crevettes=avocrev1 saladea-avocats=salade5 taboule-a-la-menthe=taboule2 salade-lyonnaise=salade9 salade-nicoise=salade9 salade-de-chevre-chaud=grecque3 salade-pomme-de-terre-jambon=piemont1 salade-riz-thon-en-boite=grain2
salade-brocoli=salade7 salade-brocoli-bleu=salade7 salade-haricots-verts=wok3 salade-haricots-verts-noix=wok3 salade-de-lentilles-et-feta=grain3 salade-de-riz-sauvage-cranberries-et-noix-de-pecan=chou1 salade-de-fonio-a-la-mangue-et-a-lavocat=salade5 quinoa-aux-legumes-rotis-et-au-citron=courge2 epeautre-aux-legumes-rotis=grain3 salade-iceberg-sauce-au-bleu=salade8
salade-basque-a-lossau-iraty=salade4 salade-de-gesiers-confits=salade4 betteraves-vinaigrette=betterave3 fattouche-au-sumac=betterave4 salade-de-courgettes-crues-au-parmesan=concombre1 salade-artichauts-jambon=salade4 salade-de-haricots-de-lima-thon-et-oignon-rouge=salade2 coq-au-vin=cocotte1 tajine-citron-blanc-poulet=cocotte2 poulet-au-citron-a-la-grecque=confitc1
confit-de-canard-et-pommes-de-terre-sautees=cocotte5 pintade-rotie-au-chou=cocotte4 cailles-roties-au-miel-et-au-raisin=rotie2 oie-rotie-aux-pommes=rotie1 pigeons-aux-petits-pois=rotie2 couscous-v-blanc-poulet=couscous1 kebab-maison-au-poulet=kebab2 osso-buco-a-la-milanaise=souris3 gigot-dagneau-roti-a-lail=roti2 civet-de-sanglier=mijote6 cassoulet=haricot1 lentilles-saucisses-de-toulouse=haricot1
feijoada-rapide=chili3 haricots-blancs-a-la-tomate=haricot3 rougail-saucisses-de-toulouse=sauc4 saucisse-puree-saucisses-de-toulouse=sauc6 saucisse-puree-chipolatas=sauc6 andouillettes-sauce-moutarde=sauc1 saucisse-de-morteau-pommes-de-terre-et-cancoillotte=sauc6 couscous-v-merguez=sauc2 effiloche-de-jacquier-facon-barbecue=pulled1 poele-entier-cotes-de-porc=porc3 pommes-cidre-cotes-de-porc=porc3
porc-au-caramel-a-leau-de-coco=porc5 moussaka-aubergine=lasagnes2 parmi-aubergine=lasagnes5 roti-de-porc-au-four=roti4 roti-de-dinde-au-four=roti4 oignons-steak=roti3 steak-hache-poele=steak6 blanquette-blanquette-de-veau=soupel4 stroganoff-steak=mijote5 moutarde-mij-lapin=cocotte3 paves-de-chevreuil-sauce-aux-airelles=roti1 paves-dautruche-au-poivre=roti1 citron-poele-escalope-de-veau=pane3
saltimbocca-escalope-de-veau=poulet5 escalopes-de-veau-au-marsala=poulet5 tortellinis-creme-jambon-et-petits-pois=tortel2
raviolis-sauce-tomate-et-basilic=ravioli3 raviolis-a-la-creme-champignons-et-parmesan=ravioli7 raviolis-aux-tomates-cerises-et-a-la-burrata=ravioli3 raviolis-au-pesto-et-aux-pignons=ravioli5 raviolis-sauce-gorgonzola-et-noix=ravioli7 raviolis-au-saumon-fume-et-a-laneth=ravioli6 raviolis-gratines-a-la-bolognaise=lasagnes5 raviolis-croustillants-au-four-sauce-tomate=ravioli3
raviolis-poeles-aux-epinards-et-a-lail=ravioli8 ravioles-a-la-creme-et-a-la-ciboulette=ravioli5 gratin-de-ravioles-aux-courgettes=gratin7 tortellinis-a-la-creme-et-au-parmesan=tortel2 tortellinis-au-pesto-et-aux-epinards=tortel5 tortellinis-a-la-carbonara=tortel2 tortellinis-au-poulet-creme-et-champignons=tortel2 gratin-de-tortellinis-a-la-tomate-et-mozzarella=gratin9
raviolis-maison-ricotta-et-epinards=ravioli4 raviolis-maison-au-boeuf-sauce-tomate=ravioli6 raviolis-maison-aux-champignons=ravioli8 raviolis-maison-au-potimarron-et-a-la-sauge=ravioli4 raviolis-maison-au-saumon-et-au-citron=ravioli5 raviolis-maison-chevre-miel-et-noix=ravioli7 tortellinis-maison-a-la-viande=tortel6 tortellinis-maison-ricotta-et-citron=tortel6
cannellonis-ricotta-et-epinards=lasagnes7 cannelloni-boeuf-hache=lasagnes2 tagliatelles-a-la-truffe=pates8 tagliatelles-au-saumon-et-a-la-tapenade=pates3 pates-p-gambas=pmer5 pates-p-coquilles-saint-jacques=pmer4
bolognaise-aux-proteines-de-soja=pates1 lentilles-bolognaise=pates1 jambalaya=riz3 thieboudienne-simplifie=riz4 paella-aux-legumes=rizj1 boulgour-pilaf-aux-legumes=couscous2 boulgour-a-la-tomate-et-aux-pois-chiches=couscous2 nasi-goreng-riz-saute-indonesien=riz1 omurice=omelette5 soupe-tom-kha-au-poulet-et-galanga=soupep2 soupe-au-pistou=soupel2 soupe-dorge-aux-legumes=soupel1 harira=haricot3
soupe-de-pois-casses-au-lard=soupel5 gaspacho-andalou=soupeo5 gaspacho-concombre=soupev1 soupe-de-poisson-et-rouille=soupep1 bouillabaisse-simple=tom2 velouteg-betterave-chevre=bett3 velouteg-betterave-feta=bett1 poule-au-pot=soupel1 pot-au-feu-boeuf-a-braiser=mijote1 potee-lardons=mijote1 soupe-a-lail-et-a-loeuf=pho5 poule-au-riz-sauce-creme=soupel4 onigiris-au-thon=onigiri1 katsu-curry=katsu2
tteokbokki-de-gnocchis=tteok1 bo-bun=pho1 vermicelles-de-riz-sautes-aux-crevettes=padthai2 nouilles-sauce-cacahuete=padthai2 tortilla-espagnole=tortilla1 fougasse-aux-olives=foca3 pan-con-tomate-et-jambon-cru=brusch1 pissaladiere=quiche7 mont-dor-au-four=from5 provolone-grille-a-lorigan=from5 welsh=from5 truffade=patates6 tartiflette=gratin5 flammekueche-lardons=fine2
flamiche-au-maroilles=quiche7 tarte-au-cantal-et-a-la-moutarde=quiche7 endives-jambon-blanc=gratin2 sandwich-jambon-beurre=sand3 pan-bagnat=sand2 sandwich-mortadelle-burrata-et-pistaches=sand2 melt-thon-en-boite=croque2 wrap-saumon=wrap3 halloumi-grille-et-legumes=divers59 burrata-tomates-et-pesto=caprese4 gougeres-au-comte=profit2 bouchees-feuilletees-saucisse=divers54
briouates-au-fromage-et-au-miel=samosa3 empanadas-boeuf-hache=samosa2 spanakopita-feuillete-aux-epinards-et-a-la-feta=samosa1 accras-de-morue=beignet5 croquettes-pomme-de-terre-chevre=beignet3 croquettes-pomme-de-terre-comte=beignet3 panisses-frites=frites5 arepas-au-fromage=galette3 galettes-de-millet-aux-carottes=galette6 dolmas-feuilles-de-vigne-au-riz=farci6 gyros-maison-au-tzatziki=kebab2
pitas-boeuf-hache=kebab3 pitas-agneau-hache=kebab3 galette-kebab-maison=wrap2 keema-boeuf-hache=curry9 keema-agneau-hache=curry9 curry-de-pois-chiches-chana-masala=dahl4 aloo-gobi=chou2 mafe-vegetarien-au-gombo=curry8 enchiladas-blanc-poulet=quesadilla3 quesadilla-mais=quesadilla1 poulpe-a-la-galicienne=poulpe1 salade-tiede-de-poulpe-et-pommes-de-terre=poulpe3 brochettes-p-saumon=saumon1
brochettes-p-lotte=crev2 brochettes-p-thon-frais=crev2 brochettes-p-espadon=crev2 risotto-p-coquilles-saint-jacques=risotto7 risotto-p-saumon=risotto1 poireaux-p-coquilles-saint-jacques=stj2 teriyaki-crevettes=crevettes5 aigre-doux-crevettes=crevettes5 sesame-crevettes=crevettes6 citronnelle-crevettes=crevettes6 bowl-crevettes=grain1 palourdes-au-sake-et-au-beurre=divers18 sole-meuniere=filet3
raie-au-beurre-noisette-et-aux-capres=filet3 poisson-a-la-tahitienne=ceviche4 armoricaine-lotte=crevettes4 ail-persil-seiche=calam1 plancha-cabillaud=filet5 croute-cabillaud=pane4 tomates-four-cabillaud=filet1 chorizo-p-cabillaud=filet5 plancha-maquereau=blanc2 plancha-thon-frais=poisson3 creme-citron-truite=saumon2 harengs-pommes-a-lhuile=blanc2 tempura-courgette=beignet4
tempura-aubergine=beignet4 tempura-brocoli=beignet5 tempura-chou-fleur=beignet5 tempura-champignon=beignet4 tempura-haricots-verts=beignet4 tempura-pleurotes=beignet4 roti-chou-fleur=chou2 brocoli-vapeur-au-citron=divers82 poelee-brocoli=chou2 poelee-courgette=legumes8 poelee-poireaux=legumes4 poelee-mais=salade7 champignons-farcis-a-lail-et-aux-fines-herbes=champf1 farci-champignon=champf1
farci-aubergine=farcis3 puree-petits-pois=guaca1 puree-petits-pois-chevre=guaca1 edamame-a-la-fleur-de-sel=edam1 frites-courgette=frites4 frites-panais=frites4 frites-de-manioc=frites5 croque-champignon=croque4 brick-poireaux=samosa3 brick-champignon=samosa3 tarte-champignon=quiche9 tarte-courgette=quiche9 tarte-oignon=quiche7 tarte-asperges=quiche6 souffle-epinards=souffle1
souffle-au-fromage=souffle1 teriyaki-tofu=divers48 fajitas-tofu=wrap1 fajitas-poivron=wrap1 fajitas-escalope-de-dinde=faj4 fajitas-seitan=wrap1 champi-seitan=champi1 basquaise-seitan=chak3 tempeh-laque-au-soja-et-au-gingembre=wokb1 tofu-fume-saute-aux-legumes=divers44 citron-four-escalope-de-dinde=poulet1 lentilles-chipolatas=haricot1 pommes-de-terre-a-leau=patates5 pommes-de-terre-vapeur=patates5
pommes-de-terre-au-four-farcies-au-fromage-et-aux-lardons=patates3 pdt-farcies-thon-en-boite=patates3 pommes-de-terre-tiedes-creme-et-oeufs-de-saumon=patates5 polenta-grillee-au-parmesan=puree5 rillettes-de-truite-fumee=divers49 verrines-avocat-et-saumon-fume=divers50 tapenade-verte-et-noire-sur-toasts=divers56 toasts-de-foie-gras-et-figues=divers56 tartines-de-rillettes-et-cornichons=divers56
tartines-gratinees-au-coulommiers-et-a-la-pomme=divers56 terrine-de-foies-de-volaille=divers43 huitres-chaudes-gratinees=divers16 caviar-aubergine=auber2 caviar-aubergine-feta=auber2 boulettes-coco-boeuf-hache=boul5 rillettes-thon-en-boite=divers56 tomates-froides-thon-en-boite=farcis4 cake-thon-en-boite=cakesale3 houmous-betterave=houmous4 puree-potiron=puree7 puree-patates-douces=puree7
kacha-de-sarrasin-aux-champignons-et-a-loignon=champi2 crumble-aubergine=crumble5 crumble-courgette=crumble2
pierogis-poeles-a-la-choucroute=pierogi1 oeufs-a-la-coque-et-mouillettes=coque1 dattes-fourrees-a-la-pate-damande=datte1 flan-patissier=nata2 bananes-caramelisees-au-rhum=plantain1 poele-bananes=plantain1 beignets-bananes=plantain1 risotto-courgette=risotto3 risotto-courgette-lardons=risotto4 pizza-courgette=pizza1 omelette-asperges=omelette4 omelette-chorizo=omelette6 galettes-butternut=galette5 galettes-potiron=galette6 souffle-epinards-chevre=souffle1 souffle-epinards-bleu=souffle1 souffle-pomme-de-terre=souffle1 souffle-pomme-de-terre-chevre=souffle1 souffle-pomme-de-terre-bleu=souffle1 puree-brocoli=soupev6 puree-brocoli-bleu=soupev6 puree-brocoli-comte=soupev6 puree-patates-douces-curry=puree7 stroganoff-champignon=champi1 roti-navets=legumes1 gateau-invisible-aux-pommes=tartelette2 tarte-aux-reines-claudes=tarte7 crepes-fraises=crepe4 lemon-curd-citrons=jaune3 compote-pomme=abricot1 compote-rhubarbe=confit3 compote-pomme-et-banane-sans-sucre-ajoute=abricot1 mousse-legere-au-fromage-blanc-et-au-citron=panna4 tiramisu-fraises=tira1 fromage-blanc-miel-et-noix=porridge3 rillettes-de-sardines-au-citron=divers56 rillettes-de-maquereau-a-la-moutarde=divers56 caviar-sur-pommes-de-terre-a-la-creme=divers49 biscottes-au-fromage-frais-et-concombre=divers56 petit-sale-aux-lentilles=haricot1 lentilles-vinaigrette-aux-echalotes=grain3 poelee-choux-de-bruxelles-lardons=chou2 braise-chou-blanc=divers82 anchoiade-et-legumes-croquants=salade1 glace-kiwis=sorbet1 petits-gateaux-coco-a-la-farine-de-coco=madel4 gratin-thon-thon-en-boite=gratin9 salade-feves=edam1 foies-de-volaille-au-vinaigre-balsamique=mijote6 couscous-royal=tajine1 kakis-au-yaourt-et-au-miel=verrine1 mangoustans-et-mangue-au-lait-de-coco=divers40 salade-de-choucroute-aux-pommes-et-au-lard=slaw2 curry-oeufs-oeuf=curry10 gateau-ardechois-a-la-creme-de-marrons=cake1 gateau-corse-a-la-farine-de-chataigne=cake1 gateau-roule-au-pavot=cake3 tiramisu-au-the-matcha=mille4
wrap-grille-au-poulet-croustillant-et-au-cheddar=tik-b8 wrap-grille-poulet-bacon-et-sauce-ranch=tik-a8 wrap-grille-facon-cheeseburger=tik-c6 wrap-grille-poulet-curry-et-fromage-fondant=tik-d3 wrap-grille-a-la-raclette-et-au-jambon-cru=tik-c5 wrap-grille-au-thon-et-au-fromage=tik-b4 shawarma-de-poulet-sauce-blanche-a-lail=kebab2 cornets-panes-au-poulet-et-fromage-ultra-cremeux=tik-f4
bricks-au-thon-oeuf-et-fromage=nem5 bricks-au-poulet-et-fromage-fondant=nem3 poulet-general-tao=bibim3 poulet-au-caramel-a-la-vietnamienne=curry7 boeuf-mongol-a-la-sauce-soja-caramelisee=porc1 bol-renverse-au-poulet-chao-fan-mauricien=bibim2 yakisoba-au-poulet=nouilles4 oyakodon-bol-de-riz-poulet-et-oeuf=katsu2 gyudon-bol-de-riz-au-boeuf=broc2 katsu-sando-au-poulet=sando1 egg-sando-sandwich-japonais-aux-oeufs=shok2 tamagoyaki-omelette-roulee-japonaise=omelette5 loco-moco-bol-hawaien-au-steak-et-a-loeuf=bibim2 dan-dan-noodles-au-porc-epice=pates1 tofu-croustillant-au-piment-et-a-lail=tof2 dumplings-en-galette-de-riz-croustillante=gyoza1 lasagnes-de-dumplings-au-porc=lasagnes4 baba-ganoush-creme-daubergine-fumee=baba3 msemen-crepes-feuilletees-marocaines=naan1 baghrir-crepes-mille-trous=crepe1 batbout-petits-pains-marocains-a-la-poele=naan2 sfenj-beignets-marocains=don3 makrout-aux-dattes-et-au-miel=mar1 garantita-flan-algerien-aux-pois-chiches=gratin5 chorba-a-lagneau-et-au-vermicelle=haricot3 bourek-au-boeuf-et-au-fromage=nem3 menemen-oeufs-brouilles-turcs-a-la-tomate=chak3 iskender-au-boeuf-sauce-tomate-et-yaourt=pide3 kumpir-pomme-de-terre-garnie-a-la-turque=kum1 panzerotti-frits-a-la-tomate-et-mozzarella=calz3 one-pot-pasta-tomate-basilic-et-parmesan=pates7 coquillettes-cremeuses-au-poulet-et-tomates-sechees-facon-orzo=pates6 pates-cremeuses-au-homard=pmer1 pates-cremeuses-au-poulet-cajun=tik-k6 rigatoni-gratines-debout-facon-gateau-honeycomb-pasta=gratin9 pates-cremeuses-a-la-ricotta-et-au-citron=pmer4 fish-tacos-au-cabillaud-croustillant=fta3 pulled-beef-boeuf-effiloche-au-four=mijote6 boulettes-de-poulet-au-parmesan-sauce-tomate=boul4 bokit-au-poulet-sandwich-frit-antillais=poulet-b4 poisson-grille-facon-attieke-a-la-semoule=poisson1 kefta-mkaouara-boulettes-a-la-tomate-et-aux-oeufs=mar2 chou-fleur-croustillant-facon-buffalo=ailes3 salade-croquante-de-boulgour-concombre-et-feta-facon-jennifer-aniston=taboule2 salade-de-concombre-et-raviolis-croustillants-wonton-salad=gyoza1 egg-bites-au-cottage-cheese-et-bacon=muffinsale burrito-bowl-au-poulet-et-haricots-noirs=poke1 poulet-tandoori-au-four=ailes1 cornes-de-gazelle-aux-amandes=mar1 galette-saucisse-bretonne=sauc1 bowl-cake-avoine-et-banane-au-micro-ondes=banane1 muffins-sales-jambon-fromage-et-courgette=muffinsale omelette-soufflee-ultra-mousseuse=omelette6 pizza-rolls-roules-a-la-pizza=divers56 pain-herisson-au-fromage-et-a-lail-pull-apart-bread=tik-i4 pao-de-queijo-petits-pains-au-fromage-bresiliens=aran1 monkey-bread-a-la-cannelle=divers7 croissant-roule-garni-creme-pistache-new-york-roll=crop2 croissant-aplati-caramelise-flat-croissant=divers9 tres-leches-gateau-aux-trois-laits=cheese4 knafeh-dessert-croustillant-au-fromage-et-a-la-pistache=baklava1 mochis-glaces-a-la-mangue=mochi2 dorayaki-a-la-pate-a-tartiner=pancake2 taiyaki-gaufres-poisson-fourrees=gaufre3 bento-cake-vanille-et-fraise=divers37 skillet-cookie-geant-a-partager=cookie2 blondies-au-chocolat-blanc-et-aux-noix-de-pecan=blon1 pate-a-cookies-a-manger-crue-sans-oeuf=truffe2 dattes-facon-snickers=truffe1 plaque-croquante-dattes-chocolat-et-cacahuetes-date-bark=tik-i6 smores-dip-au-chocolat-et-guimauves=chaud1 barres-coco-chocolat-facon-bounty=truffe4 barres-proteinees-avoine-et-beurre-de-cacahuete=blon2 gateau-magique-a-la-vanille-trois-couches=blon4 bonbons-gelifies-maison-aux-fraises=gum2 chips-de-legumes-au-four=chip1 creplettes-a-la-raclette=galette3 soupe-toscane-aux-haricots-blancs=haricot4 toast-a-la-ricotta-au-miel-et-aux-noix=ric4 crevettes-farcies-au-crabe-et-au-fromage=crevettes5 poulet-farci-au-pesto-tomate-et-mozzarella=poulet2
wrap-grille-chevre-miel-et-noix=tik-a3 wrap-grille-au-kebab-et-aux-frites=tik-b3 wrap-grille-au-boeuf-facon-philly-cheesesteak=tik-a4 wrap-grille-poulet-pesto-et-mozzarella=tik-d4 wrap-grille-au-poulet-buffalo=tik-b1 wrap-grille-au-saumon-fume-et-fromage-frais=tik-a9
wrap-poulet-cesar-croustillant=tik-d5 snack-wrap-au-poulet-croustillant=tik-a1 wrap-plie-en-quatre-au-jambon-oeuf-et-fromage=quesadilla1 wrap-petit-dejeuner-aux-oeufs-bacon-et-avocat=tik-a2 crunchwrap-au-boeuf-et-au-cheddar=quesadilla3 wrap-grille-epinards-feta-et-oeuf=tik-c3
wrap-grille-facon-pizza-au-chorizo=tik-d2 wrap-proteine-au-cottage-cheese-dinde-et-avocat=tik-c1 tacos-francais-au-poulet-sauce-fromagere=tik-b7 cornets-de-wrap-au-poulet-cremeux=tik-c9 cornets-de-wrap-au-boeuf-facon-tacos=tik-b2 cornets-de-wrap-facon-pizza=tik-b6
cornets-de-wrap-au-thon-et-crudites=tik-a3 cornets-de-wrap-au-saumon-fume-et-avocat=tik-d8 cornets-de-wrap-au-poulet-cesar=tik-c9 cornets-farcis-au-poulet-et-cheddar-dores-a-la-poele=tik-c9 cornets-de-wrap-a-la-cannelle-fraises-et-chantilly=crepe3 wrap-grille-banane-et-pate-a-tartiner=crepe3
wrap-grille-facon-tarte-aux-pommes=pomme4 tacos-smash-burger=tik-m2 smash-burger-au-pain-a-lail=burger9 mini-burgers-au-four-a-partager=burger5 sandwich-italien-hache=tik-j6 sandwich-philly-cheesesteak=tik-h5 sandwich-aux-oeufs-coreen-street-toast=sand2 naans-farcis-au-butter-chicken=divers64
bowl-facon-cheeseburger=salade5 pates-a-la-feta-et-tomates-cerises-au-four=tik-h6 pates-au-boursin-et-tomates-cerises-au-four=tik-h3 pates-rosees-epicees-facon-gigi-hadid=pates7 pates-alfredo-au-poulet=tik-k6 pates-au-citron-et-poulet-croustillant-au-parmesan=tik-j1 pates-facon-soupe-a-loignon=tik-k4
mac-and-cheese-croustillant-au-four=tik-h7 spaghetti-gratines-million-dollar=pates1 soupe-de-lasagnes-au-boeuf=soupeo5 pates-au-tzatziki-et-au-boeuf=gnocchi1 nouilles-au-beurre-ail-et-gochujang=nouilles9 ramen-cremeux-facon-carbonara=ramen3 chips-de-pates-croustillantes=tik-h3
gyozas-cremeux-au-four-dumpling-bake=gyoza1 poulet-cremeux-aux-tomates-sechees-marry-me-chicken=curry2 poulet-croustillant-ail-et-parmesan=tik-e5 poulet-frit-coreen-sauce-sucree-pimentee=tik-f1 poulet-croustillant-miel-et-ail=ailes3 poulet-a-lorange-croustillant=ailes3
crevettes-croustillantes-bang-bang=crevettes6 bol-de-riz-au-saumon-facon-emily-mariko=poke2 sushi-bake-au-saumon=sushi2 riz-croustillant-au-saumon-epice=sushi2 salade-de-riz-croustillant-au-concombre-et-cacahuetes=salade7 bouchees-de-saumon-laquees-au-miel=saumon4 pommes-de-terre-accordeon=patates3
mille-feuille-de-pommes-de-terre-croustillant=patates4 corn-ribs-cotes-de-mais-grillees=tik-j4 dip-cremeux-au-mais-grille=nachos3 salade-verte-hachee-green-goddess=guaca2 cowboy-caviar-salade-de-haricots-et-mais=salade7 salade-de-haricots-italienne-riche-en-proteines=salade10
oeufs-a-la-turque-yaourt-et-beurre-pimente=oeuf2 oeufs-au-plat-au-pesto-sur-toast=divers66 tortilla-croustillante-a-la-feta-et-a-loeuf=oeuf3 corn-dogs-coreens-au-fromage=tik-g4 chips-doignon-au-parmesan=tik-i5 planche-de-beurre-aux-herbes-et-au-miel-butter-board=tik-i6
feta-fouettee-au-miel-et-pistaches=houmous1 choux-de-bruxelles-ecrases-croustillants=legumes8 chocolat-de-dubai-a-la-pistache-croustillante=tik-f7 coupe-de-fraises-au-chocolat-facon-dubai=tik-m6 crookie-croissant-fourre-au-cookie=viennois1 cookies-geants-facon-new-york=cookie4
porridge-au-four-facon-gateau-baked-oats=porridge2 overnight-oats-facon-snickers=tik-i2 overnight-oats-facon-tiramisu=tik-h9 cheesecake-japonais-au-yaourt-et-speculoos-2-ingredients=cheese5 tiramisu-au-yaourt-et-speculoos=tira2 pancakes-souffles-japonais=pancake1 mini-pancakes-en-cereales=pancake1
pancake-geant-au-four-fruits-et-chocolat=pancake4 yaourt-glace-a-casser-fruits-rouges-et-chocolat=acai2 bouchees-glacees-framboise-et-chocolat=truffe1 cafe-dalgona-mousse-de-cafe=divers26 lemon-posset-creme-au-citron-en-3-ingredients=panna5 mug-cake-aux-biscuits-chocolat=tik-l2
mango-sago-mangue-coco-et-tapioca=tik-i3 lait-a-la-fraise-coreen=shake1 pain-perdu-a-la-glace-vanille=perdu4 glace-au-cottage-cheese-et-aux-fraises=glace2 brookies-moitie-brownie-moitie-cookie=cookie1 barres-de-cheesecake-facon-churros=cheese5 cloud-bread-pain-nuage-aux-oeufs=meringue1
bol-de-boeuf-hache-au-bouillon-cremeux=nov-bol1 spaghetti-au-boeuf-et-aux-poivrons-facon-dirty-rice=pates1 poelee-de-chou-saucisses-et-boeuf-hache-a-la-cajun=nov-chou2 boulettes-de-porc-sous-voile-de-pate-blanket-dumplings=gyoza1 chou-fondant-roti-creme-aux-tomates-sechees=nov-chou1 kebab-maison-roule-au-four=kebab3 poulet-velours-saute-a-lail-et-au-piment=wok2 poulet-dynamite-croustillant=tik-e5 tarte-invisible-aux-courgettes-en-spirale=quiche6 salade-de-pommes-de-terre-croustillantes-au-thon=patates5 oeufs-a-la-feta-croustillante-et-au-miel-pimente=oeuf2 courgettes-roties-au-miel-creme-de-feta=nov-courgette1 pommes-de-terre-roties-au-paprika-miel-et-coriandre=patates1 dip-aux-cornichons-cheddar-et-bacon=nov-dip1 cookies-au-miso-et-au-caramel=cookie2 dot-cakes-mini-gateaux-aux-vermicelles-colores=nov-cupcake1 latte-glace-framboise-et-creme-au-fromage-frais=nov-latte1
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
GARDER = set('galettes-bretonnes-completes galettes-de-sarrasin-maison galettes-de-riz-beurre-de-cacahuete-et-banane bibimbap-vegetarien'.split())
MAX = 14  # au-delà, la même photo reviendrait trop souvent : le plat garde la sienne
# Un plat ajouté depuis n'est pas dans l'ancien fichier : sa photo vient des listes ci-dessus.
for i in plats:
    if i not in d['plats'] and (i in EXACTES or i in VOISINES): d['plats'][i] = [0]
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
