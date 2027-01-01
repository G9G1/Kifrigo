import recettesJson from '../data/recettes.json'
import ingredientsJson from '../data/ingredients.json'
import famillesJson from '../data/familles.json'
import videosJson from '../data/videos.json'
import photosJson from '../data/photos-videos.json'
import platsJson from '../data/leger/plats.json'
import cadrageJson from '../data/leger/cadrage.json'
import photosPlatsJson from '../data/leger/photos.json'
import ajoutsJson from '../data/ajouts.json'
import beauteJson from '../data/beaute.json'
import quantitesJson from '../data/quantites-videos.json'
import type { Equipement, Etape, Famille, Ingredient, LigneIngredient, Vignette, PhotoCreditee, Plat, QuantitesVideo, Recette, Video, Unite } from './types'

export const RECETTES = recettesJson as unknown as Recette[]
export const INGREDIENTS = ingredientsJson as Record<string, Ingredient>
export const FAMILLES = famillesJson as Record<string, Famille>
/** Nom affiché seul, sans quantité. */
export const court = (id: string) => FAMILLES[id]?.nom ?? INGREDIENTS[id]?.court ?? INGREDIENTS[id]?.pluriel ?? id
export const RAYONS = ['Légumes', 'Fruits', 'Viandes', 'Poissons', 'Frais', 'Fromages', 'Féculents', 'Conserves', 'Herbes et épices', 'Sauces', 'Pâtisserie', 'Noix et graines', 'Boissons']
export const EMOJI_RAYON: Record<string, string> = { Légumes: '🥕', Fruits: '🍓', Viandes: '🥩', Poissons: '🐟', Frais: '🥚', Fromages: '🧀', Féculents: '🍝', Conserves: '🥫', 'Herbes et épices': '🌿', Sauces: '🫒', Pâtisserie: '🍫', 'Noix et graines': '🌰', Boissons: '☕', Autres: '🛒' }
/** Une variante remplace sa base dans les recettes : spaghetti vaut pâtes. */
export const baseDe = (id: string) => INGREDIENTS[id]?.vaut ?? id
export const BASIQUES_DEFAUT = ['sel', 'poivre', 'huile-olive', 'huile-neutre', 'sucre']

export const EQUIPEMENTS: { id: Equipement; nom: string; emoji: string }[] = [
  { id: 'plaques', nom: 'Plaques de cuisson', emoji: '🔥' },
  { id: 'four', nom: 'Four', emoji: '♨️' },
  { id: 'micro-ondes', nom: 'Micro-ondes', emoji: '📡' },
  { id: 'robot-patissier', nom: 'Robot pâtissier', emoji: '🎂' },
  { id: 'batteur', nom: 'Batteur électrique', emoji: '🌀' },
  { id: 'robot-multifonction', nom: 'Robot multifonction', emoji: '⚙️' },
  { id: 'mixeur-plongeant', nom: 'Mixeur plongeant', emoji: '🥣' },
  { id: 'blender', nom: 'Blender', emoji: '🥤' },
  { id: 'airfryer', nom: 'Airfryer', emoji: '🍟' },
  { id: 'balance', nom: 'Balance', emoji: '⚖️' },
]
export const ALLERGENES: Record<string, string> = {
  gluten: 'Gluten', lait: 'Lait', oeufs: 'Œufs', celeri: 'Céleri', 'fruits-a-coque': 'Fruits à coque', arachide: 'Arachide',
  soja: 'Soja', moutarde: 'Moutarde', sesame: 'Sésame', poisson: 'Poisson', crustaces: 'Crustacés', mollusques: 'Mollusques', sulfites: 'Sulfites', lupin: 'Lupin',
}
export const CUISSONS: Record<string, string> = { poele: 'Poêle', casserole: 'Casserole', four: 'Four', 'sans-cuisson': 'Sans cuisson' }
export const TYPES: Record<string, string> = { entree: 'Entrées', plat: 'Plats', dessert: 'Desserts', gouter: 'Goûters' }

