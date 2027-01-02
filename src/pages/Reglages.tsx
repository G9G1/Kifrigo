import { useState, type ReactNode } from 'react'
import { ALLERGENES, EQUIPEMENTS, FAMILLES, INGREDIENTS, PLATS, platParId } from '../lib/donnees'
import { photosEnTexte, reprendrePhotos } from '../lib/photos'
import { bascule, ecartes, modifier, reprendrePlat, restaurer, sauvegarde, useEtat, type Etat } from '../lib/etat'
import { nomIngredient, proposables } from '../lib/filtres'
import { SYNCHRO_PRETE } from '../lib/synchro'
import { normaliser } from '../lib/liste-libre'
import { ChoixAlarme } from '../ui/Alarme'
import { Bouton, Chercher, Compteur, Puce, Rond, useAvis } from '../ui/Commun'
import { BlocSynchro } from '../ui/Synchro'
import { Icone } from '../ui/Icones'
import { aller, retour } from '../ui/route'
import { Decouvrir } from './Aide'

function Equip() { const e = useEtat(); return <div className="flex flex-wrap gap-2">{EQUIPEMENTS.map(x => <Puce key={x.id} actif={e.equipement.includes(x.id)} onClick={() => modifier(s => ({ equipement: bascule(s.equipement, x.id) }))}><span aria-hidden="true">{x.emoji}</span>{x.nom}</Puce>)}</div> }
function Allergies() { const e = useEtat(); return <><div className="flex flex-wrap gap-2">{Object.entries(ALLERGENES).map(([k, n]) => <Puce danger key={k} actif={e.allergies.includes(k)} onClick={() => modifier(s => ({ allergies: bascule(s.allergies, k) }))}>{n}</Puce>)}</div><p className="mt-3 text-sm text-doux">Une recette qui contient un allergène coché n’apparaît nulle part. La composition varie selon les marques : vérifie toujours les étiquettes, surtout pour les traces.</p></> }
function Jamais() {
  const e = useEtat(), [q, setQ] = useState(''), n = normaliser(q)
  const l = [...Object.entries(FAMILLES).map(([id, f]) => ({ id, noms: [f.nom] })), ...Object.entries(INGREDIENTS).map(([id, i]) => ({ id, noms: [i.nom, i.pluriel, ...i.synonymes] }))]
  const montres = n ? l.filter(x => x.noms.some(m => normaliser(m).includes(n))).map(x => x.id).slice(0, 40) : e.jamais
  return <><div className="mb-3 flex"><Chercher valeur={q} changer={setQ} texte="Ex. : champignons" /></div><div className="flex flex-wrap gap-2">{montres.map(id => <Puce danger key={id} actif={e.jamais.includes(id)} onClick={() => modifier(s => ({ jamais: bascule(s.jamais, id) }))}>{nomIngredient(id)}</Puce>)}</div>{!montres.length && <p className="text-sm text-doux">{n ? 'Aucun aliment ne porte ce nom.' : 'Aucun aliment exclu.'}</p>}</>
}
const Bloc = ({ titre, aide, children }: { titre: string; aide?: string; children: ReactNode }) => <section><h2 className="text-[28px]">{titre}</h2>{aide && <p className="mt-1 text-doux">{aide}</p>}<div className="mt-3">{children}</div></section>

