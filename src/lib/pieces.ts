/** Comment on compte un aliment à la pièce : « 1 échalote », « 2 tranches de pain complet ». [un, plusieurs] */
export const PIECES: Record<string, [string, string]> = Object.fromEntries(`
algue-nori=feuille d’algue nori=feuilles d’algue nori
ananas-en-boite=tranche d’ananas en boîte=tranches d’ananas en boîte
anchois=filet d’anchois=filets d’anchois
andouillette=andouillette=andouillettes
anis-etoile=étoile d’anis=étoiles d’anis
artichauts=artichaut=artichauts
avocats=avocat=avocats
bacon=tranche de bacon=tranches de bacon
banane-plantain=banane plantain=bananes plantain
bananes=banane=bananes
biscottes=biscotte=biscottes
blanc-de-dinde-en-tranches=tranche de blanc de dinde=tranches de blanc de dinde
boudin-blanc=boudin blanc=boudins blancs
boudin-noir=boudin noir=boudins noirs
bouquet-garni=bouquet garni=bouquets garnis
cactus-figue=figue de Barbarie=figues de Barbarie
caille=caille=cailles
camembert=camembert=camemberts
cannellonis=cannelloni=cannellonis
carambole=carambole=caramboles
cedrat=cédrat=cédrats
chipolatas=chipolata=chipolatas
citronnelle=tige de citronnelle=tiges de citronnelle
citrons=citron=citrons
citrons-verts=citron vert=citrons verts
clementines=clémentine=clémentines
clous-de-girofle=clou de girofle=clous de girofle
coings=coing=coings
confit-de-canard=cuisse de canard confite=cuisses de canard confites
croissants=croissant=croissants
dattes=datte=dattes
echalotes=échalote=échalotes
endives=endive=endives
escargots=escargot=escargots
feuilles-de-brick=feuille de brick=feuilles de brick
feuilles-de-combava=feuille de combava=feuilles de combava
feuilles-de-curry=feuille de curry=feuilles de curry
feuilles-de-vigne=feuille de vigne=feuilles de vigne
figues=figue=figues
fromage-a-burger=tranche de fromage à burger=tranches de fromage à burger
fromage-fondu=portion de fromage fondu=portions de fromage fondu
fruits-de-la-passion=fruit de la passion=fruits de la passion
galettes-de-riz=galette de riz=galettes de riz
galettes-de-sarrasin=galette de sarrasin=galettes de sarrasin
gelatine=feuille de gélatine=feuilles de gélatine
grenade=grenade=grenades
gyozas=gyoza=gyozas
hauts-de-cuisse=haut de cuisse de poulet=hauts de cuisse de poulet
homard=homard=homards
huitres=huître=huîtres
iceberg=salade iceberg=salades iceberg
jambon-blanc=tranche de jambon blanc=tranches de jambon blanc
jambon-cru=tranche de jambon cru=tranches de jambon cru
kakis=kaki=kakis
kiwis=kiwi=kiwis
langouste=langouste=langoustes
mangoustan=mangoustan=mangoustans
merguez=merguez=merguez
mont-d-or=mont d’or=monts d’or
naan=naan=naans
nouilles-instantanees=paquet de nouilles instantanées=paquets de nouilles instantanées
nuggets-de-poulet=nugget de poulet=nuggets de poulet
oignons-nouveaux=oignon nouveau=oignons nouveaux
oignons-rouges=oignon rouge=oignons rouges
oranges=orange=oranges
oranges-sanguines=orange sanguine=oranges sanguines
pain=tranche de pain=tranches de pain
pain-burger=pain à burger=pains à burger
pain-complet=tranche de pain complet=tranches de pain complet
pain-de-mie=tranche de pain de mie=tranches de pain de mie
pain-pita=pain pita=pains pita
pain-sans-gluten=tranche de pain sans gluten=tranches de pain sans gluten
pamplemousse=pamplemousse=pamplemousses
pate-a-pizza=pâte à pizza=pâtes à pizza
pate-feuilletee=pâte feuilletée=pâtes feuilletées
pate-filo=feuille de pâte filo=feuilles de pâte filo
pate-sablee=pâte sablée=pâtes sablées
peches=pêche=pêches
peches-au-sirop=demi-pêche au sirop=demi-pêches au sirop
petits-suisses=petit-suisse=petits-suisses
pigeon=pigeon=pigeons
pilons-de-poulet=pilon de poulet=pilons de poulet
piment-frais=piment frais=piments frais
pitaya=pitaya=pitayas
poires=poire=poires
poisson-pane=portion de poisson pané=portions de poisson pané
poivron-jaune=poivron jaune=poivrons jaunes
poivron-rouge=poivron rouge=poivrons rouges
poivron-vert=poivron vert=poivrons verts
poulet-entier=poulet entier=poulets entiers
pruneaux=pruneau=pruneaux
ramboutans=ramboutan=ramboutans
saucisses-de-francfort=saucisse de Francfort=saucisses de Francfort
saucisses-de-morteau=saucisse de Morteau=saucisses de Morteau
saucisses-de-strasbourg=saucisse de Strasbourg=saucisses de Strasbourg
souris-d-agneau=souris d’agneau=souris d’agneau
steak-vegetal=steak végétal=steaks végétaux
tacos=taco=tacos
tisane=sachet de tisane=sachets de tisane
tortillas-de-ble=tortilla de blé=tortillas de blé
tortillas-de-mais=tortilla de maïs=tortillas de maïs
vanille=gousse de vanille=gousses de vanille
yuzu=yuzu=yuzus`.trim().split('\n').map(l => { const [id, un, des] = l.split('='); return [id, [un, des]] }))
