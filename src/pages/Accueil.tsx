import { useMemo, useState, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { court, tempsTotal } from '../lib/donnees'
import { disponibles, useEtat } from '../lib/etat'
import { manquants, perime, recettesPour } from '../lib/filtres'
import { duree } from '../lib/quantites'
import type { Recette } from '../lib/types'
import { Bouton, Carte, Feuille, Photo } from '../ui/Commun'
import { Icone } from '../ui/Icones'
import { aller } from '../ui/route'

const nomsManquants = (ids: string[]) => ids.map(court).join(', ')
export function Accueil() {
  const e = useEtat()
  const [surprise, setSurprise] = useState<Recette | null | undefined>()
  const vue = useMemo(() => {
    const dispo = disponibles(e), dates = Object.fromEntries(Object.entries(e.stock).map(([k, v]) => [k, v.date]))
    const l = recettesPour(e).map(r => ({ r, m: manquants(r, dispo), p: perime(r, dates) }))
    const faisables = l.filter(x => !x.m.length).sort((a, b) => b.p.length - a.p.length)
    const presque = l.filter(x => x.m.length > 0 && x.m.length <= 2).sort((a, b) => a.m.length - b.m.length || b.p.length - a.p.length)
    const urgent = l.filter(x => x.p.length).sort((a, b) => a.m.length - b.m.length)
    const jour = Math.floor(Date.now() / 864e5)
    const plats = l.filter(x => x.r.type === 'plat')
    const une = faisables.find(x => x.r.type === 'plat') ?? faisables[0] ?? presque.find(x => x.r.type === 'plat') ?? plats[jour % Math.max(1, plats.length)] ?? l[0]
    return { l, faisables, presque, urgent, une }
  }, [e])
  const vide = Object.keys(e.stock).length === 0
  const tirer = () => { const c = vue.faisables.filter(x => x.r.id !== surprise?.id); const p = c.length ? c : vue.faisables; setSurprise(p.length ? p[Math.floor(Math.random() * p.length)].r : null) }
  const { une } = vue
  return (
    <>
      <header className="relative bg-email px-[var(--marge)] pb-9 pt-[calc(18px+env(safe-area-inset-top))]">
        <div className="mx-auto max-w-5xl">
          <div className="flex items-center justify-between">
            <h1 className="text-[30px] font-extrabold tracking-tight">Kifrigo</h1>
            <Bouton onClick={tirer} className="!min-h-11 !px-4"><Icone nom="de" t={20} />Surprends-nous</Bouton>
          </div>
          {une ? (
            <button onClick={() => aller(`/recette/${une.r.id}`)} className="relative mt-7 block w-full -rotate-1 bg-white p-2.5 pb-4 text-left text-[#23213a] shadow-[0_14px_26px_-14px_rgb(20_30_60/.55)] min-[700px]:flex min-[700px]:items-end min-[700px]:gap-6 min-[700px]:p-4">
              <span aria-hidden="true" className="absolute -top-4 left-1/2 z-10 size-8 -translate-x-1/2 rounded-full bg-[#c32449] shadow-[inset_-3px_-3px_0_rgb(0_0_0/.18),0_3px_5px_rgb(20_30_60/.35)]" />
              <Photo r={une.r} grande charge="eager" className="aspect-[5/4] w-full min-[700px]:aspect-[16/10] min-[700px]:w-[62%]" />
              <span className="block px-1.5 pt-3">
                <span className="block font-titre text-[27px] font-bold leading-[1.05] min-[700px]:text-4xl">{une.r.nom}</span>
                <span className="mt-1.5 block text-[15px]">{!une.m.length ? `Tu as tout pour le faire. Prêt en ${duree(tempsTotal(une.r))}.` : une.m.length <= 2 ? `Il manque juste : ${nomsManquants(une.m)}.` : `Prêt en ${duree(tempsTotal(une.r))}.`}</span>
              </span>
            </button>
          ) : <p className="mt-6 text-lg">Aucune recette ne passe avec tes allergies, tes « jamais » et ton équipement. <a href="#/reglages" className="font-bold underline">Revoir les réglages</a></p>}
        </div>
      </header>
      <div className="mx-auto mt-8 max-w-[1100px] space-y-9">
        {vide && <section className="mx-[var(--marge)] rounded-2xl bg-carte p-5"><h2 className="text-xl font-bold">Qu’est-ce que vous avez à la maison ?</h2><p className="mb-4 mt-1.5 text-doux">Coche tes ingrédients : l’accueil affichera ce que vous pouvez cuisiner tout de suite.</p><Bouton onClick={() => aller('/cuisine')}>Remplir ma cuisine</Bouton></section>}
        <Rangee titre="À utiliser vite" l={vue.urgent} detail={x => `Finit : ${nomsManquants(x.p)}`} alerte />
        <Rangee titre="Faisable maintenant" l={vue.faisables} vide={vide ? undefined : 'Rien de complet pour l’instant. Regarde juste en dessous : il manque peu de choses.'} />
        <Rangee titre="Il manque 1 ou 2 ingrédients" l={vue.presque} detail={x => `Il manque : ${nomsManquants(x.m)}`} />
        <Rangee titre="Prêt en 30 min" l={vue.l.filter(x => tempsTotal(x.r) <= 30)} />
        <Rangee titre="Desserts" l={vue.l.filter(x => x.r.type === 'dessert')} />
        <Rangee titre="Goûters" l={vue.l.filter(x => x.r.type === 'gouter')} />
      </div>
      <Feuille titre={surprise ? 'Ce soir, c’est…' : 'Rien de faisable'} ouvert={surprise !== undefined} fermer={() => setSurprise(undefined)}>
        {surprise ? <motion.div key={surprise.id} initial={{ rotate: -5, scale: .92 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 16 }}>
          <Photo r={surprise} grande charge="eager" className="aspect-[4/3] w-full rounded-2xl" /><h3 className="my-4 text-2xl font-bold">{surprise.nom}</h3>
          <div className="flex gap-3"><Bouton className="flex-1" onClick={() => aller(`/recette/${surprise.id}`)}>Voir la recette</Bouton>{vue.faisables.length > 1 && <Bouton genre="contour" onClick={tirer}>Un autre</Bouton>}</div>
        </motion.div> : <><p className="mb-4 text-doux">Le tirage se fait parmi les recettes dont tu as tous les ingrédients. Ajoutes-en dans Ma cuisine.</p><Bouton onClick={() => aller('/cuisine')}>Remplir ma cuisine</Bouton></>}
      </Feuille>
    </>
  )
}
type X = { r: Recette; m: string[]; p: string[] }
function Rangee({ titre, l, detail, vide, alerte }: { titre: string; l: X[]; detail?: (x: X) => string; vide?: ReactNode; alerte?: boolean }) {
  if (!l.length && !vide) return null
  return <section><h2 className="mb-3 px-[var(--marge)] text-[22px] font-bold">{titre}</h2>{l.length ? <div className="defile">{l.map(x => <div key={x.r.id} className="w-[212px] min-[900px]:w-[250px]"><Carte r={x.r} detail={detail?.(x)} alerte={alerte} /></div>)}</div> : <p className="px-[var(--marge)] text-doux">{vide}</p>}</section>
}
