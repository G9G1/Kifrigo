import { useMemo, useState } from 'react'
import { PLATS } from '../lib/donnees'
import { modifier, useEtat } from '../lib/etat'
import { proposables } from '../lib/filtres'
import { CONTINENTS, PAYS, alphabetique, chercherPays, compterPays, drapeau, memeEsprit, menuDuPays, paysDe, typiques, voisins, type Pays } from '../lib/pays'
import type { Plat, TypeRecette } from '../lib/types'
import { Bouton, Chercher, Puce, useAvis } from '../ui/Commun'
import { Roue } from '../ui/Aide'
import { Icone } from '../ui/Icones'
import { aller } from '../ui/route'
import { Grille } from './Recettes'

const SECTIONS: [TypeRecette, string][] = [['entree', 'Entrées'], ['plat', 'Plats'], ['dessert', 'Desserts'], ['gouter', 'Goûters et boissons']]
const PAGE = 24
// Gardés en mémoire pour retrouver sa place en revenant d'un pays ou d'une recette.
const memoire: { texte: string; continent?: string; code?: string; type?: TypeRecette; montre: number } = { texte: '', montre: PAGE }
const recettes = (n: number) => `${n} recette${n > 1 ? 's' : ''}`
const tete = 'bg-heros pb-7 pt-[calc(26px+env(safe-area-inset-top))] text-white min-[900px]:pb-10 min-[900px]:pt-14'
const cadre = 'mx-auto max-w-[1500px] px-[var(--marge)]'

export const Drapeau = ({ code, className = '' }: { code: string; className?: string }) => <span aria-hidden="true" className={`drapeau leading-none ${className}`}>{drapeau(code)}</span>
function Tuile({ p, n }: { p: Pays; n: number }) {
  return <button data-pays={p.code} onClick={() => aller('/pays/' + p.code)} className="flex min-h-[76px] items-center gap-2.5 rounded-[20px] bg-surface px-3 py-2.5 text-left transition-transform active:scale-[.97]">
    <Drapeau code={p.code} className="shrink-0 text-[32px]" /><span className="min-w-0"><span lang="fr" className="block text-[15px] font-semibold leading-tight hyphens-auto [overflow-wrap:break-word]">{p.nom}</span><span className="mt-0.5 block text-sm text-doux">{n ? recettes(n) : 'Idées voisines'}</span></span></button>
}
const Tuiles = ({ l, nb }: { l: Pays[]; nb: Map<string, number> }) => <div className="grid grid-cols-2 gap-2.5 min-[640px]:grid-cols-3 min-[1000px]:grid-cols-4 min-[1300px]:grid-cols-5">{l.map(p => <Tuile key={p.code} p={p} n={nb.get(p.code)!} />)}</div>
/** Les pays les plus fournis, pour l'accueil et le haut de la liste. */
export const lesPlusFournis = (nb: Map<string, number>, max: number) => [...PAYS].sort((a, b) => nb.get(b.code)! - nb.get(a.code)!).slice(0, max)

/** Tous les pays du monde, avec leur drapeau. */
export function ListePays() {
  const e = useEtat(), [v, setV] = useState({ ...memoire })
  const poser = (x: Partial<typeof memoire>) => { Object.assign(memoire, x); setV({ ...memoire }) }
  const nb = useMemo(() => compterPays(proposables(PLATS, e)), [e.allergies, e.jamais, e.equipement])
  const trouves = v.texte.trim() ? chercherPays(v.texte) : undefined
  return <>
    <header className={tete}><div className={cadre}>
      <Roue className="bg-white/15 text-white" /><h1 className="text-[clamp(40px,11vw,76px)] !leading-none">Quel pays ce soir ?</h1><p className="mt-3 max-w-prose text-lg">Choisis un pays : ses entrées, ses plats et ses desserts, pour une soirée à thème.</p>
      <div className="mt-6 flex max-w-3xl [&_input]:text-lg [&_input]:placeholder:text-[#12211b]/70 [&_label]:h-15 [&_label]:bg-white [&_label]:text-[#12211b]"><Chercher valeur={v.texte} changer={texte => poser({ texte })} texte="Italie, Japon, Mexique…" /></div></div></header>
    {!trouves && <div className="onglets sticky top-0 z-20 bg-fond py-3" role="group" aria-label="Continent"><Puce actif={!v.continent} onClick={() => poser({ continent: undefined })}>Tout le monde</Puce>{CONTINENTS.map(c => <Puce key={c} actif={v.continent === c} onClick={() => poser({ continent: v.continent === c ? undefined : c })}>{c}</Puce>)}</div>}
    <div className={`${cadre} space-y-10 pt-4`}>
      {trouves ? trouves.length ? <Tuiles l={trouves} nb={nb} /> : <p className="py-6 text-lg">Aucun pays ne s’appelle « {v.texte.trim()} ».</p> : <>
        {!v.continent && <section><h2 className="mb-4 text-[28px] min-[900px]:text-4xl">Les plus fournis</h2><Tuiles l={lesPlusFournis(nb, 12)} nb={nb} /></section>}
        {CONTINENTS.filter(c => !v.continent || c === v.continent).map(c => <section key={c}><h2 className="mb-4 text-[28px] min-[900px]:text-4xl">{c}</h2><Tuiles l={alphabetique(PAYS.filter(p => p.continent === c))} nb={nb} /></section>)}</>}
    </div>
  </>
}

