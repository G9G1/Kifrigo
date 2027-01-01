import { useState, type ReactNode } from 'react'
import { INGREDIENTS, TYPES, lienPlat, platParId } from '../lib/donnees'
import { modifier, useEtat } from '../lib/etat'
import { idTikTok, lireEtapes, lireIngredients, type RecettePerso } from '../lib/perso'
import type { TypeRecette } from '../lib/types'
import { Bouton, Compteur, Puce, Rond, useAvis } from '../ui/Commun'
import { Emo } from '../ui/Emo'
import { Icone } from '../ui/Icones'
import { remplacer, retour } from '../ui/route'

const champ = 'mt-2 w-full rounded-[20px] bg-surface p-4 text-[17px] leading-relaxed outline-none placeholder:text-doux focus-visible:outline-3 focus-visible:outline-tomate'
const Champ = ({ nom, aide, children }: { nom: string; aide?: string; children: ReactNode }) => <label className="block"><span className="font-titre text-[23px] font-extrabold leading-none [font-stretch:85%]">{nom}</span>{aide && <span className="mt-1.5 block text-doux">{aide}</span>}{children}</label>
/** La photo est réduite avant d'être gardée : quelques dizaines de Ko suffisent sur un téléphone. */
async function reduire(f: File) {
  const im = await createImageBitmap(f, { imageOrientation: 'from-image' }), k = Math.min(1, 900 / Math.max(im.width, im.height)), c = document.createElement('canvas')
  c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d')!.drawImage(im, 0, 0, c.width, c.height)
  return c.toDataURL('image/jpeg', .72)
}
/** Écrire ou corriger une recette à soi, avec si on veut le lien d'une vidéo. */
export function Ajouter({ id, lien }: { id?: string; lien?: string }) {
  const e = useEtat(), avis = useAvis(), ancienne = e.perso.find(p => p.id === id)
  const [r, setR] = useState<RecettePerso>(() => ancienne ?? { id: 'perso-' + Date.now().toString(36), nom: '', type: 'plat', personnes: e.personnes, ingredients: '', etapes: '', lien: lien ?? '' }), [sur, setSur] = useState(false)
  const poser = (x: Partial<RecettePerso>) => setR(s => ({ ...s, ...x }))
  const lus = lireIngredients(r.ingredients), n = lireEtapes(r.etapes).length, pret = !!r.nom.trim() && lus.length > 0, tk = idTikTok(r.lien)
  const garder = () => {
    const lienOk = r.lien?.trim() && /^https?:\/\//.test(r.lien.trim()) ? r.lien.trim() : undefined, x = { ...r, nom: r.nom.trim(), lien: lienOk }, avant = e.perso
    const poserListe = (y: RecettePerso) => modifier(s => ({ perso: ancienne ? s.perso.map(p => p.id === y.id ? y : p) : [...s.perso, y] }))
    if (!poserListe(x)) {
      modifier(() => ({ perso: avant }))
      if (!poserListe({ ...x, photo: undefined })) return avis('Plus de place sur cet appareil')
      avis('Gardée sans la photo : plus assez de place')
    } else avis(ancienne ? 'Recette corrigée' : 'Recette ajoutée')
    remplacer(lienPlat(platParId(x.id)!))
  }
  const effacer = () => { const avant = { perso: e.perso, aimes: e.aimes, rangement: e.rangement, courses: e.courses, afaire: e.afaire }; remplacer('/aimes'); modifier(s => ({ perso: s.perso.filter(p => p.id !== r.id), aimes: s.aimes.filter(x => x !== r.id), courses: s.courses.filter(c => c.id !== r.id), afaire: s.afaire.filter(c => c.id !== r.id) })); avis('Recette effacée', () => modifier(() => avant)) }
  return <div className="mx-auto max-w-[760px] px-[var(--marge)] pt-[calc(20px+env(safe-area-inset-top))] min-[900px]:pt-12">
    <Rond nom="retour" label="Retour" onClick={() => retour('/aimes')} className="-ml-2 mb-3 bg-surface" />
    <h1 className="text-[clamp(40px,11vw,80px)]">{ancienne ? 'Corriger la recette' : 'Ta recette'}</h1>
    <p className="mt-3 text-lg text-doux">Celle de ta mère, ou une vidéo que tu veux refaire. Elle se comporte ensuite comme les autres : quantités, courses, semaine et mode cuisine.</p>
    <div className="mt-8 space-y-8">
      <Champ nom="Son nom"><input value={r.nom} onChange={x => poser({ nom: x.target.value })} placeholder="Les lasagnes de maman" className={champ} maxLength={80} /></Champ>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Type">{Object.entries(TYPES).map(([k, t]) => <Puce key={k} actif={r.type === k} onClick={() => poser({ type: k as TypeRecette })}>{t.replace(/s$/, '')}</Puce>)}</div>
      <div><p className="mb-2 font-titre text-[23px] font-extrabold leading-none [font-stretch:85%]">Quantités prévues pour</p><Compteur n={r.personnes} changer={personnes => poser({ personnes })} unite="personne" /></div>
      <Champ nom="Les ingrédients" aide="Un par ligne, avec la quantité si tu la connais."><textarea value={r.ingredients} onChange={x => poser({ ingredients: x.target.value })} rows={7} placeholder={'500 g de bœuf haché\n2 oignons\n1 c. à soupe d’huile d’olive\nsel'} className={champ} /></Champ>
      {lus.length > 0 && <ul className="!mt-3 flex flex-wrap gap-2" aria-label="Ingrédients reconnus">{lus.map(i => <li key={i.id} className={`inline-flex min-h-10 items-center gap-2 rounded-full px-3.5 text-[15px] font-medium ${i.connu ? 'bg-basilic-clair' : 'bg-surface'}`}><Emo c={INGREDIENTS[i.id].emoji} />{INGREDIENTS[i.id].court ?? INGREDIENTS[i.id].nom}{!i.connu && <span className="text-doux">gardé tel quel</span>}</li>)}</ul>}
      <Champ nom="Les étapes" aide="Une par ligne. Écris « 20 min » dans une étape et elle aura son minuteur."><textarea value={r.etapes} onChange={x => poser({ etapes: x.target.value })} rows={6} placeholder={'Fais revenir les oignons 5 min.\nAjoute la viande et laisse cuire 10 min.'} className={champ} /></Champ>
      <Champ nom="Temps total"><span className="mt-2 flex items-center gap-3"><input type="number" inputMode="numeric" min={0} max={1440} value={r.minutes ?? ''} onChange={x => poser({ minutes: x.target.value ? Math.max(0, Number(x.target.value)) : undefined })} placeholder="45" className={champ + ' !mt-0 !w-32'} />minutes</span></Champ>
      <Champ nom="Lien d’une vidéo ou d’un site" aide="Dans TikTok : Partager, puis Copier le lien."><input type="url" inputMode="url" value={r.lien ?? ''} onChange={x => poser({ lien: x.target.value })} placeholder="https://www.tiktok.com/@…" className={champ} /></Champ>
      {tk && <p className="!mt-3 flex items-center gap-2 font-semibold text-basilic"><Icone nom="coche" t={20} />La vidéo de @{tk.auteur} se lira dans la fiche.</p>}
      <div><p className="font-titre text-[23px] font-extrabold leading-none [font-stretch:85%]">Une photo</p><div className="mt-3 flex items-center gap-4">{r.photo && <img src={r.photo} alt="" className="size-24 rounded-[20px] object-cover" />}
        <label className="inline-flex min-h-13 cursor-pointer items-center gap-2 rounded-full bg-surface px-6 font-semibold focus-within:outline-3 focus-within:outline-tomate"><Icone nom="plus" t={20} />{r.photo ? 'Changer' : 'Choisir une photo'}<input type="file" accept="image/*" className="sr-only" onChange={async x => { const f = x.target.files?.[0]; x.target.value = ''; if (f) try { poser({ photo: await reduire(f) }) } catch { avis('Cette photo ne s’ouvre pas') } }} /></label>
        {r.photo && <button className="min-h-11 font-semibold underline underline-offset-4" onClick={() => poser({ photo: undefined })}>Enlever</button>}</div></div>
      <div className="space-y-3 pt-2"><Bouton className="w-full !min-h-15 text-lg" disabled={!pret} onClick={garder}>{ancienne ? 'Garder les changements' : 'Ajouter à mes recettes'}</Bouton>
        <p className="text-center text-doux">{pret ? `${lus.length} ingrédient${lus.length > 1 ? 's' : ''}, ${n} étape${n > 1 ? 's' : ''}.` : 'Il faut au moins un nom et un ingrédient.'}</p>
        {ancienne && (sur ? <Bouton genre="contour" className="w-full !bg-alerte-clair text-alerte" onClick={effacer}>Oui, effacer cette recette</Bouton> : <Bouton genre="contour" className="w-full" onClick={() => setSur(true)}>Effacer cette recette</Bouton>)}</div>
    </div></div>
}
