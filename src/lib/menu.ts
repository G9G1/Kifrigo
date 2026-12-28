import { calculer } from './quantites'
import type { Etape, LigneIngredient, Recette } from './types'

export type Role = 'entree' | 'plat' | 'dessert'
export const ROLES: [Role, string][] = [['entree', 'Entrée'], ['plat', 'Plat'], ['dessert', 'Dessert']]
export interface Choix { role: Role; r: Recette; personnes: number }
/** Une étape placée dans le temps, en minutes avant de passer à table (négatif). */
export interface Pose { role: Role; nom: string; etape: Etape; debut: number; fin: number; mains: number }
interface Tache { etape: Etape; mains: number; attente: number; four?: number; lance: boolean }

/** Durée où tes mains sont prises, puis attente pendant laquelle tu peux faire autre chose. */
function taches(r: Recette): Tache[] {
  const l = r.etapes.filter(s => !(s.titre === 'Allume le four' && s.four && !s.minuteur)), poids = l.map(s => s.minuteur ? .5 : s.geste === 'couper' ? 2 : 1), total = poids.reduce((a, b) => a + b, 0)
  let four: number | undefined
  const allume = r.etapes.some(s => s.titre === 'Allume le four' && s.four && !s.minuteur)
  for (const s of r.etapes) if (s.four && !s.minuteur) four = s.four
  return l.map((s, k) => {
    if (s.four) four = s.four
    const prep = Math.max(1, Math.round(r.temps.preparation * poids[k] / total)), m = Math.ceil((s.minuteur ?? 0) / 60)
    // À la poêle on surveille ; au four, au frigo ou dans une casserole, on est libre.
    const garde = s.geste === 'poele' ? (m <= 12 || /crêpe|pancake|galette|beignet|blini|frire|frit|risotto|louche|par fournée/i.test(s.titre + s.texte) ? m : 4) : s.geste === 'bouillir' ? /louche par louche|sans arrêter de remuer/i.test(s.texte) ? m : Math.min(m, 2) : m ? 1 : 0
    return { etape: s, mains: prep + garde, attente: m - garde, four: s.geste === 'four' && m ? four : undefined, lance: allume }
  })
}
const PRECHAUFFE = 12
/**
 * Range les étapes de tous les plats à rebours, depuis l'heure du repas : une seule personne cuisine, un seul four,
 * et chaque plat finit le plus tard possible. Ce qui peut attendre (froid, frigo) se fait en premier.
 */
