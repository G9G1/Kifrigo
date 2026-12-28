import { useSyncExternalStore } from 'react'
import { BASIQUES_DEFAUT, INGREDIENTS, baseDe } from './donnees'
import type { Equipement, LigneIngredient, Unite } from './types'

export interface Stock { q?: number; u?: Unite; date?: string }
export interface Etat {
  version: 1; pret: boolean
  stock: Record<string, Stock>; basiques: string[]
  equipement: Equipement[]; allergies: string[]; jamais: string[]
  personnes: number; theme: 'auto' | 'clair' | 'sombre'; mouvement: boolean
  aimes: string[]
  /** « Pas aujourd'hui » : identifiant du plat et jour où il a été écarté. */
  refus: Record<string, string>
  courses: { id: string; personnes: number }[]; deja: Record<string, boolean>; pris: string[]; ajouts: string[]
  /** Dîners prévus : jour → plat. */ semaine: Record<string, string>
  /** Notre avis sur les plats cuisinés. */ carnet: Record<string, Carnet>
}
export interface Carnet { note?: number; texte?: string; fois?: number; dernier?: string }
const CLE = 'kifrigo'
const DEFAUT: Etat = { version: 1, pret: false, stock: {}, basiques: BASIQUES_DEFAUT, equipement: ['plaques', 'four'], allergies: [], jamais: [], personnes: 2, theme: 'auto', mouvement: true, aimes: [], refus: {}, courses: [], deja: {}, pris: [], ajouts: [], semaine: {}, carnet: {} }
function charger(): Etat { try { const b = localStorage.getItem(CLE); if (!b) return DEFAUT; const e = { ...DEFAUT, ...JSON.parse(b) }; if (Array.isArray(e.refus)) e.refus = {}; return e } catch { return DEFAUT } }
let etat = charger()
const abonnes = new Set<() => void>()
const avertir = () => abonnes.forEach(f => f())
export function modifier(f: (e: Etat) => Partial<Etat>) {
  etat = { ...etat, ...f(etat) }
  try { localStorage.setItem(CLE, JSON.stringify(etat)) } catch { /* stockage plein ou bloqué : on garde en mémoire */ }
  avertir()
}
if (typeof window !== 'undefined') window.addEventListener('storage', e => { if (e.key === CLE) { etat = charger(); avertir() } })
const sabonner = (f: () => void) => { abonnes.add(f); return () => { abonnes.delete(f) } }
export const useEtat = () => useSyncExternalStore(sabonner, () => etat)
export const lireEtat = () => etat
export const jourDe = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
/** Les plats écartés aujourd'hui. Demain, ils reviennent. */
export const ecartes = (e: Pick<Etat, 'refus'>, jour = jourDe()) => Object.keys(e.refus).filter(id => e.refus[id] === jour)
export const ecarter = (id: string) => modifier(s => ({ refus: { ...Object.fromEntries(ecartes(s).map(x => [x, jourDe()])), [id]: jourDe() } }))
export const reprendrePlat = (id: string) => modifier(s => { const r = { ...s.refus }; delete r[id]; return { refus: r } })
export const noter = (id: string, x: Partial<Carnet>) => modifier(s => ({ carnet: { ...s.carnet, [id]: { ...s.carnet[id], ...x } } }))
export const cuisine = (id: string) => modifier(s => ({ carnet: { ...s.carnet, [id]: { ...s.carnet[id], fois: (s.carnet[id]?.fois ?? 0) + 1, dernier: jourDe() } } }))
/** Une copie de tout, pour changer de téléphone. Rend faux si le fichier ne vient pas de Kifrigo. */
export const sauvegarde = () => JSON.stringify({ kifrigo: 1, etat })
export function restaurer(texte: string) {
  try { const x = JSON.parse(texte); if (x.kifrigo !== 1 || typeof x.etat !== 'object' || !Array.isArray(x.etat.aimes) || !Array.isArray(x.etat.allergies)) return false; modifier(() => ({ ...DEFAUT, ...x.etat })); return true } catch { return false }
}
export const disponibles = (e: Etat) => new Set([...Object.keys(e.stock), ...e.basiques].flatMap(i => [i, baseDe(i)]))
/** Ce qui, dans le stock, correspond à l'ingrédient d'une recette (lui-même ou une variante). */
export const cleStock = (stock: Record<string, Stock>, id: string) => stock[id] ? id : Object.keys(stock).find(k => INGREDIENTS[k]?.vaut === id)
export const datesParBase = (stock: Record<string, Stock>) => { const d: Record<string, string> = {}; for (const [k, v] of Object.entries(stock)) { const b = baseDe(k); if (v.date && (!d[b] || v.date < d[b])) d[b] = v.date } return d }
export const bascule = <T,>(l: T[], v: T) => l.includes(v) ? l.filter(x => x !== v) : [...l, v]
export function basculerStock(id: string) {
  modifier(e => { const s = { ...e.stock }; if (s[id]) delete s[id]; else s[id] = {}; return { stock: s } })
}
/** Retire du stock ce qui a été cuisiné. Sans quantité connue, on retire seulement les « finis ». */
export function deduire(stock: Record<string, Stock>, utilises: LigneIngredient[], finis: string[]) {
  const s = { ...stock }
  for (const l of utilises) {
    const cle = cleStock(s, l.id)
    if (!cle) continue
    const x = s[cle]
    if (finis.includes(l.id)) { delete s[cle]; continue }
    if (x.q !== undefined && x.u === l.u) { const reste = +(x.q - l.q).toFixed(2); if (reste <= 0) delete s[cle]; else s[cle] = { ...x, q: reste } }
  }
  return s
}
