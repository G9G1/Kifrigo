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

poulet-kung-pao-express-au-miel=pays-a75 boeuf-stroganoff-express-a-la-viande-hachee=mijote5

bouchees-a-la-reine-aux-fruits-de-mer=var-b1 friands-au-fromage=pays-a39 poulet-stroganoff=var-c4 oeufs-mimosa-a-lavocat-et-au-saumon=oeufd3 camembert-roti-aux-lardons-et-a-lail=var-p4 coquilles-saint-jacques-gratinees-a-la-bretonne=var-d4 poivrons-farcis-au-riz-et-au-thon=farcis1 eclairs-a-la-vanille=eclair2 eclairs-aux-fraises-et-a-la-chantilly=var-f4 choux-craquelin-a-la-vanille=neuf-a75 madeleines-au-citron-glacees=var-f15 brioche-des-rois-aux-fruits-confits=var-e2 fraisier-en-verrines=var-t3 opera-express-en-carre=neuf-a73 canneles-au-chocolat=neuf-b0 chouquettes-fourrees-a-la-creme=neuf-b35 chou-farci-vegetarien-aux-champignons-et-au-riz=farci5 mini-quiches-lorraines-apero=var-t17 oeufs-benedicte-au-saumon-fume=var-i2 burger-au-porc-effiloche-facon-pulled-pork-et-coleslaw=var-l10 poke-bowl-au-saumon-avocat-et-mangue=poke2 pates-alfredo-aux-crevettes=crevettes3 mini-wellington-de-boeuf-en-portions=var-t34 focaccia-aux-tomates-cerises-et-aux-olives=var-m1 arancini-a-la-bolognaise=aran3 arancini-aux-champignons-et-a-la-mozzarella-au-four=var-m9 baklava-aux-noix-et-au-miel=baklava1 churros-au-four-a-la-cannelle=churros3 nachos-au-boeuf-cheddar-et-guacamole=nachos3 chili-con-carne-au-chocolat-noir=chili3 brochettes-de-poulet-tandoori=broch1 crevettes-tikka-masala=var-d11 onigiris-au-saumon=var-k12 yakitoris-de-boulettes-de-poulet-tsukune=var-r37 gyudon-bol-de-riz-au-boeuf-et-aux-oignons=nov-bol1 gyozas-aux-crevettes-et-a-la-ciboulette=gyoza1 poulet-frit-coreen-au-miel-et-a-lail=var-p8 rouleaux-de-printemps-avocat-et-mangue=var-h7 boulettes-suedoises-au-poulet-sauce-creme=boul3
cookies-au-matcha-et-chocolat-blanc=enc-208 rocky-road-au-chocolat-et-aux-guimauves=enc-441 barres-de-cereales-maison-au-miel=enc-213 mini-pizzas-pour-lapero=enc-397 paneer-butter-masala=enc-215 aloo-paratha-galettes-indiennes-aux-pommes-de-terre=enc-220 mie-goreng-nouilles-sautees-indonesiennes=enc-223 fondue-chinoise-au-bouillon=enc-229 katsudon-porc-pane-et-oeuf-sur-riz=enc-231 samgyeopsal-poitrine-de-porc-grillee-a-la-coreenne=enc-238 pico-de-gallo-et-chips=enc-249 shrimp-and-grits-crevettes-et-polenta-cremeuse=enc-253 chicken-and-waffles-poulet-croustillant-et-gaufres=enc-254 sandwich-blt-bacon-laitue-et-tomate=enc-258 brisket-de-boeuf-fondant-au-four=enc-266 tater-tots-bouchees-de-pommes-de-terre=enc-269 shepherds-pie-parmentier-dagneau-anglais=parm1 sausage-rolls-feuilletes-anglais-a-la-saucisse=enc-277 victoria-sponge-cake-fraise-et-chantilly=gateau4 pimientos-de-padron-a-la-fleur-de-sel=enc-282 cantucci-croquants-toscans-aux-amandes=enc-293 salade-de-peches-grillees-et-burrata=enc-295 soupe-wonton-aux-raviolis-de-porc=enc-305 bowl-falafel-houmous-et-crudites=enc-311 cookies-moelleux-au-citron=enc-323 pain-aux-graines-et-aux-cereales=enc-328 pudding-de-chia-au-chocolat=enc-338 batonnets-glaces-au-yaourt-et-aux-fruits-rouges=enc-340 frappuccino-maison-au-caramel=enc-342 matcha-glace-a-la-fraise=enc-345 pumpkin-spice-latte-maison=enc-348 jus-vert-pomme-concombre-et-epinards=enc-351 brochettes-tomate-mozzarella-et-basilic=enc-358 asperges-vertes-roulees-au-bacon=enc-419 poivrons-marines-a-lail-et-a-lhuile-dolive=enc-415 pain-au-chocolat-maison-en-pate-feuilletee=divers2 cupcakes-a-la-vanille-et-glacage-au-beurre=enc-371 chapatis-galettes-indiennes-a-la-farine-complete=enc-376 saucisses-puree-et-sauce-aux-oignons-bangers-and-mash=chouc1 golubtsi-feuilles-de-chou-farcies-a-la-russe=farci5 churrasco-boeuf-grille-au-gros-sel-a-la-bresilienne=enc-383 stroopwafels-gaufres-fines-au-caramel=enc-386 gaufres-de-bruxelles-legeres-et-croustillantes=enc-388 idlis-petits-gateaux-de-riz-vapeur-du-sud-de-linde=enc-392 kanelbullar-brioches-suedoises-a-la-cannelle=enc-396
sables-decores-de-sucre-glace-colore=ttk-42
oeufs-marines-a-la-coreenne-mayak-gyeran=ttk-27 glace-mousseuse-facon-bingsu-aux-fraises=ttk-18 sorbet-mangue-coco-en-5-minutes=ttk-35 creme-brulee-a-la-glace-vanille-3-ingredients=brulee3 latte-glace-violet-a-lube=ttk-15 taquitos-croustillants-au-poulet-et-au-fromage=ttk-83 sando-aux-fraises-et-a-la-chantilly=ttk-47 roti-figues=ttk-5 poele-figues=ttk-4 bulots-mayonnaise-maison=ttk-80 pate-a-tartiner-maison-aux-noisettes=ttk-59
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
brochettes-p-crevettes=crev1 profiteroles-au-chocolat=profit3 chouquettes=profit2 brioche-maison=brioche2 churros=churros3 hot-dogs-maison=hotdog1 nachos-gratines=nachos2 mille-feuille-a-la-vanille=mille1 madeleines=madel1 sables-bretons=sable1 tarte-au-citron-meringuee=meringuee1 carrot-cake=carrot1 gateau-marbre=marbre1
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
riz-jollof=pays-a9 kelewele-plantains-frits-au-gingembre-et-au-piment=pays-a164 puff-puff-beignets-nigerians=pays-a33 soupe-egusi-au-boeuf-et-aux-epinards=pays-a26 pudim-de-leite-flan-au-lait-concentre-du-cap-vert-et-du-portugal=pays-b1 ndole-camerounais-au-boeuf-et-aux-crevettes=pays-a30
koshari-egyptien=pays-a40 basboussa-gateau-de-semoule-au-sirop=pays-a43 khachapuri-adjarien-pain-bateau-au-fromage-et-a-loeuf=pays-a2 khinkali-gros-raviolis-georgiens-au-bouillon=pays-a7 plov-riz-a-lagneau-et-aux-carottes=pays-a11 joojeh-kabab-brochettes-de-poulet-au-safran=pays-a53
kibbeh-boulettes-de-boulgour-farcies=pays-a55 machboos-riz-epice-au-poulet-du-golfe=pays-a57 luqaimat-beignets-du-golfe-au-sirop-de-dattes=pays-a226 the-karak-a-la-cardamome=pays-a246 momos-au-poulet-sauce-tomate-pimentee=pays-a60 sel-roti-anneaux-de-riz-frits-du-nepal=pays-a225
gulab-jamun-boulettes-de-lait-au-sirop=pays-a65 masala-dosa-crepes-de-riz-et-pommes-de-terre-epicees=divers65 pav-bhaji-legumes-epices-et-petits-pains-au-beurre=pays-a70 poulet-kung-pao-aux-cacahuetes=pays-a75 tartelettes-aux-oeufs-de-hong-kong=pays-a80 naengmyeon-nouilles-froides-coreennes-au-bouillon=pays-a95
bindaetteok-galettes-coreennes-de-haricots-mungo=pays-a85 japchae-vermicelles-coreens-sautes-au-boeuf=pays-a89 kimchi-jjigae-ragout-de-kimchi-au-porc-et-au-tofu=pays-a93 sukiyaki-fondue-japonaise-de-boeuf-au-soja=pays-a97 laap-salade-laotienne-de-porc-hache-aux-herbes=pays-a98 tom-yum-aux-crevettes=tom1
pad-kra-pao-porc-saute-au-basilic-thai-et-oeuf=pays-a103 nasi-lemak-riz-coco-oeuf-cacahuetes-et-sambal=pays-a107 rendang-de-boeuf=pays-a112 satay-de-poulet-sauce-cacahuete=pays-a114 riz-au-poulet-de-hainan=pays-a121 crabe-au-piment-de-singapour-chilli-crab=pays-a125
lumpia-petits-rouleaux-frits-philippins=rouleau1 pancit-nouilles-sautees-philippines=wok5 banh-xeo-crepe-vietnamienne-croustillante=pays-c0 lamingtons-gateaux-australiens-chocolat-et-coco=pays-a245 biscuits-anzac-a-lavoine-et-a-la-coco=cookie1 meat-pie-australienne-au-boeuf=pays-a131
tourtiere-quebecoise=pays-a132 gumbo-de-louisiane-poulet-saucisse-et-crevettes=pays-a136 clam-chowder-soupe-cremeuse-aux-palourdes=pays-a140 pumpkin-pie-tarte-americaine-au-potiron=pays-a143 poulet-au-mole-poblano-sauce-cacao-et-piment=pays-a138 chilaquiles-rouges-aux-oeufs=pays-a147
tamales-au-poulet-et-a-la-sauce-rouge=pays-a150 pupusas-au-fromage-et-aux-haricots-chou-marine=pays-a151 gallo-pinto-riz-saute-aux-haricots-et-oeuf=pays-a153 rice-and-beans-du-belize-au-poulet=pays-a160 ropa-vieja-boeuf-effiloche-a-la-cubaine=pays-a157 moros-y-cristianos-riz-noir-aux-haricots-de-cuba=pays-a163
jerk-chicken-poulet-jamaicain-epice=pays-a168 riz-aux-haricots-et-a-la-coco-de-la-jamaique-rice-and-peas=pays-a160 moqueca-poisson-a-la-coco-et-aux-poivrons-du-bresil=pays-a171 alfajores-sables-a-la-confiture-de-lait=pays-a172 saltenas-chaussons-boliviens-juteux-au-poulet=pays-a169
lomo-saltado-boeuf-saute-et-frites-du-perou=pays-a175 causa-gateau-froid-de-pommes-de-terre-au-thon=pays-a185 pabellon-criollo-boeuf-effiloche-haricots-noirs-et-plantain=pays-a157 tostones-plantains-verts-ecrases-et-frits=pays-a162 kaiserschmarrn-crepe-soufflee-dechiree-dautriche=pays-a186 sachertorte-gateau-viennois-chocolat-et-abricot=pays-a188
scones-anglais-creme-et-confiture=pays-a189 sticky-toffee-pudding-gateau-aux-dattes-et-caramel=pays-a191 scotch-eggs-oeufs-enrobes-de-chair-a-saucisse=pays-a193 yorkshire-puddings-souffles=pays-a196 irish-stew-ragout-dagneau-irlandais=mijote1 soda-bread-pain-irlandais-sans-levure-de-boulanger=pays-a204
piadina-au-jambon-cru-roquette-et-fromage-frais=pays-a206 pastizzi-feuilletes-maltais-a-la-ricotta=pays-a39 smrrebrd-tartines-danoises-garnies=pays-a207 frikadeller-boulettes-danoises-poelees=boul2 risalamande-riz-au-lait-danois-aux-amandes-et-cerises=pays-c3 saltibarsciai-soupe-froide-rose-a-la-betterave=bett1
paczki-beignets-polonais-a-la-confiture=pays-a209 cevapi-petites-saucisses-grillees-des-balkans=kebab1 mici-petites-saucisses-roumaines-a-lail=kebab4 placinta-galette-moldave-au-fromage-et-a-laneth=pays-a3 bortsch-soupe-de-betterave-au-boeuf=pays-a20 syrniki-petits-pancakes-au-fromage-blanc=galette3
pelmeni-petits-raviolis-russes-a-la-viande=pays-a216 medovik-gateau-russe-au-miel-en-couches=pays-a218 salade-olivier-salade-russe-au-poulet=piemont1 draniki-galettes-bielorusses-a-la-pomme-de-terre-et-creme=galette4 loukoumades-beignets-grecs-au-miel-et-a-la-cannelle=pays-a226 crema-catalana=brulee2
fabada-asturienne-haricots-blancs-chorizo-et-boudin=pays-b13 croquetas-au-jambon-croquettes-espagnoles-cremeuses=pays-a229 poulet-piri-piri=pays-a168 cannoli-siciliens-a-la-ricotta=pays-a233 krofne-beignets-moelleux-de-serbie-et-du-montenegro=pays-a210
churchkhela-noix-enrobees-de-raisin=pays-d2
pol-sambol-coco-rapee-au-piment-et-citron-vert=pays-d25
canard-laque-facon-pekin-crepes-et-concombre=pays-d65
pisang-goreng-beignets-de-banane=pays-d66
bananes-plantain-caramelisees-a-la-cannelle=pays-a164
griot-porc-marine-frit-et-chou-pimente-pikliz=pays-d49
saoto-soupe-de-poulet-garnie-du-suriname=pays-g9
rum-cake-gateau-au-rhum-des-caraibes=pays-g12
suya-brochettes-de-boeuf-au-piment-et-a-la-cacahuete=pays-g20
khorovats-brochettes-de-porc-armeniennes=divers59
kremsnita-de-bled-feuillete-a-la-creme-vanille=pays-h0
otai-boisson-fraiche-pasteque-et-coco-des-tonga=past1
domes-au-chocolat-noir-coeur-framboise=neuf-a70
entremets-aux-trois-chocolats=neuf-a5
gateau-mousse-au-chocolat=neuf-a3

