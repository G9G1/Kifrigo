import { describe, expect, it } from 'vitest'
import { assainir, type Etat } from '../src/lib/etat'
import { appliquer, differences, morceaux, reunir } from '../src/lib/fusion'
import { lireCode, montrerCode, nouveauCode, ouvrirCoffre } from '../src/lib/coffre'

const E = assainir({}), avec = (x: Partial<Etat>): Etat => ({ ...E, ...x })
/** Ce que ferait la base : les changements de a, posés sur b. */
const envoyer = (avant: Etat, apres: Etat, b: Etat) => { const m = morceaux(apres); return appliquer(b, differences(avant, apres).map(k => [k, m.get(k) ?? null])) }

describe('synchronisation', () => {
  it('reporte chaque type de changement, suppressions comprises', () => {
    const a = avec({ stock: { lait: { q: 1, u: 'ml' } }, aimes: ['a', 'b'], courses: [{ id: 'a', personnes: 2 }], ajouts: ['pain/ail', 'sel "fin"'], carnet: { a: { note: 4, texte: 'bon' } }, deja: { lait: false }, personnes: 4 })
    expect(envoyer(E, a, E)).toEqual(a)
    const b = { ...a, stock: {}, aimes: ['b'], courses: [{ id: 'a', personnes: 6 }], ajouts: [], carnet: { a: { note: 5 } }, deja: {} }
    expect(envoyer(a, b, a)).toEqual(b)
    expect(envoyer(b, E, b)).toEqual(E)
    expect(differences(a, { ...a, aimes: [...a.aimes] })).toEqual([])
  })
  it('garde les changements faits en même temps sur deux appareils', () => {
    const depart = avec({ aimes: ['a'], pris: [] }), tel = { ...depart, aimes: ['a', 'b'], pris: ['lait'] }, tab = { ...depart, aimes: [], pris: ['oeuf'] }
    const t1 = envoyer(depart, tab, tel), t2 = envoyer(depart, tel, tab)
    expect(t1.aimes).toEqual(['b']); expect(t2.aimes).toEqual(['b'])
    expect([...t1.pris].sort()).toEqual(['lait', 'oeuf']); expect([...t2.pris].sort()).toEqual(['lait', 'oeuf'])
  })
  it('laisse de côté ce qu’il ne connaît pas', () => {
    expect(appliquer(E, [['["futur","x"]', 1], ['["stock","__proto__"]', {}], ['["theme"]', 'sombre']])).toEqual(E)
  })
  it('réunit deux appareils déjà remplis sans rien perdre', () => {
    const tel = avec({ equipement: ['plaques'], aimes: ['a'], categories: [{ id: '1', nom: 'Desserts' }], rangement: { a: '1' }, allergies: ['lait'], carnet: { a: { texte: 'Top' } } })
    const tab = avec({ aimes: ['b'], categories: [{ id: '2', nom: 'desserts' }], rangement: { b: '2' }, allergies: ['gluten'], carnet: { a: { texte: 'Trop salé' } } })
    const distant = new Map([...new Set([...morceaux(tel).keys(), ...morceaux(E).keys()])].map(k => [k, morceaux(tel).get(k) ?? null]))
    const { etat, aEnvoyer } = reunir(tab, distant, E)
    expect(etat.aimes.sort()).toEqual(['a', 'b']); expect(etat.allergies.sort()).toEqual(['gluten', 'lait'])
    expect(etat.categories).toEqual([{ id: '1', nom: 'Desserts' }]); expect(etat.rangement).toEqual({ a: '1', b: '1' })
    expect(etat.equipement).toEqual(['plaques']); expect(etat.carnet.a.texte).toBe('Top\nTrop salé')
    // Le téléphone, qui reçoit l'envoi, arrive au même résultat.
    const m = morceaux(etat), fin = appliquer(tel, aEnvoyer.map(k => [k, m.get(k) ?? null]))
    expect(new Map([...morceaux(fin)].sort())).toEqual(new Map([...m].sort()))
  })
  it('chiffre avec le code, et seulement lui', async () => {
    const code = nouveauCode(), c = await ouvrirCoffre(code), memes = await ouvrirCoffre(lireCode(` ${montrerCode(code).toLowerCase()} `)!), autre = await ouvrirCoffre(nouveauCode())
    const t = await c.fermer(new TextEncoder().encode('allergie'))
    expect(new TextDecoder().decode(await memes.ouvrir(t))).toBe('allergie')
    await expect(autre.ouvrir(t)).rejects.toThrow()
    expect(c.foyer).toMatch(/^[\w-]{43}$/); expect(await c.nom('x')).toMatch(/^[\w-]{22}$/); expect(autre.foyer).not.toBe(c.foyer)
    expect(lireCode('ABCD')).toBeUndefined(); expect(lireCode('ABCD-EFGH-IJKO')).toBeUndefined()
  })
})
