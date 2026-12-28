import recettesJson from '../data/recettes.json'
import ingredientsJson from '../data/ingredients.json'
import famillesJson from '../data/familles.json'
import videosJson from '../data/videos.json'
import photosJson from '../data/photos-videos.json'
import platsJson from '../data/plats.json'
import photosPlatsJson from '../data/photos-plats.json'
import quantitesJson from '../data/quantites-videos.json'
import type { Equipement, Famille, Ingredient, PhotoCreditee, Plat, QuantitesVideo, Recette, Video } from './types'

export const RECETTES = recettesJson as unknown as Recette[]
export const INGREDIENTS = ingredientsJson as Record<string, Ingredient>
export const FAMILLES = famillesJson as Record<string, Famille>
/** Nom affiché seul, sans quantité. */
export const court = (id: string) => FAMILLES[id]?.nom ?? INGREDIENTS[id]?.court ?? INGREDIENTS[id]?.pluriel ?? id
export const RAYONS = ['Légumes', 'Fruits', 'Viandes', 'Poissons', 'Frais', 'Fromages', 'Féculents', 'Conserves', 'Herbes et épices', 'Sauces', 'Pâtisserie', 'Noix et graines', 'Boissons']
export const EMOJI_RAYON: Record<string, string> = { Légumes: '🥕', Fruits: '🍓', Viandes: '🥩', Poissons: '🐟', Frais: '🥚', Fromages: '🧀', Féculents: '🍝', Conserves: '🥫', 'Herbes et épices': '🌿', Sauces: '🫒', Pâtisserie: '🍫', 'Noix et graines': '🌰', Boissons: '☕' }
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
export const TYPES: Record<string, string> = { plat: 'Plats', dessert: 'Desserts', gouter: 'Goûters' }

const cacheAll = new Map<string, string[]>()
type AvecIngredients = { id: string; ingredients: { id: string }[] }
export function allergenesDe(r: AvecIngredients) {
  let a = cacheAll.get(r.id)
  if (!a) { a = [...new Set(r.ingredients.flatMap(i => INGREDIENTS[i.id].allergenes))]; cacheAll.set(r.id, a) }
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
const teinteDe = (id: string, principal: string) => { const t = TEINTES[INGREDIENTS[principal].rayon] ?? TEINTES.Pâtisserie; let n = 0; for (const c of id) n = (n * 31 + c.charCodeAt(0)) % 9973; return t[n % t.length] }
const pp = photosPlatsJson as unknown as { photos: Omit<PhotoCreditee, 'source'>[]; plats: Record<string, [number, 1?]>; autres: Record<string, number> }
const credit = (n: number, semblable?: boolean): PhotoCreditee => ({ ...pp.photos[n], source: 'Wikimedia Commons', ...(semblable ? { semblable } : {}) })
const PHOTOS_PLATS: Record<string, PhotoCreditee> = Object.fromEntries(Object.entries(pp.plats).map(([id, [n, x]]) => [id, credit(n, !!x)]))
/** Les recettes et les vidéos dont une plus belle photo a été trouvée. */
const PHOTOS_AUTRES: Record<string, PhotoCreditee> = Object.fromEntries(Object.entries(pp.autres).map(([id, n]) => [id, credit(n)]))
for (const r of RECETTES) if (PHOTOS_AUTRES[r.id]) r.photo = PHOTOS_AUTRES[r.id]
/** Le plat a sa propre photo, ou une très belle photo d'un plat du même genre. */
export const bellePhoto = (p: { photo?: PhotoCreditee }) => !!p.photo && (!p.photo.semblable || !!p.photo.vedette)
/** En plein écran sur ordinateur, la version 1920 px quand elle existe. */
export const tresGrande = (p?: PhotoCreditee) => !p ? '' : p.xl ? p.immense.replace('/1280px-', '/1920px-') : p.immense
/** Recettes composées par Kifrigo : un aliment, une façon de le cuisiner, des proportions classiques. */
export const COMPOSEES: Recette[] = (platsJson as unknown as Recette[]).map(r => ({ ...r, teinte: teinteDe(r.id, r.principal[0]), photo: PHOTOS_PLATS[r.id] }))
const enPlat = (r: Recette): Plat => ({ id: r.id, nom: r.nom, type: r.type, teinte: r.teinte, principal: r.principal, ingredients: r.ingredients, equipement: r.equipement, photo: r.photo, recette: r, tiktok: r.tiktok })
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
export const platParId = (id: string) => PLATS_PAR_ID.get(id)
export const lienPlat = (p: Plat) => p.recette ? `/recette/${p.id}` : `/video/${p.id}`
