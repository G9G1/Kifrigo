import { useEffect, useMemo, useState, useSyncExternalStore, type CSSProperties } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { INGREDIENTS, court } from '../lib/donnees'
import { bascule, cleStock, cuisine, deduire, modifier, useEtat } from '../lib/etat'
import { arreter, enPause, horloge, lancer, pause, preparerSon, reprendre, resteDe, useMinuteurs, useTic } from '../lib/minuteurs'
import { calculer, composer, duree, phrase, quantite } from '../lib/quantites'
import type { Recette } from '../lib/types'
import { Bouton, Feuille, Photo, Rond } from '../ui/Commun'
import { techniquesDe, type Technique } from '../lib/techniques'
import { Explication, Phrase } from '../ui/Technique'
import { Vignettes } from '../ui/Scene'
import { Astuce } from '../ui/Aide'
import { Icone } from '../ui/Icones'
import { remplacer } from '../ui/route'
import { nomEquip } from './Fiche'
import { Emo } from '../ui/Emo'
import { Consignes } from '../ui/Restes'
import { aNotreFacon, platChoisi } from '../lib/choisi'
import { recetteMenu, type Choix } from '../lib/menu'
import { conservation, estDouble, pourCombien } from '../lib/restes'
import { choixDuMenu } from './Menu'
import { useEtapes } from '../ui/etapes'
import { ChoixAlarme } from '../ui/Alarme'
import { useEcranAllume } from '../lib/alarme'

