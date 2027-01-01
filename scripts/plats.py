"""Construit src/data/plats.json : chaque aliment croisé avec les façons de le cuisiner qui lui vont, plus les grands plats du monde.
Sources : scripts/plats/*.txt. Une ligne d'étape = titre > dessins > geste minutes nom @four > texte."""
import json, re, unicodedata, os, sys
D = os.path.dirname(os.path.abspath(__file__)); R = lambda f: open(f'{D}/plats/{f}').read()
ING = json.load(open(f'{D}/../src/data/ingredients.json'))
err = []
sl = lambda s: re.sub(r'[^a-z0-9]+', '-', unicodedata.normalize('NFD', s.lower().replace('œ', 'oe')).encode('ascii', 'ignore').decode()).strip('-')
FEM = 'carottes courgettes aubergines blettes tomates pommes patates betteraves asperges fèves endives châtaignes pommes poires bananes fraises framboises myrtilles mûres cerises pêches nectarines prunes mirabelles quetsches figues mangues oranges escalopes côtes saucisses merguez crevettes gambas moules noix sardines'.split()
class N:
    def __init__(s, a):
        m = re.match(r'(les |le |la |l’)(.*)', a); s.art, s.n = m[1], m[2]; s.a = a
        s.pl = s.art == 'les '; s.fem = s.art == 'la ' or (s.pl and s.n.split()[0] in FEM) or a == 'l’échine de porc'
    def de(s): return ('d’' if re.match('[aeiouyéèêœ]', s.n) else 'de ') + s.n
    def au(s): return {'les ': 'aux ', 'le ': 'au ', 'la ': 'à la ', 'l’': 'à l’'}[s.art] + s.n
def accord(t, n):
    a = ('e' if n.fem else '') + ('s' if n.pl else '')
    return t.replace('§soit§', 'soient' if n.pl else 'soit').replace('§s§', 's' if n.pl else '').replace('§a§', a)
def nom(t, n): 
    t = accord(t.replace('{X}', n.n).replace('{de}', n.de()).replace('{aux}', n.au()).replace('{au}', n.au()), n)
    return t[0].upper() + t[1:]
def ings(l):
    r = []
    for x in filter(None, (x.strip() for x in l.split(','))):
        if x.startswith('X'): r.append(['X', float(x[2:]) if '*' in x else 1, '']); continue
        i, q, u = x.split(' '); r.append([i, float(q), u])
        if i not in ING: err.append(f'ingrédient inconnu : {i}')
    return r
SANS = {'enfourner','prechauffer','mijoter','mijoterpoele','servir','frigo','repos','refroidir','ramequins','couches','boules','etaler','foncer','piquer','rosace','louche','crepe','casser','separer','neige','pointe','blancs','spatule','jaune','pocher','gouter','cafe','tremper','moule','versechoco'}
SCENES = set(re.findall(r'^    ([a-z]+): \(\) =>', open(f'{D}/../src/ui/Scene.tsx').read(), re.M))
DEF = {'couper': 'couper:Coupe', 'poele': 'poele:Fais dorer', 'bouillir': 'mijoter:Laisse mijoter', 'four': 'enfourner:Enfourne', 'melanger': 'melanger:Mélange', 'repos': 'repos:Laisse reposer'}
COUPABLES = {'Légumes', 'Fruits', 'Viandes', 'Poissons', 'Fromages', 'Noix et graines'}
def macro(l, I):
    c, _, a = l[1:].partition(' ')
    def add(i, q, u='g'):
        if not any(x[0] == i for x in I): I.append([i, q, u])
    if c == 'RIZ': add(a, 280); return [f'Cuis le riz > bouillir:Cuis le riz / egoutter:Égoutte > bouillir 11 Riz > Cuis {{{a}}} dans l’eau bouillante salée, puis égoutte. Sers-le à côté.']
    if c == 'PATES': add(a, 350); return [f'Cuis les pâtes > bouillir:Cuis les pâtes / egoutter:Garde un verre d’eau > bouillir 10 Pâtes > Cuis {{{a}}} dans l’eau bouillante salée, selon le temps du paquet. Garde un verre d’eau de cuisson.']
    if c == 'FOUR': return [f'Allume le four > prechauffer:Allume le four > four @{a} > Préchauffe le four à {a} °C.']
    if c == 'SEMOULE': add('semoule', 280); return ['Prépare la semoule > repos:Laisse gonfler / servir:Sers > repos 5 Semoule > Couvre {semoule} d’autant d’eau bouillante, laisse gonfler, puis égraine. Sers avec {coriandre-fraiche} et ~.']
    if c == 'SEMOULE_S': add('semoule', 280); return ['Prépare la semoule > repos:Laisse gonfler / servir:Sers > repos 5 Semoule > Couvre {semoule} d’autant d’eau bouillante, laisse gonfler, puis égraine.']
    if c == 'BECHAMEL': return ['Fais la béchamel > fondre:Fais fondre / fouetter:Fouette > poele 8 Béchamel > Fais fondre {beurre}, ajoute {farine}, puis verse {lait} petit à petit en fouettant jusqu’à épaississement. Ajoute {muscade} et ~.']
    if c == 'MAGRET': return ['Cuis côté peau > couper:Quadrille la peau / poele:Côté peau > poele 10 Côté peau > [CUT]. Pose-le côté peau dans une poêle froide, puis chauffe à feu moyen. Retire la graisse au fur et à mesure.', 'Cuis côté chair > poele:Côté chair / repos:Laisse reposer > poele 6 Côté chair > Retourne et poursuis la cuisson. Laisse ensuite reposer 5 min sous un papier alu.']
    if c == 'DORER': f, _, x = a.partition(' '); return [f'Fais dorer > couper:Coupe / cocotte:Fais dorer > poele 15 Dorer > [CUT]. Coupe aussi les légumes. Chauffe {{{f}}} dans une cocotte et fais dorer la viande de tous les côtés, puis ajoute {x}.']
    if c == 'HACHE': f, _, x = a.partition(' '); return [f'Cuis la viande > couper:Hache / poele:Cuis la viande > poele 13 Viande > Hache les légumes et fais revenir {x} dans {{{f}}}. Ajoute {{X}} et cuis en l’émiettant, jusqu’à ce qu’il n’y ait plus de rose.']
    if c == 'MOULES':
        f, _, x = a.partition(' '); A, B, C = x.split(' ; ')
        return ['Nettoie > egoutter:Rince > couper > [CUT].', f'Fais le fond > couper:Hache / cocotte:Fais fondre > poele 5 Fond > Fais fondre {A} dans {{{f}}}, dans une grande marmite. Verse {B}.', f'Ouvre les moules > verser:Ajoute-les / mijoter:Couvre > bouillir 6 Moules > Ajoute les moules, couvre et secoue de temps en temps. Elles sont cuites quand elles sont ouvertes. Jette celles qui restent fermées. Termine avec {C}.']
    err.append('macro ' + c); return []
