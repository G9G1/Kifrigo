import { useMemo, useState } from 'react'
import { INGREDIENTS, RAYONS, court } from '../lib/donnees'
import { bascule, basculerStock, modifier, useEtat } from '../lib/etat'
import { lireListe, normaliser, type Detecte } from '../lib/liste-libre'
import { quantite } from '../lib/quantites'
import type { Unite } from '../lib/types'
import { Aimant, Bouton, Feuille, Puce } from '../ui/Commun'
import { Icone } from '../ui/Icones'
import { aller } from '../ui/route'

const joursAvant = (d: string) => Math.ceil((new Date(d + 'T23:59:59').getTime() - Date.now()) / 864e5) - 1
export const textePeremption = (d: string) => { const j = joursAvant(d); return j < 0 ? 'dépassé' : j === 0 ? 'aujourd’hui' : j === 1 ? 'demain' : `${j} jours` }

export function Cuisine() {
  const e = useEtat()
  const [cherche, setCherche] = useState(''), [ecrire, setEcrire] = useState(false), [detail, setDetail] = useState<string>(), [basiques, setBasiques] = useState(false)
  const q = normaliser(cherche)
  const visibles = useMemo(() => Object.entries(INGREDIENTS).filter(([id, i]) => !e.basiques.includes(id) && (!q || [i.nom, i.pluriel, ...i.synonymes].some(n => normaliser(n).includes(q)))), [q, e.basiques])
  const nb = Object.keys(e.stock).length
  return (
    <>
      <header className="sticky top-0 z-20 bg-email px-[var(--marge)] pb-4 pt-[calc(18px+env(safe-area-inset-top))]">
        <div className="mx-auto max-w-5xl">
          <div className="flex items-end justify-between gap-3"><h1 className="text-[28px] font-extrabold">Ma cuisine</h1><span className="pb-1 text-sm font-semibold" aria-live="polite">{nb} ingrédient{nb > 1 ? 's' : ''}</span></div>
          <div className="mt-3 flex gap-2">
            <label className="flex h-12 min-w-0 flex-1 items-center gap-2 rounded-xl bg-carte px-3"><Icone nom="loupe" t={20} /><span className="sr-only">Chercher un ingrédient</span><input type="search" value={cherche} onChange={x => setCherche(x.target.value)} placeholder="Chercher un ingrédient" className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-doux" /></label>
            <Bouton onClick={() => setEcrire(true)} className="!px-4"><Icone nom="liste" t={20} />Écrire</Bouton>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-5xl px-[var(--marge)] pt-5">
        {nb > 0 && !q && <section className="mb-7">
          <h2 className="mb-1 text-xl font-bold">Vous avez</h2><p className="mb-3 text-sm text-doux">Touche un ingrédient pour noter une quantité ou une date limite.</p>
          <div className="flex flex-wrap gap-2">{Object.entries(e.stock).sort((a, b) => (a[1].date ?? '9') < (b[1].date ?? '9') ? -1 : 1).map(([id, s]) => { const presse = s.date && joursAvant(s.date) <= 3; return (
            <button key={id} onClick={() => setDetail(id)} className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-left text-[15px] font-medium ${presse ? 'bg-framboise-clair text-framboise' : 'bg-carte'}`}><span aria-hidden="true">{INGREDIENTS[id].emoji}</span>{court(id)}{s.q !== undefined && <span className="opacity-75">{quantite(s.q, s.u!)}</span>}{s.date && <span className="font-bold">{textePeremption(s.date)}</span>}</button>) })}</div>
          <Bouton className="mt-4" onClick={() => aller('/recettes/stock')}>Voir les recettes possibles</Bouton>
        </section>}
        {RAYONS.map(ray => { const l = visibles.filter(([, i]) => i.rayon === ray); return l.length > 0 && <section key={ray} className="mb-7"><h2 className="mb-3 text-xl font-bold">{ray}</h2>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(98px,1fr))] gap-2.5">{l.map(([id, i]) => <Aimant key={id} emoji={i.emoji} nom={court(id)} actif={!!e.stock[id]} onClick={() => basculerStock(id)} />)}</div></section> })}
        {!visibles.length && <p className="py-6 text-doux">Aucun ingrédient ne correspond à « {cherche} ». Kifrigo connaît pour l’instant ceux de ses recettes.</p>}
        {!q && <section className="rounded-2xl bg-carte p-5"><h2 className="text-xl font-bold">Les basiques</h2><p className="mt-1.5 text-doux">Toujours considérés comme disponibles : {e.basiques.map(court).join(', ') || 'aucun'}.</p><Bouton genre="contour" className="mt-4" onClick={() => setBasiques(true)}>Modifier les basiques</Bouton></section>}
      </div>
      <Feuille titre="Les basiques" ouvert={basiques} fermer={() => setBasiques(false)}><p className="mb-4 text-doux">Coche ce qu’il y a toujours dans vos placards.</p><div className="flex flex-wrap gap-2">{Object.entries(INGREDIENTS).filter(([, i]) => ['Condiments', 'Épicerie', 'Frais'].includes(i.rayon)).map(([id, i]) => <Puce key={id} actif={e.basiques.includes(id)} onClick={() => modifier(s => ({ basiques: bascule(s.basiques, id) }))}><span aria-hidden="true">{i.emoji}</span>{court(id)}</Puce>)}</div></Feuille>
      <Feuille titre="Écrire une liste" ouvert={ecrire} fermer={() => setEcrire(false)}><Liste fermer={() => setEcrire(false)} /></Feuille>
      <Feuille titre={detail ? court(detail) : ''} ouvert={!!detail} fermer={() => setDetail(undefined)}>{detail && <Detail id={detail} fermer={() => setDetail(undefined)} />}</Feuille>
    </>
  )
}
const champ = 'h-12 w-full rounded-xl border-2 border-trait bg-carte px-3 text-base'
function Detail({ id, fermer }: { id: string; fermer: () => void }) {
  const s = useEtat().stock[id] ?? {}
  const [q, setQ] = useState(s.q?.toString() ?? ''), [u, setU] = useState<Unite>(s.u ?? 'g'), [date, setDate] = useState(s.date ?? '')
  const enregistrer = () => { const v = parseFloat(q.replace(',', '.')); modifier(e => ({ stock: { ...e.stock, [id]: { ...(v > 0 ? { q: v, u } : {}), ...(date ? { date } : {}) } } })); fermer() }
  return <form onSubmit={x => { x.preventDefault(); enregistrer() }} className="space-y-4">
    <div className="flex gap-3"><label className="flex-1 font-semibold">Quantité (facultatif)<input inputMode="decimal" value={q} onChange={x => setQ(x.target.value)} className={`${champ} mt-1`} /></label><label className="font-semibold">Unité<select value={u} onChange={x => setU(x.target.value as Unite)} className={`${champ} mt-1`}><option value="g">g</option><option value="ml">ml</option><option value="piece">pièce(s)</option></select></label></div>
    <label className="block font-semibold">Date limite (facultatif)<input type="date" value={date} onChange={x => setDate(x.target.value)} className={`${champ} mt-1`} /></label>
    <div className="flex flex-wrap gap-3 pt-1"><button className="min-h-12 flex-1 rounded-xl bg-beurre px-5 font-bold text-[#23213a]">Enregistrer</button><button type="button" onClick={() => { modifier(e => { const st = { ...e.stock }; delete st[id]; return { stock: st } }); fermer() }} className="min-h-12 rounded-xl px-4 font-semibold text-framboise">Il n’y en a plus</button></div>
  </form>
}
function Liste({ fermer }: { fermer: () => void }) {
  const [texte, setTexte] = useState(''), [lus, setLus] = useState<(Detecte & { garde: boolean })[]>()
  if (!lus) return <><label className="block"><span className="mb-2 block text-doux">Sépare par des virgules ou des retours à la ligne. Tu peux aussi coller une liste.</span><textarea autoFocus rows={5} value={texte} onChange={x => setTexte(x.target.value)} placeholder="pâtes, 6 œufs, 200 g de lardons" className="w-full rounded-xl border-2 border-trait bg-carte p-3 text-base" /></label><Bouton className="mt-3 w-full" disabled={!texte.trim()} onClick={() => setLus(lireListe(texte).map(d => ({ ...d, garde: !!d.id && !d.incertain })))}>Vérifier la liste</Bouton></>
  const ok = lus.filter(d => d.id), non = lus.filter(d => !d.id), n = ok.filter(d => d.garde).length
  return <>
    <p className="mb-3 text-doux">Décoche ce qui est faux. Rien n’est ajouté avant ta validation.</p>
    <ul className="space-y-2">{ok.map((d, k) => <li key={k}><label className="flex min-h-12 items-center gap-3 rounded-xl bg-carte px-3"><input type="checkbox" checked={d.garde} onChange={() => setLus(lus.map(x => x === d ? { ...x, garde: !x.garde } : x))} className="size-6 accent-[#c32449]" /><span aria-hidden="true">{INGREDIENTS[d.id!].emoji}</span><span className="flex-1 font-semibold">{court(d.id!)}{d.q ? ` : ${quantite(d.q, d.u!)}` : ''}{d.incertain && <span className="block text-sm font-medium text-framboise">Pas sûr, lu dans « {d.brut} »</span>}</span></label></li>)}</ul>
    {non.length > 0 && <p className="mt-3 text-sm text-doux">Pas reconnu : {non.map(d => d.brut).join(', ')}.</p>}
    <div className="mt-4 flex gap-3"><Bouton genre="contour" onClick={() => setLus(undefined)}>Corriger</Bouton><Bouton className="flex-1" disabled={!n} onClick={() => { modifier(e => { const s = { ...e.stock }; for (const d of ok) if (d.garde) s[d.id!] = { ...s[d.id!], ...(d.q ? { q: d.q, u: d.u } : {}) }; return { stock: s } }); fermer() }}>Ajouter {n || ''} ingrédient{n > 1 ? 's' : ''}</Bouton></div>
  </>
}
