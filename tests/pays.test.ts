import { describe, expect, it } from 'vitest'
import { PLATS, platParId } from '../src/lib/donnees'
import { PAYS, chercherPays, compterPays, drapeau, memeEsprit, paysDe, typiques, voisins } from '../src/lib/pays'
import origines from '../src/data/origines.json'

const noms = (c: string) => typiques(c).map(p => p.nom)
describe('pays', () => {
  it('tous les pays du monde, une seule fois, avec leur drapeau', () => {
    expect(PAYS.length).toBe(205); expect(new Set(PAYS.map(p => p.code)).size).toBe(205); expect(new Set(PAYS.map(p => p.nom)).size).toBe(205)
    expect(drapeau('fr')).toBe('🇫🇷'); expect(drapeau('jp')).toBe('🇯🇵')
  })
  it('chaque plat classé existe, dans un pays qui existe', () => { for (const [c, l] of Object.entries(origines.plats)) { expect(paysDe(c), c).toBeDefined(); expect(new Set(l).size, c).toBe(l.length); for (const i of l) expect(platParId(i), i).toBeDefined() } })
  it('de quoi faire une soirée : un plat et un dessert ou un goûter', () => { for (const c of ['fr', 'it', 'es', 'gr', 'tr', 'lb', 'ma', 'in', 'cn', 'jp', 'kr', 'th', 'vn', 'us', 'mx', 'br', 'gp', 'gb', 'de', 'pt']) { const t = new Set(typiques(c).map(p => p.type)); expect(t.has('plat'), c).toBe(true); expect(t.has('dessert') || t.has('gouter'), c).toBe(true) } })
  it('range les plats au bon endroit', () => {
    expect(noms('it')).toContain('Tiramisu'); expect(noms('jp')).toContain('Okonomiyaki'); expect(noms('it')).not.toContain('Pizza au brocoli')
    expect(memeEsprit('it').map(p => p.nom)).toContain('Pizza au brocoli'); for (const p of memeEsprit('it')) expect(noms('it')).not.toContain(p.nom)
  })
  it('un pays sans recette propose ses voisins', () => { const nb = compterPays(PLATS); for (const p of PAYS.filter(p => nb.get(p.code)! < 6)) expect(voisins(p, nb).length, p.nom).toBeGreaterThan(0) })
  it('se cherche sans accents et sous un autre nom', () => { expect(chercherPays('egyp')[0].code).toBe('eg'); expect(chercherPays('Angleterre')[0].code).toBe('gb'); expect(chercherPays('tahiti')[0].code).toBe('pf'); expect(chercherPays("cote d'iv")[0].code).toBe('ci'); expect(chercherPays('niger')[0].code).toBe('ne') })
})
