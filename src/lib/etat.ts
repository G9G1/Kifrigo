import { useSyncExternalStore } from 'react'
import { BASIQUES_DEFAUT, FAMILLES, INGREDIENTS, baseDe } from './donnees'
import { differences } from './fusion'
import { enregistrerPerso, type RecettePerso } from './perso'
import type { Echanges } from './remplacer'
import type { Equipement, LigneIngredient, Unite } from './types'

export interface Stock { q?: number; u?: Unite; date?: string }
export interface Etat {
  version: 1; pret: boolean
  stock: Record<string, Stock>; basiques: string[]
  equipement: Equipement[]; allergies: string[]; jamais: string[]
  personnes: number; theme: 'auto' | 'clair' | 'sombre'; mouvement: boolean
  aimes: string[]
  /** Catégories de favoris créées par l'utilisateur, et plat → catégorie. */
  categories: Categorie[]; rangement: Record<string, string>
  /** Courses faites : les repas qui restent à cuisiner. */ afaire: { id: string; personnes: number }[]
  /** « Pas aujourd'hui » : identifiant du plat et jour où il a été écarté. */
  refus: Record<string, string>
  courses: { id: string; personnes: number }[]; deja: Record<string, boolean>; pris: string[]; ajouts: string[]
  /** Dîners prévus : jour → plat. */ semaine: Record<string, string>
  /** Notre avis sur les plats cuisinés. */ carnet: Record<string, Carnet>
  /** Soir → plat cuisiné en double pour le lendemain midi. */ doubles: Record<string, string>
  /** Plat → ingrédients remplacés. */ echanges: Record<string, Echanges>
  /** Le menu en préparation. */ menu: { entree?: string; plat?: string; dessert?: string; heure: string }
  /** Conseils déjà montrés. */ astuces: string[]
  /** Recettes ajoutées par l'utilisateur. */ perso: RecettePerso[]
  /** Dernières fiches ouvertes, la plus récente d'abord. */ vus: string[]
}
export interface Categorie { id: string; nom: string }
export interface Carnet { note?: number; texte?: string; fois?: number; dernier?: string }
const CLE = 'kifrigo'
export const DEFAUT: Etat = { version: 1, pret: false, stock: {}, basiques: BASIQUES_DEFAUT, equipement: ['plaques', 'four'], allergies: [], jamais: [], personnes: 2, theme: 'auto', mouvement: true, aimes: [], categories: [], rangement: {}, afaire: [], refus: {}, courses: [], deja: {}, pris: [], ajouts: [], semaine: {}, carnet: {}, doubles: {}, echanges: {}, menu: { heure: '19:30' }, astuces: [], perso: [], vus: [] }
const objet = (x: unknown) => !!x && typeof x === 'object' && !Array.isArray(x)
/** Remet d'aplomb un état ancien, abîmé ou venu d'une sauvegarde : un aliment disparu du catalogue ne doit jamais bloquer l'app. */
export function assainir(x: Partial<Etat>): Etat {
  const e = { ...DEFAUT, ...x } as Etat, d = DEFAUT as unknown as Record<string, unknown>, v = e as unknown as Record<string, unknown>
  for (const k of Object.keys(DEFAUT)) if (Array.isArray(d[k]) ? !Array.isArray(v[k]) : objet(d[k]) ? !objet(v[k]) : typeof v[k] !== typeof d[k]) v[k] = d[k]
  enregistrerPerso(e.perso = e.perso.filter(p => objet(p) && typeof p.id === 'string' && typeof p.nom === 'string' && typeof p.ingredients === 'string' && typeof p.etapes === 'string'))
  const connu = (id: string) => !!INGREDIENTS[id]
  e.stock = Object.fromEntries(Object.entries(e.stock).filter(([k, s]) => connu(k) && objet(s)))
  e.basiques = e.basiques.filter(connu); e.jamais = e.jamais.filter(id => connu(id) || !!FAMILLES[id])
  e.courses = e.courses.filter(c => objet(c) && typeof c.id === 'string' && c.personnes >= 1)
  e.afaire = e.afaire.filter(c => objet(c) && typeof c.id === 'string' && c.personnes >= 1)
  e.vus = e.vus.filter(id => typeof id === 'string').slice(0, 20)
  e.categories = e.categories.filter(c => objet(c) && typeof c.id === 'string' && typeof c.nom === 'string' && c.nom.trim())
  e.rangement = Object.fromEntries(Object.entries(e.rangement).filter(([p, c]) => e.aimes.includes(p) && e.categories.some(x => x.id === c)))
  e.echanges = Object.fromEntries(Object.entries(e.echanges).map(([p, x]) => [p, objet(x) ? Object.fromEntries(Object.entries(x).filter(([, o]) => o === 'sans' || (objet(o) && connu(o.id) && typeof o.q === 'number'))) : {}]))
  if (!/^\d\d:\d\d$/.test(e.menu.heure ?? '')) e.menu = { ...e.menu, heure: '19:30' }
  e.personnes = Math.min(12, Math.max(1, Math.round(e.personnes) || 2))
  return e
}
/** Vrai si l'appareil n'avait rien en mémoire au lancement, ou quelque chose d'illisible. */
export let etatPerdu = false
function charger(): Etat { try { const b = localStorage.getItem(CLE); if (b) return assainir(JSON.parse(b)) } catch { /* illisible */ } etatPerdu = true; return DEFAUT }
let etat = charger()
const abonnes = new Set<() => void>()
const avertir = () => abonnes.forEach(f => f())
/** La synchronisation note ici ce qui change sur cet appareil. */
let local: ((cles: string[]) => void) | undefined
export const suivreLocal = (f: typeof local) => { local = f }
/** Rend faux si l'appareil n'a plus de place : le changement n'est alors gardé qu'en mémoire. */
export function modifier(f: (e: Etat) => Partial<Etat>): boolean {
  const avant = etat, ok = recevoir(f)
  local?.(differences(avant, etat)); return ok
}
/** Comme modifier, pour ce qui vient d'un autre appareil : rien à renvoyer. */
export function recevoir(f: (e: Etat) => Partial<Etat>): boolean {
  const avant = etat.perso
  etat = { ...etat, ...f(etat) }
  if (etat.perso !== avant) enregistrerPerso(etat.perso)
  let ok = true
  try { localStorage.setItem(CLE, JSON.stringify(etat)) } catch { ok = false }
  avertir(); return ok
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
export const ouvert = (id: string) => { if (etat.vus[0] !== id) modifier(s => ({ vus: [id, ...s.vus.filter(x => x !== id)].slice(0, 20) })) }
/** Un plat cuisiné sort des repas à faire. */
export const cuisine = (id: string) => modifier(s => ({ afaire: s.afaire.filter(c => c.id !== id), carnet: { ...s.carnet, [id]: { ...s.carnet[id], fois: (s.carnet[id]?.fois ?? 0) + 1, dernier: jourDe() } } }))
/** Une copie de tout, pour changer de téléphone. Rend faux si le fichier ne vient pas de Kifrigo. */
export const sauvegarde = (photos?: unknown[]) => JSON.stringify({ kifrigo: 1, etat, ...(photos?.length ? { photos } : {}) })
export function restaurer(texte: string) {
  try { const x = JSON.parse(texte); if (x.kifrigo !== 1 || typeof x.etat !== 'object' || !Array.isArray(x.etat.aimes) || !Array.isArray(x.etat.allergies)) return false; modifier(() => assainir(x.etat)); return true } catch { return false }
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
