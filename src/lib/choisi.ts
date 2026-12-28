import type { Etat } from './etat'
import { platParId } from './donnees'
import { avecEchanges } from './remplacer'
import type { Plat, Recette } from './types'

/** La recette comme on la fait chez nous : avec les ingrédients remplacés. */
export const aNotreFacon = (r: Recette, e: Pick<Etat, 'echanges'>): Recette => avecEchanges(r, e.echanges[r.id])
export function platANotreFacon(p: Plat, e: Pick<Etat, 'echanges'>): Plat {
  if (!p.recette) return p
  const r = aNotreFacon(p.recette, e)
  return r === p.recette ? p : { ...p, recette: r, ingredients: r.ingredients, principal: r.principal }
}
export const platChoisi = (id: string, e: Pick<Etat, 'echanges'>) => { const p = platParId(id); return p && platANotreFacon(p, e) }
