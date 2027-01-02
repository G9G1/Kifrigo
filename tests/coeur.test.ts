import { describe, expect, it } from 'vitest'
import { chargerEtapes } from '../src/lib/donnees'
import { FAMILLE, PROCHES, videoDe } from '../src/lib/videos'
import { assainir, modifier } from '../src/lib/etat'
import { lireIngredients } from '../src/lib/perso'
import { lignes as lignesCourses } from '../src/lib/courses'
await chargerEtapes()
import { BASIQUES_DEFAUT, RECETTES, recetteParId } from '../src/lib/donnees'
import { calculer, composer, phrase } from '../src/lib/quantites'
import { autorisee, contient, parIngredients, plusProches, recettesPour } from '../src/lib/filtres'
import { lireListe } from '../src/lib/liste-libre'
import { cleStock, deduire, disponibles, lireEtat, restaurer, sauvegarde } from '../src/lib/etat'
import { remplir, sept } from '../src/lib/semaine'
import { allergenesDe as allergenesPlat, tempsTotal as dureePlat } from '../src/lib/donnees'
const tout = { equipement: ['plaques', 'four'] as never[], allergies: [] as string[], jamais: [] as string[] }
describe('filtre ET', () => {
  it('pâtes seul', () => { const l = parIngredients(RECETTES, ['pates']); expect(l.length).toBeGreaterThan(2); for (const r of l) expect(contient(r, 'pates')).toBe(true) })
  it('pâtes + haricots', () => { const l = parIngredients(RECETTES, ['pates', 'haricots']); expect(l.map(r => r.id).sort()).toEqual(['minestrone', 'pasta-e-fagioli']); for (const r of l) { expect(contient(r, 'pates')).toBe(true); expect(contient(r, 'haricots')).toBe(true) } })
  it('sans résultat, propose les plus proches', () => { const c = ['pates', 'mascarpone']; expect(parIngredients(RECETTES, c)).toHaveLength(0); const p = plusProches(RECETTES, c); expect(p.length).toBeGreaterThan(0); for (const x of p) expect(x.absents).toHaveLength(1) })
})
describe('exclusions', () => {
  it('« jamais » exclut partout', () => { for (const r of recettesPour({ ...tout, jamais: ['oignon'] })) expect(contient(r, 'oignon')).toBe(false) })
  it('allergie au lait', () => { const l = recettesPour({ ...tout, allergies: ['lait'] }); expect(l.some(r => r.id === 'quiche-lorraine')).toBe(false); expect(l.some(r => r.id === 'ratatouille')).toBe(true) })
  it('sans four', () => expect(autorisee(recetteParId('quiche-lorraine')!, { ...tout, equipement: ['plaques'] as never[] })).toBe(false))
})
describe('portions', () => {
  for (const id of ['pates-bolognaise', 'fondant-chocolat', 'quiche-lorraine']) for (const n of [1, 2, 4, 7]) it(`${id} pour ${n}`, () => {
    const c = calculer(recetteParId(id)!, n)
    for (const i of c.ingredients) { expect(i.q).toBeGreaterThan(0); if (i.id === 'oeuf') expect(Number.isInteger(i.q)).toBe(true) }
    expect(c.ingredients.map(phrase).join(' | ') + ' || ' + (c.moule ?? '') + ' || ' + c.notes.join(' ')).toMatchSnapshot()
  })
  it('toutes les recettes de 1 à 12, sans texte cassé', () => { for (const r of RECETTES) for (let n = 1; n <= 12; n++) { const c = calculer(r, n); for (const e of r.etapes) expect(composer(e.texte, c.ingredients).map(m => m.texte).join('')).not.toMatch(/[{}]|undefined|NaN/) } })
})
describe('liste libre', () => {
  it('lit quantités et synonymes', () => {
    const l = lireListe('pâtes, 6 œufs, 500g de farine, 1 kg de patates, une boîte de haricots rouges, 2 oignons et du lait, viande hachée, dentifrice')
    expect(l.map(x => x.id)).toEqual(['pates', 'oeuf', 'farine', 'pomme-de-terre', 'haricots-rouges', 'oignon', 'lait', 'boeuf-hache', undefined])
    expect(l[1]).toMatchObject({ q: 6, u: 'piece' }); expect(l[3]).toMatchObject({ q: 1000, u: 'g' })
  })
})
it('déduction du stock', () => expect(deduire({ oeuf: { q: 6, u: 'piece' }, lait: {}, beurre: {} }, [{ id: 'oeuf', q: 4, u: 'piece' }, { id: 'lait', q: 100, u: 'ml' }, { id: 'beurre', q: 50, u: 'g' }], ['beurre'])).toEqual({ oeuf: { q: 2, u: 'piece' }, lait: {} }))

