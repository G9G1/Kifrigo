import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useMotionValue, useTransform, type PanInfo } from 'motion/react'
import { INGREDIENTS, PLATS, accompagnement, estType, lienPlat, platParId, tempsTotal, beaute, bellePhoto, nouveau, tresGrande, varier } from '../lib/donnees'
import { datesParBase, disponibles, ecarter, ecartes, jourDe, reprendrePlat, useEtat } from '../lib/etat'
import { manquants, melanger, perime, proposables } from '../lib/filtres'
import { nettoyer } from '../lib/semaine'
import { environ } from '../lib/quantites'
import { envieDuMoment, saisonFroide } from '../lib/saison'
import { lignes } from '../lib/courses'
import type { Plat, TypeRecette } from '../lib/types'
import { ranger as mettreFavori, retirerAnnulable } from '../lib/favoris'
import { demander } from '../ui/demande'
import { Bouton, Carte, PastilleVideo, Puce, Visuel, noms, useAvis } from '../ui/Commun'
import { parFamille, ranger, rubriqueDe } from '../lib/rubriques'
import { Astuce, Roue } from '../ui/Aide'
import { CarteRestes } from '../ui/Restes'
import { voirNouveautes, voirType } from './Recettes'
import { compterPays } from '../lib/pays'
import { Drapeau, lesPlusFournis } from './Pays'
import { Defile } from '../ui/Defile'
import { Icone } from '../ui/Icones'
import { aller, mouvementActif } from '../ui/route'
import { textePeremption } from './Cuisine'
import { Emo } from '../ui/Emo'

const PAUSE_ENTRE = 7000
const heure = new Date().getHours()
/** Sur l'onglet Accueil, la grande photo suit l'heure. */
const MOMENT: TypeRecette = heure >= 14 && heure < 18 ? 'gouter' : 'plat'
const jour = () => new Date().toDateString()
// Retient où on en est quand on revient d'une recette.
type Onglet = 'tout' | TypeRecette
const memoire: { onglet: Onglet; i: number } = { onglet: 'tout', i: 0 }
const ONGLETS: [Onglet, string][] = [['tout', 'Accueil'], ['entree', 'Entrées'], ['plat', heure < 14 ? 'Ce midi' : 'Ce soir'], ['dessert', 'Desserts'], ['gouter', 'Goûters']]

/** Photos et vidéos alternées, pour qu'on ne voie pas deux affiches de suite tant qu'il reste des photos. */
function alterner(l: Plat[]) { const a = l.filter(p => p.recette), b = l.filter(p => !p.recette), r: Plat[] = []; while (a.length || b.length) { if (a.length) r.push(a.shift()!); if (b.length) r.push(b.shift()!) } return r }

