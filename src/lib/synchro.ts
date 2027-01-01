import { useSyncExternalStore } from 'react'
import { ADRESSE } from './adresse'
import { INGREDIENTS } from './donnees'
import { lireCode, nouveauCode, ouvrirCoffre, type Coffre } from './coffre'
import { DEFAUT, assainir, etatPerdu, lireEtat, recevoir, suivreLocal } from './etat'
import { appliquer, morceaux, reunir, type Morceaux } from './fusion'
import { identifiantsPhotos, oublierPhoto, photoBrute, rangerPhoto, suivrePhotos, type InfoPhoto } from './photos'

/**
 * Le téléphone et la tablette partagent les mêmes données par une base Firebase gratuite, sans compte : le code tient lieu de clé.
 * Chaque changement fait ici attend dans `attente` jusqu'à ce qu'il soit envoyé, même après un redémarrage ou sans réseau.
 * Pour un même morceau, le dernier envoi arrivé en ligne gagne. L'heure est celle de la base, pas celle des appareils.
 */
export const SYNCHRO_PRETE = !!ADRESSE
const CLE = 'kifrigo-synchro', MAX_TEXTE = 1_000_000, MAX_PHOTO = 3_000_000
interface Suivi { code: string; /** Dernière heure reçue. */ depuis: number; version: string; /** Clé → numéro du changement. */ attente: Record<string, number>; envoyer: string[]; supprimer: string[]; prendre: Record<string, InfoPhoto> }
interface Ligne { t: number; d: string }
export type Statut = 'arret' | 'attente' | 'ok' | 'horsligne'
/** Change à chaque version publiée : on relit alors tout, car la nouvelle version connaît peut-être des aliments que l'ancienne avait ignorés. */
const VERSION = `${import.meta.url} ${Object.keys(INGREDIENTS).length}`

const lire = (): Suivi | undefined => { try { return JSON.parse(localStorage.getItem(CLE) ?? 'null') ?? undefined } catch { return undefined } }
const ecrire = (s: Suivi) => { try { localStorage.setItem(CLE, JSON.stringify(s)) } catch { /* plus de place : le prochain essai renverra */ } }
const changer = (f: (s: Suivi) => void) => { const s = lire(); if (s) { f(s); ecrire(s) } }

let vue: { code?: string; statut: Statut } = { statut: 'arret' }
const abonnes = new Set<() => void>()
const montrer = (statut: Statut, code = vue.code) => { if (vue.statut !== statut || vue.code !== code) { vue = { statut, code }; abonnes.forEach(f => f()) } }
export const useSynchro = () => useSyncExternalStore(f => { abonnes.add(f); return () => { abonnes.delete(f) } }, () => vue)

let coffre: Coffre | undefined, flux: EventSource | undefined, essai = 0, minuterie: ReturnType<typeof setTimeout> | undefined, reprise: ReturnType<typeof setTimeout> | undefined, numero = Date.now()
const url = (c: Coffre, suite: string) => `${ADRESSE}/foyers/${c.foyer}/${suite}`
async function appel(c: Coffre, suite: string, methode = 'GET', corps?: unknown) {
  const r = await fetch(url(c, suite), { method: methode, cache: 'no-store', body: corps === undefined ? undefined : JSON.stringify(corps), signal: AbortSignal.timeout(60_000) })
  if (!r.ok) throw new Error(`synchro ${r.status}`)
  return r.json()
}
const fermer = (c: Coffre, x: unknown) => c.fermer(new TextEncoder().encode(JSON.stringify(x)))
async function dechiffrer(c: Coffre, l: Ligne[]): Promise<Morceaux> {
  const m: Morceaux = new Map()
  for (const x of [...l].sort((a, b) => a.t - b.t)) try { const [cle, v] = JSON.parse(new TextDecoder().decode(await c.ouvrir(x.d))); m.set(cle, v) } catch { /* ligne abîmée */ }
  return m
}
const clePhoto = (id: string) => JSON.stringify(['photo', id])
const idPhoto = (cle: string) => cle.startsWith('["photo",') ? (JSON.parse(cle) as string[])[1] : undefined

