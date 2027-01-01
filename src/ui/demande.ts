/** Le plat dont on vient de toucher le cœur, s'il faut demander sa catégorie. */
let plat: string | undefined
const abonnes = new Set<() => void>()
export const demander = (id?: string) => { plat = id; abonnes.forEach(f => f()) }
export const platDemande = () => plat
export const ecouter = (f: () => void) => { abonnes.add(f); return () => { abonnes.delete(f) } }
