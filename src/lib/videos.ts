import { PLATS } from './donnees'
import type { Plat } from './types'

/** Plats composés → vidéo d'un créateur qui montre le même plat, ou presque. Associations relues une par une : premier motif trouvé, premier servi. */
export const PROCHES: [RegExp, string][] = [
  [/^Pâtes au brocoli/, 'Pâtes au brocoli et bacon'], [/^Pâtes au saumon/, 'Pâtes au saumon'],
  [/^Velouté de potimarron/, 'Velouté de potimarron crémeux'], [/^Gratin de courgettes/, 'Gratin de courgettes au comté'],
  [/^Gratin d’épinards et poulet/, 'Gratin d’épinards au blanc de poulet'], [/^Gratin d’épinards/, 'Gratin épinards et béchamel'],
  [/^Gratin de patates douces/, 'Gratin dauphinois à la patate douce'], [/^Gratin de pommes de terre/, 'Gratin dauphinois'], [/^Parmentier .*patates? douces?/, 'Hachis parmentier de patate douce'],
  [/^Lasagnes aux (courgettes|aubergines)/, 'Lasagnes courgette et aubergine'], [/^Quiche aux épinards/, 'Quiche sans pâte épinards et chèvre'], [/^Quiche aux oignons/, 'Quiche lardons et oignons caramélisés'],
  [/^Risotto aux champignons et crevettes/, 'Risotto champignons et crevettes'], [/^Risotto .*champignons/, 'Risotto aux champignons'], [/^Risotto aux épinards/, 'Risotto express épinards'],
  [/^Nouilles sautées .*poulet/, 'Nouilles sautées poulet et légumes'], [/^Nouilles sautées/, 'Nouilles sautées express'], [/^Dahl de lentilles corail/, 'Dahl de lentilles corail et courgettes'],
  [/^Curry de crevettes/, 'Curry de crevettes et carottes'], [/^Curry .*et poulet$/, 'Curry de poulet au lait de coco'], [/^Poulet à la basquaise/, 'Poulet basquaise traditionnel'],
  [/^Bœuf bourguignon/, 'Bœuf bourguignon'], [/^Tajine d’agneau aux pruneaux/, 'Tajine d’agneau aux pruneaux'], [/^Tajine de bœuf au citron et aux olives/, 'Tajine de bœuf aux olives'], [/^Harira/, 'Harira marocaine'], [/^Chakchouka/, 'Chakchouka de grand-mère'],
  [/^Saumon à la crème/, 'Pavé de saumon à la crème'], [/^Saumon aux épinards/, 'Saumon crème, épinards et tomates'], [/^Saumon au four, tomates/, 'Saumon méditerranéen au four'],
  [/^Crevettes à l’ail/, 'Crevettes à l’ail'], [/^Brochettes de crevettes/, 'Brochettes de crevettes rapides'], [/^Crevettes .*miel/, 'Crevettes sucrées au miel'], [/^Filet mignon de porc miel/, 'Filet mignon sauce au miel'],
  [/^Gâteau au yaourt aux fraises/, 'Gâteau au yaourt aux fraises'], [/^Gâteau au yaourt aux framboises/, 'Gâteau yaourt et framboises sans farine'], [/^Gâteau au yaourt/, 'Gâteau au yaourt de Fadila'],
  [/^Tarte aux fraises/, 'Tarte aux fraises sans cuisson'], [/^Crumble aux fraises/, 'Crumble fraise et chocolat'], [/^Crêpes/, 'Crêpes sans grumeaux'], [/^(Pain perdu|Brioche perdue)/, 'Pain perdu brioché'], [/^Gaufres/, 'Gaufres express'], [/^Tiramisu/, 'Tiramisu de Francesca'],
]
const PAR_NOM = new Map(PLATS.filter(p => p.tiktok).map(p => [p.nom, p]))
/** La vidéo à montrer : celle du plat, sinon celle d'un plat très proche (« proche » = son nom). */
export function videoDe(p: Plat): { id: string; auteur: string; proche?: string } | undefined {
  if (p.tiktok) return p.tiktok
  const v = PAR_NOM.get(PROCHES.find(([r]) => r.test(p.nom))?.[1] ?? '')
  return v && { ...v.tiktok!, proche: v.nom }
}
export const surTikTok = (nom: string) => `https://www.tiktok.com/search?q=${encodeURIComponent('recette ' + nom)}`
