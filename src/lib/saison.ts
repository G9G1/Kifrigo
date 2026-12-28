/** Fruits et légumes de saison en France, mois par mois (0 = janvier). */
const M: string[] = [
  'poireaux butternut endives panais chou-vert celeri-rave topinambours carotte betterave epinards oranges poires kiwis pomme',
  'poireaux endives panais chou-vert navets celeri-rave topinambours carotte epinards betterave oranges kiwis pomme poires',
  'poireaux epinards endives navets carotte blettes chou-fleur radis betterave oranges kiwis pomme',
  'asperges epinards radis blettes poireaux carotte petits-pois chou-fleur rhubarbe fraises',
  'asperges petits-pois feves radis artichauts epinards courgette fraises rhubarbe cerises',
  'courgette aubergine haricots-verts petits-pois concombre tomate artichauts fraises cerises abricots framboises melon',
  'tomate courgette aubergine poivron haricots-verts concombre mais abricots peches melon framboises nectarines pasteque',
  'tomate courgette aubergine poivron haricots-verts concombre mais peches melon prunes mirabelles figues myrtilles mures',
  'tomate courgette aubergine poivron potimarron brocoli mais figues raisin prunes quetsches poires pomme mures',
  'potimarron butternut potiron champignon cepes brocoli poireaux chou-fleur chataignes raisin poires pomme coings',
  'butternut potimarron poireaux champignon chou-vert chou-fleur endives panais carotte topinambours poires pomme kiwis clementines',
  'butternut poireaux endives panais chou-vert celeri-rave topinambours choux-de-bruxelles carotte betterave clementines oranges poires kiwis pomme',
]
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre']
export const deSaison = (d = new Date()) => M[d.getMonth()].split(' ')
export const nomMois = (d = new Date()) => MOIS[d.getMonth()]
export const saisonFroide = (d = new Date()) => d.getMonth() >= 9 || d.getMonth() <= 3
/** Les plats que l'on a envie de manger en ce moment, d'après leur façon. */
export const envieDuMoment = (nom: string, froid = saisonFroide()) => (froid
  ? /velouté|soupe|minestrone|harira|gratin|parmentier|tajine|bourguignon|blanquette|navarin|goulash|curry|dahl|risotto|lasagne|chili|raclette|tartiflette|fondue|mijoté|pot-au-feu|potée|couscous/i
  : /salade|gaspacho|brochette|taboulé|wrap|grill|plancha|bowl|fraîche|tarte fine|tacos|fajitas|ratatouille/i).test(nom)
