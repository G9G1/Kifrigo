import { beforeAll, describe, expect, it } from 'vitest'
import { INGREDIENTS, PLATS, allergenesDe, chargerEtapes, estType, platParId } from '../src/lib/donnees'
import { REGLES, avecEchanges, remplacants } from '../src/lib/remplacer'
import { conservation, estDouble, pourCombien, restesDuJour, decale } from '../src/lib/restes'
import { mettreDouble, prevoir } from '../src/lib/semaine'
import { lignes } from '../src/lib/courses'
import { assainir, jourDe } from '../src/lib/etat'
import { composer, calculer } from '../src/lib/quantites'
import { heureA, planifier, recetteMenu, tropTard, type Choix } from '../src/lib/menu'
import { chercher } from '../src/lib/chercher'
import { peutAfficher } from '../src/lib/version'
import type { Recette } from '../src/lib/types'

const VOIR = false
const E = assainir({}), rien = { allergies: [], jamais: [] }
beforeAll(() => chargerEtapes())
const recettes = () => PLATS.filter(p => p.recette).map(p => p.recette!)
describe('entrées', () => {
  it('a une section fournie, sans grosse salade-repas', () => {
    const l = PLATS.filter(p => estType(p, 'entree'))
    expect(l.length).toBeGreaterThan(80)
    expect(PLATS.filter(p => p.type === 'entree')).toHaveLength(120)
    for (const p of PLATS.filter(p => p.type === 'entree')) expect(p.photo, p.nom).toBeTruthy()
    if (VOIR) console.log(l.map(p => p.nom).join(" | "))
  })
})
describe('remplacer', () => {
  it('ne cite que des aliments connus', () => { for (const [k, l] of Object.entries(REGLES)) { expect(INGREDIENTS[k], k).toBeTruthy(); for (const x of l) expect(INGREDIENTS[x[0]], `${k} → ${x[0]}`).toBeTruthy() } })
  it('donne des quantités justes', () => {
    const r = recettes().find(r => r.type === 'plat' && r.ingredients.some(i => i.id === 'beurre' && i.u === 'g') && !r.ingredients.some(i => i.id === 'huile-olive'))!, l = r.ingredients.find(i => i.id === 'beurre')!
    const o = remplacants(r, l, rien).options.find(o => o.id === 'huile-olive')!
    expect(o.u).toBe('cs'); expect(o.q).toBeCloseTo(l.q * .8 / 15, 0)
  })
  it('respecte allergies et « jamais », partout', () => {
    for (const r of recettes()) for (const l of r.ingredients) for (const o of remplacants(r, l, { allergies: ['lait', 'gluten'], jamais: ['tofu'] }).options) {
      expect(INGREDIENTS[o.id].allergenes.some(a => a === 'lait' || a === 'gluten')).toBe(false); expect(o.id).not.toBe('tofu'); expect(o.q).toBeGreaterThan(0)
    }
  })
  it('chaque échange possible garde une recette complète', () => {
    let n = 0
    for (const r of recettes()) for (const l of r.ingredients) { const rep = remplacants(r, l, rien); for (const x of [...rep.options, ...(rep.sans ? ['sans' as const] : [])]) {
      n++; const y = avecEchanges(r, { [l.id]: x }); expect(y.ingredients.some(i => i.id === l.id)).toBe(false)
      const c = calculer(y, 3); for (const s of y.etapes) for (const t of [s.texte, s.autrement?.texte ?? '']) composer(t, c.ingredients)
    } }
    expect(n).toBeGreaterThan(5000)
  }, 60000)
  it('recalcule les allergènes', () => {
    const r = recettes().find(r => r.ingredients.some(i => i.id === 'creme') && !r.ingredients.some(i => i.id !== 'creme' && INGREDIENTS[i.id].allergenes.includes('lait')) && remplacants(r, r.ingredients.find(i => i.id === 'creme')!, rien).options.some(o => o.id === 'creme-de-soja'))!
    const y = avecEchanges(r, { creme: { id: 'creme-de-soja', q: 100, u: 'ml' } })
    expect(allergenesDe(r)).toContain('lait'); expect(allergenesDe(y)).not.toContain('lait'); expect(allergenesDe(y)).toContain('soja')
  })
  it('ne propose rien quand l’œuf fait le plat', () => { const r = recettes().find(r => /^Omelette/.test(r.nom))!; const x = remplacants(r, r.ingredients.find(i => i.id === 'oeuf')!, rien); expect(x.options).toEqual([]); expect(x.raison).toBeTruthy() })
})
describe('deux fois', () => {
  const id = () => recettes().find(r => /^Curry/.test(r.nom) && !r.perso)!.id
  it('double, met la liste à jour, revient en arrière', () => {
    let e = { ...E, personnes: 2, courses: [{ id: id(), personnes: 2 }] }
    e = { ...e, ...mettreDouble(e, id()) }; expect(estDouble(e, id())).toBe(true); expect(pourCombien(e, id())).toBe(4); expect(e.courses[0].personnes).toBe(4)
    e = { ...e, ...mettreDouble(e, id()) }; expect(pourCombien(e, id())).toBe(2); expect(e.courses[0].personnes).toBe(2)
  })
  it('suit le soir prévu et disparaît si le dîner change', () => {
    const d = decale(2); let e = { ...E, semaine: { [d]: id() } }; e = { ...e, ...mettreDouble(e, id()) }; expect(e.doubles[d]).toBe(id())
    e = { ...e, ...prevoir(e, d, 'autre') }; expect(e.doubles[d]).toBeUndefined()
  })
  it('propose les restes le lendemain', () => { expect(restesDuJour({ doubles: { [decale(-1)]: 'x', [jourDe()]: 'y' } })).toBe('x') })
  it('le cru et le riz ont leurs règles', () => {
    for (const p of PLATS) { const g = conservation(p); if (/tartare|ceviche|carpaccio de bœuf/i.test(p.nom)) expect(g.ok, p.nom).toBe(false); if (g.ok && p.ingredients.some(i => /^riz/.test(i.id))) expect(g.jours, p.nom).toBe(1); expect(g.jours).toBeLessThanOrEqual(3) }
    const l = PLATS.map(conservation); if (VOIR) console.log(l.filter(x => !x.ok).length, 'non gardables')
  })
  it('les courses comptent les échanges', () => {
    const r = recettes().find(r => r.ingredients.some(i => i.id === 'creme') && r.type === 'plat')!
    const l = lignes({ ...E, courses: [{ id: r.id, personnes: 2 }], echanges: { [r.id]: { creme: { id: 'lait-coco', q: 100, u: 'ml' } } } }); expect(l.some(x => x.id === 'lait-coco')).toBe(true); expect(l.some(x => x.id === 'creme')).toBe(false)
  })
})
describe('menu', () => {
  const alea = (g: number) => () => (g = (g * 16807) % 2147483647) / 2147483647
  it('200 menus : mains libres, four cohérent, ordre respecté, tout est prêt à l’heure', () => {
    const h = alea(7), prend = (f: (r: Recette) => boolean) => { const l = recettes().filter(r => r.etapes.length && f(r)); return l[Math.floor(h() * l.length)] }
    for (let n = 0; n < 200; n++) {
      const c: Choix[] = [{ role: 'entree', r: prend(r => estType(platParId(r.id)!, 'entree')), personnes: 2 }, { role: 'plat', r: prend(r => r.type === 'plat'), personnes: 2 }, { role: 'dessert', r: prend(r => r.type === 'dessert'), personnes: 2 }]
      const l = planifier(c), nom = c.map(x => x.r.nom).join(' / ')
      expect(Math.max(...l.map(x => x.fin)), nom).toBeLessThanOrEqual(0)
      const m = l.filter(x => !/^(Allume|Change) le four$/.test(x.etape.titre)).map(x => [x.debut, x.debut + x.mains]).sort((a, b) => a[0] - b[0]); m.slice(1).forEach((x, i) => expect(x[0], nom).toBeGreaterThanOrEqual(m[i][1]))
      for (const x of c) { const s = l.filter(p => p.role === x.role && !/^(Allume|Change) le four$/.test(p.etape.titre)); s.slice(1).forEach((p, i) => expect(p.debut, nom).toBeGreaterThanOrEqual(s[i].fin)); expect(s.map(p => p.etape.titre)).toEqual(x.r.etapes.filter(e => !(e.titre === 'Allume le four' && e.four && !e.minuteur)).map(e => e.titre)) }
      let t: number | undefined; for (const p of l) { if (/^(Allume|Change) le four$/.test(p.etape.titre)) t = p.etape.four; else if (p.etape.geste === 'four' && p.etape.minuteur && x4(c, p.role) !== undefined) expect(t, `${nom} : ${p.etape.titre}`).toBe(x4(c, p.role)) }
      const r = recetteMenu(c, 2, '19:30', '#000'); for (const s of r.etapes) composer(s.texte, s.ings!)
    }
  })
  const x4 = (c: Choix[], role: string) => { const f = c.find(x => x.role === role)!.r.etapes.filter(e => e.four); return f.length === 1 ? f[0].four : undefined }
  it('calcule les heures', () => { expect(heureA('19:30', -95)).toBe('17:55'); expect(heureA('00:10', -20)).toBe('23:50'); const d = new Date(2026, 0, 1, 19, 0); expect(tropTard('19:30', 60, d)).toBe(true); expect(tropTard('20:30', 60, d)).toBe(false); expect(tropTard('12:30', 90, d)).toBe(false) })
})
import { ranger } from '../src/lib/rubriques'
describe('onglets', () => { for (const t of ['entree', 'plat', 'dessert', 'gouter'] as const) it(`${t} : chaque recette dans une seule rubrique, rien d’un autre type`, () => {
  const r = ranger(PLATS, t), l = r.flatMap(x => x[1]); expect(new Set(l.map(p => p.id)).size).toBe(l.length); expect(l.length).toBe(PLATS.filter(p => estType(p, t)).length); expect(l.every(p => estType(p, t))).toBe(true); expect(r.length).toBeGreaterThan(5)
}) })
import { familleDe, parFamille } from '../src/lib/rubriques'
it('les six familles couvrent tous les plats', () => { const f = parFamille(PLATS); expect(f.map(x => x[1].length)).toMatchInlineSnapshot(`
  [
    277,
    175,
    367,
    439,
    541,
    256,
  ]
`); expect(f).toHaveLength(6); expect(f.reduce((s, x) => s + x[1].length, 0)).toBe(PLATS.filter(p => p.type === 'plat').length); expect(familleDe(PLATS.find(p => /^Curry de crevettes/.test(p.nom))!)).toBe('Poissons') })
describe('plats simples', () => {
  const noms = (q: string, n: number) => chercher(PLATS, q).slice(0, n).map(p => p.nom)
  it('« pommes de terre » montre d’abord les cuissons simples', () => {
    const l = noms('pommes de terre', 16); for (const n of ['Pommes de terre au four', 'Pommes de terre à l’eau', 'Pommes de terre vapeur', 'Purée de pommes de terre', 'Pommes de terre sautées à l’ail']) expect(l, l.join(' | ')).toContain(n)
    expect(noms('patates', 16)).toEqual(l); expect(noms('patate douce', 1)[0]).toMatch(/atates? douce/); expect(noms('potatoes', 1)[0]).toMatch(/^Potatoes/)
  })
  it('le sel suit la taille du plat', () => { const s = (id: string) => platParId(id)!.recette!.ingredients.find(i => i.id === 'sel')!; expect(s('roti-pomme-de-terre')).toMatchObject({ q: 1, u: 'cc' }); expect(s('wok-chou-chinois')?.u ?? 'pincee').toBe('pincee') })
  it('pas de miel sur les légumes qui n’en veulent pas', () => { for (const v of ['pomme-de-terre', 'brocoli', 'courgette', 'chou-fleur']) expect(platParId('roti-' + v)!.ingredients.some(i => i.id === 'miel'), v).toBe(false) })
})