export function planifier(choix: Choix[]): Pose[] {
  const prises: [number, number][] = [], fours: { a: number; b: number; t: number; role: Role; nom: string; etape: Etape; lance: boolean }[] = [], poses: Pose[] = []
  const ordre: Role[] = ['plat', 'entree', 'dessert']
  const file = choix.map(c => ({ ...c, l: taches(c.r), limite: 0 })).sort((a, b) => ordre.indexOf(a.role) - ordre.indexOf(b.role))
  const libre = (a: number, b: number) => prises.every(([x, y]) => b <= x || a >= y)
  const fourLibre = (a: number, b: number, t: number) => fours.every(f => f.t === t || b + PRECHAUFFE <= f.a || a >= f.b + PRECHAUFFE)
  while (file.some(c => c.l.length)) {
    const c = file.filter(c => c.l.length).reduce((x, y) => y.limite > x.limite ? y : x), t = c.l.pop()!, d = t.mains + t.attente
    let a = c.limite - d
    while (!(libre(a, a + t.mains) && (t.four === undefined || fourLibre(a + t.mains - 1, a + d, t.four)))) a--
    prises.push([a, a + t.mains]); c.limite = a
    if (t.four !== undefined) fours.push({ a: a + t.mains - 1, b: a + d, t: t.four, role: c.role, nom: c.r.nom, etape: t.etape, lance: t.lance })
    poses.push({ role: c.role, nom: c.r.nom, etape: t.etape, debut: a, fin: a + d, mains: t.mains })
  }
  // Le four s'allume au bon moment, une fois par température.
  fours.sort((x, y) => x.a - y.a).forEach((f, k) => {
    if (!f.lance) return
    const avant = fours.slice(0, k).filter(x => x.b >= f.a - 20).pop()
    if (avant?.t === f.t) return
    let a = f.a - PRECHAUFFE; const mini = avant ? avant.b : -Infinity
    while (!libre(a, a + 1) && a > mini) a--
    prises.push([a, a + 1])
    poses.push({ role: f.role, nom: f.nom, debut: a, fin: f.a, mains: 1, etape: { titre: avant ? 'Change le four' : 'Allume le four', geste: 'four', four: f.t, texte: `${avant ? 'Passe' : 'Préchauffe'} le four à ${f.t} °C.`, scenes: [{ scene: 'prechauffer', mot: avant ? 'Change la température' : 'Allume le four', aliments: [] }] } })
  })
  return poses.sort((x, y) => x.debut - y.debut || x.fin - y.fin)
}
/** Plats cuits au four bien avant le repas, à cause d'une autre température : à repasser au chaud. */
export const aRechauffer = (l: Pose[]) => [...new Set(l.filter(p => p.role !== 'dessert' && p.etape.geste === 'four' && p.etape.minuteur && p.fin < -25 && !l.some(x => x.role === p.role && x.debut >= p.fin && x.etape.minuteur)).map(p => p.nom))]
/** Températures de four d'une recette. */
export const foursDe = (r: Recette) => [...new Set(r.etapes.filter(s => s.four).map(s => s.four!))]
export const dureeMenu = (l: Pose[]) => l.length ? -l[0].debut : 0
export const heureA = (repas: string, min: number) => { const [h, m] = repas.split(':').map(Number), t = ((h * 60 + m + min) % 1440 + 1440) % 1440; return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}` }
/** Prochaine heure ronde où tout peut être prêt en commençant maintenant. */
export function auPlusTot(duree: number, d = new Date()) { const t = Math.ceil((d.getHours() * 60 + d.getMinutes() + duree + 3) / 5) * 5 % 1440; return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}` }
/** Vrai si, à l'heure choisie, il n'y a plus assez de temps (repas dans moins de 12 h). */
export function tropTard(repas: string, duree: number, d = new Date()) { const [h, m] = repas.split(':').map(Number), reste = (h * 60 + m - d.getHours() * 60 - d.getMinutes() + 1440) % 1440; return reste < duree && reste < 720 || reste > 1080 }

/** Une seule recette à dérouler en cuisine : chaque étape garde les quantités de son plat. */
export function recetteMenu(choix: Choix[], personnes: number, repas: string, teinte: string): Recette {
  const ing: LigneIngredient[] = [], par = new Map(choix.map(c => { const k = calculer(c.r, c.personnes); for (const i of k.ingredients) { const x = ing.find(y => y.id === i.id && y.u === i.u); if (x) x.q += i.q; else ing.push({ ...i }) } return [c.role, k] }))
  const poses = planifier(choix), un = choix.find(c => c.role === 'plat') ?? choix[0]
  return { ...un.r, id: 'menu', nom: 'Votre menu', teinte, portions: personnes, ingredients: ing, echelle: { mode: 'lineaire' }, moule: undefined, sources: undefined, reperes: undefined, conseil: undefined, tiktok: undefined, perso: undefined,
    cuissons: ['sans-cuisson'], temps: { preparation: dureeMenu(poses), cuisson: 0, repos: 0 }, securite: [...new Set(choix.map(c => c.r.securite).filter(Boolean))].join(' ') || undefined,
    etapes: poses.map(p => ({ ...p.etape, ings: par.get(p.role)!.ingredients, facteur: par.get(p.role)!.facteur, moule: p.etape.geste === 'four' && p.etape.minuteur ? par.get(p.role)!.moule : undefined, prevu: par.get(p.role)!.surveiller ? choix.find(c => c.role === p.role)!.r.portions : undefined, plat: p.nom, role: ROLES.find(r => r[0] === p.role)![1], heure: heureA(repas, p.debut), nomMinuteur: p.etape.minuteur ? `${p.etape.nomMinuteur ?? p.etape.titre} (${ROLES.find(r => r[0] === p.role)![1].toLowerCase()})` : undefined })) }
}
/** En entrée, un plat du soir se sert en demi-portion. */
export const partsPour = (role: Role, r: Recette, n: number) => role === 'entree' && r.type === 'plat' ? n / 2 : n