VOL = {'blanc-poulet','cuisse-poulet','pilons-de-poulet','hauts-de-cuisse','poulet-entier','ailes-de-poulet','escalope-de-dinde','lapin','roti-de-dinde','pintade','caille','pigeon','oie','foies-de-volaille','kebab','nuggets-de-poulet'}
HACH = {'boeuf-hache','porc-hache','agneau-hache'}
SAUC = {'merguez','saucisses-de-toulouse','chipolatas','andouillette','boudin-blanc','boudin-noir'}
CUITS = {'jambon-blanc','jambon-cru','chorizo','bacon','saucisses-de-strasbourg','saucisses-de-francfort','blanc-de-dinde-en-tranches','lardons','pancetta','guanciale','confit-de-canard','gesiers','rillettes','pate-de-campagne','saucisson','salami','mortadelle','viande-des-grisons','coppa','speck','foie-gras'}
def securite(ids):
    s = []
    if ids & VOL: s.append('Volaille : cuis jusqu’à 74 °C à cœur. La chair ne doit plus être rose et le jus doit couler clair.')
    if ids & HACH: s.append('Viande hachée : cuis-la à cœur, à 70 °C, sans partie rose.')
    if 'saucisses-de-morteau' in ids: s.append('Saucisse fumée crue : cuis-la à cœur, à 70 °C.')
    if ids & {'sanglier','chevreuil'}: s.append('Gibier : cuis-le bien à cœur, à 70 °C, à cause des parasites.')
    if ids & SAUC: s.append('Saucisses et merguez : cuis à cœur, à 70 °C, sans partie rose.')
    r = {i for i in ids if ING[i].get('viande') and ING[i]['rayon'] == 'Viandes'} - VOL - HACH - CUITS - SAUC - {'sanglier','chevreuil','saucisses-de-morteau'}
    if any(ING[i].get('porc') for i in r) : s.append('Porc : 63 °C à cœur, puis 3 min de repos.')
    elif r: s.append('Viande : 63 °C à cœur, puis 3 min de repos. Les enfants, les femmes enceintes et les personnes fragiles la mangent bien cuite.')
    p = {i for i in ids if ING[i]['rayon'] == 'Poissons'} - {'thon-en-boite','anchois','saumon-fume','truite-fumee','surimi','tarama','oeufs-de-lump','oeufs-de-saumon','caviar','maquereaux-en-boite'}
    if p: s.append('Poisson et fruits de mer : cuis jusqu’à ce que la chair soit opaque, à 63 °C à cœur.')
    return ' '.join(s) or None
