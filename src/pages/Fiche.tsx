import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { ALLERGENES, CUISSONS, EQUIPEMENTS, INGREDIENTS, PLATS, allergenesDe, court, platParId, sansViande, bellePhoto } from '../lib/donnees'
import { cuisine, disponibles, ecarter, ecartes, modifier, noter, ouvert as retenir, reprendrePlat, useEtat } from '../lib/etat'
import { airfryer, conseilAirfryer } from '../lib/airfryer'
import { autorisee, manquants, proposables } from '../lib/filtres'
import { apports, apportsDe, type Apports } from '../lib/nutrition'
import { PhotosPlat } from '../ui/Photos'
import { surTikTok, videoDe } from '../lib/videos'
import { pour } from '../lib/portions'
import { calculer, composer, duree, environ, quantite, reste } from '../lib/quantites'
import type { Plat, Recette } from '../lib/types'
import { Actions, Bouton, Carte, CoeurBouton, Compteur, Feuille, Rond, Roule, Visuel, useAvis } from '../ui/Commun'
import { Explication, Phrase } from '../ui/Technique'
import type { Technique } from '../lib/techniques'
import { Icone } from '../ui/Icones'
import { aller, mouvementActif, retour } from '../ui/route'
import { Emo } from '../ui/Emo'
import { Astuce } from '../ui/Aide'
import { Remplacer } from '../ui/Remplacer'
import { EnDouble } from '../ui/Restes'
import { aNotreFacon, platANotreFacon } from '../lib/choisi'
import { pourCombien } from '../lib/restes'
import { useEtapes } from '../ui/etapes'

export const nomEquip = (id: string) => EQUIPEMENTS.find(x => x.id === id)!.nom.toLowerCase()
const Etiquette = ({ a }: { a: boolean }) => <span className={`flex shrink-0 items-center gap-1 whitespace-nowrap text-sm font-semibold ${a ? 'text-basilic' : 'text-alerte'}`}>{a && <Icone nom="coche" t={16} />}{a ? 'j’ai' : 'il manque'}</span>
/** Le mot le plus long tient toujours dans la colonne : « cheeseburger » passait sur la photo d'un grand iPad. */
const titreTaille = (nom: string) => `min(${nom.length < 18 ? 'clamp(46px,12vw,84px)' : nom.length < 30 ? 'clamp(38px,9.6vw,68px)' : 'clamp(32px,8.2vw,56px)'}, ${(100 / (.6 * Math.max(...nom.split(/[ -]/).map(m => m.length)))).toFixed(1)}cqw)`