framboisier-a-la-creme-mousseline=neuf-a13
bavarois-aux-framboises=neuf-a14
panettone-aux-raisins-et-a-lorange=neuf-a25
bredele-petits-biscuits-de-noel-alsaciens=sable3
bonshommes-de-pain-depices=neuf-a87
filet-de-boeuf-wellington=neuf-a31
noix-de-saint-jacques-poelees-au-beurre=neuf-a36
oeufs-benedicte-sauce-hollandaise=neuf-a42
tempura-de-crevettes-et-de-legumes=neuf-a48
burger-au-poulet-frit-facon-fast-food=poulet-b3
rosbif-au-four-et-son-jus=roti4
cote-de-boeuf-au-beurre-a-lail-et-au-thym=neuf-a128
esquimaux-chocolat-et-amandes=neuf-a97
cheesecake-aux-biscuits-oreo-sans-cuisson=neuf-a81
cookies-red-velvet-au-coeur-cream-cheese=neuf-a90
lemon-bars-carres-fondants-au-citron=neuf-a91
sandwichs-glaces-aux-cookies=neuf-a94
souffles-au-grand-marnier-facon-orange=neuf-a101
kougelhopf-aux-raisins-et-aux-amandes=pays-g12
onion-rings-croustillants=neuf-a114
tataki-de-thon-au-sesame=neuf-a118
california-rolls-au-surimi-et-a-lavocat=neuf-a123
saumon-gravlax-a-laneth=neuf-a149
bucatini-allamatriciana=carbo4
frittata-aux-courgettes-et-a-la-feta=tortilla2
buddha-bowl-au-quinoa-et-pois-chiches-rotis=poke5
salade-de-pasteque-feta-et-menthe=grecque6
canneles-de-bordeaux=neuf-b0
cookies-crinkles-au-chocolat=neuf-b1
fudge-au-chocolat-et-aux-noix=neuf-b3

fattoush-salade-libanaise-au-pain-grille=neuf-c3
ha-kao-raviolis-vapeur-aux-crevettes=neuf-c13
xiao-long-bao-raviolis-a-la-soupe=neuf-c14
sashimi-de-saumon-et-de-thon=neuf-c16
saag-paneer-epinards-et-fromage-indien=pays-b21
risotto-a-la-milanaise-au-safran=neuf-c28

