import { ALLERGENES, INGREDIENTS, court } from '../lib/donnees'
import { disponibles, modifier, useEtat } from '../lib/etat'
import { reste, quantite } from '../lib/quantites'
import { remplacants, type Option } from '../lib/remplacer'
import type { LigneIngredient, Recette } from '../lib/types'
import { Bouton, Feuille, useAvis } from './Commun'
import { Emo } from './Emo'

const de = (id: string) => { const n = court(id).toLowerCase(); return /^[aeiouyéèêàâîôœh]/.test(n) ? `d’${n}` : `de ${n}` }
/**
 * « J'ai plus de crème » : par quoi la remplacer, avec la bonne quantité.
 * `ligne` est l'ingrédient d'origine, `facteur` ramène la recette au nombre de personnes choisi.
 */
export function Remplacer({ r, ligne, facteur, fermer }: { r: Recette; ligne?: LigneIngredient; facteur: number; fermer: () => void }) {
  const e = useEtat(), avis = useAvis(), dispo = disponibles(e), id = ligne?.id ?? ''
  const actuel = e.echanges[r.id]?.[id], rep = ligne && remplacants(r, ligne, e, dispo)
  const poser = (o?: Option | 'sans') => { modifier(s => { const x = { ...s.echanges[r.id] }; if (o) x[id] = o; else delete x[id]; const y = { ...s.echanges, [r.id]: x }; if (!Object.keys(x).length) delete y[r.id]; return { echanges: y } }); fermer(); avis(!o ? 'Comme dans la recette' : o === 'sans' ? 'Recette mise à jour' : `Remplacé : ${court(o.id).toLowerCase()}`) }
  const avant = new Set(ligne ? INGREDIENTS[id].allergenes : [])
  return <Feuille titre={ligne ? `Plus ${de(id)} ?` : ''} ouvert={!!ligne} fermer={fermer}>{rep && <>
    {rep.options.length > 0 ? <><p className="mb-4 text-lg text-doux">Prends à la place :</p><ul className="space-y-2">{rep.options.map(o => {
      const l = { id: o.id, q: arrondi(o.q * facteur, o.u), u: o.u }, choisi = !!actuel && actuel !== 'sans' && actuel.id === o.id, neuf = INGREDIENTS[o.id].allergenes.filter(a => !avant.has(a)), a = dispo.has(o.id)
      return <li key={o.id}><button data-option={o.id} aria-pressed={choisi} onClick={() => poser(o)} className={`flex w-full items-center gap-4 rounded-[20px] p-3.5 text-left transition-transform active:scale-[.98] ${choisi ? 'bg-menthe text-[#12211b]' : 'bg-surface'}`}><span aria-hidden="true" className="w-10 shrink-0 text-center text-[32px] leading-none"><Emo c={INGREDIENTS[o.id].emoji} /></span><span className="min-w-0 flex-1"><span className="block text-lg leading-snug"><strong>{quantite(l.q, l.u)}</strong>{reste(l)}</span>{o.note && <span className="mt-0.5 block text-[15px] leading-snug">{o.note}</span>}{neuf.length > 0 && <span className={`mt-0.5 block text-[15px] ${choisi ? '' : 'text-doux'}`}>Contient : {neuf.map(x => ALLERGENES[x].toLowerCase()).join(', ')}</span>}</span>{a && <span className={`shrink-0 text-sm font-semibold ${choisi ? '' : 'text-basilic'}`}>j’en ai</span>}</button></li>
    })}</ul></> : <p className="text-lg">{rep.raison ?? (rep.sans ? 'Rien d’autre ne donne ce goût, mais ce n’est pas grave.' : r.principal.includes(id) ? 'C’est lui qui fait le plat : sans lui, choisis plutôt une autre recette.' : 'Kifrigo ne connaît pas de bon remplaçant : je préfère te le dire que d’inventer.')}</p>}
    {rep.sans && <Bouton genre="contour" className="mt-3 w-full" onClick={() => poser('sans')}>Faire sans, ça marche aussi</Bouton>}
    {actuel && <Bouton className="mt-3 w-full" onClick={() => poser()}>Remettre {court(id).toLowerCase()}</Bouton>}
  </>}</Feuille>
}
const arrondi = (q: number, u: string) => u === 'g' || u === 'ml' ? q >= 40 ? Math.round(q / 5) * 5 : Math.max(1, Math.round(q)) : Math.max(.25, Math.round(q * 4) / 4)
