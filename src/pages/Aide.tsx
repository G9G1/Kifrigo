import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { platParId } from '../lib/donnees'
import { TECHNIQUES, type Technique } from '../lib/techniques'
import { modifier } from '../lib/etat'
import { SYNCHRO_PRETE } from '../lib/synchro'
import { Bouton, Feuille, Rond, Visuel, useAvis } from '../ui/Commun'
import { Emo } from '../ui/Emo'
import { Icone } from '../ui/Icones'
import { Scene } from '../ui/Scene'
import { Explication } from '../ui/Technique'
import { aller, mouvementActif, retour } from '../ui/route'

const SUJETS: { i: string; t: string; l: string[]; b: string; r: string }[] = [
  { i: 'frigo', t: 'Cuisiner avec ce que vous avez', l: ['Dans Cuisine, touche les aliments que vous avez.', 'Sur l’accueil, la ligne « Avec votre frigo » montre ce que vous pouvez faire.', 'Ajoute une date à un aliment : Kifrigo propose de l’utiliser avant qu’il se perde.'], b: 'Ouvrir la cuisine', r: '/cuisine' },
  { i: 'livre', t: 'Trouver une recette', l: ['En haut de l’accueil, choisis entrées, plats, desserts ou goûters.', 'Dans Recettes, complète la phrase : un dessert, autour de la pomme, avec de la cannelle.', '« Filtrer » garde les plats rapides, avec peu d’ingrédients, sans four, pour l’airfryer, riches en protéines, sans viande ou sans porc.'], b: 'Chercher une recette', r: '/recettes' },
  { i: 'echange', t: 'Il manque un ingrédient', l: ['Sur la recette, touche l’ingrédient.', 'Kifrigo propose quoi mettre à la place, avec la bonne quantité.', 'Les étapes et la liste de courses suivent.'], b: 'Voir une recette', r: '/recette/gratin-dauphinois' },
  { i: 'horloge', t: 'Cuisiner pas à pas', l: ['Touche « Cuisiner » : une étape par écran, avec le bon minuteur.', 'Touche un mot souligné pour voir le geste.', 'Le haut-parleur lit les étapes quand tu as les mains prises.', 'Pour les minuteurs, garde Kifrigo à l’écran : c’est le plus sûr.'], b: 'Essayer', r: '/cuisiner/gratin-dauphinois' },
  { i: 'panier', t: 'Faire les courses', l: ['Sur chaque recette, touche « Courses ».', 'Tous les plats sont réunis dans une seule liste, rangée par rayon.', 'À la maison, coche ce que vous avez. Au magasin, coche ce que tu prends.', 'Touche « J’ai fini les courses » : la liste se vide et les plats passent dans « Repas à faire ».'], b: 'Ouvrir les courses', r: '/courses' },
  { i: 'semaine', t: 'Prévoir la semaine', l: ['Kifrigo peut remplir les sept dîners, tu changes ceux qui ne te plaisent pas.', '« Aussi pour le midi » double les quantités : les restes font le repas du lendemain.'], b: 'Ouvrir la semaine', r: '/semaine' },
  { i: 'menu', t: 'Recevoir du monde', l: ['Choisis une entrée, un plat, un dessert et l’heure du repas.', 'Kifrigo mélange les étapes et te dit quand commencer.', 'Pour une soirée à thème, ouvre un pays et touche « Composer le menu de la soirée ».'], b: 'Composer un menu', r: '/menu' },
  { i: 'coeur', t: 'Garder ses recettes', l: ['Le cœur met un plat dans les favoris et te demande dans quelle catégorie le ranger.', 'Crée tes catégories : Entrées, Plats, Apéro… Dans Favoris, touche-en une pour ne voir qu’elle.', '« Déjà cuisinés » retrouve ce que tu as fait, les mieux notés d’abord.', 'En bas d’une recette, prends ton plat en photo : elle reste dans ton carnet, sur ton téléphone.', 'Dans Favoris, ajoute tes propres recettes ou le lien d’une vidéo.'], b: 'Ouvrir les favoris', r: '/aimes' },
  ...(SYNCHRO_PRETE ? [{ i: 'echange', t: 'Téléphone et tablette ensemble', l: ['Sur le premier appareil, ouvre les réglages et touche « Activer la synchronisation » : un code s’affiche.', 'Sur l’autre, ouvre les réglages, tape ce code et touche « Relier cet appareil ».', 'Ce que chaque appareil avait déjà est réuni. Ensuite tout suit tout seul. Sans réseau, tes changements attendent le retour d’internet.'], b: 'Ouvrir les réglages', r: '/reglages' }] : []),
]
/** « Comment ça marche » : un sujet par question, ouvert au toucher. */
export function Aide() {
  const [ouvert, setOuvert] = useState<number>(), [tech, setTech] = useState<Technique>(), avis = useAvis()
  return <div className="mx-auto max-w-3xl px-[var(--marge)] pt-[calc(20px+env(safe-area-inset-top))] min-[900px]:pt-14">
    <Rond nom="retour" label="Retour" onClick={() => retour('/reglages')} className="mb-4 bg-surface" />
    <h1 className="text-[clamp(40px,11vw,84px)]">Comment ça marche</h1>
    <ul className="mt-7 space-y-2.5">{SUJETS.map((s, k) => { const o = ouvert === k; return <li key={s.t} className="overflow-hidden rounded-[24px] bg-surface">
      <button aria-expanded={o} onClick={() => setOuvert(o ? undefined : k)} className="flex min-h-18 w-full items-center gap-4 p-4 text-left"><span className="grid size-11 shrink-0 place-items-center rounded-full bg-menthe text-[#12211b]"><Icone nom={s.i} t={24} /></span><span className="flex-1 text-lg font-bold leading-tight">{s.t}</span><Icone nom="bas" className={`shrink-0 transition-transform ${o ? 'rotate-180' : ''}`} /></button>
      <AnimatePresence initial={false}>{o && <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={{ duration: mouvementActif() ? .25 : 0 }} className="overflow-hidden"><div className="px-4 pb-4 min-[600px]:pl-19"><ul className="space-y-2.5 text-[17px] leading-snug">{s.l.map(x => <li key={x}>{x}</li>)}</ul><Bouton className="mt-4" onClick={() => aller(s.r)}>{s.b}</Bouton></div></motion.div>}</AnimatePresence></li> })}</ul>
    <h2 className="mt-12 text-[30px]">Les gestes à connaître</h2>
    <div className="mt-5 grid grid-cols-2 gap-3 min-[700px]:grid-cols-3">{TECHNIQUES.map(t => <button key={t.id} onClick={() => setTech(t)} className="rounded-[24px] bg-surface p-2.5 text-left"><span className="block h-[110px] rounded-[16px] bg-menthe p-2"><Scene scene={t.scene} e={t.aliments} /></span><span className="mt-2.5 block px-1 pb-1 font-titre text-[17px] font-bold leading-[1.1] [font-stretch:84%]">{t.nom}</span></button>)}</div>
    <div className="mt-10 flex flex-wrap gap-3"><Bouton genre="contour" onClick={() => aller('/decouvrir')}>Revoir les 3 écrans du début</Bouton><Bouton genre="contour" onClick={() => { modifier(() => ({ astuces: [] })); avis('Les astuces vont réapparaître') }}>Remontrer les astuces</Bouton></div>
    <Feuille titre={tech?.nom ?? ''} ouvert={!!tech} fermer={() => setTech(undefined)}>{tech && <Explication t={tech} titre={false} />}</Feuille>
  </div>
}

