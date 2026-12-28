import { useDeferredValue, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { EMOJI_RAYON, INGREDIENTS, PLATS, RAYONS, court } from '../lib/donnees'
import { bascule, basculerStock, disponibles, modifier, useEtat } from '../lib/etat'
import { manquants, proposables } from '../lib/filtres'
import { lireListe, normaliser, type Detecte } from '../lib/liste-libre'
import { quantite } from '../lib/quantites'
import type { Unite } from '../lib/types'
import { Aliment, Bouton, Chercher, Feuille, Puce, Roule, noms } from '../ui/Commun'
import { Roue } from '../ui/Aide'
import { Icone } from '../ui/Icones'
import { aller } from '../ui/route'
import { Emo } from '../ui/Emo'

const joursAvant = (d: string) => Math.ceil((new Date(d + 'T23:59:59').getTime() - Date.now()) / 864e5) - 1
export const textePeremption = (d: string) => { const j = joursAvant(d); return j < 0 ? 'dépassé' : j === 0 ? 'aujourd’hui' : j === 1 ? 'demain' : `${j} jours` }

const DEPART = ['oeuf', 'pates', 'riz', 'pomme-de-terre', 'tomate', 'oignon', 'ail', 'lait', 'creme', 'beurre', 'fromage-rape', 'farine', 'blanc-poulet', 'boeuf-hache', 'thon-en-boite', 'carotte', 'courgette', 'saumon', 'lardons', 'yaourt', 'chocolat-noir', 'bananes', 'pomme', 'citrons']
let rayonOuvert = 'Vite fait'
export function Cuisine() {
  const e = useEtat()
  const [cherche, setCherche] = useState(''), [ecrire, setEcrire] = useState(false), [detail, setDetail] = useState<string>(), [basiques, setBasiques] = useState(false), [rayon, setR] = useState(rayonOuvert)
  const setRayon = (r: string) => { rayonOuvert = r; setR(r) }
  const q = useDeferredValue(normaliser(cherche))
  const visibles = useMemo(() => q ? Object.keys(INGREDIENTS).filter(id => { const i = INGREDIENTS[id]; return [court(id), i.nom, i.pluriel, ...i.synonymes].some(n => normaliser(n).includes(q)) }).sort((a, b) => Number(!normaliser(court(a)).startsWith(q)) - Number(!normaliser(court(b)).startsWith(q))).slice(0, 80) : rayon === 'Vite fait' ? DEPART : Object.keys(INGREDIENTS).filter(id => INGREDIENTS[id].rayon === rayon).sort((a, b) => court(a).localeCompare(court(b), 'fr')), [q, rayon])
  const nb = Object.keys(e.stock).length, dispo = disponibles(e)
  const [prets, presque] = useMemo(() => { const l = nb ? proposables(PLATS, e).map(p => manquants(p, dispo).length) : []; return [l.filter(x => !x).length, l.filter(x => x && x <= 2).length] }, [e])
  return (
    <>
      <header className="mx-auto max-w-[1300px] px-[var(--marge)] pt-[calc(26px+env(safe-area-inset-top))] min-[900px]:pt-14"><Roue /><h1 className="text-[clamp(44px,12vw,96px)]">Il vous reste quoi ?</h1></header>
      <div className="mx-auto max-w-[1300px] px-[var(--marge)] pt-6"><AnimatePresence initial={false}>
        {nb > 0 && !q && <motion.section key="chez" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden"><div className="pb-6">
          <h2 className="text-2xl">Chez vous <span className="chiffre text-tomate" aria-live="polite">{nb}</span></h2><p className="mb-3 mt-1 text-sm text-doux">Touche un aliment pour noter une quantité ou une date limite.</p>
          <div className="flex flex-wrap gap-2"><AnimatePresence mode="popLayout">{Object.entries(e.stock).sort((a, b) => (a[1].date ?? '9') < (b[1].date ?? '9') ? -1 : 1).map(([id, s]) => { const presse = s.date && joursAvant(s.date) <= 3; return (
            <motion.button layout key={id} initial={{ scale: .4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: .4, opacity: 0 }} transition={{ type: 'spring', stiffness: 460, damping: 26 }} onClick={() => setDetail(id)} className={`inline-flex min-h-11 items-center gap-2 rounded-full px-3.5 text-left text-[15px] font-medium ${presse ? 'bg-alerte-clair text-alerte' : 'bg-surface'}`}><span aria-hidden="true" className="text-xl"><Emo c={INGREDIENTS[id].emoji} /></span>{court(id)}{s.q !== undefined && <span className="opacity-75">{quantite(s.q, s.u!)}</span>}{s.date && <span className="font-bold">{textePeremption(s.date)}</span>}</motion.button>) })}</AnimatePresence></div>
        </div></motion.section>}</AnimatePresence>
      </div>
      <div className="sticky top-0 z-20 bg-fond pb-3 pt-[calc(10px+env(safe-area-inset-top))]">
        <div className="mx-auto flex max-w-[1300px] gap-2 px-[var(--marge)]"><Chercher valeur={cherche} changer={setCherche} texte={'Chercher un aliment'} /><button onClick={() => setEcrire(true)} className="inline-flex min-h-13 shrink-0 items-center gap-2 rounded-full bg-encre px-4 font-semibold text-fond transition-transform active:scale-95"><Icone nom="liste" t={20} />Écrire</button></div>
        {!q && <div className="onglets mx-auto mt-3 max-w-[1300px]">{['Vite fait', ...RAYONS].map(r => <button key={r} aria-pressed={rayon === r} onClick={x => { setRayon(r); x.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }) }} className="relative flex min-h-11 items-center gap-1.5 rounded-full px-3.5 font-semibold">{rayon === r && <motion.span layoutId="rayon" className="absolute inset-0 rounded-full bg-menthe" transition={{ type: 'spring', stiffness: 460, damping: 36 }} />}<span className={`relative flex items-center gap-1.5 ${rayon === r ? 'text-[#12211b]' : ''}`}><span aria-hidden="true">{EMOJI_RAYON[r] ?? '👍'}</span>{r}</span></button>)}</div>}
      </div>
      <div className="mx-auto max-w-[1300px] px-[var(--marge)] pt-1">
        <div key={q ? 'q' : rayon} className="grid grid-cols-[repeat(auto-fill,minmax(100px,1fr))] gap-2.5 min-[900px]:grid-cols-[repeat(auto-fill,minmax(124px,1fr))]">{visibles.map(id => <Aliment key={id} id={id} emoji={INGREDIENTS[id].emoji} nom={court(id)} actif={!!e.stock[id] || e.basiques.includes(id)} detail={e.basiques.includes(id) && !e.stock[id] ? 'basique' : undefined} onClick={() => basculerStock(id)} />)}</div>
        {!visibles.length && <p className="py-6 text-lg text-doux">Aucun aliment ne s’appelle « {cherche} ». Essaie un nom plus simple.</p>}
        {!q && <section className="mt-10 rounded-[28px] bg-surface p-6"><h2 className="text-2xl">Toujours dans le placard</h2><p className="mt-2 text-doux">{noms(e.basiques) || 'Rien pour l’instant'}. Kifrigo les compte comme disponibles.</p><Bouton className="mt-4 !bg-encre !text-fond" onClick={() => setBasiques(true)}>Changer la liste</Bouton></section>}
      </div>
      <AnimatePresence>{nb > 0 && !ecrire && <motion.div initial={{ y: 90, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 90, opacity: 0 }} transition={{ type: 'spring', stiffness: 380, damping: 32 }} className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--nav)+8px)] z-20 flex justify-center px-5"><Bouton className="pointer-events-auto !min-h-15 w-full max-w-md text-lg shadow-[0_12px_30px_-10px_rgb(30_0_0/.6)]" onClick={() => aller('/recettes/stock')}>{prets ? <>On peut faire <span className="chiffre text-xl"><Roule>{String(prets)}</Roule></span> recette{prets > 1 ? 's' : ''}</> : presque ? <><span className="chiffre text-xl"><Roule>{String(presque)}</Roule></span> recette{presque > 1 ? 's' : ''} presque prête{presque > 1 ? 's' : ''}</> : 'Voir les recettes proches'}</Bouton></motion.div>}</AnimatePresence>
      <Feuille titre="Toujours dans le placard" ouvert={basiques} fermer={() => setBasiques(false)}><Basiques /></Feuille>
      <Feuille titre="Écrire une liste" ouvert={ecrire} fermer={() => setEcrire(false)}><Liste fermer={() => setEcrire(false)} /></Feuille>
      <Feuille titre={detail ? court(detail) : ''} ouvert={!!detail} fermer={() => setDetail(undefined)}>{detail && <Detail id={detail} fermer={() => setDetail(undefined)} />}</Feuille>
    </>
  )
}
const IDEES_BASIQUES = ['sel', 'poivre', 'sucre', 'farine', 'huile-olive', 'huile-neutre', 'beurre', 'ail', 'oignon', 'oeuf', 'lait', 'bouillon', 'levure-chimique', 'sucre-vanille', 'moutarde', 'concentre-tomate', 'cumin', 'paprika', 'curry', 'muscade', 'thym', 'laurier', 'miel', 'persil', 'sauce-soja', 'cannelle', 'maizena', 'vanille']
function Basiques() {
  const e = useEtat(), [q, setQ] = useState(''), n = normaliser(q)
  const l = n ? Object.keys(INGREDIENTS).filter(id => [court(id), ...INGREDIENTS[id].synonymes].some(m => normaliser(m).includes(n))).slice(0, 40) : [...new Set([...e.basiques, ...IDEES_BASIQUES.filter(i => INGREDIENTS[i])])]
  return <><p className="mb-4 text-doux">Choisis ce qu’il y a toujours chez vous.</p><div className="mb-4 flex"><Chercher valeur={q} changer={setQ} texte="Chercher un autre aliment" /></div><div className="flex flex-wrap gap-2">{l.map(id => <Puce key={id} actif={e.basiques.includes(id)} onClick={() => modifier(s => ({ basiques: bascule(s.basiques, id) }))}><span aria-hidden="true"><Emo c={INGREDIENTS[id].emoji} /></span>{court(id)}</Puce>)}</div></>
}
const champ = 'h-12 w-full rounded-xl border-2 border-trait bg-surface px-3 text-base'
function Detail({ id, fermer }: { id: string; fermer: () => void }) {
  const s = useEtat().stock[id] ?? {}
  const [q, setQ] = useState(s.q?.toString() ?? ''), [u, setU] = useState<Unite>(s.u ?? 'g'), [date, setDate] = useState(s.date ?? '')
  const enregistrer = () => { const v = parseFloat(q.replace(',', '.')); modifier(e => ({ stock: { ...e.stock, [id]: { ...(v > 0 ? { q: v, u } : {}), ...(date ? { date } : {}) } } })); fermer() }
  return <form onSubmit={x => { x.preventDefault(); enregistrer() }} className="space-y-4">
    <div className="flex gap-3"><label className="flex-1 font-semibold">Quantité (facultatif)<input inputMode="decimal" value={q} onChange={x => setQ(x.target.value)} className={`${champ} mt-1`} /></label><label className="font-semibold">Unité<select value={u} onChange={x => setU(x.target.value as Unite)} className={`${champ} mt-1`}><option value="g">g</option><option value="ml">ml</option><option value="piece">pièce(s)</option></select></label></div>
    <label className="block font-semibold">Date limite (facultatif)<input type="date" value={date} onChange={x => setDate(x.target.value)} className={`${champ} mt-1`} /></label>
    <div className="flex flex-wrap gap-3 pt-1"><button className="min-h-12 flex-1 rounded-xl bg-beurre px-5 font-bold text-[#12211b]">Enregistrer</button><button type="button" onClick={() => { modifier(e => { const st = { ...e.stock }; delete st[id]; return { stock: st } }); fermer() }} className="min-h-12 rounded-xl px-4 font-semibold text-alerte">Il n’y en a plus</button></div>
  </form>
}
function Liste({ fermer }: { fermer: () => void }) {
  const [texte, setTexte] = useState(''), [lus, setLus] = useState<(Detecte & { garde: boolean })[]>()
  if (!lus) return <><label className="block"><span className="mb-2 block text-doux">Sépare par des virgules ou des retours à la ligne. Tu peux aussi coller une liste.</span><textarea autoFocus rows={5} value={texte} onChange={x => setTexte(x.target.value)} placeholder="pâtes, 6 œufs, 200 g de lardons" className="w-full rounded-xl border-2 border-trait bg-surface p-3 text-base" /></label><Bouton className="mt-3 w-full" disabled={!texte.trim()} onClick={() => setLus(lireListe(texte).map(d => ({ ...d, garde: !!d.id && !d.incertain })))}>Vérifier la liste</Bouton></>
  const ok = lus.filter(d => d.id), non = lus.filter(d => !d.id), n = ok.filter(d => d.garde).length
  return <>
    <p className="mb-3 text-doux">Décoche ce qui est faux. Rien n’est ajouté avant ta validation.</p>
    <ul className="space-y-2">{ok.map((d, k) => <li key={k}><label className="flex min-h-12 items-center gap-3 rounded-xl bg-surface px-3"><input type="checkbox" checked={d.garde} onChange={() => setLus(lus.map(x => x === d ? { ...x, garde: !x.garde } : x))} className="size-6 accent-[#db2b17]" /><span aria-hidden="true"><Emo c={INGREDIENTS[d.id!].emoji} /></span><span className="flex-1 font-semibold">{court(d.id!)}{d.q ? ` : ${quantite(d.q, d.u!)}` : ''}{d.incertain && <span className="block text-sm font-medium text-alerte">Pas sûr, lu dans « {d.brut} »</span>}</span></label></li>)}</ul>
    {non.length > 0 && <p className="mt-3 text-sm text-doux">Pas reconnu : {non.map(d => d.brut).join(', ')}.</p>}
    <div className="mt-4 flex gap-3"><Bouton genre="contour" onClick={() => setLus(undefined)}>Corriger</Bouton><Bouton className="flex-1" disabled={!n} onClick={() => { modifier(e => { const s = { ...e.stock }; for (const d of ok) if (d.garde) s[d.id!] = { ...s[d.id!], ...(d.q ? { q: d.q, u: d.u } : {}) }; return { stock: s } }); fermer() }}>Ajouter {n || ''} ingrédient{n > 1 ? 's' : ''}</Bouton></div>
  </>
}
