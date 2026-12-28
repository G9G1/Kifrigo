import { describe, expect, it } from 'vitest'
import { RECETTES, recetteParId } from '../src/lib/donnees'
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

import { chercher, chercherDedans, compter } from '../src/lib/chercher'
import { PROCHES } from '../src/lib/videos'
import { ecartes } from '../src/lib/etat'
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
  it('la pâte à tarte n’est pas un plat de pâtes', () => { expect(noms('pates').join()).not.toMatch(/quiche|tarte|fruits|tartiner/i) })
  it('un aliment tapé seul montre aussi les plats qui en contiennent', () => { const l = chercher(PLATS, 'mascarpone'); expect(chercherDedans(PLATS, 'mascarpone', l).some(p => /tiramisu/i.test(p.nom))).toBe(true) })
  it('chaque vidéo proche existe', () => { for (const [r, n] of PROCHES) { expect(PLATS.some(p => p.nom === n && p.tiktok), n).toBe(true); expect(PLATS.some(p => !p.tiktok && r.test(p.nom)), String(r)).toBe(true) } })
})
describe('semaine et sauvegarde', () => {
  const e = { ...lireEtat(), allergies: ['lait'], equipement: ['plaques', 'four'] as never[] }
  it('remplit sept soirs variés, sans allergène, courts en semaine', () => {
    for (let k = 0; k < 5; k++) { const s = remplir(e), l = sept().map(j => [j, platParId(s[j.cle])!] as const); expect(new Set(Object.values(s)).size).toBe(7)
      for (const [j, p] of l) { expect(allergenesPlat(p)).not.toContain('lait'); expect(p.type).toBe('plat'); if (!j.repos) expect(dureePlat(p.recette!)).toBeLessThanOrEqual(60) } } })
  it('garde ce qui est déjà choisi et oublie le passé', () => { const j = sept()[2].cle, s = remplir({ ...e, semaine: { [j]: 'pates-carbonara', '2020-01-01': 'crepes' } }); expect(s[j]).toBe('pates-carbonara'); expect(s['2020-01-01']).toBeUndefined() })
  it('refuse un fichier étranger', () => { expect(restaurer('{}')).toBe(false); expect(restaurer('bla')).toBe(false); expect(restaurer(sauvegarde())).toBe(true) })
})
