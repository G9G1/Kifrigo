import { describe, expect, it } from 'vitest'
import ING from '../src/data/ingredients.json'
import PLATS from '../src/data/plats.json'
import { composer } from '../src/lib/quantites'

type I = { rayon: string; vaut?: string }
const ing = ING as unknown as Record<string, I>, plats = PLATS as unknown as { principal: string[]; ingredients: { id: string }[] }[]
const base = (i: string) => ing[i].vaut ?? i
const vedettes = new Set(plats.flatMap(p => p.principal).flatMap(i => [i, base(i)])), dedans = new Set(plats.flatMap(p => p.ingredients.map(i => i.id)).flatMap(i => [i, base(i)]))
describe('Chaque aliment sert à quelque chose', () => {
  it('chaque viande, poisson, légume et fruit a au moins un plat à lui', () => {
    const sans = Object.keys(ing).filter(i => /^(Viandes|Poissons|Légumes|Fruits)$/.test(ing[i].rayon) && !vedettes.has(i) && !vedettes.has(base(i)))
    // Des parfums, qu'on met dans un plat sans en faire le plat.
    expect(sans.filter(i => !['piment-frais', 'gingembre'].includes(i))).toEqual([])
  })
  it('chaque aliment du catalogue apparaît dans au moins une recette', () => {
    expect(Object.keys(ing).filter(i => !dedans.has(i) && !dedans.has(base(i)))).toEqual([])
  })
  it('l’eau de la recette suit le nombre de personnes', () => {
    expect(composer('Verse 500 ml d’eau.', [], 2).map(m => m.texte).join('')).toBe('Verse 1 l d’eau.')
    expect(composer('Verse 250 ml d’eau.', []).map(m => m.texte).join('')).toBe('Verse 25 cl d’eau.')
    expect(composer('Verse 1,2 litre d’eau et 60 g du beurre.', [], 0.5).map(m => m.texte).join('')).toBe('Verse 60 cl d’eau et 30 g du beurre.')
  })
})

// Le sel : jamais une pincée perdue dans un gros plat, jamais un plat immangeable.
describe('Le sel est dosé selon le poids du plat', () => {
  const P = PLATS as unknown as { nom: string; type: string; portions: number; ingredients: { id: string; q: number; u: string }[] }[]
  const sel = (p: (typeof P)[number]) => p.ingredients.filter(i => i.id === 'sel').reduce((s, i) => s + i.q * ({ cc: 5, cs: 14, pincee: .4, g: 1 }[i.u] ?? 0), 0)
  it('au plus 2 g ajoutés par personne dans un plat (hors pains et pâtes)', () => {
    expect(P.filter(p => p.type === 'plat' && !p.ingredients.some(i => i.id.startsWith('farine') || i.id === 'levure-de-boulanger-seche') && !/croûte de sel|crispy pork belly/.test(p.nom) /* sel retiré avant de manger */ && sel(p) / p.portions > 2.01).map(p => p.nom)).toEqual([])
  })
  it('un gros plat de viande sans rien de salé reçoit plus d’une pincée', () => {
    const nom = ['Queue de bœuf mijotée aux carottes', 'Navarin d’agneau']
    for (const p of P.filter(p => nom.includes(p.nom))) expect(sel(p), p.nom).toBeGreaterThan(3)
  })
})
