"""Aide au passage régulier « nouvelles recettes TikTok ». La méthode est dans scripts/nouveautes/METHODE.md.
  python3 scripts/nouveautes.py produits [n]      les n produits à regarder cette fois (les moins récemment vus)
  python3 scripts/nouveautes.py connu "nom" ...   les plats déjà dans l'app qui ressemblent à ce nom
  python3 scripts/nouveautes.py date <lien> ...   la date de publication d'une vidéo TikTok, lue dans son numéro
  python3 scripts/nouveautes.py vus <produit> ... note ces produits comme regardés aujourd'hui"""
import datetime, json, os, re, sys, unicodedata
D = os.path.dirname(os.path.abspath(__file__)); DATA = f'{D}/../src/data/'; JOURNAL = f'{D}/nouveautes/journal.json'
J = lambda f: json.load(open(DATA + f, encoding='utf-8'))
sl = lambda s: re.sub(r'[^a-z0-9]+', ' ', unicodedata.normalize('NFD', s.lower().replace('œ', 'oe')).encode('ascii', 'ignore').decode()).strip()
VIDES = set('de du des d l la le les a au aux et en avec un une facon maison recette'.split())
mots = lambda s: {m[:-1] if len(m) > 3 and m[-1] in 'sx' else m for m in sl(s).split()} - VIDES
def journal():
    try: return json.load(open(JOURNAL, encoding='utf-8'))
    except FileNotFoundError: return {}
def produits():
    """Tout ce qui peut être le sujet d'un plat. Sel, épices, huiles ou boissons n'y sont que si un plat en parle vraiment."""
    I = J('ingredients.json'); n = {}
    for r in J('plats.json') + J('recettes.json') + J('videos.json'):
        for i in r['principal']: n[i] = n.get(i, 0) + 1
    return {i: n.get(i, 0) for i, o in I.items() if not o.get('vaut') and (i in n or o['rayon'] in ('Légumes', 'Viandes', 'Poissons', 'Fruits', 'Féculents', 'Fromages'))}, I
def main(a):
    if not a: return print(__doc__)
    if a[0] == 'produits':
        P, I = produits(); j = journal(); k = int(a[1]) if len(a) > 1 else 30
        # Jamais vus d'abord, puis les plus anciens ; à égalité, ceux qui donnent le plus de plats (les plus cuisinés).
        l = sorted(P, key=lambda i: (j.get(i, ''), -P[i], i))[:k]
        for i in l: print(f"{i}\t{I[i]['nom']}\t{P[i]} plats\t{j.get(i, 'jamais regardé')}")
        print(f'{sum(i in j for i in P)} produits déjà regardés sur {len(P)}')
    elif a[0] == 'connu':
        autres = J('tiktok.json'); L = [(r['nom'], mots(r['nom']) | mots(autres.get(r['id'], '')) | {m for i in r['principal'] for m in mots(i)}) for f in ('recettes.json', 'plats.json', 'videos.json') for r in J(f)]
        for q in a[1:]:
            m = mots(q); s = sorted(((len(m & x) / max(1, len(m)), -len(x), nom) for nom, x in L if m & x), reverse=True)[:4]
            print(f'{q} : ' + (' | '.join(f'{nom} ({round(p * 100)} %)' for p, _, nom in s) or 'rien'))
    elif a[0] == 'date':
        for u in a[1:]:
            m = re.search(r'(?:video/|^)(\d{15,20})', u)
            print(u, datetime.datetime.fromtimestamp(int(m[1]) >> 32, datetime.timezone.utc).date() if m else 'pas un lien de vidéo')
    elif a[0] == 'vus':
        P, _ = produits(); faux = [i for i in a[1:] if i not in P]
        if faux: sys.exit('produits inconnus : ' + ' '.join(faux))
        j = journal(); j.update({i: datetime.date.today().isoformat() for i in a[1:]})
        json.dump(dict(sorted(j.items())), open(JOURNAL, 'w', encoding='utf-8'), ensure_ascii=False, indent=0); print(len(a) - 1, 'produits notés')
    else: sys.exit(__doc__)
if __name__ == '__main__': main(sys.argv[1:])
