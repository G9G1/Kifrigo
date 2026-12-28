import { describe, expect, it } from 'vitest'
import { RECETTES, recetteParId } from '../src/lib/donnees'
import { calculer, composer, phrase } from '../src/lib/quantites'
import { autorisee, contient, parIngredients, plusProches, recettesPour } from '../src/lib/filtres'
import { lireListe } from '../src/lib/liste-libre'
import { cleStock, deduire, disponibles, lireEtat } from '../src/lib/etat'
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
import { PLATS, VIDEOS } from '../src/lib/donnees'
import { autourDe, proposables } from '../src/lib/filtres'
import { TECHNIQUES, annoter } from '../src/lib/techniques'
describe('plats, vidéos et techniques', () => {
  const p = { ...lireEtat(), equipement: ['plaques', 'four'] as never[], allergies: [] as string[], jamais: [] as string[], refus: [] as string[] }
  it('réunit recettes écrites et vidéos sans doublon', () => { expect(PLATS.length).toBe(RECETTES.length + VIDEOS.length); expect(new Set(PLATS.map(x => x.id)).size).toBe(PLATS.length) })
  it('construit autour de l’aliment principal', () => { const l = PLATS.filter(x => autourDe(x, 'poulet')); expect(l.length).toBeGreaterThan(8); expect(l.every(x => contient(x, 'poulet'))).toBe(true) })
  it('écarte refus, allergies et « jamais », vidéos comprises', () => {
    expect(proposables(PLATS, { ...p, refus: ['crepes'] }).some(x => x.id === 'crepes')).toBe(false)
    expect(proposables(PLATS, { ...p, allergies: ['crustaces'] }).some(x => contient(x, 'crevettes') || contient(x, 'gambas'))).toBe(false)
    expect(proposables(PLATS, { ...p, jamais: ['porc'] }).some(x => contient(x, 'filet-mignon-de-porc'))).toBe(false)
  })
  it('garde le texte intact en rendant les mots touchables, et chaque technique sert', () => {
    const textes = RECETTES.flatMap(r => r.etapes.flatMap(s => [s.texte, s.autrement?.texte ?? ''])).map(t => t.replace(/\{[^}]+\}/g, 'X'))
    for (const t of textes) expect(annoter(t).map(b => b.texte).join('')).toBe(t)
    expect(TECHNIQUES.filter(t => !textes.some(x => t.motif.test(x))).map(t => t.id)).toEqual([])
  })
})
import { lignes, terminer, texteListe } from '../src/lib/courses'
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
  it('range les achats dans la cuisine à la fin', () => { const f = terminer({ ...e, pris: ['farine', '+Lessive'] }); expect(Object.keys(f.stock!)).toEqual(['lait', 'farine']); expect(f.courses).toEqual([]) })
  it('écrit une liste lisible', () => { expect(texteListe(lignes(e))).toContain('- Farine : ') })
})
