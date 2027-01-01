"""Calories, protéines, glucides et lipides de chaque ingrédient : scripts/nutrition/aliments.txt -> src/data/nutrition.json.
Valeurs pour 100 g de la table Ciqual 2025 de l'Anses (Licence Ouverte), recopiées dans scripts/nutrition/ciqual.tsv.
  python3 scripts/nutrition.py
Une ligne d'aliments.txt : id | code Ciqual, ou « =kcal/protéines/glucides/lipides » si l'aliment n'y est pas | p=poids d'une pièce (g) | m=part mangeable | d=grammes par ml"""
import json, os, sys
D = os.path.dirname(os.path.abspath(__file__)); N = f'{D}/nutrition/'; DATA = f'{D}/../src/data/'
C = {}
for l in open(N + 'ciqual.tsv', encoding='utf-8'):
    c, nom, *v = l.rstrip('\n').split('\t'); C[c] = [float(x) if x else 0 for x in v]
T, err = {}, []
for l in open(N + 'aliments.txt', encoding='utf-8'):
    l = l.split('#')[0].strip()
    if not l: continue
    i, v, *o = [x.strip() for x in l.split('|')]; o = dict(x.split('=') for x in o if x)
    if v[0] == '=': k = [float(x) for x in v[1:].split('/')]
    elif v in C: k = C[v]
    else: err.append(f'{i} : code {v} inconnu'); continue
    T[i] = [round(x, 1) for x in k] + [float(o.get('p', 0)), float(o.get('m', 1)), float(o.get('d', 1))]
J = lambda f: json.load(open(DATA + f, encoding='utf-8'))
ing = J('ingredients.json'); q = J('quantites-videos.json')
for r in J('plats.json') + J('recettes.json') + list(q.values() if isinstance(q, dict) else q):
    for x in r['ingredients']:
        if x['id'] not in T: err.append(f"{x['id']} : pas de valeurs ({r.get('nom', '')})")
        elif x['u'] == 'piece' and not T[x['id']][4] and T[x['id']][0]: err.append(f"{x['id']} : compté à la pièce, sans poids")
err += [f'{i} : ingrédient inconnu' for i in T if i not in ing]
if err: sys.exit('\n'.join(sorted(set(err))))
nb = lambda x: int(x) if x == int(x) else x
json.dump({i: [nb(x) for x in (v if v[6] != 1 else v[:6] if v[5] != 1 else v[:5] if v[4] else v[:4])] for i, v in sorted(T.items())}, open(DATA + 'nutrition.json', 'w', encoding='utf-8'), separators=(',', ':'))
print(len(T), 'aliments')