const jolis = (a: { p: Plat }, b: { p: Plat }) => beaute(b.p) - beaute(a.p)
export function Accueil() {
  const e = useEtat(), [onglet, setOnglet] = useState<Onglet>(memoire.onglet)
  const changer = (o: Onglet) => { memoire.onglet = o; memoire.i = 0; setOnglet(o) }
  const tous = useMemo(() => melanger(PLATS, jour()), [])
  const ok = useMemo(() => proposables(tous, e, ecartes(e)), [tous, e.refus, e.allergies, e.jamais, e.equipement])
  const beaux = useMemo(() => ok.filter(bellePhoto), [ok])
  const dispo = disponibles(e), dates = datesParBase(e.stock), stocke = Object.keys(e.stock).length > 0
  const mq = useMemo(() => ok.map(p => ({ p, m: manquants(p, dispo) })), [ok, e.stock, e.basiques])
  const vite = ok.map(p => ({ p, d: perime(p, dates) })).filter(x => x.d.length).sort((a, b) => b.d.length - a.d.length || beaute(b.p) - beaute(a.p)).slice(0, 12)
  const frigo = useMemo(() => [...mq].filter(x => x.m.length <= 2).sort((a, b) => a.m.length - b.m.length || jolis(a, b)).slice(0, 18), [mq])
  const soirs = Object.keys(nettoyer(e.semaine)).length
  const surprise = () => { const l = beaux.filter(p => p.type === MOMENT && p.recette && !accompagnement(p)); if (l.length) aller(lienPlat(l[Math.floor(Math.random() * l.length)])) }
  const express = useMemo(() => beaux.filter(p => p.type === 'plat' && p.recette && !accompagnement(p) && tempsTotal(p.recette) <= 30).slice(0, 16), [beaux]), saison = useMemo(() => alterner(beaux.filter(p => p.type === 'plat' && envieDuMoment(p.nom))).slice(0, 18), [beaux])
  const cePlat = platParId(nettoyer(e.semaine)[jourDe()] ?? ''), acheter = useMemo(() => e.courses.length || e.ajouts.length ? lignes(e).filter(l => !l.deja && !l.pris).length : 0, [e])
  const nbMenu = (['entree', 'plat', 'dessert'] as const).filter(r => e.menu[r] && platParId(e.menu[r]!)).length
  const nbPays = useMemo(() => compterPays(ok), [ok])
  const afaire = e.afaire.map(c => platParId(c.id)).filter(p => !!p)
  const aimes = ok.filter(p => e.aimes.includes(p.id))
  const neufs = useMemo(() => { const l = beaux.filter(nouveau).filter(p => !accompagnement(p)).sort((a, b) => beaute(b) - beaute(a)).slice(0, 60); return varier(melanger(l, jour()), p => rubriqueDe(p, p.type)).slice(0, 16) }, [beaux])
  const vus = e.vus.map(platParId).filter(p => !!p).slice(0, 12)
  const refaire = ok.filter(p => (e.carnet[p.id]?.note ?? 0) >= 4 && e.carnet[p.id].fois && e.carnet[p.id].dernier !== jourDe()).slice(0, 12)
  return <>
    <Vedette key={'photo-' + onglet} ok={beaux} onglet={onglet} changer={changer} />
    {onglet === 'plat' ? <Familles key="liste-plat" l={ok} /> : onglet !== 'tout' ? <Rubriques key={'liste-' + onglet} l={ok} t={onglet} /> : <div className="space-y-14 pt-10 min-[900px]:space-y-20 min-[900px]:pt-16">
      <section className="px-[var(--marge)]">
        <Astuce id="accueil" className="mb-3">En haut, choisis entrées, plats, desserts ou goûters. Glisse la photo à droite pour la garder, à gauche pour passer.</Astuce>
        <CarteRestes />
        {cePlat && <div className="mb-3 flex items-stretch gap-4 rounded-[28px] bg-menthe p-3 text-[#12211b] min-[900px]:p-5">
          <button onClick={() => aller(lienPlat(cePlat))} aria-label={`Ouvrir ${cePlat.nom}`} className="relative w-[112px] shrink-0 overflow-hidden rounded-[20px] min-[900px]:w-[200px]"><Visuel p={cePlat} className="absolute inset-0 h-full w-full" /></button>
          <div className="min-w-0 flex-1 py-1"><p className="font-semibold">Prévu ce soir{cePlat.recette && tempsTotal(cePlat.recette) > 0 && `, ${environ(tempsTotal(cePlat.recette))}`}</p><h2 className="mt-1 text-[25px] !leading-none min-[900px]:text-5xl">{cePlat.nom}</h2>
            <button onClick={() => aller(cePlat.recette?.etapes.length || (cePlat.recette && !cePlat.recette.perso) ? `/cuisiner/${cePlat.id}` : lienPlat(cePlat))} className="mt-3 min-h-12 rounded-full bg-[#12211b] px-6 font-bold text-white transition-transform active:scale-95">Cuisiner</button></div></div>}
        {acheter > 0 && <button onClick={() => aller('/courses')} className="mb-3 flex min-h-16 w-full items-center gap-3 rounded-[24px] bg-surface px-5 text-left text-lg font-semibold transition-transform active:scale-[.98]"><Icone nom="panier" t={26} /><span className="flex-1">{acheter} chose{acheter > 1 ? 's' : ''} à acheter</span><Icone nom="suivant" t={22} /></button>}
        <button onClick={() => aller('/cuisine')} className="flex w-full items-center gap-4 rounded-[28px] bg-heros p-5 text-left text-white transition-transform active:scale-[.98] min-[900px]:p-8">
          <span className="min-w-0 flex-1"><span className="block font-titre text-[28px] font-extrabold leading-none [font-stretch:85%] min-[900px]:text-5xl">{stocke ? 'Il reste quoi chez vous ?' : 'Dis-moi ce que tu as'}</span><span className="mt-2 block">{stocke ? `${Object.keys(e.stock).length} aliments notés. Touche pour les mettre à jour.` : 'Touche tes aliments, je te montre ce que vous pouvez cuisiner tout de suite.'}</span></span>
          <span className="flex shrink-0 text-[34px] leading-none min-[900px]:text-6xl" aria-hidden="true">{(stocke ? Object.keys(e.stock).slice(0, 3).map(i => INGREDIENTS[i].emoji) : ['🥚', '🥔', '🧀']).map((x, i) => <span key={i} className="flotte -ml-2" style={{ animationDelay: `${-i * 1.4}s` }}><Emo c={x} /></span>)}</span>
        </button>
        <div className="mt-3 grid grid-cols-2 gap-3 min-[900px]:grid-cols-3">{([['de', 'Surprends-moi', 'Un plat au hasard, pour vous', surprise], ['semaine', 'La semaine', soirs ? `${soirs} dîner${soirs > 1 ? 's' : ''} prévu${soirs > 1 ? 's' : ''}` : '7 dîners, une seule liste', () => aller('/semaine')], ['menu', 'Un menu complet', nbMenu ? `${nbMenu} choisi${nbMenu > 1 ? 's' : ''} sur 3, on continue ?` : 'Entrée, plat, dessert, prêts à l’heure', () => aller('/menu')]] as [string, string, string, () => void][]).map(([i, t, d, f]) => <button key={t} onClick={f} className="group last:col-span-2 last:flex-row last:items-center min-[900px]:last:col-span-1 flex flex-col items-start gap-3 rounded-[28px] bg-surface p-4 text-left transition-transform active:scale-[.97] min-[900px]:flex-row min-[900px]:items-center min-[900px]:p-6"><span className="grid size-13 place-items-center rounded-full bg-menthe text-[#12211b] transition-transform duration-300 group-hover:rotate-12"><Icone nom={i} t={26} /></span><span><span className="block font-titre text-[21px] font-extrabold leading-none [font-stretch:85%] min-[900px]:text-3xl">{t}</span><span className="mt-1.5 block text-sm text-doux">{d}</span></span></button>)}</div>
      </section>
      {afaire.length > 0 && <Rangee titre="Repas à faire" vers="/a-faire">{afaire.map(p => <Haute key={p.id} p={p} detail="Les courses sont faites" bon />)}</Rangee>}
      {neufs.length > 0 && <Rangee titre="Nouveautés" tout={voirNouveautes}>{neufs.map(p => <Haute key={p.id} p={p} />)}</Rangee>}
      <section data-soiree>
        <div className="mb-4 flex items-end justify-between gap-3 px-[var(--marge)]"><h2 className="text-[30px] min-[900px]:text-5xl">Une soirée, un pays</h2><button onClick={() => aller('/pays')} className="min-h-11 shrink-0 font-semibold underline decoration-2 underline-offset-4">Tous les pays</button></div>
        <div className="onglets">{lesPlusFournis(nbPays, 16).map(p => <button key={p.code} data-pays={p.code} onClick={() => aller('/pays/' + p.code)} className="flex w-[112px] flex-col items-center gap-2 rounded-[22px] bg-surface px-2 pb-3.5 pt-4 text-center transition-transform active:scale-95"><Drapeau code={p.code} className="text-[46px]" /><span className="font-semibold leading-tight">{p.nom}</span></button>)}</div>
      </section>
      {vite.length > 0 && <Rangee titre="À utiliser vite">{vite.map(({ p, d }) => <Haute key={p.id} p={p} detail={`${noms(d)} : ${textePeremption(dates[d[0]])}`} />)}</Rangee>}
      {stocke && frigo.length > 0 && <Rangee titre="Avec votre frigo" vers="/recettes/stock">{frigo.map(({ p, m }) => <Haute key={p.id} p={p} detail={m.length ? `Il manque : ${noms(m)}` : 'Tout est là'} bon={!m.length} />)}</Rangee>}
      {aimes.length > 0 && <Rangee titre="Vos favoris" vers="/aimes" sens={-1}>{aimes.slice(0, 16).map(p => <Haute key={p.id} p={p} />)}</Rangee>}
      {refaire.length > 0 && <Rangee titre="Vous avez adoré">{refaire.map(p => <Haute key={p.id} p={p} detail={'★'.repeat(e.carnet[p.id].note!)} />)}</Rangee>}
      {vus.length > 2 && <Rangee titre="Vus récemment" sens={-1}>{vus.map(p => <Haute key={p.id} p={p} />)}</Rangee>}
      <Rangee titre="Prêt en 30 minutes" sens={-1}>{express.map(p => <Haute key={p.id} p={p} />)}</Rangee>
      <Rangee titre={saisonFroide() ? 'Des plats qui tiennent chaud' : 'Du frais et du grillé'}>{saison.map(p => <Haute key={p.id} p={p} />)}</Rangee>
      <section className="px-[var(--marge)] pb-6"><Bouton className="w-full min-[600px]:w-auto" onClick={() => aller('/recettes')}>Chercher dans toutes les recettes</Bouton></section>
    </div>}
  </>
}
const Haute = ({ p, detail, bon, large }: { p: Plat; detail?: string; bon?: boolean; large?: boolean }) => <div className={`shrink-0 ${large ? 'w-[260px] min-[900px]:w-[340px]' : 'w-[196px] min-[900px]:w-[250px]'}`}><Carte p={p} detail={detail} bon={bon} forme={large ? 'aspect-[4/3]' : 'aspect-[5/6]'} /></div>
function Rangee({ titre, vers, tout = vers ? () => aller(vers) : undefined, sens = 1, children }: { titre: string; vers?: string; tout?: () => void; sens?: number; children: ReactNode[] }) {
  return <section>
    <div className="mb-4 flex items-end justify-between gap-3 px-[var(--marge)]"><h2 className="text-[30px] min-[900px]:text-5xl">{titre}</h2>{tout && <button onClick={tout} className="min-h-11 shrink-0 font-semibold underline decoration-2 underline-offset-4">Tout voir</button>}</div>
    <Defile label={titre} vitesse={22 * sens}>{children}</Defile></section>
}

