import { useSyncExternalStore } from 'react'
/**
 * L'app installée garde une copie d'elle-même pour marcher hors connexion. Sur iPhone elle reste en mémoire des jours :
 * sans ceci, les nouvelles recettes n'arrivaient qu'après l'avoir fermée puis rouverte deux fois.
 * On cherche une nouvelle version à l'ouverture et à chaque retour, puis on l'affiche dès que ça ne dérange pas.
 */
const REPRISE = 'kifrigo-reprise', PAUSE = 60_000
let prete = false, touchee = false, derniere = 0
const abonnes = new Set<() => void>()
export const useVersionPrete = () => useSyncExternalStore(f => { abonnes.add(f); return () => { abonnes.delete(f) } }, () => prete)

export interface Moment { visible: boolean; touchee: boolean; route: string; saisie: boolean; feuille: boolean; minuteur: boolean }
/** Recharger ne doit couper ni une recette en cours, ni un minuteur, ni ce qu'on est en train d'écrire. */
export const peutAfficher = (m: Moment) => m.visible && !m.touchee && !m.saisie && !m.feuille && !m.minuteur && !/^\/(cuisiner|ajouter)(\/|$)/.test(m.route)

/** Ce qui doit survivre au rechargement, comme la recherche en cours. */
let garder: (() => unknown) | undefined
export const garderPourReprise = (f: () => unknown) => { garder = f }
export function reprise<T>(): T | undefined {
  try { const t = sessionStorage.getItem(REPRISE); sessionStorage.removeItem(REPRISE); return t ? JSON.parse(t) as T : undefined } catch { return undefined }
}
export function afficherVersion() {
  try { sessionStorage.setItem(REPRISE, JSON.stringify(garder?.())) } catch { /* recherche perdue */ }
  location.reload()
}

export function suivreVersions(minuteurEnCours: () => boolean) {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  const sw = navigator.serviceWorker
  let installee = !!sw.controller, reg: ServiceWorkerRegistration | undefined
  const essayer = () => {
    if (!prete) return
    const a = document.activeElement
    if (peutAfficher({ visible: document.visibilityState === 'visible', touchee, route: location.hash.slice(1), saisie: !!a?.matches('input, textarea, select'), feuille: !!document.querySelector('dialog[open]'), minuteur: minuteurEnCours() })) afficherVersion()
  }
  const chercher = () => { if (!reg || Date.now() - derniere < PAUSE) return; derniere = Date.now(); reg.update().catch(() => { derniere = 0 /* hors connexion */ }) }
  // La toute première installation prend aussi la main, mais il n'y a rien de neuf à montrer.
  sw.addEventListener('controllerchange', () => { if (!installee) { installee = true; return } prete = true; abonnes.forEach(f => f()); essayer() })
  // Répond au service worker (public/service.js) : cette page se met à jour elle-même.
  sw.addEventListener('message', e => { if (e.data === 'kifrigo-version') e.ports[0]?.postMessage('ok') })
  sw.startMessages()
  for (const n of ['pointerdown', 'keydown']) addEventListener(n, () => { touchee = true }, { capture: true, passive: true })
  document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible') return; touchee = false; essayer(); chercher() })
  addEventListener('online', chercher)
  setInterval(() => { if (document.visibilityState === 'visible') chercher() }, 30 * PAUSE)
  addEventListener('load', () => void sw.register('./sw.js', { scope: './', updateViaCache: 'none' }).then(r => { reg = r; derniere = Date.now() }).catch(() => { /* l'app marche sans */ }))
}