import VIRAUX from '../src/data/tiktok.json'
describe('recettes qui tournent sur TikTok', () => {
  const noms = (q: string) => chercher(PLATS, q).map(p => p.nom)
  it('« wrap » montre vite des wraps grillés et des cornets', () => { const l = noms('wrap').slice(0, 6); expect(l.filter(n => /grillé/.test(n)).length).toBeGreaterThan(2); expect(l.some(n => /^Cornets/.test(n))).toBe(true) })
  it('les mots de tous les jours trouvent ces plats', () => {
    expect(noms('wraps grillés').length).toBeGreaterThan(15); expect(noms('wrap grillé')[0]).toMatch(/^Wrap grillé/)
    for (const q of ['wrap en cornet', 'cornet', 'cône']) expect(noms(q).filter(n => /cornet/i.test(n)).length, q).toBeGreaterThan(7)
    for (const q of ['tiktok', 'tik tok']) expect(noms(q).length, q).toBeGreaterThan(100)
    for (const [q, n] of [['poulet crispy', /Poulet croustillant/], ['dubai', /Dubaï/], ['french tacos', /Tacos français/], ['smash potatoes', /écrasées/], ['butter chicken', /beurre à l’indienne/]] as const) expect(noms(q).slice(0, 5).join(), q).toMatch(n)
  })
  it('les plats du monde vus sur TikTok sont là', () => { for (const q of ['nems', 'bao', 'donuts', 'calzone', 'kimbap', 'général tao', 'cheesecake basque', 'msemen', 'cinnamon rolls', 'chicken wings', 'milkshake', 'seafood boil', 'poulet tandoori']) expect(noms(q).length, q).toBeGreaterThan(0) })
  it('chaque autre nom correspond à un plat qui existe', () => { const ids = new Set(PLATS.map(p => p.id)); expect(Object.keys(VIRAUX).filter(i => !ids.has(i))).toEqual([]) })
})

describe('nouvelle version de l’app', () => {
  const m = { visible: true, touchee: false, route: '/recettes', saisie: false, feuille: false, minuteur: false }
  it('s’affiche seule quand personne ne s’en sert', () => { expect(peutAfficher(m)).toBe(true); expect(peutAfficher({ ...m, route: '' })).toBe(true) })
  it('ne coupe rien en cours', () => {
    for (const x of [{ visible: false }, { touchee: true }, { saisie: true }, { feuille: true }, { minuteur: true }, { route: '/cuisiner/x/2' }, { route: '/ajouter' }]) expect(peutAfficher({ ...m, ...x })).toBe(false)
  })
  it('trouve pareil avec l’espace ajoutée par le clavier', () => {
    const n = chercher(PLATS, 'wrap grillé').length
    expect(n).toBeGreaterThan(15)
    for (const t of ['Wrap grillé ', ' Wrap  grillé', 'Wrap grillé\u00a0', 'Wrap grille\u0301 ']) expect(chercher(PLATS, t)).toHaveLength(n)
  })
})
