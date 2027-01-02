import { garderPourReprise, reprise } from '../lib/version'
import { useDeferredValue, useMemo, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { FAMILLES, INGREDIENTS, PLATS, RAYONS, TYPES, court, estType, platParId, sansPorc, sansViande, tempsTotal, beaute, lesPlusBelles, nouveau, varier } from '../lib/donnees'
import { bascule, disponibles, modifier, useEtat } from '../lib/etat'
import { autourDe, contient, manquants, melanger, parIngredients, plusProches, proposables } from '../lib/filtres'
import { FACONS, chercher, chercherDedans, compter, estFacon } from '../lib/chercher'
import { apportsDe, leger, proteine } from '../lib/nutrition'
import { ToutesLesPhotos } from '../ui/Photos'
import { airfryer } from '../lib/airfryer'
import { pourCombien } from '../lib/restes'
import { FAMILLES_PLATS, familleDe, ranger, rubriqueDe } from '../lib/rubriques'
import { deSaison, nomMois } from '../lib/saison'
import { normaliser } from '../lib/liste-libre'
import type { Plat, TypeRecette } from '../lib/types'
import { creer, ideesPour } from '../lib/favoris'
import { NouvelleCategorie, ReglerCategorie } from '../ui/Favoris'
import { Aliment, Bouton, Carte, Chercher, Feuille, Puce, noms } from '../ui/Commun'
import { Roue } from '../ui/Aide'
import { Icone } from '../ui/Icones'
import { aller, remplacer, useRoute } from '../ui/route'
import { Emo } from '../ui/Emo'

interface Envie { type?: TypeRecette; autour?: string; avec: string[]; texte: string; facon?: string; famille?: string; minutes?: number; vege?: boolean; porc?: boolean; peu?: boolean; sansFour?: boolean; air?: boolean; prot?: boolean; leger?: boolean; neuf?: boolean; montre: number }
/** « Peu d'ingrédients » : sel, poivre et huile compris. */
const PEU = 6
const COCHES: ['neuf' | 'peu' | 'sansFour' | 'air' | 'prot' | 'leger', string][] = [['neuf', 'Nouveautés'], ['peu', `${PEU} ingrédients au plus`], ['sansFour', 'Sans four'], ['air', 'Airfryer'], ['prot', 'Riche en protéines'], ['leger', 'Léger']]
const VIDE: Envie = { avec: [], texte: '', montre: 24 }
// Gardée en mémoire pour retrouver sa recherche en revenant d'une recette.
let memoire: Envie = { ...VIDE, ...reprise<Envie>() }
garderPourReprise(() => memoire)
const UN: Record<TypeRecette, string> = { entree: 'une entrée', plat: 'un plat', dessert: 'un dessert', gouter: 'un goûter' }
const ALIMENTS = [...Object.entries(FAMILLES).map(([id, f]) => ({ id, nom: f.nom, emoji: f.emoji, rayon: f.rayon, mots: [normaliser(f.nom), id] })), ...Object.entries(INGREDIENTS).map(([id, i]) => ({ id, nom: court(id), emoji: i.emoji, rayon: i.rayon, mots: [i.nom, i.pluriel, ...i.synonymes].map(normaliser) }))]
const seul = (id: string) => FAMILLES[id] ? FAMILLES[id].nom.replace(/ \(.*/, '') : court(id).toLowerCase()
const emoji = (id: string) => FAMILLES[id]?.emoji ?? INGREDIENTS[id].emoji
const grille = 'grid grid-cols-2 gap-x-3.5 gap-y-7 min-[640px]:grid-cols-3 min-[1000px]:grid-cols-4 min-[1300px]:grid-cols-5 min-[900px]:gap-x-6 min-[900px]:gap-y-10'
const ENVIES = [...new Set([...deSaison().slice(0, 8), 'poulet', 'saumon', 'pates', 'crevettes', 'boeuf', 'pomme-de-terre', 'thon-en-boite', 'chocolat', 'courgette', 'bananes', 'oeuf', 'fraises', 'nouilles', 'pois-chiches', 'epinards'])]

/** Ouvre la page Recettes déjà réglée sur un type. */
let deLAccueil = false
/** La barre du bas rouvre une recherche neuve si le type venait d'un raccourci de l'accueil. */
export const recommencer = () => { if (deLAccueil) { memoire = VIDE; deLAccueil = false } }
export const voirType = (type: TypeRecette, facon?: string, famille?: string) => { deLAccueil = true; memoire = { ...VIDE, type, facon, famille }; aller('/recettes') }
export const voirNouveautes = () => { deLAccueil = true; memoire = { ...VIDE, neuf: true }; aller('/recettes') }
export function Recettes() {
  const e = useEtat(), stock = useRoute() === '/recettes/stock'
  const [v, setV] = useState(memoire), [choix, setChoix] = useState<'type' | 'autour' | 'avec' | 'filtres'>()
  const poser = (x: Partial<Envie>) => { memoire = { ...memoire, montre: 24, ...x }; setV(memoire) }
  const base = useMemo(() => proposables(PLATS, e).filter(p => estType(p, v.type) && (!v.famille || v.type !== 'plat' || familleDe(p) === v.famille) && (!v.minutes || (p.recette && tempsTotal(p.recette) > 0 && tempsTotal(p.recette) <= v.minutes)) && (!v.vege || sansViande(p)) && (!v.porc || sansPorc(p)) && (!v.peu || (!!p.recette && !p.recette.perso && p.ingredients.length <= PEU)) && (!v.sansFour || (!!p.recette && !p.equipement.some(g => g.includes('four') && !g.includes('plaques') && !g.includes('micro-ondes')))) && (!v.air || airfryer(p)) && (!v.prot || proteine(p)) && (!v.leger || leger(p)) && (!v.neuf || nouveau(p))), [e, v.type, v.famille, v.minutes, v.vege, v.porc, v.peu, v.sansFour, v.air, v.prot, v.leger, v.neuf])
  const dispo = disponibles(e), nbAutour = useMemo(() => compter(base, 'principal'), [base])
  const texte = useDeferredValue(v.texte)
  const rang = (p: Plat) => p.recette?.perso ? -1 : p.recette?.basique && (v.autour || v.avec.length) ? -.5 : 5 - beaute(p)
  const tri = (l: Plat[]) => { if (stock) { const m = new Map(l.map(p => [p.id, manquants(p, dispo).length])); return [...l].sort((a, b) => m.get(a.id)! - m.get(b.id)! || rang(a) - rang(b)) } return texte ? l : varier(lesPlusBelles(v.autour || v.avec.length ? l : melanger(l, new Date().toDateString()), p => (v.type && p.type !== v.type ? -100 : 0) + (p.recette?.perso ? 60 : p.recette?.basique && (v.autour || v.avec.length) ? 30 : 0)), p => rubriqueDe(p, p.type)) }
  const { avant, aussi } = useMemo(() => {
    const avecTout = chercher(parIngredients(base, v.avec), texte)
    return { avant: tri(v.autour ? avecTout.filter(p => autourDe(p, v.autour!)) : avecTout), aussi: !v.autour ? tri(chercherDedans(parIngredients(base, v.avec), texte, avecTout)) : tri(avecTout.filter(p => !autourDe(p, v.autour!) && contient(p, v.autour!))) }
  }, [base, v.avec, v.autour, texte, stock, e.stock, e.basiques])
  // Un type choisi : ses rubriques, les mêmes qu'à l'accueil. Sinon, les façons de cuisiner.
  const facons = useMemo(() => v.type ? ranger(avant, v.type).map(([n, l]) => [n, l.length] as const) : FACONS.map(([n, r]) => [n, avant.filter(p => estFacon(n, r, p)).length] as const).filter(x => x[1] > 0), [avant, v.type])
  const facon = facons.some(f => f[0] === v.facon) ? v.facon : undefined, motif = FACONS.find(f => f[0] === facon)?.[1]
  const coeur = !facon ? avant : v.type ? avant.filter(p => rubriqueDe(p, v.type!) === facon) : avant.filter(p => estFacon(facon, motif!, p))
  const voulus = [...(v.autour ? [v.autour] : []), ...v.avec]
  const proches = !coeur.length && !aussi.length && voulus.length > 1 ? plusProches(base, voulus, 8) : []
  const n = coeur.length + (facon ? 0 : aussi.length)
  const actifs: [string, () => void][] = [...(v.type ? [[TYPES[v.type], () => poser({ type: undefined, famille: undefined, facon: undefined })]] : []), ...(stock ? [['Avec ce que j’ai', () => remplacer('/recettes')]] : []), ...(v.minutes ? [[`${v.minutes} min`, () => poser({ minutes: undefined })]] : []), ...(v.vege ? [['Sans viande', () => poser({ vege: false })]] : []), ...(v.porc ? [['Sans porc', () => poser({ porc: false })]] : []), ...COCHES.filter(c => v[c[0]]).map(([k, t]) => [t, () => poser({ [k]: undefined })]), ...(v.famille && v.type === 'plat' && !facon ? [[v.famille, () => poser({ famille: undefined })]] : []), ...(facon ? [[facon, () => poser({ facon: undefined })]] : [])] as [string, () => void][]
  const detail = (p: Plat) => { const a = v.prot || v.leger ? apportsDe(p) : undefined; if (a) return { detail: v.prot ? `${a.proteines} g de protéines, ${a.kcal} kcal` : `${a.kcal} kcal la part` }; if (!stock) return {}; const m = manquants(p, dispo); return { detail: !m.length ? 'Vous avez tout' : m.length <= 3 ? `Il manque : ${noms(m)}` : `Il manque ${m.length} ingrédients`, bon: !m.length } }
  const mot = 'inline-flex max-w-full items-baseline gap-1.5 rounded-[.3em] px-[.28em] py-[.04em] text-left leading-[1.08] transition-transform active:scale-95'
  // Un type choisi cache le reste : on le dit, et on l'enlève d'une touche.
  const ailleurs = useMemo(() => !v.type || (!texte && !voulus.length) ? 0 : chercher(parIngredients(proposables(PLATS, e).filter(p => !estType(p, v.type)), v.avec), texte).filter(p => !v.autour || autourDe(p, v.autour)).length, [e, v.type, v.avec, v.autour, texte])
  const recherche = encodeURIComponent(['recette', facon?.toLowerCase() ?? '', v.texte.trim(), v.type && v.type !== 'plat' ? TYPE_MOT[v.type] : '', ...voulus.map(seul)].filter(Boolean).join(' '))
  return <>
    <header className="bg-heros pb-6 pt-[calc(26px+env(safe-area-inset-top))] text-white min-[900px]:pb-10 min-[900px]:pt-14"><div className="mx-auto max-w-[1500px] px-[var(--marge)]">
      <Roue className="bg-white/15 text-white" /><h1 className="min-[900px]:max-w-[20ch] !leading-[1.28] text-[clamp(36px,9.6vw,68px)]">Je veux <button onClick={() => setChoix('type')} className={`${mot} bg-white text-[#12211b]`}><Mot>{v.type ? UN[v.type] : 'quelque chose'}</Mot></button> autour de <button onClick={() => setChoix('autour')} className={`${mot} ${v.autour ? 'bg-menthe text-[#12211b]' : 'bg-white text-[#12211b]'}`}><Mot dessin={v.autour ? emoji(v.autour) : undefined}>{v.autour ? seul(v.autour) : '… choisis'}</Mot></button>
        {v.avec.map(id => <span key={id}> + <button onClick={() => poser({ avec: v.avec.filter(x => x !== id) })} aria-label={`Retirer ${court(id)}`} className={`${mot} bg-white text-[#12211b]`}><Mot dessin={emoji(id)}>{seul(id)}</Mot><Icone nom="croix" t={18} className="self-center" /></button></span>)}{' '}
        <button onClick={() => setChoix('avec')} aria-label="Ajouter un aliment" className="inline-grid size-[1.15em] place-items-center rounded-full bg-tomate align-middle text-white transition-transform active:scale-90"><Icone nom="plus" /></button></h1>
    </div>
      <div className="mx-auto mt-6 max-w-[1500px] px-[var(--marge)] [&_label]:h-15 [&_label]:bg-white [&_label]:text-[#12211b] [&_input]:text-lg [&_input]:placeholder:text-[#12211b]/70"><div className="flex max-w-3xl"><Chercher valeur={v.texte} changer={t => poser({ texte: t })} texte="Une idée ? Gratin, wok, tarte aux figues…" /></div></div>
      {!v.autour && !v.texte && <div className="onglets mt-5" role="group" aria-label={`De saison en ${nomMois()}, et les classiques`}>{ENVIES.filter(id => nbAutour(id)).map(id => <button key={id} onClick={() => poser({ autour: id })} className="flex min-h-13 items-center gap-2 rounded-full bg-white/15 pl-2.5 pr-4 font-semibold transition-transform active:scale-95"><span aria-hidden="true" className="text-2xl"><Emo c={emoji(id)} /></span>{seul(id)}</button>)}</div>}
    </header>
    <div className="onglets sticky top-0 z-20 bg-fond py-3">
      <button aria-haspopup="dialog" onClick={() => setChoix('filtres')} className={`inline-flex min-h-12 items-center gap-2 rounded-full px-5 font-bold transition-transform active:scale-95 ${actifs.length ? 'bg-encre text-fond' : 'bg-surface'}`}><Icone nom="filtre" t={20} />Filtrer{actifs.length > 0 && <span className="grid h-6 min-w-6 place-items-center rounded-full bg-menthe px-1.5 text-sm text-[#12211b]">{actifs.length}</span>}</button>
      {actifs.map(([t, f]) => <button key={t} aria-label={`Enlever le filtre ${t}`} onClick={f} className="inline-flex min-h-12 items-center gap-1.5 whitespace-nowrap rounded-full bg-menthe pl-4 pr-3 font-semibold text-[#12211b] transition-transform active:scale-95">{t}<Icone nom="croix" t={16} /></button>)}
      {(voulus.length > 0 || v.texte || v.type || actifs.length > 0) && <button onClick={() => { poser(VIDE); if (stock) remplacer('/recettes') }} className="min-h-12 px-3 font-semibold underline underline-offset-4">Tout effacer</button>}
    </div>
    <div className="mx-auto max-w-[1500px] px-[var(--marge)] pt-3">
      <p className="mb-5 text-lg" aria-live="polite" data-compteur={n}><strong className="chiffre text-2xl">{n}</strong> recette{n > 1 ? 's' : ''}{stock && ', les plus faciles à faire avec votre cuisine d’abord'}</p>
      {ailleurs > 0 && <button data-ailleurs onClick={() => poser({ type: undefined, famille: undefined, facon: undefined })} className="mb-6 flex min-h-14 w-full items-center gap-3 rounded-[20px] bg-menthe px-5 py-3 text-left text-[#12211b] transition-transform active:scale-[.98] min-[700px]:max-w-xl"><span className="flex-1"><strong>Tu vois seulement : {TYPES[v.type!].toLowerCase()}.</strong> Il y a {ailleurs} autre{ailleurs > 1 ? 's' : ''} recette{ailleurs > 1 ? 's' : ''}.</span><span className="font-bold underline underline-offset-4">Tout voir</span></button>}
      {v.minutes && <p className="-mt-3 mb-5 text-doux">La durée des vidéos n’est pas connue : elles sont mises de côté.</p>}
      <Grille l={coeur.slice(0, v.montre)} detail={detail} />
      {coeur.length > v.montre && <Bouton genre="contour" className="mt-8 w-full" onClick={() => poser({ montre: v.montre + 24 })}>En voir {Math.min(24, coeur.length - v.montre)} de plus</Bouton>}
      {!facon && aussi.length > 0 && <section className={coeur.length ? 'mt-14' : ''}><h2 className="mb-5 text-[28px] min-[900px]:text-4xl">Il y en a aussi dedans</h2><Grille l={aussi.slice(0, 24)} detail={detail} /></section>}
      {!n && <p className="mb-8 max-w-prose text-lg">{voulus.length || v.texte ? `Kifrigo n’a pas encore de recette avec ${[v.texte.trim(), ...voulus.map(seul)].filter(Boolean).join(' et ')}. Les boutons plus bas en cherchent pour toi.` : 'Aucune recette ne passe ces filtres. Enlève-en un pour en revoir.'}</p>}
      {proches.length > 0 && <section><h2 className="mb-5 text-[28px]">Les plus proches</h2><div className={grille}>{proches.map(x => <Carte key={x.recette.id} p={x.recette} detail={`Sans : ${noms(x.absents)}`} />)}</div></section>}
      {(voulus.length > 0 || v.texte) && <section className="mt-14 rounded-[28px] bg-surface p-6"><h2 className="text-[26px]">Encore plus d’idées</h2><p className="mt-2 text-doux">Cette recherche s’ouvre hors de Kifrigo. Vos allergies n’y sont pas prises en compte.</p>
        <div className="mt-4 flex flex-wrap gap-3">{[['Chercher sur TikTok', `https://www.tiktok.com/search?q=${recherche}`], ['Chercher sur Google', `https://www.google.com/search?q=${recherche}`]].map(([t, u]) => <a key={t} href={u} target="_blank" rel="noreferrer" className="inline-flex min-h-13 items-center gap-2 rounded-full bg-encre px-5 font-bold text-fond">{t}<Icone nom="lien" t={18} /></a>)}</div></section>}
    </div>
    <Feuille titre="Filtrer" ouvert={choix === 'filtres'} fermer={() => setChoix(undefined)}>
      <div className="space-y-7">
        <Groupe nom="Avec quoi"><Puce actif={stock} onClick={() => remplacer(stock ? '/recettes' : '/recettes/stock')}>Avec ce que j’ai</Puce></Groupe>
        <Groupe nom="Temps">{[20, 30, 45].map(m => <Puce key={m} actif={v.minutes === m} onClick={() => poser({ minutes: v.minutes === m ? undefined : m })}>{m} min au plus</Puce>)}</Groupe>
        <Groupe nom="Simplicité et matériel">{COCHES.slice(0, 4).map(([k, t]) => <Puce key={k} actif={!!v[k]} onClick={() => poser({ [k]: !v[k] || undefined })}>{t}</Puce>)}</Groupe>
        <Groupe nom="Sport et équilibre">{COCHES.slice(4).map(([k, t]) => <Puce key={k} actif={!!v[k]} onClick={() => poser({ [k]: !v[k] || undefined })}>{t}</Puce>)}</Groupe>
        <Groupe nom="Régime"><Puce actif={!!v.vege} onClick={() => poser({ vege: !v.vege })}>Sans viande</Puce><Puce actif={!!v.porc} onClick={() => poser({ porc: !v.porc })}>Sans porc</Puce></Groupe>
        {v.type === 'plat' && <Groupe nom="Famille">{FAMILLES_PLATS.map(f => <Puce key={f} actif={v.famille === f} onClick={() => poser({ famille: v.famille === f ? undefined : f, facon: undefined })}>{f}</Puce>)}</Groupe>}
        {(v.type !== 'plat' || v.famille || facon) && facons.length > 1 && <Groupe nom="Genre">{facons.map(([f, k]) => <Puce key={f} actif={facon === f} onClick={() => poser({ facon: facon === f ? undefined : f })}>{f} <span className="opacity-70">{k}</span></Puce>)}</Groupe>}
      </div>
      <div className="sticky bottom-0 -mx-5 mt-6 bg-fond px-5 pt-3"><Bouton className="w-full" onClick={() => setChoix(undefined)}>Voir {n} recette{n > 1 ? 's' : ''}</Bouton></div></Feuille>
    <Feuille titre="Tu as envie de" ouvert={choix === 'type'} fermer={() => setChoix(undefined)}><div className="grid gap-2.5">{([undefined, 'entree', 'plat', 'dessert', 'gouter'] as (TypeRecette | undefined)[]).map(t => <button key={t ?? 'tout'} aria-pressed={v.type === t} onClick={() => { poser({ type: t, facon: undefined, famille: undefined }); setChoix(undefined) }} className={`min-h-16 rounded-[20px] px-5 text-left font-titre text-2xl font-bold ${v.type === t ? 'bg-menthe text-[#12211b]' : 'bg-surface'}`}>{t ? UN[t] : 'n’importe quoi'}</button>)}</div></Feuille>
    <Feuille titre="Aliment principal" ouvert={choix === 'autour'} fermer={() => setChoix(undefined)}><Choisir base={base} quoi="principal" actifs={v.autour ? [v.autour] : []} choisir={id => { poser({ autour: v.autour === id ? undefined : id, avec: v.avec.filter(x => x !== id) }); setChoix(undefined) }} /></Feuille>
    <Feuille titre="Avec aussi" ouvert={choix === 'avec'} fermer={() => setChoix(undefined)}><Choisir base={parIngredients(v.autour ? base.filter(p => contient(p, v.autour!)) : base, v.avec)} quoi="ingredients" actifs={v.avec} choisir={id => poser({ avec: bascule(v.avec, id) })} />
      <div className="sticky bottom-0 -mx-5 bg-fond px-5 pt-3"><Bouton className="w-full" onClick={() => setChoix(undefined)}>Voir {n} recette{n > 1 ? 's' : ''}</Bouton></div></Feuille>
  </>
}
const Groupe = ({ nom, children }: { nom: string; children: ReactNode }) => <section><h3 className="mb-3 text-xl">{nom}</h3><div className="flex flex-wrap gap-2">{children}</div></section>
const TYPE_MOT: Record<string, string> = { entree: 'entrée', dessert: 'dessert', gouter: 'goûter' }
const Mot = ({ children, dessin }: { children: string; dessin?: string }) => <span className="mot"><span key={children}>{dessin && <><Emo c={dessin} /> </>}{children}</span></span>
export const Grille = ({ l, detail }: { l: Plat[]; detail: (p: Plat) => { detail?: string; bon?: boolean; panier?: boolean; classer?: boolean } }) => <div className={grille}><AnimatePresence mode="popLayout" initial={false}>{l.map(p => <motion.div key={p.id} layout="position" initial={{ opacity: 0, scale: .85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .85, transition: { duration: .15 } }} transition={{ type: 'spring', stiffness: 380, damping: 34 }}><Carte p={p} {...detail(p)} /></motion.div>)}</AnimatePresence></div>
/** Tous les aliments : ceux qui donnent une recette d'abord, les autres par la recherche. */
function Choisir({ base, quoi, actifs, choisir }: { base: Plat[]; quoi: 'principal' | 'ingredients'; actifs: string[]; choisir: (id: string) => void }) {
  const [q, setQ] = useState(''), nq = useDeferredValue(normaliser(q))
  const nb = useMemo(() => { const c = compter(base, quoi); return new Map(ALIMENTS.map(a => [a.id, c(a.id)])) }, [base, actifs.join()])
  const tri = (l: typeof ALIMENTS) => [...l].sort((a, b) => nb.get(b.id)! - nb.get(a.id)!)
  const tuile = (a: typeof ALIMENTS[number]) => { const n = nb.get(a.id)!; return <Aliment key={a.id} id={a.id} emoji={a.emoji} nom={a.nom} actif={actifs.includes(a.id)} detail={n ? `${n} recette${n > 1 ? 's' : ''}` : 'à chercher'} onClick={() => choisir(a.id)} /> }
  const cases = (x: ReactNode) => <div className="grid grid-cols-[repeat(auto-fill,minmax(98px,1fr))] gap-2.5">{x}</div>
  const trouves = nq ? tri(ALIMENTS.filter(a => a.mots.some(m => m.includes(nq)))) : []
  return <>
    <div className="mb-5 flex"><Chercher valeur={q} changer={setQ} texte="Chercher parmi tous les aliments" /></div>
    {nq ? trouves.length ? cases(trouves.slice(0, 60).map(tuile)) : <p className="py-4 text-doux">Aucun aliment ne s’appelle « {q} ».</p>
      : RAYONS.map(r => { const l = tri(ALIMENTS.filter(a => a.rayon === r && ((nb.get(a.id)! > 0 && !INGREDIENTS[a.id]?.vaut) || actifs.includes(a.id)))); return l.length > 0 && <section key={r} className="mb-7"><h3 className="mb-3 text-xl">{r}</h3>{cases(l.map(tuile))}</section> })}
  </>
}
/** Les plats marqués d'un cœur, rangés par catégories. */
let volet = '', cherche = ''
export function Aimes() {
  const e = useEtat(), [choix, setChoix] = useState(volet), [nouvelle, setNouvelle] = useState(false), [regle, setRegle] = useState<string>()
  const voir = (c: string) => { volet = c; setChoix(c) }, [q, setQ] = useState(cherche), chercherLa = (t: string) => { cherche = t; setQ(t) }
  const faits = Object.entries(e.carnet).filter(([, c]) => c.fois).sort(([, a], [, b]) => (b.note ?? 0) - (a.note ?? 0) || (b.dernier ?? '').localeCompare(a.dernier ?? '')).map(([id]) => platParId(id)).filter(p => !!p)
  const perso = e.perso.map(p => platParId(p.id)).filter(p => !!p).reverse(), l = e.aimes.map(id => platParId(id)).filter(p => !!p).reverse(), ok = proposables(l, e)
  const dans = (c: string) => c === 'sans' ? ok.filter(p => !e.rangement[p.id]) : ok.filter(p => e.rangement[p.id] === c)
  const cat = e.categories.find(c => c.id === choix), sans = dans('sans'), actif = cat ? cat.id : choix === 'sans' && e.categories.length && sans.length ? 'sans' : choix === 'faits' && faits.length ? 'faits' : '', montre = chercher(actif === 'faits' ? faits : actif ? dans(actif) : ok, q)
  const avis = (p: Plat) => { const c = e.carnet[p.id]; return actif === 'faits' ? { panier: true, classer: true, detail: `${c.note ? '★'.repeat(c.note) + ' ' : ''}Cuisiné ${c.fois} fois` } : { panier: true, classer: true } }
  return <div className="mx-auto max-w-[1500px] px-[var(--marge)] pt-[calc(26px+env(safe-area-inset-top))] min-[900px]:pt-14">
    <Roue /><h1 className="text-[clamp(44px,12vw,96px)]">Vos favoris</h1>
    <button onClick={() => aller('/ajouter')} className="mt-5 flex w-full items-center gap-4 rounded-[24px] bg-heros p-4 pr-5 text-left text-white transition-transform active:scale-[.98] min-[700px]:max-w-xl"><span className="grid size-12 shrink-0 place-items-center rounded-full bg-menthe text-[#12211b]"><Icone nom="plus" t={26} /></span><span><span className="block text-lg font-bold">Ajouter ta recette</span><span className="block text-white/85">La tienne, ou une vidéo que tu veux refaire</span></span></button>
    <div role="group" aria-label="Catégories" className="mt-6 flex flex-wrap gap-2">
      {(e.categories.length > 0 || faits.length > 0) && <Puce actif={!actif} onClick={() => voir('')}>Tout ({ok.length})</Puce>}
      {e.categories.map(c => <Puce key={c.id} actif={actif === c.id} onClick={() => voir(c.id)}><span className="max-w-[200px] truncate">{c.nom}</span> ({dans(c.id).length})</Puce>)}
      {e.categories.length > 0 && sans.length > 0 && <Puce actif={actif === 'sans'} onClick={() => voir('sans')}>Sans catégorie ({sans.length})</Puce>}
      {faits.length > 0 && <Puce actif={actif === 'faits'} onClick={() => voir('faits')}><Icone nom="coche" t={18} />Déjà cuisinés ({faits.length})</Puce>}
      <Puce actif={false} onClick={() => setNouvelle(true)}><Icone nom="plus" t={18} />Créer une catégorie</Puce></div>
    {(q || ok.length > 4 || faits.length > 4) && <div className="mt-5 flex max-w-xl"><Chercher valeur={q} changer={chercherLa} texte="Chercher dans vos favoris" /></div>}
    {!q && !actif && perso.length > 0 && <section className="mt-9"><h2 className="mb-5 text-[30px]">Vos recettes</h2><Grille l={perso} detail={() => ({ panier: true, classer: true })} /></section>}
    {!q && !actif && perso.length > 0 && ok.length > 0 && <h2 className="mt-12 text-[30px]">Avec un cœur</h2>}
    {!q && (!actif || actif === 'faits') && <ToutesLesPhotos />}
    {cat && <div className="mt-8 flex items-center justify-between gap-3"><h2 className="min-w-0 text-[30px] [overflow-wrap:anywhere]">{cat.nom}</h2><button onClick={() => setRegle(cat.id)} className="min-h-11 shrink-0 font-semibold underline underline-offset-4">Modifier</button></div>}
    {montre.length > 0 && actif !== 'faits' && <div className="mt-6"><Bouton onClick={() => { modifier(s => ({ courses: [...s.courses, ...montre.filter(p => !s.courses.some(c => c.id === p.id)).map(p => ({ id: p.id, personnes: pourCombien(s, p.id) }))] })); aller('/courses') }}><Icone nom="panier" t={22} />Tout mettre dans les courses</Bouton><p className="mt-2 text-doux">Ou touche le panier d’un plat pour n’ajouter que lui.</p></div>}
    {montre.length ? <div className="mt-8"><Grille l={montre} detail={avis} /></div> : q ? <p className="mt-6 text-lg text-doux">Rien ne s’appelle « {q.trim()} » ici. <button onClick={() => chercherLa('')} className="min-h-11 font-semibold underline underline-offset-4">Effacer</button></p> : cat ? <p className="mt-4 max-w-prose text-lg text-doux">Aucun plat ici. Touche le cœur d’un plat et choisis « {cat.nom} ».</p> : <><p className="mb-6 mt-4 max-w-prose text-lg text-doux">Touche le cœur d’un plat qui vous fait envie : il vous attendra ici.</p><Bouton onClick={() => aller('/')}>Découvrir des plats</Bouton></>}
    {!actif && l.length > ok.length && <p className="mt-8 text-doux">{l.length - ok.length} autre(s) caché(s) par vos allergies, vos « jamais » ou votre matériel.</p>}
    <Feuille titre="Nouvelle catégorie" ouvert={nouvelle} fermer={() => setNouvelle(false)}>
      {ideesPour(e).length > 0 && <div className="mb-4 flex flex-wrap gap-2">{ideesPour(e).map(n => <Puce key={n} actif={false} onClick={() => { const c = creer(n)!; setNouvelle(false); voir(c.id) }}><Icone nom="plus" t={18} />{n}</Puce>)}</div>}
      <NouvelleCategorie choisir={c => { setNouvelle(false); voir(c) }} /></Feuille>
    <ReglerCategorie id={regle} fermer={() => setRegle(undefined)} supprimee={() => { setRegle(undefined); voir('') }} />
  </div>
}
