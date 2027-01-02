import type { Etat } from './etat'
import { memeNom } from './noms'

/**
 * L'état découpé en petits morceaux indépendants, pour que deux appareils modifient des choses différentes sans s'écraser.
 * Une clé est un tableau JSON : ["stock","lait"], ["aimes","carbonara"], ["carnet","carbonara","note"], ["personnes"].
 * Le thème, les animations, les astuces et les plats vus restent propres à chaque appareil.
 */
const TABLES = ['stock', 'rangement', 'refus', 'deja', 'semaine', 'doubles', 'echanges'] as const
const ENSEMBLES = ['basiques', 'equipement', 'allergies', 'jamais', 'aimes', 'pris', 'ajouts'] as const
const LISTES = ['categories', 'afaire', 'courses', 'perso'] as const
const SIMPLES = ['personnes', 'menu'] as const
const CHAMPS = [...TABLES, ...ENSEMBLES, ...LISTES, ...SIMPLES, 'carnet'] as const
type Champ = typeof CHAMPS[number]
/** Une valeur absente ou effacée vaut null. */
export type Morceaux = Map<string, unknown>
const dans = (l: readonly string[], x: string) => l.includes(x)

function morceauxDe(e: Etat, champ: Champ): Morceaux {
  const m: Morceaux = new Map(), v = e[champ] as never, cle = (...x: string[]) => JSON.stringify([champ, ...x])
  if (dans(SIMPLES, champ)) m.set(cle(), v)
  else if (dans(ENSEMBLES, champ)) for (const x of v as string[]) m.set(cle(x), true)
  else if (dans(LISTES, champ)) for (const x of v as { id: string }[]) m.set(cle(x.id), x)
  else if (champ === 'carnet') for (const [id, c] of Object.entries(e.carnet)) for (const [k, x] of Object.entries(c)) { if (x !== undefined) m.set(cle(id, k), x) }
  else for (const [k, x] of Object.entries(v as object)) m.set(cle(k), x)
  return m
}
export const morceaux = (e: Etat): Morceaux => new Map(CHAMPS.flatMap(c => [...morceauxDe(e, c)]))
const pareil = (a: unknown, b: unknown) => a === b || JSON.stringify(a) === JSON.stringify(b)
/** Les clés qui ont changé entre deux états, suppressions comprises. */
export function differences(avant: Etat, apres: Etat): string[] {
  return CHAMPS.filter(c => avant[c] !== apres[c]).flatMap(c => {
    const a = morceauxDe(avant, c), b = morceauxDe(apres, c)
    return [...new Set([...a.keys(), ...b.keys()])].filter(k => !pareil(a.get(k), b.get(k)))
  })
}
/** Pose des morceaux reçus d'un autre appareil. Ce qui vient d'une version plus récente et n'est pas connu ici est laissé de côté. */
export function appliquer(e: Etat, recus: Iterable<[string, unknown]>): Etat {
  const r = { ...e } as unknown as Record<string, unknown>, neufs = new Set<string>()
  // Une seule copie par champ, même pour des centaines de morceaux.
  const neuf = <T,>(champ: string, copier: (x: T) => T) => { if (!neufs.has(champ)) { neufs.add(champ); r[champ] = copier(r[champ] as T) } return r[champ] as T }
  for (const [cle, v] of recus) {
    const [champ, id, sous] = JSON.parse(cle) as string[]
    if (dans(SIMPLES, champ)) { if (v !== null) r[champ] = v; continue }
    if (!dans(CHAMPS, champ) || typeof id !== 'string' || id === '__proto__') continue
    if (champ === 'carnet') {
      const t = neuf<Record<string, Record<string, unknown>>>(champ, x => ({ ...x })), c = { ...t[id] }
      if (v === null) delete c[sous]; else c[sous] = v
      if (Object.keys(c).length) t[id] = c; else delete t[id]
    } else if (dans(TABLES, champ)) { const t = neuf<Record<string, unknown>>(champ, x => ({ ...x })); if (v === null) delete t[id]; else t[id] = v }
    else {
      const l = neuf<unknown[]>(champ, x => [...x]), k = dans(LISTES, champ) ? l.findIndex(x => (x as { id: string }).id === id) : l.indexOf(id), x = dans(LISTES, champ) ? v : id
      if (v === null) { if (k >= 0) l.splice(k, 1) } else if (k >= 0) l[k] = x; else l.push(x)
    }
  }
  return r as unknown as Etat
}
/**
 * Un appareil déjà rempli rejoint les autres : on réunit, on ne perd rien. En cas de désaccord, la version en ligne gagne,
 * sauf pour les notes écrites, qui sont mises bout à bout. Rend aussi les clés à envoyer.
 */
export function reunir(local: Etat, distant: Morceaux, defaut: Etat): { etat: Etat; aEnvoyer: string[] } {
  // « Desserts » créé sur les deux appareils ne doit faire qu'une catégorie.
  const enLigne = [...distant].filter(([k, v]) => v && k.startsWith('["categories"')).map(([, v]) => v as Etat['categories'][number])
  const nouvelId = new Map(local.categories.flatMap(c => { const d = enLigne.find(x => x.id !== c.id && memeNom(x.nom, c.nom)); return d ? [[c.id, d.id] as const] : [] }))
  const e: Etat = { ...local, categories: local.categories.filter(c => !nouvelId.has(c.id)), rangement: Object.fromEntries(Object.entries(local.rangement).map(([p, c]) => [p, nouvelId.get(c) ?? c])) }
  const ici = morceaux(e), deBase = morceaux(defaut), poser: [string, unknown][] = [], aEnvoyer = [...ici.keys()].filter(k => !distant.has(k))
  for (const [k, v] of distant) {
    const mien = ici.get(k)
    if (v === null) { if (mien !== undefined && !deBase.has(k)) aEnvoyer.push(k); else poser.push([k, v]) }
    else if (typeof mien === 'string' && typeof v === 'string' && /^\["carnet",.*,"texte"\]$/.test(k) && mien.trim() && !v.includes(mien)) { poser.push([k, mien.includes(v) ? mien : `${v}\n${mien}`]); aEnvoyer.push(k) }
    else poser.push([k, v])
  }
  return { etat: appliquer(e, poser), aEnvoyer }
}
