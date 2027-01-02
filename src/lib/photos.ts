import { useSyncExternalStore } from 'react'

/** Les photos de nos plats, rangées dans l'appareil (IndexedDB) : trop lourdes pour la mémoire des favoris, et elles n'en sortent que chiffrées, si la synchronisation est activée. */
export interface Photo { id: string; plat: string; date: string; url: string }
interface Rangee { id: string; plat: string; date: string; type: string; octets: ArrayBuffer }
const COTE = 1280
let liste: Photo[] = [], base: Promise<IDBDatabase> | undefined
const abonnes = new Set<() => void>(), poser = (l: Photo[]) => { liste = l; abonnes.forEach(f => f()) }
const ouvrir = () => base ??= new Promise<IDBDatabase>((oui, non) => {
  const r = indexedDB.open('kifrigo-photos', 1)
  r.onupgradeneeded = () => r.result.createObjectStore('photos', { keyPath: 'id' })
  r.onsuccess = () => oui(r.result); r.onerror = () => non(r.error)
}).catch(x => { base = undefined; throw x })
/** Attend la fin de l'écriture, pas seulement la réponse : une photo annoncée « gardée » l'est vraiment. */
async function avec<T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const t = (await ouvrir()).transaction('photos', mode), r = f(t.objectStore('photos'))
  return new Promise((oui, non) => { t.oncomplete = () => oui(r.result); t.onerror = t.onabort = () => non(t.error) })
}
const montrer = (r: Rangee): Photo => ({ id: r.id, plat: r.plat, date: r.date, url: URL.createObjectURL(new Blob([r.octets], { type: r.type })) })
const recentes = (l: Photo[]) => l.sort((a, b) => b.id.localeCompare(a.id))
let lu = false
function lire() { if (lu || typeof indexedDB === 'undefined') return; lu = true; avec<Rangee[]>('readonly', s => s.getAll()).then(l => poser(recentes([...liste, ...l.filter(r => !liste.some(p => p.id === r.id)).map(montrer)]))).catch(() => { lu = false }) }
const sabonner = (f: () => void) => { abonnes.add(f); lire(); return () => { abonnes.delete(f) } }
export const usePhotos = () => useSyncExternalStore(sabonner, () => liste)

/** Réduit la photo du téléphone (souvent 5 Mo) à 1280 pixels de côté, environ 250 Ko. */
async function reduire(f: Blob): Promise<Blob> {
  const url = URL.createObjectURL(f)
  try {
    const i = new Image(); i.src = url; await i.decode()
    const k = Math.min(1, COTE / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas')
    c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k)
    c.getContext('2d')!.drawImage(i, 0, 0, c.width, c.height)
    return await new Promise((oui, non) => c.toBlob(b => b ? oui(b) : non(new Error('photo illisible')), 'image/jpeg', .82))
  } finally { URL.revokeObjectURL(url) }
}
const ranger = async (r: Rangee) => { await avec('readwrite', s => s.put(r)); poser(recentes([montrer(r), ...liste.filter(p => p.id !== r.id)])) }
/** Rend faux si la photo est illisible ou si l'appareil n'a plus de place. */
export async function ajouterPhoto(plat: string, f: Blob, date: string) {
  try {
    const b = await reduire(f), octets = await b.arrayBuffer()
    const id = `${new Date().toISOString()}-${Math.random().toString(36).slice(2, 6)}`
    await ranger({ id, plat, date, type: b.type, octets })
    suivi?.(id, true)
    navigator.storage?.persist?.().catch(() => false)
    return true
  } catch { return false }
}
export async function enleverPhoto(p: Photo) { try { await avec('readwrite', s => s.delete(p.id)); poser(liste.filter(x => x.id !== p.id)); suivi?.(p.id, false); return true } catch { return false } }

// — Pour la synchronisation —
export type InfoPhoto = Pick<Rangee, 'plat' | 'date' | 'type'>
let suivi: ((id: string, ajoutee: boolean) => void) | undefined
/** Prévient quand une photo est ajoutée ou supprimée sur cet appareil. */
export const suivrePhotos = (f: typeof suivi) => { suivi = f }
export const identifiantsPhotos = async () => { try { return await avec<IDBValidKey[]>('readonly', s => s.getAllKeys()) as string[] } catch { return [] } }
export const photoBrute = (id: string) => avec<Rangee | undefined>('readonly', s => s.get(id))
export async function rangerPhoto(id: string, i: InfoPhoto, octets: ArrayBuffer) { try { await ranger({ id, plat: i.plat, date: i.date, type: i.type, octets }); return true } catch { return false } }
export async function oublierPhoto(id: string) { await avec('readwrite', s => s.delete(id)); poser(liste.filter(x => x.id !== id)) }

/** Pour la sauvegarde : chaque photo en texte. */
export async function photosEnTexte() {
  let l: Rangee[]
  try { l = await avec<Rangee[]>('readonly', s => s.getAll()) } catch { return [] }
  return Promise.all(l.map(r => new Promise<{ id: string; plat: string; date: string; image: string }>((oui, non) => { const f = new FileReader(); f.onload = () => oui({ id: r.id, plat: r.plat, date: r.date, image: f.result as string }); f.onerror = () => non(f.error); f.readAsDataURL(new Blob([r.octets], { type: r.type })) })))
}
/** Reprend les photos d'une sauvegarde, sans toucher à celles déjà là. Rend le nombre de photos qui n'ont pas pu l'être. */
export async function reprendrePhotos(l: unknown): Promise<number> {
  let rate = 0
  for (const p of Array.isArray(l) ? l : []) {
    const m = typeof p?.image === 'string' ? /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(p.image) : null
    if (!m || typeof p.id !== 'string' || typeof p.plat !== 'string' || typeof p.date !== 'string') { rate++; continue }
    try { await ranger({ id: p.id, plat: p.plat, date: p.date, type: m[1], octets: Uint8Array.from(atob(m[2]), c => c.charCodeAt(0)).buffer }); suivi?.(p.id, true) } catch { rate++ }
  }
  return rate
}
