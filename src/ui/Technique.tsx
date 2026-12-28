import type { Morceau } from '../lib/quantites'
import { annoter, type Technique } from '../lib/techniques'
import { Scene } from './Scene'
import { Icone } from './Icones'

/** Le texte d'une étape : quantités en gras, mots de cuisine à toucher. */
export function Phrase({ morceaux, ouvrir, fort = '' }: { morceaux: Morceau[]; ouvrir: (t: Technique) => void; fort?: string }) {
  return <>{morceaux.map((m, j) => m.fort ? <strong key={j} className={fort}>{m.texte}</strong> : annoter(m.texte).map((b, k) => b.technique ? <button key={`${j}-${k}`} onClick={() => ouvrir(b.technique!)} aria-label={`${b.texte} : c’est quoi ?`} className="inline cursor-pointer text-left underline decoration-tomate decoration-[3px] underline-offset-[5px]">{b.texte}<span aria-hidden="true" className="ml-1 inline-grid size-[1.15em] translate-y-[-.08em] overflow-hidden place-items-center rounded-full bg-tomate align-middle text-[.72em] font-bold leading-none text-sur">?</span></button> : b.texte))}</>
}
export function Explication({ t, titre = true }: { t: Technique; titre?: boolean }) {
  return <div>
    <div className="h-[170px] rounded-[24px] bg-menthe p-3"><Scene scene={t.scene} e={t.aliments} /></div>
    {titre && <h2 className="mt-5 text-[28px]">{t.nom}</h2>}
    <p className="mt-3 text-[17px]">{t.bref}</p>
    <ol className="mt-4 space-y-3">{t.etapes.map((x, i) => <li key={i} className="grid grid-cols-[34px_1fr] text-[17px] leading-snug"><span className="chiffre text-2xl leading-none text-tomate">{i + 1}</span>{x}</li>)}</ol>
    <p className="mt-5 rounded-[20px] bg-surface p-4"><strong>À savoir.</strong> {t.piege}</p>
    <a href={`https://www.tiktok.com/search?q=${encodeURIComponent('technique cuisine ' + t.nom.toLowerCase())}`} target="_blank" rel="noreferrer" className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold underline underline-offset-4">Chercher ce geste sur TikTok<Icone nom="lien" t={18} /></a>
  </div>
}
