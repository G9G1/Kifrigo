import { INGREDIENTS, estType } from './donnees'
import type { Plat, TypeRecette } from './types'

type Test = RegExp | ((p: Plat) => boolean)
const rayon = (r: RegExp) => (p: Plat) => p.principal.some(i => r.test(INGREDIENTS[i].rayon))
const volaille = (p: Plat) => p.principal.some(i => /poulet|dinde|canard|cuisse|pilon|magret|poule|pintade/.test(i)) || /poulet|dinde|canard|poule |volaille/i.test(p.nom)
/**
 * Chaque type de plat, rangé par spécialité. Un plat va dans la première rubrique qui lui convient, et dans une seule :
 * la dernière recueille le reste, pour qu'aucune recette ne manque.
 */
const RUBRIQUES: Record<TypeRecette, [string, Test][]> = {
  entree: [
    ['Veloutés et soupes', /velouté|soupe|minestrone|gaspacho/i], ['À tartiner et à partager', /houmous|caviar|rillettes|tzatziki|guacamole|toast|bruschetta|pan con|camembert|terrine|biscottes|trempette|dip crémeux|feta fouettée|pain à l’ail|planche|anchoïade|tarama|^baba ganoush|^pain hérisson/i],
    ['Croustillants', /croustillan|^nems|^bourek|^arancini|^takoyaki|^pizza rolls|^pão|chips de|sticks|corn dogs|chips d|accordéon|bricks?|beignets|croquettes|accras|falafel|briouates|samoussas|gougères|rouleaux/i], ['Soufflés et œufs', /soufflé|^œufs|^tamagoyaki/i],
    ['Poisson, viande et jambon', /carpaccio de bœuf|tartare|ceviche|saumon|crevettes|jambon cru|thon|huîtres|bulots|bigorneaux|poulpe|crabe|escargots|surimi|harengs|tahitienne|grisons|roulés de dinde/i], ['Fromages et petites bouchées', /^(brie|burrata|provolone|manchego|sablés|dattes|pruneaux|champignons farcis|dolmas|edamame|asperges sauce)/i], ['Salades et crudités', () => true],
  ],
  plat: [
    ['Pains et pâtes maison', /^(pain (maison|naan)|focaccia|fougasse|socca|pâte à pizza|galettes de sarrasin maison|injeras|batbout)/i],
    ['Wraps et cornets', /\bwraps?\b|^cornets|^temaki|^burritos|^fajitas|^galette kebab|^tortilla croustillante|^galette-saucisse/i],
    ['Soupes et veloutés', /velouté|soupe (?!à l’oignon$)|soupe à l’oignon gratinée|minestrone|harira|gaspacho|\bpho\b|^bouill|^chorba|^laksa/i], ['Pizzas', /pizza|flammekueche|lahmacun|^pide|^calzone|^panzerotti/i], ['Quiches et tartes salées', /quiche|tarte|feuilleté|vol-au-vent|empanadas|chicken pot pie|flamiche|pissaladière|pastilla/i], ['Cakes, crumbles et flans salés', /cake (salé|au)|crumble|clafoutis|^flan|muffins|cookies|brioche/i],
    ['Gratins et lasagnes', /gratin|parmentier|lasagne|tartiflette|cannelloni|moussaka|brandade|raclette|^fondue|truffade|welsh|morbiflette|mont d’or|^kumpir/i], ['Pâtes et gnocchis', /pâtes|pasta|spaghetti|linguine|penne|tagliatelle|carbonara|coquillettes|gnocchi|mac and|raviol|tortellinis|bolognaise/i],
    ['Burgers, tacos et sandwichs', /burger(?! bowl)|^bao|^banh mi|sando\b|^iskender|^bokit|tacos|wrap|fajitas|quesadilla|burrito(?! bowl)|croques?\b|sandwich|pita|kebab|enchilada|toast|bagel|hot-dog|nachos|arepas|bruschetta|pan (con|bagnat)|^croissants|poutine|effiloché|panini|naans farcis|^frites chargées/i], ['Nouilles et woks', /nouilles|noodles|yakisoba|wok|pad thaï|\budon|ramen|tteokbokki|bò bún|^vermicelles/i],
    ['Currys et dahls', /^curry(?!wurst)|tandoori|dahl|tikka|masala|colombo|massaman|keema|korma|indienne|palak|aloo/i], ['Riz, risottos et bowls', /\briz\b(?! croustillante)|^gyudon|^loco moco|^bol renversé|^gimbap|^général tao|risotto|paella|biryani|jambalaya|bibimbap|bowl|omurice|makis|sushi bake|chirashi|onigiris|nasi/i],
    ['Salades', /salade|taboulé|coleslaw/i], ['Œufs et omelettes', /omelette|(?<!aux )œufs|egg bites|menemen|chakchouka|shakshuka|soufflé|tortilla esp/i],
    ['Plats mijotés', /tajine|bourguignon|goulash|daube|mijoté|blanquette|navarin|à la bière|cidre|pot-au-feu|coq au vin|poule au|chili|chasseur|marengo|basquaise|mafé|yassa|braisé|potée|couscous|choucroute|petit salé|rougail|feijoada|thieb|osso|kefta mkaouara|souris d|civet|cassoulet|matelote|poule au pot|coques|joues|korma/i],
    ['Poêlées et galettes', /poêlée|galettes/i], ['Purées, frites et pommes de terre', /purée|frites|^pommes de terre|^patates|rösti|aligot/i], ['À partager', /bricks|beignets|croquettes|houmous|caviar|accras|gougères|falafel|rillettes|camembert|rouleaux|briouates|halloumi/i],
    ['Poulet et volaille', volaille], ['Poissons et fruits de mer', rayon(/^Poissons$/)], ['Viandes', rayon(/^Viandes$/)], ['Légumes et plats végétariens', () => true],
  ],
  dessert: [
    ['Tout chocolat', /chocolat|brownie/i], ['Tiramisus et cheesecakes', /tiramisu|cheesecake/i], ['Tartes', /^tarte|^apple pie|galette des rois/i], ['Crumbles, clafoutis et flans', /crumble|clafoutis|^far |^flan/i], ['Glaces', /\bglace|mochis glacés|granité|melba|sorbet|banana split|affogato/i],
    ['Mousses, crèmes et verrines', /mousse|panna|verrine|crème|îles|riz au lait|semoule|fromage blanc|petits pots|tapioca|chantilly|œufs au lait|mont-blanc|banoffee|coulis/i], ['Fruits', /compote|poch|confit|papaye|kakis|sticky|bananes|pommes au four|figues|mangoustans|poêlé|rôti|gratin|salade|poire belle/i], ['Grandes pâtisseries', /fraisier|charlotte|pavlova|brest|feuille|opéra|forêt|strudel|galette/i], ['Gâteaux et crêpes', () => true],
  ],
  gouter: [
    ['Crêpes, gaufres et pains perdus', /crêpe|gaufre|pancake|churros|beignet|donuts|dorayaki|baghrir|msemen|perdu/i], ['Cookies et biscuits', /cookies?\b|brookies|biscuit|sablé|madeleine|financier|rochers|barres|blondies|cornes de gazelle|makrout/i], ['Banana breads et cakes', /banana bread|cake|quatre-quarts|pain d.épices|marbré|pain à la banane/i],
    ['Muffins', /muffin/i], ['Smoothies et boissons', /smoothie|milk-shake|lassi|chocolat chaud|latte|^thé |citronnade|frappé|dalgona|bubble tea|lait à la fraise|vin chaud|colada|punch|infusion|jus de|mojito|slush/i], ['Pains et brioches', /^brioche|^babka|^monkey bread|^bretzels|^croissant|pain au lait|roulés|chouquettes|pudding au pain/i], ['Confitures et douceurs', /confiture|gelée|tartiner|caramel|nougat|halva|brigadeiro|marshmallow|guimauve|macaron|meringue|mochi|physalis|dattes|energy|bonbons|pop-corn|boules d|truffes|saucisson|curd/i], ['Gâteaux et moelleux', /gâteau|moelleux|fondant|brownie/i], ['Porridges et gourmandises', () => true],
  ],
}
export const nomsRubriques = (t: TypeRecette) => RUBRIQUES[t].map(r => r[0])
export const rubriqueDe = (p: Plat, t: TypeRecette) => RUBRIQUES[t].find(([, x]) => x instanceof RegExp ? x.test(p.nom) : x(p))![0]
/** Les rubriques d'un type, chacune avec tous ses plats. */
export function ranger(l: Plat[], t: TypeRecette): [string, Plat[]][] {
  const m = new Map<string, Plat[]>(nomsRubriques(t).map(n => [n, []]))
  for (const p of l) if (estType(p, t)) m.get(rubriqueDe(p, t))!.push(p)
  return [...m].filter(x => x[1].length)
}
/** Les plats sont trop nombreux pour vingt lignes : six familles, dont le détail s'ouvre au toucher. */
export const FAMILLES_PLATS = ['Viandes et volailles', 'Poissons', 'Pâtes et riz', 'Plats au four', 'Soupes, salades et légumes', 'Sur le pouce'] as const
const FAMILLE_DE: Record<string, string> = {
  'Soupes et veloutés': 'Soupes, salades et légumes', Salades: 'Soupes, salades et légumes', 'Purées, frites et pommes de terre': 'Soupes, salades et légumes', 'Légumes et plats végétariens': 'Soupes, salades et légumes',
  'Pains et pâtes maison': 'Plats au four', Pizzas: 'Plats au four', 'Quiches et tartes salées': 'Plats au four', 'Cakes, crumbles et flans salés': 'Plats au four', 'Gratins et lasagnes': 'Plats au four',
  'Pâtes et gnocchis': 'Pâtes et riz', 'Nouilles et woks': 'Pâtes et riz', 'Riz, risottos et bowls': 'Pâtes et riz',
  'Wraps et cornets': 'Sur le pouce', 'Burgers, tacos et sandwichs': 'Sur le pouce', 'Œufs et omelettes': 'Sur le pouce', 'À partager': 'Sur le pouce',
  'Poulet et volaille': 'Viandes et volailles', Viandes: 'Viandes et volailles', 'Poissons et fruits de mer': 'Poissons',
}
/** Un curry, un mijoté ou une poêlée va avec sa viande ou son poisson, sinon avec les légumes. */
export function familleDe(p: Plat): string {
  const f = FAMILLE_DE[rubriqueDe(p, 'plat')]
  if (f) return f
  const r = new Set(p.ingredients.map(i => INGREDIENTS[i.id].rayon))
  return r.has('Poissons') ? 'Poissons' : p.ingredients.some(i => INGREDIENTS[i.id].viande) ? 'Viandes et volailles' : 'Soupes, salades et légumes'
}
export const parFamille = (l: Plat[]) => FAMILLES_PLATS.map(f => [f, l.filter(p => p.type === 'plat' && familleDe(p) === f)] as const).filter(x => x[1].length)
