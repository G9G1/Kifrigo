import { normaliser } from './liste-libre'
import { lireEtat, modifier, type Categorie, type Etat } from './etat'

/** Proposées tant qu'elles n'existent pas : un toucher les crée. */
export const IDEES = ['Entrées', 'Plats', 'Desserts', 'Goûters']
export const memeNom = (a: string, b: string) => normaliser(a) === normaliser(b)
export const ideesPour = (e: Pick<Etat, 'categories'>) => IDEES.filter(n => !e.categories.some(c => memeNom(c.nom, n)))
/** Met un plat en favori, dans une catégorie ou sans. */
export const ranger = (id: string, categorie?: string) => modifier(s => {
  const rangement = { ...s.rangement }
  if (categorie) rangement[id] = categorie; else delete rangement[id]
  return { aimes: s.aimes.includes(id) ? s.aimes : [...s.aimes, id], rangement }
})
export const retirer = (id: string) => modifier(s => { const rangement = { ...s.rangement }; delete rangement[id]; return { aimes: s.aimes.filter(x => x !== id), rangement } })
/** Retire un plat et rend de quoi l'annuler : il reprend sa place et sa catégorie. */
export function retirerAnnulable(id: string) {
  const { aimes, rangement } = lireEtat(), place = aimes.indexOf(id), categorie = rangement[id]
  retirer(id)
  return () => modifier(s => s.aimes.includes(id) ? {} : { aimes: place < 0 ? s.aimes : [...s.aimes.slice(0, place), id, ...s.aimes.slice(place)], rangement: categorie && s.categories.some(c => c.id === categorie) ? { ...s.rangement, [id]: categorie } : s.rangement })
}
/** Rend la catégorie de ce nom, en la créant si besoin. */
export function creer(nom: string): Categorie | undefined {
  const n = nom.trim().replace(/\s+/g, ' ').slice(0, 40)
  if (!n) return
  const deja = lireEtat().categories.find(c => memeNom(c.nom, n))
  if (deja) return deja
  const c = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), nom: n }
  modifier(s => ({ categories: [...s.categories, c] }))
  return c
}
/** Faux si le nom est vide ou déjà pris. */
export function renommer(id: string, nom: string) {
  const n = nom.trim().replace(/\s+/g, ' ').slice(0, 40)
  if (!n || lireEtat().categories.some(c => c.id !== id && memeNom(c.nom, n))) return false
  modifier(s => ({ categories: s.categories.map(c => c.id === id ? { ...c, nom: n } : c) }))
  return true
}
/** La catégorie disparaît, ses plats restent en favoris. */
export const supprimer = (id: string) => modifier(s => ({ categories: s.categories.filter(c => c.id !== id), rangement: Object.fromEntries(Object.entries(s.rangement).filter(([, c]) => c !== id)) }))
