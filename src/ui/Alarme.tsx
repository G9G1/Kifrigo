import { useState } from 'react'
import { alarmeActive, choisirAlarme, essayerSon } from '../lib/alarme'
import { syncFond } from '../lib/minuteurs'
/** Essai du son et interrupteur « alarme écran verrouillé », dans les réglages et avant de cuisiner. */
export function ChoixAlarme() { return <div className="space-y-2"><EssaiSon /><Interrupteur /></div> }
const TEXTES = { '': 'L’alarme sonne 3 secondes après. Monte le volume avec les boutons du côté.', attente: 'Écoute, ça va sonner…', ok: 'Tu n’as rien entendu ? Monte le volume avec les boutons du côté, et vérifie que le son ne part pas vers un casque ou une enceinte.', non: 'L’appareil a refusé le son. Ferme Kifrigo, rouvre-le et réessaie.' }
function EssaiSon() {
  const [etat, setEtat] = useState<keyof typeof TEXTES>('')
  return <button disabled={etat === 'attente'} onClick={async () => { setEtat('attente'); setEtat(await essayerSon(syncFond) ? 'ok' : 'non') }} className="block min-h-14 w-full rounded-xl bg-surface p-4 text-left">
    <strong className="block">Essayer le son de l’alarme</strong><span role="status" className="text-[15px] text-doux">{TEXTES[etat]}</span>
  </button>
}
function Interrupteur() {
  const [oui, setOui] = useState(alarmeActive)
  return <label className="flex min-h-14 cursor-pointer items-center gap-4 rounded-xl bg-surface p-4">
    <input type="checkbox" role="switch" checked={oui} className="size-6 shrink-0 accent-[#db2b17]" onChange={async x => { const v = x.target.checked; setOui(v); const p = choisirAlarme(v); syncFond(); await p }} />
    <span><strong className="block">Essayer de sonner téléphone verrouillé</strong><span className="text-[15px] text-doux">Kifrigo garde un son très faible pendant le minuteur. Ça peut couper ta musique, et certains téléphones l’arrêtent quand même : pour une cuisson longue, mets aussi le minuteur du téléphone.</span></span>
  </label>
}
