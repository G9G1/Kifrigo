import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { INGREDIENTS, court, lienPlat, platParId, tempsTotal, tresGrande } from '../lib/donnees'
import { modifier, useEtat } from '../lib/etat'
import { ranger, retirerAnnulable } from '../lib/favoris'
import { demander } from './demande'
import { copier, texteIngredients } from '../lib/courses'
import { environ } from '../lib/quantites'
import { pourCombien } from '../lib/restes'
import { nettoyer, prevoir, sept } from '../lib/semaine'
import type { Plat, Recette } from '../lib/types'
import { aller } from './route'
import { Icone } from './Icones'
import { Emo } from './Emo'

export function Photo({ r, taille = 'petite', className = '', charge = 'lazy', style }: { r: Recette | Plat; taille?: 'petite' | 'grande' | 'immense' | 'ecran'; className?: string; charge?: 'lazy' | 'eager'; style?: CSSProperties }) {
  const [ko, setKo] = useState(false)
  if (ko || !r.photo) return <Affiche p={r as Plat} className={className} style={style} />
  return <img src={taille === 'ecran' ? tresGrande(r.photo) : r.photo[taille]} alt={r.nom} crossOrigin="anonymous" loading={charge} decoding="async" draggable={false} onError={() => setKo(true)} className={`object-cover ${className}`} style={{ background: r.teinte, objectPosition: r.photo.c === undefined ? undefined : `${r.photo.c}% 50%`, ...style }} />
}
// Places des aliments sur l'affiche : le principal au centre, les autres autour, coupés par le bord.
const PLACES = [{ l: 50, t: 44, s: 54 }, { l: 13, t: 20, s: 30 }, { l: 88, t: 24, s: 27 }, { l: 90, t: 66, s: 31 }, { l: 11, t: 68, s: 27 }]
const FADES = new Set(['sel', 'poivre', 'sucre', 'huile-olive', 'huile-neutre', 'farine', 'levure-chimique', 'sucre-vanille', 'laurier', 'bouillon'])
/** Affiche dessinée avec les aliments du plat, quand la photo ne peut pas se charger. */
export function Affiche({ p, className = '', style }: { p: Plat; className?: string; style?: CSSProperties }) {
  const vus = new Set<string>()
  const emojis = [...p.principal, ...p.ingredients.map(i => i.id).filter(i => !FADES.has(i))].map(i => INGREDIENTS[i].emoji).filter(e => e && !vus.has(e) && vus.add(e)).slice(0, 5)
  return <div role="img" aria-label={p.nom} className={`relative overflow-hidden [container-type:size] ${className}`} style={{ background: `radial-gradient(circle at 50% 42%, color-mix(in oklab, ${p.teinte}, #ffb020 38%), ${p.teinte} 72%)`, ...style }}>
    {emojis.map((x, i) => <span key={x} aria-hidden="true" className="absolute -translate-x-1/2 -translate-y-1/2 leading-none" style={{ left: PLACES[i].l + '%', top: PLACES[i].t + '%', fontSize: `min(${PLACES[i].s}cqw, ${PLACES[i].s}cqh)` }}><span className="flotte block" style={{ animationDelay: `${-i * 1.7}s` }}><Emo c={x} /></span></span>)}
  </div>
}
export const Visuel = ({ p, taille, ...o }: { p: Plat; taille?: 'petite' | 'grande' | 'immense' | 'ecran'; className?: string; charge?: 'lazy' | 'eager'; style?: CSSProperties }) => <Photo r={p} taille={taille} {...o} />
export const PastilleVideo = ({ className = '' }: { className?: string }) => <span className={`inline-flex items-center gap-1 rounded-full bg-black/60 py-1 pl-1.5 pr-2.5 text-xs font-semibold text-white ${className}`}><Icone nom="lecture" t={13} plein />Vidéo</span>

