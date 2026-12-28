import { INGREDIENTS, baseDe } from './donnees'
import { calculer } from './quantites'
import type { LigneIngredient, Plat, Recette } from './types'

/** Repères raisonnables par personne pour un plat dont la vidéo ne donne pas les quantités. */
function repere(id: string, principal: boolean): Omit<LigneIngredient, 'id'> | undefined {
  const b = baseDe(id), i = INGREDIENTS[id], g = (q: number) => ({ q, u: 'g' as const })
  const fixes: Record<string, [number, 'g' | 'ml' | 'piece']> = {
    pates: [90, 'g'], riz: [70, 'g'], 'riz-risotto': [75, 'g'], 'nouilles-chinoises': [75, 'g'], semoule: [70, 'g'], 'pomme-de-terre': [220, 'g'], 'patates-douces': [200, 'g'], 'courge-spaghetti': [300, 'g'],
    oignon: [.5, 'piece'], echalotes: [.5, 'piece'], ail: [.5, 'piece'], 'oignons-nouveaux': [.5, 'piece'], citrons: [.25, 'piece'], 'citrons-verts': [.25, 'piece'], avocats: [.5, 'piece'], oeuf: [principal ? 2 : 1, 'piece'],
    creme: [60, 'ml'], 'creme-fraiche-epaisse': [40, 'g'], 'creme-de-soja': [60, 'ml'], 'creme-de-coco': [50, 'ml'], lait: [60, 'ml'], 'lait-coco': [100, 'ml'], beurre: [10, 'g'], 'vin-blanc': [30, 'ml'], 'vin-rouge': [150, 'ml'], bouillon: [100, 'ml'],
    'tomates-concassees': [100, 'g'], 'coulis-de-tomates': [100, 'g'], 'concentre-tomate': [10, 'g'], 'boeuf-a-braiser': [220, 'g'], 'epaule-d-agneau': [220, 'g'], 'thon-en-boite': [70, 'g'], 'saumon-fume': [50, 'g'], 'pate-brisee': [.25, 'piece'], 'pate-feuilletee': [.25, 'piece'], 'feuilles-de-brick': [2, 'piece'], 'tortillas-de-ble': [1, 'piece'],
  }
  const f = fixes[id] ?? fixes[b]
  if (f) return { q: f[0], u: f[1] }
  if (['lardons', 'bacon', 'chorizo', 'guanciale', 'pancetta', 'jambon-cru', 'jambon-blanc', 'poitrine-de-porc', 'blanc-de-dinde-en-tranches'].includes(id)) return g(40)
  if (i.rayon === 'Viandes') return g(140)
  if (i.rayon === 'Poissons') return g(140)
  if (i.rayon === 'Légumes' && !['piment-frais', 'gingembre'].includes(id)) return g(principal ? 180 : 70)
  if (i.rayon === 'Fromages') return g(principal ? 60 : 25)
  if (i.rayon === 'Conserves' && /pois|haricots|lentilles|mais/.test(id)) return g(principal ? 100 : 50)
  return undefined
}
export interface Portions { ingredients: LigneIngredient[]; libres: string[]; notes: string[]; sur: boolean }
/** Quantités d'un plat pour ce nombre de personnes : recette écrite, quantités du créateur, ou repères. */
export function pour(p: Plat, personnes: number): Portions {
  if (p.recette) { const c = calculer(p.recette, personnes); return { ingredients: c.ingredients, libres: [], notes: c.notes, sur: true } }
  const v = p.video, ids = p.ingredients.map(i => i.id)
  const base = v?.ingredients ?? (p.type === 'plat' ? ids.flatMap(id => { const r = repere(id, p.principal.includes(id)); return r ? [{ id, ...r }] : [] }) : [])
  const libres = ids.filter(id => !base.some(b => b.id === id))
  if (!base.length) return { ingredients: [], libres, notes: ['Le créateur ne donne pas ses quantités par écrit : elles sont dans la vidéo. En pâtisserie, je préfère ne rien inventer.'], sur: false }
  const pate = base.find(b => /^pate-(brisee|feuilletee|sablee)$/.test(b.id)), oeufs = base.find(b => b.id === 'oeuf')?.q ?? 0
  const mode = v && pate ? 'entier' : v && oeufs >= 1 && p.type !== 'plat' ? 'pivot' : 'lineaire'
  const c = calculer({ id: p.id, portions: v?.portions ?? 1, ingredients: base, cuissons: ['sans-cuisson'], echelle: { mode, ingredient: 'oeuf', piece: p.nom.startsWith('Quiche') ? 'quiche' : 'tarte' } } as unknown as Recette, personnes)
  const notes = [...c.notes]
  if (!v) notes.unshift('Le créateur ne donne pas ses quantités par écrit. Celles-ci sont des repères raisonnables calculés par Kifrigo : regarde la vidéo et ajuste.')
  else if (v.estime) notes.unshift(`Quantités du créateur, ajustées pour vous. Il ne dit pas pour combien de personnes : j’ai compté ${v.portions} part${v.portions > 1 ? 's' : ''}${v.rendement ? ` (${v.rendement})` : ''}.`)
  else notes.unshift(`Quantités du créateur, prévues pour ${v.portions} personne${v.portions > 1 ? 's' : ''}${v.rendement ? ` (${v.rendement})` : ''} et ajustées pour vous.`)
  return { ingredients: c.ingredients, libres, notes, sur: !!v }
}
