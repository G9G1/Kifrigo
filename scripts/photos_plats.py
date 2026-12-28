"""Photos des plats composés. Réserves et choix à l’œil dans scripts/photos-choix.txt, crédits dans scripts/photos-belles.txt et photos-table.json.
Un plat sans bonne photo à lui prend celle d’un plat semblable, et la fiche le dit. Produit src/data/photos-plats.json."""
import json, hashlib, html, re, collections, urllib.parse as U
J = lambda f: json.load(open('src/data/' + f))
plats = J('plats.json'); ids = {p['id']: p for p in plats}
ACC = 'chevre lardons bleu feta noix reblochon saumon poulet jambon comte chorizo crevettes curry'.split()
def base(i):
    for a in ACC:
        if i.endswith('-' + a) and i[:-len(a) - 1] in ids: return i[:-len(a) - 1]
def photo(t, a, lic, w):
    w = int(w); a = html.unescape(re.sub(r"\s*\(Kolforn\).*|^No machine-readable author provided\. | assumed.*|^File:Zupa nic.jpg: ", '', a)).strip() or 'auteur indiqué sur la page'
    n = t.replace(' ', '_'); m = hashlib.md5(n.encode()).hexdigest(); q = U.quote(n, safe="(),!'*:;@$-_."); d = f'{m[0]}/{m[:2]}/{q}'
    b = 'https://upload.wikimedia.org/wikipedia/commons/'
    ext = '.png' if t.lower().endswith('.png') else '.jpg'
    fin = 'thumbnail' + ext if len(n.encode()) > 160 else q
    url = lambda x: b + d if w <= x else f'{b}thumb/{d}/{x}px-{fin}'
    page = 'https://commons.wikimedia.org/wiki/File:' + q
    if lic == 'CC0': nom, lu = 'CC0', 'https://creativecommons.org/publicdomain/zero/1.0/'
    elif lic == 'Public domain': nom, lu = 'domaine public', page
    else:
        x = re.fullmatch(r'CC (BY(?:-SA)?) ([\d.]+)(?: (\w\w))?', lic); assert x, lic
        nom, lu = lic, f"https://creativecommons.org/licenses/{x[1].lower()}/{x[2]}/" + (x[3] + '/' if x[3] else '')
    return dict(petite=url(500), grande=url(960), immense=url(1280), auteur=a, licence=nom, licenceUrl=lu, page=page, source='Wikimedia Commons')
table0 = json.load(open('scripts/photos-table.json')); choix = open('scripts/photos-choix.txt').read()
sect = lambda n: re.search(r'^\[' + n + r'\]\n(.*?)(?=^\[|\Z)', choix, re.S | re.M)[1]
belles = {l.split('|')[0]: photo(*l.split('|')[1:]) | ({'xl': 1} if int(l.split('|')[-1]) > 1920 else {}) for l in open('scripts/photos-belles.txt').read().strip().split('\n')}
recettes, videos, pv = J('recettes.json'), J('videos.json'), J('photos-videos.json')
def ref(r):
    if r in belles: return belles[r]
    k, n = r[0], int(r[1:])
    return {**table0['photos'][n], 'source': 'Wikimedia Commons'} if k == 'P' else recettes[n]['photo'] if k == 'R' else pv[videos[n]['id']]
