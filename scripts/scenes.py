"""Associe à chaque étape les gestes dessinés, dans l'ordre : scène | légende | aliments montrés."""
import json
S='''
pates-carbonara
separer|Garde des jaunes|oeuf ; verser|Ajoute le parmesan|parmesan ; fouetter|Fouette|
bouillir|Eau bouillante|sel ; bouillir|Verse les pâtes|pates
poele|Fais dorer|lardons
egoutter|Égoutte|pates ; poele|Réunis hors du feu|pates,lardons ; melanger|Remue avec la sauce|pates
pates-bolognaise
couper|Hache|oignon,carotte,celeri,ail
cocotte|Fais suer|oignon,carotte,celeri
cocotte|Émiette la viande|boeuf-hache
verser|Ajoute les tomates|tomates-concassees,laurier ; mijoter|Laisse mijoter|
bouillir|Cuis les pâtes|pates
egoutter|Égoutte|pates ; parsemer|Parsème|parmesan
pasta-e-fagioli
couper|Coupe en dés|oignon,carotte,celeri,ail
cocotte|Fais revenir|oignon,carotte,celeri
egoutter|Rince|haricots-blancs ; ecraser|Écrase le quart|haricots-blancs ; mijoter|Laisse frémir|
bouillir|Ajoute les pâtes|pates
gouter|Goûte| ; parsemer|Parsème|parmesan
minestrone
couper|Coupe tout|carotte,courgette,celeri,pomme-de-terre
cocotte|Fais revenir|oignon,carotte,celeri
verser|Ajoute les légumes|pomme-de-terre,haricots-verts,courgette ; mijoter|Laisse mijoter|
bouillir|Pâtes et haricots|pates,haricots-blancs
gouter|Goûte| ; parsemer|Parsème|parmesan
chili-con-carne
couper|Coupe|oignon,poivron,ail
cocotte|Fais revenir|oignon,poivron,ail
cocotte|Émiette la viande|boeuf-hache ; parsemerpot|Ajoute les épices|piment
verser|Verse les tomates|tomates-concassees ; mijoter|Laisse mijoter|
egoutter|Rince|haricots-rouges ; bouillir|Ajoute-les|haricots-rouges
bouillir|Cuis le riz|riz
egoutter|Égoutte le riz|riz ; servir|Sers|
quiche-lorraine
prechauffer|Allume le four|
foncer|Pose la pâte| ; piquer|Pique le fond|
poele|Fais dorer|lardons ; egoutter|Égoutte|lardons
casser|Casse les œufs| ; verser|Crème et lait|creme,lait ; fouetter|Fouette|
verserplat|Garnis|lardons ; enfourner|Enfourne|
refroidir|Laisse tiédir|
gratin-dauphinois
prechauffer|Allume le four|
eplucher|Épluche|pomme-de-terre ; couper|Fais des rondelles|pomme-de-terre
bouillir|Fais frémir|pomme-de-terre,lait
frotter|Frotte à l’ail|ail ; verserplat|Verse dans le plat|pomme-de-terre,beurre
enfourner|Enfourne|
hachis-parmentier
eplucher|Épluche|pomme-de-terre ; couper|Coupe|pomme-de-terre ; bouillir|Fais cuire|pomme-de-terre
couper|Émince|oignon,ail ; poele|Cuis la viande|oignon,boeuf-hache
prechauffer|Allume le four|
egoutter|Égoutte|pomme-de-terre ; ecraser|Écrase|beurre,lait
verserplat|Viande, puis purée|boeuf-hache,pomme-de-terre ; parsemer|Fromage|fromage-rape ; enfourner|Enfourne|
ratatouille
couper|Coupe en morceaux|aubergine,courgette,poivron,tomate
cocotte|Fais revenir|oignon,poivron
cocotte|Ajoute l’aubergine|aubergine
verser|Ajoute le reste|courgette,tomate,ail ; mijoter|Laisse mijoter|
servir|Sers|
poulet-basquaise
couper|Coupe|poivron,oignon,ail
cocotte|Dore le poulet|cuisse-poulet ; reserver|Mets de côté|cuisse-poulet
cocotte|Fais fondre|oignon,poivron,ail
verser|Tomates et poulet|tomates-concassees,cuisse-poulet ; mijoter|Laisse mijoter|
bouillir|Cuis le riz|riz
piquerviande|Pique près de l’os|cuisse-poulet ; servir|Sers|
curry-poulet-coco
couper|Coupe|oignon,ail,blanc-poulet
poele|Fais dorer|oignon,blanc-poulet
parsemerpot|Ajoute les épices|gingembre,curry ; poele|Remue|blanc-poulet
verser|Lait de coco|lait-coco ; mijoter|Laisse mijoter|
bouillir|Cuis le riz|riz
couperviande|Vérifie à cœur|blanc-poulet ; servir|Sers|
risotto-champignons
couper|Émince|champignon,oignon,ail ; bouillir|Bouillon chaud|bouillon
poele|Fais sauter|champignon,ail ; reserver|Mets de côté|champignon
poele|Nacre le riz|oignon,riz-risotto
louche|Une louche| ; melanger|Remue|riz-risotto
verser|Beurre et fromage|beurre,parmesan,champignon ; melanger|Mélange|
shakshuka
couper|Coupe|oignon,poivron,ail
poele|Fais revenir|oignon,poivron
verser|Épices et tomates|ail,tomates-concassees ; mijoter|Laisse épaissir|
pocher|Casse les œufs dedans|oeuf ; mijoterpoele|Couvre|
servir|À table|
mousse-chocolat
bain|Fais fondre|chocolat-noir ; refroidir|Laisse tiédir|chocolat-noir
separer|Sépare les œufs| ; jaune|Ajoute les jaunes| ; spatule|Mélange|
neige|Bats les blancs| ; parsemerbol|Ajoute le sucre|sucre ; pointe|La pointe tient|
blancs|Ajoute les blancs| ; spatule|Mélange de bas en haut|
ramequins|Remplis| ; frigo|Au frais 4 h|
tarte-pommes
prechauffer|Allume le four|
foncer|Pose la pâte| ; piquer|Pique| ; etaler|Étale la compote|
eplucher|Épluche|pomme ; couper|Fais des lamelles|pomme
rosace|Range en rosace| ; parsemer|Sucre et beurre|sucre,beurre
enfourner|Enfourne|
fondant-chocolat
prechauffer|Allume le four|
bain|Fais fondre|chocolat-noir,beurre ; refroidir|Laisse tiédir|chocolat-noir
casser|Casse les œufs| ; verser|Ajoute le sucre|sucre ; fouetter|Fais mousser|
versechoco|Verse le chocolat| ; parsemerbol|Ajoute la farine|farine ; moule|Dans le moule|chocolat-noir
enfourner|Enfourne|
refroidir|Laisse reposer|
tiramisu
cafe|Fais le café, puis laisse refroidir|
separer|Sépare les œufs| ; fouetter|Jaunes et sucre|sucre ; verser|Mascarpone|mascarpone
neige|Monte les blancs| ; blancs|Ajoute-les|mascarpone ; spatule|Mélange doucement|mascarpone
tremper|Trempe vite| ; couches|Biscuits, crème|
frigo|Au frais 6 h|
parsemer|Saupoudre|cacao
crepes
verser|Farine et sucre|farine,sucre ; casser|Ajoute les œufs| ; fouetter|Verse le lait en fouettant|lait
fondre|Fais fondre|beurre ; fouetter|Mélange à la pâte|
repos|Laisse reposer|
louche|Une louche| ; crepe|Retourne|
gateau-yaourt
prechauffer|Allume le four|
verser|Yaourt et sucre|yaourt,sucre ; casser|Un œuf à la fois| ; fouetter|Fouette|
parsemerbol|Farine et levure|farine ; melanger|Mélange|
moule|Dans le moule| ; enfourner|Enfourne|
refroidir|Laisse tiédir|
cookies
verser|Beurre mou et sucre|beurre,sucre-roux ; casser|Ajoute l’œuf| ; melanger|Mélange|
parsemerbol|Farine et levure|farine ; verser|Pépites|pepites-chocolat ; melanger|Mélange|
frigo|Au frais 30 min|
prechauffer|Allume le four|
boules|Forme des boules| ; enfourner|Enfourne|
'''
p='src/data/recettes.json';d=json.load(open(p));ing=json.load(open('src/data/ingredients.json'))
L=[l for l in S.strip().split('\n')];i=0;vues=set()
for r in d:
    assert L[i]==r['id'],(L[i],r['id']);i+=1
    for e in r['etapes']:
        out=[]
        for x in L[i].split(' ; '):
            s,c,a=x.split('|');a=[k for k in a.split(',') if k];assert all(k in ing for k in a),x
            out.append(dict(scene=s,mot=c,aliments=a));vues.add(s)
        assert e.get('geste')!='four' or e.get('minuteur') is None or any(o['scene']=='enfourner' for o in out),(r['id'],e['titre'])
        e['scenes']=out;i+=1
        if e.get('autrement'): e['autrement']['scenes']=[dict(scene='micro',mot='Chauffe un peu',aliments=['chocolat-noir'] if r['id']!='crepes' else ['beurre']),dict(scene='melanger',mot='Remue et recommence' if r['id']!='crepes' else 'Incorpore à la pâte',aliments=['chocolat-noir'] if r['id']!='crepes' else [])]
assert i==len(L)
json.dump(d,open(p,'w'),ensure_ascii=False,indent=1);print(len(vues),sorted(vues))
