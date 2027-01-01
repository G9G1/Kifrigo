import { INGREDIENTS } from './donnees'
import { PIECES } from './pieces'
import type { LigneIngredient, Recette, Unite } from './types'

const ENTIERS = new Set(['oeuf', 'cuisse-poulet', 'pilons-de-poulet', 'poulet-entier', 'biscuits-cuillere', 'homard', 'langouste', 'huitres', 'escargots', 'caille', 'pigeon', 'souris-d-agneau', 'croissants', 'confit-de-canard', 'boudin-noir', 'boudin-blanc', 'andouillette', 'mont-d-or', 'pate-filo', 'pate-brisee', 'pate-feuilletee', 'pate-sablee', 'pate-a-pizza', 'laurier', 'ail', 'sucre-vanille', 'bouquet-garni', 'gelatine', 'clous-de-girofle', 'camembert', 'feuilles-de-brick', 'pate-filo', 'jambon-blanc', 'jambon-cru', 'merguez', 'saucisses-de-strasbourg', 'saucisses-de-francfort', 'saucisses-de-morteau', 'pain-burger', 'tortillas-de-ble', 'tortillas-de-mais', 'pain-pita', 'pain-de-mie', 'fromage-fondu', 'fromage-a-burger', 'anis-etoile', 'algue-nori', 'galettes-de-sarrasin', 'crevettes', 'champignon'])
const pas = (v: number, p: number) => Math.round(v / p) * p
/** Arrondi utile en cuisine : jamais 1,37 œuf ni 143 g de farine. */
export function arrondir(q: number, u: Unite, id: string): number {
  if (u === 'g') return q < 20 ? Math.max(1, Math.round(q)) : q < 250 ? pas(q, 5) : pas(q, 10)
  if (u === 'ml') return q < 250 ? Math.max(5, pas(q, 5)) : pas(q, 10)
  if (u === 'pincee') return Math.max(1, Math.round(q))
  if (u === 'cs' || u === 'cc') return q < 1 ? Math.max(0.25, pas(q, 0.25)) : pas(q, 0.5)
  return ENTIERS.has(id) ? Math.max(1, Math.round(q)) : Math.max(0.5, pas(q, 0.5))
}
export interface Calcul { facteur: number; ingredients: LigneIngredient[]; notes: string[]; moule?: string; surveiller: boolean }
const DIAMETRES = [16, 18, 20, 22, 24, 26, 28]
const entier = (n: number) => String(n).replace('.', ',')

export function calculer(r: Recette, personnes: number): Calcul {
  const voulu = personnes / r.portions
  const notes: string[] = []
  let f = voulu
  let moule: string | undefined
  if (r.echelle.mode === 'entier') {
    f = Math.max(1, Math.round(voulu))
    const nom = r.echelle.piece, fin = f > voulu ? 'il y aura des restes.' : 'les parts seront un peu plus petites.'
    if (f !== voulu && !nom) notes.push(f > 1 ? `Ce plat se prépare en entier, pour ${r.portions} parts. Fais-en ${f} : ${fin}` : `Ce plat se prépare en entier, pour ${r.portions} parts : ${fin}`)
    else if (f !== voulu) notes.push(`Une ${nom} entière fait ${r.portions} parts. Prévois ${f} ${nom}${f > 1 ? 's' : ''}${f > voulu ? ' : il y aura des restes.' : ', avec des parts un peu plus petites.'}`)
    if (r.moule) moule = `${f > 1 ? f + ' × ' : ''}${r.moule.forme} de ${r.moule.cm} cm`
  } else if (r.echelle.mode === 'pivot') {
    const base = r.ingredients.find(i => i.id === r.echelle.ingredient)!.q
    const n = Math.max(1, Math.round(voulu * base))
    f = n / base
    if (Math.abs(f - voulu) > 0.02) notes.push(`Quantités calées sur ${n} ${n > 1 ? 'œufs entiers' : 'œuf entier'} : la recette donne ${Math.max(1, Math.round(f * r.portions))} part${Math.round(f * r.portions) > 1 ? 's' : ''}.`)
    if (r.moule) {
      const d = r.moule.cm * Math.sqrt(f)
      if (d < 15) { const nb = Math.max(1, Math.round(f * r.portions)); moule = `${nb} ramequin${nb > 1 ? 's' : ''} de 8 cm` }
      else if (d <= 29) moule = `${r.moule.forme} de ${DIAMETRES.reduce((a, b) => Math.abs(b - d) < Math.abs(a - d) ? b : a)} cm`
      else { const nb = Math.ceil((d / 28) ** 2); const dd = r.moule.cm * Math.sqrt(f / nb); moule = `${nb} moules ronds de ${DIAMETRES.reduce((a, b) => Math.abs(b - dd) < Math.abs(a - dd) ? b : a)} cm` }
    }
  }
  if (r.echelle.rendement) notes.push(`Environ ${Math.round(r.echelle.rendement * f)} ${r.echelle.piece}.`)
  const auFour = r.cuissons.includes('four')
  const surveiller = Math.abs(f - 1) > 0.15 && r.cuissons.some(c => c !== 'sans-cuisson') && !(r.echelle.mode === 'entier')
  if (surveiller) notes.push(auFour && r.moule
    ? (f < 1 ? 'Moule plus petit : commence à vérifier la cuisson 10 min avant la fin.' : 'Plus de pâte : la cuisson peut être un peu plus longue. Vérifie avec une lame.')
    : `Les minuteurs sont prévus pour ${r.portions} personnes. ${f < 1 ? 'Surveille : ce sera un peu plus rapide.' : 'Surveille : ce sera un peu plus long, surtout pour dorer.'}`)
  if (r.echelle.mode === 'entier' && f > 1) notes.push('À plusieurs dans le four, échange les places à mi-cuisson et prolonge si besoin.')
  return { facteur: f, moule, notes, surveiller, ingredients: r.ingredients.map(i => ({ ...i, q: i.q ? arrondir(i.q * f, i.u, i.id) : 0 })) }
}

