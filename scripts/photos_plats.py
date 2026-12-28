"""Photos des plats composés. Lit scripts/photos-plats.txt : clé | fichier Wikimedia Commons | auteur | licence | largeur, choisies à l'œil.
Clé = identifiant du plat de base (#1, #2 : photo pour une variante). Une variante sans photo reprend celle du plat de base, et la fiche le dit.
« a:<aliment> » = photo de l'aliment, pour les plats dont aucune photo libre ne convient. Produit src/data/photos-plats.json."""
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
pris = {r['photo']['page'] for r in J('recettes.json')} | {p['page'] for p in J('photos-videos.json').values()}
monde = json.load(open('scripts/plats/monde-requetes.json'))
lib = collections.defaultdict(list); jetees = 0
for l in open('scripts/photos-plats.txt').read().strip().split('\n'):
    k, *r = l.split('|'); p = photo(*r)
    if p['page'] in pris: jetees += 1; continue
    pris.add(p['page']); k = k.split('#')[0]; k = monde.get(k[2:], k) if k.startswith('w:') else k
    lib[k].append(p)
var = collections.defaultdict(list)
for i in ids:
    if base(i): var[base(i)].append(i)
out = {}
for i in ids:
    if base(i) or not lib[i]: continue
    out[i], *reste = lib[i]
    for v in var[i]: out[v] = reste.pop(0) if reste else out[i] | {'de': ids[i]['nom']}
inconnus = [k for k in lib if not k.startswith('a:') and k not in ids]; assert not inconnus, inconnus
noms = J('ingredients.json'); sans = collections.Counter(); tour = collections.Counter()
for i, p in ids.items():
    if i in out: continue
    k = p['principal'][0]
    l = lib['a:' + k]
    if l: out[i] = l[tour[k] % len(l)] | {'aliment': 1}; tour[k] += 1
    else: sans[k] += 1
# Table des photos, puis pour chaque plat : numéro de photo, et « de » (nom du plat de base) ou 1 (photo de l'aliment).
table, rang, plan = [], {}, {}
for i, p in out.items():
    q = {k: v for k, v in p.items() if k not in ('de', 'aliment', 'source')}
    if q['page'] not in rang: rang[q['page']] = len(table); table.append(q)
    plan[i] = [rang[q['page']]] + ([p['de']] if 'de' in p else [1] if 'aliment' in p else [])
json.dump({'photos': table, 'plats': plan}, open('src/data/photos-plats.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(table), 'photos différentes')
c = collections.Counter('variante' if 'de' in p else 'aliment' if 'aliment' in p else 'propre' for p in out.values())
print(dict(c), 'déjà utilisées ailleurs :', jetees, '| sans photo :', sum(sans.values()), len(sans)); print(sans)
