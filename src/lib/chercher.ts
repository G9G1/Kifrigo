import { FAMILLES, INGREDIENTS, baseDe, court, lesPlusBelles } from './donnees'
import { normaliser } from './liste-libre'
import type { Plat } from './types'
import tiktokJson from '../data/tiktok.json'

/** Les autres noms d'un plat (« cône » pour un cornet, « crispy »…). Ceux qui ont « viral » tournent sur TikTok. */
const AUTRES_NOMS = tiktokJson as Record<string, string>
export const viral = (p: Pick<Plat, 'id'>) => /\bviral\b/.test(AUTRES_NOMS[p.id] ?? '')

const VIDES = new Set(['de', 'du', 'des', 'd', 'l', 'la', 'le', 'les', 'a', 'au', 'aux', 'et', 'en', 'avec', 'un', 'une', 'recette', 'plat', 'sans', 'facon', 'maison'])
/** Une pâte (à tarte, à tartiner) n'est pas un plat de pâtes : elle devient « lapate ». */
const PATE = /\bpate (?=brisee|feuillete|sable|filo|a pizza|a tartiner|d.amande|de curry|de tikka)|\bpates? (?=de fruit)|sans pate\b/g
/** « gratins » et « gratin » se valent. */
const mots = (s: string) => normaliser(s).replace(/['’-]/g, ' ').replace(PATE, 'lapate ').split(/[^a-z0-9]+/).filter(m => m && !VIDES.has(m)).map(m => m.length > 3 ? m.replace(/[sx]$/, '') : m)
/** Raviolis, tortellinis… : achetés tout faits ou maison, ce sont des pâtes fourrées. */
export const FOURREES = /raviol|tortellini|cannelloni/i
type Index = { nom: string[]; autres: string[]; sujet: string[]; dedans: string[] }
const cache = new Map<string, Index>()
export const oublierIndex = (id: string) => cache.delete(id)
function index(p: Plat) {
  let x = cache.get(p.id)
  if (!x) {
    const fourre = FOURREES.test(p.nom)
    x = { nom: [...mots(p.nom.replace(/cheeseburger/i, 'cheeseburger burger')), ...(fourre ? ['pate', 'fourree', 'farcie'] : [])], autres: mots(AUTRES_NOMS[p.id] ?? ''), sujet: [...p.principal.flatMap(i => mots([court(i), INGREDIENTS[i].nom, ...INGREDIENTS[i].synonymes].join(' , '))), ...(p.principal.some(i => baseDe(i) === 'pates') ? ['pate', 'pasta', 'spaghetti', 'tagliatelle', 'penne'] : []), ...(p.tiktok && !p.recette ? [p.tiktok.auteur.toLowerCase()] : [])], dedans: p.ingredients.flatMap(i => mots(court(i.id))) }
    cache.set(p.id, x)
  }
  return x
}
const debut = (l: string[], m: string) => l.some(x => x.startsWith(m))
/** Une seule faute de frappe : lettre en trop, en moins, changée ou inversée. */
function presque(a: string, b: string) {
  if (a.length < 5 || Math.abs(a.length - b.length) > 1) return false
  let i = 0; while (i < a.length && a[i] === b[i]) i++
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i) || a.slice(i) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2))
}
/**
 * Cherche ce dont le plat PARLE : son nom et son aliment principal. « pate car » donne les pâtes à la carbonara, pas une quiche
 * dont la pâte brisée et les oignons caramélisés contiennent ces lettres.
 */
