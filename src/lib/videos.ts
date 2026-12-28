import { PLATS } from './donnees'
import type { Plat } from './types'

/** Vidéos de geste ou de base, montrées pour les plats de la même famille. Chacune vérifiée dans le lecteur TikTok. */
export const FAMILLE: Record<string, [auteur: string, id: string]> = {
  'Velouté de courgettes à l’ail': ['cuisinonsencouleurs', '7184546396081540357'], 'Velouté courgettes et petits pois': ['demotivateurfood', '7410771999909236001'],
  'Omelette de Norbert Tarayre': ['norberttarayre.off', '7376334342693424416'], 'Omelette aux légumes': ['sissy.healthy', '7381076573069315361'],
  'Gratin de chou-fleur': ['alisoncuisine', '7172254778481855750'], 'Gratin chou-fleur et brocolis': ['bienmangeraveclyd', '7469464079346715926'],
  'Cake salé tomates séchées et feta': ['salutcestclaire', '7257955872817614106'], 'Galettes de courgettes': ['nosugarhealthy', '7393024967861964064'],
  'Crumble salé aux légumes': ['unepausehealthyf', '7366947603612831008'], 'Crumble salé butternut et patate douce': ['madame.sourire', '7202705004933680389'],
  'Riz sauté aux légumes': ['chey__nese', '7276024826895011104'], 'Riz frit aux champignons': ['kitcheneatt', '7380378485891566880'],
  'Pizza maison': ['manelcook', '7385572800993529120'], 'Soufflé au fromage': ['chunky_cooker', '7280991850117254432'],
  'Clafoutis aux cerises': ['hervecuisine', '7111965607536381189'], 'Clafoutis salé aux légumes grillés': ['ptitecuisinedepauline', '7119856642404977926'],
  'Poêlée de légumes': ['les.recettes.de.noemie', '7429065369849056544'], 'Réussir une poêlée de légumes': ['cristelfrance', '7496075561060584726'],
  'Curry de légumes au lait de coco': ['mamanjaifaitamanger', '7116936620175002886'], 'Curry de patate douce': ['acha_happybody', '7312735537935289633'], 'Curry de poireaux': ['papillonmignon', '7431525572381052192'],
  'Curry de poisson au lait de coco': ['lassiettededelph', '7515115801142218006'], 'Curry pois chiches et épinards': ['salutcestclaire', '7486158268729986326'],
  'Flammekueche': ['norberttarayre.off', '7571158022936923414'], 'Quesadillas poulet et fromage': ['foooodiiizz', '7462330192862825750'],
  'Gnocchis crème de butternut': ['lapetitechefmumu', '7303246329159961888'], 'Gnocchis sauce fromagère': ['poutivacook', '7343672915671403808'], 'Croque-monsieur de Cyril Lignac': ['cyril_lignac', '7485326680807116054'],
}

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
  // Les familles : même geste, autre garniture. Du plus précis au plus général.
  [/^Velouté de courgettes/, 'Velouté de courgettes à l’ail'], [/^Velouté de (petits pois|fèves|brocoli|chou romanesco)/, 'Velouté courgettes et petits pois'], [/^Velouté de (butternut|potiron|pâtisson)/, 'Velouté de potimarron crémeux'], [/^Velouté de (carottes|patates douces|panais|pommes de terre)/, 'Velouté potimarron, carottes et pommes de terre'], [/^Velouté/, 'Velouté de légumes rôtis et ricotta'],
  [/^Omelette aux (courgettes|épinards|poivrons|poireaux|champignons|tomates|asperges|petits pois|pleurotes|cèpes)|^Omelette au brocoli/, 'Omelette aux légumes'], [/^Omelette/, 'Omelette de Norbert Tarayre'],
  [/^Gratin de (brocoli|chou romanesco)/, 'Gratin chou-fleur et brocolis'], [/^Gratin (de|d’)(?!.*aux amandes)/, 'Gratin de chou-fleur'],
  [/^Cake salé/, 'Cake salé tomates séchées et feta'], [/^Galettes d/, 'Galettes de courgettes'], [/^Crumble salé (au|aux) (butternut|potimarron|potiron|patates douces|carottes)/, 'Crumble salé butternut et patate douce'], [/^Crumble salé/, 'Crumble salé aux légumes'],
  [/^Riz sauté aux champignons/, 'Riz frit aux champignons'], [/^Riz sauté/, 'Riz sauté aux légumes'], [/^Pizza/, 'Pizza maison'], [/^Soufflé/, 'Soufflé au fromage'], [/^Clafoutis salé/, 'Clafoutis salé aux légumes grillés'], [/^Clafoutis/, 'Clafoutis aux cerises'],
  [/^Curry de (cabillaud|colin|lotte|truite|saumon|dorade)/, 'Curry de poisson au lait de coco'], [/^Curry de patates douces/, 'Curry de patate douce'], [/^Curry de poireaux/, 'Curry de poireaux'], [/^Curry d’épinards/, 'Curry pois chiches et épinards'], [/^Curry (de crevettes|de gambas)/, 'Curry de crevettes et carottes'], [/^Curry (de|d’)(?!.*(poulet|dinde|porc|bœuf|agneau))/, 'Curry de légumes au lait de coco'],
  [/^(Flammekueche|Tarte fine)/, 'Flammekueche'], [/^Quesadillas/, 'Quesadillas poulet et fromage'], [/^Gnocchis poêlés (au|aux) (butternut|potimarron|potiron|patates douces)/, 'Gnocchis crème de butternut'], [/^Gnocchis/, 'Gnocchis sauce fromagère'], [/^Croque-monsieur/, 'Croque-monsieur de Cyril Lignac'],
  [/^Poêlée de (courgettes|tomates|aubergines|poivrons|haricots)/, 'Poêlée de légumes'], [/^Poêlée/, 'Réussir une poêlée de légumes'], [/^Risotto/, 'Risotto express épinards'], [/^Quiche/, 'Quiche lardons et oignons caramélisés'], [/^Lasagnes/, 'Lasagnes courgette et aubergine'], [/^Parmentier/, 'Hachis parmentier à la crème'],
]
const PAR_NOM = new Map(PLATS.filter(p => p.tiktok).map(p => [p.nom, p]))
/** La vidéo à montrer : celle du plat, sinon celle d'un plat très proche (« proche » = son nom). */
export function videoDe(p: Plat): { id: string; auteur: string; proche?: string } | undefined {
  if (p.tiktok) return p.tiktok
  if (p.recette?.perso) return undefined
  const nom = PROCHES.find(([r]) => r.test(p.nom))?.[1] ?? '', f = FAMILLE[nom], v = PAR_NOM.get(nom)
  if (f) return { auteur: f[0], id: f[1], proche: nom }
  return v && { ...v.tiktok!, proche: v.nom }
}
export const surTikTok = (nom: string) => `https://www.tiktok.com/search?q=${encodeURIComponent('recette ' + nom)}`
