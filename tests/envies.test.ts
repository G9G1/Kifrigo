import { expect, it } from 'vitest'
import { airfryer, conseilAirfryer } from '../src/lib/airfryer'
import { PLATS, RECETTES, accompagnement, lesPlusBelles, nouveau, platParId, varier } from '../src/lib/donnees'
import { PAYS, menuDuPays, typiques } from '../src/lib/pays'
import { calculer } from '../src/lib/quantites'
import { rubriqueDe } from '../src/lib/rubriques'
import { assainir } from '../src/lib/etat'
import plats from '../src/data/plats.json'

it('varier garde tous les plats et casse les suites de plats jumeaux', () => {
  const g = (p: (typeof PLATS)[number]) => rubriqueDe(p, p.type), l = lesPlusBelles(PLATS), v = varier(l, g)
  expect(new Set(v.map(p => p.id)).size).toBe(l.length); expect(v.length).toBe(l.length)
  for (let i = 3; i < 48; i++) expect(g(v[i - 1]) === g(v[i]) || v[i - 1].principal[0] === v[i].principal[0], v[i].nom).toBe(false)
})
it('un plat en pâte feuilletée qui n’est pas une tarte n’en parle pas', () => {
  const w = RECETTES.concat(PLATS.flatMap(p => p.recette ?? [])).find(r => r.nom === 'Filet de bœuf Wellington')!
  const n = calculer(w, 2).notes.join(' '); expect(n).not.toMatch(/tarte/); expect(n).toMatch(/en entier/)
})
it('airfryer : des conseils plausibles, jamais pour un gratin ou un gâteau', () => {
  const l = PLATS.filter(airfryer); expect(l.length).toBeGreaterThan(40)
  for (const p of l) expect(p.nom).not.toMatch(/^(gratin|gâteau|lasagnes|quiche|cake|soufflé)/i)
  let n = 0
  for (const r of plats as never as Parameters<typeof conseilAirfryer>[0][]) { const p = PLATS.find(x => x.nom === r.nom); if (!p || !airfryer(p)) continue; const c = conseilAirfryer(r); if (c) { n++; const [, d, m] = c.match(/sur (\d+) °C et compte environ (\d+) min/)!; expect(+d, r.nom).toBeGreaterThanOrEqual(140); expect(+m, r.nom).toBeGreaterThanOrEqual(4); expect(+m, r.nom).toBeLessThan(75) } }
  expect(n).toBeGreaterThan(30)
})
it('le menu d’un pays ne prend que ses plats, chacun à sa place', () => {
  let complets = 0
  for (const c of PAYS) { const l = typiques(c.code), m = menuDuPays(l, () => .5), ids = Object.values(m).filter(x => !!x); for (const id of ids) expect(l.some(p => p.id === id)).toBe(true)
    expect(new Set(ids).size).toBe(ids.length); if (m.plat) expect(platParId(m.plat)!.type).toBe('plat'); if (m.dessert) expect(rubriqueDe(platParId(m.dessert)!, 'gouter')).not.toBe('Smoothies et boissons'); if (ids.length === 3) complets++ }
  console.log('menus complets', complets); expect(complets).toBeGreaterThan(60)
})
it('les nouveautés existent toutes, et une vieille sauvegarde reste lisible', () => {
  expect(PLATS.filter(p => nouveau(p) && !accompagnement(p)).length).toBeGreaterThan(10)
  expect(assainir({ vus: undefined } as never).vus).toEqual([]); expect(assainir({ vus: ['a', 3] } as never).vus).toEqual(['a'])
})