describe('grand catalogue', () => {
  it('une variante vaut sa base', () => {
    const d = disponibles({ ...lireEtat(), stock: { spaghetti: {}, 'tomates-cerises': {} } })
    expect(d.has('pates')).toBe(true); expect(d.has('tomate')).toBe(true)
    expect(parIngredients(RECETTES, ['spaghetti', 'haricots']).map(r => r.id).sort()).toEqual(['minestrone', 'pasta-e-fagioli'])
    expect(cleStock({ spaghetti: {} }, 'pates')).toBe('spaghetti')
    expect(deduire({ spaghetti: { q: 500, u: 'g' } }, [{ id: 'pates', q: 200, u: 'g' }], [])).toEqual({ spaghetti: { q: 300, u: 'g' } })
  })
  it('reconnaît des aliments très divers', () => expect(lireListe('mangue, 3 bananes, spaghettis, thon, lait de soja, nutella, tofu, 1 avocat, gruyère').map(x => x.id)).toEqual(['mangue', 'bananes', 'spaghetti', 'thon-en-boite', 'boisson-au-soja', 'pate-a-tartiner', 'tofu', 'avocats', 'gruyere']))
})
import { COMPOSEES, PLATS, VIDEOS, platParId } from '../src/lib/donnees'
import { autourDe, proposables } from '../src/lib/filtres'
import { TECHNIQUES, annoter } from '../src/lib/techniques'
describe('plats, vidéos et techniques', () => {
  const p = { ...lireEtat(), equipement: ['plaques', 'four'] as never[], allergies: [] as string[], jamais: [] as string[] }
  it('réunit recettes écrites et vidéos sans doublon', () => { expect(PLATS.length).toBe(RECETTES.length + VIDEOS.length + COMPOSEES.length); expect(new Set(PLATS.map(x => x.id)).size).toBe(PLATS.length) })
  it('construit autour de l’aliment principal', () => { const l = PLATS.filter(x => autourDe(x, 'poulet')); expect(l.length).toBeGreaterThan(8); expect(l.every(x => contient(x, 'poulet'))).toBe(true) })
  it('écarte refus, allergies et « jamais », vidéos comprises', () => {
    expect(proposables(PLATS, p, ['crepes']).some(x => x.id === 'crepes')).toBe(false)
    expect(proposables(PLATS, { ...p, allergies: ['crustaces'] }).some(x => contient(x, 'crevettes') || contient(x, 'gambas'))).toBe(false)
    expect(proposables(PLATS, { ...p, jamais: ['porc'] }).some(x => contient(x, 'filet-mignon-de-porc'))).toBe(false)
  })
  it('garde le texte intact en rendant les mots touchables, et chaque technique sert', () => {
    const textes = RECETTES.flatMap(r => r.etapes.flatMap(s => [s.texte, s.autrement?.texte ?? ''])).map(t => t.replace(/\{[^}]+\}/g, 'X'))
    for (const t of textes) expect(annoter(t).map(b => b.texte).join('')).toBe(t)
    expect(TECHNIQUES.filter(t => !textes.some(x => t.motif.test(x))).map(t => t.id)).toEqual([])
  })
})
import { changerCourses, lignes, terminer, texteListe } from '../src/lib/courses'
describe('liste de courses', () => {
  const e = { ...lireEtat(), stock: { 'lait': {} }, basiques: ['sel', 'poivre', 'sucre'], courses: [{ id: 'crepes', personnes: 4 }, { id: 'gateau-yaourt', personnes: 8 }] }
  it('réunit plusieurs recettes sans doublon et additionne', () => {
    const l = lignes(e), farine = l.filter(x => x.id === 'farine')
    expect(farine).toHaveLength(1); expect(farine[0].pour).toHaveLength(2)
    const seule = (c: typeof e.courses) => parseInt(lignes({ ...e, courses: c }).find(x => x.id === 'farine')!.texte)
    expect(parseInt(farine[0].texte)).toBe(seule([e.courses[0]]) + seule([e.courses[1]]))
  })
  it('sait ce qu’on a déjà, et le choix à la main l’emporte', () => {
    const l = lignes(e); expect(l.find(x => x.id === 'lait')!.deja).toBe(true); expect(l.find(x => x.id === 'farine')!.deja).toBe(false)
    expect(lignes({ ...e, deja: { lait: false } }).find(x => x.id === 'lait')!.deja).toBe(false)
  })
  it('ne coche que ce que l’utilisateur a indiqué', () => {
    const coches = (x: Partial<Etat>) => lignes({ ...e, stock: {}, basiques: BASIQUES_DEFAUT, ...x }).filter(l => l.deja).map(l => l.id)
    expect(lignes(e).some(l => l.id === 'sel')).toBe(true)
    expect(coches({})).toEqual([]); expect(coches({ stock: { sel: {} } })).toEqual(['sel']); expect(coches({ basiques: [...BASIQUES_DEFAUT, 'farine'] })).toEqual(['farine'])
    expect(coches({ stock: { 'lait-entier': {} } })).toEqual(['lait'])
    expect(terminer({ ...e, basiques: BASIQUES_DEFAUT, pris: ['sel'] }).stock).toHaveProperty('sel')
  })
  it('oublie les coches d’un plat enlevé, garde celles des plats restants', () => {
    const x = { ...e, stock: {}, deja: { farine: true, yaourt: true }, pris: ['yaourt', 'oeuf'] }, sans = { ...x, ...changerCourses(x, [e.courses[0]]) }
    expect(sans.deja).toEqual({ farine: true }); expect(sans.pris).toEqual(['oeuf'])
    const vide = { ...x, courses: [] }, remis = { ...vide, ...changerCourses(vide, e.courses) }
    expect(remis.deja).toEqual({}); expect(remis.pris).toEqual([])
  })
  it('range les achats dans la cuisine à la fin', () => { const f = terminer({ ...e, pris: ['farine', '+Lessive'] }); expect(Object.keys(f.stock!)).toEqual(['lait', 'farine']); expect(f.courses).toEqual([]) })
  it('à la fin, les plats passent dans les repas à faire, sans doublon', () => {
    const f = terminer({ ...e, afaire: [{ id: 'crepes', personnes: 2 }, { id: 'gratin-dauphinois', personnes: 2 }] })
    expect(f.afaire).toEqual([{ id: 'gratin-dauphinois', personnes: 2 }, ...e.courses])
  })
  it('écrit une liste lisible', () => { expect(texteListe(lignes(e))).toContain('- Farine : ') })
})