cocktail-de-crevettes-et-avocat=neuf-c35
choux-de-bruxelles-rotis-au-bacon-et-au-miel=neuf-c36
pommes-damour=neuf-c38
stollen-brioche-de-noel-a-la-pate-damande=neuf-c41
maritozzi-brioches-romaines-a-la-chantilly=neuf-c60
pound-cake-a-la-vanille=neuf-c72
strawberry-shortcakes=gateau4
tian-de-legumes-provencal=legumes4
pate-en-croute-au-poulet-et-aux-pistaches=neuf-d0
pakoras-de-legumes-beignets-indiens=neuf-d6
yogurt-toast-toast-a-la-creme-de-yaourt-et-fruits-rouges=neuf-d13
dutch-baby-crepe-soufflee-au-four=neuf-d18
gateau-de-crepes-au-chocolat=neuf-d20
pithiviers-a-la-frangipane=neuf-d42
buche-roulee-au-chocolat=neuf-a7
tarte-aux-noix-de-pecan=neuf-b18
salade-de-papaye-verte-epicee=neuf-c30
gressins-aux-graines=neuf-e1
chou-fleur-pane-au-parmesan=neuf-e2
cookies-facon-dubai-a-la-pistache=neuf-e7
brocoli-roti-a-lail-et-au-citron=neuf-f2
""".split() if x.split('=')[0] in plats)
# Très belle photo d'un plat voisin : la fiche le dit.
VOISINES = dict(x.split('=') for x in """
shepherds-pie-express-a-la-patate-douce=var-q5 poulet-general-tao-sans-friture=bibim3 poulet-a-laigre-doux-au-four-ananas-et-poivron=ailes3 bouillabaisse-express-au-cabillaud-et-aux-moules=tom2 savarin-au-rhum-et-aux-fruits-rouges=var-e2 cornes-de-gazelle-express-aux-feuilles-de-brick=mar1 rfissa-express-au-pain-pita=curry7 halwa-de-semoule-aux-amandes=pays-a43
andouillettes-au-four-echalotes-et-vin-blanc=sauc1 blinis-express-au-yaourt-saumon-et-aneth=neuf-a148 bugnes-croustillantes-lyonnaises=neuf-c59 cotelettes-dagneau-en-croute-dherbes-et-moutarde=agneau2 roti-de-dinde-farci-aux-champignons-et-au-comte=neuf-a138 huitres-chaudes-au-champagne=divers16 kouign-amann-express-en-pate-feuilletee=divers8 feuillete-de-saumon-facon-koulibiac-express=var-e8 lotte-a-larmoricaine-express=haricot2 moules-marinieres-a-la-creme=moules2 petit-sale-aux-lentilles-express-a-la-saucisse-de-morteau=sauc5 pommes-dauphine-au-comte=galette7 pate-en-croute-express-au-canard-et-aux-figues=neuf-d0 rognons-au-cognac-et-aux-champignons=champi1 salade-lyonnaise-au-saumon-fume=salade9 saucisson-feuillete-facon-brioche-express=enc-277 souffle-au-fromage-et-au-jambon=souffle1 petits-souffles-au-chevre-et-a-la-ciboulette=souffle1 steak-au-poivre-flambe-au-cognac=steak2 tripes-a-la-mode-de-caen-facile=mijote1 truffade-aux-lardons-et-a-la-salade=patates6 langue-de-boeuf-sauce-madere=var-t9 baghrir-express-au-blender=crepe1 makrout-aux-dattes-au-four=mar1 basboussa-a-la-noix-de-coco=pays-a43 bubble-tea-a-la-fraise=tik-l1 corn-dogs-moitie-saucisse-moitie-mozzarella=tik-g4 katsudon-au-poulet-pane=katsu2 knafeh-a-la-creme-et-aux-vermicelles=pays-c29 pates-facon-marry-me-chicken=tik-h6 pates-a-la-vodka-et-aux-crevettes=tik-h4 crevettes-facon-general-tao=bibim3 poulet-yassa-au-four=cocotte1 thieboudienne-au-poulet-thiebou-guinar=pays-a122 rougail-saucisse-express-a-la-tomate-en-boite=sauc4 poulet-facon-boucane-au-four=pays-a168
ile-flottante-au-caramel-beurre-sale=var-f25 
bouchees-a-la-reine-express-croutes-toutes-pretes=var-r5 vol-au-vent-au-saumon-et-aux-poireaux=neuf-a144 bouchees-a-la-reine-au-veau-et-aux-champignons=var-b10 bouchees-a-la-reine-saint-jacques-et-crevettes=var-b1 bouchees-a-la-reine-au-jambon-et-aux-champignons=divers54 vol-au-vent-au-poulet-aux-morilles-et-au-vin-blanc=var-b10 bouchees-a-la-reine-aux-ris-de-veau=var-c8 bouchees-a-la-reine-aux-quenelles-et-aux-champignons=var-r1 bouchees-feuilletees-aux-escargots-creme-a-lail=divers54 vol-au-vent-vegetariens-aux-legumes-de-printemps=var-b17 bouchees-a-la-reine-a-la-dinde-et-aux-marrons=var-b14 bouchees-a-la-reine-au-boudin-blanc-et-a-la-pomme=var-b14 mini-bouchees-apero-au-poulet-et-au-curry=var-b9 vol-au-vent-geant-au-poulet-a-partager=potp2 saucisson-brioche-lyonnais=enc-277 langue-de-boeuf-sauce-piquante-aux-cornichons=var-t14 ris-de-veau-a-la-creme-et-aux-champignons=var-t9 escalopes-de-dinde-a-la-normande=var-c5 escalopes-de-veau-a-la-normande=var-r13 blanquette-de-poulet-a-lancienne=var-c3 blanquette-de-dinde-aux-petits-legumes=enc-460 tartiflette-au-saumon-fume=gratin3 tartiflette-au-poulet=var-q5 cassoulet-express-aux-saucisses=haricot1 paupiettes-de-veau-a-la-tomate-et-aux-olives=var-o9 paupiettes-de-dinde-a-la-moutarde=var-c14 cordons-bleus-maison-a-la-raclette=pays-c0 pain-de-viande-aux-oeufs-durs=var-o1 souris-dagneau-aux-epices-et-aux-abricots=souris3 moules-a-la-normande=moules3 canard-aux-olives=canard3 oeufs-cocotte-au-saumon-fume=var-i8 oeufs-cocotte-au-foie-gras=var-t18 oeufs-cocotte-aux-champignons-et-au-comte=var-t19 oeufs-mimosa-au-thon=oeufd1 camembert-roti-aux-noix-et-aux-figues=from1 flammekueche-au-saumon-fume=var-m11 flammekueche-au-chevre-et-au-miel=var-m13 courgettes-farcies-au-chevre-et-a-la-menthe=var-n4 courgettes-farcies-au-thon-et-a-la-tomate=nov-courgette1 aubergines-farcies-vegetariennes-au-boulgour=var-n2 poivrons-farcis-au-quinoa-et-a-la-feta=neuf-c82 aligot-aux-saucisses-grillees=sauc3 lapin-a-la-moutarde-et-au-cidre=var-c7 gratin-de-fruits-de-mer-et-de-poireaux=var-t20 sole-meuniere-aux-amandes-et-au-citron=filet1 parmentier-de-canard-a-la-patate-douce=enc-200 eclairs-a-la-pistache=var-r4 religieuses-au-cafe=neuf-a19 choux-a-la-creme-au-chocolat=neuf-b34 paris-brest-a-la-pistache=var-f10 profiteroles-au-caramel-beurre-sale=profit1 saint-honore-express-aux-choux-du-commerce=var-r20 financiers-a-la-pistache=var-f16 financiers-aux-framboises=var-f14 madeleines-a-la-pistache-et-a-la-framboise=var-f16 galette-des-rois-au-chocolat=neuf-d42 galette-des-rois-aux-pommes=pays-c26 galette-des-rois-pistache-et-framboise=neuf-d42 pavlova-a-la-mangue-et-aux-fruits-de-la-passion=divers38 mille-feuille-aux-framboises=var-f20 mille-feuille-au-praline=var-f19 flan-patissier-au-chocolat=neuf-c45 flan-patissier-a-la-noix-de-coco=var-f27 tarte-au-flan-vanille-et-caramel=var-f27 tarte-bourdaloue-au-chocolat=neuf-c46 foret-noire-en-verrines=tik-i2 tiramisu-aux-poires-et-au-caramel=var-t2 fondant-au-caramel-beurre-sale=pays-a191 moelleux-au-chocolat-blanc-coeur-framboise=neuf-c72 canneles-vanille-sans-repos=neuf-a113 croque-madame-au-saumon-fume=divers66 foie-de-veau-a-langlaise-bacon-et-pommes-vapeur=var-t16 framboisier-en-verrines=verrine4 gougeres-au-bleu-et-aux-noix=var-r23 navarin-dagneau-printanier-express=mijote1 pissaladiere-feuilletee-express=tartelette1 salade-nicoise-au-thon-frais-mi-cuit=neuf-a121 salade-piemontaise-au-poulet=piemont1 salade-de-chevre-chaud-lardons-et-pommes=grecque3 poulet-au-poivre-sauce-cremeuse=var-r12 tourte-au-poulet-et-aux-champignons=var-r9 brandade-de-morue-gratinee-a-la-patate-douce=gratin2 saumon-en-croute-feuilletee-aux-epinards=var-t24 soupe-de-poisson-express-a-la-rouille=tom1 filet-mignon-en-croute-au-jambon-cru-et-au-comte=enc-277 jambon-braise-au-miel-et-a-lananas=var-r27 jambon-braise-sauce-madere-et-champignons=var-r28 tripes-a-la-tomate-et-au-vin-blanc=pays-a26 chapon-farci-aux-cepes-et-aux-marrons=rotie1 cuisses-de-canard-confites-a-lorange=var-r41 koulibiac-de-saumon=var-e8 chili-blanc-au-poulet-et-aux-haricots-blancs=pays-b13 oeufs-benedicte-au-bacon-et-a-lavocat=var-i4 carrot-cake-moelleux-sans-glacage=pays-d22 club-sandwich-au-saumon-fume=sand3 club-sandwich-au-thon-et-a-loeuf=sand1 grilled-cheese-aux-oignons-caramelises=tik-j5 bagel-au-poulet-au-curry-et-a-la-mangue=bagel3 bagel-avocat-oeuf-et-bacon=ttk-13 roules-a-la-cannelle-et-a-la-pomme=divers7 salade-cesar-au-poulet-croustillant=tik-d5 salade-cesar-aux-crevettes=crev4 poke-bowl-au-poulet-croustillant=var-k4 poke-bowl-aux-crevettes-et-a-lananas=poke1 saumon-facon-marry-me=saumon5 moussaka-vegetarienne-aux-lentilles=parm2 moussaka-express-a-la-poele=pays-d71 gyros-de-poulet-pita-et-tzatziki=var-l1 gyros-au-boeuf-facon-kebab-maison=var-l4 souvlakis-de-poulet-citron-et-origan=broch5 trifle-aux-fruits-rouges-et-a-la-vanille=var-t4 trifle-au-chocolat-et-aux-cerises=var-t8 babas-au-limoncello=neuf-c72 calzone-aux-epinards-et-a-la-ricotta=calz1 calzone-au-poulet-au-pesto-et-a-la-mozzarella=var-m7 focaccia-garnie-mortadelle-burrata-et-pistache=tik-j6 bruschetta-a-la-burrata-et-au-jambon-cru=enc-361 bruschetta-aux-champignons-et-au-parmesan=brusch3 poivre-et-fromage-facon-cacio-e-pepe-aux-gnocchis=ravioli5 osso-buco-de-dinde=mijote4 parmigiana-daubergines-sans-friture=parm1 piccata-de-veau-au-citron=enc-404 saltimbocca-de-poulet-a-la-sauge=poulet5 cannellonis-au-saumon-et-aux-epinards=gratin1 patatas-bravas-au-four-et-aioli=patates1 tortilla-espagnole-au-chorizo=omelette5 enchiladas-au-boeuf-hache=var-g10 enchiladas-aux-haricots-noirs-et-a-la-patate-douce=var-g5 guacamole-a-la-mangue-et-a-la-grenade=guaca2 empanadas-au-poulet-et-au-fromage=var-g7 empanadas-au-thon-et-a-la-tomate=var-r17 poulet-loc-lac=poulet2 poulet-korma-cremeux-aux-amandes=divers64 biryani-aux-crevettes=var-j3 biryani-a-lagneau=var-j4 samoussas-au-boeuf-hache=samosa1 samoussas-au-poulet-au-curry-et-au-fromage=samosa3 pastilla-aux-fruits-de-mer=pays-c26 mini-pastillas-au-poulet-et-aux-amandes=pays-a39 poisson-yassa=pays-d94 onigiris-grilles-sauce-soja-yaki-onigiri=var-k14 yakitoris-boeuf-et-fromage=var-k15 dorayaki-a-la-creme-de-marrons=pancake1 okonomiyaki-aux-crevettes=okono1 takoyaki-au-fromage-et-aux-crevettes=pays-a226 tempura-de-legumes=neuf-a48 gimbap-au-thon-mayo=var-k10 bibimbap-au-poulet=var-k7 bulgogi-de-porc-epice-jeyuk-bokkeum=pays-d75 tteokbokki-cremeux-facon-rose=tteok1 nems-au-poulet=nem2 nems-aux-legumes=var-h2 rouleaux-de-printemps-au-poulet-sauce-cacahuete=var-h5 banh-mi-au-poulet-grille=banh3 banh-mi-au-tofu-croustillant=var-l6 bo-bun-au-poulet-et-a-la-citronnelle=divers46 pho-au-poulet=pho1 accras-de-crevettes=beignet5 accras-de-legumes-a-la-carotte-et-au-giraumon=pays-a223 bokit-a-la-morue=ttk-157 canard-laque-express-au-miel-et-aux-cinq-epices=canard1 crevettes-kung-pao=crevettes2 porc-a-laigre-doux-et-a-lananas=porc1 riz-cantonais-aux-crevettes=riz3 bao-au-poulet-croustillant=bao3 chou-fleur-croustillant-facon-general-tao=ailes3 chawarma-de-boeuf-sauce-tahini=wrap2 wrap-falafel-houmous-et-crudites=tik-a3 chorba-frik-au-poulet=pays-d39 rougail-de-poulet-fume-a-la-reunionnaise=curry7
petits-farcis-nicois=farcis4 canneles-sales-au-chorizo-et-au-fromage=neuf-c94 cabillaud-pane-croustillant-au-citron=pane4 croquettes-de-poisson-et-pommes-de-terre=beignet5 croissants-fourres-au-nutella=divers9 milkshake-au-nutella=tik-m6 sables-nantais-dores-a-loeuf=sable1 tagliatelles-aux-noix-de-saint-jacques-et-a-la-creme=pates3 pates-carbonara-au-poulet=carbo1 taco-bowl-au-boeuf-et-au-riz=salade5 citronnade-cremeuse-facon-dubai-a-la-menthe=citronnade3 chocolat-chaud-facon-dubai-a-la-pistache=ttk-108 galettes-de-pommes-de-terre-au-jambon-et-au-fromage=galette6 riz-madras-au-curry-et-aux-raisins=riz4 petits-pots-de-creme-a-la-vanille=panna4
lasagnes-vegetariennes-aux-legumes-du-soleil=enc-200 blanquette-de-poisson-aux-petits-legumes=poisson5 baeckeoffe-aux-trois-viandes=mijote1 axoa-de-veau-au-piment-despelette=mijote5 gardiane-camarguaise-de-boeuf-au-vin-rouge=mijote3 tielle-setoise-au-poulpe-et-a-la-tomate=quiche7 moules-au-roquefort=moules3 charlotte-poire-et-chocolat=neuf-a7 tuiles-croustillantes-aux-amandes=cookie1 sacristains-torsades-feuilletees-aux-amandes=neuf-e1 cookies-banane-et-flocons-davoine-3-ingredients=neuf-e7 tiramisu-au-nutella=tira5 tarte-amandine-aux-framboises=enc-210 pain-perdu-sale-au-jambon-et-au-fromage=gratin2 pizza-au-chou-fleur-sans-farine=enc-422 pizza-au-thon-oignons-rouges-et-olives=enc-455 pizza-chevre-miel-et-noix=pizza7 pizza-raclette-et-pommes-de-terre=enc-426 pizza-burger-au-boeuf-et-cornichons=enc-423 moutabal-caviar-daubergine-au-yaourt=houmous3 bouchons-reunionnais-vapeur-au-porc=neuf-c14 chow-mein-au-poulet-nouilles-croustillantes=nouilles4 egg-drop-soup-soupe-chinoise-aux-oeufs-files=pays-c18 curry-japonais-au-poulet-et-aux-legumes=enc-236 sisig-porc-croustillant-philippin=pays-a178 huevos-rancheros=enc-240 carnitas-porc-confit-croustillant-a-lorange=enc-283 tacos-al-pastor-au-porc-et-a-lananas=enc-243 anticuchos-brochettes-de-boeuf-peruviennes=pays-g20 papa-a-la-huancaina-pommes-de-terre-sauce-au-fromage=pays-a185 biscuits-and-gravy-petits-pains-et-sauce-a-la-saucisse=pays-a189 cornbread-pain-de-mais-moelleux=enc-261 salade-cobb-au-poulet-oeuf-et-bacon=enc-263 patty-melt-burger-grille-au-pain-de-mie=enc-259 hash-browns-facon-fast-food=galette4 sundae-vanille-caramel-et-cacahuetes=enc-275 texas-sheet-cake-gateau-plat-tout-chocolat=neuf-b3 bakewell-tart-tarte-amandes-et-confiture-de-cerises=citron2 cullen-skink-soupe-ecossaise-au-haddock=pays-a140 bifana-sandwich-portugais-au-porc-marine=pulled1 salmorejo-soupe-froide-de-cordoue=enc-303 pates-alla-gricia-guanciale-et-pecorino=carbo2 pates-al-limone-creme-de-citron-et-parmesan=enc-287 piccata-de-poulet-au-citron-et-aux-capres=enc-404 suppli-romains-croquettes-de-riz-au-coeur-filant=galette7 panzanella-salade-toscane-au-pain=grecque6 risotto-aux-fruits-de-mer=enc-290 zeppole-petits-beignets-italiens-au-sucre=neuf-c59 knodel-boules-de-pain-autrichiennes=boul3 boulettes-pojarski-au-poulet=enc-321 tartare-de-thon-a-lavocat-et-au-sesame=ceviche4 soupe-de-carottes-au-lait-de-coco-et-gingembre=soupeo3 bowl-poulet-teriyaki-avocat-et-edamame=enc-308 poulet-gaston-gerard-au-comte=enc-460 poulet-vallee-dauge-aux-pommes-et-au-cidre=cocotte5 popcorn-chicken-petites-bouchees-de-poulet-frit=tik-e5 frites-de-polenta-au-parmesan-et-au-romarin=frites4 frites-de-halloumi-au-miel-et-au-sesame=enc-315 frites-davocat-croustillantes-au-four=tik-f4 chips-de-chou-kale-au-four=enc-318 saumon-a-lairfryer-miel-et-paprika=saumon4 fish-cakes-au-saumon-et-pommes-de-terre=galette3 poulpe-grille-pommes-de-terre-et-paprika=enc-319 burger-au-halloumi-grille-et-au-miel=enc-316 burger-raclette-et-pommes-de-terre=burger10 lapin-aux-pruneaux-et-au-vin-rouge=cocotte2 pavlova-roulee-aux-framboises=neuf-a13 cheesecake-au-nutella-sans-cuisson=enc-327 brioche-tressee-au-sucre-perle=enc-331 bostock-brioche-aux-amandes-gratinee=enc-458 escargots-feuilletes-a-la-pistache=enc-336 tresse-feuilletee-au-nutella=enc-368 brioche-a-partager-au-nutella=enc-333 gaufres-proteinees-a-lavoine-et-au-skyr=enc-389 gaufres-de-pommes-de-terre-au-fromage=gaufre1 gaufres-de-patate-douce=gaufre2 granite-au-cafe-et-chantilly=neuf-a99 latte-glace-a-la-pistache=divers26 golden-latte-au-curcuma-et-au-miel=matcha1 horchata-mexicaine-au-riz-et-a-la-cannelle=ttk-152 gateau-de-savoie=pays-g12 gateau-chocolat-et-betterave=choco5 tarte-poire-et-chocolat=neuf-c45 tarte-facon-snickers=neuf-c46 tarte-a-la-creme-brulee=neuf-d30 tarte-au-fromage-blanc=cheese3 tarte-au-saumon-et-aux-epinards=quiche10 tatin-de-tomates-cerises=enc-357 tatin-dendives-au-chevre-et-au-miel=quiche6 tatin-doignons-rouges-au-balsamique=enc-356 cake-au-citron-et-graines-de-pavot=cake3 cake-a-la-pistache-et-aux-framboises=enc-446 cake-marbre-au-matcha=enc-447 truffes-coco-et-chocolat-blanc=pays-b28 bananes-glacees-au-chocolat=neuf-a65 bananes-flambees-au-rhum=enc-411 verrines-de-betterave-et-chevre-frais=bett1 verrines-de-concombre-a-la-menthe-et-a-la-feta=pays-g8 feuilletes-au-chevre-et-au-miel=profit4 feuilletes-jambon-et-fromage=neuf-a147 pinwheels-roules-de-tortilla-au-saumon-fume=tik-a1 brochettes-de-melon-jambon-cru-et-mozzarella=enc-361 figues-roties-au-chevre-et-au-miel=ttk-4 galettes-de-lentilles-corail-aux-epices=pays-a223 gratin-de-poisson-a-la-creme=gratin5 gratin-de-gnocchis-a-la-tomate-et-a-la-mozzarella=gnocchi2 carottes-glacees-au-miel-et-au-beurre=legumes5 fenouil-braise-a-lorange=nov-chou1 linguine-aux-fruits-de-mer=enc-364 conchiglioni-farcis-ricotta-et-epinards=enc-367 gnocchis-au-saumon-et-a-la-creme-citronnee=enc-365 shortbread-sables-ecossais-au-beurre=sable1 spatzle-au-fromage-et-oignons-dores=pays-a186 loukoums-a-la-rose=enc-377 zlabia-spirales-frites-au-miel=pays-c30 mhadjeb-crepes-algeriennes-farcies=quesadilla3 zurek-soupe-polonaise-au-seigle-et-a-la-saucisse=haricot1 placki-galettes-de-pommes-de-terre-polonaises=beignet1 barbacoa-de-boeuf-effiloche=enc-285 ramyeon-coreen-au-fromage-et-a-loeuf=enc-400 saucisses-de-savoie-au-vin-blanc-diots=sauc3 matoutou-crabes-epices-au-riz-des-antilles=enc-432 esquites-mais-cremeux-mexicain-en-pot=enc-428 funnel-cake-beignets-serpentins-de-fete-foraine=churros3 tahdig-riz-persan-a-la-croute-doree=enc-454
mousse-au-chocolat-a-leau-un-seul-ingredient=mousse2 crevettes-dynamite-sauce-cremeuse-pimentee=neuf-c35 croissant-burrata-pesto-et-tomates=crop2 petits-sandwichs-soudes-beurre-de-cacahuete-et-confiture=croque3
ramen-birria-au-boeuf-effiloche=ramen2 soupe-taco-au-boeuf-et-aux-haricots=chili1 soupe-de-brocoli-au-cheddar-dans-un-pain-creuse=soupel4 poulet-au-boursin-tout-au-four=poulet2 saumon-au-miel-et-a-lail=saumon4 poulet-bang-bang-sauce-cremeuse-sucree-piquante=broch1 frites-de-poulet-a-lail-et-au-parmesan=divers51 roules-de-poulet-beurre-a-lail-et-fromage=ttk-29 tacos-au-poulet-buffalo=quesadilla1 bouchees-de-steak-au-beurre-a-lail=ttk-168 petites-pates-au-boeuf-creme-et-tomate-en-une-casserole=tik-h7 gnocchis-croustillants-au-beurre-a-lail-et-parmesan=gnocchi4 lasagnes-de-tortillas-facon-tacos=gratin11 pizza-fritta-napolitaine=pizza4 haricots-blancs-croustillants-feta-et-tomates=neuf-d26 pois-chiches-cremeux-a-la-tomate-epicee=curry9 sandwich-aux-oeufs-plie-a-la-poele=croque1 naans-gratines-au-fromage-et-au-beurre-a-lail=fine4 pates-a-la-sauce-cremeuse-au-cottage-cheese=tik-h6 nouilles-aux-oeufs-chili-crisp-et-sesame=nouilles4 boat-dip-sauce-tomate-pimentee-et-cheddar=nov-dip1 cornichons-croustillants-au-fromage=chip1 torsades-feuilletees-au-parmesan=neuf-e1 feuilletes-au-chorizo-et-au-fromage-frais=neuf-a143 pommes-paillasson=galette4 ail-marine-epice-croquant=ttk-25 carpaccio-de-carottes-sesame-et-orange=legumes5 pancake-pizza-a-partager=pizza6 mini-bagels-au-yaourt-grec-sans-levee=ttk-13 frog-bread-petits-pains-grenouilles=brioche3 pain-feuillete-facon-croissant=ttk-114 banana-bread-au-cafe-latte=banane2 brioches-a-la-cannelle-facon-brownie=divers3 cookie-pie-tarte-cookie-au-coeur-coulant=cookie3 cookie-dough-proteine-au-cottage-cheese=cookie4 pancakes-au-cottage-cheese=pancake6 dubai-chewy-cookie-boule-de-guimauve-a-la-pistache=neuf-a64 chips-tuiles-au-chocolat=neuf-c78 gyozas-au-chocolat=pays-a169 bombes-de-chocolat-chaud-aux-guimauves=ttk-108 cafe-viennois-a-la-coreenne-einspanner=ttk-152 bouchees-glacees-aux-fruits-et-au-yaourt=neuf-a65 fondant-baulois-au-caramel-beurre-sale=neuf-c45 pate-de-coings=abricot4 pommes-de-pin-au-chocolat-et-aux-cereales=truffe4 tarte-a-leau-facon-annees-30=pays-a144 chantilly-au-beurre-de-speculoos=neuf-c56 courgettes-fondantes-longuement-cuites-sauce-pour-pates=tik-k4 sandwich-chopped-cheese-new-yorkais=ttk-157 bol-de-riz-au-thon-mayo-a-la-coreenne=bibim2 walking-tacos-tacos-dans-un-sachet-de-chips=nachos1 blooming-onion-fleur-doignon-croustillante=neuf-a114 baguette-farcie-au-poulet-et-au-fromage=ttk-154 tarte-soleil-au-pesto-et-au-fromage=pays-c26 harcha-galettes-marocaines-a-la-semoule=galette3 bissara-soupe-de-feves-marocaine=soupev1 amlou-creme-damandes-grillees-au-miel=ttk-74 mangues-givrees-a-la-creme=ttk-37 steak-l-celeri-rave=neuf-e2 steak-l-celeri-rave-noix=patates2 poele-mangue=ananas1 foie-de-veau-en-persillade=ttk-143 rognons-a-la-moutarde=mijote6 roules-de-dinde-au-fromage-frais=neuf-a144 matelote-danguille-au-vin-rouge=mijote3 bigorneaux-au-court-bouillon=ttk-80 sables-a-la-mimolette=neuf-e7 celeri-branche-braise=nov-chou1 salade-de-radis-noir-a-la-creme=concombre3 tartines-completes-ricotta-et-miel=ttk-75 galettes-de-riz-beurre-de-cacahuete-et-banane=perdu1 clementines-roties-au-miel=ttk-54 pamplemousses-grilles-au-miel=ttk-52 kumquats-confits=ttk-58 salade-de-litchis-a-la-rose-et-aux-framboises=ttk-131 compote-de-nefles=abricot1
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
calamars-tomate-calamars=divers21 calamars-tomate-seiche=divers21 risotto-p-crevettes=divers19 coques-a-la-creme-et-au-cidre=divers18 macarons-au-chocolat=macaron1 tarte-aux-noix-et-au-caramel=pecan2 vin-chaud-aux-epices=vin1 chai-latte=chaud1 milkshake-mangue=jaune4 smoothie-oranges=jaune2 smoothie-ananas=jaune5 smoothie-papaye=jaune2
lassi-a-la-mangue=jaune3 smoothie-pasteque=smoothie1 smoothie-a-la-goyave=smoothie8 smoothie-au-corossol=smoothie3 pina-colada-sans-alcool=jaune5 milkshake-bananes=jaune4 milk-shake-au-chocolat-en-poudre-et-a-la-banane=divers28 the-glace-maison-a-la-peche=divers30 infusion-chaude-au-miel-citron-et-gingembre=menthe1 punch-aux-fruits-sans-alcool=vin1 bol-de-pitaya=acai3
bircher-muesli-a-la-pomme=porridge4 skyr-aux-fruits-et-aux-graines=acai2 porridge-pomme=porridge3 porridge-myrtilles=acai2 riz-au-lait-a-la-vanille=rizlait1 riz-au-lait-vegetal-a-lamande=rizlait1 semoule-au-lait-et-raisins=rizlait2 riz-blanc-nature=rizblanc1 quinoa-nature=rizblanc1 poire-belle-helene=poire4 compote-poires=poire4 roti-poires=poire4 poele-poires=poire4 tatin-poires=tartelette2
perdu-fraises=perdu4 roti-pomme=four1 poele-pomme=four4 strudel-aux-pommes=pomme4 clafoutis-pomme=pomme6 clafoutis-cerises=prune1 clafoutis-aux-griottes=myrtille1 compote-abricots=abricot1 compote-peches=abricot1 compote-reines-claudes=abricot1 gelee-de-groseilles=confit1 gelee-de-coings=confit4 sauce-aux-airelles=confit1 roti-abricots=abricot4 poele-abricots=abricot4 poele-nectarines=abricot4
roti-nectarines=abricot4 roti-peches=abricot4 poele-peches=abricot4 peches-melba=glace3 chaussons-poires=divers9 moelleux-abricots=abricot3 moelleux-prunes=prune1 crumble-abricots=abricot3 poele-ananas=ananas1 roti-ananas=ananas1 yaourt-ananas=cake2 yaourt-prunes=cake4 yaourt-pomme=cake4 yaourt-poires=cake4 yaourt-peches=cake2 yaourt-rhubarbe=cake5 quatre-quarts=cake1 gateau-basque=cake1
gateau-moelleux-sans-gluten-au-chocolat=choco5 pain-depices=banane1 pain-depices-moelleux-a-la-melasse=banane1 glace-mangue=sorbet3 glace-ananas=sorbet3 glace-peches=sorbet3 glace-pasteque=sorbet5 glace-melon=sorbet1 glace-bananes=glace5 banana-split=glace3 affogato=glace5 granite-a-la-fraise=sorbet5 mousse-de-cassis=panna5 mousse-aux-fruits-de-la-passion=divers40 mousse-citron-citrons=divers40
cheesecake-mangue=cheese3 verrines-de-petits-suisses-aux-fraises=panna6 banoffee-en-verrines=mousse3 creme-anglaise=panna4 flan-au-lait-concentre=panna1 flan-coco-antillais=panna1 oeufs-au-lait=brulee1 crepes-suzette=crepe4 crepes-salees-jambon-et-fromage=crepe2 paris-brest=profit1 opera=choco4 tarte-tropezienne=gateau2 croissants-perdus-aux-amandes=divers9
croissants-au-jambon-et-au-fromage=viennois1 brigadeiros=truffe4 boules-denergie-figues-et-noix=truffe2 energy-balls-banane-sechee-et-noix-du-bresil=truffe2 physalis-au-chocolat=truffe1 cookies-aux-noix-de-macadamia-et-chocolat-blanc=cookie2 cookies-au-beurre-de-cacahuete=cookie1 cookies-avoine-et-cranberries=cookie3 financiers-aux-amandes=madel4 gateau-de-petits-beurre-au-cafe=tira3
tarte-a-la-confiture=pomme5 tarte-figues=prune1 tarte-raisin=tarte8 tarte-rhubarbe=fraise1 tarte-aux-groseilles-meringuee=meringuee1 galette-des-rois=pomme5 chantilly-maison=pavlova3 pain-au-lait=brioche3 pudding-au-pain=perdu3 tartare-de-saumon-a-laneth=ceviche4 carpaccio-de-boeuf-au-parmesan=tartare2 ceviche-cuit-minute-aux-crevettes=ceviche3 mimosa-oeuf=oeufd1 oeufs-durs-mayonnaise=oeufd2
asperges-vinaigrette-et-oeuf-mimosa=asperge2 asperges-sauce-hollandaise=asperge2 salade-pomme-de-terre=piemont1 salade-piemontaise=piemont1 macedoine-de-legumes-mayonnaise=piemont1 salade-de-surimi-a-la-mayonnaise=piemont1 salade-de-radis-concombre-et-feta=concombre1 salade-r-carotte=rapee1 salade-r-carotte-noix=rapee1 carottes-rapees-a-lorange-et-au-cumin=rapee1 celeri-remoulade=slaw2
chou-rave-remoulade-a-la-pomme=slaw2 salade-pamplemousse-avocat-et-crevettes=avocrev1 salade-de-coeurs-de-palmier-avocat-et-crevettes=avocrev1 saladea-avocats=salade5 taboule-a-la-menthe=taboule2 salade-lyonnaise=salade9 salade-nicoise=salade9 salade-de-chevre-chaud=grecque3 salade-pomme-de-terre-jambon=piemont1 salade-riz-thon-en-boite=grain2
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
bricks-au-thon-oeuf-et-fromage=nem5 bricks-au-poulet-et-fromage-fondant=nem3 poulet-general-tao=bibim3 poulet-au-caramel-a-la-vietnamienne=curry7 boeuf-mongol-a-la-sauce-soja-caramelisee=porc1 bol-renverse-au-poulet-chao-fan-mauricien=bibim2 yakisoba-au-poulet=nouilles4 oyakodon-bol-de-riz-poulet-et-oeuf=katsu2 gyudon-bol-de-riz-au-boeuf=broc2 katsu-sando-au-poulet=sando1 egg-sando-sandwich-japonais-aux-oeufs=shok2 tamagoyaki-omelette-roulee-japonaise=omelette5 loco-moco-bol-hawaien-au-steak-et-a-loeuf=bibim2 dan-dan-noodles-au-porc-epice=pates1 tofu-croustillant-au-piment-et-a-lail=tof2 dumplings-en-galette-de-riz-croustillante=gyoza1 lasagnes-de-dumplings-au-porc=lasagnes4 baba-ganoush-creme-daubergine-fumee=baba3 msemen-crepes-feuilletees-marocaines=naan1 baghrir-crepes-mille-trous=crepe1 batbout-petits-pains-marocains-a-la-poele=naan2 sfenj-beignets-marocains=don3 makrout-aux-dattes-et-au-miel=mar1 garantita-flan-algerien-aux-pois-chiches=gratin5 chorba-a-lagneau-et-au-vermicelle=haricot3 bourek-au-boeuf-et-au-fromage=nem3 menemen-oeufs-brouilles-turcs-a-la-tomate=chak3 iskender-au-boeuf-sauce-tomate-et-yaourt=pide3 kumpir-pomme-de-terre-garnie-a-la-turque=kum1 panzerotti-frits-a-la-tomate-et-mozzarella=calz3 one-pot-pasta-tomate-basilic-et-parmesan=pates7 coquillettes-cremeuses-au-poulet-et-tomates-sechees-facon-orzo=pates6 pates-cremeuses-au-homard=pmer1 pates-cremeuses-au-poulet-cajun=tik-k6 rigatoni-gratines-debout-facon-gateau-honeycomb-pasta=gratin9 pates-cremeuses-a-la-ricotta-et-au-citron=pmer4 fish-tacos-au-cabillaud-croustillant=fta3 pulled-beef-boeuf-effiloche-au-four=mijote6 boulettes-de-poulet-au-parmesan-sauce-tomate=boul4 bokit-au-poulet-sandwich-frit-antillais=poulet-b4 poisson-grille-facon-attieke-a-la-semoule=poisson1 kefta-mkaouara-boulettes-a-la-tomate-et-aux-oeufs=mar2 chou-fleur-croustillant-facon-buffalo=ailes3 salade-croquante-de-boulgour-concombre-et-feta-facon-jennifer-aniston=taboule2 salade-de-concombre-et-raviolis-croustillants-wonton-salad=gyoza1 egg-bites-au-cottage-cheese-et-bacon=muffinsale burrito-bowl-au-poulet-et-haricots-noirs=poke1 poulet-tandoori-au-four=ailes1 cornes-de-gazelle-aux-amandes=mar1 galette-saucisse-bretonne=sauc1 bowl-cake-avoine-et-banane-au-micro-ondes=banane1 muffins-sales-jambon-fromage-et-courgette=muffinsale omelette-soufflee-ultra-mousseuse=omelette6 pizza-rolls-roules-a-la-pizza=divers56 pain-herisson-au-fromage-et-a-lail-pull-apart-bread=tik-i4 pao-de-queijo-petits-pains-au-fromage-bresiliens=aran1 monkey-bread-a-la-cannelle=divers7 croissant-roule-garni-creme-pistache-new-york-roll=crop2 croissant-aplati-caramelise-flat-croissant=divers9 tres-leches-gateau-aux-trois-laits=cheese4 knafeh-dessert-croustillant-au-fromage-et-a-la-pistache=baklava1 mochis-glaces-a-la-mangue=mochi2 dorayaki-a-la-pate-a-tartiner=pancake2 taiyaki-gaufres-poisson-fourrees=gaufre3 bento-cake-vanille-et-fraise=divers37 skillet-cookie-geant-a-partager=cookie2 blondies-au-chocolat-blanc-et-aux-noix-de-pecan=blon1 pate-a-cookies-a-manger-crue-sans-oeuf=truffe2 dattes-facon-snickers=truffe1 smores-dip-au-chocolat-et-guimauves=chaud1 barres-coco-chocolat-facon-bounty=truffe4 barres-proteinees-avoine-et-beurre-de-cacahuete=blon2 gateau-magique-a-la-vanille-trois-couches=blon4 bonbons-gelifies-maison-aux-fraises=gum2 chips-de-legumes-au-four=chip1 creplettes-a-la-raclette=galette3 soupe-toscane-aux-haricots-blancs=haricot4 toast-a-la-ricotta-au-miel-et-aux-noix=ric4 crevettes-farcies-au-crabe-et-au-fromage=crevettes5 poulet-farci-au-pesto-tomate-et-mozzarella=poulet2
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
thiakry-degue-couscous-de-mil-au-yaourt=tik-h9 pastels-senegalais-au-thon=pays-a134 dambou-du-niger-riz-aux-feuilles-vertes=riz5 waakye-riz-et-haricots-du-ghana=dahl2 moi-moi-flan-sale-de-haricots=souffle1 akara-beignets-de-haricots=galette1
kedjenou-de-poulet-ivoirien=curry7 riz-gras-au-poulet-du-burkina=pays-a122 rice-bread-gateau-de-riz-a-la-banane-du-liberia=pays-b5 cachupa-ragout-de-mais-du-cap-vert=pays-b13 daraba-ragout-tchadien-de-gombos-a-la-cacahuete=mijote5
beignets-de-farine-de-mais-facon-mikate=pays-a38 amiwo-pate-de-mais-rouge-et-poulet-du-benin=curry6 poulet-dg-aux-plantains=cocotte5 boulettes-centrafricaines-aux-gombos-et-a-la-cacahuete=boul4 calulu-de-poisson-dangola-et-de-sao-tome=pays-b10
cocada-amarela-creme-de-coco-angolaise=brulee1 zigni-ragout-de-boeuf-erythreen=mijote4 misir-wat-lentilles-corail-au-berbere=pays-a28 shiro-creme-de-pois-chiches-ethiopienne=courge2 himbasha-pain-doux-a-la-cardamome=pays-a204
skoudehkaris-riz-a-lagneau-de-djibouti=pays-a19 bariis-iskukaris-riz-epice-somalien=pays-a18 halwa-somalien-xalwo-a-la-cardamome=pays-a43 ugali-et-sukuma-wiki-au-boeuf=pays-a30 nyama-choma-viande-grillee-du-kenya-et-kachumbari=steak5 mandazi-beignets-triangulaires-a-la-coco=samosa1
pilau-swahili-au-boeuf=pays-a11 githeri-mais-et-haricots-du-kenya=chili3 rolex-ougandais-omelette-roulee-dans-un-chapati=omelette3 matoke-bananes-vertes-mijotees-au-boeuf=mijote1 ibiharage-haricots-mijotes-du-burundi=chili4
chambo-grille-du-malawi-et-puree-de-mais=poisson4 mbatata-biscuits-moelleux-a-la-patate-douce=cookie3 sadza-ne-nyama-boeuf-mijote-du-zimbabwe=pays-a200 ifisashi-feuilles-vertes-a-la-cacahuete-de-zambie=divers82
vitumbuwa-petits-beignets-de-zambie=pays-a37 seswaa-boeuf-effiloche-du-botswana=pays-a110 magwinya-vetkoek-petits-pains-frits=pays-a38 kapana-boeuf-grille-de-namibie-et-sa-salsa=faj7 matapa-feuilles-vertes-coco-et-crevettes-du-mozambique=pays-a30 bolo-polana-gateau-de-pommes-de-terre-et-noix-de-cajou=cake1
papa-et-moroho-polenta-blanche-et-feuilles-vertes-du-lesotho=pays-b22 chakalaka-haricots-et-legumes-epices=chili3 melktert-tarte-au-lait-sud-africaine=citron2 malva-pudding-gateau-moelleux-a-labricot-nappe-de-creme=pays-a191 
salade-de-tomates-a-la-cacahuete-du-soudan=caprese1 macarons-soudanais-a-la-cacahuete=truffe2 ful-medames-feves-au-cumin-et-au-citron=pays-b15 om-ali-pudding-egyptien-au-lait-et-aux-noix=pays-c7 asida-au-miel-et-au-beurre=puree2 rechta-algerienne-au-poulet-et-aux-navets=nouilles5
kalb-el-louz-coeur-damande-au-sirop=pays-c29 lablabi-tunisien-aux-pois-chiches=pays-a42 kafteji-tunisien=chak4 rfissa-au-poulet-et-aux-lentilles=couscous1 zaalouk-daubergines=auber2
chebakia-au-miel-et-au-sesame=pays-c30 gateaux-piment-mauriciens=beignet5 dholl-puri-mauricien=pays-b19 gateau-patate-reunionnais=banane2 romazava-bouillon-malgache-de-boeuf-et-de-bredes=soupel3
ravitoto-porc-aux-feuilles-de-manioc-et-au-coco=curry5 mofo-gasy-petits-pains-de-riz-malgaches=pays-a214 langouste-a-la-vanille-des-comores=divers24 cari-coco-de-poulpe-des-seychelles=poulpe2 ladob-de-bananes-au-lait-de-coco=rizlait2
gata-gateau-armenien-au-beurre-et-aux-noix=pays-c26
manty-gros-raviolis-vapeur-a-la-viande=pays-a6 samsa-chaussons-ouzbeks-a-la-viande-et-a-loignon=pays-a39 lagman-soupe-de-nouilles-au-boeuf-dasie-centrale=pays-a15 baursak-petits-pains-frits-dasie-centrale=pays-a33 beshbarmak-pates-larges-et-viande-au-bouillon=pays-a59 chak-chak-pate-frite-au-miel=pays-c28
qurutob-pain-feuillete-yaourt-et-crudites-du-tadjikistan=grecque1 ichlekli-tourte-turkmene-a-la-viande=pays-a132 buuz-raviolis-vapeur-mongols=pays-a7 khuushuur-chaussons-frits-mongols-a-la-viande=pays-a129 tsuivan-nouilles-sautees-au-boeuf-de-mongolie=nouilles6 boortsog-biscuits-frits-mongols=pays-c25
kabuli-pulao-riz-afghan-aux-carottes-et-raisins=pays-a18 bolani-galettes-afghanes-a-la-pomme-de-terre=quesadilla2 firni-creme-au-lait-cardamome-et-rose=panna4 kuku-sabzi-omelette-iranienne-aux-herbes=quiche10
sholeh-zard-riz-au-lait-iranien-au-safran=rizlait1 masgouf-carpe-grillee-a-lirakienne=poisson1 kleicha-roules-irakiens-aux-dattes=divers7 mansaf-jordanien-agneau-au-yaourt=pays-a59 musakhan-poulet-aux-oignons-et-au-sumac-sur-pain=pays-a168 maqluba-riz-renverse-aux-aubergines-et-au-poulet=pays-a29
muhammara-creme-de-poivrons-et-de-noix=houmous3 maamoul-aux-dattes=sable4 shuwa-agneau-omanais-confit-aux-epices=roti2 saltah-ragout-yemenite-brulant=mar2 bint-al-sahn-gateau-feuillete-yemenite-au-miel=baklava1 pain-nid-dabeille-yemenite-khaliat-al-nahl=pays-a72
mutabbaq-a-la-viande-crepe-farcie-frite=pays-b21 kottu-roti-galettes-hachees-sautees-aux-legumes-et-a-loeuf=nouilles7 kiribath-gateau-de-riz-au-lait-de-coco=rizblanc1 watalappan-flan-coco-a-la-cardamome=panna1 mas-huni-thon-a-la-coco-des-maldives=pays-c13
mas-riha-curry-de-thon-des-maldives=pays-b9 huni-folhi-crepes-roulees-a-la-coco-des-maldives=crepe2 ema-datshi-piments-au-fromage-du-bhoutan=curry3 kewa-datshi-pommes-de-terre-au-fromage-du-bhoutan=gratin3 khabzey-biscuits-frits-croustillants-du-bhoutan=pays-c30 thukpa-soupe-de-nouilles-tibetaine=pho5
kheer-riz-au-lait-indien-a-la-cardamome=rizlait1 nihari-boeuf-pakistanais-fondant-aux-epices=pays-a239 poisson-a-la-moutarde-du-bengale-shorshe-maach=pays-b9 char-siu-porc-laque-cantonais=pays-a78
siu-mai-bouchees-vapeur-au-porc-et-aux-crevettes=pays-a79 soupe-aigre-piquante-de-pekin=pays-c18 tangyuan-boules-de-riz-gluant-au-sesame-noir=mochi2 lu-rou-fan-riz-au-porc-braise-taiwanais=pays-a120 gateaux-a-lananas-de-taiwan=sable1
hotteok-pancakes-coreens-fourres-au-sucre-brun=pancake2 pajeon-galette-coreenne-aux-oignons-nouveaux-et-aux-crevettes=okono1 mohinga-soupe-birmane-de-poisson-et-nouilles=lak3 sanwin-makin-gateau-birman-semoule-et-coco=pays-a43 amok-poisson-vapeur-au-curry-et-a-la-coco-du-cambodge=pays-b6 sankhya-lapov-flan-coco-dans-une-courge=panna1
gado-gado-salade-indonesienne-sauce-cacahuete=poke4 ondeh-ondeh-boules-de-riz-gluant-au-coeur-coulant=mochi2 kaya-toast-pain-grille-a-la-creme-de-coco=perdu4 batar-daan-ragout-de-mais-courge-et-haricots-mungo=soupel4 ikan-sabuko-maquereau-au-tamarin-du-timor=blanc2
bibingka-gateau-de-riz-a-la-coco=pays-b4 adobo-de-poulet-philippin=cocotte2 sinigang-soupe-aigre-philippine-au-porc=pays-a116 halo-halo-dessert-glace-philippin=glace3 palusami-feuilles-vertes-a-la-creme-de-coco=divers83
sapasui-vermicelles-sautes-au-poulet-de-samoa=wok4 panikeke-beignets-ronds-a-la-banane-de-samoa=pays-a37 koko-alaisa-riz-au-cacao-et-a-la-coco=porridge2 lu-pulu-boeuf-et-feuilles-a-la-coco-des-tonga=farci6 faikakai-boulettes-au-caramel-de-coco-des-tonga=pays-c25 mumu-de-papouasie-porc-patates-douces-et-coco=legumes6
saksak-perles-de-tapioca-a-la-banane-et-a-la-coco=rizlait2 laplap-gateau-de-manioc-au-poulet-et-a-la-coco-du-vanuatu=pays-a149 pudding-de-manioc-du-pacifique=pays-b4 curry-de-thon-a-la-coco-des-iles-tuvalu-et-salomon=divers62 fekei-gateau-vapeur-de-taro-a-la-creme-de-coco=pays-a149 gateau-sale-potiron-chou-et-corned-beef-des-kiribati=quiche6
poisson-en-croute-de-coco-de-nauru=pane4 chukuchuk-boules-de-riz-a-la-noix-de-coco=pays-b27 pudding-micronesien-coco-et-cannelle=panna2 tinola-soupe-de-poulet-au-gingembre-de-palau-et-des-philippines=pays-a208 poe-pudding-polynesien-banane-et-vanille=divers40
poisson-cru-marine-facon-kokoda-des-fidji=ceviche2 pani-popo-brioches-samoanes-a-la-creme-de-coco=brioche3 pouding-chomeur-au-sirop-derable=pays-a191 barres-nanaimo=tik-f7 tartelettes-au-beurre-et-a-lerable-butter-tarts=nata2
tarte-au-sucre=pays-a144 pozole-rouge-soupe-mexicaine-au-porc-et-au-mais=pays-a239 cochinita-pibil-porc-effiloche-a-lorange=tacos1 baleadas-tortillas-aux-haricots-oeufs-et-avocat=tik-d3 sancocho-grand-pot-de-poulet-mais-et-racines=pays-a119
mangu-puree-de-plantain-oeufs-et-fromage-grille=divers70 mofongo-puree-de-plantain-frit-et-crevettes-a-lail=crevettes1 tembleque-flan-coco-a-la-cannelle-de-porto-rico=panna4 soup-joumou-soupe-haitienne-de-potiron-au-boeuf=soupeo11 pain-patate-gateau-haitien-a-la-patate-douce=banane3 beef-patties-chaussons-jamaicains-au-boeuf=pays-a129
doubles-petits-pains-frits-aux-pois-chiches-de-trinidad=dahl4 pelau-riz-au-poulet-caramelise-de-trinidad=pays-a58 callaloo-soupe-verte-coco-et-crabe=soupev6 macaroni-pie-de-la-barbade=gratin1 cou-cou-et-poisson-en-sauce-de-la-barbade=filet1 riz-aux-pois-des-bahamas-au-bacon=riz4
guava-duff-roule-a-la-goyave-des-bahamas=babk2 johnny-cake-pain-moelleux-des-caraibes=cakesale3 bananes-vertes-et-morue-de-sainte-lucie=filet5 oil-down-ragout-coco-et-fruit-a-pain-de-la-grenade=curry3 fungee-et-ragout-de-legumes-au-boeuf-dantigua=pays-b22 ducana-papillotes-patate-douce-et-coco-dantigua=pays-a149
black-cake-gateau-de-noel-des-caraibes=coulant1 coxinhas-croquettes-bresiliennes-au-poulet=aran1 quindim-flan-brillant-a-la-coco-du-bresil=pays-b3 locro-ragout-argentin-de-mais-courge-et-viandes=chili1 milanesa-a-la-napolitaine-escalope-panee-gratinee=pane2
chivito-sandwich-geant-uruguayen-au-boeuf=tik-j6 postre-chaja-gateau-uruguayen-peches-et-meringue=gateau1 sopa-paraguaya-gateau-sale-au-mais-et-au-fromage=pays-b4 chipa-petits-pains-au-fromage-du-paraguay=profit2 vori-vori-soupe-de-poulet-aux-boulettes-de-mais=tortel4 pastel-de-choclo-hachis-au-mais-du-chili=parm1
completo-hot-dog-chilien-avocat-et-tomate=hotdog1 sopaipillas-galettes-frites-au-potiron-du-chili=beignet4 sopa-de-mani-soupe-bolivienne-a-la-cacahuete=soupeb3 aji-de-gallina-poulet-effiloche-en-sauce-cremeuse=pays-a181 suspiro-limeno-creme-de-lait-et-meringue-au-porto=panna4
llapingachos-galettes-de-pommes-de-terre-au-fromage=fine5 encebollado-soupe-de-thon-et-manioc-de-lequateur=soupep2 locro-de-papa-veloute-de-pommes-de-terre-au-fromage=puree1 bandeja-paisa-grand-plateau-colombien=pays-a178 tequenos-batonnets-de-fromage-frits-du-venezuela=tik-f4
cook-up-rice-riz-coco-du-guyana-au-poulet=riz3 bami-du-suriname-nouilles-sautees-au-poulet=nouilles7 bojo-gateau-coco-et-manioc-du-suriname=pays-a241 blaff-de-poisson-antillais=pays-a208
blanc-manger-coco=panna4 tourment-damour-tartelettes-coco-des-saintes=nata3 fricassee-de-chatrou-poulpe-antillais=poulpe2 dombres-aux-crevettes-petites-boulettes-en-sauce=aran3 sorullitos-batonnets-de-mais-au-fromage-de-porto-rico=tik-f4 conkies-papillotes-de-mais-potiron-et-coco=pays-a149
rellenitos-beignets-de-plantain-fourres-aux-haricots-et-chocolat=beignet4 semita-gateau-salvadorien-a-la-confiture-dananas=pays-a145 arroz-con-leche-costaricien=pays-c4 bananes-au-rhum-et-au-beurre-des-caraibes=plantain1 sugar-cake-rochers-a-la-coco-des-caraibes=pays-b28 bouneschlupp-soupe-luxembourgeoise-aux-haricots-verts=soupel1
judd-mat-gaardebounen-porc-fume-et-feves=haricot4 kasknopfle-spatzle-au-fromage-et-oignons-frits=mac2 barbagiuan-chaussons-frits-de-monaco-aux-blettes=samosa2 sauerbraten-boeuf-marine-a-lallemande=souris2 tafelspitz-boeuf-bouilli-viennois-au-raifort=pays-b25 toad-in-the-hole-saucisses-en-pate-soufflee=sauc3
eton-mess-fraises-meringue-et-chantilly=pavlova1 colcannon-puree-irlandaise-au-chou-et-au-bacon=puree4 boxty-galettes-irlandaises-de-pommes-de-terre=galette4 trinxat-galette-andorrane-de-chou-et-pommes-de-terre=pays-a223 lapin-a-la-maltaise-au-vin-rouge-et-a-lail=mijote4 imqaret-losanges-maltais-frits-aux-dattes=pays-c24
skyrkaka-gateau-islandais-au-skyr-et-aux-myrtilles=cheese6 farikal-agneau-au-chou-de-norvege=souris4 kladdkaka-gateau-suedois-coulant-au-chocolat=coulant2 tentation-de-jansson-gratin-suedois-aux-anchois=gratin5 lohikeitto-soupe-finlandaise-au-saumon=pays-a208
karjalanpiirakka-tartelettes-finlandaises-au-riz=muffinsale cepelinai-grosses-quenelles-lituaniennes-farcies=gnocchi4 trifle-letton-de-pain-de-seigle-airelles-et-creme=verrine4 pois-gris-aux-lardons-de-lettonie=chic2 kringel-couronne-tressee-a-la-cannelle-destonie=babk2 mulgipuder-puree-estonienne-a-lorge-et-aux-lardons=puree4
bigos-ragout-polonais-de-choucroute-et-viandes=chouc1 sernik-gateau-au-fromage-polonais=cheese2 svickova-boeuf-tcheque-sauce-creme-aux-legumes=boul3 kolace-brioches-tcheques-au-fromage-et-aux-prunes=divers3 bryndzove-halusky-petites-quenelles-slovaques-au-fromage=gnocchi5 langos-galette-frite-hongroise-creme-et-fromage=naan2
potica-brioche-roulee-aux-noix-de-slovenie=babk2 fritule-petits-beignets-croates-au-rhum-et-aux-raisins=pays-a37 ajvar-creme-de-poivrons-rouges-des-balkans=puree7 tavce-gravce-haricots-au-four-de-macedoine=pays-b15 kacamak-polenta-et-pommes-de-terre-au-fromage-du-montenegro=puree4 tave-kosi-agneau-au-yaourt-gratine-dalbanie=oignon1
flija-mille-crepes-au-four-du-kosovo-et-dalbanie=pays-a3 banitsa-feuillete-bulgare-au-fromage-et-au-yaourt=quiche7 salade-shopska-tomates-concombre-et-fromage-bulgare=grecque3 papanasi-beignets-roumains-au-fromage-creme-et-myrtilles=souffle2 poulet-a-la-kiev-coeur-coulant-au-beurre-dail=pane4 pastitsio-gratin-grec-de-macaronis-a-la-viande=gratin9
galaktoboureko-feuillete-grec-a-la-creme-de-semoule=pays-c24 bacalhau-a-bras-morue-aux-oeufs-et-pommes-allumettes=chak5 caldo-verde-soupe-portugaise-au-chou-et-au-chorizo=soupev3 francesinha-croque-portugais-en-sauce-a-la-biere=croque4 waterzooi-de-poulet-a-la-gantoise=soupel4 boulets-a-la-liegeoise-sauce-lapin=boul5
alplermagronen-macaronis-des-alpages-et-compote=mac2 emince-de-veau-a-la-zurichoise=curry2 stamppot-puree-hollandaise-au-kale-et-saucisse-fumee=sauc6 poffertjes-mini-pancakes-hollandais-au-beurre=pays-a214 vitello-tonnato-veau-froid-sauce-au-thon=pays-a76 caponata-sicilienne-daubergines=mijote5
fettuccine-alla-papalina-jambon-petits-pois-et-oeuf=carbo1 panforte-gateau-dense-aux-fruits-secs-et-au-miel=blon2 bustrengo-gateau-de-saint-marin-aux-pommes-et-figues=pomme6 tufahije-pommes-pochees-aux-noix-de-bosnie=four1 trilece-gateau-aux-trois-laits-et-caramel-des-balkans=cheese5 zagorski-strukli-pate-au-fromage-gratinee-de-croatie=gratin12
tinginys-gateau-lituanien-aux-biscuits-et-au-cacao=blon2 poisson-grille-citron-vert-et-riz-coco-de-micronesie-et-des-marshall=poisson3
doro-wat-ragout-de-poulet-ethiopien=pays-d14
goat-water-ragout-epice-de-montserrat-et-de-saint-kitts=mijote3
pepian-poulet-en-sauce-aux-graines-du-guatemala=mijote1
fruit-a-pain-roti-et-poisson-frit-de-saint-vincent=pays-d94
koba-gateau-malgache-banane-cacahuete-et-riz=pays-d22
dovi-ragout-de-poulet-a-la-cacahuete-du-zimbabwe=pays-d41
caldo-de-mancarra-poulet-a-la-cacahuete-de-guinee-bissau=pays-d37
combo-boeuf-aux-epinards-et-a-la-cacahuete-du-soudan-du-sud=pays-d80
ghormeh-sabzi-ragout-iranien-aux-herbes=pays-d79
isombe-feuilles-de-manioc-a-la-cacahuete-du-rwanda=pays-d77
akwadu-bananes-au-four-a-la-noix-de-coco=pays-d68
pom-gratin-de-poulet-du-suriname=pays-d71
kjotsupa-soupe-islandaise-a-lagneau=pays-a119
ajiaco-soupe-de-poulet-et-pommes-de-terre-de-bogota=pays-a31
pique-macho-boeuf-saucisses-et-frites-de-bolivie=pays-d74
poulet-aux-trois-tasses-de-taiwan-san-bei-ji=pays-d75
pepperpot-du-guyana-boeuf-a-la-cannelle-et-au-piment=mijote6
chicken-karahi-poulet-a-la-tomate-et-au-gingembre=pays-e5
fesenjan-poulet-a-la-noix-et-a-la-grenade=pays-e6
cari-poulet-reunionnais=pays-e1
poulet-moambe-a-la-sauce-graine=curry6
bunny-chow-curry-servi-dans-un-pain=pays-e13
poulet-fafa-poulet-aux-feuilles-et-a-la-coco-de-tahiti=pays-e7
caril-curry-doux-de-poulet-et-coco-du-timor=pays-e9
chakhchoukha-de-biskra=couscous4
succotash-de-guinee-equatoriale=pays-e18
chicken-souse-bouillon-de-poulet-citronne-des-bahamas=pays-g1
ohn-no-khao-swe-nouilles-birmanes-au-poulet-et-a-la-coco=pays-g8
badrijani-roules-daubergine-aux-noix-de-georgie=pays-h3
crevettes-piri-piri-a-la-biere-du-mozambique=pays-h9
suqaar-boeuf-saute-aux-poivrons-de-somalie=mijote5
saagu-bondibai-perles-de-tapioca-a-la-coco-et-cardamome=pays-d36
poisson-grille-creole-des-seychelles=pays-d17
shorba-soupe-dagneau-a-la-cacahuete-du-soudan=pays-d39
curry-de-fruit-a-pain-de-nauru=pays-d44
poulet-satay-a-la-coco-du-vanuatu=pays-d40
demok-soupe-coco-aux-feuilles-et-au-crabe-des-palaos=pays-d78
gibanica-du-prekmurje-gateau-aux-pommes-noix-et-pavot=pays-d45
canja-soupe-de-poulet-et-riz-du-cap-vert=soupel1
jagacida-riz-aux-haricots-de-lima-et-au-chorizo=riz1
brinhola-beignets-de-banane-du-cap-vert=galette1
dou-louf-jarret-de-boeuf-en-daube-du-tchad=souris1
bouillie-de-mil-au-citron-et-a-la-cacahuete-du-tchad=porridge4
cari-de-poisson-creole-des-seychelles-a-la-coco=divers62
satini-de-papaye-verte-des-seychelles=salade4
nshima-et-ragout-de-poulet-de-zambie=cocotte1
dikgobe-mais-et-haricots-mijotes-du-botswana=chili2
galinha-a-zambeziana-poulet-grille-au-lait-de-coco=poulet6
suugo-suqaar-pates-somaliennes-a-la-viande-epicee=pates10
canjeero-crepes-alveolees-de-somalie=crepe1
piti-ragout-dagneau-aux-pois-chiches-dazerbaidjan=haricot1
qutab-crepes-fines-aux-herbes-dazerbaidjan=pays-b21
dushbara-mini-raviolis-en-bouillon-dazerbaidjan=tortel4
shekerbura-chaussons-aux-noisettes-et-a-la-cardamome=pays-a169
lobio-haricots-rouges-aux-noix-de-georgie=chili4
chakhokhbili-poulet-georgien-a-la-tomate-et-aux-herbes=cocotte2
bis-keemiya-chaussons-au-thon-et-au-chou-des-maldives=pays-a134
garudhiya-bouillon-de-thon-des-maldives-et-riz=soupev4
petits-pains-au-potiron-de-papouasie=brioche3
galettes-de-thon-et-taro-de-tuvalu=galette5
omelette-kaikai-aux-nouilles-des-iles-salomon=omelette1
ika-vapeur-au-gingembre-et-legumes-verts-des-kiribati=poisson2
ulkoy-beignets-de-crevettes-et-potiron-des-palaos=galette7
tarte-aux-noix-de-macadamia-des-iles-marshall=pecan1
salade-de-thon-et-riz-de-micronesie=salade5
bougna-de-poulet-a-la-coco-de-nouvelle-caledonie=tajine1
coco-paw-papaye-avoine-et-yaourt-des-iles-cook=porridge3
vudi-vakasoso-bananes-plantain-farcies-a-la-coco-des-fidji=plantain1


