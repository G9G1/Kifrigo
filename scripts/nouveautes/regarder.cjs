// Photographie les fiches demandées dans l'app construite, pour les vérifier à l'œil. L'app doit tourner : npx vite preview --port 4399
// node scripts/nouveautes/regarder.cjs <dossier> <id du plat> …   (Playwright installé à part : NODE_PATH=$(npm root -g))
const { chromium } = require('playwright')
const [dossier, ...ids] = process.argv.slice(2), U = 'http://localhost:4399/', px = process.env.HTTPS_PROXY
;(async () => {
  const b = await chromium.launch({ proxy: px ? { server: px, bypass: 'localhost' } : undefined })
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' })
  await c.addInitScript(() => { try { localStorage.kifrigo ||= '{"version":1,"pret":true,"personnes":2}' } catch { /* page vide */ } })
  let k = 0
  const un = async () => {
    const p = await c.newPage(); p.on('pageerror', e => console.log('ERREUR', e.message))
    while (k < ids.length) {
      const n = k++, i = ids[n]
      await p.goto('about:blank'); await p.goto(U + '#/recette/' + i); await p.waitForTimeout(3000)
      const [t, im, l] = await p.evaluate(() => [document.body.innerText.replace(/\n+/g, ' | '), [...document.images].some(x => x.naturalWidth > 100), document.documentElement.scrollWidth])
      console.log(`## ${i} : photo ${im ? 'ok' : 'ABSENTE'}${l > 390 ? ', DÉBORDE' : ''}\n${t.slice(0, 2600)}\n`)
      await p.screenshot({ path: `${dossier}/${String(n).padStart(2, '0')}.png` })
    }
  }
  await Promise.all([un(), un(), un(), un()]); await b.close()
})()
