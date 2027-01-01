import type { Plat, Recette } from './types'

/** Ce qui cuit mieux, ou aussi bien, dans un panier : petit, sec, en une seule couche. Pas un gratin ni un gâteau. */
const BIEN = /^(frites (de|surgelées)|nuggets|ailes de poulet|pilons|cuisses de poulet|potatoes|grenailles|falafels|samoussas|briouates|bricks|saumon au four, citron|steak de (chou|céleri)|pois chiches (rôtis|croustillants)|chips (de légumes|d’oignon)|chou-fleur (pané|croustillant|rôti)|brocolis? rôti|choux de bruxelles|croque-(monsieur|madame)|pommes de terre écrasées|palmiers salés|bouchées feuilletées|feuilletés apéritifs|aubergines au four|courgettes rôties)/i
const NOM = /air ?fryer/i
/** Les recettes à faire à l'airfryer : celles écrites pour lui, et celles du four qui s'y prêtent. */
export const airfryer = (p: Pick<Plat, 'nom' | 'recette' | 'equipement'>) => NOM.test(p.nom) || p.equipement.some(g => g.includes('airfryer')) || !!p.recette && p.equipement.some(g => g.includes('four')) && BIEN.test(p.nom)
/** Un airfryer chauffe plus fort : 20 °C de moins et un cinquième de temps en moins. Rien si la fiche en parle déjà. */
export function conseilAirfryer(r: Pick<Recette, 'nom' | 'etapes' | 'perso'>): string | undefined {
  if (r.perso || NOM.test(r.nom) || r.etapes.some(e => NOM.test(e.texte) || e.autrement || e.astuces?.airfryer)) return
  const degres = r.etapes.flatMap(e => e.four ? [e.four] : [...e.texte.matchAll(/four à (\d{3}) °C/g)].map(m => +m[1]))[0]
  const secondes = r.etapes.filter(e => e.geste === 'four' && e.minuteur).reduce((s, e) => s + e.minuteur!, 0)
  if (!degres || !secondes) return
  return `Règle-le sur ${Math.min(200, degres - 20)} °C et compte environ ${Math.round(secondes / 60 * .8)} min. Une seule couche, sans tasser, et retourne à mi-cuisson. Chaque appareil est différent : regarde quelques minutes avant la fin et vérifie que c’est bien cuit au centre.`
}