timpana-tourte-de-macaronis-de-malte=gratin9
bragioli-paupiettes-de-boeuf-maltaises-au-vin-rouge=souris2
obz-biz-zejt-pain-maltais-tomate-thon-et-capres=brusch2
jota-soupe-slovene-de-haricots-et-choucroute=haricot3
struklji-roule-slovene-au-fromage-blanc=pays-c24
ribel-semoule-de-mais-doree-du-liechtenstein=crumble3
beignets-de-conque-des-bahamas=beignet5
garnaches-tostadas-aux-haricots-du-belize=tik-m2
fry-jacks-petits-pains-frits-du-belize=samosa1
glace-a-la-muscade-de-la-grenade=glace5
morue-mijotee-plantains-et-boulettes-coco-de-saint-kitts=filet1
moksi-alesi-riz-coco-melange-du-suriname=riz4
firi-firi-beignets-tahitiens-au-lait-de-coco=pays-j0
tama-boules-frites-sucrees-de-palau=pays-j1
domes-au-chocolat-facon-ferrero-coeur-praline=neuf-a62

gateau-sans-cuisson-facon-kinder-bueno=buche1
dacquoise-aux-noisettes-et-creme-pralinee=neuf-a68
moka-au-cafe-et-creme-au-beurre=neuf-a67
buche-framboise-et-vanille-facon-entremets=neuf-a12
ambassadeur-genoise-a-la-creme-et-aux-fruits-confits=neuf-a11
tarte-a-la-pistache-et-aux-framboises=neuf-a15
pets-de-nonne-au-sucre=neuf-a19