# Le sel : on compte celui que les ingrédients apportent déjà (g pour 100 g), on vise 5,5 g par kilo de plat, et on n'ajoute que ce qui manque.
SALE = {k: float(v) for k, v in (x.split('=') for x in '''sauce-soja=14 nuoc-mam=22 sauce-d-huitre=11 sauce-hoisin=4 sauce-teriyaki=6 miso=11 dashi=.7 gochujang=6 kimchi=2 bouillon=.9 bouillon-de-legumes=.9 bouillon-de-poulet=.9 bouillon-de-boeuf=.9 fumet-de-poisson=.9 fond-de-veau=9 jus-de-viande=1.2
lardons=2.8 bacon=3 pancetta=3.5 guanciale=3.5 speck=4 chorizo=4 jambon-cru=5 jambon-blanc=1.9 merguez=2 saucisses-de-toulouse=1.8 chipolatas=1.8 saucisses-de-morteau=2.3 saucisses-de-strasbourg=2 saucisses-de-francfort=2 andouillette=1.8 boudin-noir=1.7 boudin-blanc=1.4 salami=4 saucisson=5 mortadelle=2.3 coppa=5 viande-des-grisons=5 corned-beef=2.2 rillettes=1.4 pate-de-campagne=1.7 confit-de-canard=1.8 gesiers=1.5 kebab=1.5 nuggets-de-poulet=1.2 blanc-de-dinde-en-tranches=1.9
anchois=14 morue-salee=2 saumon-fume=3 truite-fumee=3 hareng=4 thon-en-boite=1 surimi=1.8 tarama=1.8 oeufs-de-lump=5 oeufs-de-saumon=3 caviar=4 huitres=1 coques=2 palourdes=1.5 bulots=1.2 bigorneaux=1.2 moules=.8 crevettes=1 crabe=1 poisson-pane=1 maquereaux-en-boite=1
feta=2.8 bleu=3 roquefort=3.5 gorgonzola=2.5 parmesan=1.7 pecorino=3 halloumi=2.7 reblochon=1.4 raclette=1.8 munster=1.7 maroilles=2.2 epoisses=2.2 morbier=1.6 saint-nectaire=1.5 cantal=1.8 comte=.9 gruyere=1 emmental=.6 fromage-rape=.8 cheddar=1.8 gouda=2 edam=2 mimolette=2 manchego=1.7 ossau-iraty=1.6 provolone=2 scamorza=1.5 cancoillotte=1.5 mont-d-or=1.3 camembert=1.5 brie=1.5 coulommiers=1.5 mozzarella=.6 mozzarella-rapee=1 burrata=.5 buche-de-chevre=1.6 chevre-frais=1 fromage-ail-et-fines-herbes=1.3 fromage-a-tartiner=.8 fromage-a-burger=3 fromage-fondu=2.5 cottage-cheese=.8 fromage-vegetal=2 beurre-demi-sel=2
olives=3 olives-noires=3 olives-vertes=3.5 capres=6 cornichons=2 pickles=2 choucroute=1.4 tapenade=4 tomates-sechees=3 moutarde=5.5 moutarde-a-l-ancienne=5 mayonnaise=1.3 ketchup=2 sauce-barbecue=2 sauce-worcestershire=3 sriracha=6 harissa=3 pesto=2.5 vinaigrette=2 chimichurri=2 tzatziki=1 houmous=1 sauce-hollandaise=1.2 sauce-blanche=.9 bechamel=.9 sauce-pizza=1.1 coulis-de-tomates=.5 tomates-concassees=.2 pate-de-curry-rouge=8 pate-de-curry-vert=8 pate-de-tikka-masala=5 epices-mexicaines=10
pois-chiches=.6 haricots-rouges=.6 haricots-blancs=.6 haricots-de-lima=.6 mais=.5 mais-en-boite=.5 ratatouille-en-boite=.8 haricots-a-la-tomate=.8 soupe-en-brique=.7 lupins=2
pate-brisee=1.2 pate-feuilletee=1.2 pate-a-pizza=1.3 pate-filo=1.2 pain=1.3 pain-complet=1.2 pain-de-mie=1.2 pain-burger=1.1 pain-pita=1.2 naan=1.2 tortillas-de-ble=1.5 croissants=1 croutons=2 biscottes=1.3 chips=1.3 frites-surgelees=.2 gnocchis=1 raviolis=1 tortellinis=1.2 gyozas=1.4 tofu-fume=1.5 steak-vegetal=1.3 fleur-de-sel=95'''.split())}
POIDS_P = dict(oeuf=55, oignon=110, carotte=100, tomate=120, pomme=150, courgette=220, aubergine=280, ail=4, anchois=4, olives=4, bacon=15, pain=40)
POIDS_P.update({x.split('=')[0]: float(x.split('=')[1]) for x in 'poivron=160 poivron-rouge=160 poivron-vert=160 poivron-jaune=160 celeri=60 endives=130 artichauts=200 echalotes=30 oignons-nouveaux=20 oignons-rouges=110 avocats=170 citrons=0 citrons-verts=0 oranges=130 laurier=0 bouquet-garni=0 clous-de-girofle=0 citronnelle=0 piment-frais=5 jambon-cru=20 jambon-blanc=45 pate-brisee=230 pate-feuilletee=230 pate-a-pizza=260 pate-filo=20 pain-de-mie=30 pain-complet=40 pain-burger=60 pain-pita=70 naan=90 tortillas-de-ble=45 tortillas-de-mais=30 croissants=50 merguez=60 chipolatas=60 saucisses-de-toulouse=130 saucisses-de-morteau=350 saucisses-de-strasbourg=60 saucisses-de-francfort=60 andouillette=150 boudin-noir=125 boudin-blanc=125 confit-de-canard=200 cuisse-poulet=130 pilons-de-poulet=60 hauts-de-cuisse=100 poulet-entier=900 caille=110 pigeon=220 souris-d-agneau=230 homard=250 langouste=300 huitres=10 escargots=6 fromage-a-burger=20 fromage-fondu=20 algue-nori=0 iceberg=400 feuilles-de-vigne=5 cannellonis=8 steak-vegetal=90 gyozas=20 feuilles-de-gyoza=8 poisson-pane=100 nuggets-de-poulet=18 camembert=250 mont-d-or=400'.split()})
OS = {'queue-de-boeuf': .5, 'travers-de-porc': .6, 'gigot-d-agneau': .75, 'osso-buco': .7, 'oie': .5, 'pintade': .6, 'poulet-entier': .6, 'ailes-de-poulet': .5, 'cuisse-poulet': .7, 'cotes-de-porc': .8, 'cotes-d-agneau': .7, 'lapin': .7, 'moules': .3, 'coques': .2, 'palourdes': .2, 'langoustines': .3, 'ecrevisses': .2, 'bulots': .4, 'bigorneaux': .3, 'cuisses-de-grenouille': .6, 'carpe': .5, 'brochet': .5, 'raie': .6, 'sole': .6, 'limande': .6, 'sardines': .7, 'anguille': .7}
SECS = re.compile(r'^(?:riz|pates|spaghetti|tagliatelles|nouilles|soba|udon|vermicelles|semoule|boulgour|quinoa|ble-|epeautre|orge|millet|sarrasin|fonio|teff|polenta|coquillettes|macaronis|penne|fusilli|linguine|rigatoni|lentilles|pois-casses|haricots-mungo|farine|fecule|maizena|chapelure|huile|beurre$|sucre|miel|vinaigre|eau|biere|cidre$|jus-de-citron)')
def grammes(id, q, u): return q * {'g': 1, 'ml': 1, 'cs': 14, 'cc': 5, 'pincee': .3}.get(u, POIDS_P.get(id, 90))
def assaisonner(x, I, L, p, type_):
    if type_ in ('dessert', 'gouter'): return 1, 'pincee'
    if x == 'poivre': return max(1, round(p / 2)), 'pincee'
    poids = deja = 0
    for id, q, u in I:
        if id in ('sel', 'poivre'): continue
        g = grammes(id, q, u); deja += g * SALE.get(id, 0) / 100
        if SECS.search(id): continue
        poids += g * OS.get(id, 1) * (.5 if re.match('bouillon|vin-|fumet|dashi|lait-coco', id) else 1)
    # Des pommes de terre ou des légumes cuits dans l'eau salée ont déjà pris une partie du sel.
    if any('eau salée' in l or 'bouillante salée' in l for l in L): poids *= .6
    cc = min((poids * .0055 - deja) / 5, .4 * p)
    if cc < .13: return 1, 'pincee'
    return max(.25, round(cc * 4) / 4 if cc < 1 else int(cc * 2 + .01) / 2), 'cc'
