import nutritionJson from '../data/nutrition.json'
import { INGREDIENTS } from './donnees'
import type { LigneIngredient, Plat, Recette } from './types'

/** Par ingrédient : kcal, protéines, glucides, lipides pour 100 g, puis poids d'une pièce, part mangeable et grammes par ml. Table Ciqual de l'Anses, produite par scripts/nutrition.py. */
const TABLE = nutritionJson as Record<string, number[]>
export interface Apports { kcal: number; proteines: number; glucides: number; lipides: number }
const ML: Record<string, number> = { ml: 1, cs: 15, cc: 5 }
/** Au-delà de 30 ml d'huile par personne, c'est un bain de friture : on en mange environ 12 ml. */
const FRITURE = new Set(['huile-neutre', 'huile-d-arachide', 'huile-de-colza']), BAIN = 30, ABSORBE = 12
/** L'alcool s'évapore en grande partie dans un plat qui cuit ; pas dans un vin chaud. */
const ALCOOL = new Set(['vin-blanc', 'vin-rouge', 'biere', 'cidre', 'champagne', 'cognac', 'rhum', 'sake', 'marsala'])
/** Poids mangé d'une ligne, pour toute la recette, en grammes. */
function poids(i: LigneIngredient, portions: number) {
  const [, , , , piece = 0, mange = 1, densite = 1] = TABLE[i.id] ?? []
  let g = i.u === 'g' ? i.q : i.u === 'piece' ? i.q * piece : i.u === 'pincee' ? i.q * .4 : i.q * ML[i.u] * densite
  if (FRITURE.has(i.id) && g / portions > BAIN) g = ABSORBE * portions
  // Au-delà de 230 g par personne, un poisson est pesé entier : tête, arêtes et peau restent dans l'assiette.
  if (i.u === 'g' && mange === 1 && INGREDIENTS[i.id].rayon === 'Poissons' && g / portions > 230) return g * .55
  return i.u === 'g' ? g * mange : g
}
/** Ce qu'apporte une portion. Rien si un ingrédient important n'est pas connu. */
export function apports(r: { portions: number; ingredients: LigneIngredient[]; cuissons?: string[]; type?: string }): Apports | undefined {
  if (!r.ingredients.length || !(r.portions > 0)) return
  const t = [0, 0, 0, 0], cuit = r.type === 'plat' && !!r.cuissons?.some(c => c !== 'sans-cuisson')
  for (const i of r.ingredients) { const v = TABLE[i.id]; if (!v) return; const g = poids(i, r.portions); for (let k = 0; k < 4; k++) t[k] += v[k] * g / 100 / r.portions * (k === 0 && cuit && ALCOOL.has(i.id) ? .3 : 1) }
  const [kcal, proteines, glucides, lipides] = t
  return { kcal: Math.round(kcal / 10) * 10, proteines: Math.round(proteines), glucides: Math.round(glucides), lipides: Math.round(lipides) }
}
const cache = new WeakMap<object, Apports | null>()
/** Les apports d'un plat, gardés en mémoire pour les filtres. Une recette ajoutée à la main n'a pas assez de détails. */
export function apportsDe(p: Pick<Plat, 'recette' | 'video' | 'ingredients'>): Apports | undefined {
  const r = p.recette?.perso ? undefined : p.recette ?? p.video
  if (!r) return
  // Une vidéo qui ne dit pas toutes ses quantités donnerait un total bien trop bas.
  if (!p.recette && p.ingredients.some(i => !p.video!.ingredients.some(x => x.id === i.id) && INGREDIENTS[i.id].rayon !== 'Herbes et épices' && TABLE[i.id]?.[0] > 30)) return
  let a = cache.get(r)
  if (a === undefined) cache.set(r, a = apports(r as Recette) ?? null)
  return a ?? undefined
}
/** Un repas riche en protéines en apporte au moins 30 g ; une collation ou un dessert, au moins 12 g. */
export const proteine = (p: Plat) => { const a = apportsDe(p); return !!a && a.proteines >= (p.type === 'plat' ? 30 : 12) }
/** Léger : 500 kcal au plus pour un plat, 250 pour le reste. */
export const leger = (p: Plat) => { const a = apportsDe(p); return !!a && a.kcal <= (p.type === 'plat' ? 500 : 250) }
