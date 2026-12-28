import { FAMILLES, RECETTES, court, allergenesDe, sansPorc, sansViande, tempsTotal } from './donnees'
import type { Equipement, Recette, TypeRecette } from './types'

export interface Profil { equipement: Equipement[]; allergies: string[]; jamais: string[] }
export interface Filtres { type?: TypeRecette; tempsMax?: number; difficulteMax?: number; cuisson?: string; vegetarien?: boolean; sansPorc?: boolean }

export const contient = (r: Recette, id: string) => {
  const membres = FAMILLES[id]?.membres ?? [id]
  return r.ingredients.some(i => membres.includes(i.id))
}
export const nomIngredient = court
/** Allergies, « jamais » et équipement manquant excluent toujours, partout. */
export function autorisee(r: Recette, p: Profil): boolean {
  if (allergenesDe(r).some(a => p.allergies.includes(a))) return false
  if (p.jamais.some(j => contient(r, j))) return false
  return r.equipement.every(groupe => groupe.some(e => p.equipement.includes(e)))
}
export const recettesPour = (p: Profil, liste = RECETTES) => liste.filter(r => autorisee(r, p))

export function correspond(r: Recette, f: Filtres): boolean {
  return (!f.type || r.type === f.type) && (!f.tempsMax || tempsTotal(r) <= f.tempsMax) && (!f.difficulteMax || r.difficulte <= f.difficulteMax)
    && (!f.cuisson || r.cuissons.includes(f.cuisson)) && (!f.vegetarien || sansViande(r)) && (!f.sansPorc || sansPorc(r))
}
/** Logique ET : la recette doit contenir tous les ingrédients choisis. */
export const parIngredients = (liste: Recette[], choix: string[]) => liste.filter(r => choix.every(c => contient(r, c)))
export function plusProches(liste: Recette[], choix: string[], max = 6) {
  return liste.map(r => ({ recette: r, absents: choix.filter(c => !contient(r, c)) }))
    .filter(x => x.absents.length > 0 && x.absents.length < choix.length)
    .sort((a, b) => a.absents.length - b.absents.length).slice(0, max)
}
export const manquants = (r: Recette, dispo: Set<string>) => r.ingredients.filter(i => !dispo.has(i.id)).map(i => i.id)

const PRIORITE_JOURS = 4
export function perime(r: Recette, dates: Record<string, string | undefined>, maintenant = Date.now()): string[] {
  return r.ingredients.map(i => i.id).filter(id => dates[id] && (new Date(dates[id]! + 'T23:59:59').getTime() - maintenant) / 864e5 <= PRIORITE_JOURS)
}