const cacheAll = new WeakMap<object, string[]>()
type AvecIngredients = { id: string; ingredients: { id: string }[] }
export function allergenesDe(r: AvecIngredients) {
  let a = cacheAll.get(r.ingredients)
  if (!a) { a = [...new Set(r.ingredients.flatMap(i => INGREDIENTS[i.id].allergenes))]; cacheAll.set(r.ingredients, a) }
  return a
}
export const sansViande = (r: AvecIngredients) => !r.ingredients.some(i => INGREDIENTS[i.id].viande)
export const sansPorc = (r: AvecIngredients) => !r.ingredients.some(i => INGREDIENTS[i.id].porc)
export const tempsTotal = (r: Recette) => r.temps.preparation + r.temps.cuisson + r.temps.repos
export const recetteParId = (id: string) => PLATS_PAR_ID.get(id)?.recette

const TEINTES: Record<string, string[]> = {
  Viandes: ['#8f2413', '#7c1d2e', '#93370f'], Poissons: ['#0d5570', '#12456e', '#0b5f5f'], Légumes: ['#1b633a', '#3d5c16', '#0f5b4c'], Fruits: ['#a3214a', '#8c2566', '#a83416'],
  Fromages: ['#855300', '#7a4a12'], Féculents: ['#8a4a10', '#7a3b1c', '#6d5410'], Conserves: ['#8c2f12', '#7c1d18'], Pâtisserie: ['#5b2c20', '#4a2440', '#6b3a1f'], Frais: ['#80560a', '#1f4a78', '#8b4a14'],
}
/** Un four ou un airfryer se devine au nom du plat : la description des vidéos ne donne pas toujours l'appareil. */
function materiel(v: Video): Equipement[][] {
  const n = v.nom.toLowerCase()
  if (n.includes('airfryer')) return [['airfryer', 'four']]
  if (/gratin|lasagne|quiche|tarte|croûte|wellington|au four|hachis|feuilleté|muffin|cookies|gâteau|cake|banana bread|fondant|crumble|biscuits|flan|bûche/.test(n) && !/sans cuisson|verrine/.test(n)) return [['four']]
  if (/tiramisu|mousse|sorbet|sans cuisson|sandwich|wrap|framboise/.test(n)) return []
  return [['plaques']]
}
const PHOTOS = photosJson as Record<string, PhotoCreditee>
export const VIDEOS = videosJson as Video[]
const QUANTITES = quantitesJson as unknown as Record<string, QuantitesVideo>
export const teinteDe = (id: string, principal: string) => { const t = TEINTES[INGREDIENTS[principal].rayon] ?? TEINTES.Pâtisserie; let n = 0; for (const c of id) n = (n * 31 + c.charCodeAt(0)) % 9973; return t[n % t.length] }
const pp = photosPlatsJson as unknown as { photos: (Omit<PhotoCreditee, 'source' | 'petite' | 'grande' | 'immense' | 'page'> & { f?: string; v?: string; g?: 0; i?: 0; petite?: string; grande?: string; immense?: string; page?: string })[]; plats: Record<string, [number, 1?]>; autres: Record<string, number> }
const COMMONS = 'https://upload.wikimedia.org/wikipedia/commons/'
/** Les adresses des trois tailles se déduisent du nom du fichier (voir scripts/alleger.mjs). */
const adresses = pp.photos.map(({ f, v, g, i, ...p }) => {
  if (!f) return p as Omit<PhotoCreditee, 'source'>
  const fichier = f.slice(5), url = (w: number) => `${COMMONS}thumb/${f}/${w}px-${v ?? fichier}`
  return { ...p, petite: url(500), grande: g === 0 ? COMMONS + f : url(960), immense: i === 0 ? COMMONS + f : url(1280), page: 'https://commons.wikimedia.org/wiki/File:' + fichier }
})
const credit = (n: number, semblable?: boolean): PhotoCreditee => ({ ...adresses[n], source: adresses[n].page!.startsWith('https://unsplash.com/') ? 'Unsplash' : 'Wikimedia Commons', ...(semblable ? { semblable } : {}) })
const PHOTOS_PLATS: Record<string, PhotoCreditee> = Object.fromEntries(Object.entries(pp.plats).map(([id, [n, x]]) => [id, credit(n, !!x)]))
/** Les recettes et les vidéos dont une plus belle photo a été trouvée. */
const PHOTOS_AUTRES: Record<string, PhotoCreditee> = Object.fromEntries(Object.entries(pp.autres).map(([id, n]) => [id, credit(n)]))
for (const [id, c] of Object.entries(cadrageJson as Record<string, number>)) { const p = PHOTOS[id] ?? RECETTES.find(r => r.id === id)?.photo; if (p) p.c = c }
for (const r of RECETTES) if (PHOTOS_AUTRES[r.id]) r.photo = PHOTOS_AUTRES[r.id]
/** Les plats ajoutés depuis 45 jours, comptés depuis le dernier ajout : la rangée « Nouveautés » n'est jamais vide. */
const AJOUTS = ajoutsJson as Record<string, string[]>, DERNIER = Math.max(...Object.keys(AJOUTS).map(d => Date.parse(d)))
const NEUFS = new Set(Object.entries(AJOUTS).filter(([d]) => DERNIER - Date.parse(d) <= 45 * 864e5).flatMap(([, l]) => l))
export const nouveau = (p: { id: string }) => NEUFS.has(p.id)
/** Le plat a sa propre photo, ou une très belle photo d'un plat du même genre. */
export const bellePhoto = (p: { photo?: PhotoCreditee }) => !!p.photo && (!p.photo.semblable || !!p.photo.vedette)
const NOTES = beauteJson as Record<string, number>
/**
 * À quel point la photo donne envie, de 0 (à cacher en fin de liste) à 5. Notes données à l'œil dans src/data/beaute.json,
 * par page de la photo ; sans note, on se fie à ce qu'on sait de la photo. Une photo d'un plat voisin perd un point.
 */
