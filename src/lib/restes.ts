import { INGREDIENTS, baseDe } from './donnees'
import type { Etat } from './etat'
import { jourDe } from './etat'
import type { Plat } from './types'

/**
 * Ce qui se garde pour le lendemain midi, et comment. Repères : au frigo en moins de 2 h et 3 jours au plus (Anses),
 * riz refroidi en moins d'une heure et mangé dans les 24 h (Food Standards Agency). Poisson et volaille : 2 jours par prudence.
 */
export interface Garde { ok: boolean; jours: number; raison?: string; ranger: string; manger: string; congele: boolean }
const NON: [RegExp, string][] = [
  [/tartare|carpaccio|ceviche|sashimi|sushi|makis|chirashi|poke bowl|tahitienne|^huîtres|^bulots mayonnaise/i, 'Du cru, ça se mange tout de suite : jette ce qui reste.'], [/^(moules|palourdes|coques)|aux palourdes/i, 'Les coquillages se mangent tout de suite.'],
  [/soufflé/i, 'Un soufflé retombe et ne se réchauffe pas.'], [/frites|beignets|tempura|accras|nuggets|gougères/i, 'Il perd tout son croustillant le lendemain.'],
  [/croque|toast|bruschetta|burger|pan con|quesadilla|tacos|fajitas|wrap|sandwich|nachos|pan bagnat|^croissants|tartines/i, 'Le pain ramollit. Prépare plutôt la garniture en double et monte-le au dernier moment.'],
  [/œufs? (cocotte|poché|brouillé|à la florentine)|omelette|chakchouka|lyonnaise|shakshuka/i, 'Les œufs deviennent caoutchouteux une fois réchauffés.'], [/avocat|guacamole/i, 'L’avocat noircit en quelques heures.'],
  [/raclette|fondue|(camembert|brie) (rôti|au)|mont d’or|provolone/i, 'Le fromage fondu fige et ne redevient pas pareil.'],
]
const RIZ = /^riz/
export function conservation(p: Plat): Garde {
  const n = p.nom, non = NON.find(([r]) => r.test(n)), ids = p.ingredients.map(i => i.id), rayon = (r: string) => ids.some(i => INGREDIENTS[i]?.rayon === r && !/thon-en-boite|anchois|nuoc|saumon-fume/.test(i))
  if (non) return { ok: false, jours: 0, raison: non[1], ranger: '', manger: '', congele: false }
  const riz = ids.some(i => RIZ.test(baseDe(i))), volaille = ids.some(i => /poulet|dinde|canard|cuisse|magret/.test(i)), cru = /mousse|tiramisu|île flottante/i.test(n), jours = riz || cru ? 1 : rayon('Poissons') || volaille ? 2 : 3
  const froid = /^salade|taboulé|coleslaw|rémoulade|vinaigrette|gaspacho|houmous|caviar|tzatziki|macédoine|râpées?|rillettes|cake|melon|mimosa|mayonnaise|concombre/i.test(n), soupe = /velouté|soupe|minestrone|harira|bouillon/i.test(n), four = /gratin|lasagne|parmentier|quiche|tarte|pizza|crumble|clafoutis|flan|farci|moussaka|cannelloni|feuillet|bricks?|samoussa|rôti|au four|flammekueche/i.test(n), pates = /pâtes|spaghetti|linguine|tagliatelle|penne|nouilles|risotto|riz|gnocchi|paella|wok/i.test(n), sucre = p.type === 'dessert' || p.type === 'gouter'
  const chaud = 'bien fumant jusqu’au milieu, et une seule fois'
  const manger = sucre ? 'Froid, sorti du frigo 15 min avant.' : froid ? 'Froid. Remets un filet de citron ou de vinaigre, et goûte le sel.' : soupe ? `À la casserole jusqu’à ébullition, ou 3 min au micro-ondes en remuant à mi-temps : ${chaud}.`
    : four ? `15 min au four à 160 °C, couvert, ou 3 min au micro-ondes : ${chaud}.` : pates ? `À la poêle avec 2 ou 3 cuillères d’eau, ou 3 min au micro-ondes, couvert : ${chaud}.` : `À feu doux avec un fond d’eau, ou 3 min au micro-ondes en remuant à mi-temps : ${chaud}.`
  return { ok: true, jours, manger, ranger: riz ? 'Refroidis-le vite, étalé dans une boîte plate, et mets-le au frigo en moins d’une heure.' : 'Mets la part de demain dans une boîte plate, et au frigo en moins de 2 heures.', congele: !froid && !sucre && !riz && (soupe || /lasagne|parmentier|curry|dahl|tajine|bourguignon|blanquette|chili|navarin|goulash|daube|mijoté|bolognaise|boulettes|quiche|basquaise|marengo|mafé|ragù|minestrone|moussaka|colombo/i.test(n)) }
}
const decale = (n: number, d = new Date()) => jourDe(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12))
/** Soir → plat cuisiné en double. On garde trois jours pour pouvoir encore montrer les restes. */
export const nettoyerDoubles = (d: Etat['doubles']) => Object.fromEntries(Object.entries(d).filter(([j]) => j >= decale(-3)))
/** Le plat est prévu en double ce soir ou un des soirs à venir. */
export const estDouble = (e: Pick<Etat, 'doubles'>, id: string) => Object.entries(e.doubles).some(([j, x]) => x === id && j >= jourDe())
export const pourCombien = (e: Pick<Etat, 'doubles' | 'personnes'>, id: string) => e.personnes * (estDouble(e, id) ? 2 : 1)
/** Les restes à manger ce midi : le plat d'hier soir, cuisiné en double. */
export const restesDuJour = (e: Pick<Etat, 'doubles'>) => e.doubles[decale(-1)]
export { decale }
