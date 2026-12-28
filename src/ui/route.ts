import { useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'
import { lireEtat } from '../lib/etat'

const lire = () => location.hash.replace(/^#/, '') || '/'
const abonnes = new Set<() => void>()
const avertir = () => abonnes.forEach(f => f())
let profondeur = 0
let connue = typeof location === 'undefined' ? '/' : lire()
const positions = new Map<string, number>()
/** Vrai quand on vient de revenir en arrière : on retrouve alors sa place dans la page. */
export let enArriere = false
export const positionDe = (r: string) => positions.get(r) ?? 0
export const useRoute = () => useSyncExternalStore(f => { abonnes.add(f); return () => { abonnes.delete(f) } }, lire)
export const mouvementActif = () => lireEtat().mouvement && !matchMedia('(prefers-reduced-motion: reduce)').matches

function changer(f: () => void, visuel?: HTMLElement | null) {
  positions.set(connue, scrollY)
  const appliquer = () => { if (visuel) visuel.style.viewTransitionName = ''; f(); connue = lire(); flushSync(avertir) }
  if (!document.startViewTransition || !mouvementActif()) return appliquer()
  if (visuel) visuel.style.viewTransitionName = 'visuel'
  document.startViewTransition(appliquer).finished.catch(() => {})
}
/** Ouvre une page. `visuel` est l'image touchée, qui s'agrandit jusqu'à la page suivante. */
export const aller = (r: string, visuel?: HTMLElement | null) => { if (r === lire()) return; enArriere = false; profondeur++; changer(() => history.pushState(null, '', '#' + r), visuel) }
export const remplacer = (r: string) => { enArriere = false; history.replaceState(null, '', '#' + r); connue = r; avertir() }
export const retour = (defaut = '/') => { if (profondeur > 0) { profondeur--; history.back() } else remplacer(defaut) }
if (typeof window !== 'undefined') {
  history.scrollRestoration = 'manual'
  addEventListener('popstate', () => { if (lire() === connue) return; enArriere = true; connue = lire(); avertir() })
  // Un vrai lien #/… passe aussi par ici.
  addEventListener('hashchange', () => { if (lire() === connue) return; enArriere = false; profondeur++; connue = lire(); avertir() })
}
