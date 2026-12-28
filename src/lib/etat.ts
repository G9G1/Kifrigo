import { useSyncExternalStore } from 'react'
import { BASIQUES_DEFAUT } from './donnees'
import type { Equipement, LigneIngredient, Unite } from './types'

export interface Stock { q?: number; u?: Unite; date?: string }
export interface Etat {
  version: 1; pret: boolean
  stock: Record<string, Stock>; basiques: string[]
  equipement: Equipement[]; allergies: string[]; jamais: string[]
  personnes: number; theme: 'auto' | 'clair' | 'sombre'
}
const CLE = 'kifrigo'
const DEFAUT: Etat = { version: 1, pret: false, stock: {}, basiques: BASIQUES_DEFAUT, equipement: ['plaques', 'four'], allergies: [], jamais: [], personnes: 2, theme: 'auto' }
function charger(): Etat { try { const b = localStorage.getItem(CLE); return b ? { ...DEFAUT, ...JSON.parse(b) } : DEFAUT } catch { return DEFAUT } }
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
export const disponibles = (e: Etat) => new Set([...Object.keys(e.stock), ...e.basiques])
export const bascule = <T,>(l: T[], v: T) => l.includes(v) ? l.filter(x => x !== v) : [...l, v]
export function basculerStock(id: string) {
  modifier(e => { const s = { ...e.stock }; if (s[id]) delete s[id]; else s[id] = {}; return { stock: s } })
}
/** Retire du stock ce qui a été cuisiné. Sans quantité connue, on retire seulement les « finis ». */
export function deduire(stock: Record<string, Stock>, utilises: LigneIngredient[], finis: string[]) {
  const s = { ...stock }
  for (const l of utilises) {
    const x = s[l.id]
    if (!x) continue
    if (finis.includes(l.id)) { delete s[l.id]; continue }
    if (x.q !== undefined && x.u === l.u) { const reste = +(x.q - l.q).toFixed(2); if (reste <= 0) delete s[l.id]; else s[l.id] = { ...x, q: reste } }
  }
  return s
}
