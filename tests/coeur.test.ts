import { describe, expect, it } from 'vitest'
import { RECETTES, recetteParId } from '../src/lib/donnees'
import { calculer, composer, phrase } from '../src/lib/quantites'
import { autorisee, contient, parIngredients, plusProches, recettesPour } from '../src/lib/filtres'
import { lireListe } from '../src/lib/liste-libre'
import { deduire } from '../src/lib/etat'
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
