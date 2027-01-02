import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { PLATS, accompagnement, bellePhoto, estType, lienPlat, platParId, sansViande, tempsTotal } from '../lib/donnees'
import { changerCourses } from '../lib/courses'
import { chercher } from '../lib/chercher'
import { aNotreFacon } from '../lib/choisi'
import { ecartes, modifier, useEtat, type Etat } from '../lib/etat'
import { proposables } from '../lib/filtres'
import { ROLES, aRechauffer, auPlusTot, dureeMenu, foursDe, heureA, partsPour, planifier, tropTard, type Choix, type Role } from '../lib/menu'
import { duree, environ } from '../lib/quantites'
import type { Plat } from '../lib/types'
import { Bouton, Chercher, Compteur, Feuille, Rond, Visuel, useAvis } from '../ui/Commun'
import { Icone } from '../ui/Icones'
import { useEtapes } from '../ui/etapes'
import { aller } from '../ui/route'

/** Les plats du menu, avec nos remplacements et les bonnes parts. */
export const choixDuMenu = (e: Etat): Choix[] => ROLES.flatMap(([role]) => { const r = platParId(e.menu[role] ?? '')?.recette; return r && (!r.perso || r.etapes.length) ? [{ role, r: aNotreFacon(r, e), personnes: partsPour(role, r, e.personnes) }] : [] })
const VA: Record<Role, (p: Plat) => boolean> = { entree: p => estType(p, 'entree'), plat: p => p.type === 'plat', dessert: p => p.type === 'dessert' }
const LIBRE: Record<Role, string> = { entree: 'Choisis une entrée', plat: 'Choisis un plat', dessert: 'Choisis un dessert' }
const COULEUR: Record<Role, string> = { entree: 'bg-menthe text-[#12211b]', plat: 'bg-tomate text-sur', dessert: 'bg-encre text-fond' }

