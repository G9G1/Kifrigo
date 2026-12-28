import { useMemo, useState } from 'react'
import { CUISSONS, FAMILLES, INGREDIENTS, RAYONS, TYPES, court } from '../lib/donnees'
import { bascule, disponibles, useEtat } from '../lib/etat'
import { correspond, manquants, nomIngredient, parIngredients, plusProches, recettesPour, type Filtres } from '../lib/filtres'
import { normaliser } from '../lib/liste-libre'
import type { TypeRecette } from '../lib/types'
import { Aimant, Bouton, Carte, Feuille, Puce } from '../ui/Commun'
import { Icone } from '../ui/Icones'
import { remplacer, useRoute } from '../ui/route'

// Gardés en mémoire pour retrouver sa recherche en revenant d'une fiche.
let memoire: { choix: string[]; f: Filtres } = { choix: [], f: {} }
const CHOIX = [...Object.entries(FAMILLES).map(([id, f]) => ({ id, nom: f.nom, emoji: f.emoji, rayon: f.rayon, mots: [f.nom] })), ...Object.entries(INGREDIENTS).filter(([, i]) => i.rayon !== 'Condiments').map(([id, i]) => ({ id, nom: court(id), emoji: i.emoji, rayon: i.rayon, mots: [i.nom, i.pluriel, ...i.synonymes] }))]
const RAPIDES = ['pates', 'haricots', 'oeuf', 'pomme-de-terre', 'riz', 'boeuf-hache', 'poulet', 'poivron', 'chocolat-noir']
const grille = 'grid grid-cols-2 gap-x-3.5 gap-y-6 min-[640px]:grid-cols-3 min-[1100px]:grid-cols-4'

