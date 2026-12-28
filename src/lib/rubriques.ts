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
    ['Veloutés et soupes', /velouté|soupe|minestrone|gaspacho/i], ['À tartiner et à partager', /houmous|caviar|rillettes|tzatziki|guacamole|toast|bruschetta|pan con|camembert/i],
    ['Croustillants', /bricks?|beignets|croquettes|accras|falafel|briouates|samoussas|gougères|rouleaux/i], ['Soufflés et œufs', /soufflé|^œufs/i],
    ['Poisson, viande et jambon', /carpaccio de bœuf|tartare|ceviche|saumon|crevettes|jambon cru|thon/i], ['Salades et crudités', () => true],
  ],
  plat: [
    ['Soupes et veloutés', /velouté|soupe|minestrone|harira|gaspacho|\bpho\b|bouillon/i], ['Pizzas', /pizza|flammekueche|lahmacun/i], ['Quiches et tartes salées', /quiche|tarte|feuilleté|vol-au-vent|empanadas/i], ['Cakes, crumbles et flans salés', /cake (salé|au)|crumble|clafoutis|^flan|muffins|cookies|brioche/i],
    ['Gratins et lasagnes', /gratin|parmentier|lasagne|tartiflette|cannelloni|moussaka|brandade|raclette|^fondue|truffade|welsh/i], ['Pâtes et gnocchis', /pâtes|pasta|spaghetti|linguine|penne|tagliatelle|carbonara|coquillettes|gnocchi|mac and/i],
    ['Burgers, tacos et sandwichs', /burger|tacos|wrap|fajitas|quesadilla|burrito|croques?\b|sandwich|pita|kebab|enchilada|toast|bagel|hot-dog|nachos|arepas|bruschetta|pan con/i], ['Nouilles et woks', /nouilles|wok|pad thaï|udon|ramen|tteokbokki|bò bún/i],
    ['Currys et dahls', /^curry|dahl|tikka|masala|colombo|massaman|keema|korma|indienne|palak|aloo/i], ['Riz, risottos et bowls', /\briz\b|risotto|paella|biryani|jambalaya|bibimbap|bowl|omurice/i],
    ['Salades', /salade|taboulé|coleslaw/i], ['Œufs et omelettes', /omelette|œufs|chakchouka|shakshuka|soufflé|tortilla esp/i],
    ['Plats mijotés', /tajine|bourguignon|goulash|daube|mijoté|blanquette|navarin|à la bière|cidre|pot-au-feu|coq au vin|poule au|chili|chasseur|marengo|basquaise|mafé|yassa|braisé|potée|couscous|choucroute|petit salé|rougail|feijoada|thieb/i],
    ['Poêlées et galettes', /poêlée|galettes/i], ['Purées, frites et pommes de terre', /purée|frites|^pommes de terre|^patates|rösti|aligot/i], ['À partager', /bricks|beignets|croquettes|houmous|caviar|accras|gougères|falafel|rillettes|camembert|rouleaux|briouates|halloumi/i],
    ['Poulet et volaille', volaille], ['Poissons et fruits de mer', rayon(/^Poissons$/)], ['Viandes', rayon(/^Viandes$/)], ['Légumes et plats végétariens', () => true],
  ],
  dessert: [
    ['Tout chocolat', /chocolat|brownie/i], ['Tiramisus et cheesecakes', /tiramisu|cheesecake/i], ['Tartes', /^tarte|galette des rois/i], ['Crumbles, clafoutis et flans', /crumble|clafoutis|^far |^flan/i], ['Glaces', /glace|sorbet|banana split|affogato/i],
    ['Mousses, crèmes et verrines', /mousse|panna|verrine|crème|îles|riz au lait|semoule|fromage blanc|petits pots/i], ['Fruits', /compote|poêlé|rôti|gratin|salade|poire belle/i], ['Gâteaux et crêpes', () => true],
  ],
  gouter: [
    ['Crêpes, gaufres et pains perdus', /crêpe|gaufre|pancake|churros|beignet|perdu/i], ['Cookies et biscuits', /cookies|biscuit|sablé|madeleine|financier|rochers|barres/i], ['Banana breads et cakes', /banana bread|cake|quatre-quarts|pain d.épices|marbré/i],
    ['Muffins', /muffin/i], ['Smoothies et boissons', /smoothie|milk-shake|lassi|chocolat chaud/i], ['Gâteaux et moelleux', /gâteau|moelleux|fondant|brownie/i], ['Porridges et gourmandises', () => true],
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
