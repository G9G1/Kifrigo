import { useEffect, useRef, useState, type ReactNode } from 'react'
import { INGREDIENTS, tempsTotal } from '../lib/donnees'
import { duree } from '../lib/quantites'
import type { Recette } from '../lib/types'
import { aller } from './route'
import { Icone } from './Icones'

export function Photo({ r, grande, className = '', charge = 'lazy' }: { r: Recette; grande?: boolean; className?: string; charge?: 'lazy' | 'eager' }) {
  const [ko, setKo] = useState(false)
  if (ko) return <div className={`grid place-items-center bg-email text-5xl ${className}`} role="img" aria-label={r.nom}>{INGREDIENTS[r.ingredients[0].id].emoji}</div>
  return <img src={grande ? r.photo.grande : r.photo.petite} alt={r.nom} crossOrigin="anonymous" loading={charge} decoding="async" onError={() => setKo(true)} className={`bg-email object-cover ${className}`} />
}
export function Carte({ r, detail, alerte }: { r: Recette; detail?: string; alerte?: boolean }) {
  return (
    <button onClick={() => aller(`/recette/${r.id}`)} className="block w-full self-start text-left">
      <Photo r={r} className="aspect-[4/3] w-full rounded-2xl" />
      <span className="mt-2 block font-titre text-[17px] font-semibold leading-tight">{r.nom}</span>
      <span className={`mt-0.5 block text-sm ${alerte ? 'font-semibold text-framboise' : 'text-doux'}`}>{detail ?? duree(tempsTotal(r))}</span>
    </button>
  )
}
export function Bouton({ children, onClick, genre = 'plein', className = '', disabled }: { children: ReactNode; onClick?: () => void; genre?: 'plein' | 'contour' | 'discret'; className?: string; disabled?: boolean }) {
  const g = { plein: 'bg-beurre text-[#23213a] font-bold', contour: 'border-2 border-encre font-semibold', discret: 'font-semibold underline underline-offset-4 decoration-2 decoration-trait' }[genre]
  return <button disabled={disabled} onClick={onClick} className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 transition active:scale-[.97] disabled:opacity-45 ${g} ${className}`}>{children}</button>
}
export function Rond({ nom, label, onClick, className = '' }: { nom: string; label: string; onClick: () => void; className?: string }) {
  return <button aria-label={label} onClick={onClick} className={`grid size-11 shrink-0 place-items-center rounded-full ${className}`}><Icone nom={nom} /></button>
}
export function Puce({ actif, onClick, children, danger }: { actif: boolean; onClick: () => void; children: ReactNode; danger?: boolean }) {
  return <button aria-pressed={actif} onClick={onClick} className={`inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full border-2 px-4 font-medium transition active:scale-95 ${actif ? danger ? 'border-framboise bg-framboise-clair text-framboise' : 'border-[#23213a] bg-beurre text-[#23213a]' : 'border-trait bg-carte'}`}>{children}</button>
}
export function Aimant({ emoji, nom, actif, onClick, detail }: { emoji: string; nom: string; actif: boolean; onClick: () => void; detail?: string }) {
  return (
    <button aria-pressed={actif} onClick={onClick} className={`aimant flex min-h-[92px] flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-2 text-center ${actif ? 'bg-beurre text-[#23213a]' : 'bg-carte'}`}>
      <span className="text-[30px] leading-none" aria-hidden="true">{emoji}</span>
      <span className="text-[13px] font-semibold leading-tight">{nom}</span>
      {detail && <span className="text-xs leading-none opacity-80">{detail}</span>}
    </button>
  )
}
export function Feuille({ titre, ouvert, fermer, children }: { titre: string; ouvert: boolean; fermer: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { const d = ref.current!; if (ouvert && !d.open) d.showModal(); if (!ouvert && d.open) d.close() }, [ouvert])
  return (
    <dialog ref={ref} onClose={fermer} onClick={e => { if (e.target === ref.current) fermer() }} aria-label={titre}
      className="mx-auto mb-0 mt-auto max-h-[88dvh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-porcelaine p-0 text-encre backdrop:bg-[#171629]/60 min-[900px]:my-auto min-[900px]:rounded-3xl">
      {ouvert && <div className="p-5 pb-[calc(24px+env(safe-area-inset-bottom))]">
        <div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-2xl font-bold">{titre}</h2><Rond nom="croix" label="Fermer" onClick={fermer} className="bg-carte" /></div>
        {children}
      </div>}
    </dialog>
  )
}
export function Compteur({ n, changer, min = 1, max = 12, unite }: { n: number; changer: (n: number) => void; min?: number; max?: number; unite: string }) {
  return (
    <div className="flex items-center gap-1" role="group" aria-label={unite}>
      <button aria-label="Moins" disabled={n <= min} onClick={() => changer(n - 1)} className="grid size-12 place-items-center rounded-xl bg-carte disabled:opacity-40"><Icone nom="moins" /></button>
      <span className="min-w-[116px] text-center font-titre text-lg font-bold" aria-live="polite">{n} {unite}{n > 1 ? 's' : ''}</span>
      <button aria-label="Plus" disabled={n >= max} onClick={() => changer(n + 1)} className="grid size-12 place-items-center rounded-xl bg-carte disabled:opacity-40"><Icone nom="plus" /></button>
    </div>
  )
}
