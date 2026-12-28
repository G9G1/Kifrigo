import recettesJson from '../data/recettes.json'
import ingredientsJson from '../data/ingredients.json'
import famillesJson from '../data/familles.json'
import type { Equipement, Famille, Ingredient, Recette } from './types'

export const RECETTES = recettesJson as unknown as Recette[]
export const INGREDIENTS = ingredientsJson as Record<string, Ingredient>
export const FAMILLES = famillesJson as Record<string, Famille>
/** Nom affiché seul, sans quantité. */
export const court = (id: string) => FAMILLES[id]?.nom ?? INGREDIENTS[id]?.court ?? INGREDIENTS[id]?.pluriel ?? id
export const RAYONS = ['Légumes', 'Fruits', 'Viandes', 'Frais', 'Épicerie', 'Condiments']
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
export function allergenesDe(r: Recette) {
  let a = cacheAll.get(r.id)
  if (!a) { a = [...new Set(r.ingredients.flatMap(i => INGREDIENTS[i.id].allergenes))]; cacheAll.set(r.id, a) }
  return a
}
export const sansViande = (r: Recette) => !r.ingredients.some(i => INGREDIENTS[i.id].viande)
export const sansPorc = (r: Recette) => !r.ingredients.some(i => INGREDIENTS[i.id].porc)
export const tempsTotal = (r: Recette) => r.temps.preparation + r.temps.cuisson + r.temps.repos
export const recetteParId = (id: string) => RECETTES.find(r => r.id === id)