cassolettes-de-saint-jacques-a-la-creme-et-au-vin-blanc=neuf-a40
mechoui-depaule-dagneau-au-four=neuf-a134
agneau-de-7-heures=neuf-a139

tournedos-rossini-au-foie-gras=neuf-a127

choux-facon-ferrero-rocher=neuf-a75
semifreddo-au-miel-et-a-la-pistache=neuf-a82
cheesecake-facon-dubai=neuf-a84
barres-croustillantes-caramel-et-chocolat-facon-twix=neuf-a86
souffles-au-chocolat=neuf-a112


chapon-roti-aux-marrons-et-au-foie-gras=rotie1
roti-de-dinde-farci-aux-marrons=neuf-a138
friands-a-la-viande=pays-a39
feuilletes-aperitifs-assortis=neuf-a147
palmiers-sales-a-la-tapenade=neuf-a143
bouchees-a-la-reine-au-poulet=neuf-a144

croffles-croissants-cuits-au-gaufrier=neuf-a78
napolitain-maison=neuf-a73
omelette-norvegienne-flambee=neuf-a105
veggie-burger-aux-haricots-noirs=vege-b3
burger-mac-and-cheese-croustillant=burger14
sloppy-joe-burger-de-boeuf-en-sauce=poulet-b2
poboy-aux-crevettes-croustillantes=lob1
sandwich-reuben-au-corned-beef-et-a-la-choucroute=croque5
pizza-blanche-a-la-ricotta-et-a-la-mozzarella=fine4
pates-cremeuses-aux-4-fromages=carbo2
fideua-aux-fruits-de-mer=paella1
zarzuela-de-poissons-et-fruits-de-mer=paella3
gratin-de-fruits-de-mer=parm2
vichyssoise-veloute-froid-de-poireaux=soupeb2
raita-sauce-au-yaourt-et-au-concombre=tzat1
vindaloo-de-porc=pays-a49
rogan-josh-curry-dagneau-du-cachemire=curry1
curry-rouge-thai-au-boeuf=dahl3
bol-facon-rouleau-de-printemps=nouilles11
salade-facon-big-mac=grecque5
pancakes-sales-au-mais-et-a-la-ciboulette=galette4
croque-croissant-jambon-fromage-et-bechamel=viennois1
mini-croque-monsieur-a-la-poele=croque1
salade-de-rubans-de-carotte-au-sesame=rapee1
tarte-au-chevre-et-aux-epinards=quiche12
sables-au-parmesan-et-au-romarin=sable2
palets-bretons-au-beurre-sale=sable1
quiche-tortilla-express-au-jambon=quiche4
tourte-forestiere-aux-champignons=potp2
pate-lorrain=pays-a132
muffins-au-double-chocolat=muffin6
brioche-feuilletee-au-beurre=brioche1
cobbler-aux-peches=crumble4
croissants-suisses-creme-et-pepites-de-chocolat=divers2
gaufres-liegeoises-au-sucre-perle=gaufre1
vacherin-glace-vanille-et-framboise=pavlova2
foret-blanche=gateau3