ENTIERS = 'Savarin au rhum|Pâté en croûte express|Saucisson feuilleté|Chapon farci|Tourte au poulet|Saumon en croûte feuilletée|Filet mignon en croûte au jambon|Mini-quiches lorraines|Koulibiac|Saucisson brioché|Vol-au-vent géant|Langue de bœuf|Pain de viande aux|Galette des rois|Brioche des rois|Paris-brest|Rôti de |Gigot|Oie |Pintade|Poule au pot|Terrine|Pastilla|Spanakopita|Pissaladière|Flamiche|Focaccia|Fougasse|Pain maison|Pain naan|Pâte à pizza|Mont d’or|Socca|Mille-feuille|Strudel|Pudding|Cassoulet|Pizza rolls|Pain hérisson|Pulled beef|Rigatoni gratinés debout|Fondant baulois|Cookie pie|Tielle|Baeckeoffe|Brisket|Pavlova|Tresse feuilletée|Aloo paratha|Supplì|Mhadjeb|Zlabia|Conchiglioni farcis|Lasagnes végétariennes'
def fabriquer(id, titre, type_, p, prep, diff, I, lignes, princ, sub, mins, en, pre=None, texteA='', extra=None, equip=None):
    I = [list(i) for i in I]
    L = []
    for l in lignes: L += macro(l, I) if l[0] == '%' else [l]
    I += extra or []
    ids = [i[0] for i in I]
    if len(set(ids)) != len(ids): return None
    if texteA and not any('[A]' in l for l in L): return None
    if pre:
        k = next((k for k, l in enumerate(L) if '[A]' in l), None)
        if k is None: return None
        L.insert(k, pre)
    et = []; moule = None; four = None
    for l in L:
        try: t, sc, g, tx = [x.strip() for x in l.split(' > ', 3)]
        except ValueError: err.append(f'{id} : {l[:70]}'); continue
        tx = tx.replace('[A]', texteA).replace('[PREP]', sub.get('PREP', '')).replace('[CUT]', sub.get('CUT', ''))
        tx = tx.replace('{X}', '{' + sub['X'] + '}').replace('[X]', sub['le']) if 'X' in sub else tx
        tx = accord(tx, sub['n']) if 'n' in sub else tx
        # « de le servir », « de les manger » : ce n'est pas un article, on n'y touche pas.
        tx = re.sub(r'\b(de|à) (les?) (?!(?:[a-zéèêç]{2,}er|servir|sortir|cuire|faire|mettre|garnir|rôtir|pétrir|battre|réduire|remettre|tenir|ouvrir|couvrir|farcir)\b)', lambda m: {'dele': 'du ', 'deles': 'des ', 'àle': 'au ', 'àles': 'aux '}[m[1] + m[2]], tx)
        m = re.search(r'un (moule[^.,]*?|plat haut) de (\d+) cm|un moule de (\d+) cm', tx)
        m2 = re.search(r'(moule(?: à (?:cake|soufflé|fond amovible)| carré| haut| qui va sur le feu)?(?: beurré)?(?: et fariné)?) de (\d+) cm', tx)
        if m2:
            f = m2[1].replace(' beurré', '').replace(' et fariné', ''); f = 'moule rond' if f in ('moule', 'moule haut', 'moule à fond amovible') else f
            moule = {'cm': int(m2[2]), 'forme': f}; tx = tx.replace(f' de {m2[2]} cm', '', 1)
        tx = re.sub(r'\s+', ' ', tx).replace(' .', '.').strip()
        if '~' in tx:
            v = [x for x in ('sel', 'poivre') if x not in ids]
            for x in v: ids.append(x); I.append([x, *assaisonner(x, I, L, p, type_)])
            tx = tx.replace('~', ' et '.join('{' + x + '}' for x in v))
            tx = re.sub(r'(?<!avec)(?<!ajoute) et \{sel\}', ', {sel}', tx); tx = re.sub(r'(\w|\}) et (\{[a-z-]+\}), \{sel\}', r'\1, \2, {sel}', tx) if len(v) > 1 else tx
        gm = re.match(r'(\w+)(?: (\[\w+\]|[\d.]+) ([^@]+?))?(?: ?@(\d+))?$', g)
        if not gm: err.append(f'{id} : geste {g}'); continue
        e = {'titre': t, 'geste': gm[1], 'texte': tx}
        if gm[2]:
            mi = mins[gm[2][1:-1]] if gm[2][0] == '[' else float(gm[2]); e['minuteur'] = int(mi * 60); e['nomMinuteur'] = gm[3].strip()
        if gm[4]: e['four'] = int(gm[4])
        cites = re.findall(r'\{([a-z-]+)\}', tx); al = [c for c in cites if c not in ('sel', 'poivre')]
        if 'X' in sub and sub['le'] in tx and sub['X'] not in al: al.insert(0, sub['X'])
        sv = []
        for s in (DEF[gm[1]] if sc == '-' else sc).split(' / '):
            n, _, mot = s.partition(':')
            if n not in SCENES: err.append(f'{id} : dessin {n}')
            vus_ = [a for a in al if ING[a]['rayon'] in COUPABLES and a not in ('fromage-rape', 'mozzarella-rapee')] if n == 'couper' else [a for a in al if not a.startswith('huile')] or al
            sv.append({'scene': n, 'mot': mot, 'aliments': [] if n in SANS else (vus_ or al)[:4]})
        # un plat à deux dessins répartit les aliments quand il y en a beaucoup
        pl = [s for s in sv if s['aliments']]
        if len(pl) == 2 and len(al) > 3 and pl[0]['scene'] == 'couper': pl[1]['aliments'] = [a for a in al if a not in pl[0]['aliments'][:3]][:3] or pl[1]['aliments']; pl[0]['aliments'] = al[:3]
        e['scenes'] = sv; et.append(e)
    tous = [c for e in et for c in re.findall(r'\{([a-z-]+)\}', e['texte'])]
    for i in ids:
        if tous.count(i) != 1: err.append(f'{id} : {i} cité {tous.count(i)} fois')
    for c in set(tous) - set(ids): err.append(f'{id} : {c} absent de la liste')
    for e in et:
        if re.search(r'[\[\]~§<>]', e['texte'] + e['titre']): err.append(f'{id} : texte {e["texte"][:80]}')
    I = [{'id': i, 'q': (round(q) if q >= 3 else round(q * 4) / 4) or .25, 'u': u} for i, q, u in I]
    for i in I:
        if i['q'] == int(i['q']): i['q'] = int(i['q'])
    cuis = sum(e.get('minuteur', 0) for e in et if e['geste'] != 'repos') / 60; rep = sum(e.get('minuteur', 0) for e in et if e['geste'] == 'repos') / 60
    G = {e['geste'] for e in et if e.get('minuteur')}
    cu = [c for g, c in (('poele', 'poele'), ('bouillir', 'casserole'), ('four', 'four')) if g in G] or ['sans-cuisson']
    eq = ([['plaques']] if G & {'poele', 'bouillir'} else []) + ([['four']] if 'four' in G else [])
    oe = next((i['q'] for i in I if i['id'] == 'oeuf'), 0); pate = any(i in ids for i in ('pate-brisee', 'pate-sablee', 'pate-feuilletee'))
    un = next((i['q'] for i in I if i['id'] in ('pate-brisee', 'pate-sablee', 'pate-feuilletee')), 0)
    if pate and un == 1 and type_ != 'gouter': ech = {'mode': 'entier', **({'piece': 'quiche' if 'Quiche' in titre else 'tarte'} if re.search('quiche|tart|tourte|tatin|flammekueche|pie', titre.lower()) else {})}
    elif 'four' in G and oe >= 2 and (moule or re.match('Cake|Flan|Clafoutis|Soufflé|Muffins|Gougères|Financiers|Madeleines|Pain d|Gâteau|Moelleux', titre)): ech = {'mode': 'pivot', 'ingredient': 'oeuf'}
    elif oe >= 2 and (p >= 10 or re.match('Meringues|Raviolis maison|Tortellinis maison|Nougats|Brioche|Éclairs|Macarons|Chouquettes', titre)): ech = {'mode': 'pivot', 'ingredient': 'oeuf'}
    elif oe >= 1 and re.match('Crookie|Corn dogs|Cloud bread|Pancakes soufflés|Mini-pancakes|Pancake géant|Porridge au four façon|Crème brûlée minute|Skillet cookie|Pão de queijo|Bretzels', titre): ech = {'mode': 'pivot', 'ingredient': 'oeuf'}
    # Deux macarons ou 550 g de gigot, ça ne se prépare pas : un gâteau, un pain, une fournée ou un rôti se font en entier.
    elif (type_ in ('dessert', 'gouter') and p >= 8 and not re.match('Vin chaud', titre)) or re.match(ENTIERS, titre): ech = {'mode': 'entier'}
    else: ech = {'mode': 'lineaire'}
    r = {'id': id, 'nom': titre, 'type': type_, 'principal': princ, 'portions': p, 'temps': {'preparation': prep, 'cuisson': round(cuis), 'repos': round(rep)}, 'difficulte': diff, 'cuissons': cu, 'equipement': eq, 'echelle': ech, 'ingredients': I, 'etapes': et, 'en': en}
    if moule: r['moule'] = moule
    s = securite(set(ids))
    if any(re.search('blancs? (?:soi(?:en)?t )?bien pris|blanc soit pris', e['texte']) for e in et): s = ' '.join(filter(None, [s, 'Œufs : pour les femmes enceintes, les jeunes enfants et les personnes fragiles, cuis aussi le jaune.']))
    if s: r['securite'] = s
    return r
