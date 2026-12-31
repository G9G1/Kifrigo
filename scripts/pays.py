#!/usr/bin/env python3
"""Lit scripts/pays.txt et écrit src/data/origines.json : les plats typiques de chaque pays, et le motif des plats « dans le même esprit »."""
import json, pathlib, re, sys
R = pathlib.Path(__file__).resolve().parent.parent
J = lambda f: json.loads((R / 'src/data' / f).read_text())
ids = {}
for x in J('recettes.json') + J('plats.json') + J('videos.json'): ids.setdefault(x['nom'], []).append(x['id'])
pays, plats, esprit, erreurs = {p['code'] for p in J('pays.json')}, {}, {}, []
for n, l in enumerate((R / 'scripts/pays.txt').read_text().splitlines(), 1):
    if not l.strip() or l[0] == '#': continue
    codes, reste = l.lstrip('~').split(': ', 1)
    for c in codes.split(','):
        if c not in pays: erreurs.append(f'ligne {n} : pays inconnu « {c} »')
        if l[0] == '~':
            re.compile(reste); esprit[c] = f'{esprit[c]}|{reste}' if c in esprit else reste
            continue
        for nom in reste.split(' | '):
            if nom not in ids: erreurs.append(f'ligne {n} : plat inconnu « {nom} »'); continue
            plats.setdefault(c, []).extend(i for i in ids[nom] if i not in plats.get(c, []))
if erreurs: sys.exit('\n'.join(erreurs))
(R / 'src/data/origines.json').write_text('{"plats":{\n' + ',\n'.join(f'"{c}":{json.dumps(v)}' for c, v in sorted(plats.items())) + '\n},"esprit":' + json.dumps(esprit, ensure_ascii=False, sort_keys=True, indent=0) + '}\n')
print(f'{len(plats)} pays avec des plats sur {len(pays)}, {len({i for v in plats.values() for i in v})} plats classés, 0 erreur')
