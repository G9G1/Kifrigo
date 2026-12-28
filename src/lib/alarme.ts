import { useEffect, useState } from 'react'
/**
 * Alarme écran verrouillé. Un site gratuit ne peut pas programmer un réveil : on laisse jouer un son
 * presque inaudible, ce qui évite en général que le téléphone endorme l'app, puis on passe à l'alarme.
 * C'est un choix de l'utilisateur, car ce son peut couper la musique d'une autre application.
 */
const CLE = 'kifrigo-alarme'
let active = false
try { active = localStorage.getItem(CLE) === '1' } catch { /* réglage perdu : coupé */ }
export const alarmeActive = () => active

function wav(secondes: number, f: (t: number) => number) {
  const H = 16000, n = Math.round(secondes * H), b = new DataView(new ArrayBuffer(44 + n * 2))
  const mot = (p: number, s: string) => [...s].forEach((c, i) => b.setUint8(p + i, c.charCodeAt(0)))
  mot(0, 'RIFF'); b.setUint32(4, 36 + n * 2, true); mot(8, 'WAVEfmt '); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true)
  b.setUint32(24, H, true); b.setUint32(28, H * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); mot(36, 'data'); b.setUint32(40, n * 2, true)
  for (let i = 0; i < n; i++) b.setInt16(44 + i * 2, Math.round(f(i / H) * 32767), true)
  return URL.createObjectURL(new Blob([b], { type: 'audio/wav' }))
}
const veille = () => wav(10, t => Math.sin(2 * Math.PI * 40 * t) * 0.0012)
// Quatre notes, puis un silence : 2 secondes en boucle.
const sonnerie = () => wav(2, t => { const k = Math.floor(t / 0.22), u = t - k * 0.22; return k > 3 || u > 0.2 ? 0 : Math.sin(2 * Math.PI * [880, 1175, 880, 1175][k] * t) * 0.6 * Math.min(1, u / 0.01) * Math.exp(-u * 9) })

let lecteur: HTMLAudioElement | undefined, mode = '', sons: Record<string, string> = {}
/** Vrai quand le lecteur s'occupe lui-même de la sonnerie. */
export const sonneEnFond = () => mode === 'sonne' && !!lecteur && !lecteur.paused
export function reglerFond(voulu: '' | 'veille' | 'sonne', titre = '', arret?: () => void) {
  if (!active || typeof Audio === 'undefined') voulu = ''
  if (voulu === mode && (!voulu || !lecteur?.paused)) return
  mode = voulu
  if (!voulu) { lecteur?.pause(); if ('mediaSession' in navigator) navigator.mediaSession.metadata = null; return }
  lecteur ??= new Audio(); lecteur.loop = true
  lecteur.src = sons[voulu] ??= voulu === 'veille' ? veille() : sonnerie()
  void lecteur.play().catch(() => { /* il faudra toucher l'écran */ })
  if ('mediaSession' in navigator) {
    navigator.mediaSession.metadata = new MediaMetadata({ title: voulu === 'sonne' ? `C’est prêt : ${titre}` : `Minuteur : ${titre}`, artist: 'Kifrigo', artwork: [{ src: './logo-192.png', sizes: '192x192', type: 'image/png' }] })
    // Pause sur l'écran verrouillé : arrête l'alarme si elle sonne, sinon le minuteur continue.
    try { navigator.mediaSession.setActionHandler('pause', () => { if (mode === 'sonne') arret?.(); else void lecteur?.play() }) } catch { /* bouton absent */ }
  }
}
export async function notifier(nom: string) {
  if (!active || typeof Notification === 'undefined' || Notification.permission !== 'granted' || document.visibilityState === 'visible') return
  try { const sw = await navigator.serviceWorker?.getRegistration(); await sw?.showNotification('C’est prêt', { body: nom, icon: './logo-192.png', tag: 'kifrigo-' + nom, requireInteraction: true }) } catch { /* le son reste */ }
}
export async function choisirAlarme(oui: boolean) {
  active = oui
  try { localStorage.setItem(CLE, oui ? '1' : '0') } catch { /* mémoire seule */ }
  if (oui && typeof Notification !== 'undefined' && Notification.permission === 'default') try { await Notification.requestPermission() } catch { /* refusé */ }
}
/** Garde l'écran allumé tant que `voulu`, et reprend le verrou après un passage en arrière-plan. */
export function useEcranAllume(voulu = true) {
  const [ok, setOk] = useState<boolean>()
  useEffect(() => {
    if (!voulu) return
    let v: WakeLockSentinel | undefined, fini = false
    const prendre = async () => { if (document.visibilityState !== 'visible') return; try { const w = await navigator.wakeLock.request('screen'); if (fini) void w.release(); else { v = w; setOk(true) } } catch { setOk(false) } }
    void prendre(); document.addEventListener('visibilitychange', prendre)
    return () => { fini = true; document.removeEventListener('visibilitychange', prendre); void v?.release() }
  }, [voulu])
  return ok
}