def facons(f, n):
    F = {}
    for b in R(f).split('\n@'):
        b = b.lstrip('@').strip()
        if not b or b[0] == '#' and '@' not in b: continue
        L = b.split('\n'); h = L[0].split('|')
        if len(h) != n: err.append(f'{f} : entête {L[0]}'); continue
        F[h[0]] = (h, ings(L[1]), L[2:])
    return F
lignes = lambda f: [l.split('|') for l in R(f).split('\n') if l and l[0] != '#']
G = lambda e: {'g': 1}.get(e, 1)
OUT = []
# Recettes publiées de comparaison. Seules les façons vraiment comparées en ont.
REP = {}
for l in R('sources.txt').split('\n'):
    if l and l[0] != '#':
        c = l.split('|')
        for f in c[0].split(): REP.setdefault(f, []).append((c[3] if len(c) > 3 else '', {'nom': c[1], 'url': c[2]}))
SERVIS = set()
def reperes(k, cle, id=''):
    SERVIS.add(cle)
    s = [x for seul, x in REP.get(cle, []) if not seul or seul == id]
    if k and s: k['reperes'] = s
    return k
# --- légumes
ACC = {'h': ('et chèvre', [['buche-de-chevre', 150, 'g']], 'Ajoute {buche-de-chevre} en rondelles.', None, 'chevre'),
 'l': ('et lardons', [['lardons', 150, 'g']], 'Ajoute les lardons.', 'Fais dorer les lardons > poele:Fais dorer > poele 7 Lardons > Fais dorer {lardons} à sec dans une poêle, puis égoutte-les.', 'lardons'),
 'b': ('et bleu', [['bleu', 100, 'g']], 'Émiette {bleu} dedans.', None, 'bleu'),
 'f': ('et feta', [['feta', 150, 'g']], 'Émiette {feta} dedans.', None, 'feta'),
 'n': ('et noix', [['noix', 50, 'g']], 'Ajoute {noix} concassées.', None, 'noix'),
 'r': ('et reblochon', [['reblochon', 225, 'g']], 'Ajoute {reblochon} en tranches.', None, 'reblochon'),
 's': ('et saumon', [['saumon', 300, 'g']], 'Ajoute le saumon.', 'Cuis le saumon > couper:Coupe / poele:Fais dorer > poele 7 Saumon > Retire la peau et les arêtes de {saumon} et coupe en dés. Cuis-les à la poêle jusqu’à ce que la chair soit opaque.', 'saumon'),
 'p': ('et poulet', [['blanc-poulet', 400, 'g']], 'Ajoute le poulet.', 'Cuis le poulet > couper:Coupe / poele:Fais dorer > poele 10 Poulet > Coupe {blanc-poulet} en petits dés et cuis-les à la poêle jusqu’à cuisson à cœur.', 'poulet'),
 'j': ('et jambon', [['jambon-blanc', 4, 'piece']], 'Ajoute {jambon-blanc} en lanières.', None, 'jambon'),
 'm': ('et comté', [['comte', 100, 'g']], 'Ajoute {comte} râpé.', None, 'comte'),
 'o': ('et chorizo', [['chorizo', 100, 'g']], 'Ajoute {chorizo} en petites rondelles.', None, 'chorizo'),
 'w': ('et crevettes', [['crevettes', 300, 'g']], 'Ajoute les crevettes.', 'Cuis les crevettes > poele:Saisis > poele 5 Crevettes > Décortique {crevettes} et saisis-les à la poêle jusqu’à ce qu’elles soient opaques.', 'crevettes'),
 'c': ('au curry', [['curry', 1, 'cs']], 'Ajoute {curry} et mélange.', None, 'curry')}