reserves = {l.split(':')[0]: l.split(':')[1].split() for l in sect('reserves').strip().split('\n')}
fixes = dict(x.split('=') for x in sect('plats').split()); moches = {int(x) for x in sect('moches').split()}
assert not [k for k in fixes if k not in ids], [k for k in fixes if k not in ids]
seuls = {x.split(':')[0]: x.split(':')[1].split(',') for l in sect('seuls').split('\n') if not l.startswith('#') for x in l.split()}
proches = dict(x.split('=') for x in sect('proches').split()); assert not [k for k in proches if k not in ids], [k for k in proches if k not in ids]
ORANGE = 'butternut potimarron potiron carotte patates-douces patisson'.split(); ROUGE = 'tomate poivron betterave'.split()
VERT = 'courgette brocoli epinards blettes poireaux asperges haricots-verts petits-pois feves pois-gourmands chou-vert chou-kale chou-romanesco artichauts pak-choi'.split()
SMOOTH = {'r': 'fraises framboises pasteque', 'm': 'mures myrtilles cerises prunes quetsches raisin', 'v': 'kiwis poires pomme'}
FACON = [l.split(' = ') for l in """
gratin(c|-pates)?|endives = gratin
gratin-thon|coquillettes = pates
cake = cakesale
poelee|braise = poelee
crumble = crumblesale
tarte = tartef
pates.*|ragu = pates
puree|saucisse-puree = puree
roti|steak-l|parmi|farci|caviar = roti
curry.*|colombo|mafe|massaman|tikka|butter|cacahuete|boulettes-coco|moules-curry|keema|yassa|rougail = curry
galettes.*|okonomiyaki = galettes
risotto.* = risotto
wok|nouilles-h|padthai|noix-cajou|oignons|loc-lac|aigre-doux|sesame|teriyaki|citronnelle|caramel = wok
souffle = souffle
quiche.*|flan|clafoutis = quiche
rizsaute|riz-.*|poivrons-h = riz
quesadilla = quesadilla
croque|melt = croque
lasagnes.*|moussaka|cannelloni = lasagnes
dahl = dahl
couscous.* = couscous
pizza|flammekueche = pizza
tajine.* = tajine
parmentier.* = parmentier
salade-r = rapee
salade.*|saladea|bibimbap = salade
chakchouka|cocotte-o|tomate-feta = chakchouka
papillote|tomates-four|epinards-p|creme-citron|croute|poireaux-p|plancha|amandes|boursin|miel-moutarde|chorizo-p|armoricaine = poisson
frites|fishchips = frites
brick|empanadas = brick
gnocchi = gnocchi
houmous|rillettes = houmous
chili = chili
omelette = omelette
tempura = tempura
fajitas = fajitas
croquettes = croquettes
champi|stroganoff|blanquette|paprika = creme
basquaise|tomate-olives|goulash|bourguignon|biere|daube|carottes|marengo|navarin|chasseur|cidre|pot-au-feu|potee|lentilles|moutarde.* = sauce
charcutiere|poele-entier|pommes-cidre|pulled = grill
wrap.*|pitas = wrap
milanaise|cordon|nuggets|citron-poele = panure
brochettes.*|kefta = brochettes
bowl = bowl
tacos.* = tacos
paella = paella
burger.*|smash = burger
citron-four = poulet
boulettes.* = boulettes
ail-persil = crevettes
soupe-p|nouilles-soupe = soupen
tomates-froides = salade
pdt-farcies = roti
pesto = pates
magret.* = grill
moules.*|marinieres = moules
calamars.* = calamars
""".strip().split('\n')]
SUCRE = [l.split(' = ') for l in """
crumble(-acide)? = crumble
tarte|tatin = tarte
gratin|clafoutis = clafoutis
muffins = muffins
moelleux|yaourt = gateau
verrine = verrine
porridge = porridge
tiramisu = tiramisu
panna = panna
cheesecake = cheesecake
pancakes = pancakes
crepes = crepes
perdu = perdu
glace = glace
compote = compote
salade = saladef
roti|poele = fruitsrotis
beignets|chaussons = beignets
milkshake = smoothier
.*-c|mousse.*|truffes|ganache = chocolat
""".strip().split('\n')]
def reserve(p):
    m = p['principal'][0]; f = p['id'].split('-' + m)[0] if '-' + m in p['id'] else p['id']; sale = p['type'] == 'plat'
    if f == 'velouteg' or f == 'gaspacho': return 'soupe' + ('o' if m in ORANGE else 'r' if m in ROUGE else 'v' if m in VERT else 'b')
    if f == 'smoothie': return 'smoothie' + next((k for k, l in SMOOTH.items() if m in l.split()), 'o')
    fruit = J_ING[m]['rayon'] == 'Fruits' and not sale
    for motif, r in (FACON if sale else SUCRE):
        if re.fullmatch(motif, f):
            if r == 'poisson' and m in ('blanc-poulet', 'escalope-de-dinde', 'filet-mignon-de-porc', 'tofu', 'seitan'): return 'creme' if m not in ('filet-mignon-de-porc',) else 'porc'
            if r == 'poisson' and m in ('crevettes', 'gambas'): return 'crevettes'
            if r in ('sauce', 'poisson', 'grill') and m == 'thon-frais': return 'thon'
            if r == 'tacos' and f == 'tacos-p': return 'fishtacos'
            if r == 'sauce' and m in ('filet-mignon-de-porc', 'echine-de-porc', 'cotes-de-porc'): return 'porc'
            if r == 'wok' and m in ('filet-mignon-de-porc', 'echine-de-porc') and f != 'wok': return 'porc'
            return r
    return None
