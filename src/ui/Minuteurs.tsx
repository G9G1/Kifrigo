import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { arreter, enPause, horloge, pause, plusUne, reprendre, resteDe, useMinuteurs, useTic } from '../lib/minuteurs'
import { Icone } from './Icones'
import { aller } from './route'
/** Barre visible partout dans l'app. */
export function BarreMinuteurs({ decalage, sauf }: { decalage: string; sauf?: string }) {
  const liste = useMinuteurs().filter(m => m.id !== sauf); useTic(liste.length > 0)
  const [ouvert, setOuvert] = useState(false)
  if (!liste.length) return null
  const tri = [...liste].sort((a, b) => Number(!!b.sonne) - Number(!!a.sonne) || resteDe(a) - resteDe(b))
  const montres = ouvert || liste.some(m => m.sonne) ? tri : tri.slice(0, 1)
  return (
    <section aria-label="Minuteurs" className="fixed inset-x-0 z-40 mx-auto max-w-xl px-3 min-[900px]:left-auto min-[900px]:right-6 min-[900px]:mx-0 min-[900px]:w-[400px]" style={{ bottom: `calc(${decalage} + 10px)` }}>
      <div className="overflow-hidden rounded-2xl bg-[#12211b] text-white shadow-[0_10px_30px_-8px_rgb(20_20_50/.6)] dark:ring-1 dark:ring-white/20">
        <AnimatePresence initial={false}>
          {montres.map(m => (
            <motion.div key={m.id} initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className={`overflow-hidden ${m.sonne ? 'sonne' : ''}`}>
              <div className="flex items-center gap-2 py-2 pl-4 pr-2" role={m.sonne ? 'alert' : undefined}>
                <button className="min-w-0 flex-1 text-left" onClick={() => aller(`/cuisiner/${m.recette}/${parseInt(m.id.slice(m.recette.length + 1)) || 0}`)}>
                  <span className="block truncate text-sm">{m.sonne ? 'C’est prêt : ' : ''}{m.nom}</span>
                  <span className="block chiffre text-2xl tabular-nums leading-tight" data-minuteur={m.nom}>{horloge(resteDe(m))}{enPause(m) && <span className="ml-2 text-sm font-medium">en pause</span>}</span>
                </button>
                <button onClick={() => plusUne(m.id)} className="min-h-11 whitespace-nowrap rounded-lg border border-current px-3 text-sm font-semibold" aria-label={`Ajouter 1 minute à ${m.nom}`}>+1 min</button>
                {!m.sonne && <button onClick={() => enPause(m) ? reprendre(m.id) : pause(m.id)} aria-label={`${enPause(m) ? 'Reprendre' : 'Mettre en pause'} ${m.nom}`} className="grid size-11 place-items-center"><Icone nom={enPause(m) ? 'lecture' : 'pause'} /></button>}
                <button onClick={() => arreter(m.id)} aria-label={`Arrêter ${m.nom}`} className="grid size-11 place-items-center"><Icone nom="croix" /></button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {liste.length > 1 && !liste.some(m => m.sonne) && <button onClick={() => setOuvert(!ouvert)} className="block min-h-10 w-full border-t border-white/20 text-sm font-semibold">{ouvert ? 'Réduire' : `Voir les ${liste.length} minuteurs`}</button>}
      </div>
    </section>
  )
}