PR = {'s': 'saumon', 'p': 'blanc-poulet', 'w': 'crevettes', 'l': 'lardons', 'h': 'buche-de-chevre', 'r': 'reblochon', 'o': 'chorizo', 'j': 'jambon-blanc', 'f': 'feta', 'b': 'bleu', 'm': 'comte', 'c': 'curry', 'n': 'noix'}
FL = facons('facons-legumes.txt', 7); FL = {sl(k): v for k, v in FL.items()}
RANG = {}
# Un légume plein d'eau ne se cuit pas comme une racine : même plat, autre méthode.
VAR = {('gratin', v): 'gratin-eau' for v in 'courgette aubergine epinards champignon tomate'.split()}
VAR |= {('galettes', v): 'galettes-rape' for v in 'courgette carotte pomme-de-terre patates-douces panais betterave butternut potimarron potiron chou-blanc'.split()}
VAR |= {('cake', v): 'cake-poele' for v in 'courgette epinards poireaux poivron tomate oignon champignon blettes chataignes'.split()}
VAR |= {('flan', v): 'flan-poele' for v in 'courgette epinards poireaux'.split()}
VAR |= {('farci', 'champignon'): 'farci-c', ('clafoutis', 'courgette'): 'clafoutis-poele', ('parmentier', 'poireaux'): 'parmentier-pdt'}
VAR |= {('couscous', v): 'couscous-tendre' for v in 'courgette chou-fleur butternut potimarron patates-douces aubergine'.split()}
VAR |= {('roti', v): 'roti-doux' for v in 'butternut potimarron potiron patisson carotte patates-douces panais navets rutabaga betterave'.split()}
VAR |= {('roti', 'pomme-de-terre'): 'roti-pdt', ('poelee', 'pomme-de-terre'): 'poelee-pdt'}
# Au four, un légume en fines rondelles brûle avant d'être tendre : on le coupe plus gros.
PREP_FOUR = {'carotte': 'Épluche {X} et coupe-les en bâtonnets', 'courgette': 'Lave {X} et coupe-les en gros morceaux, sans les éplucher', 'betterave': 'Épluche {X} et coupe-les en dés de 2 cm', 'fenouil': 'Lave {X} et coupe-le en quartiers', 'asperges': 'Casse le bout dur et lave {X}, sans les couper'}
BOUILLON = {'tomate': 400, 'courgette': 500, 'epinards': 700, 'champignon': 700, 'cepes': 700, 'poivron': 500, 'petits-pois': 700, 'feves': 700, 'asperges': 700, 'potiron': 700, 'fenouil': 800, 'endives': 600, 'mais': 700, 'oignon': 800}
FRITES = {'pomme-de-terre': 38, 'courgette': 25, 'celeri-rave': 32}
def arr(q): return round(q / 50) * 50
for v in lignes('legumes.txt'):
    if len(v) != 9: err.append('légume ' + v[0]); continue
    id, a, g, prep, b, r, s, fs, ac = v; n = N(a); b, r, s = int(b), int(r), int(s); ac = [c for c in ac if c.strip()]
    if id not in ING: err.append('légume inconnu ' + id); continue
    for f in fs.split():
        f = sl(f)
        if f not in FL: err.append(f'façon {f} inconnue ({id})'); continue
        h, I, L = FL[VAR.get((f, id), f)]; fac = float(h[2])
        mins = {'B': b, 'B1': max(4, round(b * .6)), 'B2': b + 5, 'B5': b + 5, 'R': r, 'S': s, 'F': FRITES.get(id, 30), 'T': min(35, b + 12)}
        X = [[id, arr(int(g) * fac * i[1]), 'g'] if i[0] == 'X' else i for i in I]
        if f == 'velouteg' and id in BOUILLON: X = [[i[0], BOUILLON[id], i[2]] if i[0] == 'bouillon-de-legumes' else i for i in X]
        if f == 'gratin' and id in ('pomme-de-terre', 'patates-douces'): X = [['lait', 200, 'ml'] if i[0] == 'lait' else i for i in X]
        sub = {'X': id, 'le': a, 'PREP': PREP_FOUR.get(id, prep) if f == 'roti' else prep, 'n': n}
        kw = [fabriquer(f'{f}-{id}', nom(h[1], n), 'plat', 4 if f not in ('houmous', 'cake') else 6, int(h[3]), int(h[4]), X, L, [id], sub, mins, f'{h[6]}|{id}')]
        tous = [c for c in ac if c in h[5]]; tour = RANG.get(id, 0); RANG[id] = tour + 2
        possibles = [tous[(tour + j) % len(tous)] for j in range(min(2, len(tous)))] if tous else []  # deux accords par façon, à tour de rôle
        for c in possibles:
            sf, ei, ta, pre, cle = ACC[c]
            kw.append(fabriquer(f'{f}-{id}-{cle}', nom(h[1], n) + ' ' + sf, 'plat', 4 if f != 'cake' else 6, int(h[3]) + 5, int(h[4]), X, L, [id, PR[c]], sub, mins, f'{h[6]}|{id}|{cle}', pre, ta, ei))
        if f in ('roti', 'puree', 'frites', 'poelee', 'gratin', 'velouteg') and kw[0]: kw[0]['basique'] = 1
        OUT += [reperes(k, 'tarte-legume' if f == 'tarte' else VAR.get((f, id), f)) for k in kw if k]
