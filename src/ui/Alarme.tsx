import { useState } from 'react'
import { alarmeActive, choisirAlarme } from '../lib/alarme'
import { syncFond } from '../lib/minuteurs'
/** Interrupteur « alarme écran verrouillé », dans les réglages et avant de cuisiner. */
export function ChoixAlarme() {
  const [oui, setOui] = useState(alarmeActive)
  return <label className="flex min-h-14 cursor-pointer items-center gap-4 rounded-xl bg-surface p-4">
    <input type="checkbox" role="switch" checked={oui} className="size-6 shrink-0 accent-[#db2b17]" onChange={async x => { const v = x.target.checked; setOui(v); const p = choisirAlarme(v); syncFond(); await p }} />
    <span><strong className="block">Essayer de sonner téléphone verrouillé</strong><span className="text-[15px] text-doux">Kifrigo garde un son très faible pendant le minuteur. Ça peut couper ta musique, et certains téléphones l’arrêtent quand même : pour une cuisson longue, mets aussi le minuteur du téléphone.</span></span>
  </label>
}