/** Entrée, plat et dessert : une seule personne, un seul four, et tout est prêt à l'heure. */
export function Menu() {
  const e = useEtat(), avis = useAvis(), [pour, setPour] = useState<Role>(), [q, setQ] = useState(''), [pretes, reessayer] = useEtapes()
  const bons = useMemo(() => proposables(PLATS, e, ecartes(e)).filter(p => p.recette && !p.recette.perso), [e.allergies, e.jamais, e.equipement, e.refus])
  const choix = choixDuMenu(e), poses = useMemo(() => pretes === 'ok' ? planifier(choix) : [], [pretes, JSON.stringify(e.menu), e.personnes, e.echanges]), total = dureeMenu(poses)
  const mettre = (x: Partial<Etat['menu']>) => modifier(s => ({ menu: { ...s.menu, ...x } }))
  const tirer = (role: Role, m: Etat['menu']): string | undefined => {
    const autres = ROLES.flatMap(([r]) => r !== role && m[r] ? [platParId(m[r]!)] : []).filter(p => !!p), pris = new Set(autres.flatMap(p => p.principal)), fours = autres.flatMap(p => foursDe(p.recette!))
    const l = bons.filter(p => VA[role](p) && !accompagnement(p) && bellePhoto(p) && p.id !== m[role] && tempsTotal(p.recette!) <= (role === 'dessert' ? 150 : role === 'plat' ? 75 : 45) && !p.principal.some(i => pris.has(i)) && (!fours.length || foursDe(p.recette!).every(f => fours.includes(f))) && !(role === 'entree' && autres.some(a => !sansViande(a)) && !sansViande(p)))
    return l[Math.floor(Math.random() * l.length)]?.id
  }
  const composer = () => { const m = { ...e.menu }; for (const [r] of ROLES) if (!m[r]) m[r] = tirer(r, m) ?? m[r]; modifier(() => ({ menu: m })) }
  const autre = (r: Role) => { const id = tirer(r, e.menu); if (id) mettre({ [r]: id }); else avis('Aucun autre plat ne passe vos réglages') }
  const courses = () => { const avant = e.courses, nv = choix.filter(c => !avant.some(x => x.id === c.r.id)); modifier(s => changerCourses(s, [...s.courses, ...nv.map(c => ({ id: c.r.id, personnes: Math.max(1, Math.ceil(c.personnes)) }))])); avis(nv.length ? 'Le menu est dans les courses' : 'Tout y est déjà', nv.length ? () => modifier(() => ({ courses: avant })) : undefined) }
  const l = pour ? chercher(bons.filter(VA[pour]), q) : [], rang = (p: Plat) => (e.aimes.includes(p.id) ? 0 : 4) + (p.type === pour ? 0 : 2) + (bellePhoto(p) ? 0 : 1), liste = (q ? l : [...l].sort((a, b) => rang(a) - rang(b))).slice(0, 40)
  const n = choix.length, chaud = aRechauffer(poses), tard = total > 0 && tropTard(e.menu.heure, total), tot = auPlusTot(total)
  return <div className="mx-auto max-w-[1300px] px-[var(--marge)] pt-[calc(26px+env(safe-area-inset-top))] min-[900px]:pt-14">
    <div className="flex items-center gap-3"><h1 className="flex-1 text-[clamp(44px,12vw,96px)]">Le menu</h1></div>
    <p className="mt-3 max-w-prose text-lg text-doux">Entrée, plat, dessert. Kifrigo mélange les étapes dans le bon ordre pour que tout soit prêt à l’heure.</p>
    <div className="mt-6 grid gap-10 min-[1000px]:grid-cols-[1fr_1fr] min-[1000px]:gap-16">
      <div>
        <ol className="space-y-3">{ROLES.map(([r, nom]) => { const p = platParId(e.menu[r] ?? ''); return <li key={r} className="flex min-h-[124px] items-stretch gap-3 rounded-[26px] bg-surface p-2.5">
          <button onClick={() => p ? aller(lienPlat(p)) : setPour(r)} aria-label={p ? `Ouvrir ${p.nom}` : LIBRE[r]} className="relative w-[112px] shrink-0 overflow-hidden rounded-[18px] bg-fond min-[900px]:w-[150px]"><AnimatePresence initial={false} mode="popLayout">{p ? <motion.span key={p.id} initial={{ opacity: 0, scale: 1.2 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: .35 }} className="absolute inset-0"><Visuel p={p} className="h-full w-full" /></motion.span> : <span className="absolute inset-0 grid place-items-center text-doux"><Icone nom="plus" t={30} /></span>}</AnimatePresence></button>
          <div className="flex min-w-0 flex-1 flex-col py-1"><p className="text-sm font-semibold text-doux">{nom}{p && r === 'entree' && p.type === 'plat' && ', en demi-portion'}</p>
            <p className="mt-1 flex-1 font-titre text-[20px] font-bold leading-[1.08] [font-stretch:84%]">{p ? p.nom : <span className="text-doux">{LIBRE[r]}</span>}{p?.recette && tempsTotal(p.recette) > 0 && <span className="mt-1 block font-sans text-sm font-normal text-doux">{environ(tempsTotal(p.recette))}</span>}</p>
            <div className="-ml-2 flex items-center"><Rond nom="de" label={`Au hasard : ${nom.toLowerCase()}`} onClick={() => autre(r)} className="!size-11" /><button onClick={() => { setQ(''); setPour(r) }} className="min-h-11 px-2 font-semibold underline underline-offset-4">Choisir</button>{p && <Rond nom="croix" label={`Enlever ${p.nom}`} onClick={() => mettre({ [r]: undefined })} className="!size-11 ml-auto" />}</div></div></li> })}</ol>
        {ROLES.some(([r]) => !e.menu[r]) && <Bouton genre={n ? 'contour' : 'plein'} className="mt-3 w-full" onClick={composer}><Icone nom="de" t={22} />{n ? 'Compléter au hasard' : 'Composer un menu au hasard'}</Bouton>}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4"><Compteur n={e.personnes} changer={p => modifier(() => ({ personnes: p }))} unite="personne" />
          <label className="flex min-h-13 items-center gap-3 rounded-full bg-surface py-1 pl-5 pr-2 font-semibold">À table à<input type="time" value={e.menu.heure} onChange={x => x.target.value && mettre({ heure: x.target.value })} className="min-h-11 rounded-full bg-fond px-4 text-lg font-bold outline-none focus-visible:outline-3 focus-visible:outline-tomate" /></label></div>
        {tard && <p className="mt-4 rounded-[20px] bg-alerte-clair p-4"><strong className="text-alerte">Trop juste pour {e.menu.heure.replace(':', ' h ')}.</strong> En commençant maintenant, tout sera prêt vers {tot.replace(':', ' h ')}. <button onClick={() => mettre({ heure: tot })} className="min-h-11 font-semibold underline underline-offset-4">Manger à {tot.replace(':', ' h ')}</button></p>}
        {n > 0 && <div className="mt-5 flex flex-wrap gap-3">{pretes === 'ok' && <Bouton className="flex-1 !min-h-15 whitespace-nowrap text-lg" onClick={() => aller('/cuisiner/menu')}>Cuisiner le menu</Bouton>}<Bouton genre="contour" className="flex-1 !min-h-15 whitespace-nowrap" onClick={courses}><Icone nom="panier" t={22} />Dans les courses</Bouton></div>}
      </div>
      {n > 0 && <section><h2 className="text-[34px] min-[900px]:text-5xl">Dans l’ordre</h2>
        {pretes === 'ko' ? <p className="mt-4">Les étapes n’ont pas pu être chargées. <button className="min-h-11 font-semibold underline underline-offset-4" onClick={reessayer}>Réessayer</button></p> : pretes !== 'ok' ? <p className="mt-4 text-doux">Un instant…</p> : <>
          <p className="mt-2 text-lg">Commence à <strong>{heureA(e.menu.heure, -total).replace(':', ' h ')}</strong>, soit {duree(total)} avant de manger. <span className="text-doux">Les heures sont des repères, pour une personne et un seul four.</span></p>
          {chaud.length > 0 && <p className="mt-4 rounded-[20px] bg-surface p-4"><strong>Un seul four, deux températures.</strong> {chaud.join(' et ')} : cuit en avance, à repasser 5 min au four chaud juste avant de servir. Pour éviter ça, change un des plats.</p>}
          <ol className="mt-5" data-ordre>{poses.map((p, k) => <li key={k} data-role={p.role} className="grid grid-cols-[52px_12px_1fr] gap-x-3"><span className="chiffre pt-0.5 text-right text-[17px]">{heureA(e.menu.heure, p.debut)}</span><span aria-hidden="true" className="flex flex-col items-center"><span className={`mt-1.5 size-3 shrink-0 rounded-full ${COULEUR[p.role]}`} /><span className="w-0.5 flex-1 bg-trait" /></span><div className="pb-5"><h3 className="text-[19px]">{p.etape.titre}</h3><p className="text-doux">{ROLES.find(r => r[0] === p.role)![1]}{p.etape.minuteur ? `, ${duree(Math.max(1, Math.round(p.etape.minuteur / 60)))}` : ''}</p></div></li>)}
            <li className="grid grid-cols-[52px_12px_1fr] gap-x-3"><span className="chiffre pt-0.5 text-right text-[17px]">{heureA(e.menu.heure, 0)}</span><span aria-hidden="true" className="mt-1 size-3 rounded-full bg-basilic" /><h3 className="text-[19px]">À table !</h3></li></ol></>}
      </section>}
    </div>
    <Feuille titre={pour ? LIBRE[pour] : ''} ouvert={!!pour} fermer={() => setPour(undefined)}><div className="mb-4 flex"><Chercher valeur={q} changer={setQ} texte={pour === 'dessert' ? 'Mousse, tarte, poire…' : pour === 'entree' ? 'Velouté, œuf, avocat…' : 'Gratin, curry, saumon…'} /></div>
      <div className="space-y-2">{liste.map(p => <button key={p.id} data-choix={p.id} onClick={() => { mettre({ [pour!]: p.id }); setPour(undefined) }} className="flex w-full items-center gap-3 rounded-[20px] bg-surface p-2 pr-4 text-left"><span className="relative size-14 shrink-0 overflow-hidden rounded-[14px]"><Visuel p={p} className="absolute inset-0 h-full w-full" /></span><span className="flex-1 font-semibold">{p.nom}<span className="block text-sm font-normal text-doux">{environ(tempsTotal(p.recette!))}</span></span>{e.aimes.includes(p.id) && <Icone nom="coeur" t={18} plein />}</button>)}{!liste.length && <p className="py-4 text-doux">Aucune recette ne porte ce nom.</p>}</div></Feuille>
  </div>
}