export function chercher(liste: Plat[], texte: string): Plat[] {
  let q = mots(texte)
  if (!q.length) return liste
  // L'iPhone corrige « pâte » en « mate » : les pâtes d'abord, puis ce qui s'appelle vraiment comme ça (matelote).
  if (q.some(m => /^mates?$/.test(m))) { const l = chercher(liste, normaliser(texte).replace(/(?<![a-z0-9])mate[sx]?(?![a-z0-9])/g, 'pates')), n = q.length > 1 ? [] : liste.filter(p => debut(index(p).nom, 'mate')); return [...l, ...n.filter(p => !l.includes(p))] }
  // « patates » veut dire pommes de terre, sauf si on précise douces.
  if (q.some(m => /^(patate|potatoe?|pdt)$/.test(m)) && !q.some(m => m.startsWith('douc'))) { const l = chercher(liste, texte.replace(/\b(patates?|potatoe?s?|pdt)\b/gi, 'pommes de terre')), n = /potato/i.test(texte) ? liste.filter(p => /potatoes/i.test(p.nom)) : []; return [...n, ...l.filter(p => !n.includes(p))] }
  // Le plat qui porte exactement ce nom d'abord ; ensuite, à sujet égal, les plus appétissants.
  const exact = (i: Index) => q.length > 1 && i.nom.length === q.length && q.every(m => debut(i.nom, m))
  const faitMaison = /maison/i.test(texte)
  const score = (p: Plat) => { const i = index(p); return q.reduce((s, m) => s + (i.nom.includes(m) ? 14 : debut(i.nom, m) ? 10 : debut(i.autres, m) ? 8 : 0), 0) + (viral(p) && debut(i.nom.slice(0, 2), q[0]) ? 6 : 0) + (debut(i.nom.slice(0, 1), q[0]) ? 4 : 0) - i.nom.length + (p.recette?.basique ? 9 : 0) + (exact(i) ? 40 : 0) + (faitMaison && /maison/i.test(p.nom) ? 30 : 0) }
  const tri = (garde: (i: Index) => boolean) => lesPlusBelles(liste.filter(p => garde(index(p))), score)
  const sujet = () => tri(i => q.every(m => debut(i.nom, m) || debut(i.autres, m) || debut(i.sujet, m)) && (q.length === 1 || q.some(m => debut(i.nom, m) || debut(i.autres, m))))
  let l = sujet()
  // « pâtes » tout court : une fourrée toutes les trois, sinon les raviolis arrivent après cent plats de spaghetti.
  if (q.join() === 'pate' && !faitMaison) { const f = l.filter(p => FOURREES.test(p.nom)), s = l.filter(p => !FOURREES.test(p.nom)); return s.flatMap((p, i) => i % 2 ? [p, ...f.splice(0, 1)] : [p]).concat(f) }
  // « wrap » : un cornet tous les trois plats, pour qu'ils ne restent pas cachés sous les wraps grillés.
  if (q.join() === 'wrap') { const c = l.filter(p => /^cornets/i.test(p.nom)), s = l.filter(p => !/^cornets/i.test(p.nom)); return s.flatMap((p, i) => i % 2 ? [p, ...c.splice(0, 1)] : [p]).concat(c) }
  if (l.length) return l
  // Rien de ce nom : une faute de frappe ?
  const connus = new Set(liste.flatMap(p => { const i = index(p); return [...i.nom, ...i.autres, ...i.sujet] }))
  const corrige = q.map(m => debut([...connus], m) ? m : [...connus].find(x => presque(m, x)) ?? m)
  if (corrige.join() !== q.join()) { q = corrige; l = sujet(); if (l.length) return l }
  // Sinon, les plats qui contiennent vraiment ces aliments, mot entier.
  return tri(i => q.every(m => i.nom.includes(m) || i.sujet.includes(m) || i.dedans.includes(m)))
}
/** Pour un aliment tapé seul (« mascarpone ») : les plats qui en contiennent sans que ce soit leur sujet. */
export function chercherDedans(liste: Plat[], texte: string, deja: Plat[]): Plat[] {
  const q = mots(texte)
  if (!q.length) return []
  const vus = new Set(deja.map(p => p.id)), ids = new Set(Object.keys(INGREDIENTS).filter(i => mots(court(i)).join(' ') === q.join(' ')).map(baseDe))
  return ids.size ? liste.filter(p => !vus.has(p.id) && p.ingredients.some(i => ids.has(baseDe(i.id)))) : []
}
/** Nombre de plats par aliment, en un seul passage. */
export function compter(liste: Plat[], quoi: 'principal' | 'ingredients') {
  const n = new Map<string, number>(), fam = Object.entries(FAMILLES).map(([id, f]) => [id, new Set(f.membres)] as const)
  for (const p of liste) {
    const ids = quoi === 'principal' ? p.principal : p.ingredients.map(i => i.id), b = new Set(ids.map(baseDe))
    for (const x of b) n.set(x, (n.get(x) ?? 0) + 1)
    for (const [id, m] of fam) if (ids.some(i => m.has(i) || m.has(baseDe(i)))) n.set('f:' + id, (n.get('f:' + id) ?? 0) + 1)
  }
  return (id: string) => (FAMILLES[id] ? n.get('f:' + id) : n.get(baseDe(id))) ?? 0
}
/** Les façons de cuisiner, pour s'y retrouver quand un aliment donne des dizaines de plats. */
/** Façons réservées au sucré : pas de « Frais et crémeux » pour une carbonara à la crème. */
export const SUCREES = new Set(['Tartes et crumbles', 'Gâteaux', 'Crêpes et pains perdus', 'Frais et crémeux', 'À boire', 'Fruits cuits'])
export const estFacon = (nom: string, r: RegExp, p: Plat) => (p.type === 'plat' || p.type === 'entree') !== SUCREES.has(nom) && r.test(p.nom)
export const FACONS: [string, RegExp][] = [
  ['Soupes', /velouté|soupe|minestrone|harira|gaspacho|ramen|pho /i], ['Gratins', /gratin|parmentier|lasagne|tartiflette|cannelloni|moussaka/i], ['Pâtes fourrées', FOURREES], ['Pâtes', /pâtes|raviol|tortellini|spaghetti|lasagne|linguine|penne|tagliatelle|carbonara|coquillettes|gnocchi|cannelloni|mac and/i],
  ['Riz', /\briz\b|risotto|paella|biryani|jambalaya|bibimbap|bowl/i], ['Currys et dahls', /curry|dahl|tikka|masala|colombo|massaman|keema|indienne/i], ['Quiches, tartes, cakes salés', /quiche|tarte fine|cake salé|cake au thon|crumble salé|clafoutis salé|flan de|flammekueche/i], ['Pizzas', /pizza/i],
  ['Mijotés', /tajine|bourguignon|goulash|daube|mijoté|blanquette|navarin|à la bière|cidre|pot-au-feu|coq au vin|chili|chasseur|marengo|basquaise|mafé|yassa|braisé|potée/i], ['Au four', /au four|rôti|farci|papillote|en croûte|nuggets|steak de/i], ['À la poêle', /poêlée|poêlé|à la crème|à l’ail|moutarde|milanaise|cordon|miel|galettes|teriyaki|sésame|aigre-doux|caramel/i],
  ['Nouilles et woks', /nouilles|wok|pad thaï|udon|ramen/i], ['Burgers, tacos, wraps', /burger|tacos|wrap|cornets|panini|naans farcis|fajitas|quesadilla|burrito|croque|sandwich|pita|kebab|enchilada|toast|croques/i], ['Salades', /salade|taboulé|coleslaw/i], ['Purées et frites', /purée|frites|aligot/i], ['Œufs', /omelette|œufs|chakchouka|soufflé|tortilla esp/i], ['À partager', /houmous|bricks|beignets|cake|falafel|nachos|accras|gougères|bruschetta|caviar|empanadas|rillettes|croquettes/i],
  ['Tartes et crumbles', /^(tarte|crumble) (?!fine|salé)/i], ['Gâteaux', /gâteau|muffin|moelleux|brownie|fondant|cake au citron|financier|madeleine|banana bread|quatre-quarts|cookies|cheesecake/i], ['Crêpes et pains perdus', /crêpe|pancake|pain perdu|gaufre/i], ['Frais et crémeux', /mousse|tiramisu|panna|verrine|glace|sorbet|crème|cheesecake|flan p/i], ['À boire', /smoothie|milk-shake|lassi|chocolat chaud/i], ['Fruits cuits', /compote|rôti|poêlé|clafoutis aux|chaussons|gratin de .* aux amandes|tatin/i],
]
