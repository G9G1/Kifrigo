import { expect, it } from 'vitest'
import { lireEtat, modifier } from '../src/lib/etat'
import { creer, ranger, retirerAnnulable } from '../src/lib/favoris'
it('retire un favori, et « Annuler » le remet à sa place dans sa catégorie', () => {
  const c = creer('Fêtes')!
  modifier(() => ({ aimes: ['a', 'b', 'd'], rangement: { b: c.id } }))
  const annuler = retirerAnnulable('b')
  expect(lireEtat()).toMatchObject({ aimes: ['a', 'd'], rangement: {} })
  ranger('e'); annuler(); annuler()
  expect(lireEtat()).toMatchObject({ aimes: ['a', 'b', 'd', 'e'], rangement: { b: c.id } })
})
