import { FAMILLES, baseDe, RECETTES, court, allergenesDe, sansPorc, sansViande, tempsTotal } from './donnees'
import type { Equipement, Plat, Recette, TypeRecette } from './types'

export interface Profil { equipement: Equipement[]; allergies: string[]; jamais: string[] }
export interface Filtres { type?: TypeRecette; tempsMax?: number; difficulteMax?: number; cuisson?: string; vegetarien?: boolean; sansPorc?: boolean }

type Base = Pick<Plat, 'id' | 'ingredients' | 'equipement'>
export const contient = (r: Pick<Plat, 'ingredients'>, id: string) => {
  const membres = FAMILLES[id]?.membres ?? [baseDe(id)]
  return r.ingredients.some(i => membres.includes(i.id) || membres.includes(baseDe(i.id)))
}
export const nomIngredient = court
/** Allergies, « jamais » et équipement manquant excluent toujours, partout. */
export function autorisee(r: Base, p: Profil): boolean {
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
export const parIngredients = <T extends Base>(liste: T[], choix: string[]) => liste.filter(r => choix.every(c => contient(r, c)))
export function plusProches<T extends Base>(liste: T[], choix: string[], max = 6) {
  return liste.map(r => ({ recette: r, absents: choix.filter(c => !contient(r, c)) }))
    .filter(x => x.absents.length > 0 && x.absents.length < choix.length)
    .sort((a, b) => a.absents.length - b.absents.length).slice(0, max)
}
export const manquants = (r: Pick<Plat, 'ingredients'>, dispo: Set<string>) => r.ingredients.filter(i => !dispo.has(i.id) && !dispo.has(baseDe(i.id))).map(i => i.id)

const PRIORITE_JOURS = 4
export function perime(r: Pick<Plat, 'ingredients'>, dates: Record<string, string | undefined>, maintenant = Date.now()): string[] {
  return [...new Set(r.ingredients.map(i => baseDe(i.id)))].filter(id => dates[id] && (new Date(dates[id]! + 'T23:59:59').getTime() - maintenant) / 864e5 <= PRIORITE_JOURS)
}
/** Le plat est construit autour de cet aliment. */
export const autourDe = (p: Plat, id: string) => { const m = FAMILLES[id]?.membres ?? [baseDe(id)]; return p.principal.some(x => m.includes(x) || m.includes(baseDe(x))) }
/** Allergies, « jamais », matériel et plats écartés aujourd'hui (`sauf`) : ce qui reste est proposable. */
export const proposables = <T extends Plat>(liste: T[], p: Profil, sauf: string[] = []) => liste.filter(x => !sauf.includes(x.id) && autorisee(x, p))
/** Ordre du jour : stable toute la journée, différent le lendemain. */
export function melanger<T extends { id: string }>(l: T[], graine: string): T[] {
  const h = (s: string) => { let n = 2166136261; for (let i = 0; i < s.length; i++) n = Math.imul(n ^ s.charCodeAt(i), 16777619); n ^= n >>> 15; n = Math.imul(n, 2246822507); return (n ^ n >>> 13) >>> 0 }
  return l.map(x => [h(graine + x.id), x] as const).sort((a, b) => a[0] - b[0]).map(x => x[1])
}
