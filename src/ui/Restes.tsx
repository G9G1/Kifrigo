import { conservation, decale, estDouble, restesDuJour } from '../lib/restes'
import { platChoisi } from '../lib/choisi'
import { lienPlat } from '../lib/donnees'
import { modifier, useEtat } from '../lib/etat'
import { mettreDouble } from '../lib/semaine'
import type { Plat } from '../lib/types'
import { Visuel, useAvis } from './Commun'
import { Icone } from './Icones'
import { aller } from './route'

/** Sur une fiche : cuisiner en double et garder le midi du lendemain. */
export function EnDouble({ p }: { p: Plat }) {
  const e = useEtat(), avis = useAvis(), g = conservation(p), oui = estDouble(e, p.id)
  if (!g.ok) return <p className="mt-4 rounded-[20px] bg-surface p-4 text-[15.5px]"><strong>À manger tout de suite.</strong> {g.raison}</p>
  const basculer = () => { modifier(s => mettreDouble(s, p.id)); avis(oui ? 'Quantités normales' : 'Quantités doublées') }
  return <div className={`mt-4 rounded-[24px] p-4 ${oui ? 'bg-menthe text-[#12211b]' : 'bg-surface'}`}>
    <button role="switch" aria-checked={oui} onClick={basculer} className="flex min-h-12 w-full items-center gap-4 text-left"><span className="flex-1"><strong className="block text-lg leading-tight">Cuisiner une fois, manger deux fois</strong><span className={`mt-1 block text-[15px] ${oui ? '' : 'text-doux'}`}>{oui ? `Quantités pour ${e.personnes * 2} : ce soir et demain midi.` : 'Double les quantités, les restes font le midi de demain.'}</span></span><span aria-hidden="true" className={`relative h-8 w-14 shrink-0 rounded-full transition-colors ${oui ? 'bg-[#12211b]' : 'bg-trait'}`}><span className={`absolute left-1 top-1 size-6 rounded-full bg-white transition-transform ${oui ? 'translate-x-6' : ''}`} /></span></button>
    {oui && <Consignes p={p} className="mt-3 border-t border-[#12211b]/20 pt-3" />}
  </div>
}
export function Consignes({ p, className = '' }: { p: Plat; className?: string }) {
  const g = conservation(p)
  return <dl className={`space-y-2 text-[15.5px] leading-snug ${className}`}><div><dt className="inline font-bold">Ranger. </dt><dd className="inline">{g.ranger}</dd></div><div><dt className="inline font-bold">Garder. </dt><dd className="inline">{g.jours === 1 ? 'Jusqu’au lendemain, pas plus.' : `${g.jours} jours au plus au frigo.`}{g.congele && ' Il se congèle aussi, le jour même.'}</dd></div><div><dt className="inline font-bold">Manger. </dt><dd className="inline">{g.manger}</dd></div></dl>
}
/** À l'accueil, le lendemain : les restes sont prêts à réchauffer. */
export function CarteRestes() {
  const e = useEtat(), id = restesDuJour(e), p = id ? platChoisi(id, e) : undefined, h = new Date().getHours()
  if (!p || !conservation(p).ok) return null
  const g = conservation(p), jeter = g.jours === 1 && h >= 19
  return <div className="mb-3 rounded-[28px] bg-surface p-3 min-[900px]:p-5"><div className="flex items-stretch gap-4">
    <button onClick={() => aller(lienPlat(p))} aria-label={`Ouvrir ${p.nom}`} className="relative w-[96px] shrink-0 overflow-hidden rounded-[20px] min-[900px]:w-[160px]"><Visuel p={p} className="absolute inset-0 h-full w-full" /></button>
    <div className="min-w-0 flex-1 py-1"><p className="font-semibold text-doux">{h < 15 ? 'Ce midi, les restes d’hier' : 'Il reste d’hier'}</p><h2 className="mt-1 text-[23px] !leading-none min-[900px]:text-4xl">{p.nom}</h2><p className="mt-2 text-[15.5px] leading-snug">{jeter ? 'Ce plat ne se garde qu’un jour : s’il en reste, jette-le.' : g.manger}</p>
      <button onClick={() => modifier(s => { const d = { ...s.doubles }; delete d[decale(-1)]; return { doubles: d } })} className="mt-1 inline-flex min-h-11 items-center gap-1.5 font-semibold underline underline-offset-4"><Icone nom="coche" t={18} />C’est mangé</button></div></div></div>
}