const FRAC: Record<string, string> = { '0.25': '¼', '0.5': '½', '0.75': '¾' }
export function nombre(q: number): string {
  const e = Math.floor(q), r = +(q - e).toFixed(2)
  if (!r) return String(e)
  const s = FRAC[String(r)]
  return s ? (e ? `${e} ${s}` : s) : entier(+q.toFixed(1))
}
const de = (mot: string) => /^[aeiouyhéèêœ]/i.test(mot) && !/^(haricot|haut|hareng|homard|houmous|yaourt)/i.test(mot) ? `d’${mot}` : `de ${mot}`
/** 0 = quantité libre (« sel »), rien à afficher. */
export function quantite(q: number, u: Unite): string {
  if (!q) return ''
  if (u === 'g') return q >= 1000 ? `${entier(+(q / 1000).toFixed(2))} kg` : `${q} g`
  if (u === 'ml') return q >= 1000 ? `${entier(+(q / 1000).toFixed(2))} l` : q >= 100 && q % 10 === 0 ? `${q / 10} cl` : `${q} ml`
  if (u === 'cs') return `${nombre(q)} c. à soupe`
  if (u === 'cc') return `${nombre(q)} c. à café`
  if (u === 'pincee') return `${q} pincée${q > 1 ? 's' : ''}`
  return nombre(q)
}
export function phrase(l: LigneIngredient): string {
  const i = INGREDIENTS[l.id]
  if (!l.q) return i.nom
  if (l.u === 'piece') return `${nombre(l.q)} ${l.q >= 2 ? PIECES[l.id]?.[1] ?? i.pluriel : PIECES[l.id]?.[0] ?? i.nom}`
  return `${quantite(l.q, l.u)} ${de(i.nom)}`
}
/** La même phrase, coupée entre la quantité et le nom. */
export const reste = (l: LigneIngredient) => phrase(l).slice(quantite(l.q, l.u).length)
export type Morceau = { texte: string; fort?: boolean }
/** Remplace {ingredient} par sa quantité calculée. L'eau, ou « 60 g du beurre », écrites dans l'étape suivent le même facteur que le reste. */
export function composer(texte: string, ings: LigneIngredient[], facteur = 1): Morceau[] {
  return texte.replace(/(\d+(?:,\d+)?) (ml|g|litres?) (?=d’eau|du |de la |de l’|de jus|de bouillon)/g, (_, n: string, u: string) => {
    const unite = u === 'g' ? 'g' : 'ml', q = +n.replace(',', '.') * (u.startsWith('litre') ? 1000 : 1)
    return `${quantite(arrondir(q * facteur, unite, ''), unite)} `
  }).split(/(\{[a-z-]+(?::nom)?\})/).filter(Boolean).map(t => {
    const m = t.match(/^\{([a-z-]+)(:nom)?\}$/)
    if (!m) return { texte: t }
    if (m[2]) return { texte: INGREDIENTS[m[1]].nom }
    return { texte: phrase(ings.find(i => i.id === m[1])!), fort: true }
  })
}
/** Une durée totale annoncée : à 5 minutes près, personne ne cuisine en 43 minutes pile. */
export const environ = (min: number) => duree(min < 20 ? min : Math.round(min / 5) * 5)
export function duree(min: number): string {
  if (min < 60) return `${min} min`
  const h = Math.floor(min / 60), m = min % 60
  return m ? `${h} h ${String(m).padStart(2, '0')}` : `${h} h`
}
