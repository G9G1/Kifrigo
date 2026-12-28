import { useState, type ReactNode } from 'react'
import { ALLERGENES, EQUIPEMENTS, FAMILLES, INGREDIENTS, RECETTES } from '../lib/donnees'
import { bascule, modifier, useEtat, type Etat } from '../lib/etat'
import { nomIngredient, recettesPour } from '../lib/filtres'
import { normaliser } from '../lib/liste-libre'
import { Bouton, Compteur, Puce } from '../ui/Commun'

function Equip() { const e = useEtat(); return <div className="flex flex-wrap gap-2">{EQUIPEMENTS.map(x => <Puce key={x.id} actif={e.equipement.includes(x.id)} onClick={() => modifier(s => ({ equipement: bascule(s.equipement, x.id) }))}><span aria-hidden="true">{x.emoji}</span>{x.nom}</Puce>)}</div> }
function Allergies() { const e = useEtat(); return <><div className="flex flex-wrap gap-2">{Object.entries(ALLERGENES).map(([k, n]) => <Puce danger key={k} actif={e.allergies.includes(k)} onClick={() => modifier(s => ({ allergies: bascule(s.allergies, k) }))}>{n}</Puce>)}</div><p className="mt-3 text-sm text-doux">Une recette qui contient un allergène coché n’apparaît nulle part. La composition varie selon les marques : vérifie toujours les étiquettes, surtout pour les traces.</p></> }
function Jamais() {
  const e = useEtat(), [q, setQ] = useState(''), n = normaliser(q)
  const l = [...Object.entries(FAMILLES).map(([id, f]) => ({ id, noms: [f.nom] })), ...Object.entries(INGREDIENTS).map(([id, i]) => ({ id, noms: [i.nom, i.pluriel, ...i.synonymes] }))]
  const montres = n ? l.filter(x => x.noms.some(m => normaliser(m).includes(n))).map(x => x.id) : e.jamais
  return <><input type="search" value={q} onChange={x => setQ(x.target.value)} placeholder="Ex. : champignons" aria-label="Chercher un aliment à exclure" className="mb-3 h-12 w-full rounded-xl border-2 border-trait bg-carte px-3 text-base" /><div className="flex flex-wrap gap-2">{montres.map(id => <Puce danger key={id} actif={e.jamais.includes(id)} onClick={() => modifier(s => ({ jamais: bascule(s.jamais, id) }))}>{nomIngredient(id)}</Puce>)}</div>{!montres.length && <p className="text-sm text-doux">{n ? 'Aucune recette ne contient cet aliment pour l’instant.' : 'Aucun aliment exclu.'}</p>}</>
}
const Bloc = ({ titre, aide, children }: { titre: string; aide?: string; children: ReactNode }) => <section><h2 className="text-xl font-bold">{titre}</h2>{aide && <p className="mt-1 text-doux">{aide}</p>}<div className="mt-3">{children}</div></section>

export function Reglages() {
  const e = useEtat(), n = recettesPour(e).length
  return <div className="mx-auto max-w-3xl px-[var(--marge)] pt-[calc(18px+env(safe-area-inset-top))]">
    <h1 className="text-[28px] font-extrabold">Réglages</h1>
    <p className="mt-2 font-semibold" aria-live="polite">{n} recette{n > 1 ? 's' : ''} sur {RECETTES.length} {n > 1 ? 'conviennent' : 'convient'} à ces réglages.</p>
    <div className="mt-6 space-y-9">
      <Bloc titre="Vous êtes combien ?"><Compteur n={e.personnes} changer={p => modifier(() => ({ personnes: p }))} unite="personne" /></Bloc>
      <Bloc titre="Votre équipement" aide="Kifrigo cache ce que vous ne pouvez pas cuire et adapte les conseils à vos appareils."><Equip /></Bloc>
      <Bloc titre="Allergies"><Allergies /></Bloc>
      <Bloc titre="Jamais dans l’assiette" aide="Les aliments que l’un de vous refuse de manger."><Jamais /></Bloc>
      <Bloc titre="Apparence"><div className="flex flex-wrap gap-2">{([['auto', 'Comme l’appareil'], ['clair', 'Clair'], ['sombre', 'Sombre']] as [Etat['theme'], string][]).map(([k, t]) => <Puce key={k} actif={e.theme === k} onClick={() => modifier(() => ({ theme: k }))}>{t}</Puce>)}</div></Bloc>
      <Bloc titre="Installer sur le téléphone"><p className="text-doux"><strong className="text-encre">iPhone ou iPad :</strong> dans Safari, touche Partager, puis « Sur l’écran d’accueil ».</p><p className="mt-2 text-doux"><strong className="text-encre">Android ou PC :</strong> dans Chrome, ouvre le menu, puis « Installer l’application ».</p></Bloc>
      <p className="text-sm text-doux">Tout est enregistré sur cet appareil uniquement.</p>
    </div>
  </div>
}
export function Bienvenue({ finir }: { finir: () => void }) {
  const e = useEtat(), [k, setK] = useState(0)
  const ecrans = [
    { t: 'Qu’est-ce qu’il y a dans votre cuisine ?', a: 'Coche vos appareils. Tu pourras les changer dans les réglages.', c: <Equip /> },
    { t: 'Des allergies ?', a: 'Laisse vide si vous n’en avez pas.', c: <Allergies /> },
    { t: 'Des aliments que vous ne mangez jamais ?', a: 'Cherche-les pour qu’ils disparaissent des propositions.', c: <Jamais /> },
    { t: 'Vous êtes combien à table ?', a: 'Les quantités seront prêtes pour ce nombre. Tu pourras le changer à chaque recette.', c: <Compteur n={e.personnes} changer={p => modifier(() => ({ personnes: p }))} unite="personne" /> },
  ]
  const s = ecrans[k]
  return <main className="flex min-h-dvh flex-col bg-email"><div className="mx-auto w-full max-w-2xl px-5 pb-6 pt-[calc(24px+env(safe-area-inset-top))]"><img src="./icone.svg" alt="" className="size-14 rounded-2xl" /><h1 className="mt-5 text-[34px] font-extrabold">{s.t}</h1><p className="mt-2 text-lg">{s.a}</p></div>
    <div className="flex flex-1 flex-col rounded-t-3xl bg-porcelaine"><div className="mx-auto w-full max-w-2xl flex-1 px-5 py-6">{s.c}</div>
      <div className="sticky bottom-0 mx-auto flex w-full max-w-2xl items-center gap-3 bg-porcelaine px-5 pb-[calc(20px+env(safe-area-inset-bottom))] pt-3">{k > 0 && <Bouton genre="contour" onClick={() => setK(k - 1)}>Retour</Bouton>}<Bouton className="flex-1" onClick={() => k < ecrans.length - 1 ? setK(k + 1) : finir()}>{k < ecrans.length - 1 ? 'Continuer' : 'Voir les recettes'}</Bouton></div></div></main>
}