nice-cream-banane-et-chocolat=glace4
cafe-liegeois=mousse2
gateau-moelleux-chocolat-et-courgette=choco2
reine-de-saba-gateau-chocolat-et-amandes=choco3
eclairs-au-cafe=eclair3
gozleme-galettes-turques-aux-epinards-et-a-la-feta=quesadilla4

msemen-express-aux-feuilles-de-brick-et-au-fromage=quesadilla1
croziflette-aux-crozets-et-au-reblochon=gratin6
stroganoff-de-champignons-aux-tagliatelles=pates6
poulet-croustillant-miel-et-sriracha-a-lair-fryer=ailes4
rouelle-de-porc-au-miel-et-a-la-moutarde=canard3
poulet-boucane-creole=rotie3
paupiettes-de-veau-a-la-creme-et-aux-champignons=poulet5
poulet-marengo=poulet2
poulet-chasseur-aux-champignons=poulet1
carbonade-flamande-a-la-biere=mijote4
bourride-de-lotte-a-laioli=tom2
gambas-flambees-au-cognac=crevettes4
encornets-farcis-a-la-setoise=divers21
cassolettes-de-lotte-et-de-moules-au-safran=haricot2
haricots-blancs-marry-me-a-la-creme-et-aux-tomates-sechees=haricot3
ramen-instantane-au-fromage-et-a-loeuf=ramen5
pizza-baguette-au-jambon-et-au-fromage=tik-i4

