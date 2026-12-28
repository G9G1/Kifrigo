import type { Geste as G } from '../lib/types'
const E = '#23213a'
/** Une petite scène par geste, animée en CSS et figée si l'appareil demande moins de mouvement. */
export function Geste({ geste }: { geste: G }) {
  return (
    <svg viewBox="0 0 200 130" className="h-full w-full" aria-hidden="true" stroke={E} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none">
      {geste === 'couper' && <><rect x="28" y="98" width="144" height="14" rx="6" fill="#e9c58e" /><path d="M46 97c0-22 14-32 32-32h12v32z" fill="#ee6c4d" /><path d="M102 97V72M114 97V76" stroke="#ee6c4d" strokeWidth={7} /><g className="g g-couteau"><path d="M92 42h54v20c-26 0-46-4-54-20z" fill="#fff" /><path d="M146 46h30v10h-30z" fill={E} /></g></>}
      {geste === 'melanger' && <><path d="M44 62h112c0 32-20 50-56 50S44 94 44 62z" fill="#fff" /><ellipse cx="100" cy="63" rx="56" ry="13" fill="#ffd25a" /><g className="g g-tourne"><path d="M102 64 124 14" strokeWidth={6} /><path d="M92 66c-2-14 6-22 13-24 7 6 8 18 0 25-4 3-12 3-13-1z" fill="#fff" strokeWidth={4} /></g></>}
      {geste === 'bouillir' && <><path d="M50 56h100v44a10 10 0 0 1-10 10H60a10 10 0 0 1-10-10z" fill="#c32449" /><path d="M50 68H32M150 68h18M44 56h112" strokeWidth={6} />{[72, 98, 124].map((x, i) => <circle key={x} cx={x} cy={46} r={7 - i} fill="#fff" className="g g-bulle" style={{ animationDelay: `${i * .55}s` }} />)}</>}
      {geste === 'poele' && <><path d="M34 82h100c0 14-10 20-22 20H56c-12 0-22-6-22-20z" fill={E} /><path d="M132 86l46-10" strokeWidth={9} /><g className="g g-secoue"><ellipse cx="72" cy="72" rx="13" ry="7" fill="#ffd25a" /><ellipse cx="100" cy="69" rx="11" ry="7" fill="#ee6c4d" /></g>{[56, 84, 112].map((x, i) => <path key={x} d={`M${x} 122q-7-8 0-14 7 6 0 14`} fill="#ffd25a" strokeWidth={3} className="g g-chaleur" style={{ animationDelay: `${i * .3}s` }} />)}</>}
      {geste === 'four' && <><rect x="42" y="14" width="116" height="104" rx="12" fill="#fff" /><path d="M42 40h116" /><circle cx="62" cy="27" r="4" fill={E} /><circle cx="80" cy="27" r="4" fill={E} /><rect x="58" y="52" width="84" height="52" rx="8" fill="#ffd25a" className="g g-chaleur" stroke="none" /><rect x="58" y="52" width="84" height="52" rx="8" /><path d="M72 90h56M78 90c0-14 10-20 22-20s22 6 22 20" fill="#c32449" /></>}
      {geste === 'repos' && <g className="g g-sablier"><path d="M72 16h56M72 114h56" strokeWidth={7} /><path d="M78 16c0 28 18 36 18 49s-18 21-18 49h44c0-28-18-36-18-49s18-21 18-49z" fill="#fff" /><path d="M86 34h28c-2 12-10 18-14 26-4-8-12-14-14-26zM84 110c2-14 10-18 16-20 6 2 14 6 16 20z" fill="#ffd25a" stroke="none" /></g>}
    </svg>
  )
}
