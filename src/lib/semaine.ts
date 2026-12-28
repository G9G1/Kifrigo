import { PLATS, accompagnement, baseDe, bellePhoto, sansViande, tempsTotal } from './donnees'
import { datesParBase, disponibles, ecartes, jourDe, type Etat } from './etat'
import { manquants, perime, proposables } from './filtres'
import { estDouble, nettoyerDoubles, pourCombien } from './restes'
import { deSaison } from './saison'
import type { Plat } from './types'

/** Les sept jours à venir, aujourd'hui compris. */
export const sept = (d = new Date()) => [...Array(7)].map((_, i) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i, 12); return { cle: jourDe(x), nom: i === 0 ? 'Ce soir' : i === 1 ? 'Demain' : x.toLocaleDateString('fr-FR', { weekday: 'long' }).replace(/^./, c => c.toUpperCase()), date: x.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }), repos: x.getDay() === 0 || x.getDay() === 6 } })
/** Oublie les jours passés. */
export const nettoyer = (s: Etat['semaine'], jours = sept()) => Object.fromEntries(jours.filter(j => s[j.cle]).map(j => [j.cle, s[j.cle]]))
/** Première façon de cuisiner du nom : « Gratin », « Curry »… pour ne pas manger deux gratins de suite. */
const facon = (p: Plat) => p.nom.split(' ')[0].toLowerCase()
/**
 * Un plat pour ce jour : autorisé, faisable en semaine, différent des autres soirs,
 * et de préférence avec ce qui se périme ou ce qui est déjà dans la cuisine.
 */
export function choisirPour(e: Etat, jour: { cle: string; repos: boolean }, semaine: Etat['semaine'], hasard = Math.random, sauf: string[] = []): Plat | undefined {
  const pris = Object.entries(semaine).filter(([k]) => k !== jour.cle).map(([, id]) => PLATS.find(p => p.id === id)).filter(p => !!p)
  const bases = new Set(pris.flatMap(p => p.principal.map(baseDe))), facons = new Set(pris.map(facon)), viandes = pris.filter(p => !sansViande(p)).length, saison = new Set(deSaison(new Date(jour.cle + 'T12:00')))
  const dispo = disponibles(e), dates = datesParBase(e.stock), stocke = Object.keys(e.stock).length > 0
  const l = proposables(PLATS, e, [...ecartes(e), ...sauf, ...pris.map(p => p.id)]).filter(p => p.type === 'plat' && p.recette && !accompagnement(p) && (p.recette.perso || bellePhoto(p)) && tempsTotal(p.recette) <= (jour.repos ? 150 : 60))
  const note = (p: Plat) => hasard() * 3 - (p.principal.some(x => bases.has(baseDe(x))) ? 6 : 0) - (facons.has(facon(p)) ? 4 : 0) - (viandes >= 4 && !sansViande(p) ? 3 : 0)
    + (p.principal.some(x => saison.has(baseDe(x))) ? 1.5 : 0) + (e.aimes.includes(p.id) ? 1.5 : 0) + (e.carnet[p.id]?.note ? e.carnet[p.id].note! - 3 : 0) + (stocke ? perime(p, dates).length * 4 - Math.min(6, manquants(p, dispo).length) * .5 : 0)
  let mieux: Plat | undefined, n = -Infinity
  for (const p of l) { const x = note(p); if (x > n) { n = x; mieux = p } }
  return mieux
}
export function remplir(e: Etat, hasard = Math.random): Etat['semaine'] {
  let s = nettoyer(e.semaine)
  for (const j of sept()) if (!s[j.cle]) { const p = choisirPour(e, j, s, hasard); if (p) s = { ...s, [j.cle]: p.id } }
  return s
}
/** Prévoit ou enlève un dîner ; le double de l'ancien plat part avec lui. */
export function prevoir(e: Pick<Etat, 'semaine' | 'doubles'>, cle: string, id?: string): Pick<Etat, 'semaine' | 'doubles'> {
  const semaine = nettoyer(e.semaine), doubles = nettoyerDoubles(e.doubles)
  if (id) semaine[cle] = id; else delete semaine[cle]
  if (doubles[cle] && doubles[cle] !== id) delete doubles[cle]
  return { semaine, doubles }
}
/** Double ou non un plat, le soir où il est prévu, sinon ce soir. La liste de courses suit. */
export function mettreDouble(e: Etat, id: string, cle?: string): Partial<Etat> {
  const doubles = nettoyerDoubles(e.doubles), oui = cle ? doubles[cle] === id : estDouble(e, id)
  if (oui) { for (const [j, x] of Object.entries(doubles)) if (x === id && j >= jourDe() && (!cle || j === cle)) delete doubles[j] }
  else doubles[cle ?? Object.entries(nettoyer(e.semaine)).find(([, x]) => x === id)?.[0] ?? jourDe()] = id
  const avant = pourCombien(e, id), n = pourCombien({ doubles, personnes: e.personnes }, id)
  return { doubles, courses: e.courses.map(c => c.id === id && c.personnes === avant ? { ...c, personnes: n } : c) }
}
