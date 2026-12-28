import { useEffect, useState, type ReactNode } from 'react'
import { motion } from 'motion/react'
import { lireEtat, modifier } from '../lib/etat'
import { Rond } from './Commun'
import { Icone } from './Icones'
import { aller } from './route'

/** La roue des réglages, en haut à droite ; le titre passe à sa gauche. */
export const Roue = ({ className = 'bg-surface' }: { className?: string }) => <Rond nom="roue" label="Réglages" onClick={() => aller('/reglages')} className={`float-right ml-3 ${className}`} />

const vue = (id: string) => modifier(s => s.astuces.includes(id) ? {} : { astuces: [...s.astuces, id] })
/** Un conseil montré une seule fois : il disparaît pour de bon après avoir été lu ou fermé. */
export function Astuce({ id, children, className = '' }: { id: string; children: ReactNode; className?: string }) {
  const [ouvert, setOuvert] = useState(() => !lireEtat().astuces.includes(id)), [vu, setVu] = useState(false)
  useEffect(() => { if (!vu) return; const t = setTimeout(() => vue(id), 4000); return () => clearTimeout(t) }, [vu, id])
  if (!ouvert) return null
  return <motion.div role="note" data-astuce={id} onViewportEnter={() => setVu(true)} onViewportLeave={() => setVu(false)} className={`flex items-center gap-3 rounded-[20px] bg-menthe py-2 pl-4 pr-2 text-[#12211b] ${className}`}>
    <Icone nom="ampoule" t={24} className="shrink-0" /><p className="flex-1 py-1 text-[15.5px] leading-snug">{children}</p><button onClick={() => { vue(id); setOuvert(false) }} className="min-h-11 shrink-0 rounded-full bg-[#12211b] px-4 font-semibold text-white">OK</button></motion.div>
}