export function beaute(p: { photo?: PhotoCreditee; recette?: Recette }): number {
  if (p.recette?.perso) return 5
  if (!p.photo) return 0
  const n = NOTES[p.photo.page] ?? (p.photo.vedette ? 4 : 3)
  return Math.max(0, n - (p.photo.semblable ? 1 : 0))
}
/** Les plus belles d'abord. Une photo déjà vue plus haut recule d'un cran à chaque fois, pour que la page reste variée. */
export function lesPlusBelles<T extends { photo?: PhotoCreditee; recette?: Recette }>(l: T[], score: (p: T) => number = () => 0): T[] {
  const vues = new Map<string, number>()
  return l.map(p => ({ p, n: score(p) + 4 * beaute(p) })).sort((a, b) => b.n - a.n)
    .map(x => { const k = x.p.photo?.page ?? '', v = vues.get(k) ?? 0; vues.set(k, v + 1); return { p: x.p, n: x.n - 4 * v } }).sort((a, b) => b.n - a.n).map(x => x.p)
}
/** Évite les suites de plats jumeaux (six veloutés d'affilée) : le prochain plat a un autre genre que les sept d'avant et un autre aliment que les trois d'avant, tant que c'est possible. */
export function varier<T extends { principal: string[]; type: string }>(l: T[], genre: (p: T) => string, max = 240): T[] {
  const reste = l.slice(0, max), r: T[] = [], genres: string[] = []
  while (reste.length) {
    const g = genres.slice(-7), a = r.slice(-3).map(p => p.principal[0]), vue = reste.slice(0, 60)
    const k = vue.findIndex(p => !g.includes(genre(p)) && !a.includes(p.principal[0])), k2 = k < 0 ? vue.findIndex(p => genre(p) !== g.at(-1) && p.principal[0] !== a.at(-1)) : k
    const [p] = reste.splice(Math.max(0, k2), 1); r.push(p); genres.push(genre(p))
  }
  return [...r, ...l.slice(max)]
}
/** En plein écran sur ordinateur, la version 1920 px quand elle existe. */
export const tresGrande = (p?: PhotoCreditee) => !p ? '' : p.xl ? p.immense.replace('/1280px-', '/1920px-') : p.immense
/** Recettes composées par Kifrigo : un aliment, une façon de le cuisiner, des proportions classiques. */
export const COMPOSEES: Recette[] = (platsJson as unknown as (Omit<Recette, 'ingredients'> & { ingredients: [string, number, Unite][] })[]).map(r => ({ ...r, etapes: [], ingredients: r.ingredients.map(([id, q, u]): LigneIngredient => ({ id, q, u })), teinte: teinteDe(r.id, r.principal[0]), photo: PHOTOS_PLATS[r.id] }))
/** Des plats du soir qui font aussi de bonnes entrées, en demi-portion. */
const AUSSI_ENTREE = /^(velouteg|gaspacho|salade|saladea|souffle|houmous|caviar|brick|tempura|croquettes)-|^(toast-avocats|mimosa-oeuf|cocotte-o-oeuf|tomates-froides-|rillettes-|bruschetta|pan-con-tomate|rouleaux-de-printemps|briouates|accras|gougeres|coleslaw|soupe-a-loignon|soupe-de-lentilles|soupe-miso|minestrone|houmous-maison|camembert-roti|falafels)/
const PAS_ENTREE = /^salade-(cesar|thai|riz|nicoise|piemontaise)|-(poulet|saumon)$/
export const estType = (p: Pick<Plat, 'type' | 'entree'>, t?: string) => !t || p.type === t || (t === 'entree' && !!p.entree)
const enPlat = (r: Recette): Plat => ({ entree: r.type === 'plat' && AUSSI_ENTREE.test(r.id) && !PAS_ENTREE.test(r.id), id: r.id, nom: r.nom, type: r.type, teinte: r.teinte, principal: r.principal, ingredients: r.ingredients, equipement: r.equipement, photo: r.photo, recette: r, tiktok: r.tiktok })
export const PLATS: Plat[] = [
  ...RECETTES.map(enPlat),
  ...VIDEOS.map(v => {
    const t = TEINTES[INGREDIENTS[v.principal[0]].rayon] ?? TEINTES.Pâtisserie
    const q = QUANTITES[v.id], ids = [...new Set([...v.ingredients, ...(q?.ingredients.map(i => i.id) ?? [])])]
    return { id: v.id, nom: v.nom, type: v.type, teinte: t[Number(v.id.slice(-3)) % t.length], principal: v.principal, ingredients: ids.map(id => ({ id })), video: q, equipement: materiel(v), photo: PHOTOS_AUTRES[v.id] ?? PHOTOS[v.id], tiktok: { auteur: v.auteur, id: v.id } }
  }),
  ...COMPOSEES.map(enPlat),
]
const PLATS_PAR_ID = new Map(PLATS.map(p => [p.id, p]))
/** Les étapes des plats composés arrivent juste après l'ouverture : les listes n'en ont pas besoin. */
let etapes: Promise<void> | undefined
export let etapesPretes = false
export const chargerEtapes = () => etapes ??= import('../data/leger/etapes.json').then(m => {
  const d = m.default as unknown as { etapes: (Omit<Etape, 'texte' | 'scenes'> & { t: number; s: number[] })[]; textes: string[]; scenes: Vignette[]; reperes: { nom: string; url: string }[]; securite: string[]; plats: Record<string, [number[], number[], number]> }
  const l = d.etapes.map(({ t, s, ...e }) => ({ ...e, texte: d.textes[t], scenes: s.map(i => d.scenes[i]) }) as Etape)
  for (const r of COMPOSEES) { const [e, rep, sec] = d.plats[r.id]; r.etapes = e.map(i => l[i]); if (rep.length) r.reperes = rep.map(i => d.reperes[i]); if (sec >= 0) r.securite = d.securite[sec] }
  etapesPretes = true
}).catch(x => { etapes = undefined; throw x })
/** Remplace les recettes écrites par l'utilisateur, en tête de liste. */
export function poserPerso(l: Recette[]) {
  for (const p of PLATS.filter(p => p.recette?.perso)) { PLATS.splice(PLATS.indexOf(p), 1); PLATS_PAR_ID.delete(p.id) }
  for (const r of l) { const p = enPlat(r); PLATS.unshift(p); PLATS_PAR_ID.set(p.id, p) }
}
/** Du riz blanc ou des carottes au four : un accompagnement, pas un dîner à proposer tout seul. */
const A_COTE = /^(Échalotes confites|Oignons nouveaux grillés|Foufou|Injeras|Pâte à pizza|Focaccia|Pain (maison|naan)|Galettes de sarrasin maison|Panisses|Sauce aux|Céleri branche|Frites de manioc|Igname sautée|Polenta grillée|Bananes plantain|Girolles poêlées|Shiitakes sautés|Salsifis persillés|Daikon mijoté|Fougasse|Purée express|Sauce béarnaise|Pommes duchesse|Pommes dauphine|Pommes de terre sarladaises|Brocoli rôti|Choux de Bruxelles rôtis)/
export const accompagnement = (p: Plat) => A_COTE.test(p.nom) || p.type === 'plat' && !!p.recette?.basique && !/velouté|gratin|pâtes|steak|saumon|poulet|omelette|œufs|rôti de|saucisses|farcies|gigot|sole|burger|sandwich|sardines/i.test(p.nom)
export const platParId = (id: string) => PLATS_PAR_ID.get(id)
export const lienPlat = (p: Plat) => p.recette ? `/recette/${p.id}` : `/video/${p.id}`
