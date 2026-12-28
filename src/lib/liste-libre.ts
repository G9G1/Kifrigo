import { INGREDIENTS } from './donnees'
import type { Unite } from './types'
export const normaliser = (s: string) => s.toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, "'").replace(/\s+/g, ' ').trim()
const sing = (s: string) => s.split(' ').map(m => m.length > 3 ? m.replace(/[sx]$/, '') : m).join(' ')
const index = new Map<string, string>()
const noter = (choisir: (i: (typeof INGREDIENTS)[string]) => string[]) => { for (const [id, i] of Object.entries(INGREDIENTS)) for (const n of choisir(i)) { const k = normaliser(n); if (!index.has(k)) index.set(k, id); if (!index.has(sing(k))) index.set(sing(k), id) } }
// Les vrais noms d'abord, les synonymes ensuite.
noter(i => [i.court ?? i.nom, i.nom, i.pluriel]); noter(i => i.synonymes)
export interface Detecte { brut: string; id?: string; q?: number; u?: Unite; incertain?: boolean }
export function lireListe(texte: string): Detecte[] {
  return texte.split(/[\n,;•]+| et /).map(s => s.trim()).filter(Boolean).map(brut => {
    let t = normaliser(brut).replace(/^[-*]\s*/, '')
    let q: number | undefined, u: Unite | undefined
    const m = t.match(/^(\d+(?:[.,]\d+)?)\s*(kg|g|grammes?|l|litres?|cl|ml)?\b\s*(.*)$/)
    if (m && m[3]) {
      q = parseFloat(m[1].replace(',', '.'))
      const un = m[2]
      if (un === 'kg') { q *= 1000; u = 'g' } else if (un?.startsWith('g')) u = 'g'
      else if (un === 'cl') { q *= 10; u = 'ml' } else if (un === 'ml') u = 'ml'; else if (un?.startsWith('l')) { q *= 1000; u = 'ml' } else u = 'piece'
      t = m[3]
    }
    t = t.replace(/^(?:(?:un|une|des|du|de la|le|la|les|quelques|boites?|paquets?|pots?|bouteilles?)\s+)+/, '').replace(/^(?:boites?|paquets?|pots?|bouteilles?)\s+/, '').replace(/^(?:de l'|de la |de |du |des |d'|l')/, '')
    const exact = index.get(t) ?? index.get(sing(t))
    if (exact) return { brut, id: exact, q, u }
    // sinon, le plus long nom connu contenu dans le texte, signalé comme incertain
    const mots = ` ${sing(t)} `
    const pres = [...index.entries()].filter(([k]) => k.length > 2 && mots.includes(` ${sing(k)} `)).sort((a, b) => b[0].length - a[0].length)[0]
    return pres ? { brut, id: pres[1], q, u, incertain: true } : { brut }
  })
}