const LARGE = '(min-width: 1060px)'
const useLarge = () => useSyncExternalStore(f => { const m = matchMedia(LARGE); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, () => matchMedia(LARGE).matches)
/** Attend les étapes si on arrive directement ici. */
export function Cuisiner({ r, etape }: { r: Recette; etape: number }) {
  const e = useEtat(), x = { r: aNotreFacon(r, e), etape, personnes: pourCombien(e, r.id) }
  const [pretes, reessayer] = useEtapes()
  return x.r.etapes.length ? <EnCuisine {...x} /> : <main className="grid min-h-dvh place-content-center justify-items-center gap-4 p-6 text-center text-lg">{pretes === 'ko' ? <><p>Les étapes n’ont pas pu être chargées.</p><Bouton onClick={reessayer}>Réessayer</Bouton></> : pretes === 'ok' ? <><p>Cette recette n’a pas encore d’étapes.</p><Bouton onClick={() => remplacer(`/recette/${x.r.id}`)}>Retour à la recette</Bouton></> : 'Un instant…'}</main>
}
/** Le menu entier, déroulé comme une seule recette. */
export function CuisinerMenu({ etape }: { etape: number }) {
  const e = useEtat(), [pretes, reessayer] = useEtapes(), choix = choixDuMenu(e)
  const r = useMemo(() => pretes === 'ok' && choix.length ? recetteMenu(choix, e.personnes, e.menu.heure, '#0e4b3a') : undefined, [pretes, JSON.stringify(e.menu), e.personnes, e.echanges])
  return r ? <EnCuisine r={r} etape={etape} personnes={e.personnes} menu={choix} /> : <main className="grid min-h-dvh place-content-center justify-items-center gap-4 p-6 text-center text-lg">{pretes === 'ko' ? <><p>Les étapes n’ont pas pu être chargées.</p><Bouton onClick={reessayer}>Réessayer</Bouton></> : pretes === 'ok' ? <><p>Le menu est vide.</p><Bouton onClick={() => remplacer('/menu')}>Choisir les plats</Bouton></> : 'Un instant…'}</main>
}
let voix = false
const parle = typeof speechSynthesis !== 'undefined'
function EnCuisine({ r, etape, personnes, menu }: { r: Recette; etape: number; personnes: number; menu?: Choix[] }) {
  const e = useEtat(), allume = useEcranAllume(), c = calculer(r, personnes)
  const N = r.etapes.length, k = Math.min(Math.max(0, etape), N + 1)
  const va = (n: number) => { preparerSon(); remplacer(`/cuisiner/${r.id}/${n}`); scrollTo(0, 0) }
  const brut = k >= 1 && k <= N ? r.etapes[k - 1] : undefined
  // Deux méthodes possibles : celle de la recette, ou l'autre. Le choix est propre à chaque étape.
  const [autre, setAutre] = useState<number>(), [tech, setTech] = useState<Technique>(), [cote, setCote] = useState<Technique>()
  const s = brut && autre === k && brut.autrement ? { ...brut, scenes: brut.autrement.scenes, texte: brut.autrement.texte, minuteur: brut.autrement.minuteur, nomMinuteur: brut.autrement.nomMinuteur } : brut
  const ings = s?.ings ?? c.ingredients
  const large = useLarge(), techs = s ? techniquesDe(s.texte.replace(/\{[^}]+\}/g, ' ')) : []
  // Mains occupées : le téléphone lit l'étape tout haut.
  const [lit, setLit] = useState(voix), dit = s ? `${s.role ? s.role + '. ' : ''}${s.titre}. ${composer(s.texte, ings, s.facteur ?? c.facteur).map(m => m.texte).join('')}` : ''
  useEffect(() => { if (!parle) return; speechSynthesis.cancel(); if (lit && dit) { const u = new SpeechSynthesisUtterance(dit.replace(/c\. à soupe/g, 'cuillère à soupe').replace(/c\. à café/g, 'cuillère à café').replace(/½/g, 'demi').replace(/ °C/g, ' degrés').replace(/(\d) g\b/g, '$1 grammes')); u.lang = 'fr-FR'; u.rate = .95; speechSynthesis.speak(u) } return () => speechSynthesis.cancel() }, [lit, dit])
  const montre = cote && techs.includes(cote) ? cote : techs[0]
  // Toucher un mot ouvre toujours la fiche du geste : sur grand écran, celle de côté est souvent déjà la bonne et rien ne bougeait.
  const ouvrir = (t: Technique) => { setCote(t); setTech(t) }
  return <div className="flex min-h-dvh flex-col bg-fond text-encre" style={{ '--fond': r.teinte, '--encre': '#fff', '--doux': 'rgb(255 255 255 / .86)', '--surface': 'rgb(255 255 255 / .15)', '--trait': 'rgb(255 255 255 / .28)', '--tomate': '#fff', '--sur': '#12211b', '--basilic-clair': 'rgb(255 255 255 / .1)', '--alerte-clair': '#fff', '--alerte': '#b3200f', colorScheme: 'dark' } as CSSProperties}>
    <header className="sticky top-0 z-20 bg-fond px-[max(16px,var(--cotes))] pb-3 couche:pb-2! pt-[calc(12px+env(safe-area-inset-top))] couche:pt-2!"><div className="mx-auto flex max-w-[1180px] items-center gap-3"><Rond nom="croix" label="Quitter le mode cuisine" onClick={() => remplacer(menu ? '/menu' : `/recette/${r.id}`)} className="bg-surface" /><div className="min-w-0 flex-1"><p className="truncate font-semibold">{r.nom}</p><div className="mt-1.5 flex gap-1" role="progressbar" aria-valuemin={0} aria-valuemax={N} aria-valuenow={Math.min(k, N)} aria-label="Avancement">{r.etapes.map((_, j) => <span key={j} className={`h-1.5 flex-1 rounded-full ${j < k ? 'bg-tomate' : 'bg-trait'}`} />)}</div></div>{parle && <button aria-pressed={lit} aria-label={lit ? 'Arrêter la lecture à voix haute' : 'Lire les étapes à voix haute'} onClick={() => { voix = !lit; setLit(voix) }} className={`grid size-12 shrink-0 place-items-center rounded-full ${lit ? 'bg-white text-[#12211b]' : 'bg-surface'}`}><Icone nom="son" t={24} /></button>}</div></header>
    <main className={`mx-auto w-full flex-1 px-[max(20px,var(--cotes))] pb-[230px] couche:pb-[110px]! pt-3 couche:max-w-[1000px]! ${large && montre ? 'grid max-w-[1180px] grid-cols-[1fr_360px] items-start gap-12' : 'max-w-3xl'}`}>
      <AnimatePresence mode="wait" initial={false}><motion.div key={k} initial={{ opacity: 0, x: 70 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -70 }} transition={{ duration: .22, ease: [.2, .8, .2, 1] }} className={s?.scenes.length ? 'couche:relative couche:min-h-[60svh] couche:pl-[41%] couche:[&>*:first-child]:absolute couche:[&>*:first-child]:left-0 couche:[&>*:first-child]:w-[38%] couche:[&>*:nth-child(2)]:mt-0!' : undefined}>
        {k === 0 && <Avant r={r} allume={allume} personnes={personnes} menu={menu} />}
        {s && <>
          {s.scenes.length > 0 && <Vignettes key={autre === k ? "b" : "a"} l={s.scenes} texte={s.texte} ouvrir={ouvrir} />}
          {s.plat && <p className="mt-5 text-lg"><strong className="mr-2 inline-block rounded-full bg-white px-3 py-0.5 text-[#12211b]">{s.role}</strong>{s.plat}</p>}<p className={`${s.plat ? 'mt-3' : 'mt-5'} font-semibold text-doux`}>Étape {k} sur {N}{s.heure && `, vers ${s.heure.replace(':', ' h ')}`}</p>{!r.perso && <h1 className="mt-1 text-[clamp(38px,10vw,72px)]">{s.titre}</h1>}
          {brut!.autrement && <div role="group" aria-label="Méthode" className="mt-4 grid w-full max-w-md grid-cols-2 rounded-full bg-surface p-1">{[brut!.methode!, brut!.autrement.nom].map((x, j) => { const a = (autre === k) === !!j; return <button key={x} aria-pressed={a} onClick={() => setAutre(j ? k : undefined)} className={`min-h-12 rounded-full px-2 text-[15.5px] font-semibold min-[420px]:text-lg ${a ? 'bg-white text-[#12211b]' : ''}`}>{j ? `ou ${x.toLowerCase()}` : x}</button> })}</div>}
          {techs.length > 0 ? <Astuce key="geste" id="geste" className="mt-4">Touche un mot souligné pour voir comment faire le geste.</Astuce> : parle && k > 1 && <Astuce key="voix" id="voix" className="mt-4">Mains prises ? Le haut-parleur, en haut, lit les étapes.</Astuce>}
          <p className="mt-4 text-[22px] leading-[1.45] min-[700px]:text-[28px] couche:text-[21px]! couche:mt-2!"><Phrase fort="font-bold text-menthe" morceaux={composer(s.texte, ings, s.facteur ?? c.facteur)} ouvrir={ouvrir} /></p>
          {Object.entries(s.astuces ?? {}).filter(([a]) => e.equipement.includes(a as never)).map(([a, t]) => <p key={a} className="mt-4 rounded-xl bg-surface p-4 text-lg"><strong >Avec {nomEquip(a)}.</strong> {t}</p>)}
          {s.geste === 'four' && s.minuteur && (s.moule ?? c.moule) && <p className="mt-4 text-lg"><strong>Moule :</strong> {s.moule ?? c.moule}.</p>}
          {s.minuteur && (c.surveiller || s.prevu) && (s.geste === 'poele' || s.geste === 'four') && <p className="mt-4 text-lg text-doux">Durée prévue pour {s.prevu ?? r.portions} personnes : surveille la cuisson.</p>}
          {s.minuteur && <Chrono key={s.nomMinuteur} id={autre === k ? `${r.id}-${k}-b` : `${r.id}-${k}`} nom={s.nomMinuteur!} recette={r.id} secondes={s.minuteur} />}
        </>}
        {k === N + 1 && <Fin r={r} c={c.ingredients} menu={menu} />}
      </motion.div></AnimatePresence>
      {large && montre && <aside aria-label="Comment faire ce geste" className="sticky top-[88px] rounded-[30px] bg-surface p-5">{techs.length > 1 && <div className="mb-4 flex flex-wrap gap-2">{techs.map(t => <button key={t.id} aria-pressed={t === montre} onClick={() => setCote(t)} className={`min-h-11 rounded-full px-4 font-semibold ${t === montre ? 'bg-white text-[#12211b]' : 'bg-surface'}`}>{t.nom}</button>)}</div>}<Explication key={montre.id} t={montre} /></aside>}
      <Feuille titre={tech?.nom ?? ''} ouvert={!!tech} fermer={() => setTech(undefined)}>{tech && <Explication t={tech} titre={false} />}</Feuille>
    </main>
    {k <= N && <div className="fixed inset-x-0 bottom-0 z-30 bg-fond px-[max(16px,var(--cotes))] pb-[calc(12px+env(safe-area-inset-bottom))] pt-3 couche:pt-1.5! couche:pb-[calc(6px+env(safe-area-inset-bottom))]!"><div className="mx-auto flex max-w-3xl gap-3">{k > 0 && <Bouton genre="contour" className="!min-h-14 couche:min-h-12! flex-1" onClick={() => va(k - 1)}><Icone nom="retour" t={20} />Avant</Bouton>}<Bouton className="!min-h-14 couche:min-h-12! flex-[1.8] text-lg" onClick={() => va(k + 1)}>{k === 0 ? 'Commencer' : k === N ? 'C’est cuisiné' : 'Suivant'}{k > 0 && k < N && <Icone nom="suivant" t={20} />}</Bouton></div></div>}
  </div>
}
function Avant({ r, allume, personnes, menu }: { r: Recette; allume?: boolean; personnes: number; menu?: Choix[] }) {
  const heure = useEtat().menu.heure.replace(':', ' h ')
  const c = calculer(r, personnes), [pris, setPris] = useState<string[]>([])
  const premierFour = r.etapes.findIndex(s => s.four) + 1
  return <>{menu ? <Trois l={menu} /> : <Photo r={r} taille="grande" charge="eager" className="aspect-[16/9] w-full rounded-2xl" />}<h1 className="mt-5 text-[32px] font-extrabold">Sors tes ingrédients</h1><p className="mt-1 text-lg text-doux">Pour {personnes} personne{personnes > 1 ? 's' : ''}{menu ? `, à table à ${heure}` : ''}.</p>
    <ul className="mt-4 grid gap-2 min-[700px]:grid-cols-2">{c.ingredients.map(i => { const p = pris.includes(i.id); return <li key={i.id}><button aria-pressed={p} onClick={() => setPris(bascule(pris, i.id))} className={`flex min-h-14 w-full items-center gap-3 rounded-xl px-4 text-left text-lg ${p ? 'bg-basilic-clair line-through opacity-70' : 'bg-surface'}`}><span aria-hidden="true"><Emo c={INGREDIENTS[i.id].emoji} /></span>{phrase(i)}</button></li> })}</ul>
    <div className="mt-5 space-y-3 text-lg">{c.moule && <p><strong>Moule :</strong> {c.moule}.</p>}{premierFour > 0 && <p><strong>Four :</strong> à préchauffer à {r.etapes[premierFour - 1].four} °C, à l’étape {premierFour}.</p>}{c.notes.map(n => <p key={n} className="text-doux">{n}</p>)}{r.securite && <p className="rounded-[20px] bg-alerte-clair p-4 text-[#12211b]"><strong className="text-alerte">Sécurité.</strong> {r.securite}</p>}
      <div className="space-y-2"><p className="rounded-xl bg-surface p-4"><strong>Minuteurs : le plus sûr est de garder Kifrigo à l’écran.</strong> {allume === false ? 'Cet appareil ne permet pas de garder l’écran allumé : règle sa mise en veille.' : 'L’écran reste allumé tout seul pendant que tu cuisines et tant qu’un minuteur tourne.'} Si tu quittes, le temps restant sera juste à ton retour.</p><ChoixAlarme /></div></div></>
}
function Chrono({ id, nom, recette, secondes }: { id: string; nom: string; recette: string; secondes: number }) {
  const m = useMinuteurs().find(x => x.id === id); useTic(!!m)
  if (!m) return <button onClick={() => lancer(id, nom, recette, secondes)} className="mt-6 flex min-h-[76px] w-full items-center justify-center gap-3 rounded-2xl bg-encre px-5 font-titre text-[26px] font-bold text-fond active:scale-[.98]"><Icone nom="horloge" t={28} />{secondes % 60 ? `Lancer ${horloge(secondes)}` : `Lancer ${duree(secondes / 60)}`}</button>
  const reste = resteDe(m), part = m.total ? reste / m.total : 0, C = 2 * Math.PI * 92
  return <div className={`mt-7 rounded-[30px] bg-[#12211b] p-6 text-center text-white ${m.sonne ? 'sonne' : ''}`}>
    <div className="relative mx-auto grid size-[230px] place-items-center"><svg viewBox="0 0 200 200" className="absolute inset-0 -rotate-90" aria-hidden="true" fill="none" strokeWidth="12" strokeLinecap="round"><circle cx="100" cy="100" r="92" stroke="rgb(255 255 255 / .16)" /><circle cx="100" cy="100" r="92" stroke="#a5e8c3" strokeDasharray={C} strokeDashoffset={C * (1 - part)} style={{ transition: 'stroke-dashoffset .5s linear' }} /></svg>
      <div><p data-minuteur={nom} role={m.sonne ? 'alert' : undefined} className="chiffre text-6xl">{horloge(reste)}</p><p className="mt-1">{m.sonne ? 'C’est prêt' : nom}</p></div></div>
    <div className="mt-4 flex justify-center gap-3">{!m.sonne && <button className="min-h-13 rounded-full bg-white/15 px-6 font-semibold" onClick={() => enPause(m) ? reprendre(id) : pause(id)}>{enPause(m) ? 'Reprendre' : 'Pause'}</button>}<button className={`min-h-13 rounded-full px-6 font-semibold ${m.sonne ? 'bg-[#12211b] text-white' : 'bg-white/15'}`} onClick={() => m.sonne ? arreter(id) : lancer(id, nom, recette, secondes)}>{m.sonne ? 'Arrêter l’alarme' : 'Recommencer'}</button></div></div>
}
const Trois = ({ l }: { l: Choix[] }) => <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${l.length}, 1fr)` }}>{l.map(x => <Photo key={x.role} r={x.r} taille="petite" charge="eager" className="aspect-[3/4] w-full rounded-2xl min-[700px]:aspect-[4/3]" />)}</div>
function Fin({ r, c, menu }: { r: Recette; menu?: Choix[]; c: ReturnType<typeof calculer>['ingredients'] }) {
  const e = useEtat(), [finis, setFinis] = useState<string[]>([])
  const cle = (id: string) => cleStock(e.stock, id)
  const concernes = c.filter(i => cle(i.id))
  const compte = (i: typeof c[number]) => { const s = e.stock[cle(i.id)!]; return s?.q !== undefined && s.u === i.u }
  const plat = menu || !estDouble(e, r.id) ? undefined : platChoisi(r.id, e), double = plat && conservation(plat).ok ? plat : undefined
  const sortir = () => { if (menu) { menu.forEach(m => cuisine(m.r.id)); remplacer('/menu') } else { cuisine(r.id); remplacer('/recette/' + r.id) } }
  return <>{menu ? <Trois l={menu} /> : <Photo r={r} taille="grande" charge="eager" className="aspect-[4/3] w-full rounded-2xl min-[700px]:aspect-[2/1]" />}<h1 className="mt-5 text-[38px] font-extrabold">Bon appétit !</h1>
    {double && <div className="mt-4 rounded-[24px] bg-surface p-5"><h2 className="text-[24px]">Pour demain midi</h2><Consignes p={double} className="mt-3 !text-lg" /></div>}
    {concernes.length ? <><p className="mt-2 text-lg">Coche ce qui est terminé, et Kifrigo met ta cuisine à jour.</p><ul className="mt-4 space-y-2">{concernes.map(i => { const s = e.stock[cle(i.id)!], auto = compte(i), reste = auto ? Math.max(0, +(s.q! - i.q).toFixed(2)) : 0; return <li key={i.id}><label className="flex min-h-14 items-center gap-3 rounded-xl bg-surface px-4 text-lg"><input type="checkbox" className="size-6 accent-[#db2b17]" checked={finis.includes(i.id) || (auto && !reste)} disabled={auto && !reste} onChange={() => setFinis(bascule(finis, i.id))} /><span className="flex-1">{court(i.id)}{auto && <span className="block text-base text-doux">{reste ? `Il restera ${quantite(reste, i.u)}` : 'Tout est utilisé'}</span>}</span><span className="text-base text-doux">terminé</span></label></li> })}</ul>
      <div className="mt-5 flex flex-wrap gap-3"><Bouton className="flex-1 !min-h-14 text-lg" onClick={() => { modifier(x => ({ stock: deduire(x.stock, c, finis) })); sortir() }}>Mettre à jour ma cuisine</Bouton><Bouton genre="contour" className="!min-h-14" onClick={sortir}>Ne rien changer</Bouton></div></>
      : <><p className="mb-5 mt-2 text-lg text-doux">Aucun de ces ingrédients n’était coché dans Ma cuisine : il n’y a rien à déduire.</p><Bouton onClick={sortir}>C’est fait</Bouton></>}</>
}
