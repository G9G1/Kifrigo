import { useState } from 'react'
import { montrerCode } from '../lib/coffre'
import { copier } from '../lib/courses'
import { creerSynchro, quitterSynchro, rejoindreSynchro, useSynchro } from '../lib/synchro'
import { Bouton, useAvis } from './Commun'

const DIT = { arret: '', ok: 'Tout est à jour.', attente: 'Mise à jour en cours…', horsligne: 'Pas de connexion pour l’instant. Tes changements sont gardés ici et partiront dès que possible.' }
const REFUS = { code: 'Un code a 12 lettres et chiffres, sans 0, 1, I ni O', inconnu: 'Aucun appareil n’utilise ce code', reseau: 'Impossible de joindre la synchronisation. Vérifie ta connexion' }
export function BlocSynchro() {
  const s = useSynchro(), avis = useAvis(), [code, setCode] = useState(''), [attend, setAttend] = useState(false), [sur, setSur] = useState(false)
  const pendant = async (f: () => Promise<void>) => { setAttend(true); try { await f() } catch { avis(REFUS.reseau) } finally { setAttend(false) } }
  if (s.code) return <div className="rounded-[24px] bg-surface p-5">
    <p className="text-doux">Sur l’autre appareil, ouvre les réglages de Kifrigo et tape ce code :</p>
    <p className="mt-2 select-all font-titre text-[clamp(26px,8vw,40px)] font-extrabold leading-tight tracking-wide" data-code>{montrerCode(s.code)}</p>
    <p className="mt-2 font-semibold" role="status">{DIT[s.statut]}</p>
    <p className="mt-2 text-sm text-doux">Ne donne ce code qu’aux personnes avec qui tu partages tout : il ouvre tes données. Elles sont chiffrées avant de partir en ligne.</p>
    <div className="mt-4 flex flex-wrap gap-2.5"><Bouton genre="contour" className="!bg-fond" onClick={async () => avis(await copier(montrerCode(s.code!)) ? 'Code copié' : 'Copie impossible')}>Copier le code</Bouton>
      <Bouton genre="contour" className={sur ? '!bg-alerte-clair text-alerte' : '!bg-fond'} onClick={() => { if (!sur) return setSur(true); quitterSynchro(); setSur(false); avis('Cet appareil n’est plus relié. Ses données restent là') }}>{sur ? 'Oui, arrêter ici' : 'Arrêter sur cet appareil'}</Bouton></div>
  </div>
  return <div className="space-y-5">
    <div className="rounded-[24px] bg-surface p-5"><p className="font-bold">Premier appareil</p><p className="mb-4 mt-1 text-doux">Commence par celui qui a tes favoris. Un code s’affichera.</p>
      <Bouton disabled={attend} onClick={() => void pendant(async () => { avis(await creerSynchro() ? 'Synchronisation activée' : REFUS.reseau) })}>Activer la synchronisation</Bouton></div>
    <form className="rounded-[24px] bg-surface p-5" onSubmit={x => { x.preventDefault(); void pendant(async () => { const r = await rejoindreSynchro(code); if (r === 'ok') setCode(''); avis(r === 'ok' ? 'Appareil relié' : REFUS[r]) }) }}>
      <label className="block"><span className="font-bold">Deuxième appareil</span><span className="mt-1 block text-doux">Tape le code affiché sur le premier. Rien n’est perdu : les données des deux sont réunies.</span>
        <input value={code} onChange={x => setCode(x.target.value.toUpperCase())} placeholder="ABCD-EFGH-2345" autoCapitalize="characters" autoComplete="off" autoCorrect="off" spellCheck={false} maxLength={20} className="mt-3 w-full rounded-[20px] bg-fond p-4 text-[20px] font-bold tracking-wider outline-none placeholder:font-normal placeholder:text-doux focus-visible:outline-3 focus-visible:outline-tomate" /></label>
      <button disabled={attend || !code.trim()} className="mt-4 min-h-13 rounded-full bg-encre px-6 font-semibold text-fond disabled:opacity-50">Relier cet appareil</button></form>
  </div>
}
