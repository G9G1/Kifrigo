"""Quantités des vidéos : scripts/quantites-videos.txt -> src/data/quantites-videos.json, ingrédients reconnus par leur nom affiché."""
import json, re, unicodedata
def n(s):
    s = s.lower().replace('œ', 'oe').replace('’', "'")
    return re.sub(r'\s+', ' ', ''.join(c for c in unicodedata.normalize('NFD', s) if not unicodedata.combining(c))).strip()
ing = json.load(open('src/data/ingredients.json')); idx = {}
for i, o in ing.items():
    for x in (*o['synonymes'], o['nom'], o['pluriel']): idx.setdefault(n(x), i)
for i, o in ing.items(): idx[n(o.get('court', o['pluriel']))] = i
V = {v['id']: v for v in json.load(open('src/data/videos.json'))}; out = {}; err = []
for l in open('scripts/quantites-videos.txt'):
    l = l.strip()
    if not l or l[0] == '#': continue
    a = l.split('|')
    if a[0] not in V: continue
    L = []
    for x in a[3].split(','):
        m = re.match(r'(.+) ([\d.]+) (g|ml|piece|cs|cc|pincee)$', x.strip()); k = m and idx.get(n(m[1]))
        if not k: err.append(f'{V[a[0]]["nom"]} : {x}'); continue
        if any(y['id'] == k for y in L): continue
        q = float(m[2]); L.append({'id': k, 'q': int(q) if q == int(q) else q, 'u': m[3]})
    o = {'portions': int(a[1].rstrip('?')), 'ingredients': L}
    if a[1][-1] == '?': o['estime'] = True
    if a[2]: o['rendement'] = a[2]
    out[a[0]] = o
print(len(out), 'vidéos avec quantités'); print('\n'.join(err))
for k, o in out.items():
    ab = [y['id'] for y in o['ingredients'] if y['id'] not in V[k]['ingredients']]
    if ab: print(V[k]['nom'], '+', ab)
json.dump(out, open('src/data/quantites-videos.json', 'w'), ensure_ascii=False, separators=(',', ':'))