import { chercher, chercherDedans, compter } from '../src/lib/chercher'

import { ecartes, type Etat } from '../src/lib/etat'
import { pour } from '../src/lib/portions'
describe('recettes composées', () => {
  it('beaucoup de plats pour un même aliment', () => { for (const [id, n] of [['butternut', 50], ['courgette', 60], ['poulet', 80], ['saumon', 40], ['pomme', 15], ['chocolat', 15]] as const) expect(PLATS.filter(x => autourDe(x, id)).length, id).toBeGreaterThan(n) })
  it('chaque étape se lit bien de 1 à 12 personnes, chaque ingrédient sert une fois', () => {
    for (const r of COMPOSEES) {
      const cites = r.etapes.flatMap(e => [...e.texte.matchAll(/\{([a-z-]+)\}/g)].map(m => m[1]))
      expect(cites.slice().sort(), r.id).toEqual(r.ingredients.map(i => i.id).sort())
      for (const n of [1, 2, 5, 12]) { const c = calculer(r, n); for (const i of c.ingredients) expect(i.q > 0, r.id).toBe(true); for (const e of r.etapes) expect(composer(e.texte, c.ingredients).map(m => m.texte).join('')).not.toMatch(/[{}~§\[\]]|undefined|NaN/) }
    }
  })
  it('viande et poisson ont leur consigne de cuisson', () => { for (const r of COMPOSEES) if (['blanc-poulet', 'boeuf-hache', 'porc-hache', 'saumon', 'cabillaud', 'crevettes', 'saucisses-de-toulouse'].some(i => r.ingredients.some(x => x.id === i))) expect(r.securite, r.id).toBeTruthy() })
  it('trouve une idée tapée', () => {
    expect(chercher(PLATS, 'gratin butternut')[0].nom).toBe('Gratin de butternut')
    expect(chercher(PLATS, 'tartes aux figues')[0].nom).toBe('Tarte aux figues')
    expect(chercher(PLATS, 'tikka')[0].nom).toMatch(/tikka/i); expect(chercher(PLATS, 'zzzz')).toHaveLength(0)
    expect(compter(PLATS, 'principal')('butternut')).toBe(PLATS.filter(x => autourDe(x, 'butternut')).length)
    expect(compter(PLATS, 'principal')('poulet')).toBe(PLATS.filter(x => autourDe(x, 'poulet')).length)
  })
})
describe('« pas aujourd’hui » et quantités des vidéos', () => {
  it('un plat écarté revient le lendemain', () => { const s = { refus: { crepes: '2026-12-28' } }; expect(ecartes(s, '2026-12-28')).toEqual(['crepes']); expect(ecartes(s, '2026-12-29')).toEqual([]) })
  it('ajuste les quantités du créateur', () => {
    const p = platParId('7191804178027597062')!, q = (n: number, id: string) => pour(p, n).ingredients.find(i => i.id === id)!.q
    expect(q(4, 'crevettes')).toBe(400); expect(q(2, 'crevettes')).toBe(200); expect(q(6, 'crevettes')).toBe(600)
  })
  it('reste raisonnable pour tous les plats salés en vidéo', () => {
    for (const p of PLATS.filter(x => !x.recette && x.type === 'plat')) for (const n of [1, 2, 4]) { const c = pour(p, n); expect(c.ingredients.length, p.nom).toBeGreaterThan(0); for (const i of c.ingredients) { expect(i.q, p.nom).toBeGreaterThan(0); if (i.u === 'g' && !/^moules/.test(i.id)) expect(i.q / Math.max(n, 2), `${p.nom} ${i.id}`).toBeLessThanOrEqual(400) } }
  })
})
describe('recherche cohérente', () => {
  const noms = (t: string) => chercher(PLATS, t).map(p => p.nom)
  it('« pate car » ne donne que des pâtes', () => { const l = chercher(PLATS, 'pate car'); expect(l[0].nom).toMatch(/carbonara/i); for (const p of l) expect(p.nom + ' ' + p.principal).toMatch(/pâtes|carbonara|spaghetti|pates/i); expect(noms('pate car').join()).not.toMatch(/quiche|tarte|minestrone/i) })
  it('carbonara, faute comprise', () => { for (const t of ['pates carbonara', 'spaghetti carbonara', 'carbonnara', 'pate carbo']) { expect(noms(t).length, t).toBeGreaterThan(1); for (const n of noms(t)) expect(n, t).toMatch(/carbonara/i) } })
  it('la pâte à tarte n’est pas un plat de pâtes', () => { expect(noms('pates').join()).not.toMatch(/quiche|tarte|fruits(?! de mer)|tartiner/i) })
  it('les pâtes fourrées sortent avec les pâtes, du magasin ou maison', () => {
    for (const t of ['pâtes', 'pate', 'mate', 'mates']) { const n = noms(t).slice(0, 12).join(); expect(n, t).toMatch(/ravioli|tortellini/i); expect(n, t).toMatch(/pâtes/i) }
    for (const t of ['pâtes fourrées', 'pate fourre', 'mates fourre']) { const n = noms(t); expect(n.length, t).toBeGreaterThan(25); for (const x of n) expect(x, t).toMatch(/raviol|tortellini|cannelloni/i) }
    expect(noms('raviolis maison').slice(0, 6).every(x => /maison/.test(x))).toBe(true); expect(new Set(noms('pates')).size).toBe(noms('pates').length)
    for (const t of ['mâte', 'mate_', 'matex', 'matelote']) expect(noms(t).length, t).toBeGreaterThan(0)
  })
  it('un aliment tapé seul montre aussi les plats qui en contiennent', () => { const l = chercher(PLATS, 'mascarpone'); expect(chercherDedans(PLATS, 'mascarpone', l).some(p => /tiramisu/i.test(p.nom))).toBe(true) })
})
describe('semaine et sauvegarde', () => {
  const e = { ...lireEtat(), allergies: ['lait'], equipement: ['plaques', 'four'] as never[] }
  it('remplit sept soirs variés, sans allergène, courts en semaine', () => {
    for (let k = 0; k < 5; k++) { const s = remplir(e), l = sept().map(j => [j, platParId(s[j.cle])!] as const); expect(new Set(Object.values(s)).size).toBe(7)
      for (const [j, p] of l) { expect(allergenesPlat(p)).not.toContain('lait'); expect(p.type).toBe('plat'); if (!j.repos) expect(dureePlat(p.recette!)).toBeLessThanOrEqual(60) } } })
  it('garde ce qui est déjà choisi et oublie le passé', () => { const j = sept()[2].cle, s = remplir({ ...e, semaine: { [j]: 'pates-carbonara', '2020-01-01': 'crepes' } }); expect(s[j]).toBe('pates-carbonara'); expect(s['2020-01-01']).toBeUndefined() })
  it('refuse un fichier étranger', () => { expect(restaurer('{}')).toBe(false); expect(restaurer('bla')).toBe(false); expect(restaurer(sauvegarde())).toBe(true) })
})

