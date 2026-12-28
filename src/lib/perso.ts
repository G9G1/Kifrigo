import { INGREDIENTS, poserPerso, teinteDe } from './donnees'
import { lireListe, normaliser } from './liste-libre'
import { oublierIndex } from './chercher'
import type { Etape, LigneIngredient, Recette, TypeRecette, Unite } from './types'

/** Une recette écrite par l'utilisateur, gardée telle qu'il l'a tapée. */
export interface RecettePerso { id: string; nom: string; type: TypeRecette; personnes: number; minutes?: number; ingredients: string; etapes: string; lien?: string; photo?: string }
export interface LignePerso extends LigneIngredient { nom: string; connu: boolean }
const CHIFFRE: Record<string, number> = { '½': .5, '¼': .25, '¾': .75, '1/2': .5, '1/4': .25, '3/4': .75, un: 1, une: 1 }
const UNITES: [RegExp, Unite][] = [[/^(?:c\.? ?a ?\.?s\.?|cas|cs|cuill?eres? a soupe|c\. a soupe)(?=\s|$)/, 'cs'], [/^(?:c\.? ?a ?\.?c\.?|cac|cc|cuill?eres? a cafe|c\. a cafe)(?=\s|$)/, 'cc'], [/^pincees?(?=\s|$)/, 'pincee']]
/** « 2 c. à soupe d'huile d'olive », « 200 g de pâtes », « sel » : une ligne de la recette. */
export function lireIngredients(texte: string): LignePerso[] {
  const l: LignePerso[] = []
  const mettre = (x: LignePerso) => { if (!l.some(y => y.id === x.id)) l.push(x) }
  for (const brut of texte.split('\n').map(s => s.trim().replace(/^[-*•]\s*/, '')).filter(Boolean)) {
    const t = normaliser(brut), m = t.match(/^(½|¼|¾|1\/2|1\/4|3\/4|\d+(?:[.,]\d+)?|un|une)\s+(.*)$/), q = m ? CHIFFRE[m[1]] ?? parseFloat(m[1].replace(',', '.')) : undefined
    const unite = m && UNITES.find(([r]) => r.test(m[2]))
    const suite = unite ? m[2].replace(unite[0], '').replace(/^\s*(?:de l'|de la |de |du |des |d')/, '').trim() : q !== undefined && m![1] in CHIFFRE ? `${q} ${m![2]}` : brut
    for (const d of lireListe(suite)) {
      const qte = unite ? { q: q!, u: unite[1] } : { q: d.q ?? 0, u: d.u ?? ('piece' as Unite) }
      if (d.id) mettre({ id: d.id, ...qte, nom: brut, connu: true })
      else {
        // Inconnu du catalogue : on le garde avec le nom tapé, dans un rayon à part.
        const nom = d.brut.replace(/^\d+(?:[.,]\d+)?\s*(?:kg|g|cl|ml|l)?\s+(?:de |d['’]|du |des )?/i, '').trim() || d.brut, id = 'x-' + normaliser(nom).replace(/[^a-z0-9]+/g, '-')
        const n = d.brut.match(/^(\d+(?:[.,]\d+)?)\s*(kg|g|cl|ml|l)?\b/i), f = n?.[2]?.toLowerCase(), v = n ? parseFloat(n[1].replace(',', '.')) : 0
        INGREDIENTS[id] ??= { nom, pluriel: nom, emoji: '🛒', rayon: 'Autres', allergenes: [], synonymes: [] }
        mettre({ id, ...(unite ? qte : { q: f === 'kg' || f === 'l' ? v * 1000 : f === 'cl' ? v * 10 : v, u: f === 'g' || f === 'kg' ? 'g' : f ? 'ml' : 'piece' }), nom: brut, connu: false })
      }
    }
  }
  return l
}
const minutes = (s: string) => { const h = s.match(/(\d+)\s*h(?:eures?)?\s*(\d+)?/i), m = s.match(/(\d+)\s*(?:min|mn)/i); return h ? Number(h[1]) * 60 + Number(h[2] ?? 0) : m ? Number(m[1]) : 0 }
export const lireEtapes = (texte: string): Etape[] => texte.split('\n').map(s => s.trim().replace(/^(?:\d+[.)]|[-*•])\s*/, '')).filter(Boolean).map((s, k) => { const m = minutes(s); return { titre: `Étape ${k + 1}`, geste: 'melanger', scenes: [], texte: s.replace(/[{}]/g, ''), ...(m ? { minuteur: m * 60, nomMinuteur: `Étape ${k + 1}` } : {}) } })
export const idTikTok = (lien?: string) => { const m = lien?.match(/tiktok\.com\/@([\w.-]+)\/video\/(\d+)/); return m ? { auteur: m[1], id: m[2] } : undefined }
const RAYON_PRINCIPAL = ['Viandes', 'Poissons', 'Légumes', 'Féculents', 'Fruits', 'Fromages', 'Frais']
export function enRecette(x: RecettePerso): Recette | undefined {
  const l = lireIngredients(x.ingredients)
  if (!l.length || !x.nom.trim()) return undefined
  const rang = (id: string) => { const r = RAYON_PRINCIPAL.indexOf(INGREDIENTS[id].rayon); return r < 0 ? 99 : r }
  const principal = [...l].sort((a, b) => rang(a.id) - rang(b.id))[0].id
  return { id: x.id, nom: x.nom.trim(), type: x.type, principal: [principal], teinte: teinteDe(x.id, principal), portions: x.personnes, temps: { preparation: x.minutes ?? 0, cuisson: 0, repos: 0 }, difficulte: 1, cuissons: [], equipement: [], echelle: { mode: 'lineaire' },
    ingredients: l.map(({ id, q, u }) => ({ id, q, u })), etapes: lireEtapes(x.etapes), tiktok: idTikTok(x.lien), lien: x.lien, perso: true,
    photo: x.photo ? { petite: x.photo, grande: x.photo, immense: x.photo, auteur: '', licence: '', licenceUrl: '', page: '', source: 'perso' } : undefined }
}
export const enregistrerPerso = (l: RecettePerso[]) => { l.forEach(x => oublierIndex(x.id)); poserPerso(l.map(enRecette).filter(r => !!r)) }