// — Envoi —
function planifier(delai = 500) { clearTimeout(minuterie); minuterie = setTimeout(() => void synchroniser(), delai) }
let enCours: Promise<void> | undefined, encore = false
function synchroniser(): Promise<void> {
  if (enCours) { encore = true; return enCours }
  return enCours = (async () => {
    const c = coffre
    if (!c) return
    try {
      do { encore = false; await envoyer(c); await envoyerPhotos(c); await prendrePhotos(c) } while (encore && coffre === c)
      if (coffre === c) montrer(flux?.readyState === 1 && !Object.keys(lire()?.attente ?? {}).length ? 'ok' : 'attente')
    } catch { if (coffre === c) { montrer('horsligne'); retenter() } }
  })().finally(() => { enCours = undefined })
}
async function envoyer(c: Coffre) {
  const s = lire(), cles = Object.keys(s?.attente ?? {})
  if (!s || !cles.length) return
  montrer('attente')
  const ici = morceaux(lireEtat())
  let lot: Record<string, unknown> = {}, faites: string[] = [], poids = 0
  const partir = async () => {
    if (!faites.length || coffre !== c) return
    await appel(c, 'e.json?print=silent', 'PATCH', lot).catch(x => { if (!(x instanceof SyntaxError)) throw x /* réponse vide : c'est envoyé */ })
    // Un morceau modifié pendant l'envoi reste en attente.
    if (coffre === c) changer(n => { for (const k of faites) if (n.attente[k] === s.attente[k]) delete n.attente[k] })
    lot = {}; faites = []; poids = 0
  }
  for (const k of cles) {
    let v = ici.get(k) ?? null, d = await fermer(c, [k, v])
    if (d.length >= MAX_TEXTE && v && typeof v === 'object' && 'photo' in v) { v = { ...v, photo: undefined }; d = await fermer(c, [k, v]) }
    if (d.length >= MAX_TEXTE) { changer(n => { delete n.attente[k] }); continue }
    lot[await c.nom(k)] = { t: { '.sv': 'timestamp' }, d }; faites.push(k); poids += d.length
    if (poids > 1_500_000 || faites.length >= 400) await partir()
  }
  await partir()
}
async function envoyerPhotos(c: Coffre) {
  for (const id of lire()?.envoyer ?? []) {
    const p = await photoBrute(id), nom = await c.nom(clePhoto(id)), image = p && await c.fermer(new Uint8Array(p.octets))
    if (coffre !== c) return
    // L'image part d'abord : quand l'autre appareil apprend qu'elle existe, elle est déjà là.
    if (p && image && image.length < MAX_PHOTO) {
      await appel(c, `p/${nom}.json?print=silent`, 'PUT', image).catch(x => { if (!(x instanceof SyntaxError)) throw x })
      await appel(c, 'e.json', 'PATCH', { [nom]: { t: { '.sv': 'timestamp' }, d: await fermer(c, [clePhoto(id), { plat: p.plat, date: p.date, type: p.type }]) } })
    }
    if (coffre === c) changer(s => { s.envoyer = s.envoyer.filter(x => x !== id) })
  }
  for (const id of lire()?.supprimer ?? []) {
    const nom = await c.nom(clePhoto(id))
    if (coffre !== c) return
    await appel(c, 'e.json', 'PATCH', { [nom]: { t: { '.sv': 'timestamp' }, d: await fermer(c, [clePhoto(id), null]) } })
    await appel(c, `p/${nom}.json`, 'DELETE')
    if (coffre === c) changer(s => { s.supprimer = s.supprimer.filter(x => x !== id) })
  }
}

