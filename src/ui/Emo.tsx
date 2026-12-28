import type { ReactNode } from 'react'
// Les courges n'ont pas d'emoji : seule existe la citrouille d'Halloween. On les dessine.
const T = { stroke: '#12211b', strokeWidth: 4.5, strokeLinecap: 'round', strokeLinejoin: 'round' } as const
const Queue = ({ d = 'M50 24q-3-9 5-15' }: { d?: string }) => <path d={d} fill="none" stroke="#6f7f35" strokeWidth={9} strokeLinecap="round" />
const DESSINS: Record<string, ReactNode> = {
  '#butternut': <g transform="rotate(24 50 50)"><Queue d="M49 14q-2-6 3-10" /><path {...T} d="M50 11c13 0 17 9 16 21-1 10 1 15 8 22 6 7 7 14 5 21-4 13-16 19-29 19s-25-6-29-19c-2-7-1-14 5-21 7-7 9-12 8-22-1-12 3-21 16-21z" fill="#ecbd83" /><path d="M41 22c-2 14 0 22-6 31" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth={6} strokeLinecap="round" /></g>,
  '#potimarron': <><Queue d="M51 18q0-7 7-10" /><path {...T} d="M50 16c7 0 9 7 15 13 11 9 21 17 21 32 0 19-16 30-36 30S14 80 14 61c0-15 10-23 21-32 6-6 8-13 15-13z" fill="#e4551f" /><path d="M50 30c-9 14-10 38-3 58M50 30c9 14 10 38 3 58" fill="none" stroke="#a93610" strokeWidth={3.5} strokeLinecap="round" /></>,
  '#potiron': <><Queue /><path {...T} d="M50 29c5-5 15-6 20-1 14-1 24 12 24 28s-10 31-24 31c-5 4-15 4-20 1-5 3-15 3-20-1C16 87 6 72 6 56s10-29 24-28c5-5 15-4 20 1z" fill="#ec7f2d" /><path d="M36 32c-9 14-9 38 0 53M64 32c9 14 9 38 0 53M50 31v55" fill="none" stroke="#b9561a" strokeWidth={3.5} strokeLinecap="round" /></>,
  '#spaghetti': <g transform="rotate(-24 50 50)"><Queue d="M12 50H4" /><ellipse {...T} cx="54" cy="50" rx="42" ry="26" fill="#f0d27c" /><path d="M18 42c22-10 50-10 70-2M18 58c22 10 50 10 70 2M13 50h82" fill="none" stroke="#c39b3c" strokeWidth={3} strokeLinecap="round" /></g>,
  '#patisson': <><Queue d="M50 34q-2-8 5-13" /><path {...T} d="M50 34c22 0 38 7 43 17 3 6-2 11-7 10 0 7-8 11-14 7-3 7-12 8-16 3-3 5-9 5-12 0-4 5-13 4-16-3-6 4-14 0-14-7-5 1-10-4-7-10 5-10 21-17 43-17z" fill="#f3efd8" /><path d="M50 36c-4 9-6 20-6 32M50 36c4 9 6 20 6 32M46 36c-13 6-19 15-20 28M54 36c13 6 19 15 20 28" fill="none" stroke="#a9b27a" strokeWidth={3} strokeLinecap="round" /></>,
}
/** Un aliment : son emoji, ou son dessin quand aucun emoji ne convient. Prend la taille du texte. */
export const Emo = ({ c }: { c: string }) => DESSINS[c] ? <svg viewBox="0 0 100 100" aria-hidden="true" className="inline-block size-[1.12em] align-[-.18em]">{DESSINS[c]}</svg> : <>{c}</>
/** Le même, à l'intérieur d'un dessin d'étape. */
export const EmoSvg = ({ c, x, y, t }: { c: string; x: number; y: number; t: number }) => DESSINS[c] ? <svg x={x - t * .58} y={y - t * .58} width={t * 1.16} height={t * 1.16} viewBox="0 0 100 100">{DESSINS[c]}</svg> : undefined
