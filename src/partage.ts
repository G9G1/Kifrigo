// Lien reçu depuis le bouton « Partager » du téléphone (Android) : ouvre directement l'ajout de recette. À charger avant le reste.
const q = new URLSearchParams(location.search), recu = `${q.get('url') ?? ''} ${q.get('texte') ?? ''} ${q.get('titre') ?? ''}`, lien = recu.match(/https?:\/\/\S+/)?.[0]
if (lien) history.replaceState(null, '', `${location.pathname}#/ajouter/nouveau/${encodeURIComponent(lien)}`)