// — Réception —
async function prendrePhotos(c: Coffre) {
  for (const [id, info] of Object.entries(lire()?.prendre ?? {})) {
    const image = await appel(c, `p/${await c.nom(clePhoto(id))}.json`) as string | null
    if (coffre !== c || !lire()?.prendre[id]) continue
    // Pas de place sur l'appareil : on réessaiera à la prochaine ouverture.
    if (image) { let octets; try { octets = await c.ouvrir(image) } catch { /* image abîmée */ } if (octets && !await rangerPhoto(id, info, octets.buffer)) continue }
    changer(s => { delete s.prendre[id] })
  }
}
async function noterPhotos(m: Morceaux) {
  const recues = [...m].flatMap(([k, v]) => { const id = idPhoto(k); return id ? [[id, v as InfoPhoto | null] as const] : [] })
  if (!recues.length) return
  const ici = new Set(await identifiantsPhotos())
  for (const [id, info] of recues) {
    if (info === null) { if (ici.has(id)) await oublierPhoto(id); changer(s => { delete s.prendre[id]; s.envoyer = s.envoyer.filter(x => x !== id) }) }
    else if (!ici.has(id)) changer(s => { if (!s.supprimer.includes(id)) s.prendre[id] = info })
  }
}
let recues: Ligne[] = [], lot: ReturnType<typeof setTimeout> | undefined, file = Promise.resolve()
/** Les messages proches sont posés ensemble : un favori et sa catégorie arrivent parfois en deux fois. */
function recu(c: Coffre, l: Ligne[]) {
  recues.push(...l); clearTimeout(lot)
  lot = setTimeout(() => {
    const ensemble = recues; recues = []
    file = file.then(async () => {
      const m = await dechiffrer(c, ensemble)
      if (coffre !== c) return
      await noterPhotos(m)
      const attente = lire()?.attente ?? {}, vrais = [...m].filter(([k]) => !idPhoto(k) && !(k in attente))
      if (vrais.length) recevoir(e => assainir(appliquer(e, vrais)))
      changer(s => { s.depuis = Math.max(s.depuis, ...ensemble.map(x => x.t)) })
      planifier(0)
    }).catch(() => {})
  }, 120)
}
const estLigne = (x: unknown): x is Ligne => !!x && typeof (x as Ligne).t === 'number' && typeof (x as Ligne).d === 'string'
function ecouter() {
  const c = coffre, s = lire()
  if (!c || !s || flux) return
  const f = flux = new EventSource(url(c, `e.json?orderBy=${encodeURIComponent('"t"')}&startAt=${s.depuis}`))
  const lireMessage = (m: MessageEvent<string>) => {
    if (flux !== f) return
    essai = 0
    const { path, data } = JSON.parse(m.data) as { path: string; data: unknown }
    if (path === '/') recu(c, Object.values(data ?? {}).filter(estLigne))
    else if (estLigne(data)) recu(c, [data])
    // Un message partiel : on relit la ligne entière.
    else if (data !== null) void appel(c, `e/${path.split('/')[1]}.json`).then(x => { if (estLigne(x)) recu(c, [x]) }).catch(() => couper(true))
    planifier(0)
  }
  f.addEventListener('put', lireMessage as EventListener); f.addEventListener('patch', lireMessage as EventListener)
  f.addEventListener('cancel', () => couper(true))
  f.onerror = () => { if (flux === f) { montrer('horsligne'); couper(true) } }
}
function couper(reprendre = false) { flux?.close(); flux = undefined; if (reprendre) retenter() }
/** 2 s, 4 s, 8 s… jusqu'à 2 minutes. Le retour du réseau ou de l'app relance tout de suite. */
function retenter() { clearTimeout(reprise); reprise = setTimeout(reveiller, Math.min(120_000, 2000 * 2 ** essai++)) }
function reveiller() { if (!coffre || document.visibilityState !== 'visible') return; clearTimeout(reprise); ecouter(); planifier(0) }

