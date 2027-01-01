// Contrôle les recettes avant chaque mise en ligne. Une seule erreur bloque la publication.
import fs from 'node:fs'
const SITE = /^https:\/\/(upload\.wikimedia\.org|images\.unsplash\.com)\//
const lire = f => JSON.parse(fs.readFileSync(new URL('../src/data/' + f, import.meta.url), 'utf8'))
const recettes = lire('recettes.json'), ing = lire('ingredients.json'), familles = lire('familles.json')
const erreurs = [], err = (r, m) => erreurs.push(`${r.id ?? r} : ${m}`)
const UNITES = ['g', 'ml', 'piece', 'cs', 'cc', 'pincee']
const ALLERGENES = ['gluten','lait','oeufs','celeri','fruits-a-coque','soja','moutarde','poisson','crustaces','arachide','sesame','sulfites','mollusques','lupin']
const ATTENDUS = { gluten: ['pates','farine','pate-brisee','biscuits-cuillere'], lait: ['lait','creme','beurre','parmesan','fromage-rape','mascarpone','yaourt','pate-brisee'], oeufs: ['oeuf','biscuits-cuillere'], celeri: ['celeri','bouillon'] }
const EQUIP = ['plaques','four','micro-ondes','airfryer','batteur','robot-patissier','robot-multifonction','mixeur-plongeant','blender','balance']
const GESTES = ['couper','melanger','bouillir','poele','four','repos']
for (const [a, ids] of Object.entries(ATTENDUS)) for (const id of ids) if (!ing[id]?.allergenes.includes(a)) err(id, `allergène ${a} manquant`)
for (const [id, i] of Object.entries(ing)) if (i.vaut && (!ing[i.vaut] || ing[i.vaut].vaut)) err(id, 'équivalence inconnue')
for (const [id, i] of Object.entries(ing)) for (const a of i.allergenes) if (!ALLERGENES.includes(a)) err(id, `allergène inconnu ${a}`)
for (const [id, f] of Object.entries(familles)) for (const m of f.membres) if (!ing[m]) err(id, `membre inconnu ${m}`)
// repères par personne pour un plat principal
const REPERES = { pates: [80, 100], riz: [60, 80], 'riz-risotto': [60, 80], 'boeuf-hache': [120, 150], 'blanc-poulet': [120, 150] }
const plats = lire('plats.json'), pp = lire('photos-plats.json'), composes = new Set(plats.map(p => p.id))
// déjà cuits, séchés ou en boîte : pas de consigne de cuisson à cœur
const PRETS = ['bacon', 'pancetta', 'guanciale', 'confit-de-canard', 'gesiers', 'rillettes', 'pate-de-campagne', 'saucisson', 'salami', 'mortadelle', 'viande-des-grisons', 'coppa', 'speck', 'foie-gras', 'blanc-de-dinde-en-tranches', 'lardons', 'anchois', 'chorizo', 'jambon-blanc', 'jambon-cru', 'saucisses-de-francfort', 'saucisses-de-strasbourg', 'saumon-fume', 'thon-en-boite']
const vus = new Set(), photos = new Set()
for (const r of [...recettes, ...plats]) {
  const compose = composes.has(r.id)
  if (vus.has(r.id)) err(r, 'identifiant en double'); vus.add(r.id)
  if (!['entree','plat','dessert','gouter'].includes(r.type)) err(r, 'type inconnu')
  if (!compose && !/^#[0-9a-f]{6}$/.test(r.teinte ?? '')) err(r, 'teinte absente')
  if (!(r.portions > 0)) err(r, 'portions absentes')
  const ids = r.ingredients.map(i => i.id)
  if (new Set(ids).size !== ids.length) err(r, 'ingrédient en double')
  for (const i of r.ingredients) {
    if (!ing[i.id]) err(r, `ingrédient inconnu ${i.id}`)
    if (!(i.q > 0)) err(r, `quantité absente pour ${i.id}`)
    if (!UNITES.includes(i.u)) err(r, `unité inconnue pour ${i.id}`)
    const rep = REPERES[i.id]
    if (r.type === 'plat' && rep) { const p = i.q / r.portions; if (compose ? p > rep[1] || p < 15 : (p < rep[0] || p > rep[1]) && !r.ecarts?.[i.id]) err(r, `${i.id} : ${p} par personne, hors repère ${rep.join('-')} sans justification`) }
  }
  const cites = new Set()
  let prechauffe = null
  for (const [n, e] of r.etapes.entries()) {
    for (const m of e.texte.matchAll(/\{([a-z-]+)(:nom)?\}/g)) { if (!ids.includes(m[1])) err(r, `étape ${n + 1} : ${m[1]} n'est pas dans la liste`); if (!m[2]) { if (cites.has(m[1])) err(r, `${m[1]} : quantité annoncée deux fois`); cites.add(m[1]) } }
    if (e.autrement) { const lus = t => [...t.matchAll(/\{([a-z-]+)\}/g)].map(m => m[1]).sort().join(); if (!e.methode || lus(e.texte) !== lus(e.autrement.texte)) err(r, `étape ${n + 1} : les deux méthodes n'ont pas les mêmes ingrédients`) }
    if (!GESTES.includes(e.geste)) err(r, `étape ${n + 1} : geste inconnu`)
    if (e.minuteur !== undefined && !(e.minuteur >= 15 && e.minuteur <= 24 * 3600)) err(r, `étape ${n + 1} : durée invraisemblable`)
    if (e.minuteur && !e.nomMinuteur) err(r, `étape ${n + 1} : minuteur sans nom`)
    if (e.four !== undefined && !(e.four >= 100 && e.four <= 250)) err(r, `étape ${n + 1} : température invraisemblable`)
    if (e.geste === 'four') { if (!e.minuteur) prechauffe = e.four; else if (prechauffe !== e.four && !(prechauffe && e.texte.includes(`${e.four} °C`))) err(r, `étape ${n + 1} : préchauffage absent ou différent`) }
    for (const a of Object.keys(e.astuces ?? {})) if (!EQUIP.includes(a)) err(r, `équipement inconnu ${a}`)
  }
  for (const i of ids) if (!cites.has(i)) err(r, `${i} n'est utilisé dans aucune étape`)
  for (const g of r.equipement) for (const e of g) if (!EQUIP.includes(e)) err(r, `équipement inconnu ${e}`)
  if (prechauffe && !r.equipement.some(g => g.includes('four'))) err(r, 'four non déclaré')
  const cuit = r.etapes.filter(e => e.geste !== 'repos').reduce((s, e) => s + (e.minuteur ?? 0), 0) / 60
  if (r.temps.cuisson && cuit > r.temps.cuisson * 1.6 + 5) err(r, `cuisson annoncée ${r.temps.cuisson} min, minuteurs ${cuit} min`)
  if (r.ingredients.some(i => ing[i.id]?.viande && !(compose ? PRETS : ['lardons']).includes(i.id)) && !r.securite) err(r, 'consigne de cuisson sûre absente')
  if (r.echelle.mode === 'pivot' && !ids.includes(r.echelle.ingredient)) err(r, 'pivot absent')
  if (r.type !== 'plat' && r.cuissons.includes('four') && !compose && !r.moule && !r.echelle.piece) err(r, 'taille du moule absente')
  if (compose) { if (!pp.photos[pp.plats[r.id]?.[0]]) err(r, 'photo absente'); if (!r.principal?.length || r.principal.some(p => !ids.includes(p))) err(r, 'aliment principal absent'); continue }
  if ((r.sources?.length ?? 0) < 2) err(r, 'moins de deux sources')
  const p = r.photo
  if (!SITE.test(p?.petite) || !p.grande || !p.auteur || !p.licence || !p.page) err(r, 'photo ou crédit incomplet')
  if (photos.has(p?.grande)) err(r, 'photo déjà utilisée'); photos.add(p?.grande)
  if (r.tiktok && !/^\d{15,20}$/.test(r.tiktok.id)) err(r, 'vidéo invalide')
}
const videos = lire('videos.json'), photosVideos = lire('photos-videos.json')
const dessins = new Set([...fs.readFileSync(new URL('../src/ui/Scene.tsx', import.meta.url), 'utf8').matchAll(/^    ([a-z]+): \(\) =>/gm)].map(m => m[1]))
for (const r of recettes) for (const [n, e] of r.etapes.entries()) for (const v of [...(e.scenes ?? [{}]), ...(e.autrement?.scenes ?? [])]) if (!dessins.has(v.scene)) err(r, `étape ${n + 1} : dessin inconnu ${v.scene}`)
const idsVideos = new Set(recettes.map(r => r.tiktok?.id))
for (const v of videos) {
  if (!/^\d{15,20}$/.test(v.id) || idsVideos.has(v.id)) err({ id: v.nom }, 'vidéo invalide ou en double'); idsVideos.add(v.id)
  if (!v.principal.length || v.principal.some(p => !v.ingredients.includes(p))) err({ id: v.nom }, 'aliment principal absent')
  const p = photosVideos[v.id]
  if (!SITE.test(p?.petite) || !p.grande || !p.immense || !p.auteur || !p.licence || !p.page) err({ id: v.nom }, 'photo ou crédit incomplet')
  if (photos.has(p?.page) || recettes.some(r => r.photo.page === p?.page)) err({ id: v.nom }, 'photo déjà utilisée'); photos.add(p?.page)
  for (const i of v.ingredients) if (!ing[i]) err({ id: v.nom }, `ingrédient inconnu ${i}`)
}
const vuesPlats = new Set()
for (const p of pp.photos) {
  if (!SITE.test(p.petite) || !p.grande || !p.immense || !p.auteur || !p.licence || !p.licenceUrl) err({ id: p.page }, 'photo ou crédit incomplet')
  if (vuesPlats.has(p.page)) err({ id: p.page }, 'photo en double dans la table'); vuesPlats.add(p.page)
}
for (const [id, n] of Object.entries(pp.autres)) if (!pp.photos[n] || !(videos.some(v => v.id === id) || recettes.some(r => r.id === id))) err({ id }, 'photo de remplacement inconnue')
for (const r of recettes) if (!r.principal?.length || r.principal.some(p => !r.ingredients.some(i => i.id === p))) err(r, 'aliment principal absent')
// 60 photos des plats composés par jour : tout est revu en deux semaines, sans surcharger Wikimedia
if (process.argv.includes('--photos')) verif: for (const r of [...recettes, ...videos.map(v => ({ id: v.nom, photo: photosVideos[v.id] })), ...pp.photos.filter((_, i) => i % 14 === Math.floor(Date.now() / 864e5) % 14).map(p => ({ id: p.page, photo: p }))]) for (const u of r.etapes ? [r.photo.petite, r.photo.grande] : [r.photo.petite]) {
  const x = await fetch(u, { method: 'HEAD', headers: { 'User-Agent': 'Kifrigo/1.0 (https://github.com/G9G1/Kifrigo)' } })
  if (x.status === 404 || x.status === 410) err(r, `photo introuvable (${x.status})`); else if (x.status === 429) { console.warn('Wikimedia demande une pause : contrôle des photos arrêté là.'); break verif } else if (!x.ok) console.warn(`${r.id} : photo non vérifiée (${x.status})`)
  await new Promise(f => setTimeout(f, 250))
}
if (erreurs.length) { console.error(erreurs.join('\n')); console.error(`\n${erreurs.length} erreur(s) dans les recettes.`); process.exit(1) }
console.log(`${recettes.length} recettes, ${plats.length} plats composés, ${videos.length} vidéos et ${pp.photos.length} photos valides.`)