/** Un pays : tout ce qui se mange là-bas, de l'entrée au dessert. */
export function PagePays({ code }: { code: string }) {
  const e = useEtat(), avis = useAvis(), p = paysDe(code)
  if (memoire.code !== code) Object.assign(memoire, { code, type: undefined, montre: PAGE })
  const [type, setType] = useState(memoire.type), [montre, setMontre] = useState(memoire.montre)
  const ok = useMemo(() => proposables(PLATS, e), [e.allergies, e.jamais, e.equipement])
  const nb = useMemo(() => compterPays(ok), [ok]), l = useMemo(() => typiques(code, ok), [code, ok]), autres = useMemo(() => memeEsprit(code, ok), [code, ok])
  if (!p) return <ListePays />
  const sections = SECTIONS.map(([t, nom]) => [t, nom, l.filter(x => x.type === t)] as const).filter(x => x[2].length)
  const choisi = sections.some(s => s[0] === type) ? type : undefined, suite = choisi ? autres.filter(x => x.type === choisi) : autres
  const caches = typiques(code).length - l.length, choisir = (t?: TypeRecette) => { memoire.type = t; memoire.montre = PAGE; setType(t); setMontre(PAGE) }
  const menu = () => { const avant = e.menu; modifier(s => ({ menu: { ...menuDuPays(l), heure: s.menu.heure } })); aller('/menu'); avis(`Soirée ${p.nom} : ton menu est prêt`, () => modifier(() => ({ menu: avant }))) }
  const detail = (_: Plat) => ({})
  return <>
    <header className={tete}><div className={cadre}><Roue className="bg-white/15 text-white" />
      <button onClick={() => aller('/pays')} className="-ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-full px-2 font-semibold"><Icone nom="retour" t={20} />Tous les pays</button>
      <div className="mt-3 flex items-center gap-4"><Drapeau code={code} className="shrink-0 text-[clamp(56px,17vw,110px)]" /><div className="min-w-0"><h1 lang="fr" className={`${Math.max(...p.nom.split(/[ -]/).map(m => m.length)) > 10 || p.nom.length > 20 ? 'text-[clamp(24px,7vw,64px)]' : 'text-[clamp(32px,9.4vw,80px)]'} !leading-none hyphens-auto [overflow-wrap:break-word]`}>{p.nom}</h1><p className="mt-2 text-lg" data-compteur={l.length}>{l.length ? recettes(l.length) : p.region}</p></div></div></div></header>
    {sections.length > 1 && <div className="onglets sticky top-0 z-20 bg-fond py-3" role="group" aria-label="Que montrer"><Puce actif={!choisi} onClick={() => choisir()}>Tout</Puce>{sections.map(([t, nom, x]) => <Puce key={t} actif={choisi === t} onClick={() => choisir(choisi === t ? undefined : t)}>{nom} <span className="opacity-70">{x.length}</span></Puce>)}</div>}
    <div className={`${cadre} space-y-12 pt-5`}>
      {l.some(x => x.type === 'plat') && l.some(x => x.type !== 'plat') && !choisi && <button data-menu-pays onClick={menu} className="flex w-full items-center gap-4 rounded-[24px] bg-menthe p-4 pr-5 text-left text-[#12211b] transition-transform active:scale-[.98] min-[700px]:max-w-xl"><span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#12211b] text-white"><Icone nom="de" t={26} /></span><span><span className="block text-lg font-bold">Composer le menu de la soirée</span><span className="block">Kifrigo choisit pour toi, tout prêt à l’heure</span></span></button>}
      {!l.length && <p className="max-w-prose text-lg">{caches ? 'Tes allergies, tes « jamais » ou ton matériel cachent toutes les recettes de ce pays.' : 'Kifrigo n’a pas encore de recette de ce pays.'} En attendant, voici les cuisines les plus proches.</p>}
      {sections.filter(s => !choisi || s[0] === choisi).map(([t, nom, x]) => <section key={t} data-section={t}><h2 className="mb-5 text-[30px] min-[900px]:text-5xl">{nom}</h2><Grille l={x} detail={detail} /></section>)}
      {l.length > 0 && caches > 0 && <p className="text-doux">{caches} autre{caches > 1 ? 's' : ''} recette{caches > 1 ? 's' : ''} cachée{caches > 1 ? 's' : ''} par tes allergies, tes « jamais » ou ton matériel.</p>}
      {suite.length > 0 && <section data-section="esprit"><h2 className="text-[30px] min-[900px]:text-5xl">Dans le même esprit</h2><p className="mb-5 mt-2 text-doux">Des variantes inspirées de cette cuisine.</p><Grille l={suite.slice(0, montre)} detail={detail} />
        {suite.length > montre && <Bouton genre="contour" className="mt-8 w-full" onClick={() => { memoire.montre = montre + PAGE; setMontre(montre + PAGE) }}>En voir {Math.min(PAGE, suite.length - montre)} de plus</Bouton>}</section>}
      {l.length < 6 && <section><h2 className="mb-4 text-[28px] min-[900px]:text-4xl">Pas loin de là</h2><Tuiles l={voisins(p, nb)} nb={nb} /></section>}
    </div>
  </>
}
