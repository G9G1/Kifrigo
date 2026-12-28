import { useState } from 'react'
import { ALLERGENES, CUISSONS, EQUIPEMENTS, INGREDIENTS, allergenesDe, sansViande } from '../lib/donnees'
import { disponibles, modifier, useEtat } from '../lib/etat'
import { autorisee, manquants } from '../lib/filtres'
import { calculer, composer, duree, quantite, reste } from '../lib/quantites'
import type { Recette } from '../lib/types'
import { Bouton, Compteur, Photo, Rond } from '../ui/Commun'
import { Icone } from '../ui/Icones'
import { aller, retour } from '../ui/route'

export const nomEquip = (id: string) => EQUIPEMENTS.find(x => x.id === id)!.nom.toLowerCase()
export function Fiche({ r }: { r: Recette }) {
  const e = useEtat(), [video, setVideo] = useState(false)
  const c = calculer(r, e.personnes), m = manquants(r, disponibles(e)), all = allergenesDe(r)
  const temps = [['Préparation', r.temps.preparation], ['Cuisson', r.temps.cuisson], ['Repos', r.temps.repos]].filter(t => t[1]) as [string, number][]
  return <article>
    <div className="relative mx-auto max-w-5xl min-[900px]:px-[var(--marge)] min-[900px]:pt-8"><Photo r={r} grande charge="eager" className="aspect-[4/3] w-full min-[900px]:aspect-[21/9] min-[900px]:rounded-3xl" />
      <Rond nom="retour" label="Retour" onClick={() => retour('/recettes')} className="absolute left-4 top-[calc(14px+env(safe-area-inset-top))] bg-carte min-[900px]:left-[calc(var(--marge)+16px)] min-[900px]:top-12" /></div>
    <div className="mx-auto max-w-5xl px-[var(--marge)] pt-5">
      <h1 className="text-[34px] font-extrabold min-[900px]:text-5xl">{r.nom}</h1>
      <dl className="mt-4 flex flex-wrap gap-x-7 gap-y-3">{temps.map(([n, t]) => <div key={n}><dt className="text-sm text-doux">{n}</dt><dd className="font-titre text-xl font-bold">{duree(t)}</dd></div>)}<div><dt className="text-sm text-doux">Difficulté</dt><dd className="font-titre text-xl font-bold">{['Facile', 'Moyen', 'Exigeant'][r.difficulte - 1]}</dd></div></dl>
      {!autorisee(r, e) && <p className="mt-4 rounded-xl bg-framboise-clair p-4 font-semibold text-framboise">Attention : cette recette ne respecte pas tes réglages (allergie, aliment exclu ou équipement).</p>}
      <div className="mt-7 grid gap-9 min-[900px]:grid-cols-[1fr_1.1fr]">
        <section>
          <div className="rounded-2xl bg-email p-4"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="text-xl font-bold">Ingrédients</h2><Compteur n={e.personnes} changer={p => modifier(() => ({ personnes: p }))} unite="personne" /></div>
            <ul className="mt-3 divide-y divide-trait rounded-xl bg-carte">{c.ingredients.map(i => { const x = INGREDIENTS[i.id], a = !m.includes(i.id); return <li key={i.id} className="flex min-h-12 items-center gap-3 px-3 py-2"><span aria-hidden="true" className="text-xl">{x.emoji}</span><span className="flex-1"><strong data-q={i.id}>{quantite(i.q, i.u)}</strong>{reste(i)}</span><span className={`flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1 text-sm font-semibold ${a ? 'bg-feuille-clair text-feuille' : 'bg-framboise-clair text-framboise'}`}>{a && <Icone nom="coche" t={15} />}{a ? 'j’ai' : 'il manque'}</span></li> })}</ul>
          </div>
          {c.moule && <p className="mt-4"><strong>Moule :</strong> {c.moule}.</p>}
          {c.notes.map(n => <p key={n} className="mt-2 text-doux">{n}</p>)}
          <p className="mt-4"><strong>Allergènes :</strong> {all.length ? all.map(a => ALLERGENES[a].toLowerCase()).join(', ') : 'aucun parmi les 14 principaux'}. <span className="text-doux">Vérifie les étiquettes.</span></p>
          <p className="mt-2"><strong>Matériel :</strong> {r.equipement.map(g => g.map(nomEquip).join(' ou ')).join(', ') || 'aucun appareil'} <span className="text-doux">({r.cuissons.map(k => CUISSONS[k].toLowerCase()).join(', ')})</span></p>
          {sansViande(r) && r.ingredients.some(i => i.id === 'parmesan') && <p className="mt-2 text-doux">Sans viande, mais le parmesan contient de la présure animale. Pour un repas végétarien, prends un fromage dur végétarien.</p>}
        </section>
        <section>
          <h2 className="text-2xl font-bold">Étapes</h2>
          <ol className="mt-3 space-y-5">{r.etapes.map((s, k) => <li key={k} className="grid grid-cols-[34px_1fr] gap-2"><span className="font-titre text-2xl font-extrabold text-email-fonce">{k + 1}</span><div><h3 className="text-lg font-bold">{s.titre}{s.minuteur && <span className="ml-2 whitespace-nowrap font-sans text-sm font-semibold text-doux">{duree(Math.round(s.minuteur / 60 * 10) / 10)}</span>}</h3><p className="mt-0.5 leading-relaxed">{composer(s.texte, c.ingredients).map((t, j) => t.fort ? <strong key={j}>{t.texte}</strong> : t.texte)}</p></div></li>)}</ol>
          {r.securite && <p className="mt-6 rounded-xl bg-framboise-clair p-4"><strong className="text-framboise">Sécurité.</strong> {r.securite}</p>}
          {r.conseil && <p className="mt-4 rounded-xl bg-carte p-4"><strong>Bon à savoir.</strong> {r.conseil}</p>}
        </section>
      </div>
      {r.tiktok && <section className="mt-10"><h2 className="text-2xl font-bold">Le rendu en vidéo</h2><p className="mt-1 text-doux">Une version de @{r.tiktok.auteur} sur TikTok. Ses quantités peuvent être différentes : suis celles de Kifrigo.</p>
        {video ? <iframe title={`Vidéo TikTok : ${r.nom}`} src={`https://www.tiktok.com/player/v1/${r.tiktok.id}?rel=0&autoplay=1&description=0`} allow="autoplay; fullscreen; encrypted-media" allowFullScreen className="mt-4 aspect-[9/16] w-full max-w-[340px] rounded-2xl bg-black" />
          : <button onClick={() => setVideo(true)} className="relative mt-4 block w-full max-w-[340px] overflow-hidden rounded-2xl"><Photo r={r} className="aspect-[4/5] w-full brightness-[.55]" /><span className="absolute inset-0 grid place-content-center justify-items-center gap-3 p-6 font-semibold text-white"><span className="grid size-16 place-items-center rounded-full bg-beurre text-[#23213a]"><Icone nom="lecture" t={30} /></span>Lire la vidéo TikTok</span></button>}
        <p className="mt-2 text-sm text-doux">{video ? <a className="underline" target="_blank" rel="noreferrer" href={`https://www.tiktok.com/@${r.tiktok.auteur}/video/${r.tiktok.id}`}>Ouvrir dans TikTok</a> : 'Rien n’est chargé depuis TikTok avant que tu lances la vidéo. Il faut une connexion.'}</p></section>}
      <footer className="mt-10 border-t border-trait pt-4 text-sm leading-relaxed text-doux"><p>Photo : <a className="underline" target="_blank" rel="noreferrer" href={r.photo.page}>{r.photo.auteur}</a>, {r.photo.source}, <a className="underline" target="_blank" rel="noreferrer" href={r.photo.licenceUrl}>{r.photo.licence}</a>, recadrée.</p><p className="mt-1">Proportions comparées avec : {r.sources.map((s, k) => <span key={s.url}>{k > 0 && ', '}<a className="underline" target="_blank" rel="noreferrer" href={s.url}>{s.nom}</a></span>)}.</p></footer>
    </div>
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(var(--nav)+12px)] z-20 flex justify-center px-5 min-[900px]:pl-[124px]"><Bouton onClick={() => aller(`/cuisiner/${r.id}`)} className="pointer-events-auto w-full max-w-md !min-h-14 text-lg shadow-[0_10px_24px_-8px_rgb(20_20_50/.5)]">Cuisiner pour {e.personnes}</Bouton></div>
  </article>
}