export function Fiche({ r: origine }: { r: Recette }) {
  const e = useEtat(), r = aNotreFacon(origine, e), p = platANotreFacon(platParId(origine.id)!, e), n = pourCombien(e, r.id), c = calculer(r, n), m = manquants(r, disponibles(e)), all = allergenesDe(r)
  const avant = useRef(n), [change, setChange] = useState<string>(), echanges = Object.entries(e.echanges[r.id] ?? {})
  const sens = n >= avant.current ? 1 : -1, [tech, setTech] = useState<Technique>(); avant.current = n
  /** L'ingrédient d'origine derrière la ligne affichée. */
  const source = (id: string) => echanges.find(([, o]) => o !== 'sans' && o.id === id)?.[0] ?? id
  const [pretes, reessayer] = useEtapes(), nutri = r.perso ? undefined : apports(r), air = airfryer(p) ? conseilAirfryer(r) : undefined
  const temps = r.perso ? [['Temps total', r.temps.preparation]].filter(t => t[1]) as [string, number][] : [['Préparation', r.temps.preparation], ['Cuisson', r.temps.cuisson], ['Repos', r.temps.repos]].filter(t => t[1]) as [string, number][]
  return <article>
    <Entete p={p}><dl className="flex flex-wrap gap-x-9 gap-y-3">{temps.map(([n, t]) => <div key={n}><dt className="text-sm opacity-85">{n}</dt><dd className="chiffre text-2xl">{environ(t)}</dd></div>)}{r.perso ? <button onClick={() => aller(`/ajouter/${r.id}`)} className="min-h-11 rounded-full bg-white/15 px-5 font-semibold">Corriger la recette</button> : <div><dt className="text-sm opacity-85">Difficulté</dt><dd className="chiffre text-2xl">{['Facile', 'Moyen', 'Exigeant'][r.difficulte - 1]}</dd></div>}</dl></Entete>
    <div className="mx-auto max-w-[1600px] px-[var(--marge)]">
      {!autorisee(p, e) && <p className="mt-6 rounded-[20px] bg-alerte-clair p-4 font-semibold text-alerte">Attention : cette recette ne respecte pas tes réglages (allergie, aliment exclu ou équipement).</p>}
      <div className="grid gap-12 pt-8 min-[900px]:grid-cols-[1fr_1.15fr] min-[900px]:gap-20 min-[900px]:pt-14">
        <section>
          <h2 className="text-[34px] min-[900px]:text-5xl">Il te faut</h2>
          <div className="mt-4"><Compteur n={e.personnes} changer={n => modifier(() => ({ personnes: n }))} unite="personne" /></div>
          <div className="mt-5"><Actions p={p} /></div>
          <Astuce id="remplacer" className="mt-5">Il t’en manque un ? Touche un ingrédient pour le remplacer.</Astuce>
          <ul className="mt-4 divide-y divide-trait">{c.ingredients.map(i => { const s = source(i.id); return <li key={i.id}><button data-ingredient={i.id} aria-label={`Remplacer ${court(s)}`} aria-haspopup="dialog" onClick={() => setChange(s)} className="flex min-h-14 w-full items-center gap-3 py-2 text-left"><span aria-hidden="true" className="w-9 text-center text-[28px] leading-none"><Emo c={INGREDIENTS[i.id].emoji} /></span><span className="flex-1 text-[17px]"><strong data-q={i.id}><Roule sens={sens}>{quantite(i.q, i.u)}</Roule></strong>{reste(i)}{s !== i.id && <span className="block text-sm text-doux">à la place : {court(s).toLowerCase()}</span>}</span><Etiquette a={!m.includes(i.id)} /></button></li> })}
            {echanges.filter(([, o]) => o === 'sans').map(([id]) => <li key={id}><button onClick={() => setChange(id)} className="flex min-h-14 w-full items-center gap-3 py-2 text-left text-doux"><span aria-hidden="true" className="w-9 text-center text-[28px] leading-none opacity-50"><Emo c={INGREDIENTS[id].emoji} /></span><span className="flex-1 text-[17px] line-through">{court(id)}</span><span className="text-sm font-semibold">sans</span></button></li>)}</ul>
          <EnDouble p={p} />
          {nutri && <ParPortion a={nutri} />}
          {c.moule && <p className="mt-5"><strong>Moule :</strong> {c.moule}.</p>}
          {c.notes.map(n => <p key={n} className="mt-2 text-doux">{n}</p>)}
          <p className="mt-5"><strong>Allergènes :</strong> {all.length ? all.map(a => ALLERGENES[a].toLowerCase()).join(', ') : r.perso ? 'aucun repéré' : 'aucun parmi les 14 principaux'}. <span className="text-doux">{r.perso ? 'Kifrigo ne lit que les ingrédients reconnus : en cas d’allergie, vérifie toi-même.' : 'Vérifie les étiquettes.'}</span></p>
          {!r.perso && <p className="mt-2"><strong>Matériel :</strong> {r.equipement.map(g => g.map(nomEquip).join(' ou ')).join(', ') || 'aucun appareil'} <span className="text-doux">({r.cuissons.map(k => CUISSONS[k].toLowerCase()).join(', ')})</span></p>}
          {sansViande(r) && r.ingredients.some(i => i.id === 'parmesan') && <p className="mt-2 text-doux">Sans viande, mais le parmesan contient de la présure animale. Pour un repas végétarien, prends un fromage dur végétarien.</p>}
        </section>
        <section>
          <h2 className="text-[34px] min-[900px]:text-5xl">Comment faire</h2>
          {!r.etapes.length && (r.perso ? <p className="mt-4 text-doux">Aucune étape écrite. Touche « Corriger la recette » pour en ajouter.</p> : pretes === 'ko' ? <p className="mt-4">Les étapes n’ont pas pu être chargées. <button className="min-h-11 font-semibold underline underline-offset-4" onClick={reessayer}>Réessayer</button></p> : <p className="mt-4 text-doux">Un instant…</p>)}
          <ol className="mt-5 space-y-7">{r.etapes.map((s, k) => <li key={k} className="grid grid-cols-[46px_1fr]"><span className="chiffre text-[40px] leading-[.9] text-tomate">{k + 1}</span><div><h3 className={r.perso ? 'hidden' : 'text-[21px]'}>{s.titre}{s.minuteur && <span className="ml-2 whitespace-nowrap font-sans text-sm font-semibold tracking-normal text-doux">{duree(Math.round(s.minuteur / 60 * 10) / 10)}</span>}</h3><p className="mt-1.5 text-[17px] leading-relaxed"><Phrase morceaux={composer(s.texte, c.ingredients, c.facteur)} ouvrir={setTech} /></p>{s.autrement && <p className="mt-2 text-doux"><strong className="text-encre">Ou {s.autrement.nom.toLowerCase()}.</strong> <Phrase morceaux={composer(s.autrement.texte, c.ingredients, c.facteur)} ouvrir={setTech} /></p>}</div></li>)}</ol>
          {air && <p className="mt-8 rounded-[20px] bg-menthe p-5 text-[#12211b]" data-airfryer><strong>À l’airfryer.</strong> {air}</p>}
          {videoDe(p) && !r.perso && <p className="mt-8 text-doux">Les quantités de la vidéo peuvent être différentes : suis celles de Kifrigo.</p>}
          {r.securite && <p className="mt-8 rounded-[20px] bg-alerte-clair p-5"><strong className="text-alerte">Sécurité.</strong> {r.securite}</p>}
          {r.conseil && <p className="mt-3 rounded-[20px] bg-surface p-5"><strong>Bon à savoir.</strong> {r.conseil}</p>}
        </section>
      </div>
      <CarnetPlat id={p.id} />
      <MemeEsprit p={p} />
      {!r.perso && <footer className="mt-14 text-sm leading-relaxed text-doux">{r.photo && <p>{r.photo.semblable ? 'Photo d’un plat du même genre' : r.sources ? 'Photo' : 'Photo d’illustration'} : <a className="underline" target="_blank" rel="noreferrer" href={r.photo.page}>{r.photo.auteur}</a>, {r.photo.source}, <a className="underline" target="_blank" rel="noreferrer" href={r.photo.licenceUrl}>{r.photo.licence}</a>, recadrée.</p>}{r.sources ? <p className="mt-1">Proportions comparées avec : {r.sources.map((s, k) => <span key={s.url}>{k > 0 && ', '}<a className="underline" target="_blank" rel="noreferrer" href={s.url}>{s.nom}</a></span>)}.</p> : <p className="mt-1">Recette composée par Kifrigo{r.reperes ? <>, quantités et temps comparés avec des plats du même genre : {r.reperes.map((s, k) => <span key={s.url}>{k > 0 && ', '}<a className="underline" target="_blank" rel="noreferrer" href={s.url}>{s.nom}</a></span>)}. Ce plat précis n’a pas été testé en cuisine : goûte et ajuste.</> : ' avec des proportions de cuisine courantes. Goûte et ajuste.'}</p>}</footer>}
    </div>
    {r.etapes.length > 0 && <div className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--nav)+8px)] z-20 flex justify-center px-5 min-[1200px]:bottom-3 min-[1200px]:justify-end couche:justify-start! couche:px-[calc(var(--marge)+10px)]!"><Bouton onClick={() => aller(`/cuisiner/${r.id}`)} className="pointer-events-auto !min-h-15 couche:min-h-12! couche:w-auto! couche:px-7! w-full max-w-md text-lg min-[1200px]:max-w-[300px] shadow-[0_12px_30px_-10px_rgb(30_0_0/.6)]">{n > e.personnes ? `Cuisiner pour ${n}, midi compris` : `Cuisiner pour ${n}`}</Bouton></div>}
    <Remplacer r={origine} ligne={origine.ingredients.find(i => i.id === change)} facteur={n / r.portions} fermer={() => setChange(undefined)} />
    <Feuille titre={tech?.nom ?? ''} ouvert={!!tech} fermer={() => setTech(undefined)}>{tech && <Explication t={tech} titre={false} />}</Feuille>
  </article>
}
function Haut({ p }: { p: Plat }) {
  const avis = useAvis(), refuse = ecartes(useEtat()).includes(p.id)
  const non = () => { ecarter(p.id); avis('D’accord, il reviendra demain', () => reprendrePlat(p.id)); retour('/') }
  return <div className="absolute inset-x-0 top-0 z-10 flex items-center gap-2 px-[var(--marge)] pt-[calc(14px+env(safe-area-inset-top))]"><Rond nom="retour" label="Retour" onClick={() => retour('/recettes')} className="mr-auto bg-black/45 text-white" />
    {refuse ? <button onClick={() => reprendrePlat(p.id)} className="min-h-12 rounded-full bg-black/45 px-4 font-semibold text-white">Proposer à nouveau</button> : <button onClick={non} className="inline-flex min-h-12 items-center gap-1.5 whitespace-nowrap rounded-full bg-black/45 px-4 font-semibold text-white"><Icone nom="croix" t={18} />Pas aujourd’hui</button>}<CoeurBouton id={p.id} nom={p.nom} className="!size-12" /></div>
}
/** Le haut de toutes les fiches : la photo du plat, son nom et sa vidéo, toujours au même endroit. */
function Entete({ p, children }: { p: Plat; children: ReactNode }) {
  useEffect(() => retenir(p.id), [p.id])
  const { scrollY } = useScroll(), bouge = mouvementActif(), y = useTransform(scrollY, [0, 700], [0, bouge && innerWidth < 900 ? 150 : 0])
  const v = videoDe(p), [ouvert, setOuvert] = useState(false), c = p.teinte
  const bouton = 'inline-flex min-h-14 items-center gap-3 rounded-full bg-white pl-2 pr-6 text-lg font-bold text-[#12211b] transition-transform active:scale-95 min-[900px]:hidden couche:inline-flex!'
  const rond = <span className="grid size-10 place-items-center rounded-full bg-tomate pl-0.5 text-white"><Icone nom="lecture" t={20} plein /></span>
  return <header className="relative overflow-hidden text-white [--h:clamp(340px,50svh,560px)] min-[1250px]:[--h:clamp(400px,62svh,620px)]" style={{ background: c }}>
    <Haut p={p} />
    <div className="mx-auto max-w-[1600px] gap-x-6 gap-y-7 pb-8 min-[900px]:grid min-[900px]:grid-cols-[minmax(0,1fr)_auto] min-[900px]:px-[var(--marge)] min-[900px]:pb-12 min-[900px]:pt-[96px] min-[1250px]:grid-cols-[minmax(320px,.8fr)_minmax(0,1.2fr)_auto] min-[1250px]:items-start couche:grid! couche:grid-cols-[46%_minmax(0,1fr)]! couche:gap-x-6! couche:px-[var(--marge)]! couche:pt-[calc(68px+env(safe-area-inset-top))]! couche:pb-5!">
      <div className="relative h-[54svh] min-h-[300px] couche:h-[62svh]! couche:min-h-0! couche:rounded-[24px]! overflow-hidden min-[900px]:h-[var(--h)] min-[900px]:rounded-[28px] min-[1250px]:order-2">
        <motion.div style={{ y }} className="absolute inset-0"><Visuel p={p} taille={innerWidth > 700 ? 'immense' : 'grande'} charge="eager" className="h-full w-full" style={{ viewTransitionName: 'visuel' }} /></motion.div>
        <div className="pointer-events-none absolute inset-0 min-[900px]:hidden" style={{ background: `linear-gradient(to top, ${c}, transparent 42%), linear-gradient(to bottom, rgb(0 0 0 / .4), transparent 26%)` }} /></div>
      <div className="hidden min-[900px]:block min-[1250px]:order-3 couche:hidden!"><Lecteur p={p} v={v} /></div>
      <div className="relative -mt-9 px-[var(--marge)] min-[900px]:col-span-2 min-[900px]:mt-0 min-[900px]:px-0 min-[1250px]:order-1 min-[1250px]:col-span-1 min-[1250px]:self-end min-[1250px]:pb-2 [container-type:inline-size] couche:col-span-1! couche:mt-0! couche:px-0! couche:self-center!"><h1 className="max-w-[15ch] !leading-[.95] min-[900px]:max-w-[20ch]" style={{ fontSize: titreTaille(p.nom) }}>{p.nom}</h1><div className="mt-5">{children}</div>
        <div className="mt-5 min-[900px]:hidden couche:block!">{v ? <button className={bouton} onClick={() => setOuvert(true)}>{rond}{v.proche ? 'Voir une vidéo proche' : 'Voir la vidéo'}</button> : <a className={bouton} target="_blank" rel="noreferrer" href={p.recette?.lien ?? surTikTok(p.nom)}>{rond}{p.recette?.lien ? /tiktok/.test(p.recette.lien) ? 'Voir la vidéo sur TikTok' : 'Ouvrir le lien' : 'Voir des vidéos sur TikTok'}</a>}</div></div>
    </div>
    {v && <Feuille titre="La vidéo" ouvert={ouvert} fermer={() => setOuvert(false)}><Lecteur p={p} v={v} direct /></Feuille>}
  </header>
}
// Une première vidéo lancée vaut accord : les suivantes démarrent seules pendant la visite.
let accord = false
function Lecteur({ p, v, direct }: { p: Plat; v: ReturnType<typeof videoDe>; direct?: boolean }) {
  const large = useMemo(() => matchMedia('(min-width: 900px)').matches, []), [lit, setLit] = useState(!!v && (direct || (accord && large)))
  const cadre = `relative aspect-[9/16] overflow-hidden rounded-[28px] bg-black ${direct ? 'mx-auto h-[min(66svh,600px)]' : 'h-[calc(var(--h)-52px)]'}`
  const affiche = (texte: string) => <><Visuel p={p} className="h-full w-full brightness-[.62]" /><span className="absolute inset-0 grid place-content-center justify-items-center gap-4 p-5 text-center text-lg font-bold leading-snug text-white"><motion.span animate={mouvementActif() ? { scale: [1, 1.12, 1] } : {}} transition={{ repeat: Infinity, duration: 1.8 }} className="grid size-20 place-items-center rounded-full bg-white pl-1 text-[#12211b]"><Icone nom="lecture" t={36} plein /></motion.span>{texte}</span></>
  const note = `mt-3 text-center text-sm ${direct ? 'text-doux' : 'mx-auto w-0 min-w-full text-white/90'}`
  if (!v) return <div><a className={`${cadre} block`} target="_blank" rel="noreferrer" href={p.recette?.lien ?? surTikTok(p.nom)}>{affiche(p.recette?.lien ? 'Ouvrir le lien' : 'Voir des vidéos sur TikTok')}</a><p className={note}>S’ouvre hors de Kifrigo.</p></div>
  return <div>
    <div className={cadre}>{lit ? <iframe title={`Vidéo TikTok : ${v.proche ?? p.nom}`} src={`https://www.tiktok.com/player/v1/${v.id}?rel=0&autoplay=1&description=1`} allow="autoplay; fullscreen; encrypted-media" allowFullScreen className="absolute inset-0 h-full w-full" /> : <button onClick={() => { accord = true; setLit(true) }} className="absolute inset-0">{affiche(v.proche ? 'Voir une vidéo proche' : 'Voir la vidéo')}</button>}</div>
    <p className={note}>{v.proche && `Une version proche : ${v.proche}. `}<a className="font-semibold underline" target="_blank" rel="noreferrer" href={`https://www.tiktok.com/@${v.auteur}/video/${v.id}`}>@{v.auteur} sur TikTok</a></p></div>
}
/** Recette d'un créateur : la vidéo d'abord, les ingrédients à côté. */
export function PageVideo({ p }: { p: Plat }) {
  const e = useEtat(), m = manquants(p, disponibles(e)), all = allergenesDe(p), c = pour(p, e.personnes), nutri = apportsDe(p), avant = useRef(e.personnes)
  const sens = e.personnes >= avant.current ? 1 : -1; avant.current = e.personnes
  const libre = p.type === 'plat' || p.type === 'entree' ? 'selon ton goût' : 'selon la vidéo'
  return <article>
    <Entete p={p}><p className="text-lg">La recette de <a className="font-bold underline" target="_blank" rel="noreferrer" href={`https://www.tiktok.com/@${p.tiktok!.auteur}/video/${p.id}`}>@{p.tiktok!.auteur}</a></p></Entete>
    <div className="mx-auto max-w-[1600px] px-[var(--marge)]">
      {!autorisee(p, e) && <p className="mt-6 rounded-[20px] bg-alerte-clair p-4 font-semibold text-alerte">Attention : cette recette ne respecte pas tes réglages (allergie, aliment exclu ou équipement).</p>}
      <section className="pt-9"><h2 className="text-[34px] min-[900px]:text-5xl">Il te faut</h2>{c.ingredients.length > 0 && <div className="mt-4"><Compteur n={e.personnes} changer={n => modifier(() => ({ personnes: n }))} unite="personne" /></div>}
        {c.notes.map(n => <p key={n} className="mt-3 max-w-prose text-doux">{n}</p>)}<div className="mt-5"><Actions p={p} /></div>{nutri && <ParPortion a={nutri} />}
        <ul className="mt-4 grid gap-x-12 min-[700px]:grid-cols-2">{[...c.ingredients, ...c.libres.map(id => ({ id, q: 0, u: 'g' as const }))].map(i => <li key={i.id} className="flex min-h-14 items-center gap-3 border-b border-trait py-2"><span aria-hidden="true" className="w-9 text-center text-[28px] leading-none"><Emo c={INGREDIENTS[i.id].emoji} /></span>{i.q ? <span className="flex-1 text-[17px]"><strong data-q={i.id}><Roule sens={sens}>{quantite(i.q, i.u)}</Roule></strong>{reste(i)}</span> : <span className="flex-1 text-[17px]"><span className="inline-block first-letter:uppercase">{court(i.id)}</span> <span className="text-sm text-doux">{libre}</span></span>}<Etiquette a={!m.includes(i.id)} /></li>)}</ul>
        <p className="mt-6 max-w-prose rounded-[20px] bg-surface p-5"><strong>Allergènes repérés :</strong> {all.length ? all.map(a => ALLERGENES[a].toLowerCase()).join(', ') : 'aucun'}. Cette liste vient de la description de la vidéo et peut être incomplète. En cas d’allergie, vérifie chaque ingrédient avant de cuisiner.</p></section>
      <CarnetPlat id={p.id} />
      <MemeEsprit p={p} />
      <footer className="mt-14 text-sm leading-relaxed text-doux">Photo d’illustration : <a className="underline" target="_blank" rel="noreferrer" href={p.photo!.page}>{p.photo!.auteur}</a>, {p.photo!.source}, <a className="underline" target="_blank" rel="noreferrer" href={p.photo!.licenceUrl}>{p.photo!.licence}</a>, recadrée. Le résultat exact est celui de la vidéo.</footer>
    </div>
  </article>
}
function MemeEsprit({ p }: { p: Plat }) {
  const e = useEtat(), l = proposables(PLATS, e, ecartes(e)).filter(x => bellePhoto(x) && x.id !== p.id && x.type === p.type).map(x => ({ x, n: x.principal.filter(i => p.principal.includes(i)).length })).filter(x => x.n).sort((a, b) => b.n - a.n || Number(!!b.x.recette) - Number(!!a.x.recette)).slice(0, 4)
  return l.length ? <section className="mt-16"><h2 className="mb-5 text-[30px] min-[900px]:text-5xl">Dans le même esprit</h2><div className="grid grid-cols-2 gap-x-3.5 gap-y-7 min-[800px]:grid-cols-4 min-[900px]:gap-x-6">{l.map(({ x }) => <Carte key={x.id} p={x} />)}</div></section> : null
}
/** Calories et protéines d'une part. Des ordres de grandeur : la marque, le gras laissé ou la taille de la part changent tout. */
function ParPortion({ a }: { a: Apports }) {
  return <section className="mt-6 rounded-[24px] bg-surface p-5" data-nutrition><h3 className="text-xl">Pour une part, environ</h3>
    <dl className="mt-3 grid grid-cols-4 gap-2">{([['Calories', a.kcal, ''], ['Protéines', a.proteines, ' g'], ['Glucides', a.glucides, ' g'], ['Lipides', a.lipides, ' g']] as [string, number, string][]).map(([n, v, u]) => <div key={n} className="flex flex-col-reverse justify-end"><dt className="text-[13px] text-doux">{n}</dt><dd className="chiffre whitespace-nowrap text-[22px]">{v}{u}</dd></div>)}</dl>
    <p className="mt-3 text-[13px] text-doux">Calculé avec la table Ciqual de l’Anses. C’est un repère, pas un avis médical.</p></section>
}
/** Notre avis à nous : étoiles, note libre et nombre de fois cuisiné. */
function CarnetPlat({ id }: { id: string }) {
  const e = useEtat(), c = e.carnet[id] ?? {}, avis = useAvis()
  return <section className="mt-16 rounded-[30px] bg-surface p-6 min-[900px]:p-9"><div className="flex flex-wrap items-center justify-between gap-4"><div><h2 className="text-[30px] min-[900px]:text-5xl">Votre carnet</h2><p className="mt-1.5 text-doux">{c.fois ? `Cuisiné ${c.fois} fois, la dernière le ${new Date(c.dernier + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}.` : 'Pas encore cuisiné.'}</p></div>
      <Bouton genre="contour" className="!bg-fond" onClick={() => { const avant = { carnet: e.carnet, afaire: e.afaire }; cuisine(id); avis('Noté dans votre carnet', () => modifier(() => avant)) }}><Icone nom="coche" t={20} />On l’a cuisiné</Bouton></div>
    <div role="group" aria-label="Votre note" className="-ml-2 mt-4 flex">{[1, 2, 3, 4, 5].map(k => <motion.button key={k} whileTap={{ scale: .7 }} aria-label={`${k} étoile${k > 1 ? 's' : ''}`} aria-pressed={c.note === k} onClick={() => noter(id, { note: c.note === k ? undefined : k })} className={`grid size-13 place-items-center ${k <= (c.note ?? 0) ? 'text-tomate' : 'text-doux'}`}><Icone nom="etoile" t={34} plein={k <= (c.note ?? 0)} /></motion.button>)}</div>
    <PhotosPlat id={id} />
    <textarea defaultValue={c.texte} onBlur={x => { const texte = x.target.value.trim() || undefined; if (texte !== c.texte) noter(id, { texte }) }} rows={2} aria-label="Votre note sur ce plat" placeholder="Moins de sel la prochaine fois, 5 min de plus au four…" className="mt-3 w-full rounded-[20px] bg-fond p-4 text-base outline-none placeholder:text-doux focus-visible:outline-3 focus-visible:outline-tomate" /></section>
}
