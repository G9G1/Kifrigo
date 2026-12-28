export type Unite = 'g' | 'ml' | 'piece' | 'cs' | 'cc' | 'pincee'
export type Geste = 'couper' | 'melanger' | 'bouillir' | 'poele' | 'four' | 'repos'
export type Equipement = 'plaques' | 'four' | 'micro-ondes' | 'airfryer' | 'batteur' | 'robot-patissier' | 'robot-multifonction' | 'mixeur-plongeant' | 'blender' | 'balance'
export type TypeRecette = 'plat' | 'dessert' | 'gouter'
export interface Ingredient { nom: string; pluriel: string; court?: string; emoji: string; rayon: string; allergenes: string[]; synonymes: string[]; viande?: boolean; porc?: boolean }
export interface Famille { nom: string; emoji: string; rayon: string; membres: string[] }
export interface LigneIngredient { id: string; q: number; u: Unite }
export interface Etape { titre: string; geste: Geste; texte: string; minuteur?: number; nomMinuteur?: string; four?: number; astuces?: Partial<Record<Equipement, string>> }
export interface Recette {
  id: string; nom: string; type: TypeRecette; portions: number
  temps: { preparation: number; cuisson: number; repos: number }
  difficulte: 1 | 2 | 3; cuissons: string[]; equipement: Equipement[][]
  echelle: { mode: 'lineaire' | 'pivot' | 'entier'; ingredient?: string; piece?: string; rendement?: number }
  moule?: { cm: number; forme: string }
  ingredients: LigneIngredient[]; etapes: Etape[]
  photo: { petite: string; grande: string; auteur: string; licence: string; licenceUrl: string; page: string; source: string }
  tiktok?: { auteur: string; id: string }
  sources: { nom: string; url: string }[]
  securite?: string; conseil?: string
}