J_ING = J('ingredients.json'); usage = collections.Counter(); parAliment = collections.Counter(); out = {}; manque = []
def prendre(i, r):
    m = ids[i]['principal'][0]
    def cout(k):
        x = int(k[1:]) if k[0] == 'P' and k[1:].isdigit() else None
        sien = x is not None and any(ids[q]['principal'][0] == m for q in par_photo[x])
        return (parAliment[m, k], 0 if sien else 1, usage[k])
    b0 = base(i); x = table0['plats'].get(b0) if b0 else None
    if x and len(x) == 1 and x[0] not in moches: r = [f'P{x[0]}'] + [k for k in r if k != f'P{x[0]}']
    r = [k for k in r if m in seuls.get(k, [m])] or r
    k = min(r, key=cout); usage[k] += 1; parAliment[m, k] += 1; return ref(k)
par_photo = collections.defaultdict(list)
for i, x in table0['plats'].items(): par_photo[x[0]].append(i)
for i, p in ids.items():
    x = table0['plats'].get(i)
    if i in fixes: out[i] = ref(fixes[i]); continue
    if x and len(x) == 1 and x[0] not in moches: out[i] = {**table0['photos'][x[0]], 'source': 'Wikimedia Commons'}; continue
    r = reserve(p)
    if i in proches: continue
    if r: out[i] = prendre(i, reserves[r]) | {'semblable': 1}
    elif x and x[0] not in moches: out[i] = {**table0['photos'][x[0]], 'source': 'Wikimedia Commons'}
    elif not x: print('SANS PHOTO', i)
    else: manque.append(i); out[i] = {**table0['photos'][x[0]], 'source': 'Wikimedia Commons'}
# Plats dont la photo ressemble beaucoup sans être exacte, choisis à l'œil ; « @ » reprend la photo d'un autre plat.
for i, k in proches.items(): out[i] = {**(out[k[1:]] if k[0] == '@' else ref(k)), 'semblable': 1}
print('gardées faute de mieux :', len(manque), [ids[i]['nom'] for i in manque])
autres = {}
for x in re.split(r'[|\n]', sect('videos').strip()):
    nom, k = x.split('='); v = [v['id'] for v in videos if v['nom'] == nom] or [r['id'] for r in recettes if r['nom'] == nom]; assert v, nom
    autres[v[0]] = ref(k)
# Table des photos, puis pour chaque plat : numéro de photo, et 1 si la photo montre un plat semblable. « autres » : vidéos et recettes dont la photo change.
vedettes = {belles[k]['page'] for k in belles if k[0] == 'U' or (k[0] == 'E' and int(k[1:]) < 171) or (k[0] == 'N' and int(k[1:]) < 100)}
table, rang, plan = [], {}, {}
def numero(p):
    if p['page'] not in rang:
        rang[p['page']] = len(table); q = {k: v for k, v in p.items() if k not in ('semblable', 'source', 'de', 'aliment')}
        table.append(q | ({'vedette': 1} if p['page'] in vedettes else {}))
    return rang[p['page']]
for i, p in out.items(): plan[i] = [numero(p)] + ([1] if 'semblable' in p else [])
json.dump({'photos': table, 'plats': plan, 'autres': {k: numero(p) for k, p in autres.items()}, }, open('src/data/photos-plats.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(table), 'photos,', sum(len(x) == 1 for x in plan.values()), 'propres,', sum(len(x) == 2 for x in plan.values()), 'semblables ; réemploi maximal', usage.most_common(5))
