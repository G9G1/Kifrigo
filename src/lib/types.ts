export type Unite = 'g' | 'ml' | 'piece' | 'cs' | 'cc' | 'pincee'
export type Geste = 'couper' | 'melanger' | 'bouillir' | 'poele' | 'four' | 'repos'
export type Equipement = 'plaques' | 'four' | 'micro-ondes' | 'airfryer' | 'batteur' | 'robot-patissier' | 'robot-multifonction' | 'mixeur-plongeant' | 'blender' | 'balance'
export type TypeRecette = 'entree' | 'plat' | 'dessert' | 'gouter'
export interface Ingredient { nom: string; pluriel: string; court?: string; emoji: string; rayon: string; allergenes: string[]; synonymes: string[]; viande?: boolean; vaut?: string; porc?: boolean }
export interface Famille { nom: string; emoji: string; rayon: string; membres: string[] }
export interface LigneIngredient { id: string; q: number; u: Unite }
export interface Vignette { scene: string; mot: string; aliments: string[] }
export interface Etape { titre: string; geste: Geste; scenes: Vignette[]; texte: string; minuteur?: number; nomMinuteur?: string; four?: number; astuces?: Partial<Record<Equipement, string>>; methode?: string; 
  /** Dans un menu : quantités, plat et heure propres à cette étape. */ ings?: LigneIngredient[]; facteur?: number; plat?: string; role?: string; heure?: string; moule?: string; prevu?: number
  autrement?: { nom: string; texte: string; scenes: Vignette[]; minuteur?: number; nomMinuteur?: string } }
export interface Recette {
  id: string; nom: string; teinte: string; principal: string[]; type: TypeRecette; portions: number
  temps: { preparation: number; cuisson: number; repos: number }
  difficulte: 1 | 2 | 3; cuissons: string[]; equipement: Equipement[][]
  echelle: { mode: 'lineaire' | 'pivot' | 'entier'; ingredient?: string; piece?: string; rendement?: number }
  moule?: { cm: number; forme: string }
  ingredients: LigneIngredient[]; etapes: Etape[]
  photo?: PhotoCreditee
  tiktok?: { auteur: string; id: string }
  sources?: { nom: string; url: string }[]
  /** Plats composés : recettes publiées du même genre, comparées pour les quantités et les temps. */
  reperes?: { nom: string; url: string }[]
  /** Plat tout simple : il passe devant dans les recherches. */ basique?: 1
  securite?: string; conseil?: string
  /** Écrite par l'utilisateur. */ perso?: boolean; lien?: string
}
export interface PhotoCreditee { petite: string; grande: string; immense: string; auteur: string; licence: string; licenceUrl: string; page: string; source: string;
  /** La photo montre un plat du même genre, pas exactement celui-ci. */ semblable?: boolean
  /** Une des plus belles : peut passer en grand à l'accueil. */ vedette?: 1
  /** L'original dépasse 1920 px. */ xl?: 1
  /** Position horizontale du plat dans la photo, en %. */ c?: number }
/** Recette d'un créateur : la vidéo donne les quantités et les gestes. */
export interface Video { id: string; nom: string; type: TypeRecette; auteur: string; principal: string[]; ingredients: string[] }
/** Ce que l'app propose, recette écrite ou vidéo. */
export interface Plat { id: string; nom: string; type: TypeRecette; teinte: string; principal: string[]; ingredients: { id: string }[]; equipement: Equipement[][]; /** Un plat léger qui se sert aussi en entrée. */ entree?: boolean; photo?: PhotoCreditee; recette?: Recette; video?: QuantitesVideo; tiktok?: { auteur: string; id: string } }
/** Quantités relevées dans la description du créateur. */
export interface QuantitesVideo { portions: number; estime?: boolean; rendement?: string; ingredients: LigneIngredient[] }