aubergines-grillees-au-miso=auber1
piperade-basquaise-aux-oeufs=chak2
pommes-de-terre-sarladaises=patates2
champignons-a-la-grecque=champi2
garbure-du-sud-ouest-au-confit-de-canard=soupel1

thon-mi-cuit-salsa-mangue-et-avocat=neuf-a119
salade-landaise-aux-gesiers-et-au-magret=neuf-a121
oeuf-parfait-a-64-c-creme-de-champignons=neuf-a43
dirt-cake-dessert-de-terre-aux-biscuits-et-aux-vers=neuf-a80
marquise-au-chocolat=neuf-a2
gateau-au-nutella-fondant=neuf-a0

royal-au-chocolat-trianon-croustillant-praline=neuf-a72
cake-pops-au-chocolat=neuf-a65

homard-thermidor=neuf-b12
entremets-speculoos-fraise-et-chocolat-au-lait=neuf-b24

gateau-oreo-a-la-creme=neuf-b29
saint-honore-aux-choux-caramelises=neuf-b35
religieuses-au-chocolat=neuf-b34
gateau-croustillant-au-riz-souffle-et-chocolat=neuf-b5

dome-mousse-au-chocolat-coeur-caramel=neuf-b26

soupe-de-fraises-a-la-menthe=divers35
daifuku-mochis-fourres-a-la-fraise=mochi2
griouech-rubans-croustillants-au-miel=pays-c28