export function Recettes() {
  const e = useEtat(), stock = useRoute() === '/recettes/stock'
  const [choix, setC] = useState(memoire.choix), [f, setF] = useState(memoire.f), [ing, setIng] = useState(false), [fil, setFil] = useState(false), [q, setQ] = useState('')
  const setChoix = (c: string[]) => { memoire = { ...memoire, choix: c }; setC(c) }
  const setFiltres = (x: Filtres) => { memoire = { ...memoire, f: x }; setF(x) }
  const base = useMemo(() => recettesPour(e).filter(r => correspond(r, f)), [e, f])
  const resultats = parIngredients(base, choix), proches = !resultats.length && choix.length > 1 ? plusProches(base, choix) : []
  const dispo = disponibles(e)
  const avec = base.map(r => ({ r, m: manquants(r, dispo) })).sort((a, b) => a.m.length - b.m.length)
  const nbF = Object.values(f).filter(Boolean).length
  const nq = normaliser(q)
  const n = stock ? avec.length : resultats.length
  return (
    <>
      <header className="sticky top-0 z-20 border-b border-trait bg-porcelaine pb-3 pt-[calc(18px+env(safe-area-inset-top))]"><div className="mx-auto max-w-5xl">
        <div className="flex items-center justify-between px-[var(--marge)]"><h1 className="text-[28px] font-extrabold">Recettes</h1><button onClick={() => setFil(true)} className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-4 font-semibold ${nbF ? 'bg-beurre text-[#23213a]' : 'bg-carte'}`}><Icone nom="filtre" t={20} />Filtres{nbF ? ` (${nbF})` : ''}</button></div>
        <div className="mx-[var(--marge)] mt-3 grid grid-cols-2 rounded-xl bg-email p-1" role="group" aria-label="Mode de recherche">{[['Par ingrédients', false], ['Avec ce que j’ai', true]].map(([t, v]) => <button key={String(t)} aria-pressed={stock === v} onClick={() => remplacer(v ? '/recettes/stock' : '/recettes')} className={`min-h-11 rounded-lg font-semibold ${stock === v ? 'bg-carte' : ''}`}>{t}</button>)}</div>
        {!stock && <div className="defile mt-3"><button onClick={() => setIng(true)} className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-encre px-4 font-semibold text-porcelaine"><Icone nom="plus" t={18} />Ingrédient</button>{[...choix, ...RAPIDES.filter(x => !choix.includes(x))].map(id => <Puce key={id} actif={choix.includes(id)} onClick={() => setChoix(bascule(choix, id))}><span aria-hidden="true">{FAMILLES[id]?.emoji ?? INGREDIENTS[id].emoji}</span>{FAMILLES[id] ? id : court(id)}{choix.includes(id) && <Icone nom="croix" t={15} />}</Puce>)}</div>}
      </div></header>
      <div className="mx-auto max-w-5xl px-[var(--marge)] pt-4">
        <p className="mb-4 font-semibold" aria-live="polite" data-compteur={n}>{n} recette{n > 1 ? 's' : ''}{!stock && choix.length > 0 && <> avec {choix.map(nomIngredient).join(' + ')}</>}</p>
        {stock ? <div className={grille}>{avec.map(({ r, m }) => <Carte key={r.id} r={r} detail={!m.length ? 'Tu as tout' : m.length <= 3 ? `Il manque : ${m.map(nomIngredient).join(', ')}` : `Il manque ${m.length} ingrédients`} />)}</div>
          : resultats.length ? <div className={grille}>{resultats.map(r => <Carte key={r.id} r={r} />)}</div>
          : <><p className="mb-6 text-doux">Aucune recette ne contient tous ces ingrédients{nbF ? ' avec ces filtres' : ''}.</p>{proches.length > 0 && <><h2 className="mb-3 text-xl font-bold">Les plus proches</h2><div className={grille}>{proches.map(x => <Carte key={x.recette.id} r={x.recette} detail={`Sans : ${x.absents.map(nomIngredient).join(', ')}`} />)}</div></>}<Bouton genre="contour" className="mt-6" onClick={() => { setChoix([]); setFiltres({}) }}>Tout effacer</Bouton></>}
      </div>
      <Feuille titre="Recettes contenant…" ouvert={ing} fermer={() => setIng(false)}>
        <input type="search" value={q} onChange={x => setQ(x.target.value)} placeholder="Chercher" aria-label="Chercher un ingrédient" className="mb-4 h-12 w-full rounded-xl border-2 border-trait bg-carte px-3 text-base" />
        {RAYONS.map(ray => { const l = CHOIX.filter(c => c.rayon === ray && (!nq || c.mots.some(m => normaliser(m).includes(nq)))); return l.length > 0 && <section key={ray} className="mb-5"><h3 className="mb-2 text-lg font-bold">{ray}</h3><div className="grid grid-cols-[repeat(auto-fill,minmax(94px,1fr))] gap-2">{l.map(c => { const actif = choix.includes(c.id), nb = parIngredients(base, actif ? choix : [...choix, c.id]).length; return <Aimant key={c.id} emoji={c.emoji} nom={c.nom} actif={actif} detail={`${nb} recette${nb > 1 ? 's' : ''}`} onClick={() => setChoix(bascule(choix, c.id))} /> })}</div></section> })}
        <div className="sticky bottom-0 -mx-5 bg-porcelaine px-5 pt-3"><Bouton className="w-full" onClick={() => setIng(false)}>Voir {resultats.length} recette{resultats.length > 1 ? 's' : ''}</Bouton></div>
      </Feuille>
      <Feuille titre="Filtres" ouvert={fil} fermer={() => setFil(false)}><div className="space-y-5">
        <Groupe nom="Type">{Object.entries(TYPES).map(([k, t]) => <Puce key={k} actif={f.type === k} onClick={() => setFiltres({ ...f, type: f.type === k ? undefined : k as TypeRecette })}>{t}</Puce>)}</Groupe>
        <Groupe nom="Temps total">{[30, 60, 90].map(t => <Puce key={t} actif={f.tempsMax === t} onClick={() => setFiltres({ ...f, tempsMax: f.tempsMax === t ? undefined : t })}>{t} min max</Puce>)}</Groupe>
        <Groupe nom="Difficulté">{[[1, 'Facile'], [2, 'Facile ou moyen']].map(([k, t]) => <Puce key={k} actif={f.difficulteMax === k} onClick={() => setFiltres({ ...f, difficulteMax: f.difficulteMax === k ? undefined : k as number })}>{t}</Puce>)}</Groupe>
        <Groupe nom="Cuisson">{Object.entries(CUISSONS).map(([k, t]) => <Puce key={k} actif={f.cuisson === k} onClick={() => setFiltres({ ...f, cuisson: f.cuisson === k ? undefined : k })}>{t}</Puce>)}</Groupe>
        <Groupe nom="Régime"><Puce actif={!!f.vegetarien} onClick={() => setFiltres({ ...f, vegetarien: !f.vegetarien })}>Sans viande</Puce><Puce actif={!!f.sansPorc} onClick={() => setFiltres({ ...f, sansPorc: !f.sansPorc })}>Sans porc</Puce></Groupe>
        <p className="text-sm text-doux">Tes allergies, tes « jamais » et ton équipement s’appliquent déjà partout. <a href="#/reglages" className="font-semibold text-encre underline">Les modifier</a></p>
        <div className="flex gap-3"><Bouton genre="contour" onClick={() => setFiltres({})}>Effacer</Bouton><Bouton className="flex-1" onClick={() => setFil(false)}>Voir {n} recette{n > 1 ? 's' : ''}</Bouton></div>
      </div></Feuille>
    </>
  )
}
const Groupe = ({ nom, children }: { nom: string; children: React.ReactNode }) => <fieldset><legend className="mb-2 font-titre text-lg font-bold">{nom}</legend><div className="flex flex-wrap gap-2">{children}</div></fieldset>