# --- viandes, poissons, œufs, tofu
FP = {**facons('facons-proteines-1.txt', 5), **facons('facons-proteines-2.txt', 5)}; FP = {sl(k): v for k, v in FP.items()}
for v in lignes('proteines.txt'):
    if len(v) != 9: err.append('protéine ' + v[0] + ' ' + str(len(v))); continue
    id, a, q, cut, s, m, fam, fs, en = v; n = N(a); s, m = int(s), int(m); qn, u = q.split()
    if id not in ING: err.append('inconnu ' + id); continue
    for f in fs.split():
        f = sl(f)
        if f not in FP: err.append(f'façon {f} inconnue ({id})'); continue
        h, I, L = FP[f]
        court = fam in ('poisson', 'crustace', 'mollusque')
        mins = {'S': s, 'S5': s + (2 if court else 4), 'M': m, 'ML': max(m, 120) if id in ('boeuf-a-braiser', 'echine-de-porc') else m}
        L2 = L
        if court: L2 = [re.sub(r'bouillir (15|18|20|25|30) (Mijoter)', f'bouillir {m} \\2', l) for l in L]
        X = [[id, float(qn), u] if i[0] == 'X' else i for i in I]
        k = fabriquer(f'{f}-{id}', nom(h[1], n), 'plat', 4, int(h[2]), int(h[3]), X, L2, [id], {'X': id, 'le': a, 'CUT': cut, 'n': n}, mins, f'{h[4]}|{id}')
        if k: OUT.append(reperes(k, f))
        else: print('doublon ingrédient', f, id)
# --- fruits et chocolat
FF = facons('facons-fruits.txt', 7)
SUCRE = {('tarte', 'rhubarbe'): 150, ('compote', 'rhubarbe'): 130, ('muffins', 'rhubarbe'): 150, ('moelleux', 'rhubarbe'): 150, ('yaourt', 'rhubarbe'): 200}
SUCRE |= {('tarte', v): 90 for v in 'abricots prunes quetsches mirabelles'.split()} | {('compote', v): 60 for v in 'abricots prunes quetsches mirabelles mures'.split()}
for v in lignes('fruits.txt'):
    id, a, q, cut, fs, en = v; n = N(a); qn, _, u = q.partition(' ')
    for f in fs.split():
        if f not in FF: err.append(f'façon {f} inconnue ({id})'); continue
        h, I, L = FF['crumble_acide' if (f, id) == ('crumble', 'rhubarbe') else f]
        if (f, id) in SUCRE: I = [['sucre', SUCRE[f, id], 'g'] if i[0] == 'sucre' else i for i in I]
        def qx(c): x = float(qn) * c; x = min(x, 600) if f == 'clafoutis' and u != 'piece' else x; return [id, x if u == 'piece' else arr(x), 'piece' if u == 'piece' else 'g']
        X = [qx(i[1]) if i[0] == 'X' else i for i in I]
        k = fabriquer(f'{sl(f.replace("_k", ""))}-{id}', nom(h[1], n), h[2], int(h[3]), int(h[4]), int(h[5]), X, L, [id], {'X': id, 'le': a, 'CUT': cut, 'n': n}, {}, f'{h[6]}|{id}')
        if k: OUT.append(reperes(k, 'crumble_acide' if (f, id) == ('crumble', 'rhubarbe') else f + '-sucre' if f in ('crumble', 'clafoutis') else 'fruits-' + f if f in ('roti', 'gratin') else f, id))
        else: print('doublon ingrédient', f, id)
