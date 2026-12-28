import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { EMOJI_RAYON, RECETTES, platParId, lienPlat } from '../lib/donnees'
import { copier, lignes, parRayon, terminer, texteListe, type LigneCourse } from '../lib/courses'
import { nettoyer } from '../lib/semaine'
import { pour } from '../lib/portions'
import { bascule, modifier, useEtat } from '../lib/etat'
import { Bouton, Feuille, PastilleVideo, Rond, Visuel, basculerCourse, useAvis } from '../ui/Commun'
import type { Plat } from '../lib/types'
import { Astuce, Roue } from '../ui/Aide'
import { Icone } from '../ui/Icones'
import { aller } from '../ui/route'
import { Emo } from '../ui/Emo'

let ongletGarde: 'maison' | 'magasin' = 'maison'
export function Courses() {
  const e = useEtat(), avis = useAvis(), [onglet, setO] = useState(ongletGarde), [choisir, setChoisir] = useState(false), [ajout, setAjout] = useState('')
  const setOnglet = (o: typeof onglet) => { ongletGarde = o; setO(o); scrollTo({ top: 0 }) }
  const l = lignes(e), acheter = l.filter(x => !x.deja), pris = acheter.filter(x => x.pris), reste = acheter.filter(x => !x.pris)
  const envoyer = async () => { const texte = texteListe(reste); try { if (navigator.share) { await navigator.share({ text: texte }); return } } catch (x) { if ((x as Error).name === 'AbortError') return } avis(await copier(texte) ? 'Liste copiée' : 'La copie n’a pas marché') }
  const ajouter = () => { const t = ajout.trim(); if (t && !e.ajouts.includes(t)) modifier(s => ({ ajouts: [...s.ajouts, t] })); setAjout('') }
  const vide = !l.length, prevus = Object.keys(nettoyer(e.semaine)).length
  return <div className="mx-auto max-w-[900px] px-[var(--marge)] pt-[calc(26px+env(safe-area-inset-top))] min-[900px]:pt-14">
    <Roue /><h1 className="text-[clamp(44px,12vw,96px)]">Les courses</h1>
    <button onClick={() => aller('/semaine')} className="mt-5 flex w-full items-center gap-3 rounded-[22px] bg-heros p-4 text-left text-white transition-transform active:scale-[.98]"><Icone nom="semaine" t={28} /><span className="flex-1 font-semibold">{prevus ? `${prevus} dîner${prevus > 1 ? 's' : ''} prévu${prevus > 1 ? 's' : ''} cette semaine` : 'Prévoir les dîners de la semaine'}</span><Icone nom="suivant" t={22} /></button>
    {vide ? <><p className="mb-6 mt-4 max-w-prose text-lg text-doux">Choisis les plats de la semaine : Kifrigo réunit tous les ingrédients dans une seule liste.</p><Bouton onClick={() => setChoisir(true)}><Icone nom="plus" t={20} />Choisir des plats</Bouton></> : <>
      <section className="mt-6"><ul className="space-y-2.5"><AnimatePresence initial={false}>{e.courses.map(c => { const p = platParId(c.id); return p && <motion.li layout key={c.id} exit={{ opacity: 0, x: -60 }} className="flex items-center gap-3 rounded-[22px] bg-surface p-2 pr-1">
        <button onClick={() => aller(lienPlat(p))} aria-label={`Ouvrir ${p.nom}`} className="relative size-16 shrink-0 overflow-hidden rounded-[16px]"><Visuel p={p} className="absolute inset-0 h-full w-full" /></button>
        <span className="min-w-0 flex-1"><span className="block font-titre text-[17px] font-bold leading-[1.08] [font-stretch:84%]">{p.nom}</span>
          {pour(p, 1).ingredients.length ? <span className="mt-1 flex items-center gap-1 text-sm"><button aria-label={`Une personne de moins pour ${p.nom}`} disabled={c.personnes <= 1} onClick={() => modifier(s => ({ courses: s.courses.map(x => x.id === c.id ? { ...x, personnes: x.personnes - 1 } : x) }))} className="grid size-9 place-items-center rounded-full bg-fond disabled:opacity-40"><Icone nom="moins" t={16} /></button><span className="min-w-[84px] text-center">{c.personnes} personne{c.personnes > 1 ? 's' : ''}</span><button aria-label={`Une personne de plus pour ${p.nom}`} disabled={c.personnes >= 12} onClick={() => modifier(s => ({ courses: s.courses.map(x => x.id === c.id ? { ...x, personnes: x.personnes + 1 } : x) }))} className="grid size-9 place-items-center rounded-full bg-fond disabled:opacity-40"><Icone nom="plus" t={16} /></button></span> : <PastilleVideo className="mt-1" />}</span>
        <Rond nom="croix" label={`Enlever ${p.nom} des courses`} onClick={() => modifier(s => ({ courses: s.courses.filter(x => x.id !== c.id) }))} /></motion.li> })}</AnimatePresence></ul>
        <Bouton genre="contour" className="mt-2.5 w-full" onClick={() => setChoisir(true)}><Icone nom="plus" t={20} />Ajouter des plats</Bouton></section>
      <div className="sticky top-0 z-20 -mx-[var(--marge)] mt-7 bg-fond px-[var(--marge)] pb-3 pt-[calc(10px+env(safe-area-inset-top))]">
        <div role="group" aria-label="Étape" className="grid grid-cols-2 rounded-full bg-surface p-1.5">{([['maison', 'À la maison'], ['magasin', `Au magasin (${reste.length})`]] as const).map(([k, t]) => <button key={k} aria-pressed={onglet === k} onClick={() => setOnglet(k)} className="relative min-h-12 rounded-full font-semibold">{onglet === k && <motion.span layoutId="etape-courses" className="absolute inset-0 rounded-full bg-menthe" transition={{ type: 'spring', stiffness: 440, damping: 36 }} />}<span className={`relative ${onglet === k ? 'text-[#12211b]' : ''}`}>{t}</span></button>)}</div>
        {onglet === 'magasin' && acheter.length > 0 && <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface" role="progressbar" aria-label="Courses faites" aria-valuemin={0} aria-valuemax={acheter.length} aria-valuenow={pris.length}><motion.div className="h-full origin-left rounded-full bg-basilic" initial={false} animate={{ scaleX: pris.length / acheter.length }} /></div>}
      </div>
      {onglet === 'maison' ? <>
        <Astuce id="courses" className="mb-4">Les quantités de tous les plats sont déjà additionnées.</Astuce><p className="mb-5 text-lg">Avant de partir, coche ce que vous avez déjà. Le reste ira dans la liste du magasin.</p>
        {parRayon(l.filter(x => x.rayon !== 'Ajouts')).map(([r, x]) => <Rayon key={r} nom={r}>{x.map(i => <Case key={i.id} i={i} coche={i.deja} note={i.deja ? 'on a' : undefined} onClick={() => modifier(s => ({ deja: { ...s.deja, [i.id]: !i.deja } }))} />)}</Rayon>)}
        <Bouton className="w-full !min-h-15 text-lg" onClick={() => setOnglet('magasin')}>{reste.length ? `${reste.length} chose${reste.length > 1 ? 's' : ''} à acheter` : 'Vous avez déjà tout'}</Bouton>
      </> : <>
        <form onSubmit={x => { x.preventDefault(); ajouter() }} className="mb-5 flex gap-2"><input value={ajout} onChange={x => setAjout(x.target.value)} aria-label="Ajouter autre chose à la liste" placeholder="Ajouter autre chose : pain, lessive…" className="h-13 min-w-0 flex-1 rounded-full bg-surface px-5 text-base outline-none placeholder:text-doux focus-visible:outline-3" /><button aria-label="Ajouter à la liste" className="grid size-13 shrink-0 place-items-center rounded-full bg-encre text-fond"><Icone nom="plus" /></button></form>
        {parRayon(reste).map(([r, x]) => <Rayon key={r} nom={r}>{x.map(i => <Case key={i.id} i={i} coche={false} onClick={() => modifier(s => ({ pris: [...s.pris, i.id] }))} />)}</Rayon>)}
        {!reste.length && <p className="mb-6 rounded-[24px] bg-basilic-clair p-6 font-titre text-3xl font-extrabold leading-none text-basilic">{acheter.length ? 'Tout est dans le panier !' : 'Rien à acheter, vous avez tout.'}</p>}
        {pris.length > 0 && <Rayon nom="Dans le panier">{pris.map(i => <Case key={i.id} i={i} coche barre onClick={() => modifier(s => ({ pris: bascule(s.pris, i.id) }))} />)}</Rayon>}
        <div className="space-y-2.5">
          {reste.length > 0 && <Bouton genre="contour" className="w-full" onClick={envoyer}><Icone nom="lien" t={20} />Envoyer ou copier la liste</Bouton>}
          <Bouton className="w-full" onClick={() => { const avant = { stock: e.stock, courses: e.courses, pris: e.pris, deja: e.deja, ajouts: e.ajouts }; modifier(terminer); ongletGarde = 'maison'; setO('maison'); avis('Achats rangés dans ta cuisine', () => modifier(() => avant)) }}>J’ai fini les courses</Bouton></div>
        <p className="mt-3 text-center text-sm text-doux">Ce que tu as coché s’ajoutera à votre cuisine et la liste sera vidée.</p>
      </>}
    </>}
    <Feuille titre="Quels plats ?" ouvert={choisir} fermer={() => setChoisir(false)}><ChoixPlats fermer={() => setChoisir(false)} /></Feuille>
  </div>
}
const Rayon = ({ nom, children }: { nom: string; children: React.ReactNode[] }) => <section className="mb-7"><h2 className="mb-1 flex items-center gap-2 text-[22px]"><span aria-hidden="true">{EMOJI_RAYON[nom] ?? '🛒'}</span>{nom}</h2><ul className="divide-y divide-trait"><AnimatePresence initial={false} mode="popLayout">{children}</AnimatePresence></ul></section>
function Case({ i, coche, barre, note, onClick }: { i: LigneCourse; coche: boolean; barre?: boolean; note?: string; onClick: () => void }) {
  return <motion.li layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, x: 50 }} transition={{ duration: .22 }}><div className="flex items-center">
    <button role="checkbox" aria-checked={coche} onClick={onClick} data-course={i.id} className="flex min-h-16 min-w-0 flex-1 items-center gap-3 py-2 text-left">
      <span className={`grid size-8 shrink-0 place-items-center rounded-[10px] border-[2.5px] transition-colors ${coche ? 'border-basilic bg-basilic text-fond' : 'border-doux'}`}>{coche && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 600, damping: 18 }}><Icone nom="coche" t={22} /></motion.span>}</span>
      <span aria-hidden="true" className="w-9 text-center text-[28px] leading-none"><Emo c={i.emoji} /></span>
      <span className={`min-w-0 flex-1 ${barre ? 'text-doux line-through' : ''}`}><span className="text-lg font-semibold">{i.nom}</span>{i.texte && <span className="ml-2 text-doux">{i.texte}</span>}{i.pour.length > 1 && !barre && <span className="block truncate text-sm text-doux">pour {i.pour.length} plats</span>}</span>
      {note && <span className="text-sm font-semibold text-basilic">{note}</span>}</button>
    {i.id[0] === '+' && <Rond nom="croix" label={`Effacer ${i.nom}`} onClick={() => modifier(s => ({ ajouts: s.ajouts.filter(a => '+' + a !== i.id), pris: s.pris.filter(a => a !== i.id) }))} />}</div></motion.li>
}
function ChoixPlats({ fermer }: { fermer: () => void }) {
  const e = useEtat(), fav = e.aimes.map(platParId).filter(p => !!p).reverse(), autres = RECETTES.map(r => platParId(r.id)!).filter(p => !e.aimes.includes(p.id))
  const n = e.courses.length
  const rang = (p: Plat) => { const a = e.courses.some(c => c.id === p.id); return <button key={p.id} aria-pressed={a} onClick={() => basculerCourse(p.id)} className={`flex w-full items-center gap-3 rounded-[20px] p-2 pr-4 text-left transition-colors ${a ? 'bg-menthe text-[#12211b]' : 'bg-surface'}`}><span className="relative size-14 shrink-0 overflow-hidden rounded-[14px]"><Visuel p={p} className="absolute inset-0 h-full w-full" /></span><span className="flex-1 font-semibold">{p.nom}</span><Icone nom={a ? 'coche' : 'plus'} /></button> }
  return <><h3 className="mb-3 text-xl">Vos favoris</h3>{fav.length ? <div className="space-y-2">{fav.map(rang)}</div> : <p className="text-doux">Touche le cœur d’un plat pour le retrouver ici.</p>}
    <h3 className="mb-3 mt-7 text-xl">Des classiques</h3><div className="space-y-2">{autres.map(rang)}</div>
    <div className="sticky bottom-0 -mx-5 bg-fond px-5 pt-3"><Bouton className="w-full" onClick={fermer}>{n ? `Faire la liste pour ${n} plat${n > 1 ? 's' : ''}` : 'Fermer'}</Bouton></div></>
}
