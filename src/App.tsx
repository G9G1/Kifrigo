import { useEffect, useLayoutEffect } from 'react'
import { MotionConfig, motion } from 'motion/react'
import { RECETTES, chargerEtapes, platParId, recetteParId } from './lib/donnees'
import { modifier, useEtat } from './lib/etat'
import { demarrerSurveillance, useMinuteurs } from './lib/minuteurs'
import { useEcranAllume } from './lib/alarme'
import { afficherVersion, useVersionPrete } from './lib/version'
import { Avis } from './ui/Commun'
import { DemandeCategorie } from './ui/Favoris'
import { Icone } from './ui/Icones'
import { BarreMinuteurs } from './ui/Minuteurs'
import { aller, enArriere, positionDe, retour, useRoute } from './ui/route'
import { Accueil } from './pages/Accueil'
import { Cuisine } from './pages/Cuisine'
import { Courses, RepasAFaire } from './pages/Courses'
import { Aimes, Recettes, recommencer } from './pages/Recettes'
import { Fiche, PageVideo } from './pages/Fiche'
import { ListePays, PagePays } from './pages/Pays'
import { Semaine } from './pages/Semaine'
import { Ajouter } from './pages/Ajouter'
import { Menu } from './pages/Menu'
import { Cuisiner, CuisinerMenu } from './pages/Cuisiner'
import { Aide, Decouvrir } from './pages/Aide'
import { Bienvenue, Reglages } from './pages/Reglages'

const ONGLETS = [{ r: '/', nom: 'Accueil', i: 'maison' }, { r: '/recettes', nom: 'Recettes', i: 'livre' }, { r: '/courses', nom: 'Courses', i: 'panier' }, { r: '/cuisine', nom: 'Cuisine', i: 'frigo' }, { r: '/aimes', nom: 'Favoris', i: 'coeur' }]

