import { useEffect } from 'react'
import { RECETTES, recetteParId } from './lib/donnees'
import { modifier, useEtat } from './lib/etat'
import { demarrerSurveillance } from './lib/minuteurs'
import { Icone } from './ui/Icones'
import { BarreMinuteurs } from './ui/Minuteurs'
import { useRoute } from './ui/route'
import { Accueil } from './pages/Accueil'
import { Cuisine } from './pages/Cuisine'
import { Recettes } from './pages/Recettes'
import { Fiche } from './pages/Fiche'
import { Cuisiner } from './pages/Cuisiner'
import { Bienvenue, Reglages } from './pages/Reglages'

const ONGLETS = [{ r: '/', nom: 'Accueil', i: 'maison' }, { r: '/cuisine', nom: 'Ma cuisine', i: 'frigo' }, { r: '/recettes', nom: 'Recettes', i: 'livre' }, { r: '/reglages', nom: 'Réglages', i: 'reglages' }]

export function App() {
  const route = useRoute(), etat = useEtat()
  const [, page, id, n] = route.split('/')
  useEffect(() => demarrerSurveillance(), [])
  useEffect(() => { const d = document.documentElement; if (etat.theme === 'auto') delete d.dataset.theme; else d.dataset.theme = etat.theme }, [etat.theme])
  useEffect(() => { scrollTo(0, 0) }, [page, id])
  // Une fois l'app installée, garde les petites photos pour la cuisine hors connexion.
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return
    const t = setTimeout(async () => {
      await navigator.serviceWorker.ready
      const c = await caches.open('photos')
      for (const r of RECETTES) try { if (!await c.match(r.photo.petite)) await fetch(r.photo.petite, { mode: 'cors' }) } catch { return }
    }, 4000)
    return () => clearTimeout(t)
  }, [])
  if (!etat.pret) return <Bienvenue finir={() => modifier(() => ({ pret: true }))} />
  const recette = id ? recetteParId(id) : undefined
  if (page === 'cuisiner' && recette) return <><Cuisiner key={recette.id} r={recette} etape={Number(n) || 0} /><BarreMinuteurs sauf={`${recette.id}-${Number(n) || 0}`} decalage="calc(84px + env(safe-area-inset-bottom))" /></>
  return (
    <div className="min-[900px]:pl-[104px]">
      <main className="pb-[calc(var(--nav)+110px)]">
        {page === 'recette' && recette ? <Fiche key={recette.id} r={recette} /> : page === 'cuisine' ? <Cuisine /> : page === 'recettes' ? <Recettes /> : page === 'reglages' ? <Reglages /> : <Accueil />}
      </main>
      <BarreMinuteurs decalage="var(--nav)" />
      <nav aria-label="Navigation" className="fixed inset-x-0 bottom-0 z-30 flex h-[var(--nav)] border-t border-trait bg-carte pb-[env(safe-area-inset-bottom)] min-[900px]:inset-y-0 min-[900px]:right-auto min-[900px]:h-auto min-[900px]:w-[104px] min-[900px]:flex-col min-[900px]:justify-center min-[900px]:gap-3 min-[900px]:border-r min-[900px]:border-t-0">
        {ONGLETS.map(o => { const actif = '/' + page === o.r || (page === 'recette' && o.r === '/recettes'); return (
          <a key={o.r} href={'#' + o.r} aria-current={actif ? 'page' : undefined} className={`flex flex-1 flex-col items-center justify-center gap-0.5 text-xs font-semibold min-[900px]:flex-none min-[900px]:py-2 ${actif ? '' : 'text-doux'}`}>
            <span className={`grid h-8 w-14 place-items-center rounded-full ${actif ? 'bg-beurre text-[#23213a]' : ''}`}><Icone nom={o.i} /></span>{o.nom}
          </a>) })}
      </nav>
    </div>
  )
}