describe('fond en comble', () => {
  it('chaque plat composé a ses étapes', () => { for (const r of COMPOSEES) expect(r.etapes.length, r.id).toBeGreaterThan(0) })
  it('chaque association de vidéo mène quelque part', () => { const noms = new Set(PLATS.filter(p => p.tiktok).map(p => p.nom)); for (const [r, n] of PROCHES) expect(noms.has(n) || !!FAMILLE[n] || RECETTES.some(x => x.nom === n), `${r} → ${n}`).toBe(true); const l = PLATS.filter(p => videoDe(p)); console.log('plats avec vidéo', l.length, '/', PLATS.length); for (const p of l) { const v = videoDe(p)!; if (p.type !== 'plat' && v.proche) expect(v.proche, p.nom).not.toMatch(/salé|poulet|saumon/) } })
  it('un état abîmé ne bloque jamais l’app', () => { const e = assainir({ stock: { 'aliment-disparu': {}, oeuf: {} }, jamais: ['rien'], courses: null, personnes: 'x', semaine: [] } as never); expect(Object.keys(e.stock)).toEqual(['oeuf']); expect(e.jamais).toEqual([]); expect(e.courses).toEqual([]); expect(e.personnes).toBe(2); expect(e.semaine).toEqual({}) })
  it('lit les ingrédients d’une recette perso', () => {
    const l = lireIngredients('500 g de bœuf haché\n2 oignons\n1 c. à soupe d’huile d’olive\n½ cuillère à café de cumin\nsel et poivre\n200 g de truc bizarre\n1/2 citron')
    expect(l.map(i => [i.id, i.q, i.u])).toEqual([['boeuf-hache', 500, 'g'], ['oignon', 2, 'piece'], ['huile-olive', 1, 'cs'], ['cumin', .5, 'cc'], ['sel', 0, 'piece'], ['poivre', 0, 'piece'], ['x-truc-bizarre', 200, 'g'], ['citrons', .5, 'piece']])
  })
  it('une recette perso se comporte comme les autres', () => {
    modifier(() => ({ perso: [{ id: 'perso-a', nom: 'Lasagnes de maman', type: 'plat', personnes: 4, ingredients: '400 g de bœuf haché\nsel\nherbe secrète', etapes: '1. Fais cuire 1 h 10\nSers', lien: 'https://www.tiktok.com/@moi/video/123?x=1' }], courses: [{ id: 'perso-a', personnes: 2 }] }))
    const p = platParId('perso-a')!; expect(p.recette!.etapes.map(s => s.minuteur)).toEqual([4200, undefined]); expect(p.tiktok).toEqual({ auteur: 'moi', id: '123' }); expect(chercher(PLATS, 'lasagnes maman')[0].id).toBe('perso-a')
    expect(calculer(p.recette!, 2).ingredients.map(phrase)).toEqual(['200 g de bœuf haché', 'sel', 'herbe secrète'])
    expect(lignesCourses(lireEtat()).map(l => [l.nom, l.texte])).toContainEqual(['Bœuf haché', '200 g'])
    modifier(() => ({ perso: [], courses: [] })); expect(platParId('perso-a')).toBeUndefined()
  })
})

