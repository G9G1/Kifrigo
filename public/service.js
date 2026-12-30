// Toucher la notification d'un minuteur ramène dans Kifrigo.
self.addEventListener('notificationclick', e => {
  e.notification.close()
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => l.length ? l[0].focus() : self.clients.openWindow('./')))
})
// Les versions d'avant janvier 2027 ne savent pas se recharger seules : une page qui ne répond pas est rouverte sur la nouvelle.
const repond = c => new Promise(oui => {
  const { port1, port2 } = new MessageChannel()
  port1.onmessage = () => oui(true)
  setTimeout(() => oui(false), 2000)
  c.postMessage('kifrigo-version', [port2])
})
const rouvrir = async () => {
  await self.clients.claim()
  for (const c of await self.clients.matchAll({ type: 'window' })) if (!/#\/(cuisiner|ajouter)/.test(c.url) && !await repond(c)) c.navigate(c.url).catch(() => {})
}
// Sans waitUntil : la page rouverte attend la fin de l'activation, qui ne doit donc pas l'attendre.
self.addEventListener('activate', () => { void rouvrir() })
