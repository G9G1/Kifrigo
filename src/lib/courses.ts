import { BASIQUES_DEFAUT, INGREDIENTS, RAYONS, court } from './donnees'
import { cleStock, type Etat } from './etat'
import { platChoisi } from './choisi'
import { pour } from './portions'
import { quantite } from './quantites'
import type { Plat, Unite } from './types'

export interface LigneCourse { id: string; nom: string; emoji: string; rayon: string; texte: string; pour: string[]; deja: boolean; pris: boolean }
const ORDRE_UNITES: Unite[] = ['g', 'ml', 'piece', 'cs', 'cc', 'pincee']
const seau = (q: number, u: Unite): [number, Unite] => u === 'cc' ? [q / 3, 'cs'] : [q, u]
/** Seul ce que l'utilisateur a indiqué compte : sa cuisine, et les basiques qu'il a ajoutés lui-même. Le sel ou l'huile supposés par Kifrigo restent à cocher. */
const choisis = (e: Etat) => e.basiques.filter(id => !BASIQUES_DEFAUT.includes(id))
/** Réunit les ingrédients de tous les plats choisis : une seule ligne par aliment, quantités additionnées. */
export function lignes(e: Etat): LigneCourse[] {
  const chezNous: Etat['stock'] = { ...Object.fromEntries(choisis(e).map(id => [id, {}])), ...e.stock }, m = new Map<string, { q: Map<Unite, number>; pour: string[]; flou: boolean }>()
  for (const { id, personnes } of e.courses) {
    const p = platChoisi(id, e)
    if (!p) continue
    const c = pour(p, personnes), avec: { id: string; q?: number; u?: Unite }[] = [...c.ingredients, ...c.libres.map(id => ({ id }))]
    for (const i of avec) {
      const l: { q: Map<Unite, number>; pour: string[]; flou: boolean } = m.get(i.id) ?? { q: new Map(), pour: [], flou: false }
      if (i.q) { const [q, u] = seau(i.q, i.u!); l.q.set(u, (l.q.get(u) ?? 0) + q) } else l.flou = true
      l.pour.push(p.nom); m.set(i.id, l)
    }
  }
  const arr = (q: number, u: Unite) => u === 'g' || u === 'ml' ? Math.round(q) : Math.ceil(q * 2 - .01) / 2
  const l: LigneCourse[] = [...m].map(([id, x]) => {
    const t = ORDRE_UNITES.filter(u => x.q.has(u)).map(u => { const q = arr(x.q.get(u)!, u); return u === 'piece' ? `${quantite(q, u)}${x.q.size > 1 ? ' pièce(s)' : ''}` : quantite(q, u) })
    return { id, nom: maj(court(id)), emoji: INGREDIENTS[id].emoji, rayon: INGREDIENTS[id].rayon, texte: t.join(' + ') + (x.flou ? (t.length ? ' + un peu' : 'quantité libre') : ''), pour: [...new Set(x.pour)], deja: e.deja[id] ?? !!cleStock(chezNous, id), pris: e.pris.includes(id) }
  })
  for (const a of e.ajouts) l.push({ id: '+' + a, nom: a, emoji: '🛒', rayon: 'Ajouts', texte: '', pour: [], deja: false, pris: e.pris.includes('+' + a) })
  return l.sort((a, b) => rang(a.rayon) - rang(b.rayon) || a.nom.localeCompare(b.nom, 'fr'))
}
/** Change les plats de la liste en oubliant les coches des aliments qui n'y sont plus : elles ne doivent pas revenir avec un autre plat. */
export function changerCourses(e: Etat, courses: Etat['courses']): Pick<Etat, 'courses' | 'deja' | 'pris'> {
  const avant = new Set(lignes(e).map(l => l.id)), apres = new Set(lignes({ ...e, courses }).map(l => l.id)), la = (id: string) => avant.has(id) && apres.has(id)
  return { courses, deja: Object.fromEntries(Object.entries(e.deja).filter(([id]) => la(id))), pris: e.pris.filter(la) }
}
export const maj = (s: string) => s[0].toUpperCase() + s.slice(1)
const rang = (r: string) => r === 'Ajouts' ? 99 : r === 'Autres' ? 98 : RAYONS.indexOf(r)
export const parRayon = (l: LigneCourse[]) => [...new Set(l.map(x => x.rayon))].map(r => [r, l.filter(x => x.rayon === r)] as const)
export const texteListe = (l: LigneCourse[]) => 'Liste de courses\n' + parRayon(l).map(([r, x]) => `\n${r}\n${x.map(i => `- ${i.nom}${i.texte && !i.texte.startsWith('quantité') ? ` : ${i.texte}` : ''}`).join('\n')}`).join('\n')
export function texteIngredients(p: Plat, personnes: number) {
  const c = pour(p, personnes), l = [...c.ingredients.map(i => `- ${maj(court(i.id))} : ${quantite(i.q, i.u)}`), ...c.libres.map(id => `- ${maj(court(id))}`)]
  return `${p.nom}${c.ingredients.length ? ` (${personnes} personne${personnes > 1 ? 's' : ''})` : ''}\n${l.join('\n')}`
}
export async function copier(texte: string) {
  try { await navigator.clipboard.writeText(texte); return true } catch {
    const t = document.createElement('textarea'); t.value = texte; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.append(t); t.select()
    const ok = document.execCommand('copy'); t.remove(); return ok
  }
}
/** Fin des courses : ce qui est pris rejoint la cuisine, la liste repart de zéro et les plats passent dans « Repas à faire ». */
export function terminer(e: Etat): Partial<Etat> {
  const stock = { ...e.stock }, toujours = choisis(e)
  for (const id of e.pris) if (INGREDIENTS[id] && !stock[id] && !toujours.includes(id)) stock[id] = {}
  const afaire = [...e.afaire.filter(a => !e.courses.some(c => c.id === a.id)), ...e.courses]
  return { stock, afaire, courses: [], pris: [], deja: {}, ajouts: [] }
}