tarte-au-daim-facon-ikea=choco4

savane-maison-marbre-chocolat-facon-zebre=marbre1
madeleines-a-coque-de-chocolat=madel1
linzertorte-tarte-aux-epices-et-confiture-de-framboises=pays-a188

tartare-de-saumon-et-avocat=poke2


verrines-de-creme-de-carotte-et-chorizo=soupeo8
salade-perigourdine-au-foie-gras-et-aux-noix=neuf-c1
terrine-de-poisson-aux-deux-saumons=neuf-c0
manakish-au-zaatar-et-au-fromage=neuf-c8
gateau-battu-picard=cake4
tarte-au-nutella-et-a-la-ganache=neuf-c45
tarte-au-cafe-et-ganache-montee=neuf-c46
dome-mangue-passion-et-coco=neuf-c54
mousse-a-la-mangue=neuf-c56
bomboloni-beignets-italiens-a-la-creme=neuf-c57
bugnes-moelleuses-de-mardi-gras=neuf-c59
gaufres-salees-au-fromage-et-au-jambon=gaufre2
angel-cake-gateau-nuage-aux-blancs-doeufs=neuf-c75
chiffon-cake-au-citron=neuf-c73
castella-gateau-japonais-au-miel=neuf-c68
puits-damour=neuf-c47
mendiants-au-chocolat-et-fruits-secs=neuf-c78
orangettes-au-chocolat-noir=neuf-c79
jalapeno-poppers-au-fromage-et-au-bacon=farcis3
bar-en-croute-de-sel=neuf-c86
imam-bayildi-aubergines-farcies-turques=neuf-c82
rillettes-aux-deux-saumons=neuf-c94
roules-de-jambon-au-fromage-frais=neuf-c96
pain-de-viande-au-bacon-sauce-barbecue=neuf-c99
pain-surprise-de-fete=neuf-c95

terrine-de-campagne-maison=neuf-d1
gateau-sans-cuisson-au-speculoos=pays-a218
salade-waldorf-pomme-celeri-et-noix=neuf-d26

madeleines-salees-au-chorizo-et-a-la-feta=muffinsale
nougatine-aux-amandes=neuf-d38
chouchous-cacahuetes-caramelisees=neuf-d40
dip-chaud-aux-epinards-et-aux-artichauts=neuf-d10
tiramisu-a-la-pistache=neuf-a83
gateau-poire-et-chocolat=neuf-a110
roses-des-sables-au-chocolat=neuf-a63
nougat-glace-aux-fruits-secs-et-au-miel=pays-h0
kulfi-glace-indienne-a-la-pistache=neuf-a60
trompe-loeil-citron-mousse-et-coeur-coulant=neuf-a69
pop-tarts-maison-a-la-fraise=neuf-a141
glaces-facon-raffaello-coco-et-chocolat-blanc=neuf-a59
biscuits-fourres-au-chocolat-facon-prince=neuf-a95
sushi-burger-au-saumon=neuf-a122
roses-feuilletees-au-saumon-fume=neuf-a148
sauce-bearnaise=neuf-a131
charlotte-au-chocolat=neuf-b25
concorde-meringue-et-mousse-au-chocolat=neuf-b28
whoopies-au-chocolat=neuf-b2
zellige-gateau-sans-cuisson-cacahuete-et-chocolat=neuf-b4
couronne-feuilletee-au-saumon-et-au-fromage-frais=neuf-c93
polonaise-brioche-meringuee-aux-fruits-confits=neuf-d31
kouign-amann-breton=divers8
streusel-alsacien-brioche-au-crumble=muffin4
glace-vanille-cookie-dough-facon-ninja-creami=glace1
pizza-au-nutella-et-aux-fruits=divers39
sapin-feuillete-au-pesto=tartelette1

entrecote-sauce-bordelaise=steak4
babas-au-rhum-et-chantilly=pays-g12
charlotte-aux-poires-et-a-la-vanille=divers34
flan-patissier-a-la-pistache=nata2
gateau-nantais-au-rhum=pays-b5
langues-de-chat=sable1

cruffins-croissants-en-forme-de-muffin=crop2
sabayon-aux-fruits-rouges=verrine1
ghriba-aux-amandes-biscuits-craqueles-marocains=sable4
crumpets-anglais=pays-a189
brownie-facon-dubai-pistache-et-kadaif=tik-f7

montecaos-a-la-cannelle=sable2
mhanncha-serpent-aux-amandes=pays-c26
sellou-douceur-marocaine-aux-amandes-et-au-sesame=truffe2
gateau-croustillant-corn-flakes-et-chocolat-blanc=blon1
fruits-givres-au-citron=sorbet3
puppy-chow-cereales-au-chocolat-et-cacahuete=truffe3
sfogliatelle-a-la-ricotta-et-a-lorange=pays-a39
etoile-feuilletee-au-nutella=babk2
pommes-caramelisees-a-la-cannelle-a-lair-fryer=four4
tiramisu-fraise-et-pistache-en-verrines=tira1
fraises-melba=glace3
gnocchis-aux-quatre-fromages=gnocchi5
ribollita-soupe-toscane-au-chou-et-au-pain=soupel3
lotte-a-lamericaine=crevettes2

quenelles-sauce-nantua=gratin12
feuillete-tresse-au-saumon-et-aux-poireaux=brioche2
bol-facon-egg-roll-au-porc-et-au-chou=riz1
pates-poulet-brocoli-et-parmesan-en-one-pot=tik-k6

oeufs-en-meurette-sauce-au-vin-rouge=chak1
grand-aioli-provencal=filet1
pommes-duchesse=beignet3
pommes-dauphine-maison=galette7

camembert-pane-au-four=from5
cake-au-pesto-tomates-sechees-et-mozzarella=cakesale3

florentins-aux-amandes-et-au-chocolat=neuf-c77
plaque-croquante-dattes-chocolat-et-cacahuetes-date-bark=neuf-c80
tarte-a-la-mangue-et-creme-coco=neuf-d32
tarte-au-chocolat-blanc-et-fruits-de-la-passion=neuf-d30
raisins-glaces-croquants-au-citron-vert=tik-l4
boules-coco-et-amande-facon-raffaello=pays-b27
porc-croustillant-aux-cinq-epices-crispy-pork-belly=porc4
msemen-farcis-a-la-viande-hachee=quesadilla5
one-pot-de-riz-au-poulet-et-aux-poireaux=risotto4
ficelle-picarde=omelette2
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
# Photos des recettes vues en vidéo qu'on remplace.
AUTRES = {'7335493638706744608': 'ttk-66'}
autres = {k: numero(lib[AUTRES[k]] if k in AUTRES else d['photos'][n]) for k, n in d['autres'].items()}
json.dump({'photos': table, 'plats': out, 'autres': autres}, open(F, 'w'), ensure_ascii=False, separators=(',', ':'))
# Notes à l'œil : 5 pour les photos choisies ici, 1 pour les moches repérées.
MOCHES = 'Quiche_restaurant_in_Omotesando 2020-11-26_04 Gratin_Dauphinoise.JPG Hokkaido-suppe Quiche_and_salad_at_Paris Brioche_aux_p Flammkuchen_O_'.split()
notes = {p['page']: 5 for p in table if 'unsplash.com' in p['page']} | {p['page']: 1 for p in table if any(m in p['page'] for m in MOCHES)}
# Jolies, mais moins que les autres du même plat : elles passent après.
notes |= {p['page']: 4 for p in table if re.search('NEwBRXyksK8$', p['page'])}
json.dump(notes, open('src/data/beaute.json', 'w'), ensure_ascii=False, indent=0)
print(len(change), 'plats changés,', sum(1 for x in change.values() if not x[1]), 'avec une photo exacte ;', len(usage), 'photos ; maximum', usage.most_common(3))
import sys
if '-v' in sys.argv:
    for i, (n, *s) in d['plats'].items(): print(i + '\t' + (change[i][0] + '~' * change[i][1] if i in change else ('=' if d['photos'][n].get('vedette') else 'GARDE' + '~' * bool(s))))