# --- plats du monde
CRU = 'Poisson cru : prends-le très frais et congèle-le d’abord 7 jours au congélateur, à cause des parasites. Déconseillé aux femmes enceintes, aux jeunes enfants et aux personnes fragiles.'
BASES = set('''Pommes de terre sautées à l’ail|Œufs brouillés crémeux|Rôti de bœuf au four|Gigot d’agneau rôti à l’ail|Rôti de dinde au four|Sole meunière|Sardines grillées au citron|Burger maison classique|Pâtes au pesto maison|Sandwich jambon-beurre|Sandwich grillé au cheddar|Purée express au fromage|Frites surgelées au four bien croustillantes|Crêpes au sucre|Gâteau au yaourt nature|Cookies aux pépites de chocolat|Tiramisu au café|Pommes au four au miel|Radis au beurre et à la fleur de sel|Pain à la banane|Pain maison en cocotte|Pâte à pizza maison|Galettes de sarrasin maison|Edamame à la fleur de sel'''.split('|'))
for b in R('monde.txt').split('\n@')[1:] + R('entrees.txt').split('\n@')[1:] + [b for f in ('complement-1.txt','complement-2.txt','complement-3.txt','complement-4.txt','tiktok.txt','tiktok-2.txt','nouveautes.txt','pays-afrique.txt','pays-asie.txt','pays-ameriques.txt','pays-europe.txt','pays-petits.txt','desserts-2.txt','plats-2.txt','entrees-2.txt','desserts-3.txt','tiktok-3.txt','encore-1.txt','encore-2.txt','encore-3.txt','encore-4.txt','variantes-1.txt','variantes-2.txt','variantes-3.txt','variantes-4.txt','variantes-5.txt','variantes-6.txt','variantes-7.txt') for b in R(f).split('\n@')[1:]] + [('B', b) for b in R('basiques.txt').split('\n@')[1:]]:
    basique = isinstance(b, tuple); b = b[1] if basique else b
    L = b.strip().split('\n'); h = L[0].split('|')
    if len(h) != 7: err.append('monde ' + L[0]); continue
    I = ings(L[1]); I2 = [list(i) for i in I]
    k = fabriquer(sl(h[0]), h[0], h[1], int(h[2]), int(h[4]), int(h[5]), I, L[2:], [], {}, {}, h[6])
    ids = [i['id'] for i in k['ingredients']]
    if re.match('Tartare de saumon|Ceviche', h[0]): k['securite'] = CRU
    if re.match('Poisson à la tahitienne|Poke bowl|Makis|Chirashi|Poisson cru mariné', h[0]): k['securite'] = CRU
    if h[0].startswith('Huîtres nature'): k['securite'] = 'Huîtres crues : achetées vivantes, gardées au frigo et mangées le jour même. Déconseillées aux femmes enceintes, aux jeunes enfants et aux personnes fragiles.'
    if h[0].startswith('California'): k['securite'] = 'Surimi du rayon frais : garde les rolls au frigo et mange-les le jour même.'
    if h[0].startswith(('Sashimi', 'Sushi burger', 'Saumon gravlax', 'Tataki de thon', 'Thon mi-cuit', 'Tartare de saumon')): k['securite'] = CRU
    if 'Tartare de bœuf' in h[0]: k['securite'] = 'Viande crue : demande au boucher un morceau pour tartare et mange-le aussitôt. Déconseillé aux femmes enceintes, aux jeunes enfants et aux personnes fragiles.'
    if h[0].startswith('Bulots mayonnaise'): k['securite'] += ' Mayonnaise à l’œuf cru : déconseillée aux femmes enceintes, aux jeunes enfants et aux personnes fragiles.'
    if h[1] == 'entree' and set(ids) & {'foie-gras','rillettes','pate-de-campagne','coppa','viande-des-grisons','saucisson','truite-fumee','tarama','oeufs-de-lump','oeufs-de-saumon','caviar','surimi'}: k['securite'] = 'Produit froid du rayon frais : garde-le au frigo et respecte la date. Déconseillé aux femmes enceintes et aux personnes fragiles.'
    if set(ids) & {'mont-d-or'}: k['securite'] = 'Mont d’or au lait cru : déconseillé aux femmes enceintes, aux jeunes enfants et aux personnes fragiles.'
    if 'carpaccio-de-boeuf' in ids: k['securite'] = 'Viande crue : garde-la au frigo jusqu’au dernier moment et mange-la le jour même. Déconseillée aux femmes enceintes, aux jeunes enfants et aux personnes fragiles.'
    if 'saumon-fume' in ids and h[1] == 'entree': k['securite'] = 'Saumon fumé : déconseillé aux femmes enceintes et aux personnes fragiles.'
    for p in h[3].split():
        x = p if p in ids else next((i for i in ids if ING[i].get('vaut') == p), None)
        if x: k['principal'].append(x)
        elif not k['principal']: err.append(f'{h[0]} : principal {p}')
    if basique or h[0] in BASES: k['basique'] = 1
    if h[0].startswith(('Œufs à la coque', 'Œufs mollets', 'Œufs au plat', 'Œufs bénédicte', 'Œuf parfait', 'Œufs en meurette', 'Œufs turcs')): k['securite'] = 'Jaune coulant : prends des œufs très frais. Déconseillé aux femmes enceintes, aux jeunes enfants et aux personnes fragiles, qui cuisent aussi le jaune.'
    OUT.append(reperes(k, k['id']))
for f in set(REP) - SERVIS: err.append('sources jamais utilisées ' + f)
vus = {}; F2 = []
for r in OUT:
    if r['id'] in vus: err.append('id en double ' + r['id'])
    vus[r['id']] = 1
DEJA = {sl(x['nom']) for x in json.load(open(f'{D}/../src/data/recettes.json'))}
OUT = [r for r in OUT if sl(r['nom']) not in DEJA]
FOND = {'pates','spaghetti','tagliatelles','linguine','penne','macaronis','coquillettes','cannellonis','lasagnes','riz-risotto','riz-rond','nouilles-chinoises','nouilles-de-riz','ramen','vermicelles-de-riz','gnocchis','semoule','boulgour','pois-chiches','haricots-rouges','haricots-noirs','haricots-blancs','lentilles-corail','lentilles-vertes','boeuf-hache','pomme-de-terre','pate-a-pizza','riz-basmati','riz','riz-thai'}
for r in OUT:
    q = {i['id']: i['q'] for i in r['ingredients'] if i['u'] == 'g' or i['id'] in ('pate-a-pizza',)}
    for i in sorted(FOND & set(q)):
        cote = i in ('riz', 'riz-basmati', 'riz-thai', 'semoule') and not re.search('riz|Riz|Couscous|Paella|Taboulé|Biryani', r['nom'])
        if i not in r['principal'] and not cote and r['type'] == 'plat': r['principal'].append(i)
    if r['type'] == 'plat' and any(i['id'] == 'oeuf' and i['q'] >= 4 for i in r['ingredients']) and 'oeuf' not in r['principal']: r['principal'].append('oeuf')
nv = {}
for r in OUT: nv.setdefault(sl(r['nom']), []).append(r['id'])
dbl = {k: v for k, v in nv.items() if len(v) > 1}
if dbl: print('noms en double', dbl)
if __name__ == '__main__':
    from collections import Counter
    for e, c in Counter(err).most_common(60): print('!', e)
    json.dump({r['id']: [r.pop('en'), r['nom']] for r in OUT}, open('/tmp/en.json', 'w'), ensure_ascii=False)
    json.dump(OUT, open(f'{D}/../src/data/plats.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    c = Counter(p for r in OUT for p in r['principal'])
    print(len(OUT), 'plats,', len(err), 'erreurs', Counter(r['type'] for r in OUT)); print(c.most_common(70))