// — Mise en route —
let branche = false
function brancher() {
  if (branche) return
  branche = true
  suivreLocal(cles => { if (!cles.length || !lire()) return; changer(s => { for (const k of cles) s.attente[k] = ++numero }); planifier() })
  suivrePhotos((id, ajoutee) => { if (!lire()) return; changer(s => { if (ajoutee) s.envoyer.push(id); else if (s.envoyer.includes(id)) s.envoyer = s.envoyer.filter(x => x !== id); else s.supprimer.push(id) }); planifier() })
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { essai = 0; reveiller() } else { planifier(0); couper() } })
  addEventListener('online', () => { essai = 0; couper(); reveiller() })
}
/** Au lancement de l'app. */
export async function demarrerSynchro() {
  const s = lire()
  if (!SYNCHRO_PRETE || !s) return
  // Mémoire de l'appareil effacée, ou nouvelle version : on reprend tout depuis la base.
  if (etatPerdu || s.version !== VERSION) changer(x => { x.depuis = 0; x.version = VERSION })
  brancher(); montrer('attente', s.code)
  const c = await ouvrirCoffre(s.code)
  if (lire()?.code !== s.code) return
  coffre = c; reveiller()
}
const suivi = (code: string): Suivi => ({ code, depuis: 0, version: VERSION, attente: {}, envoyer: [], supprimer: [], prendre: {} })
const marquer = (l: string[]) => Object.fromEntries(l.map(k => [k, ++numero]))
/** Premier appareil : tout ce qu'il a part en ligne. Rend faux si la base ne répond pas. */
export async function creerSynchro() {
  const code = nouveauCode(), c = await ouvrirCoffre(code)
  try { await appel(c, 'e.json?shallow=true') } catch { return false }
  // Les photos d'abord : rien ne doit pouvoir changer entre la lecture de l'état et le début du suivi.
  const s = suivi(code); s.envoyer = await identifiantsPhotos()
  const ici = morceaux(lireEtat())
  // Les réglages de départ retirés ici (« pas de four ») doivent l'être aussi ailleurs.
  s.attente = marquer([...new Set([...ici.keys(), ...morceaux(DEFAUT).keys()])])
  ecrire(s); brancher(); coffre = c; montrer('attente', code); ecouter(); await synchroniser()
  return true
}
/** Deuxième appareil : ses données et celles en ligne sont réunies. */
export async function rejoindreSynchro(texteCode: string): Promise<'ok' | 'code' | 'inconnu' | 'reseau'> {
  const code = lireCode(texteCode)
  if (!code) return 'code'
  const c = await ouvrirCoffre(code)
  let lignes: Ligne[]
  try { lignes = Object.values(await appel(c, 'e.json') ?? {}).filter(estLigne) } catch { return 'reseau' }
  if (!lignes.length) return 'inconnu'
  const m = await dechiffrer(c, lignes), photos = [...m].filter(([k]) => idPhoto(k)), vrais: Morceaux = new Map([...m].filter(([k]) => !idPhoto(k))), ici = await identifiantsPhotos()
  const s = suivi(code), { etat, aEnvoyer } = reunir(lireEtat(), vrais, DEFAUT)
  s.attente = marquer(aEnvoyer); s.depuis = Math.max(...lignes.map(l => l.t))
  s.envoyer = ici.filter(id => !m.get(clePhoto(id)))
  s.prendre = Object.fromEntries(photos.filter(([k, v]) => v && !ici.includes(idPhoto(k)!)).map(([k, v]) => [idPhoto(k)!, v as InfoPhoto]))
  ecrire(s); brancher(); recevoir(() => assainir(etat)); coffre = c; montrer('attente', code); ecouter(); planifier(0)
  return 'ok'
}
/** Cet appareil garde ses données, mais ne reçoit et n'envoie plus rien. */
export function quitterSynchro() { couper(); clearTimeout(reprise); clearTimeout(minuterie); coffre = undefined; recues = []; localStorage.removeItem(CLE); vue = { statut: 'arret' }; abonnes.forEach(f => f()) }