export function Reglages() {
  const e = useEtat(), avis = useAvis(), n = proposables(PLATS, e).length
  return <div className="mx-auto max-w-3xl px-[var(--marge)] pt-[calc(26px+env(safe-area-inset-top))] min-[900px]:pt-14">
    <Rond nom="retour" label="Retour" onClick={() => retour('/')} className="mb-4 bg-surface" />
    <h1 className="text-[clamp(44px,12vw,96px)]">Réglages</h1>
    <p className="mt-2 font-semibold" aria-live="polite">{n} recette{n > 1 ? 's' : ''} sur {PLATS.length} {n > 1 ? 'conviennent' : 'convient'} à ces réglages.</p>
    <button onClick={() => aller('/aide')} className="mt-6 flex w-full items-center gap-4 rounded-[24px] bg-heros p-4 pr-5 text-left text-white transition-transform active:scale-[.98]"><span className="grid size-12 shrink-0 place-items-center rounded-full bg-menthe text-[#12211b]"><Icone nom="ampoule" t={26} /></span><span className="flex-1"><span className="block text-lg font-bold">Comment ça marche</span><span className="block text-white/85">Tout ce que Kifrigo sait faire, et les gestes de cuisine</span></span><Icone nom="suivant" t={22} /></button>
    <div className="mt-9 space-y-12">
      <Bloc titre="Vous êtes combien ?"><Compteur n={e.personnes} changer={p => modifier(() => ({ personnes: p }))} unite="personne" /></Bloc>
      <Bloc titre="Votre équipement" aide="Kifrigo cache ce que vous ne pouvez pas cuire et adapte les conseils à vos appareils."><Equip /></Bloc>
      <Bloc titre="Allergies"><Allergies /></Bloc>
      <Bloc titre="Jamais dans l’assiette" aide="Les aliments que l’un de vous refuse de manger."><Jamais /></Bloc>
      <Bloc titre="Apparence"><div className="flex flex-wrap gap-2">{([['auto', 'Comme l’appareil'], ['clair', 'Clair'], ['sombre', 'Sombre']] as [Etat['theme'], string][]).map(([k, t]) => <Puce key={k} actif={e.theme === k} onClick={() => modifier(() => ({ theme: k }))}>{t}</Puce>)}</div></Bloc>
      <Bloc titre="Alarme des minuteurs"><ChoixAlarme /></Bloc>
      <Bloc titre="Animations" aide="Coupe les images qui bougent et le défilement automatique."><div className="flex gap-2"><Puce actif={e.mouvement} onClick={() => modifier(() => ({ mouvement: true }))}>Avec</Puce><Puce actif={!e.mouvement} onClick={() => modifier(() => ({ mouvement: false }))}>Sans</Puce></div></Bloc>
      {ecartes(e).length > 0 && <Bloc titre="Écartés aujourd’hui" aide="Ils reviendront demain. Touche un plat pour le revoir tout de suite."><div className="flex flex-wrap gap-2">{ecartes(e).map(id => { const p = platParId(id); return p && <Puce key={id} actif={false} onClick={() => reprendrePlat(id)}>{p.nom}</Puce> })}</div></Bloc>}
      <Bloc titre="Installer sur le téléphone"><p className="text-doux"><strong className="text-encre">iPhone ou iPad :</strong> dans Safari, touche Partager, puis « Sur l’écran d’accueil ».</p><p className="mt-2 text-doux"><strong className="text-encre">Android ou PC :</strong> dans Chrome, ouvre le menu, puis « Installer l’application ».</p></Bloc>
      {SYNCHRO_PRETE && <Bloc titre="Synchroniser les appareils" aide="Les mêmes favoris, courses, repas, recettes et photos sur le téléphone et la tablette."><BlocSynchro /></Bloc>}
      <Bloc titre="Sauvegarde" aide="Garde une copie, ou passe tes favoris, tes photos et tes réglages sur un autre téléphone."><div className="flex flex-wrap gap-2.5">
        <Bouton genre="contour" onClick={async () => { const photos = await photosEnTexte(), a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([sauvegarde(photos)], { type: 'application/json' })); a.download = 'kifrigo-sauvegarde.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000) }}>Télécharger ma sauvegarde</Bouton>
        <label className="inline-flex min-h-13 cursor-pointer items-center rounded-full bg-surface px-6 font-semibold focus-within:outline-3 focus-within:outline-tomate">Reprendre une sauvegarde<input type="file" accept="application/json,.json" className="sr-only" onChange={async x => { const f = x.target.files?.[0]; x.target.value = ''; if (!f) return; const t = await f.text(); if (!restaurer(t)) return avis('Ce fichier ne vient pas de Kifrigo'); const rate = await reprendrePhotos(JSON.parse(t).photos); avis(rate ? `Sauvegarde reprise, sauf ${rate} photo${rate > 1 ? 's' : ''}` : 'Sauvegarde reprise') }} /></label></div></Bloc>
    </div>
  </div>
}
export function Bienvenue({ finir }: { finir: () => void }) {
  const e = useEtat(), [k, setK] = useState(0), [vu, setVu] = useState(false)
  const ecrans = [
    { t: 'Qu’est-ce qu’il y a dans votre cuisine ?', a: 'Coche vos appareils. Tu pourras les changer dans les réglages.', c: <Equip /> },
    { t: 'Qu’est-ce que vous ne mangez pas ?', a: 'Laisse vide si vous mangez de tout.', c: <><h2 className="mb-3 text-2xl">Allergies</h2><Allergies /><h2 className="mb-3 mt-8 text-2xl">Jamais dans l’assiette</h2><Jamais /></> },
    { t: 'Vous êtes combien à table ?', a: 'Les quantités seront prêtes pour ce nombre. Tu pourras le changer à chaque recette.', c: <Compteur n={e.personnes} changer={p => modifier(() => ({ personnes: p }))} unite="personne" /> },
  ]
  if (!vu) return <Decouvrir finir={() => { setVu(true); scrollTo(0, 0) }} mot="Régler ma cuisine" />
  const s = ecrans[k]
  return <main className="flex min-h-dvh flex-col bg-heros text-white"><div className="mx-auto w-full max-w-2xl px-5 pb-6 pt-[calc(24px+env(safe-area-inset-top))]"><img src="./logo.svg" alt="" className="size-14 rounded-2xl" /><h1 className="mt-5 text-[clamp(36px,9.5vw,60px)]">{s.t}</h1><p className="mt-2 text-lg">{s.a}</p></div>
    <div className="flex flex-1 flex-col rounded-t-[30px] bg-fond text-encre"><div className="mx-auto w-full max-w-2xl flex-1 px-5 py-6">{s.c}</div>
      <div className="sticky bottom-0 mx-auto flex w-full max-w-2xl items-center gap-3 bg-fond px-5 pb-[calc(20px+env(safe-area-inset-bottom))] pt-3">{k > 0 && <Bouton genre="contour" onClick={() => setK(k - 1)}>Retour</Bouton>}<Bouton className="flex-1" onClick={() => k < ecrans.length - 1 ? setK(k + 1) : finir()}>{k < ecrans.length - 1 ? 'Continuer' : 'Voir les recettes'}</Bouton></div></div></main>
}
