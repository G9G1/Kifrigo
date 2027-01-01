import { useState } from 'react'
import { lienPlat, platParId } from '../lib/donnees'
import { jourDe } from '../lib/etat'
import { ajouterPhoto, enleverPhoto, usePhotos, type Photo } from '../lib/photos'
import { Bouton, Feuille, useAvis } from './Commun'
import { Icone } from './Icones'
import { aller } from './route'

const jour = (d: string) => new Date(d + 'T12:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
/** Une photo en grand, avec de quoi l'effacer. Effacer demande confirmation : elle n'existe nulle part ailleurs. */
function Grand({ p, fermer, lien }: { p?: Photo; fermer: () => void; lien?: boolean }) {
  const [sur, setSur] = useState(false), avis = useAvis(), plat = p && platParId(p.plat), clore = () => { setSur(false); fermer() }
  return <Feuille titre={plat?.nom ?? 'Ta photo'} ouvert={!!p} fermer={clore}>{p && <>
    <img src={p.url} alt={`Ta photo, ${jour(p.date)}`} className="max-h-[62dvh] w-full rounded-[24px] object-contain" /><p className="mt-3 text-doux">{jour(p.date)}</p>
    <div className="mt-4 flex flex-wrap gap-3">{lien && plat && <Bouton onClick={() => { clore(); aller(lienPlat(plat)) }}>Voir la recette</Bouton>}
      <Bouton genre="contour" className={sur ? '!bg-alerte-clair text-alerte' : ''} onClick={async () => { if (!sur) return setSur(true); const ok = await enleverPhoto(p); clore(); avis(ok ? 'Photo effacée' : 'La photo n’a pas pu être effacée') }}>{sur ? 'Oui, effacer cette photo' : 'Effacer'}</Bouton></div></>}</Feuille>
}
/** Dans le carnet d'un plat : nos photos, et le bouton pour en ajouter une. */
export function PhotosPlat({ id }: { id: string }) {
  const l = usePhotos().filter(p => p.plat === id), [vue, setVue] = useState<Photo>(), [attend, setAttend] = useState(false), avis = useAvis()
  const prendre = async (f?: File) => { if (!f) return; setAttend(true); const ok = await ajouterPhoto(id, f, jourDe()); setAttend(false); avis(ok ? 'Photo gardée dans ton carnet' : 'Cette photo n’a pas pu être gardée') }
  return <div className="mt-4" data-photos={l.length}><div className="flex flex-wrap gap-2.5">
    {l.map(p => <button key={p.id} aria-label={`Ta photo, ${jour(p.date)}`} onClick={() => setVue(p)} className="size-24 overflow-hidden rounded-[20px] transition-transform active:scale-95 min-[900px]:size-32"><img src={p.url} alt="" className="h-full w-full object-cover" /></button>)}
    <label className={`flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-[20px] bg-fond text-center font-semibold leading-tight focus-within:outline-3 focus-within:outline-tomate ${l.length ? 'size-24 text-sm min-[900px]:size-32' : 'min-h-24 w-full text-base'} ${attend ? 'opacity-60' : ''}`}>
      <Icone nom="photo" t={28} />{attend ? 'Un instant…' : l.length ? 'Ajouter' : 'Prends ton plat en photo'}<input type="file" accept="image/*" disabled={attend} className="sr-only" onChange={x => { const f = x.target.files?.[0]; x.target.value = ''; void prendre(f) }} /></label></div>
    <Grand p={vue} fermer={() => setVue(undefined)} /></div>
}
/** Dans les favoris : toutes nos photos, la plus récente d'abord. */
export function ToutesLesPhotos() {
  const l = usePhotos().filter(p => platParId(p.plat)), [vue, setVue] = useState<Photo>()
  return l.length ? <section className="mt-8"><h2 className="mb-4 text-[30px]">Tes photos</h2>
    <div className="grid grid-cols-3 gap-2.5 min-[700px]:grid-cols-5 min-[1100px]:grid-cols-7">{l.map(p => <button key={p.id} aria-label={`${platParId(p.plat)!.nom}, ${jour(p.date)}`} onClick={() => setVue(p)} className="aspect-square overflow-hidden rounded-[20px] transition-transform active:scale-95"><img src={p.url} alt="" loading="lazy" className="h-full w-full object-cover" /></button>)}</div>
    <Grand p={vue} fermer={() => setVue(undefined)} lien /></section> : null
}
