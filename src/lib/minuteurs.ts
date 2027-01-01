import { useEffect, useSyncExternalStore, useState } from 'react'
import { debloquerLecteur, notifier, reglerFond, sonneVraiment } from './alarme'
/** Chaque minuteur garde son heure de fin réelle : il reste juste après une veille ou un rechargement. */
export interface Minuteur { id: string; nom: string; recette: string; total: number; fin?: number; reste?: number; sonne?: boolean }
const CLE = 'kifrigo-minuteurs'
const lire = (): Minuteur[] => { try { return JSON.parse(localStorage.getItem(CLE) ?? '[]') } catch { return [] } }
let liste: Minuteur[] = typeof localStorage === 'undefined' ? [] : lire()
const abonnes = new Set<() => void>()
function poser(l: Minuteur[]) { liste = l; try { localStorage.setItem(CLE, JSON.stringify(l)) } catch { /* mémoire seule */ } abonnes.forEach(f => f()); syncFond() }
/** Accorde le son de fond à l'état des minuteurs. */
export function syncFond() {
  const s = liste.find(m => m.sonne), p = liste.filter(m => m.fin !== undefined).sort((a, b) => a.fin! - b.fin!)[0]
  if (s) reglerFond('sonne', s.nom, () => liste.filter(m => m.sonne).forEach(m => arreter(m.id))); else reglerFond(p ? 'veille' : '', p?.nom)
}
export const resteDe = (m: Minuteur, t = Date.now()) => m.fin !== undefined ? Math.max(0, Math.ceil((m.fin - t) / 1000)) : m.reste ?? 0
export const enPause = (m: Minuteur) => m.fin === undefined && !m.sonne
export function lancer(id: string, nom: string, recette: string, secondes: number) {
  preparerSon()
  poser([...liste.filter(m => m.id !== id), { id, nom, recette, total: secondes, fin: Date.now() + secondes * 1000 }])
}
const maj = (id: string, f: (m: Minuteur) => Minuteur) => poser(liste.map(m => m.id === id ? f(m) : m))
export const pause = (id: string) => maj(id, m => ({ ...m, reste: resteDe(m), fin: undefined }))
export const reprendre = (id: string) => { preparerSon(); maj(id, m => ({ ...m, fin: Date.now() + (m.reste ?? 0) * 1000, reste: undefined })) }
export const plusUne = (id: string) => maj(id, m => m.sonne ? { ...m, sonne: false, total: m.total + 60, fin: Date.now() + 60000 } : m.fin !== undefined ? { ...m, total: m.total + 60, fin: m.fin + 60000 } : { ...m, total: m.total + 60, reste: (m.reste ?? 0) + 60 })
export const arreter = (id: string) => poser(liste.filter(m => m.id !== id))
export const minuteurEnCours = () => liste.some(m => m.fin !== undefined || m.sonne)
export const useMinuteurs = () => useSyncExternalStore(f => { abonnes.add(f); return () => { abonnes.delete(f) } }, () => liste)
export function useTic(actif: boolean) {
  const [, s] = useState(0)
  useEffect(() => { if (!actif) return; const i = setInterval(() => s(n => n + 1), 500); return () => clearInterval(i) }, [actif])
}
let ctx: AudioContext | undefined
/** Le son doit être débloqué par un geste, sinon iPhone et Android le refusent. */
export function preparerSon() { debloquerLecteur(); try { ctx ??= new AudioContext(); void ctx.resume().catch(() => {}) } catch { /* pas de son */ } }
/** Secours : quelques notes Web Audio si le lecteur n'a pas pu démarrer. */
async function notes() {
  if (!ctx || await sonneVraiment() || !liste.some(m => m.sonne)) return
  // iOS suspend le contexte après un appel ou un passage en arrière-plan.
  if (ctx.state !== 'running') { void ctx.resume().catch(() => {}); return }
  for (const [i, f] of [880, 1175, 880, 1175].entries()) {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + i * 0.22
    o.frequency.value = f; o.type = 'triangle'; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2)
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + 0.21)
  }
}
export function biper() {
  syncFond() // relance le lecteur s'il a été interrompu
  void notes()
  navigator.vibrate?.([300, 120, 300])
}
export function demarrerSurveillance() {
  let dernier = 0
  const verifier = () => {
    const t = Date.now()
    const finis = liste.filter(m => m.fin !== undefined && m.fin <= t)
    if (finis.length) poser(liste.map(m => m.fin !== undefined && m.fin <= t ? { ...m, fin: undefined, reste: 0, sonne: true } : m))
    finis.forEach(m => void notifier(m.nom))
    if (liste.some(m => m.sonne) && t - dernier > 2000) { dernier = t; biper() }
  }
  const i = setInterval(verifier, 500)
  document.addEventListener('visibilitychange', verifier)
  // Au doigt, seule la fin du toucher compte comme un geste qui autorise le son.
  for (const geste of ['touchend', 'click']) document.addEventListener(geste, () => { if (liste.length) { preparerSon(); syncFond() } })
  window.addEventListener('storage', e => { if (e.key === CLE) { liste = lire(); abonnes.forEach(f => f()) } })
  verifier()
  return () => clearInterval(i)
}
export const horloge = (s: number) => { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = String(s % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${x}` : `${m}:${x}` }