/** Un cœur plein se retire d'un toucher. Avec `classer` (page Favoris), il ouvre les catégories. */
export function CoeurBouton({ id, nom, classer, className = '' }: { id: string; nom: string; classer?: boolean; className?: string }) {
  const aime = useEtat().aimes.includes(id), avis = useAvis(), enlever = aime && !classer
  return <motion.button whileTap={{ scale: .8 }} aria-pressed={aime} aria-haspopup={enlever ? undefined : 'dialog'} aria-label={enlever ? `Retirer ${nom} des favoris` : aime ? `${nom} est en favori : changer de catégorie ou retirer` : `Mettre ${nom} en favori`} onClick={e => { e.stopPropagation(); if (enlever) return avis('Retiré des favoris', retirerAnnulable(id)); if (!aime) ranger(id); demander(id) }} className={`grid size-11 place-items-center rounded-full ${aime ? 'bg-white text-[#db2b17]' : 'bg-black/45 text-white'} ${className}`}>
    <motion.span key={String(aime)} initial={aime ? { scale: .3, rotate: -25 } : false} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 520, damping: 14 }}><Icone nom="coeur" t={22} plein={aime} /></motion.span></motion.button>
}
export const basculerCourse = (id: string) => modifier(s => ({ courses: s.courses.some(c => c.id === id) ? s.courses.filter(c => c.id !== id) : [...s.courses, { id, personnes: pourCombien(s, id) }] }))
function PanierBouton({ p }: { p: Plat }) {
  const a = useEtat().courses.some(c => c.id === p.id)
  return <motion.button whileTap={{ scale: .8 }} aria-pressed={a} aria-label={a ? `Enlever ${p.nom} des courses` : `Mettre ${p.nom} dans les courses`} onClick={() => basculerCourse(p.id)} className={`absolute left-2 top-2 grid size-11 place-items-center rounded-full ${a ? 'bg-menthe text-[#12211b]' : 'bg-black/45 text-white'}`}><Icone nom={a ? 'coche' : 'panier'} t={22} /></motion.button>
}
/** Courses, semaine, copie, partage : les gestes du quotidien, sur une seule ligne. Le cœur est en haut de la photo. */
export function Actions({ p }: { p: Plat }) {
  const e = useEtat(), avis = useAvis(), dans = e.courses.some(c => c.id === p.id), [jour, setJour] = useState(false), [plus, setPlus] = useState(false), jours = sept(), s = nettoyer(e.semaine, jours), prevu = jours.find(j => s[j.cle] === p.id)
  const b = 'flex min-h-[74px] flex-col items-center justify-center gap-1.5 rounded-[20px] px-1 text-center text-[13.5px] font-semibold leading-tight transition active:scale-95'
  const mettre = (cle: string, nom: string) => { const avant = e.semaine, enlever = s[cle] === p.id; const d = e.doubles; modifier(x => prevoir(x, cle, enlever ? undefined : p.id)); setJour(false); avis(enlever ? 'Enlevé de la semaine' : `Prévu : ${nom.toLowerCase()}`, () => modifier(() => ({ semaine: avant, doubles: d }))) }
  return <div className="grid grid-cols-3 gap-2 min-[500px]:max-w-lg">
    <button aria-pressed={dans} onClick={() => { basculerCourse(p.id); if (!dans) avis('Ajouté aux courses', () => modifier(s => ({ courses: s.courses.filter(c => c.id !== p.id) }))) }} className={`${b} ${dans ? 'bg-menthe text-[#12211b]' : 'bg-surface'}`}><Icone nom={dans ? 'coche' : 'panier'} t={25} />{dans ? 'Dans la liste' : 'Courses'}</button>
    <button aria-pressed={!!prevu} onClick={() => setJour(true)} className={`${b} ${prevu ? 'bg-menthe text-[#12211b]' : 'bg-surface'}`}><Icone nom="semaine" t={25} />{prevu ? prevu.nom : 'Prévoir'}</button>
    <button aria-haspopup="dialog" onClick={() => setPlus(true)} className={`${b} bg-surface`}><Icone nom="points" t={25} />Plus</button>
    <Feuille titre="Avec cette recette" ouvert={plus} fermer={() => setPlus(false)}><div className="space-y-2">
      <button onClick={async () => { setPlus(false); avis(await copier(texteIngredients(p, pourCombien(e, p.id))) ? 'Ingrédients copiés' : 'La copie n’a pas marché') }} className="flex min-h-16 w-full items-center gap-4 rounded-[20px] bg-surface px-5 text-left text-lg font-semibold transition-transform active:scale-[.98]"><Icone nom="copier" t={25} />Copier les ingrédients</button>
      <button onClick={async () => { setPlus(false); const perso = p.recette?.perso, url = `${location.origin}${location.pathname}#${lienPlat(p)}`, texte = perso ? texteIngredients(p, e.personnes) + '\n\n' + p.recette!.etapes.map((x, k) => `${k + 1}. ${x.texte}`).join('\n') : p.nom; try { if (navigator.share) { await navigator.share(perso ? { title: p.nom, text: texte } : { title: p.nom, text: p.nom, url }); return } } catch (x) { if ((x as Error).name === 'AbortError') return } avis(await copier(perso ? texte : url) ? perso ? 'Recette copiée' : 'Lien copié' : 'La copie n’a pas marché') }} className="flex min-h-16 w-full items-center gap-4 rounded-[20px] bg-surface px-5 text-left text-lg font-semibold transition-transform active:scale-[.98]"><Icone nom="partage" t={25} />Partager la recette</button>
      {p.recette && !p.recette.perso && p.type !== 'gouter' && <button onClick={() => { modifier(s => ({ menu: { ...s.menu, [p.type]: p.id } })); aller('/menu') }} className="flex min-h-16 w-full items-center gap-4 rounded-[20px] bg-surface px-5 text-left text-lg font-semibold transition-transform active:scale-[.98]"><Icone nom="menu" t={25} />En faire un menu complet</button>}
    </div></Feuille>
    <Feuille titre="Quel soir ?" ouvert={jour} fermer={() => setJour(false)}><ul className="space-y-2">{jours.map(j => { const q = s[j.cle] ? platParId(s[j.cle]) : undefined, ici = q?.id === p.id; return <li key={j.cle}><button aria-pressed={ici} onClick={() => mettre(j.cle, j.nom)} className={`flex min-h-16 w-full items-center gap-3 rounded-[20px] px-5 py-2 text-left ${ici ? 'bg-menthe text-[#12211b]' : 'bg-surface'}`}><span className="flex-1"><strong className="text-lg">{j.nom}</strong><span className="ml-2 text-doux">{j.date}</span><span className="block text-sm text-doux">{ici ? 'Touche pour l’enlever' : q ? `Remplace : ${q.nom}` : 'Rien de prévu'}</span></span><Icone nom={ici ? 'coche' : 'plus'} /></button></li> })}</ul></Feuille>
  </div>
}
export function Carte({ p, detail, bon, panier, classer, forme = 'aspect-square' }: { p: Plat; detail?: string; bon?: boolean; panier?: boolean; classer?: boolean; forme?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  return (
    <div className="relative w-full">
      <a href={'#' + lienPlat(p)} draggable={false} onClick={e => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); aller(lienPlat(p), ref.current) }} className="group block w-full text-left">
        <div ref={ref} className={`relative w-full overflow-hidden rounded-[22px] ${forme}`}><Visuel p={p} className="absolute inset-0 h-full w-full transition-transform duration-500 group-active:scale-105 min-[900px]:group-hover:scale-105" />{p.tiktok && !p.recette?.sources && <PastilleVideo className="absolute bottom-2.5 left-2.5" />}</div>
        <span className="mt-2.5 block font-titre text-[17px] font-bold leading-[1.08] [font-stretch:84%]">{p.nom}</span>
        <span className={`mt-1 block text-sm ${bon ? 'font-semibold text-basilic' : 'text-doux'}`}>{detail ?? (p.recette ? tempsTotal(p.recette) ? environ(tempsTotal(p.recette)) : 'Ta recette' : `par @${p.tiktok!.auteur}`)}</span>
      </a>
      <CoeurBouton id={p.id} nom={p.nom} classer={classer} className="absolute right-2 top-2" />
      {panier && <PanierBouton p={p} />}
    </div>
  )
}
export function Bouton({ children, onClick, genre = 'plein', className = '', disabled }: { children: ReactNode; onClick?: () => void; genre?: 'plein' | 'contour'; className?: string; disabled?: boolean }) {
  const g = { plein: 'bg-tomate text-sur font-bold', contour: 'bg-surface font-semibold' }[genre]
  return <button disabled={disabled} onClick={onClick} className={`inline-flex min-h-13 items-center justify-center gap-2 rounded-full px-6 transition-transform active:scale-95 disabled:opacity-45 ${g} ${className}`}>{children}</button>
}
export function Rond({ nom, label, onClick, className = '' }: { nom: string; label: string; onClick: () => void; className?: string }) {
  return <button aria-label={label} onClick={onClick} className={`grid size-12 shrink-0 place-items-center rounded-full transition-transform active:scale-90 ${className}`}><Icone nom={nom} /></button>
}
export function Puce({ actif, onClick, children, danger, className = '' }: { actif: boolean; onClick: () => void; children: ReactNode; danger?: boolean; className?: string }) {
  return <button aria-pressed={actif} onClick={onClick} className={`inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full px-4 font-medium transition active:scale-95 ${actif ? danger ? 'bg-alerte-clair text-alerte' : 'bg-encre text-fond' : 'bg-surface'} ${className}`}>{children}</button>
}
/** Une case d'aliment qui réagit au toucher. */
export function Aliment({ id, emoji, nom, actif, onClick, detail }: { id: string; emoji: string; nom: string; actif: boolean; onClick: () => void; detail?: string }) {
  return (
    <button data-aliment={id} aria-pressed={actif} onClick={onClick} className={`relative flex min-h-[104px] flex-col items-center justify-center gap-1.5 rounded-[20px] px-1.5 py-2.5 text-center transition-colors duration-200 ${actif ? 'bg-menthe text-[#12211b]' : 'bg-surface'}`}>
      <motion.span className="text-[36px] leading-none" aria-hidden="true" initial={false} animate={actif ? { scale: [1, 1.45, 1.15], rotate: [0, -16, -6] } : { scale: 1, rotate: 0 }} transition={{ duration: .38 }}><Emo c={emoji} /></motion.span>
      <span className="block text-[13px] font-semibold leading-tight first-letter:uppercase">{nom}</span>
      {detail && <span className="text-xs leading-none opacity-80">{detail}</span>}
    </button>
  )
}
export const Chercher = ({ valeur, changer, texte, auto }: { valeur: string; changer: (v: string) => void; texte: string; auto?: boolean }) => (
  <label className="flex h-13 min-w-0 flex-1 items-center gap-2.5 rounded-full bg-surface px-4"><Icone nom="loupe" t={20} className="shrink-0" /><span className="sr-only">{texte}</span><input type="search" autoFocus={auto} value={valeur} onChange={x => changer(x.target.value)} placeholder={texte} className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-doux" /></label>)
export function Feuille({ titre, ouvert, fermer, children }: { titre: string; ouvert: boolean; fermer: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { const d = ref.current!; if (ouvert && !d.open) d.showModal(); if (!ouvert && d.open) d.close() }, [ouvert])
  return (
    <dialog ref={ref} onClose={fermer} onClick={e => { if (e.target === ref.current) fermer() }} aria-label={titre}
      className="mx-auto mb-0 mt-auto max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-t-[30px] bg-fond p-0 text-encre backdrop:bg-[#12211b]/70 min-[900px]:my-auto min-[900px]:rounded-[30px]">
      {ouvert && <motion.div initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 380, damping: 34 }} className="px-5 pb-[calc(24px+env(safe-area-inset-bottom))]">
        <div className="sticky top-0 z-10 -mx-5 flex items-center justify-between gap-3 bg-fond px-5 py-4"><h2 className="text-[26px]">{titre}</h2><Rond nom="croix" label="Fermer" onClick={fermer} className="bg-surface" /></div>
        {children}
      </motion.div>}
    </dialog>
  )
}
/** Un nombre qui roule quand il change. */
export const Roule = ({ children, sens = 1 }: { children: string; sens?: number }) => <span className="inline-grid overflow-clip align-bottom"><AnimatePresence initial={false} mode="popLayout"><motion.span key={children} initial={{ y: `${sens * 100}%`, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: `${sens * -100}%`, opacity: 0 }} transition={{ type: 'spring', stiffness: 420, damping: 32 }}>{children}</motion.span></AnimatePresence></span>
export function Compteur({ n, changer, min = 1, max = 12, unite }: { n: number; changer: (n: number) => void; min?: number; max?: number; unite: string }) {
  const [sens, setSens] = useState(1), va = (x: number) => { setSens(x > n ? 1 : -1); changer(x) }
  const b = 'grid size-12 place-items-center rounded-full bg-encre text-fond transition-transform active:scale-90 disabled:opacity-30'
  return (
    <div className="flex items-center gap-1" role="group" aria-label={unite}>
      <button aria-label="Moins" disabled={n <= min} onClick={() => va(n - 1)} className={b}><Icone nom="moins" /></button>
      <span className="chiffre min-w-[124px] text-center text-xl" aria-live="polite"><Roule sens={sens}>{String(n)}</Roule> {unite}{n > 1 ? 's' : ''}</span>
      <button aria-label="Plus" disabled={n >= max} onClick={() => va(n + 1)} className={b}><Icone nom="plus" /></button>
    </div>
  )
}
type Avis = { texte: string; annuler?: () => void; cle: number }
const Ctx = createContext<(texte: string, annuler?: () => void) => void>(() => {})
export const useAvis = () => useContext(Ctx)
export function Avis({ children }: { children: ReactNode }) {
  const [a, setA] = useState<Avis>()
  useEffect(() => { if (!a) return; const t = setTimeout(() => setA(undefined), a.annuler ? 5000 : 2200); return () => clearTimeout(t) }, [a])
  return <Ctx.Provider value={(texte, annuler) => setA({ texte, annuler, cle: Date.now() })}>{children}
    <div role="status" className="pointer-events-none fixed inset-x-4 top-[calc(12px+env(safe-area-inset-top))] z-50 flex justify-center"><AnimatePresence mode="wait">{a && <motion.div key={a.cle} initial={{ y: -70 }} animate={{ y: 0 }} exit={{ y: -90 }} transition={{ type: 'spring', stiffness: 420, damping: 32 }} className="pointer-events-auto flex min-h-13 items-center gap-2 whitespace-nowrap rounded-full bg-[#12211b] py-1 pl-5 pr-2 text-white dark:ring-1 dark:ring-white/25">{a.texte}{a.annuler ? <button onClick={() => { a.annuler!(); setA(undefined) }} className="min-h-11 rounded-full px-4 font-bold text-[#a5e8c3]">Annuler</button> : <span className="w-3" />}</motion.div>}</AnimatePresence></div></Ctx.Provider>
}
export const noms = (ids: string[]) => ids.map(court).join(', ')