const sorties = {
  entre: (d: string) => d === 'suite' ? { clipPath: 'inset(0% 0% 0% 100%)', x: 0, y: 0, rotate: 0, scale: 1 } : { clipPath: 'inset(0% 0% 0% 0%)', x: 0, y: 0, rotate: 0, scale: .94 },
  la: { clipPath: 'inset(0% 0% 0% 0%)', x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 },
  sort: (d: string) => d === 'non' ? { x: '-115%', rotate: -14, transition: { duration: .42, ease: [.5, 0, .75, .3] as const } } : d === 'oui' ? { x: '115%', rotate: 12, transition: { duration: .42, ease: [.5, 0, .75, .3] as const } } : { scale: 1.04, transition: { duration: .8 } },
}
// La famille ouverte, retrouvée en revenant d'une recette.
let familleOuverte: string | undefined
/** Les plats : six familles en photo, et le détail de celle qu'on touche. */
function Familles({ l }: { l: Plat[] }) {
  const [f, setF] = useState(familleOuverte), suite = useRef<HTMLDivElement>(null)
  const familles = useMemo(() => { const tri = [...l].sort((a, b) => Number(!!b.photo?.vedette && !b.photo.semblable) - Number(!!a.photo?.vedette && !a.photo.semblable) || beaute(b) - beaute(a)), pris = new Set<string>(); return parFamille(tri).map(([nom, x]) => { const image = x.find(p => p.photo && !pris.has(p.photo.page))!; pris.add(image.photo!.page); return { nom, x, image } }) }, [l])
  const ouverte = familles.find(x => x.nom === f), total = familles.reduce((s, x) => s + x.x.length, 0)
  const ouvrir = (nom: string) => { const n = nom === f ? undefined : nom; familleOuverte = n; setF(n); if (n) requestAnimationFrame(() => suite.current?.scrollIntoView({ behavior: mouvementActif() ? 'smooth' : 'auto', block: 'start' })) }
  return <div className="pb-6 pt-8 min-[900px]:pt-14" data-rubriques="plat">
    <section className="px-[var(--marge)]"><h2 className="text-[38px] !leading-none min-[900px]:text-6xl">Tu veux plutôt quoi ?</h2>
      <div className="mt-5 grid grid-cols-2 gap-3 min-[900px]:grid-cols-3 min-[900px]:gap-4">{familles.map(({ nom, x, image }) => <button key={nom} data-famille={nom} aria-expanded={nom === f} onClick={() => ouvrir(nom)} className={`relative h-[150px] overflow-hidden rounded-[26px] text-left text-white transition-transform active:scale-[.97] min-[900px]:h-[220px] ${nom === f ? 'outline-4 -outline-offset-4 outline-menthe' : ''}`} style={{ background: image.teinte }}>
        <Visuel p={image} className="absolute inset-0 h-full w-full" /><span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" /><span className="absolute inset-x-0 bottom-0 p-4"><span className="block font-titre text-[21px] font-extrabold leading-[1.02] [font-stretch:85%] min-[900px]:text-[34px]">{nom}</span><span className="mt-1 block text-sm">{x.length} recettes</span></span></button>)}</div></section>
    <div ref={suite} className="scroll-mt-5">{ouverte && <div key={ouverte.nom} className="space-y-12 pt-12 min-[900px]:space-y-16" data-detail={ouverte.nom}>
      <div className="flex items-end justify-between gap-3 px-[var(--marge)]"><h2 className="text-[34px] !leading-none min-[900px]:text-6xl">{ouverte.nom}</h2><button onClick={() => { ouvrir(ouverte.nom); scrollTo({ top: innerHeight * .7 }) }} className="min-h-11 shrink-0 font-semibold underline underline-offset-4">Fermer</button></div>
      {ranger(ouverte.x, 'plat').sort((a, b) => b[1].length - a[1].length).map(([nom, x], k) => <Rangee key={nom} titre={nom} sens={k % 2 ? -1 : 1} tout={() => voirType('plat', nom, ouverte.nom)}>{x.slice(0, 12).map(p => <Haute key={p.id} p={p} />)}</Rangee>)}</div>}</div>
    <section className="px-[var(--marge)] pt-12"><Bouton genre="contour" className="w-full min-[600px]:w-auto" onClick={() => voirType('plat')}>Voir les {total} plats</Bouton></section>
  </div>
}
/** Un onglet ne montre que son type, rangé par spécialité, avec toutes ses recettes. */
function Rubriques({ l, t }: { l: Plat[]; t: TypeRecette }) {
  const r = useMemo(() => ranger([...l].sort((a, b) => Number(b.type === t) - Number(a.type === t) || beaute(b) - beaute(a)), t), [l, t]), n = r.reduce((s, x) => s + x[1].length, 0)
  return <div className="space-y-12 pb-6 pt-8 min-[900px]:space-y-16 min-[900px]:pt-14" data-rubriques={t}>
    <section className="px-[var(--marge)]"><h2 className="text-[38px] !leading-none min-[900px]:text-6xl">{TOUS[t]}</h2><p className="mt-2 text-lg text-doux">{n} recettes, rangées par genre.</p></section>
    <div className="onglets !-mt-8 min-[900px]:flex-wrap min-[900px]:!-mt-10" role="group" aria-label="Aller à un genre">{r.map(([nom, x]) => <Puce key={nom} actif={false} onClick={() => voirType(t, nom)}>{nom} <span className="text-doux">{x.length}</span></Puce>)}</div>
    {r.map(([nom, x], k) => <Rangee key={nom} titre={nom} sens={k % 2 ? -1 : 1} tout={() => voirType(t, nom)}>{x.slice(0, 12).map(p => <Haute key={p.id} p={p} />)}</Rangee>)}
    <section className="px-[var(--marge)]"><Bouton className="w-full min-[600px]:w-auto" onClick={() => voirType(t)}>Voir les {n} recettes</Bouton></section>
  </div>
}
const TOUS: Record<TypeRecette, string> = { entree: 'Toutes les entrées', plat: 'Tous les plats', dessert: 'Tous les desserts', gouter: 'Tous les goûters' }
function Vedette({ ok, onglet, changer }: { ok: Plat[]; onglet: Onglet; changer: (o: Onglet) => void }) {
  const e = useEtat(), avis = useAvis()
  const type: TypeRecette = onglet === 'tout' ? MOMENT : onglet, [i, setI] = useState(memoire.i), [sens, setSens] = useState('suite'), [arret, setArret] = useState(false), [coeur, setCoeur] = useState(0)
  const [visible, setVisible] = useState(true), [tire, setTire] = useState(false)
  const file = useMemo(() => { const vues = new Set<string>(); return [...ok].sort((a, b) => Number(b.type === type) - Number(a.type === type)).filter(p => estType(p, type) && !accompagnement(p) && (p.photo?.vedette || (p.type === 'entree' && p.photo && !p.photo.semblable)) && !vues.has(p.photo.page) && vues.add(p.photo.page)) }, [ok, type])
  const p = file[i % Math.max(1, file.length)], ref = useRef<HTMLElement>(null), img = useRef<HTMLDivElement>(null)
  const aime = !!p && e.aimes.includes(p.id), auto = e.mouvement && mouvementActif()
  const marche = auto && !arret && visible && !tire && !coeur
  const va = (n: number, s = 'suite') => { setSens(s); memoire.i = n; setI(n) }
  useEffect(() => { const io = new IntersectionObserver(([x]) => setVisible(x.intersectionRatio > .45 && !document.hidden), { threshold: [0, .45, .5] }); io.observe(ref.current!); const h = () => setVisible(!document.hidden); document.addEventListener('visibilitychange', h); return () => { io.disconnect(); document.removeEventListener('visibilitychange', h) } }, [])
  useEffect(() => { if (!marche || file.length < 2) return; const t = setTimeout(() => va((i + 1) % file.length), PAUSE_ENTRE); return () => clearTimeout(t) }, [marche, i, file.length])
  // La photo suivante est prête avant d'apparaître.
  useEffect(() => { const s = file[(i + 1) % Math.max(1, file.length)]; if (s) { const im = new Image(); im.crossOrigin = 'anonymous'; im.src = innerWidth > 1300 ? tresGrande(s.photo) : s.photo![innerWidth > 700 ? 'immense' : 'grande'] } }, [i, file])
  const non = () => { const q = p; setSens('non'); setTimeout(() => ecarter(q.id), 0); avis('D’accord, il reviendra demain', () => reprendrePlat(q.id)) }
  const oui = () => { const id = p.id; if (aime) return avis('Retiré des favoris', retirerAnnulable(id)); mettreFavori(id); setCoeur(c => c + 1); setTimeout(() => { demander(id); setCoeur(0); va((i + 1) % file.length, 'oui') }, auto ? 750 : 300) }
  const x = useMotionValue(0), opNon = useTransform(x, [-110, -30], [1, 0]), opOui = useTransform(x, [30, 110], [0, 1])
  const lache = (_: unknown, d: PanInfo) => { setTire(false); if (d.offset.x < -90 || d.velocity.x < -600) non(); else if ((d.offset.x > 90 || d.velocity.x > 600) && !aime) oui() }
  const ouvrir = () => aller(lienPlat(p), img.current)
  return (
    <section ref={ref} aria-label="Une idée à la fois" className={`relative ${onglet === 'tout' ? 'h-[calc(100svh-52px)] max-h-[1100px]' : 'h-[78svh] max-h-[860px]'} min-h-[540px] couche:h-[100svh]! couche:min-h-[300px]! overflow-hidden text-white`} style={{ background: p?.teinte ?? '#12211b' }}>
      <AnimatePresence custom={sens} initial={false}>
        {p && <motion.div key={p.id + type} custom={sens} variants={sorties} initial="entre" animate="la" exit="sort" transition={{ duration: .85, ease: [.7, 0, .15, 1] }} className={`absolute inset-0 origin-bottom overflow-hidden ${marche ? '' : 'fige'}`} style={{ background: p.teinte }}
          drag="x" dragSnapToOrigin dragElastic={.9} dragConstraints={{ left: 0, right: 0 }} dragMomentum={false} onDragStart={() => setTire(true)} onDragEnd={lache} onUpdate={v => { if (typeof v.x === 'number') x.set(v.x) }}>
          <div ref={img} className="absolute inset-0 overflow-hidden"><div className="zoom absolute inset-0 origin-[50%_40%]"><Visuel p={p} taille={innerWidth > 1300 ? 'ecran' : innerWidth > 700 ? 'immense' : 'grande'} charge="eager" className="h-full w-full" /></div></div>
          <div className="pointer-events-none absolute inset-0" style={{ background: `linear-gradient(to top, ${p.teinte} 14%, color-mix(in srgb, ${p.teinte} 72%, transparent) 40%, transparent 66%), linear-gradient(to bottom, rgb(0 0 0 / .5), transparent 22%)` }} />
          <div className="absolute inset-x-0 bottom-[calc(150px+env(safe-area-inset-bottom))] mx-auto max-w-[1500px] px-[var(--marge)] min-[900px]:bottom-[170px] couche:bottom-[calc(var(--nav)+14px)]!"><Titre p={p} /></div>
          <motion.span aria-hidden="true" style={{ opacity: opNon }} className="absolute right-8 top-1/3 grid size-24 place-items-center rounded-full bg-white text-[#12211b]"><Icone nom="croix" t={50} /></motion.span>
          <motion.span aria-hidden="true" style={{ opacity: opOui }} className="absolute left-8 top-1/3 grid size-24 place-items-center rounded-full bg-white text-[#db2b17]"><Icone nom="coeur" t={50} plein /></motion.span>
        </motion.div>}
      </AnimatePresence>
      <header className="absolute inset-x-0 top-0 z-10 pt-[calc(10px+env(safe-area-inset-top))] min-[600px]:pt-3.5"><div className="mx-auto max-w-[1500px] px-[var(--marge)]">
        <div className="mb-2 flex items-center justify-between min-[600px]:float-right min-[600px]:mb-0"><span className="flex items-center gap-2.5 font-titre text-[24px] font-extrabold [font-stretch:85%] min-[600px]:hidden"><img src="./logo.svg" alt="" className="size-9 rounded-[11px]" />Kifrigo</span><div className="flex items-center gap-2 [&>:last-child]:ml-0"><button onClick={() => aller('/pays')} className="flex min-h-11 items-center gap-2 rounded-full bg-black/45 pl-3 pr-4 font-semibold transition-transform active:scale-95 max-[350px]:gap-1.5 max-[350px]:pl-2 max-[350px]:pr-2.5 max-[350px]:text-sm"><span aria-hidden="true" className="text-xl leading-none">🌍</span>Pays</button><Roue className="bg-black/45 text-white" /></div></div>
        <div role="group" aria-label="Que montrer" className="onglets-type flex rounded-full bg-black/45 p-1 min-[600px]:w-max">{ONGLETS.map(([k, t]) => <button key={k} aria-pressed={onglet === k} onClick={() => changer(k)} className={`min-h-11 flex-1 whitespace-nowrap rounded-full px-1.5 text-[14px] font-semibold max-[375px]:px-1 max-[375px]:text-[13px] max-[350px]:text-[11.5px] min-[600px]:px-4 min-[600px]:text-base ${onglet === k ? 'bg-white text-[#12211b]' : ''}`}>{t}</button>)}</div>
      </div></header>
      {p ? <div className="absolute inset-x-0 bottom-[calc(54px+env(safe-area-inset-bottom))] z-10 min-[900px]:bottom-[76px] couche:bottom-[calc(var(--nav)+10px)]! couche:left-1/2!"><div className="mx-auto max-w-[1500px] px-[var(--marge)]">
        <div className="mb-2.5 flex max-w-xl items-center gap-2"><div className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/25">{auto && <div key={p.id} className={`jauge h-full bg-white ${marche ? '' : 'fige'}`} style={{ animationDuration: PAUSE_ENTRE + 'ms', animationPlayState: marche ? 'running' : 'paused' }} />}</div>{auto && file.length > 1 && <button aria-label={arret ? 'Relancer le défilement' : 'Arrêter le défilement'} onClick={() => setArret(!arret)} className="grid size-11 shrink-0 place-items-center rounded-full bg-black/40"><Icone nom={arret ? 'lecture' : 'pause'} t={18} /></button>}</div>
        <div className="flex max-w-xl gap-2.5">
          <button onClick={non} className="inline-flex min-h-14 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-black/40 px-4 font-semibold transition-transform active:scale-90"><Icone nom="croix" t={20} />Non<span className="-ml-1.5 max-[359px]:hidden couche:hidden!">, pas ça</span></button>
          <button onClick={oui} aria-pressed={aime} aria-label={aime ? 'Retirer des favoris' : 'J’aime, mettre en favori'} className={`relative grid size-14 shrink-0 place-items-center rounded-full transition-transform active:scale-90 ${aime ? 'bg-white text-[#db2b17]' : 'bg-black/40'}`}><Icone nom="coeur" t={26} plein={aime} />
            {auto && coeur > 0 && [...Array(9)].map((_, k) => <motion.span key={k} aria-hidden="true" className="absolute text-[#ff5a43]" initial={{ x: 0, y: 0, scale: .4, opacity: 1 }} animate={{ x: Math.cos(k * 2.4) * (50 + k * 9), y: -60 - k * 22, scale: [0.4, 1.4, .9], rotate: (k % 2 ? 1 : -1) * 30, opacity: [1, 1, 0] }} transition={{ duration: .75, ease: 'easeOut', delay: k * .015 }}><Icone nom="coeur" t={26} plein /></motion.span>)}</button>
          <button onClick={ouvrir} className="min-h-14 min-w-0 flex-1 whitespace-nowrap rounded-full bg-white px-3 font-bold max-[350px]:px-1 max-[350px]:text-[14px] text-[#12211b] transition-transform active:scale-95">{p.recette ? 'Voir la recette' : 'Voir la vidéo'}</button>
        </div></div></div>
        : <div className="absolute inset-0 grid place-content-center justify-items-start gap-5 px-[var(--marge)]"><h1 className="text-5xl">Plus rien à proposer ici</h1><p className="max-w-md text-lg">Tu as écarté tous ces plats pour aujourd’hui, ou tes réglages les cachent.</p><button onClick={() => aller('/reglages')} className="min-h-14 rounded-full bg-white px-6 font-bold text-[#12211b]">Revoir les réglages</button></div>}
    </section>
  )
}
function Titre({ p }: { p: Plat }) {
  const n = p.nom.length, t = n < 15 ? 'clamp(54px,15vw,150px)' : n < 26 ? 'clamp(42px,11.6vw,124px)' : 'clamp(34px,9vw,96px)'
  return <>
    <h1 className="max-w-[14ch] couche:max-w-[46vw]! !leading-[.92] min-[900px]:max-w-[16ch]" style={{ fontSize: t }} aria-label={p.nom}>{p.nom.split(' ').map((m, k) => <span key={k} aria-hidden="true"><span className="mot"><span style={{ animationDelay: `${.25 + k * .07}s` }}>{m}</span></span>{' '}</span>)}</h1>
    <p className="mt-3 flex items-center gap-2 text-lg">{p.recette ? <>{environ(tempsTotal(p.recette))}, {['facile', 'niveau moyen', 'demande du soin'][p.recette.difficulte - 1]}</> : <><PastilleVideo />par @{p.tiktok!.auteur}</>}</p></>
}
