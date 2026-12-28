import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { INGREDIENTS, court } from '../lib/donnees'
import { bascule, deduire, modifier, useEtat } from '../lib/etat'
import { arreter, enPause, horloge, lancer, pause, preparerSon, reprendre, resteDe, useMinuteurs, useTic } from '../lib/minuteurs'
import { calculer, composer, duree, phrase, quantite } from '../lib/quantites'
import type { Recette } from '../lib/types'
import { Bouton, Photo, Rond } from '../ui/Commun'
import { Geste } from '../ui/Geste'
import { Icone } from '../ui/Icones'
import { remplacer } from '../ui/route'
import { nomEquip } from './Fiche'

/** Garde l'écran allumé et reprend le verrou après un passage en arrière-plan. */
function useEcranAllume() {
  const [ok, setOk] = useState<boolean>()
  useEffect(() => {
    let v: WakeLockSentinel | undefined, fini = false
    const prendre = async () => { if (document.visibilityState !== 'visible') return; try { const w = await navigator.wakeLock.request('screen'); if (fini) void w.release(); else { v = w; setOk(true) } } catch { setOk(false) } }
    void prendre(); document.addEventListener('visibilitychange', prendre)
    return () => { fini = true; document.removeEventListener('visibilitychange', prendre); void v?.release() }
  }, [])
  return ok
}
export function Cuisiner({ r, etape }: { r: Recette; etape: number }) {
  const e = useEtat(), allume = useEcranAllume(), c = calculer(r, e.personnes)
  const N = r.etapes.length, k = Math.min(Math.max(0, etape), N + 1)
  const va = (n: number) => { preparerSon(); remplacer(`/cuisiner/${r.id}/${n}`); scrollTo(0, 0) }
  const s = k >= 1 && k <= N ? r.etapes[k - 1] : undefined
  return <div className="flex min-h-dvh flex-col">
    <header className="sticky top-0 z-20 bg-porcelaine px-4 pb-3 pt-[calc(12px+env(safe-area-inset-top))]"><div className="mx-auto flex max-w-3xl items-center gap-3"><Rond nom="croix" label="Quitter le mode cuisine" onClick={() => remplacer(`/recette/${r.id}`)} className="bg-carte" /><div className="min-w-0 flex-1"><p className="truncate font-semibold">{r.nom}</p><div className="mt-1.5 flex gap-1" role="progressbar" aria-valuemin={0} aria-valuemax={N} aria-valuenow={Math.min(k, N)} aria-label="Avancement">{r.etapes.map((_, j) => <span key={j} className={`h-1.5 flex-1 rounded-full ${j < k ? 'bg-framboise' : 'bg-trait'}`} />)}</div></div></div></header>
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 pb-[230px] pt-3">
      <AnimatePresence mode="wait" initial={false}><motion.div key={k} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: .16 }}>
        {k === 0 && <Avant r={r} allume={allume} />}
        {s && <>
          <div className="mx-auto h-[150px] rounded-3xl bg-email p-4 min-[700px]:h-[210px]"><Geste geste={s.geste} /></div>
          <p className="mt-5 font-semibold text-doux">Étape {k} sur {N}</p><h1 className="mt-1 text-[32px] font-extrabold min-[700px]:text-5xl">{s.titre}</h1>
          <p className="mt-3 text-[22px] leading-[1.45] min-[700px]:text-[28px]">{composer(s.texte, c.ingredients).map((t, j) => t.fort ? <strong key={j} className="bg-[linear-gradient(transparent_62%,var(--email)_62%)] font-bold">{t.texte}</strong> : t.texte)}</p>
          {Object.entries(s.astuces ?? {}).filter(([a]) => e.equipement.includes(a as never)).map(([a, t]) => <p key={a} className="mt-4 rounded-xl bg-carte p-4 text-lg"><strong className="capitalize">{nomEquip(a)}.</strong> {t}</p>)}
          {s.geste === 'four' && s.minuteur && c.moule && <p className="mt-4 text-lg"><strong>Moule :</strong> {c.moule}.</p>}
          {s.minuteur && c.surveiller && (s.geste === 'poele' || s.geste === 'four') && <p className="mt-4 text-lg text-doux">Durée prévue pour {r.portions} personnes : surveille la cuisson.</p>}
          {s.minuteur && <Chrono id={`${r.id}-${k}`} nom={s.nomMinuteur!} recette={r.id} secondes={s.minuteur} />}
        </>}
        {k === N + 1 && <Fin r={r} c={c.ingredients} />}
      </motion.div></AnimatePresence>
    </main>
    {k <= N && <div className="fixed inset-x-0 bottom-0 z-30 border-t border-trait bg-porcelaine px-4 pb-[calc(12px+env(safe-area-inset-bottom))] pt-3"><div className="mx-auto flex max-w-3xl gap-3">{k > 0 && <Bouton genre="contour" className="!min-h-14 flex-1" onClick={() => va(k - 1)}><Icone nom="retour" t={20} />Avant</Bouton>}<Bouton className="!min-h-14 flex-[1.8] text-lg" onClick={() => va(k + 1)}>{k === 0 ? 'Commencer' : k === N ? 'C’est cuisiné' : 'Suivant'}{k > 0 && k < N && <Icone nom="suivant" t={20} />}</Bouton></div></div>}
  </div>
}
function Avant({ r, allume }: { r: Recette; allume?: boolean }) {
  const e = useEtat(), c = calculer(r, e.personnes), [pris, setPris] = useState<string[]>([])
  const premierFour = r.etapes.findIndex(s => s.four) + 1
  return <><Photo r={r} grande charge="eager" className="aspect-[16/9] w-full rounded-2xl" /><h1 className="mt-5 text-[32px] font-extrabold">Sors tes ingrédients</h1><p className="mt-1 text-lg text-doux">Pour {e.personnes} personne{e.personnes > 1 ? 's' : ''}.</p>
    <ul className="mt-4 grid gap-2 min-[700px]:grid-cols-2">{c.ingredients.map(i => { const p = pris.includes(i.id); return <li key={i.id}><button aria-pressed={p} onClick={() => setPris(bascule(pris, i.id))} className={`flex min-h-14 w-full items-center gap-3 rounded-xl px-4 text-left text-lg ${p ? 'bg-feuille-clair line-through opacity-70' : 'bg-carte'}`}><span aria-hidden="true">{INGREDIENTS[i.id].emoji}</span>{phrase(i)}</button></li> })}</ul>
    <div className="mt-5 space-y-3 text-lg">{c.moule && <p><strong>Moule :</strong> {c.moule}.</p>}{premierFour > 0 && <p><strong>Four :</strong> à préchauffer à {r.etapes[premierFour - 1].four} °C, à l’étape {premierFour}.</p>}{c.notes.map(n => <p key={n} className="text-doux">{n}</p>)}{r.securite && <p className="rounded-xl bg-framboise-clair p-4"><strong className="text-framboise">Sécurité.</strong> {r.securite}</p>}
      <p className="rounded-xl bg-carte p-4"><strong>Minuteurs : garde Kifrigo ouvert.</strong> Si tu verrouilles le téléphone ou changes d’application, l’alarme peut ne pas sonner. Le temps restant, lui, sera juste à ton retour. {allume === false ? 'Cet appareil ne permet pas de garder l’écran allumé : règle sa mise en veille.' : 'L’écran reste allumé pendant que tu cuisines.'}</p></div></>
}
function Chrono({ id, nom, recette, secondes }: { id: string; nom: string; recette: string; secondes: number }) {
  const m = useMinuteurs().find(x => x.id === id); useTic(!!m)
  if (!m) return <button onClick={() => lancer(id, nom, recette, secondes)} className="mt-6 flex min-h-[76px] w-full items-center justify-center gap-3 rounded-2xl bg-encre px-5 font-titre text-[24px] font-bold text-porcelaine active:scale-[.98]"><Icone nom="horloge" t={28} />{secondes % 60 ? `Lancer ${horloge(secondes)}` : `Lancer ${duree(secondes / 60)}`}</button>
  const reste = resteDe(m)
  return <div className={`mt-6 rounded-2xl bg-[#23213a] p-5 text-center text-white ${m.sonne ? 'sonne' : ''}`}><p data-minuteur={nom} role={m.sonne ? "alert" : undefined} className="font-titre text-6xl font-extrabold tabular-nums">{horloge(reste)}</p><p className="mt-1">{m.sonne ? 'C’est prêt' : nom}</p><div className="mt-3 flex justify-center gap-3">{!m.sonne && <button className="min-h-12 rounded-xl border-2 border-current px-5 font-semibold" onClick={() => enPause(m) ? reprendre(id) : pause(id)}>{enPause(m) ? 'Reprendre' : 'Pause'}</button>}<button className="min-h-12 rounded-xl border-2 border-current px-5 font-semibold" onClick={() => m.sonne ? arreter(id) : lancer(id, nom, recette, secondes)}>{m.sonne ? 'Arrêter l’alarme' : 'Recommencer'}</button></div></div>
}
function Fin({ r, c }: { r: Recette; c: ReturnType<typeof calculer>['ingredients'] }) {
  const e = useEtat(), [finis, setFinis] = useState<string[]>([])
  const concernes = c.filter(i => e.stock[i.id])
  const compte = (i: typeof c[number]) => { const s = e.stock[i.id]; return s?.q !== undefined && s.u === i.u }
  const sortir = () => remplacer('/')
  return <><Photo r={r} grande charge="eager" className="aspect-[4/3] w-full rounded-2xl min-[700px]:aspect-[2/1]" /><h1 className="mt-5 text-[38px] font-extrabold">Bon appétit !</h1>
    {concernes.length ? <><p className="mt-2 text-lg">Coche ce qui est terminé, et Kifrigo met ta cuisine à jour.</p><ul className="mt-4 space-y-2">{concernes.map(i => { const s = e.stock[i.id], auto = compte(i), reste = auto ? Math.max(0, +(s.q! - i.q).toFixed(2)) : 0; return <li key={i.id}><label className="flex min-h-14 items-center gap-3 rounded-xl bg-carte px-4 text-lg"><input type="checkbox" className="size-6 accent-[#c32449]" checked={finis.includes(i.id) || (auto && !reste)} disabled={auto && !reste} onChange={() => setFinis(bascule(finis, i.id))} /><span className="flex-1">{court(i.id)}{auto && <span className="block text-base text-doux">{reste ? `Il restera ${quantite(reste, i.u)}` : 'Tout est utilisé'}</span>}</span><span className="text-base text-doux">terminé</span></label></li> })}</ul>
      <div className="mt-5 flex flex-wrap gap-3"><Bouton className="flex-1 !min-h-14 text-lg" onClick={() => { modifier(x => ({ stock: deduire(x.stock, c, finis) })); sortir() }}>Mettre à jour ma cuisine</Bouton><Bouton genre="contour" className="!min-h-14" onClick={sortir}>Ne rien changer</Bouton></div></>
      : <><p className="mb-5 mt-2 text-lg text-doux">Aucun de ces ingrédients n’était coché dans Ma cuisine : il n’y a rien à déduire.</p><Bouton onClick={sortir}>Revenir à l’accueil</Bouton></>}</>
}