const TUILES = ['🥚', '🥔', '🧀', '🍅', '🥕', '🍝', '🧅', '🥛', '🍋']
/** Trois écrans courts : ce que tu as, ce que tu manges, comment tu le cuisines. */
export function Decouvrir({ finir, mot }: { finir: () => void; mot: string }) {
  const [k, setK] = useState(0), bouge = mouvementActif(), plat = platParId('gratin-dauphinois')
  const ecrans = [
    { t: 'Dis ce que vous avez', a: 'Dans Cuisine, touche vos aliments. Kifrigo trouve ce que vous pouvez faire avec.', c: <div className="mx-auto grid w-full max-w-[330px] grid-cols-3 gap-3">{TUILES.map((x, i) => { const pris = [0, 1, 2, 4, 7].includes(i); return <motion.span key={x} initial={bouge ? { scale: .9, backgroundColor: 'rgba(255,255,255,.14)' } : false} animate={{ scale: 1, backgroundColor: pris ? '#a5e8c3' : 'rgba(255,255,255,.14)' }} transition={{ delay: bouge ? .4 + i * .18 : 0 }} className="grid aspect-square place-items-center rounded-[22px] text-[42px]"><Emo c={x} /></motion.span> })}</div> },
    { t: 'Choisis ce qui te fait envie', a: 'Entrées, plats, desserts, goûters : tout est rangé. Un cœur garde le plat, « Non, pas ça » l’écarte pour aujourd’hui.', c: plat && <motion.div initial={bouge ? { y: 40, rotate: -4 } : false} animate={{ y: 0, rotate: 0 }} transition={{ type: 'spring', stiffness: 160, damping: 16 }} className="relative mx-auto h-full max-h-[400px] min-h-[250px] w-full max-w-[330px] overflow-hidden rounded-[30px]"><Visuel p={plat} taille="grande" charge="eager" className="absolute inset-0 h-full w-full" /><span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-5 pt-16 font-titre text-3xl font-extrabold leading-none [font-stretch:85%]">{plat.nom}</span><span className="absolute right-4 top-4 grid size-13 place-items-center rounded-full bg-white text-[#db2b17]"><Icone nom="coeur" t={28} plein /></span></motion.div> },
    { t: 'Suis les étapes', a: 'Les quantités s’adaptent à vous. Chaque étape montre le geste et lance le bon minuteur.', c: <div className="mx-auto w-full max-w-[330px]"><div className="h-[190px] rounded-[30px] bg-menthe p-4"><Scene scene="melanger" e={['🥚', '🥛']} /></div><div className="mt-3 flex min-h-[76px] items-center justify-center gap-3 rounded-[24px] bg-white font-titre text-[26px] font-bold text-[#12211b]"><Icone nom="horloge" t={28} />Lancer 25 min</div></div> },
  ]
  const s = ecrans[k]
  return <main className="flex min-h-dvh flex-col bg-heros text-white"><div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-5 pb-[calc(20px+env(safe-area-inset-bottom))] pt-[calc(18px+env(safe-area-inset-top))]">
    <div className="flex items-center justify-between"><div className="flex gap-1.5" role="img" aria-label={`Écran ${k + 1} sur 3`}>{ecrans.map((_, i) => <span key={i} className={`h-1.5 rounded-full transition-all ${i === k ? 'w-9 bg-menthe' : 'w-5 bg-white/30'}`} />)}</div><button onClick={finir} className="min-h-11 px-2 font-semibold underline underline-offset-4">Passer</button></div>
    <div key={k} className="flex flex-1 flex-col justify-center py-6">{s.c}</div>
    <h1 className="text-[clamp(36px,9.5vw,60px)]">{s.t}</h1><p className="mt-3 min-h-[5.2em] text-lg leading-snug">{s.a}</p>
    <div className="mt-4 flex gap-3">{k > 0 && <button onClick={() => setK(k - 1)} className="min-h-14 rounded-full bg-white/15 px-6 font-semibold">Avant</button>}<button onClick={() => k < 2 ? setK(k + 1) : finir()} className="min-h-14 flex-1 rounded-full bg-white px-6 text-lg font-bold text-[#12211b] transition-transform active:scale-95">{k < 2 ? 'Suivant' : mot}</button></div>
  </div></main>
}