export function App() {
  const route = useRoute(), etat = useEtat(), nouvelle = useVersionPrete()
  const [, page, id, n] = route.split('/')
  useEffect(() => demarrerSurveillance(), [])
  useEcranAllume(useMinuteurs().some(m => m.fin !== undefined || m.sonne))
  useEffect(() => { const d = document.documentElement; if (etat.theme === 'auto') delete d.dataset.theme; else d.dataset.theme = etat.theme; if (etat.mouvement) delete d.dataset.calme; else d.dataset.calme = '' }, [etat.theme, etat.mouvement])
  useLayoutEffect(() => { if (page !== 'cuisiner') scrollTo(0, enArriere ? positionDe(route) : 0) }, [page, id])
  // Les étapes arrivent dès que l'écran est affiché : ouvrir une recette ne fait pas attendre.
  useEffect(() => { const t = setTimeout(() => void chargerEtapes().catch(() => {}), 300); return () => clearTimeout(t) }, [])
  // Une fois l'app installée, garde les petites photos pour la cuisine hors connexion.
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return
    const t = setTimeout(async () => {
      await navigator.serviceWorker.ready
      const c = await caches.open('photos')
      for (const r of RECETTES) try { if (!await c.match(r.photo!.petite)) await fetch(r.photo!.petite, { mode: 'cors' }) } catch { return }
    }, 4000)
    return () => clearTimeout(t)
  }, [])
  const recette = id ? recetteParId(id) : undefined, plat = id ? platParId(id) : undefined
  const contenu = () => {
    if (!etat.pret) return <Bienvenue finir={() => modifier(() => ({ pret: true }))} />
    if (page === 'decouvrir') return <Decouvrir finir={() => retour('/')} mot="C’est compris" />
    if (page === 'cuisiner' && id === 'menu') return <><CuisinerMenu etape={Number(n) || 0} /><BarreMinuteurs sauf={`menu-${Number(n) || 0}`} decalage="calc(92px + env(safe-area-inset-bottom))" /></>
    if (page === 'cuisiner' && recette) return <><Cuisiner key={recette.id} r={recette} etape={Number(n) || 0} /><BarreMinuteurs sauf={`${recette.id}-${Number(n) || 0}`} decalage="calc(92px + env(safe-area-inset-bottom))" /></>
    const actif = page === 'recette' || page === 'video' ? '/recettes' : page === 'semaine' || page === 'a-faire' ? '/courses' : page === 'ajouter' ? '/aimes' : page === 'menu' ? '/recettes' : ONGLETS.some(o => o.r === '/' + page) ? '/' + page : page === 'reglages' || page === 'aide' ? '' : '/'
    return <>
      <main className="pb-[calc(var(--nav)+96px)]">
        {page === 'recette' && recette ? <Fiche key={recette.id} r={recette} /> : page === 'video' && plat ? <PageVideo key={plat.id} p={plat} /> : page === 'cuisine' ? <Cuisine /> : page === 'recettes' ? <Recettes /> : page === 'courses' ? <Courses /> : page === 'semaine' ? <Semaine /> : page === 'a-faire' ? <RepasAFaire /> : page === 'menu' ? <Menu /> : page === 'aimes' ? <Aimes /> : page === 'ajouter' ? <Ajouter key={route} id={id} lien={n && decodeURIComponent(n)} /> : page === 'reglages' ? <Reglages /> : page === 'aide' ? <Aide /> : page === 'pays' ? id ? <PagePays key={id} code={id} /> : <ListePays /> : <Accueil />}
      </main>
      <BarreMinuteurs decalage={page === 'recette' ? 'calc(var(--nav) + 72px)' : 'var(--nav)'} />
      {nouvelle && page !== 'ajouter' && <button onClick={afficherVersion} className="fixed inset-x-0 top-[calc(10px+env(safe-area-inset-top))] z-40 mx-auto min-h-12 w-fit rounded-full bg-menthe px-5 font-bold text-[#12211b] shadow-[0_14px_34px_-12px_rgb(0_0_0/.7)]">Du nouveau dans Kifrigo : afficher</button>}
      <nav aria-label="Navigation" className="fixed inset-x-3 bottom-[calc(10px+env(safe-area-inset-bottom))] couche:bottom-[calc(4px+env(safe-area-inset-bottom))]! z-30 mx-auto flex max-w-[520px] rounded-[26px] couche:p-1! bg-[#12211b] p-1.5 text-white shadow-[0_14px_34px_-12px_rgb(20_0_20/.7)] [view-transition-name:nav] dark:ring-1 dark:ring-white/15">
        {ONGLETS.map(o => { const a = actif === o.r; return (
          <a key={o.r} href={'#' + o.r} onClick={x => { x.preventDefault(); if (a && '/' + page === o.r) scrollTo({ top: 0, behavior: 'smooth' }); else { if (o.r === '/recettes' && page !== 'recette' && page !== 'video') recommencer(); aller(o.r) } }} aria-current={a ? 'page' : undefined} className={`relative flex min-h-13 flex-1 flex-col items-center justify-center gap-0.5 couche:min-h-11! couche:flex-row! couche:gap-1.5! rounded-[20px] text-[11px] max-[350px]:text-[9.5px] font-semibold ${a ? 'text-[#12211b]' : ''}`}>
            {a && <motion.span layoutId="onglet" className="absolute inset-0 rounded-[20px] bg-[#a5e8c3]" transition={{ type: 'spring', stiffness: 460, damping: 36 }} />}
            <span className="relative"><Icone nom={o.i} t={22} plein={a && o.i === 'coeur'} />{o.i === 'panier' && etat.courses.length > 0 && <span className="absolute -right-3 -top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[#db2b17] px-1 text-[11px] font-bold leading-none text-white">{etat.courses.length}</span>}</span><span className="relative">{o.nom}</span>
          </a>) })}
      </nav></>
  }
  return <MotionConfig reducedMotion={etat.mouvement ? 'user' : 'always'}><Avis>{contenu()}<DemandeCategorie /></Avis></MotionConfig>
}
