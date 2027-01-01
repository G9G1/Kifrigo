import paysJson from '../data/pays.json'
import origines from '../data/origines.json'
import { PLATS, accompagnement, lesPlusBelles } from './donnees'
import { normaliser } from './liste-libre'
import { rubriqueDe } from './rubriques'
import type { Plat } from './types'

export interface Pays { code: string; nom: string; continent: string; region: string; autres?: string }
/** Tous les pays du monde, et quelques îles à la cuisine bien à elles (Martinique, La Réunion, Tahiti…). */
export const PAYS = paysJson as Pays[]
export const CONTINENTS = [...new Set(PAYS.map(p => p.continent))]
const parNom = new Intl.Collator('fr')
export const alphabetique = (l: Pays[]) => [...l].sort((a, b) => parNom.compare(a.nom, b.nom))
export const paysDe = (code?: string) => PAYS.find(p => p.code === code)
/** Le drapeau : les deux lettres du code, en « indicateurs régionaux » que le téléphone dessine. */
export const drapeau = (code: string) => String.fromCodePoint(...[...code.toUpperCase()].map(c => 0x1f1a5 + c.charCodeAt(0)))

const TYPIQUES = origines.plats as Record<string, string[]>, ESPRIT = origines.esprit as Record<string, string>
const ensembles = new Map(Object.entries(TYPIQUES).map(([c, l]) => [c, new Set(l)]))
/** Les plats typiques du pays, les plus beaux d'abord. Liste écrite à la main dans scripts/pays.txt. */
export const typiques = (code: string, liste: Plat[] = PLATS) => { const s = ensembles.get(code); return s ? lesPlusBelles(liste.filter(p => s.has(p.id))) : [] }
/** Les variantes : une pizza au brocoli n'est pas un plat d'Italie, mais elle va bien dans la soirée. */
export function memeEsprit(code: string, liste: Plat[] = PLATS) {
  if (!ESPRIT[code]) return []
  const r = new RegExp(ESPRIT[code]), s = ensembles.get(code)
  return lesPlusBelles(liste.filter(p => !p.recette?.perso && !s?.has(p.id) && !accompagnement(p) && r.test(p.nom)))
}
/** Une entrée, un plat et un dessert du pays, tirés parmi les plus beaux, sans deux fois le même aliment. Un goûter fait office de dessert, pas une boisson. */
export function menuDuPays(l: Plat[], hasard = Math.random) {
  const pris = new Set<string>(), bons = l.filter(p => p.recette && !p.recette.perso && !accompagnement(p))
  const tirer = (...listes: Plat[][]) => { for (const x of listes) { const neufs = x.filter(p => !p.principal.some(i => pris.has(i))), t = (neufs.length ? neufs : x).slice(0, 8), p = t[Math.floor(hasard() * t.length)]; if (p) { p.principal.forEach(i => pris.add(i)); return p.id } } }
  const de = (t: Plat['type']) => bons.filter(p => p.type === t)
  const plat = tirer(de('plat')), entree = tirer(de('entree'), bons.filter(p => p.type === 'plat' && p.entree && p.id !== plat))
  return { entree, plat, dessert: tirer(de('dessert'), de('gouter').filter(p => rubriqueDe(p, 'gouter') !== 'Smoothies et boissons')) }
}
/** Nombre de plats typiques par pays, parmi ceux qu'on peut proposer. */
export function compterPays(liste: Plat[]) { const ids = new Set(liste.map(p => p.id)); return new Map(PAYS.map(p => [p.code, (TYPIQUES[p.code] ?? []).filter(i => ids.has(i)).length])) }
/** Les pays du même coin du monde qui ont des plats, les plus fournis d'abord ; à défaut, ceux du continent. */
export function voisins(p: Pays, nb: Map<string, number>, max = 6) {
  const l = PAYS.filter(x => x.code !== p.code && x.continent === p.continent && nb.get(x.code)! > 0).sort((a, b) => Number(b.region === p.region) - Number(a.region === p.region) || nb.get(b.code)! - nb.get(a.code)!)
  return l.slice(0, max)
}
const simple = (s: string) => normaliser(s).replace(/[^a-z0-9]+/g, ' ').trim()
/** « ital », « tahiti » ou « angleterre » : le début d'un mot du nom, ou d'un autre nom du pays. */
export function chercherPays(texte: string, liste = PAYS) {
  const q = simple(texte)
  if (!q) return liste
  return liste.filter(p => (' ' + simple(p.nom) + ' ' + (p.autres ?? '')).includes(' ' + q)).sort((a, b) => Number(simple(b.nom).startsWith(q)) - Number(simple(a.nom).startsWith(q)))
}