import { beaute, lesPlusBelles } from '../src/lib/donnees'
describe('Les plus belles d’abord', () => {
  it('« burger » commence par de très belles photos, sans deux fois la même', () => {
    const l = chercher(PLATS, 'burger').slice(0, 6)
    for (const p of l) { expect(p.nom).toMatch(/burger/i); expect(beaute(p)).toBeGreaterThanOrEqual(4) }
    expect(new Set(l.map(p => p.photo!.page)).size).toBe(6)
    expect(chercher(PLATS, 'burger').slice(0, 8).map(p => p.nom)).toContain('Cheeseburger maison')
  })
  it('garde tous les plats et fait reculer les photos répétées', () => {
    for (const q of ['gratin', 'velouté', 'pâtes', 'curry', 'pizza']) { const l = lesPlusBelles(chercher(PLATS, q)); expect(l).toHaveLength(chercher(PLATS, q).length); expect(new Set(l.slice(0, 6).map(p => p.photo!.page)).size).toBeGreaterThanOrEqual(5) }
  })
})

import { creer, ideesPour, ranger as rangerFavori, renommer, retirer, supprimer } from '../src/lib/favoris'
import { assainir as remettre, cuisine as cuisiner, modifier as changer } from '../src/lib/etat'
describe('favoris par catégories et repas à faire', () => {
  it('range, déplace et retire un plat', () => {
    const a = creer(' Entrées ')!, b = creer('Apéro')!
    expect(creer('entrees')!.id).toBe(a.id); expect(creer('  ')).toBeUndefined(); expect(ideesPour(lireEtat())).toEqual(['Plats', 'Desserts', 'Goûters'])
    rangerFavori('crepes', a.id); rangerFavori('crepes', b.id); rangerFavori('gratin-dauphinois', a.id)
    expect(lireEtat().aimes).toEqual(['crepes', 'gratin-dauphinois']); expect(lireEtat().rangement.crepes).toBe(b.id)
    expect(renommer(b.id, 'ENTREES')).toBe(false); expect(renommer(b.id, 'Noël')).toBe(true)
    supprimer(a.id); expect(lireEtat().aimes).toHaveLength(2); expect(lireEtat().rangement).toEqual({ crepes: b.id })
    retirer('crepes'); expect(lireEtat().rangement).toEqual({}); expect(lireEtat().aimes).toEqual(['gratin-dauphinois'])
  })
  it('garde les favoris d’une ancienne version et jette un rangement cassé', () => {
    const e = remettre({ aimes: ['crepes'] }); expect(e.aimes).toEqual(['crepes']); expect(e.categories).toEqual([]); expect(e.afaire).toEqual([])
    expect(remettre({ aimes: ['crepes'], rangement: { crepes: 'x' }, categories: 3 as never }).rangement).toEqual({})
  })
  it('un plat cuisiné sort des repas à faire', () => { changer(() => ({ afaire: [{ id: 'crepes', personnes: 2 }] })); cuisiner('crepes'); expect(lireEtat().afaire).toEqual([]); expect(lireEtat().carnet.crepes.fois).toBe(1) })
})
