import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { PLATS, lienPlat, platParId, tempsTotal } from '../lib/donnees'
import { changerCourses } from '../lib/courses'
import { ecartes, modifier, useEtat } from '../lib/etat'
import { chercher } from '../lib/chercher'
import { proposables } from '../lib/filtres'
import { environ } from '../lib/quantites'
import { conservation, pourCombien } from '../lib/restes'
import { choisirPour, mettreDouble, nettoyer, prevoir, remplir, sept } from '../lib/semaine'
import { Bouton, Chercher, Compteur, Feuille, Rond, Visuel, useAvis } from '../ui/Commun'
import { Astuce } from '../ui/Aide'
import { Icone } from '../ui/Icones'
import { aller } from '../ui/route'

/** Un dîner par soir, choisi par vous ou par Kifrigo, puis une seule liste de courses. */
export function Semaine() {
  const e = useEtat(), avis = useAvis(), jours = sept(), s = nettoyer(e.semaine, jours), [pour, setPour] = useState<string>(), [q, setQ] = useState('')
  const poses = jours.filter(j => s[j.cle] && platParId(s[j.cle])), n = poses.length
  const mettre = (cle: string, id?: string) => modifier(x => prevoir(x, cle, id))
  const autre = (j: typeof jours[number]) => { const p = choisirPour(e, j, s, Math.random, s[j.cle] ? [s[j.cle]] : []); if (p) mettre(j.cle, p.id); else avis('Aucun autre plat ne passe vos réglages') }
  const courses = () => { const avant = e.courses, nv = [...new Set(poses.map(j => s[j.cle]))].filter(id => !avant.some(c => c.id === id)); modifier(x => changerCourses(x, [...x.courses, ...nv.map(id => ({ id, personnes: pourCombien(x, id) }))])); avis(nv.length ? `${nv.length} plat${nv.length > 1 ? 's' : ''} dans les courses` : 'Tout y est déjà', nv.length ? () => modifier(() => ({ courses: avant })) : undefined); aller('/courses') }
  const choix = pour ? chercher(proposables(PLATS, e, ecartes(e)).filter(p => p.type === 'plat'), q) : [], liste = (q ? choix : [...choix].sort((a, b) => Number(e.aimes.includes(b.id)) - Number(e.aimes.includes(a.id)))).slice(0, 40)
  return <div className="mx-auto max-w-[1100px] px-[var(--marge)] pt-[calc(26px+env(safe-area-inset-top))] min-[900px]:pt-14">
    <h1 className="text-[clamp(44px,12vw,96px)]">La semaine</h1>
    <p className="mt-3 max-w-prose text-lg text-doux">Un dîner par soir. Kifrigo varie les plats, respecte vos allergies et utilise d’abord ce que vous avez.</p>
    <div className="mt-6 flex flex-wrap items-center gap-3">
      {n < 7 && <Bouton onClick={() => modifier(x => ({ semaine: remplir(x) }))}><Icone nom="de" t={22} />{n ? 'Compléter la semaine' : 'Remplir la semaine'}</Bouton>}
      {n > 0 && <Bouton genre={n < 7 ? 'contour' : 'plein'} onClick={courses}><Icone nom="panier" t={22} />Tout mettre dans les courses</Bouton>}
      <Compteur n={e.personnes} changer={p => modifier(() => ({ personnes: p }))} unite="personne" />
    </div>
    {n > 0 && <Astuce id="semaine" className="mt-6">« Aussi pour le midi » double les quantités : les restes font le repas du lendemain.</Astuce>}
    <ol className="mt-8 grid gap-3 min-[900px]:grid-cols-2">{jours.map(j => { const p = s[j.cle] ? platParId(s[j.cle]) : undefined; return <li key={j.cle} className="flex min-h-[116px] items-stretch gap-3 rounded-[26px] bg-surface p-2.5">
      <button onClick={() => p ? aller(lienPlat(p)) : autre(j)} aria-label={p ? `Ouvrir ${p.nom}` : `Proposer un plat pour ${j.nom}`} className="relative w-[104px] shrink-0 overflow-hidden rounded-[18px] bg-fond">
        <AnimatePresence initial={false} mode="popLayout">{p ? <motion.span key={p.id} initial={{ opacity: 0, scale: 1.2 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: .35 }} className="absolute inset-0"><Visuel p={p} className="h-full w-full" /></motion.span> : <span className="absolute inset-0 grid place-items-center text-doux"><Icone nom="plus" t={30} /></span>}</AnimatePresence></button>
      <div className="flex min-w-0 flex-1 flex-col py-1"><p className="text-sm text-doux"><strong className="text-encre">{j.nom}</strong>, {j.date}</p>
        <p className="mt-1 flex-1 font-titre text-[19px] font-bold leading-[1.1] [font-stretch:84%]">{p ? p.nom : <span className="text-doux">Rien de prévu</span>}{p?.recette && <span className="mt-1 block font-sans text-sm font-normal text-doux">{tempsTotal(p.recette) > 0 && environ(tempsTotal(p.recette))}</span>}</p>
        <div className="-ml-2 flex items-center"><Rond nom="de" label={`Un autre plat pour ${j.nom}`} onClick={() => autre(j)} className="!size-11" /><button onClick={() => { setQ(''); setPour(j.cle) }} className="min-h-11 px-2 font-semibold underline underline-offset-4">Choisir</button>{p && <Rond nom="croix" label={`Enlever ${p.nom}`} onClick={() => mettre(j.cle)} className="!size-11 ml-auto" />}</div>
        {p && conservation(p).ok && <button aria-pressed={e.doubles[j.cle] === p.id} onClick={() => modifier(x => mettreDouble(x, p.id, j.cle))} className={`mt-1 inline-flex min-h-11 items-center gap-2 self-start rounded-full px-4 text-[15px] font-semibold ${e.doubles[j.cle] === p.id ? 'bg-menthe text-[#12211b]' : 'bg-fond'}`}><Icone nom={e.doubles[j.cle] === p.id ? 'coche' : 'plus'} t={18} />{e.doubles[j.cle] === p.id ? 'En double, midi compris' : 'Aussi pour le midi'}</button>}</div></li> })}</ol>
    <Feuille titre="Quel plat ?" ouvert={!!pour} fermer={() => setPour(undefined)}><div className="mb-4 flex"><Chercher valeur={q} changer={setQ} texte="Gratin, curry, saumon…" /></div>
      <div className="space-y-2">{liste.map(p => <button key={p.id} onClick={() => { mettre(pour!, p.id); setPour(undefined) }} className="flex w-full items-center gap-3 rounded-[20px] bg-surface p-2 pr-4 text-left"><span className="relative size-14 shrink-0 overflow-hidden rounded-[14px]"><Visuel p={p} className="absolute inset-0 h-full w-full" /></span><span className="flex-1 font-semibold">{p.nom}</span>{e.aimes.includes(p.id) && <Icone nom="coeur" t={18} plein />}</button>)}{!liste.length && <p className="py-4 text-doux">Aucun plat ne porte ce nom.</p>}</div></Feuille>
  </div>
}
