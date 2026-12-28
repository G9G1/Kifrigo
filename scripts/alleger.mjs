// Prépare les données telles que l'app les charge : le strict nécessaire pour afficher les listes d'un côté,
// les étapes de l'autre (chargées juste après), et des adresses de photos sans répétition. Produit src/data/leger/ (non versionné).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
const J = f => JSON.parse(readFileSync(new URL(`../src/data/${f}`, import.meta.url)))
const dir = new URL('../src/data/leger/', import.meta.url); mkdirSync(dir, { recursive: true })
const S = (f, x) => { const t = JSON.stringify(x); writeFileSync(new URL(f, dir), t); console.log(f, Math.round(t.length / 1024), 'Ko') }
const plats = J('plats.json')
const table = () => { const rang = new Map(), l = []; return { l, n: x => { const k = JSON.stringify(x); if (!rang.has(k)) { rang.set(k, l.length); l.push(x) } return rang.get(k) } } }
const etapes = table(), reperes = table(), securite = table(), textes = table(), scenes = table()
S('plats.json', plats.map(({ etapes: _e, reperes: _r, securite: _s, ...p }) => ({ ...p, ingredients: p.ingredients.map(i => [i.id, i.q, i.u]) })))
const suite = {}
for (const p of plats) suite[p.id] = [p.etapes.map(({ texte, scenes: v, ...e }) => etapes.n({ ...e, t: textes.n(texte), s: v.map(x => scenes.n(x)) })), (p.reperes ?? []).map(r => reperes.n(r)), p.securite ? securite.n(p.securite) : -1]
S('etapes.json', { etapes: etapes.l, textes: textes.l, scenes: scenes.l, reperes: reperes.l, securite: securite.l, plats: suite })
const ph = J('photos-plats.json'), B = 'https://upload.wikimedia.org/wikipedia/commons/'
// Où regarder dans une photo large quand on la recadre en hauteur (0 = gauche, 100 = droite), calculé une fois puis relu à l'œil.
const cadre = JSON.parse(readFileSync(new URL('cadrage.json', import.meta.url)))
S('cadrage.json', Object.fromEntries(Object.entries(cadre).filter(([k]) => !k.startsWith('http'))))
S('photos.json', { ...ph, photos: ph.photos.map(({ petite, grande, immense, page, ...q0 }) => {
  const p = page in cadre ? { ...q0, c: cadre[page] } : q0
  const m = petite.match(/commons\/thumb\/(\w\/\w\w\/[^/]+)\/500px-(.+)$/)
  if (!m) return { ...p, petite, grande, immense, page }
  const fichier = m[1].split('/')[2], url = w => `${B}thumb/${m[1]}/${w}px-${m[2]}`, orig = B + m[1]
  const q = { f: m[1], ...(m[2] !== fichier ? { v: m[2] } : {}), ...(grande === orig ? { g: 0 } : {}), ...(immense === orig ? { i: 0 } : {}), ...p }
  if ((grande !== orig && grande !== url(960)) || (immense !== orig && immense !== url(1280)) || page !== 'https://commons.wikimedia.org/wiki/File:' + fichier) return { ...p, petite, grande, immense, page }
  return q
}) })
