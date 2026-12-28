import { useSyncExternalStore } from 'react'
const lire = () => location.hash.replace(/^#/, '') || '/'
export const useRoute = () => useSyncExternalStore(f => { addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, lire)
let profondeur = 0
export const aller = (r: string) => { profondeur++; location.hash = r }
export const remplacer = (r: string) => { history.replaceState(null, '', '#' + r); dispatchEvent(new HashChangeEvent('hashchange')) }
export const retour = (defaut = '/') => { if (profondeur > 0) { profondeur--; history.back() } else remplacer(defaut) }
