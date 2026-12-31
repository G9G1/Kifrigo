import { useState, useSyncExternalStore } from 'react'
import { platParId } from '../lib/donnees'
import { lireEtat, modifier, useEtat } from '../lib/etat'
import { creer, ideesPour, ranger, renommer, retirer, supprimer } from '../lib/favoris'
import { Bouton, Feuille, Visuel, useAvis } from './Commun'
import { Icone } from './Icones'
import { demander, ecouter, platDemande } from './demande'

const ligne = 'flex min-h-15 w-full items-center gap-3 rounded-[20px] px-5 text-left text-lg font-semibold transition-transform active:scale-[.98]'
export function NouvelleCategorie({ choisir }: { choisir: (id: string) => void }) {
  const [nom, setNom] = useState('')
  return <form onSubmit={x => { x.preventDefault(); const c = creer(nom); if (c) { setNom(''); choisir(c.id) } }} className="flex gap-2">
    <input value={nom} onChange={x => setNom(x.target.value)} maxLength={40} aria-label="Nom de la nouvelle catégorie" placeholder="Nouvelle : Apéro, Noël…" className="h-14 min-w-0 flex-1 rounded-full bg-surface px-5 text-base outline-none placeholder:text-doux focus-visible:outline-3" />
    <button disabled={!nom.trim()} className="h-14 shrink-0 rounded-full bg-encre px-6 font-bold text-fond disabled:opacity-40">Créer</button></form>
}
/** Le cœur a été touché : dans quelle catégorie ranger ce plat ? Une seule feuille pour toute l'app. */
export function DemandeCategorie() {
  const id = useSyncExternalStore(ecouter, platDemande), e = useEtat(), avis = useAvis(), p = id ? platParId(id) : undefined, ici = id ? e.rangement[id] : undefined
  const fermer = () => demander(undefined)
  const mettre = (c?: string) => { ranger(id!, c); fermer(); avis(c ? `Rangé dans ${lireEtat().categories.find(x => x.id === c)!.nom}` : 'Gardé sans catégorie') }
  const enlever = () => { const avant = { aimes: e.aimes, rangement: e.rangement }; retirer(id!); fermer(); avis('Retiré des favoris', () => modifier(() => avant)) }
  return <Feuille titre="Dans quelle catégorie ?" ouvert={!!p} fermer={fermer}>{p && <>
    <div className="mb-4 flex items-center gap-3"><span className="relative size-14 shrink-0 overflow-hidden rounded-[14px]"><Visuel p={p} className="absolute inset-0 h-full w-full" /></span><p><strong className="block leading-tight">{p.nom}</strong><span className="text-doux">Dans tes favoris</span></p></div>
    <div className="space-y-2">
      {e.categories.map(c => <button key={c.id} aria-pressed={ici === c.id} onClick={() => mettre(c.id)} className={`${ligne} ${ici === c.id ? 'bg-menthe text-[#12211b]' : 'bg-surface'}`}><span className="min-w-0 flex-1 truncate">{c.nom}</span>{ici === c.id && <Icone nom="coche" />}</button>)}
      {ideesPour(e).map(n => <button key={n} onClick={() => mettre(creer(n)!.id)} className={`${ligne} bg-surface`}><span className="flex-1">{n}</span><Icone nom="plus" t={20} /></button>)}
      <NouvelleCategorie choisir={mettre} />
    </div>
    <div className="mt-5 grid grid-cols-2 gap-2"><Bouton genre="contour" className="!px-3" onClick={() => mettre()}>Sans catégorie</Bouton><Bouton genre="contour" className="!px-3 text-alerte" onClick={enlever}>Retirer le cœur</Bouton></div></>}
  </Feuille>
}
/** Renommer ou supprimer une catégorie. */
export function ReglerCategorie({ id, fermer, supprimee }: { id?: string; fermer: () => void; supprimee: () => void }) {
  const c = useEtat().categories.find(x => x.id === id)
  return <Feuille titre="Modifier la catégorie" ouvert={!!c} fermer={fermer}>{c && <Reglage key={c.id} id={c.id} nom={c.nom} fermer={fermer} supprimee={supprimee} />}</Feuille>
}
function Reglage({ id, nom, fermer, supprimee }: { id: string; nom: string; fermer: () => void; supprimee: () => void }) {
  const [t, setT] = useState(nom), [ko, setKo] = useState(false), avis = useAvis()
  return <form onSubmit={x => { x.preventDefault(); if (renommer(id, t)) fermer(); else setKo(true) }}>
    <input value={t} onChange={x => { setT(x.target.value); setKo(false) }} maxLength={40} aria-label="Nom de la catégorie" className="h-14 w-full rounded-full bg-surface px-5 text-lg outline-none focus-visible:outline-3" />
    {ko && <p role="alert" className="mt-2 text-alerte">Ce nom est vide ou déjà pris.</p>}
    <div className="mt-4 grid grid-cols-2 gap-2"><button type="button" onClick={() => { const e = lireEtat(), avant = { categories: e.categories, rangement: e.rangement }; supprimer(id); supprimee(); avis('Catégorie supprimée', () => modifier(() => avant)) }} className="min-h-13 rounded-full bg-surface px-4 font-semibold text-alerte">Supprimer</button><button className="min-h-13 rounded-full bg-tomate px-4 font-bold text-sur">Enregistrer</button></div>
    <p className="mt-3 text-sm text-doux">Supprimer une catégorie ne retire pas ses plats des favoris.</p></form>
}
