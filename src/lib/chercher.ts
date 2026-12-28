import { FAMILLES, INGREDIENTS, baseDe, court } from './donnees'
import { normaliser } from './liste-libre'
import type { Plat } from './types'

const VIDES = new Set(['de', 'du', 'des', 'd', 'l', 'la', 'le', 'les', 'a', 'au', 'aux', 'et', 'en', 'avec', 'un', 'une', 'recette', 'plat', 'sans'])
/** « gratins » et « gratin » se valent. */
const mots = (s: string) => normaliser(s).replace(/['’-]/g, ' ').split(/[^a-z0-9]+/).filter(m => m && !VIDES.has(m)).map(m => m.length > 3 ? m.replace(/[sx]$/, '') : m)
const cache = new Map<string, { nom: string[]; tout: string[] }>()
function index(p: Plat) {
  let x = cache.get(p.id)
  if (!x) {
    const nom = mots(p.nom)
    x = { nom, tout: [...nom, ...p.principal.flatMap(i => mots([court(i), INGREDIENTS[i].nom, ...INGREDIENTS[i].synonymes].join(' '))), ...p.ingredients.flatMap(i => mots(court(i.id))), ...(p.tiktok && !p.recette ? [p.tiktok.auteur.toLowerCase()] : [])] }
    cache.set(p.id, x)
  }
  return x
}
/** Tous les mots tapés doivent être dans le plat. Ceux trouvés dans le nom passent devant. */
export function chercher(liste: Plat[], texte: string): Plat[] {
  const q = mots(texte)
  if (!q.length) return liste
  const debut = (l: string[], m: string) => l.some(x => x.startsWith(m))
  return liste.map(p => { const i = index(p); return { p, ok: q.every(m => debut(i.tout, m)), n: q.filter(m => debut(i.nom, m)).length * 10 - i.nom.length } }).filter(x => x.ok).sort((a, b) => b.n - a.n).map(x => x.p)
}
/** Nombre de plats par aliment, en un seul passage. */
export function compter(liste: Plat[], quoi: 'principal' | 'ingredients') {
  const n = new Map<string, number>(), fam = Object.entries(FAMILLES).map(([id, f]) => [id, new Set(f.membres)] as const)
  for (const p of liste) {
    const ids = quoi === 'principal' ? p.principal : p.ingredients.map(i => i.id), b = new Set(ids.map(baseDe))
    for (const x of b) n.set(x, (n.get(x) ?? 0) + 1)
    for (const [id, m] of fam) if (ids.some(i => m.has(i) || m.has(baseDe(i)))) n.set('f:' + id, (n.get('f:' + id) ?? 0) + 1)
  }
  return (id: string) => (FAMILLES[id] ? n.get('f:' + id) : n.get(baseDe(id))) ?? 0
}
/** Les façons de cuisiner, pour s'y retrouver quand un aliment donne des dizaines de plats. */
export const FACONS: [string, RegExp][] = [
  ['Soupes', /velouté|soupe|minestrone|harira|gaspacho|ramen|pho /i], ['Gratins', /gratin|parmentier|lasagne|tartiflette|cannelloni|moussaka/i], ['Pâtes', /pâtes|spaghetti|lasagne|linguine|penne|tagliatelle|carbonara|coquillettes|gnocchi|cannelloni|mac and/i],
  ['Riz', /\briz\b|risotto|paella|biryani|jambalaya|bibimbap|bowl/i], ['Currys et dahls', /curry|dahl|tikka|masala|colombo|massaman|keema|indienne/i], ['Quiches, tartes, cakes salés', /quiche|tarte fine|cake salé|cake au thon|crumble salé|clafoutis salé|flan de|flammekueche/i], ['Pizzas', /pizza/i],
  ['Mijotés', /tajine|bourguignon|goulash|daube|mijoté|blanquette|navarin|à la bière|cidre|pot-au-feu|coq au vin|chili|chasseur|marengo|basquaise|mafé|yassa|braisé|potée/i], ['Au four', /au four|rôti|farci|papillote|en croûte|nuggets|steak de/i], ['À la poêle', /poêlée|poêlé|à la crème|à l’ail|moutarde|milanaise|cordon|miel|galettes|teriyaki|sésame|aigre-doux|caramel/i],
  ['Nouilles et woks', /nouilles|wok|pad thaï|udon|ramen/i], ['Burgers, tacos, wraps', /burger|tacos|wrap|fajitas|quesadilla|burrito|croque|sandwich|pita|kebab|enchilada|toast|croques/i], ['Salades', /salade|taboulé|coleslaw/i], ['Purées et frites', /purée|frites|aligot/i], ['Œufs', /omelette|œufs|chakchouka|soufflé|tortilla esp/i], ['À partager', /houmous|bricks|beignets|cake|falafel|nachos|accras|gougères|bruschetta|caviar|empanadas|rillettes|croquettes/i],
  ['Tartes et crumbles', /^(tarte|crumble) (?!fine|salé)/i], ['Gâteaux', /gâteau|muffin|moelleux|brownie|fondant|cake au citron|financier|madeleine|banana bread|quatre-quarts|cookies|cheesecake/i], ['Crêpes et pains perdus', /crêpe|pancake|pain perdu|gaufre/i], ['Frais et crémeux', /mousse|tiramisu|panna|verrine|glace|sorbet|crème|cheesecake|flan p/i], ['À boire', /smoothie|milk-shake|lassi|chocolat chaud/i], ['Fruits cuits', /compote|rôti|poêlé|clafoutis aux|chaussons|gratin de .* aux amandes|tatin/i],
]
